const { app, BrowserWindow, globalShortcut, Tray, Menu, ipcMain, clipboard, screen } = require('electron');
const path = require('path');

let mbWindow = null;
let tray = null;

function createTrayWindow() {
  mbWindow = new BrowserWindow({
    width: 440,
    height: 600,
    show: false,
    frame: false,
    fullscreenable: false,
    resizable: true,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      enableRemoteModule: true
    }
  });

  mbWindow.loadFile(path.join(__dirname, 'src', 'index.html'));

  // Hide window when it loses focus (tray behavior)
  mbWindow.on('blur', () => {
    if (!mbWindow.webContents.isDevToolsOpened()) {
      mbWindow.hide();
    }
  });
}

function toggleWindow() {
  if (!mbWindow) return;
  if (mbWindow.isVisible()) {
    mbWindow.hide();
  } else {
    showWindow();
  }
}

function showWindow() {
  if (!mbWindow) return;
  const position = getWindowPosition();
  mbWindow.setPosition(position.x, position.y, false);
  mbWindow.show();
  mbWindow.focus();
}

function getWindowPosition() {
  const windowBounds = mbWindow.getBounds();
  const primaryDisplay = screen.getPrimaryDisplay();
  const workArea = primaryDisplay.workArea;

  // Center top / tray area positioning
  const x = Math.round(workArea.x + (workArea.width / 2) - (windowBounds.width / 2));
  const y = Math.round(workArea.y + 30);

  return { x, y };
}

function createTray() {
  // Create simple native tray icon fallback
  const nativeImage = require('electron').nativeImage;
  // Create 16x16 icon programmatically if file doesn't exist
  const icon = nativeImage.createFromPath(path.join(__dirname, 'src', 'icon.png'));

  tray = new Tray(icon.isEmpty() ? nativeImage.createEmpty() : icon);
  tray.setToolTip('PromptVault & Snippet Deck (Cmd+Shift+P)');

  const contextMenu = Menu.buildFromTemplate([
    { label: 'Open PromptVault (Cmd+Shift+P)', click: () => showWindow() },
    { type: 'separator' },
    { label: 'Toggle Always on Top', type: 'checkbox', checked: true, click: (menuItem) => {
      mbWindow.setAlwaysOnTop(menuItem.checked);
    }},
    { label: 'Quit', click: () => app.quit() }
  ]);

  tray.on('click', () => toggleWindow());
  tray.on('right-click', () => tray.popUpContextMenu(contextMenu));
}

app.whenReady().then(() => {
  createTrayWindow();
  createTray();

  // Register Global Shortcut
  const ret = globalShortcut.register('CommandOrControl+Shift+P', () => {
    toggleWindow();
  });

  if (!ret) {
    console.log('Shortcut registration failed');
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createTrayWindow();
  });
});

// IPC Handler to copy text directly to system clipboard
ipcMain.handle('copy-to-clipboard', (event, text) => {
  clipboard.writeText(text);
  return true;
});

// IPC Handler to hide window after selection
ipcMain.handle('hide-window', () => {
  if (mbWindow && mbWindow.isVisible()) {
    mbWindow.hide();
  }
  return true;
});

// IPC Handler to resize window if needed
ipcMain.handle('resize-window', (event, { width, height }) => {
  if (mbWindow) {
    mbWindow.setSize(width, height);
  }
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
