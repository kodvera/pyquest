// Otomatik yerel yedek (ana süreç). Kayıtlar localStorage'ın mantıksal kopyasıdır; açık LevelDB dosyaları kopyalanmaz.
// Dosyalar <userData>/backups içinde, pyquest-backup-v2 biçimindedir: ilerleme ('data') ve sıralama kimliği ('device')
// ayrı ayrı safeStorage ile şifrelenir (enc.data, enc.device). Eski pyquest-backup-v1 dosyaları hâlâ okunur.
const fs = require('fs');
const path = require('path');
const { createHash, createCipheriv, createDecipheriv, randomBytes, scryptSync } = require('crypto');

const FORMAT = 'pyquest-backup-v2';
const V1 = 'pyquest-backup-v1'; // eski otomatik yedekler ve Ayarlar > Yedekten yükle'nin doğruladığı düz biçim
// Ayarlar > Taşınabilir yedek indir: kullanıcının parolasıyla şifrelenir (scrypt + AES-256-GCM), her bilgisayarda açılır.
const PORTABLE = 'pyquest-backup-portable-v1';
const MIN_PASSWORD = 8;
const SCRYPT = { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
const NAME = /^(\d{6,})-(\d{4}-\d{2}-\d{2})-(kapanis|guncelleme|sifirlama|yukleme)\.json$/;
const KEEP_DAYS = 7; // kapanış: günde en yeni bir dosya, son 7 kullanım günü
const KEEP_EVENTS = 3; // güncelleme, sıfırlama ve yükleme öncesi: her türden son 3 dosya
// practice.js ile aynı liste: sıralama kimliği yalnız 'device' alanına yazılır, elle dışa aktarılan dosyaya hiç.
const { DEVICE_ONLY } = require(path.join(__dirname, 'practice.js'));
// Süre sayaçları her oturumda değişir; tek başına yeni yedek gerektirmez.
const VOLATILE = ['pyquest_study_seconds_v1', 'pyquest_learnstats_v1', 'pyquest_quests_v1', 'pyquest_lb_cache_v1'];

const sha256 = (value) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const isEntry = (entry) => Array.isArray(entry) && entry.length === 2 && entry.every((part) => typeof part === 'string') && entry[0].startsWith('pyquest_');
const xpOf = (backup) => Number(backup.data.pyquest_xp) || 0;
const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

// encrypt: metin → base64 ya da şifreleme kullanılamıyorsa null. decrypt: çözemezse hata fırlatır.
function createBackups({ dir, version, encrypt, decrypt }) {
  function list() {
    let names = [];
    try { names = fs.readdirSync(dir); } catch (error) { if (error.code !== 'ENOENT') throw error; }
    return names.map((name) => NAME.exec(name)).filter(Boolean)
      .map(([name, seq, day, reason]) => ({ file: path.join(dir, name), seq: Number(seq), day, reason }))
      .sort((a, b) => b.seq - a.seq); // sıra numarası: saat geri alınsa da en yeni dosya bellidir
  }

  // Bozuk, yarım ya da bu hesapta çözülemeyen dosya null döner. Dönen nesnede 'data' her zaman düz metindir,
  // 'device' şifreli kalır (entriesOf çözer).
  function read(file) {
    let backup;
    try {
      backup = JSON.parse(fs.readFileSync(file, 'utf8'));
      if (backup.format === V1 || (backup.format === FORMAT && backup.encrypted === false)) {
        const ok = isObject(backup.data) && backup.sha256 === sha256([backup.data, backup.device]);
        return ok && Object.entries(backup.data).every(isEntry) ? backup : null;
      }
      const { enc } = backup;
      if (backup.format !== FORMAT || backup.encrypted !== true || typeof enc?.data !== 'string'
        || backup.sha256 !== sha256([enc.data, enc.device])) return null;
    } catch { return null; }
    try {
      const data = JSON.parse(decrypt(backup.enc.data));
      if (!isObject(data) || !Object.entries(data).every(isEntry)) throw new Error('geçersiz içerik');
      return { ...backup, data, device: backup.enc.device };
    } catch (error) {
      console.warn(`Yedek çözülemedi, atlanıyor: ${path.basename(file)} (${error.message})`);
      return null;
    }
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

  // Her yedek yeni bir dosyadır: geçici dosyaya yazılır, geri okunup çözülür ve karşılaştırılır, sonra adını alır.
  // Yazılamazsa hata fırlatır. Şifreleme yoksa (ör. Linux'ta anahtarlık yok) ilerleme 'encrypted: false' ile düz yazılır,
  // kimlik hiç yazılmaz: aynı ilerleme localStorage'da zaten şifresiz durur, yedeksiz kalmak ise veri kaybı riskidir.
  function save(entries, reason) {
    if (!entries.every(isEntry)) throw new Error('Geçersiz kayıt');
    if (!entries.length) return null;
    const sorted = [...entries].sort(([a], [b]) => (a < b ? -1 : 1));
    // Değerlerin tek yönlü özeti: dosyada düz değer bırakmaz.
    const fingerprint = sha256(sorted.filter(([key]) => !VOLATILE.includes(key)));
    const secret = sorted.filter(([key]) => DEVICE_ONLY.includes(key));
    const data = Object.fromEntries(sorted.filter(([key]) => !DEVICE_ONLY.includes(key)));
    const plain = JSON.stringify(data);
    const encData = encrypt(plain);
    // Aynı kayıtlar yeniden yazılmaz: art arda sıfırlama ya da güncelleme eski sağlam yedekleri dışarı itmesin.
    // Önceki dosya şifresizse (v1 ya da encrypted: false) ve artık şifrelenebiliyorsa yine yazılır.
    const previous = latest(reason === 'kapanis' ? null : reason);
    if (previous?.fingerprint === fingerprint && (previous.encrypted === true || !encData)) return null;
    const device = encData && secret.length ? encrypt(JSON.stringify(secret)) : null;
    const now = new Date();
    const day = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((part) => String(part).padStart(2, '0')).join('-');
    const head = { format: FORMAT, createdAt: now.toISOString(), appVersion: version, reason, fingerprint };
    let backup;
    if (encData) {
      backup = { ...head, encrypted: true, sha256: sha256([encData, device]), enc: { data: encData, device } };
    } else {
      console.warn('Şifreleme kullanılamıyor: yedek şifresiz yazılıyor (encrypted: false), sıralama kimliği yazılmıyor.');
      backup = { ...head, encrypted: false, sha256: sha256([data, null]), device: null, data };
    }

    fs.mkdirSync(dir, { recursive: true });
    const seq = String((list()[0]?.seq || 0) + 1).padStart(6, '0');
    const file = path.join(dir, `${seq}-${day}-${reason}.json`);
    const temp = path.join(dir, 'yazilan.tmp');
    fs.writeFileSync(temp, JSON.stringify(backup, null, 2), { flush: true });
    let verified = false;
    try {
      const check = read(temp);
      verified = Boolean(check) && JSON.stringify(check.data) === plain && (!device || decrypt(device) === JSON.stringify(secret));
    } catch { /* doğrulanamadı */ }
    if (!verified) {
      fs.rmSync(temp, { force: true });
      throw new Error('Yedek doğrulanamadı');
    }
    fs.renameSync(temp, file);
    try { prune(); } catch (error) { console.error('Eski yedekler temizlenemedi:', error); }
    return file;
  }

  // Yedekteki tüm kayıtlar; kimlik çözülemezse yalnız ilerleme döner.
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

  // Ayarlar > Yedek indir: practice.buildBackup'ın düz v1 metnini v2'ye sarar. Kimlik zaten içinde değildir.
  function exportText(text) {
    const { createdAt, data } = JSON.parse(text);
    const enc = encrypt(JSON.stringify(data));
    return JSON.stringify({ format: FORMAT, createdAt, ...(enc ? { encrypted: true, enc: { data: enc } } : { encrypted: false, data }) }, null, 2);
  }

  // Ayarlar > Yedekten yükle: v2'yi practice.parseBackup'ın doğruladığı düz v1 metnine çevirir. v1 ve tanınmayan
  // metin olduğu gibi geçer (parseBackup reddeder). Bu hesapta çözülemeyen şifreli dosya { locked: true } döner.
  // Taşınabilir dosya parolasız { needsPassword: true }, yanlış parolayla { wrongPassword: true } döner.
  function importText(text, password) {
    let file;
    try { file = JSON.parse(text); } catch { return { text }; }
    if (file?.format === PORTABLE) return openPortable(file, password);
    if (file?.format !== FORMAT) return { text };
    if (file.encrypted === false) return { text: JSON.stringify({ format: V1, createdAt: file.createdAt, data: file.data }) };
    try {
      return { text: JSON.stringify({ format: V1, createdAt: file.createdAt, data: JSON.parse(decrypt(file.enc.data)) }) };
    } catch { return { locked: true }; }
  }

  return { open, save, exportText, importText, exportPortable };
}

const portableKey = (password, salt) => scryptSync(String(password).normalize('NFC'), salt, 32, SCRYPT);

// practice.buildBackup'ın düz v1 metnini parolayla şifreler. Kimlik (DEVICE_ONLY) zaten içinde değildir.
function exportPortable(text, password) {
  if (typeof password !== 'string' || [...password].length < MIN_PASSWORD) throw new Error('Parola en az 8 karakter olmalı');
  const { createdAt, data } = JSON.parse(text);
  if (!isObject(data) || !Object.entries(data).every(isEntry)) throw new Error('Geçersiz kayıt');
  const salt = randomBytes(16);
  const iv = randomBytes(12);
  const head = { format: PORTABLE, createdAt, kdf: { name: 'scrypt', N: SCRYPT.N, r: SCRYPT.r, p: SCRYPT.p, salt: salt.toString('base64') }, cipher: 'aes-256-gcm' };
  const cipher = createCipheriv('aes-256-gcm', portableKey(password, salt), iv);
  cipher.setAAD(Buffer.from(JSON.stringify(head)));
  const body = Buffer.concat([cipher.update(JSON.stringify(data), 'utf8'), cipher.final()]);
  return JSON.stringify({ ...head, iv: iv.toString('base64'), tag: cipher.getAuthTag().toString('base64'), data: body.toString('base64') }, null, 2);
}

function openPortable(file, password) {
  if (typeof password !== 'string' || !password) return { needsPassword: true };
  const { kdf } = file;
  if (kdf?.name !== 'scrypt' || kdf.N !== SCRYPT.N || kdf.r !== SCRYPT.r || kdf.p !== SCRYPT.p || file.cipher !== 'aes-256-gcm') return { text: '' };
  const head = { format: PORTABLE, createdAt: file.createdAt, kdf, cipher: file.cipher };
  try {
    const decipher = createDecipheriv('aes-256-gcm', portableKey(password, Buffer.from(kdf.salt, 'base64')), Buffer.from(file.iv, 'base64'));
    decipher.setAAD(Buffer.from(JSON.stringify(head)));
    decipher.setAuthTag(Buffer.from(file.tag, 'base64'));
    const plain = Buffer.concat([decipher.update(Buffer.from(file.data, 'base64')), decipher.final()]).toString('utf8');
    return { text: JSON.stringify({ format: V1, createdAt: file.createdAt, data: JSON.parse(plain) }) };
  } catch {
    return { wrongPassword: true }; // yanlış parola ya da değiştirilmiş dosya: GCM etiketi tutmaz
  }
}

module.exports = { createBackups, MIN_PASSWORD };
