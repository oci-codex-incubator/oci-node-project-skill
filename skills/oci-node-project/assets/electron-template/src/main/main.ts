import { app, BrowserWindow, ipcMain, session } from 'electron';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { allowVersionRequest, rendererPreferences } from './security.js';

const rendererPath = join(import.meta.dirname, '../../src/renderer/index.html');
const rendererUrl = pathToFileURL(rendererPath).href;

function createWindow() {
  const window = new BrowserWindow({ webPreferences: {
    ...rendererPreferences, preload: join(import.meta.dirname, '../preload/preload.cjs'),
  } });
  session.defaultSession.setPermissionRequestHandler((_contents, _permission, callback) => callback(false));
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  window.webContents.on('will-navigate', (event, url) => {
    if (url !== rendererUrl) event.preventDefault();
  });
  void window.loadFile(rendererPath);
}

ipcMain.handle('app:version', (event, ...args: unknown[]) => {
  if (!allowVersionRequest(event.senderFrame?.url,
    event.senderFrame === event.sender.mainFrame, args, rendererUrl)) {
    throw new Error('Untrusted version request');
  }
  return app.getVersion();
});
app.whenReady().then(createWindow);
