const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('pyquestAPI', {
  runPython: (code, options) => ipcRenderer.invoke('run-python', code, options),
  runJavaScript: (code) => ipcRenderer.invoke('run-javascript', code),
  getPythonStatus: () => ipcRenderer.invoke('python-status'),
  getVersion: () => ipcRenderer.invoke('app-version'),
  openContact: () => ipcRenderer.invoke('open-contact'),
  sendInput: (runId, line) => ipcRenderer.invoke('run-input', runId, line),
  stopRun: (runId) => ipcRenderer.invoke('run-stop', runId),
  onInputRequest: (callback) => ipcRenderer.on('run-input-request', (_event, request) => callback(request)),
});
