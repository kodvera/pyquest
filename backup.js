// Otomatik yerel yedek (ana süreç). Kayıtlar localStorage'ın mantıksal kopyasıdır; açık LevelDB dosyaları kopyalanmaz.
// Dosyalar <userData>/backups içinde ve Ayarlar > Yedekten yükle'nin okuduğu pyquest-backup-v1 biçimindedir.
const fs = require('fs');
const path = require('path');
const { createHash } = require('crypto');

const FORMAT = 'pyquest-backup-v1';
const NAME = /^(\d{6,})-(\d{4}-\d{2}-\d{2})-(kapanis|guncelleme|sifirlama|yukleme)\.json$/;
const KEEP_DAYS = 7; // kapanış: günde en yeni bir dosya, son 7 kullanım günü
const KEEP_EVENTS = 3; // güncelleme, sıfırlama ve yükleme öncesi: her türden son 3 dosya
// practice.js ile aynı liste: sıralama kimliği dosyada açık metin durmaz, yalnız şifreli 'device' alanında.
const { DEVICE_ONLY } = require(path.join(__dirname, 'practice.js'));
// Süre sayaçları her oturumda değişir; tek başına yeni yedek gerektirmez.
const VOLATILE = ['pyquest_study_seconds_v1', 'pyquest_learnstats_v1', 'pyquest_quests_v1', 'pyquest_lb_cache_v1'];

const sha256 = (value) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const isEntry = (entry) => Array.isArray(entry) && entry.length === 2 && entry.every((part) => typeof part === 'string') && entry[0].startsWith('pyquest_');
const xpOf = (backup) => Number(backup.data.pyquest_xp) || 0;

function createBackups({ dir, version, encrypt, decrypt }) {
  function list() {
    let names = [];
    try { names = fs.readdirSync(dir); } catch (error) { if (error.code !== 'ENOENT') throw error; }
    return names.map((name) => NAME.exec(name)).filter(Boolean)
      .map(([name, seq, day, reason]) => ({ file: path.join(dir, name), seq: Number(seq), day, reason }))
      .sort((a, b) => b.seq - a.seq); // sıra numarası: saat geri alınsa da en yeni dosya bellidir
  }

  // Bozuk ya da yarım dosya null döner.
  function read(file) {
    try {
      const backup = JSON.parse(fs.readFileSync(file, 'utf8'));
      const ok = backup.format === FORMAT && Object.entries(backup.data).every(isEntry)
        && backup.sha256 === sha256([backup.data, backup.device]);
      return ok ? backup : null;
    } catch { return null; }
  }

  function latest(reason) {
    for (const item of list()) {
      if (reason && item.reason !== reason) continue;
      const backup = read(item.file);
      if (backup) return backup;
    }
    return null;
  }

  // Bozuk dosyalar sayılmaz ve silinmez; en yüksek XP'li yedek sıfırlanmış kayıtlar yüzünden hiç silinmez.
  function prune() {
    const valid = list().map((item) => ({ ...item, backup: read(item.file) })).filter((item) => item.backup);
    const best = valid.reduce((top, item) => (xpOf(item.backup) > xpOf(top.backup) ? item : top), valid[0]);
    const days = new Set();
    const events = {};
    for (const item of valid) {
      let keep;
      if (item.reason === 'kapanis') {
        keep = !days.has(item.day) && days.size < KEEP_DAYS;
        if (keep) days.add(item.day);
      } else {
        events[item.reason] = (events[item.reason] || 0) + 1;
        keep = events[item.reason] <= KEEP_EVENTS;
      }
      if (!keep && item !== best) fs.rmSync(item.file, { force: true });
    }
  }

  // Her yedek yeni bir dosyadır: geçici dosyaya yazılır, geri okunup doğrulanır, sonra adını alır. Yazılamazsa hata fırlatır.
  function save(entries, reason) {
    if (!entries.every(isEntry)) throw new Error('Geçersiz kayıt');
    if (!entries.length) return null;
    const sorted = [...entries].sort(([a], [b]) => (a < b ? -1 : 1));
    const fingerprint = sha256(sorted.filter(([key]) => !VOLATILE.includes(key)));
    // Aynı kayıtlar yeniden yazılmaz: art arda sıfırlama ya da güncelleme eski sağlam yedekleri dışarı itmesin.
    if (latest(reason === 'kapanis' ? null : reason)?.fingerprint === fingerprint) return null;

    const secret = sorted.filter(([key]) => DEVICE_ONLY.includes(key));
    const data = Object.fromEntries(sorted.filter(([key]) => !DEVICE_ONLY.includes(key)));
    const device = secret.length ? encrypt(JSON.stringify(secret)) : null;
    const now = new Date();
    const day = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((part) => String(part).padStart(2, '0')).join('-');
    const backup = { format: FORMAT, createdAt: now.toISOString(), appVersion: version, reason, fingerprint, sha256: sha256([data, device]), device, data };

    fs.mkdirSync(dir, { recursive: true });
    const seq = String((list()[0]?.seq || 0) + 1).padStart(6, '0');
    const file = path.join(dir, `${seq}-${day}-${reason}.json`);
    const temp = path.join(dir, 'yazilan.tmp');
    fs.writeFileSync(temp, JSON.stringify(backup, null, 2), { flush: true });
    if (!read(temp)) throw new Error('Yedek doğrulanamadı');
    fs.renameSync(temp, file);
    try { prune(); } catch (error) { console.error('Eski yedekler temizlenemedi:', error); }
    return file;
  }

  // Yedekteki tüm kayıtlar; kimlik çözülemezse (başka Windows hesabı) yalnız ilerleme döner.
  function entriesOf(backup) {
    let secret = [];
    try { if (backup.device) secret = JSON.parse(decrypt(backup.device)).filter(isEntry); } catch { /* kimliksiz devam */ }
    return [...Object.entries(backup.data), ...secret];
  }

  // Sayfa betiklerinden önce çağrılır. savedVersion: kayıtları en son açan sürüm; kayıtlarla birlikte localStorage'da durur.
  // Sürüm değiştiyse önce yedek alınır. İşaret de ilerleme de yoksa depo silinmiş demektir: en yeni sağlam yedek döner.
  function open(entries, savedVersion) {
    if (savedVersion === version) return null;
    const progress = entries.some(([key, value]) => key === 'pyquest_done' || (key === 'pyquest_xp' && value !== '0'));
    if (savedVersion === null && !progress) {
      const backup = latest();
      if (backup) return { createdAt: backup.createdAt, entries: entriesOf(backup) };
      if (list().length) throw new Error('Yedeklerin hiçbiri okunamadı');
    }
    save(entries, 'guncelleme');
    return null;
  }

  return { open, save };
}

module.exports = { createBackups };
