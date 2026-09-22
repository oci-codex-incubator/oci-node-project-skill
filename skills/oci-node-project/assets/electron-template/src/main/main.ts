import { app, BrowserWindow, ipcMain, session } from 'electron';
import { join } from 'node:path';

function createWindow() {
  const window = new BrowserWindow({ webPreferences: { preload: join(import.meta.dirname, '../preload/preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false } });
  session.defaultSession.setPermissionRequestHandler((_webContents, _permission, callback) => callback(false));
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  void window.loadFile(join(import.meta.dirname, '../../src/renderer/index.html'));
}
ipcMain.handle('app:version', (event) => event.senderFrame.url.startsWith('file:') ? app.getVersion() : undefined);
app.whenReady().then(createWindow);
