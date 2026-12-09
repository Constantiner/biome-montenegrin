// Biomi desktop app: one window showing the bundled web app, confined to its own files.
const { app, BrowserWindow, Menu, ipcMain, nativeTheme, session, shell } = require('electron');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const DEV_URL = process.env.VITE_DEV_SERVER_URL; // set only by `npm run electron:dev`
const INDEX = path.join(__dirname, '..', 'dist', 'index.html');
const THEMES = new Set(['system', 'light', 'dark']);

app.setName('Biomi');

/** True for the app's own pages: the bundled files, or the dev server in development. */
function isOwnUrl(url) {
  if (DEV_URL) return url.startsWith(DEV_URL);
  const root = pathToFileURL(path.join(__dirname, '..', 'dist')).href;
  return url.startsWith(root + '/');
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 860,
    minWidth: 360,
    minHeight: 560,
    title: 'Biomi',
    show: false,
    backgroundColor: nativeTheme.shouldUseDarkColors ? '#11181d' : '#f5f7f8',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      webSecurity: true,
      spellcheck: false,
    },
  });

  win.once('ready-to-show', () => win.show());

  // Links that open a new window (photo sources, licences) go to the system browser.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) shell.openExternal(url);
    return { action: 'deny' };
  });

  // The window itself never leaves the app; an outside https link opens in the browser.
  win.webContents.on('will-navigate', (event, url) => {
    if (isOwnUrl(url)) return;
    event.preventDefault();
    if (url.startsWith('https://')) shell.openExternal(url);
  });

  if (DEV_URL) win.loadURL(DEV_URL);
  else win.loadFile(INDEX);
  return win;
}

/** Standard Mac menu with local labels. */
function buildMenu() {
  const template = [
    {
      label: 'Biomi',
      submenu: [
        { role: 'about', label: 'O aplikaciji Biomi' },
        { type: 'separator' },
        { role: 'hide', label: 'Sakrij Biomi' },
        { role: 'hideOthers', label: 'Sakrij ostale' },
        { role: 'unhide', label: 'Prikaži sve' },
        { type: 'separator' },
        { role: 'quit', label: 'Izađi iz aplikacije Biomi' },
      ],
    },
    {
      label: 'Uređivanje',
      submenu: [
        { role: 'copy', label: 'Kopiraj' },
        { role: 'selectAll', label: 'Izaberi sve' },
      ],
    },
    {
      label: 'Prikaz',
      submenu: [
        { role: 'resetZoom', label: 'Stvarna veličina' },
        { role: 'zoomIn', label: 'Uvećaj' },
        { role: 'zoomOut', label: 'Umanji' },
        { type: 'separator' },
        { role: 'togglefullscreen', label: 'Preko cijelog ekrana' },
        ...(DEV_URL ? [{ type: 'separator' }, { role: 'reload' }, { role: 'toggleDevTools' }] : []),
      ],
    },
    {
      label: 'Prozor',
      role: 'windowMenu',
      submenu: [
        { role: 'minimize', label: 'Spusti u Dock' },
        { role: 'zoom', label: 'Uvećaj prozor' },
        { role: 'close', label: 'Zatvori prozor' },
      ],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    const [win] = BrowserWindow.getAllWindows();
    if (win) {
      if (win.isMinimized()) win.restore();
      win.focus();
    }
  });

  // The page reports the theme choice so the window frame follows it.
  ipcMain.on('biomi:set-theme', (event, choice) => {
    if (!isOwnUrl(event.senderFrame?.url ?? '')) return;
    if (THEMES.has(choice)) nativeTheme.themeSource = choice;
  });

  app.whenReady().then(() => {
    // The app needs no camera, microphone, location or notifications.
    session.defaultSession.setPermissionRequestHandler((_wc, _perm, done) => done(false));
    session.defaultSession.setPermissionCheckHandler(() => false);
    app.setAboutPanelOptions({
      applicationName: 'Biomi',
      credits:
        'Kviz i atlas bioma za IX razred.\nFotografije: Wikimedia Commons (slobodne licence).',
    });
    // The packaged app takes its icon from the bundle; in development, show it in the Dock.
    if (DEV_URL && app.dock) app.dock.setIcon(path.join(__dirname, '..', 'build', 'icon.png'));
    buildMenu();
    createWindow();
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });

  app.on('window-all-closed', () => app.quit());

  // Never attach webviews or open other windows from the page.
  app.on('web-contents-created', (_e, contents) => {
    contents.on('will-attach-webview', (event) => event.preventDefault());
  });
}
