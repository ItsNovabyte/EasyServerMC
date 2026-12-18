const { app, BrowserWindow, ipcMain, dialog, clipboard, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const { EsmcCore } = require('./core');

let win = null;
let core = null;

function dataDir() {
  if (!app.isPackaged) return process.env.ESMC_DATA_DIR || path.join(__dirname, '..', 'data-dev');
  // Portable: data next to the exe if really writable, else userData
  const portable = path.join(path.dirname(app.getPath('exe')), 'EasyServerMC-Daten');
  try {
    fs.mkdirSync(portable, { recursive: true });
    const probe = path.join(portable, '.write-test');
    fs.writeFileSync(probe, 'ok'); fs.unlinkSync(probe);
    return portable;
  } catch { return path.join(app.getPath('userData'), 'data'); }
}

function createWindow() {
  win = new BrowserWindow({
    width: 1440, height: 900, minWidth: 900, minHeight: 620,
    title: 'EasyServerMC (ESMC)',
    backgroundColor: '#0b0714',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true, nodeIntegration: false, sandbox: true,
    },
  });
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', e => e.preventDefault());
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  if (process.env.ESMC_SCREENSHOT) {
    win.webContents.once('did-finish-load', () => setTimeout(async () => {
      if (process.env.ESMC_SCREENSHOT_VIEW) {
        await win.webContents.executeJavaScript(
          `document.querySelector('[data-nav="${process.env.ESMC_SCREENSHOT_VIEW}"]')?.click()`);
        await new Promise(r => setTimeout(r, 1800));
      }
      const img = await win.webContents.capturePage();
      fs.writeFileSync(process.env.ESMC_SCREENSHOT, img.toPNG());
      app.quit();
    }, 3500));
  }
  win.on('closed', () => { win = null; });
}

if (!app.requestSingleInstanceLock()) { app.quit(); }
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(() => {
  try {
    core = new EsmcCore(dataDir(), (ev) => {
    if (win && !win.isDestroyed()) win.webContents.send('esmc-event', ev);
  });
  const h = (name, fn) => ipcMain.handle(name, async (_e, ...args) => {
    try { return { ok: true, value: await fn(...args) }; }
    catch (err) { return { ok: false, error: String(err && err.message || err) }; }
  });
  h('getState', () => core.getState());
  h('createServer', cfg => core.createServer(cfg));
  h('updateServer', (id, cfg) => core.updateServer(id, cfg));
  h('deleteServer', id => core.deleteServer(id));
  h('startServer', id => core.startServer(id));
  h('stopServer', id => core.stopServer(id));
  h('restartServer', id => core.restartServer(id));
  h('killServer', id => core.killServer(id));
  h('sendCommand', (id, cmd) => core.sendCommand(id, cmd));
  h('getLog', id => id === '__velocity__' ? core.velLog.slice() : core.getLog(id));
  h('listVersions', type => core.listVersions(type));
  h('listFiles', (id, rel) => core.listFiles(id, rel));
  h('readText', (id, rel) => core.readText(id, rel));
  h('writeText', (id, rel, text) => core.writeText(id, rel, text));
  h('deleteFile', (id, rel) => core.deleteFile(id, rel));
  h('uploadFiles', (id, rel, paths) => core.uploadFiles(id, rel, paths));
  h('openFolder', async (id, rel) => {
    const err = await shell.openPath(core.safePath(id, rel || ''));
    if (err) throw new Error('Ordner konnte nicht geoeffnet werden: ' + err);
    return true;
  });
  h('listBackups', id => core.listBackups(id));
  h('createBackup', id => core.createBackup(id));
  h('restoreBackup', (id, name) => core.restoreBackup(id, name));
  h('deleteBackup', (id, name) => core.deleteBackup(id, name));
  h('listWorlds', id => core.listWorlds(id));
  h('deleteWorld', (id, name) => core.deleteWorld(id, name));
  h('getLists', id => core.getLists(id));
  h('listAction', (id, kind, action, name) => core.listAction(id, kind, action, name));
  h('getSchedules', () => core.getSchedules());
  h('saveSchedule', s => core.saveSchedule(s));
  h('deleteSchedule', id => core.deleteSchedule(id));
  h('setNetworkMember', (id, m) => core.setNetworkMember(id, m));
  h('startNetwork', () => core.startNetwork());
  h('stopNetwork', () => core.stopNetwork());
  h('updateNetwork', cfg => core.updateNetwork(cfg));
  h('saveSettings', s => core.saveSettings(s));
  h('getBackground', () => core.getBackground());
  h('copyText', text => { clipboard.writeText(String(text)); return true; });
  h('openExternal', url => {
    if (!/^https:\/\//.test(String(url))) throw new Error('Nur https-Links erlaubt');
    return shell.openExternal(url);
  });
  h('pickFiles', async () => {
    const r = await dialog.showOpenDialog(win, { properties: ['openFile', 'multiSelections'],
      filters: [{ name: 'Plugins/Mods/JAR', extensions: ['jar', 'zip'] }, { name: 'Alle Dateien', extensions: ['*'] }] });
    return r.canceled ? [] : r.filePaths;
  });
  h('pickBackground', async () => {
    const r = await dialog.showOpenDialog(win, { properties: ['openFile'],
      filters: [{ name: 'Bilder', extensions: ['png', 'jpg', 'jpeg', 'webp', 'gif'] }] });
    if (r.canceled || !r.filePaths[0]) return null;
    const file = r.filePaths[0];
    const ext = path.extname(file).slice(1).toLowerCase().replace('jpg', 'jpeg');
    if (fs.statSync(file).size > 8 * 1024 * 1024) throw new Error('Bild zu gross (max 8 MB)');
    const buf = fs.readFileSync(file);
    return `data:image/${ext};base64,` + buf.toString('base64');
  });
  } catch (err) {
    dialog.showErrorBox('EasyServerMC konnte nicht starten / could not start',
      String(err && err.message || err) + '\n\nDatenordner / data folder: ' + dataDir());
    app.quit(); return;
  }
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

let quitting = false;
app.on('before-quit', async (e) => {
  if (quitting || !core) return;
  const anyRunning = core.state.servers.some(s => core.isRunning(s.id) || core.runtime(s.id).busy)
    || (core.velProc && core.velProc.exitCode === null) || core._velBusy;
  if (!anyRunning) return;
  e.preventDefault();
  if (!process.env.ESMC_SCREENSHOT) {
    const r = dialog.showMessageBoxSync(win, { type: 'warning',
      title: 'EasyServerMC schliessen?',
      message: 'Es laufen noch Server. Sie werden sauber gestoppt.',
      detail: 'Running servers will be stopped cleanly.',
      buttons: ['Server stoppen & schliessen', 'Abbrechen'], defaultId: 1, cancelId: 1 });
    if (r !== 0) return;
  }
  quitting = true;
  try { await core.shutdownAll(); } catch {}
  app.quit();
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
