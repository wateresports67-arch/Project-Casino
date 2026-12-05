const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('projectCasino', {
  getAppVersion: () => ipcRenderer.invoke('project-casino:version'),
  setMuteWhenBackground: enabled => ipcRenderer.invoke('project-casino:set-mute-background', Boolean(enabled)),
  setDisplayMode: mode => ipcRenderer.invoke('project-casino:set-display-mode', mode),
  checkForUpdates: () => ipcRenderer.invoke('project-casino:check-updates'),
  downloadUpdate: () => ipcRenderer.invoke('project-casino:download-update'),
  installUpdate: () => ipcRenderer.invoke('project-casino:install-update'),
  onUpdateStatus: callback => {
    const listener = (_event, data) => callback(data);
    ipcRenderer.on('project-casino:update-status', listener);
    return () => ipcRenderer.removeListener('project-casino:update-status', listener);
  }
});
