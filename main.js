const { app, BrowserWindow, ipcMain, screen } = require('electron');
const path = require('path');
const fs = require('fs');

let gameWindow = null;
let collectionWindow = null;
let fishCollection = {};
let dataPath = null;

function loadCollection() {
  try {
    if (fs.existsSync(dataPath)) {
      return JSON.parse(fs.readFileSync(dataPath, 'utf8'));
    }
  } catch {}
  return {};
}

function saveCollection() {
  try {
    fs.writeFileSync(dataPath, JSON.stringify(fishCollection, null, 2));
  } catch {}
}

function createGameWindow() {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;
  const W = 180, H = 280;

  gameWindow = new BrowserWindow({
    width: W,
    height: H,
    x: width - W - 12,
    y: height - H - 12,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    hasShadow: false,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
  });

  gameWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  gameWindow.setAlwaysOnTop(true, 'floating');
  gameWindow.setIgnoreMouseEvents(true, { forward: true });
}

app.whenReady().then(() => {
  dataPath = path.join(app.getPath('userData'), 'fishing-collection.json');
  fishCollection = loadCollection();

  if (process.platform === 'darwin') app.dock.hide();

  createGameWindow();
});

app.on('window-all-closed', () => app.quit());

ipcMain.on('mouse-enter', () => {
  if (gameWindow) gameWindow.setIgnoreMouseEvents(false);
});

ipcMain.on('mouse-leave', () => {
  if (gameWindow) gameWindow.setIgnoreMouseEvents(true, { forward: true });
});

ipcMain.handle('add-fish', (event, fish) => {
  const key = fish.name;
  const isNew = !fishCollection[key];

  if (!fishCollection[key]) {
    fishCollection[key] = { name: fish.name, emoji: fish.emoji, count: 0, maxSize: 0, rarity: fish.rarity };
  }
  fishCollection[key].count++;
  if (fish.size > fishCollection[key].maxSize) {
    fishCollection[key].maxSize = fish.size;
  }
  saveCollection();

  if (collectionWindow && !collectionWindow.isDestroyed()) {
    collectionWindow.webContents.send('collection-updated', fishCollection);
  }

  return { isNew };
});

ipcMain.handle('get-collection', () => fishCollection);

ipcMain.on('open-collection', () => {
  if (collectionWindow && !collectionWindow.isDestroyed()) {
    collectionWindow.close();
    return;
  }

  const COL_W = 280, COL_H = 400;
  const GAP = 8;

  // Position relative to the current game window location
  const [gx, gy] = gameWindow.getPosition();
  const display = screen.getDisplayNearestPoint({ x: gx, y: gy });
  const wa = display.workArea;

  // Try to open to the left; fall back to the right if it would go off-screen
  let cx = gx - COL_W - GAP;
  if (cx < wa.x) cx = gx + 180 + GAP;

  // Clamp vertically within the work area
  let cy = gy;
  if (cy + COL_H > wa.y + wa.height) cy = wa.y + wa.height - COL_H;
  if (cy < wa.y) cy = wa.y;

  collectionWindow = new BrowserWindow({
    width: COL_W,
    height: COL_H,
    x: cx,
    y: cy,
    frame: false,
    transparent: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    hasShadow: true,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
  });

  collectionWindow.loadFile(path.join(__dirname, 'renderer', 'collection.html'));
  collectionWindow.setAlwaysOnTop(true, 'floating');
  collectionWindow.on('closed', () => { collectionWindow = null; });
});

ipcMain.on('close-collection', () => {
  if (collectionWindow && !collectionWindow.isDestroyed()) collectionWindow.close();
});

ipcMain.on('move-window', (event, { x, y }) => {
  if (gameWindow) gameWindow.setPosition(x, y);
});

ipcMain.on('quit-app', () => app.quit());
