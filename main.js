const { app, BrowserWindow, dialog, ipcMain } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const catalog = require('./catalog');

/* watch the music folder; nudge the renderer (debounced) when
   anything inside it changes — adds, deletes, renames. */
let watcher = null, watchTimer = null;
function watchFolder(win) {
  if (watcher) { watcher.close(); watcher = null; }
  const folder = catalog.getFolder();
  if (!folder) return;
  try {
    watcher = fs.watch(folder, { recursive: true }, () => {
      clearTimeout(watchTimer);
      watchTimer = setTimeout(() => {
        if (!win.isDestroyed()) win.webContents.send('lib:changed');
      }, 1500);
    });
  } catch {}
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1400,
    height: 900,
    title: 'melddeck two · v2.10',
    backgroundColor: '#FBF6EE',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  win.loadFile(path.join(__dirname, 'renderer', 'melddeck2.html'));
  return win;
}

app.whenReady().then(() => {
  catalog.open(app.getPath('userData'));

  ipcMain.handle('lib:getFolder', () => catalog.getFolder());
  ipcMain.handle('lib:chooseFolder', async (e) => {
    const win = BrowserWindow.fromWebContents(e.sender);
    const r = await dialog.showOpenDialog(win, {
      title: 'choose your music folder',
      properties: ['openDirectory'],
    });
    if (r.canceled || !r.filePaths.length) return null;
    catalog.setFolder(r.filePaths[0]);
    watchFolder(win);
    return r.filePaths[0];
  });
  ipcMain.handle('lib:sync', () => catalog.sync());
  ipcMain.handle('lib:rows', () => catalog.rows());
  ipcMain.handle('lib:saveAnalysis', (e, id, res) => catalog.saveAnalysis(id, res));
  ipcMain.handle('lib:setGroup', (e, id, grp) => catalog.setGroup(id, grp));
  ipcMain.handle('lib:readFile', (e, p) => catalog.readTrackFile(p));
  ipcMain.handle('engine:assets', () => {
    const dist = path.join(__dirname, 'node_modules', 'rubberband-wasm', 'dist');
    return {
      glue: fs.readFileSync(path.join(dist, 'index.esm.js'), 'utf8'),
      wasm: fs.readFileSync(path.join(dist, 'rubberband.wasm')),
    };
  });

  const win = createWindow();
  watchFolder(win);

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
