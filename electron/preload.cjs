const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('projectCasino', {
  getAppVersion: () => ipcRenderer.invoke('project-gta-x:version'),
  setMuteWhenBackground: enabled => ipcRenderer.invoke('project-gta-x:set-mute-background', Boolean(enabled)),
  setDisplayMode: mode => ipcRenderer.invoke('project-gta-x:set-display-mode', mode),
  checkForUpdates: () => ipcRenderer.invoke('project-gta-x:check-updates'),
  downloadUpdate: () => ipcRenderer.invoke('project-gta-x:download-update'),
  installUpdate: () => ipcRenderer.invoke('project-gta-x:install-update'),
  onUpdateStatus: callback => {
    const listener = (_event, data) => callback(data);
    ipcRenderer.on('project-gta-x:update-status', listener);
    return () => ipcRenderer.removeListener('project-gta-x:update-status', listener);
  }
});
