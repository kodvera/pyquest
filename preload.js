const { contextBridge, ipcRenderer } = require('electron');

// Kayıtları en son açan sürüm. 'pyquest_' ile başlamaz: sıfırlama, yedek indirme ve yükleme ona dokunmaz.
const VERSION_KEY = 'pyquest-data-version';
const storedEntries = () => Object.keys(localStorage).filter((key) => key.startsWith('pyquest_')).map((key) => [key, localStorage.getItem(key)]);
const backupNow = (reason) => ipcRenderer.sendSync('data-save', storedEntries(), reason) === true;

// Sayfa betiklerinden önce çalışır: sürüm değiştiyse yedek alınır, depo silinmişse son sağlam yedek geri yazılır.
const opened = ipcRenderer.sendSync('data-open', storedEntries(), localStorage.getItem(VERSION_KEY));
if (opened) {
  try {
    opened.restore?.entries.forEach(([key, value]) => localStorage.setItem(key, value));
    localStorage.setItem(VERSION_KEY, opened.version);
  } catch (error) {
    // Yarım ilerleme kalmasın: sonraki açılış geri yüklemeyi yeniden dener. Yalnız işaret yazılamadıysa kayıtlar zaten yerindedir.
    if (opened.restore) {
      ['pyquest_done', 'pyquest_xp'].forEach((key) => localStorage.removeItem(key));
      ipcRenderer.sendSync('data-restore-failed', String(error.message));
    }
  }
}
// İşaret yoksa geri yükleme tamamlanmamıştır; boş kayıtlar yedeklerin önüne geçmesin.
const backupIfChanged = () => { if (localStorage.getItem(VERSION_KEY)) backupNow('kapanis'); };
window.addEventListener('beforeunload', backupIfChanged); // pagehide geç kalır: pencere kapanırken ana süreç yanıt vermez
setInterval(backupIfChanged, 10 * 60 * 1000); // elektrik kesintisinde beforeunload gelmez

contextBridge.exposeInMainWorld('pyquestAPI', {
  runPython: (code, options) => ipcRenderer.invoke('run-python', code, options),
  runJavaScript: (code) => ipcRenderer.invoke('run-javascript', code),
  getPythonStatus: () => ipcRenderer.invoke('python-status'),
  getVersion: () => ipcRenderer.invoke('app-version'),
  restoredFrom: opened?.restore?.createdAt || null,
  backupNow,
  exportBackup: (text) => ipcRenderer.invoke('backup-export', text),
  exportPortableBackup: (text, password) => ipcRenderer.invoke('backup-export-portable', text, password),
  importBackup: (text, password) => ipcRenderer.invoke('backup-import', text, password),
  update: {
    get: () => ipcRenderer.invoke('update-get'),
    check: () => ipcRenderer.invoke('update-check'),
    download: () => ipcRenderer.invoke('update-download'),
    isBusy: () => ipcRenderer.invoke('update-busy'),
    install: () => ipcRenderer.invoke('update-install'),
    onState: (callback) => ipcRenderer.on('update-state', (_event, state) => callback(state)),
  },
  openContact: () => ipcRenderer.invoke('open-contact'),
  sendInput: (runId, line) => ipcRenderer.invoke('run-input', runId, line),
  stopRun: (runId) => ipcRenderer.invoke('run-stop', runId),
  onInputRequest: (callback) => ipcRenderer.on('run-input-request', (_event, request) => callback(request)),
});
