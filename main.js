const { app, BrowserWindow, session } = require('electron');
const path = require('path');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      webviewTag: true,
      // Allow navigation and new windows
      enableBlinkFeatures: 'OverlayScrollbars',
    },
    frame: true,
    resizable: true,
    alwaysOnTop: true,
    // THIS IS THE KEY: Set content protection to exclude from screen capture
    contentProtection: true,
    titleBarStyle: 'hiddenInset',
    backgroundColor: '#1e1e1e',
    title: 'Invisible Browser'
  });

  // CRITICAL: Set the window to be excluded from screen capture
  // This works on macOS to hide from Zoom, Teams, Google Meet, etc.
  if (process.platform === 'darwin') {
    mainWindow.setContentProtection(true);
  }

  // Configure session for better browsing
  session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
    callback({
      responseHeaders: {
        ...details.responseHeaders,
        'Content-Security-Policy': ['']
      }
    });
  });

  mainWindow.loadFile('index.html');

  // Optional: Open DevTools in development
  // mainWindow.webContents.openDevTools();

  mainWindow.on('closed', function () {
    mainWindow = null;
  });

  console.log('✅ Invisible Browser created with content protection enabled');
  console.log('   Window should be invisible to screen sharing');
}

app.whenReady().then(() => {
  // Hide from Dock on macOS for extra stealth
  if (process.platform === 'darwin' && app.dock) {
    app.dock.hide();
  }
  
  createWindow();

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') app.quit();
});

// Enable more permissive web security for webview
app.commandLine.appendSwitch('disable-features', 'OutOfBlinkCors');
app.commandLine.appendSwitch('disable-web-security');
