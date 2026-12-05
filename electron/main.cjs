const { app, BrowserWindow, ipcMain, screen } = require('electron');
const path = require('node:path');
const { autoUpdater } = require('electron-updater');

let mainWindow;
let muteWhenBackground = false;
autoUpdater.autoDownload = false;
autoUpdater.autoInstallOnAppQuit = true;
autoUpdater.allowPrerelease = false;

function sendUpdateStatus(status, message, extra = {}) {
  if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send('project-casino:update-status', { status, message, ...extra });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1600,
    height: 950,
    minWidth: 1050,
    minHeight: 650,
    title: 'Project Casino — RyZe Studios',
    icon: path.join(__dirname, '..', 'assets', 'project-casino.ico'),
    backgroundColor: '#080c16',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  if (!app.isPackaged) mainWindow.loadURL('http://127.0.0.1:5173');
  else mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  mainWindow.on('blur', () => {
    if (muteWhenBackground && mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.setAudioMuted(true);
  });
  mainWindow.on('focus', () => {
    if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.setAudioMuted(false);
  });
  mainWindow.on('closed', () => { mainWindow = null; });
}

ipcMain.handle('project-casino:version', () => app.getVersion());
ipcMain.handle('project-casino:set-mute-background', (_event, enabled) => {
  muteWhenBackground = Boolean(enabled);
  if (mainWindow && !mainWindow.isDestroyed() && mainWindow.isFocused()) mainWindow.webContents.setAudioMuted(false);
  return muteWhenBackground;
});
ipcMain.handle('project-casino:set-display-mode', (_event, mode) => {
  if (!mainWindow) return false;
  const display = screen.getDisplayMatching(mainWindow.getBounds());
  if (mode === 'fullscreen') {
    mainWindow.setFullScreen(true);
  } else if (mode === 'borderless') {
    mainWindow.setFullScreen(false);
    mainWindow.setBounds(display.bounds);
  } else {
    mainWindow.setFullScreen(false);
    mainWindow.setBounds({ width: 1600, height: 950, x: Math.round(display.workArea.x + (display.workArea.width - 1600) / 2), y: Math.round(display.workArea.y + (display.workArea.height - 950) / 2) });
  }
  return true;
});
ipcMain.handle('project-casino:check-updates', async () => {
  if (!app.isPackaged) return { message: 'Install the packaged Windows version to check for published updates.' };
  try {
    const result = await autoUpdater.checkForUpdates();
    return { message: result ? 'Update check complete.' : 'No update information is available.' };
  } catch (error) {
    sendUpdateStatus('error', error.message);
    throw error;
  }
});
ipcMain.handle('project-casino:download-update', async () => {
  if (!app.isPackaged) throw new Error('Updates are available in installed builds only.');
  return autoUpdater.downloadUpdate();
});
ipcMain.handle('project-casino:install-update', () => autoUpdater.quitAndInstall());

autoUpdater.on('checking-for-update', () => sendUpdateStatus('checking', 'Checking for Project Casino updates…'));
autoUpdater.on('update-available', info => sendUpdateStatus('available', `Version ${info.version} is available. Download it when ready.`, { version: info.version }));
autoUpdater.on('update-not-available', () => sendUpdateStatus('current', 'You are running the latest available version.'));
autoUpdater.on('download-progress', progress => sendUpdateStatus('downloading', `Downloading update: ${Math.round(progress.percent)}%`, { percent: progress.percent }));
autoUpdater.on('update-downloaded', info => sendUpdateStatus('downloaded', `Version ${info.version} is ready to install. Restart the game to update.`, { version: info.version }));
autoUpdater.on('error', error => sendUpdateStatus('error', `Updater error: ${error.message}`));

app.whenReady().then(() => {
  createWindow();
  if (app.isPackaged) setTimeout(() => autoUpdater.checkForUpdates().catch(error => sendUpdateStatus('error', error.message)), 8000);
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
