-- PyQuest Dünya sıralaması — Supabase (PostgreSQL 15+) şeması.
-- Supabase panelinde SQL Editor'e yapıştırıp bir kez çalıştırın. Tekrar çalıştırmak güvenlidir.
--
-- Güvenlik modeli:
--  * players tablosuna anon/authenticated rollerinin DOĞRUDAN hiçbir erişimi yok (RLS açık, politika yok, yetkiler geri alındı).
--  * Okuma: leaderboard_public görünümü (gizli özet ve oyuncu kimliği yok) ve top_players / my_rank fonksiyonları.
--  * Yazma: yalnızca submit_score ve delete_player (SECURITY DEFINER, sabit search_path, gizli anahtar doğrulaması).
--  * Gizli anahtarın yalnızca SHA-256 özeti saklanır (PostgreSQL'in yerleşik sha256() işlevi; pgcrypto gerekmez).

create table if not exists public.players (
  player_id       uuid primary key,
  secret_hash     text not null,
  nickname        text not null,
  avatar          text,
  frame           text,
  title           text,
  level           int  not null default 1,
  xp_total        int  not null default 0,
  lessons_done    int  not null default 0,
  py_lessons_done int  not null default 0,
  day_key         date,
  xp_day          int  not null default 0,
  week_key        date,
  xp_week         int  not null default 0,
  month_key       date,
  xp_month        int  not null default 0,
  updated_at      timestamptz not null default now(),
  created_at      timestamptz not null default now()
);
alter table public.players add column if not exists created_at timestamptz not null default now();
create index if not exists players_created_at_idx on public.players (created_at);

-- Takma ad büyük/küçük harf duyarsız benzersiz.
create unique index if not exists players_nickname_lower_idx on public.players (lower(nickname));
create index if not exists players_xp_total_idx on public.players (xp_total desc);

alter table public.players enable row level security;
-- Politika yok: RLS açıkken anon/authenticated tabloya doğrudan hiçbir satır göremez/yazamaz.
revoke all on table public.players from public, anon, authenticated;

-- Herkese açık sütunlar (secret_hash ve player_id YOK). Görünüm sahibinin haklarıyla çalışır.
create or replace view public.leaderboard_public as
  select nickname, avatar, frame, title, level, xp_total, lessons_done, py_lessons_done,
         day_key, xp_day, week_key, xp_week, month_key, xp_month, updated_at
  from public.players;
revoke all on public.leaderboard_public from public, anon, authenticated;
-- İstemci okumayı yalnız top_players / my_rank ile yapar; görünüm doğrudan açılmaz (toplu çekmeyi zorlaştırır).


-- ---------- Yardımcı: takma ad doğrulama ----------
create or replace function public.pq_nickname_ok(p_nickname text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select p_nickname is not null
     and char_length(p_nickname) between 3 and 16
     and p_nickname ~ '^[A-Za-z0-9_çğıöşüÇĞİÖŞÜ-]+$'
     and lower(p_nickname) !~ '(orospu|yarrak|siktir|sikerim|sikik|amcık|amcik|pezevenk|kahpe|fuck|shit|bitch|admin|moderator)'
     and lower(p_nickname) not in ('amk', 'aq', 'sik', 'göt', 'got', 'piç', 'pic', 'mal', 'gerizekalı');
$$;

-- ---------- Yazma: skor gönder / kayıt ol ----------
-- Kayıt yoksa oluşturur (ilk katılım). Varsa gizli anahtar eşleşmeli.
-- xp_total kararı: geriye giderse REDDEDİLMEZ, saklanan değer korunur (greatest). Yedekten eski bir
-- kayıt geri yükleyen ya da ilerlemesini sıfırlayan kullanıcı böylece kilitlenmez; puan da düşmez.
create or replace function public.submit_score(
  p_id uuid, p_secret text, p_nickname text,
  p_avatar text, p_frame text, p_title text,
  p_xp_total int, p_lessons_done int, p_py_lessons_done int,
  p_day_key date, p_xp_day int, p_week_key date, p_xp_week int, p_month_key date, p_xp_month int
)
returns json
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_hash text;
  v_row  public.players%rowtype;
  v_today date := (now() at time zone 'utc')::date;
  v_total int;
begin
  if p_id is null or p_secret is null or p_secret !~ '^[0-9a-f]{64}$' then
    raise exception 'bad_identity' using errcode = 'P0001';
  end if;
  if not public.pq_nickname_ok(p_nickname) then
    raise exception 'bad_nickname' using errcode = 'P0001';
  end if;
  if (p_avatar is not null and p_avatar !~ '^[a-z0-9-]{1,40}$')
     or (p_frame is not null and p_frame !~ '^[a-z0-9-]{1,40}$')
     or (p_title is not null and p_title !~ '^[a-z0-9-]{1,40}$') then
    raise exception 'bad_cosmetic' using errcode = 'P0001';
  end if;
  if p_xp_total is null or p_lessons_done is null or p_py_lessons_done is null
     or p_xp_day is null or p_xp_week is null or p_xp_month is null
     or p_xp_total < 0 or p_xp_total > 100000
     or p_lessons_done < 0 or p_lessons_done > 200
     or p_py_lessons_done < 0 or p_py_lessons_done > p_lessons_done
     or p_xp_day < 0 or p_xp_day > 3000
     or p_xp_week < 0 or p_xp_week > 15000
     or p_xp_month < 0 or p_xp_month > 50000
     or p_xp_day > p_xp_week or p_xp_day > p_xp_month then
    raise exception 'bad_values' using errcode = 'P0001';
  end if;
  -- Dönem anahtarları: istemcinin yerel günü, sunucunun UTC gününe göre en fazla ±1 gün sapabilir.
  if p_day_key is null or p_day_key not between v_today - 1 and v_today + 1
     or p_week_key is null or p_week_key not in (
          date_trunc('week', v_today - 1)::date, date_trunc('week', v_today)::date, date_trunc('week', v_today + 1)::date)
     or p_month_key is null or p_month_key not in (
          date_trunc('month', v_today - 1)::date, date_trunc('month', v_today)::date, date_trunc('month', v_today + 1)::date) then
    raise exception 'bad_period' using errcode = 'P0001';
  end if;

  v_hash := encode(sha256(convert_to(p_secret, 'UTF8')), 'hex');
  select * into v_row from public.players where player_id = p_id for update;

  if found then
    if v_row.secret_hash <> v_hash then
      raise exception 'forbidden' using errcode = 'P0001';
    end if;
    if v_row.updated_at > now() - interval '20 seconds' then
      raise exception 'rate_limited' using errcode = 'P0001';
    end if;
    v_total := greatest(v_row.xp_total, p_xp_total);
    begin
      update public.players set
        nickname = p_nickname, avatar = p_avatar, frame = p_frame, title = p_title,
        level = v_total / 200 + 1, xp_total = v_total,
        lessons_done = p_lessons_done, py_lessons_done = p_py_lessons_done,
        day_key = p_day_key, xp_day = p_xp_day, week_key = p_week_key, xp_week = p_xp_week,
        month_key = p_month_key, xp_month = p_xp_month, updated_at = now()
      where player_id = p_id;
    exception when unique_violation then
      raise exception 'nickname_taken' using errcode = 'P0001';
    end;
  else
    -- Yeni kayıt seli için küresel sınır: son 1 dakikada en fazla 30 yeni oyuncu.
    -- shortcut: IP bazlı sınır yok; kötüye kullanım artarsa Supabase Edge Function + CAPTCHA'ya geç.
    if (select count(*) from public.players where created_at > now() - interval '1 minute') >= 30 then
      raise exception 'rate_limited' using errcode = 'P0001';
    end if;
    v_total := p_xp_total;
    begin
      insert into public.players (player_id, secret_hash, nickname, avatar, frame, title, level, xp_total,
        lessons_done, py_lessons_done, day_key, xp_day, week_key, xp_week, month_key, xp_month, updated_at)
      values (p_id, v_hash, p_nickname, p_avatar, p_frame, p_title, v_total / 200 + 1, v_total,
        p_lessons_done, p_py_lessons_done, p_day_key, p_xp_day, p_week_key, p_xp_week, p_month_key, p_xp_month, now());
    exception when unique_violation then
      -- player_id çakışması pratikte imkânsız (rastgele UUID); geriye takma ad kalır.
      raise exception 'nickname_taken' using errcode = 'P0001';
    end;
  end if;
  return json_build_object('ok', true, 'xp_total', v_total, 'level', v_total / 200 + 1);
end;
$$;

-- ---------- Yazma: oyuncuyu ve tüm verisini sil ----------
create or replace function public.delete_player(p_id uuid, p_secret text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count int;
begin
  if p_id is null or p_secret is null or p_secret !~ '^[0-9a-f]{64}$' then
    raise exception 'bad_identity' using errcode = 'P0001';
  end if;
  delete from public.players
   where player_id = p_id and secret_hash = encode(sha256(convert_to(p_secret, 'UTF8')), 'hex');
  get diagnostics v_count = row_count;
  return v_count > 0;
end;
$$;

-- ---------- Okuma: sıralı liste (iç yardımcı, dışarı açılmaz: player_id içerir) ----------
-- p_key: istemcinin yerel dönem anahtarı (gün / hafta başı Pazartesi / ayın 1'i). Boşsa sunucunun UTC tarihi.
-- shortcut: her çağrıda tüm uygun satırları pencere fonksiyonuyla sıralar; on binlerce oyuncuda önbellekli tablo/materialized view'e geçin.
create or replace function public.pq_ranked(p_period text, p_key date)
returns table (player_id uuid, nickname text, avatar text, frame text, title text, level int,
               score int, xp_total int, py_lessons_done int, rank int)
language sql
stable
security definer
set search_path = ''
as $$
  with base as (
    select p.*,
      case p_period
        when 'day'     then case when p.day_key   = coalesce(p_key, (now() at time zone 'utc')::date) then p.xp_day end
        when 'week'    then case when p.week_key  = date_trunc('week',  coalesce(p_key, (now() at time zone 'utc')::date))::date then p.xp_week end
        when 'month'   then case when p.month_key = date_trunc('month', coalesce(p_key, (now() at time zone 'utc')::date))::date then p.xp_month end
        when 'all'     then p.xp_total
        when 'lessons' then p.py_lessons_done
      end as score
    from public.players p
  )
  select b.player_id, b.nickname, b.avatar, b.frame, b.title, b.level, b.score, b.xp_total, b.py_lessons_done,
         (row_number() over (order by b.score desc, b.xp_total desc, b.updated_at asc, lower(b.nickname)))::int as rank
  from base b
  where b.score is not null and b.score > 0;
$$;

-- period: 'day' | 'week' | 'month' | 'all' | 'lessons' ('lessons' = En başarılı Python öğrencileri).
create or replace function public.top_players(period text, lim int default 50, p_key date default null)
returns table (rank int, nickname text, avatar text, frame text, title text, level int,
               score int, xp_total int, py_lessons_done int)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if period is null or period not in ('day', 'week', 'month', 'all', 'lessons') then
    raise exception 'bad_period' using errcode = 'P0001';
  end if;
  return query
    select r.rank, r.nickname, r.avatar, r.frame, r.title, r.level, r.score, r.xp_total, r.py_lessons_done
    from public.pq_ranked(period, p_key) r
    order by r.rank
    limit least(greatest(coalesce(lim, 50), 1), 100);
end;
$$;

-- Oyuncunun o dönemdeki sırası; dönemde puanı yoksa boş sonuç.
create or replace function public.my_rank(p_id uuid, period text, p_key date default null)
returns table (rank int, score int, total int)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if period is null or period not in ('day', 'week', 'month', 'all', 'lessons') then
    raise exception 'bad_period' using errcode = 'P0001';
  end if;
  return query
    with r as (select * from public.pq_ranked(period, p_key))
    select r.rank, r.score, (select count(*) from r)::int
    from r where r.player_id = p_id;
end;
$$;

-- ---------- Yetkiler: varsayılan PUBLIC execute geri alınır, yalnız gerekenler açılır ----------
revoke all on function public.pq_nickname_ok(text) from public, anon, authenticated;
revoke all on function public.pq_ranked(text, date) from public, anon, authenticated;
revoke all on function public.submit_score(uuid, text, text, text, text, text, int, int, int, date, int, date, int, date, int) from public;
revoke all on function public.delete_player(uuid, text) from public;
revoke all on function public.top_players(text, int, date) from public;
revoke all on function public.my_rank(uuid, text, date) from public;
grant execute on function public.submit_score(uuid, text, text, text, text, text, int, int, int, date, int, date, int, date, int) to anon, authenticated;
grant execute on function public.delete_player(uuid, text) to anon, authenticated;
grant execute on function public.top_players(text, int, date) to anon, authenticated;
grant execute on function public.my_rank(uuid, text, date) to anon, authenticated;
