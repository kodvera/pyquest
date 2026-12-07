// Otomatik güncelleme (ana süreç). Denetim, indirme ve SHA-512 doğrulaması electron-updater'ındır;
// burada durum tutulur, sürüm bilgisi sıkı denetlenir ve kullanıcı istemeden hiçbir şey inmez ya da kurulmaz.

// 'latest' yalnız kararlı sürümler. 'beta' yapılırsa beta.yml izlenir ve ön sürümler kabul edilir.
const CHANNEL = 'latest';
const STABLE = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
const PRERELEASE = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(-[0-9a-z]+(\.[0-9a-z]+)*)?$/;
const MAX_NOTES = 50_000;

// Dosya adı tam eşleşmeli: latest.yml başka bir adresi ya da başka bir programı gösteremez.
function assertValid(info, channel = CHANNEL) {
  const { version, files } = info;
  const file = Array.isArray(files) && files.length === 1 ? files[0] : null;
  if (!(channel === 'latest' ? STABLE : PRERELEASE).test(version)
    || file?.url !== `PyQuest-Setup-${version}.exe`
    || !/^[A-Za-z0-9+/]{86}==$/.test(file.sha512)) {
    throw Object.assign(new Error('Geçersiz güncelleme bilgisi'), { code: 'INVALID' });
  }
}

function reasonOf(error) {
  // Akış hatasının metnine GitHub'ın bütün XML'i eklenir; o kısım sınıflandırmayı yanıltmasın.
  const text = `${error?.code || ''} ${error?.message || error}`.split('\nXML:')[0];
  if (/ENOSPC/.test(text)) return 'disk';
  if (/ERR_(INTERNET|NAME|NETWORK|CONNECTION|ADDRESS|PROXY|TIMED_OUT)|ENOTFOUND|ECONN|ETIMEDOUT|EAI_AGAIN|CONTENT_LENGTH|INCOMPLETE|aborted|cancelled/.test(text)) return 'offline';
  if (/HttpError: \d|NOT_FOUND/.test(text)) return 'server';
  if (/INVALID|CHECKSUM|NO_CHECKSUM/.test(text)) return 'invalid';
  return 'server';
}

// load() yalnız desteklenen kopyada çağrılır: kaynak kodda ve zip pakette electron-updater yüklenmez.
function createUpdater({ version, supported, load, onChange = () => {}, stallMs = 120_000, checkMs = 60_000 }) {
  let state = { status: supported ? 'idle' : 'unsupported', current: version };
  let updater = null;
  const set = (next) => {
    state = { current: version, ...next };
    onChange(state);
    return state;
  };

  function instance() {
    if (updater) return updater;
    updater = load();
    updater.autoDownload = false;
    updater.autoInstallOnAppQuit = false; // kurulum yalnız "Yeniden başlat ve kur" ile
    updater.disableWebInstaller = true;
    // shortcut: her güncelleme tam iner (~120 MB). Parçalı indirme takılınca iptal edilemiyor; kütüphane düzeltince aç.
    updater.disableDifferentialDownload = true;
    if (CHANNEL !== 'latest') updater.channel = CHANNEL;
    updater.allowPrerelease = CHANNEL !== 'latest';
    updater.allowDowngrade = false; // channel ataması bunu true yapar, sonra gelmeli
    updater.requestHeaders = { 'x-user-staging-id': 'pyquest' }; // kütüphanenin kişiye özel kimliği gönderilmez
    updater.on('error', () => {}); // dinleyici yoksa Node süreci düşürür; hatalar aşağıda yakalanır
    return updater;
  }

  // Electron'un ağ katmanında electron-updater'ın zaman aşımı çalışmaz; sonsuz beklemeyi burada kes.
  async function fetchInfo() {
    let timer;
    const timeout = new Promise((_resolve, reject) => {
      timer = setTimeout(() => {
        updater.checkForUpdatesPromise = null; // kütüphane yoksa yeniden denemede aynı takılı isteği döndürür
        reject(Object.assign(new Error('Zaman aşımı'), { code: 'ETIMEDOUT' }));
      }, checkMs);
    });
    const result = await Promise.race([instance().checkForUpdates(), timeout]).finally(() => clearTimeout(timer));
    if (!result?.isUpdateAvailable) return null;
    assertValid(result.updateInfo);
    const { releaseNotes } = result.updateInfo;
    return {
      token: result.cancellationToken,
      found: { version: result.updateInfo.version, notes: typeof releaseNotes === 'string' ? releaseNotes.slice(0, MAX_NOTES) : '' },
    };
  }

  const busy = () => ['unsupported', 'checking', 'downloading', 'ready', 'installing'].includes(state.status);

  async function check() {
    if (busy()) return state;
    set({ status: 'checking' });
    try {
      const info = await fetchInfo();
      return set(info ? { status: 'available', ...info.found } : { status: 'none' });
    } catch (error) {
      return set({ status: 'error', step: 'check', reason: reasonOf(error) });
    }
  }

  async function download() {
    if (busy() || !state.version) return state;
    let found = { version: state.version, notes: state.notes };
    set({ status: 'downloading', ...found, percent: 0 });
    let stall;
    let onProgress;
    try {
      // Bilgi yeniden alınır: bildirimden sonra sürüm geri çekilmiş ya da yenilenmiş olabilir.
      const info = await fetchInfo();
      if (!info) return set({ status: 'none' });
      found = info.found;
      const watch = () => {
        clearTimeout(stall);
        stall = setTimeout(() => info.token.cancel(), stallMs);
      };
      onProgress = ({ percent, transferred, total }) => {
        watch();
        set({ status: 'downloading', ...found, percent: Math.min(100, Math.max(0, Math.floor(percent) || 0)), transferred, total });
      };
      updater.on('download-progress', onProgress);
      watch();
      await updater.downloadUpdate(info.token);
      return set({ status: 'ready', ...found });
    } catch (error) {
      return set({ status: 'error', step: 'download', reason: reasonOf(error), ...found });
    } finally {
      clearTimeout(stall);
      if (onProgress) updater.removeListener('download-progress', onProgress);
    }
  }

  return {
    state: () => state,
    check,
    download,
    // Pencere kapanmadan önce işaretlenir; kurulum will-quit'te, yedek alınıp Python süreci kapandıktan sonra başlar.
    prepareInstall() {
      if (state.status !== 'ready') return false;
      set({ ...state, status: 'installing' });
      return true;
    },
    installOnQuit() {
      if (state.status === 'installing') updater.quitAndInstall(true, true); // sessiz kur, sonra uygulamayı aç
    },
  };
}

module.exports = { createUpdater, assertValid, reasonOf };
