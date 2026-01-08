# 🔒 Invisible Browser

A privacy-focused web browser built with Electron that remains **completely invisible** during screen sharing sessions (Zoom, Teams, Google Meet, Discord, etc.). Perfect for maintaining privacy during presentations, meetings, or live streams.

## ✨ Features

- 🚫 **Screen Share Protection**: Invisible to all screen capture/sharing software on macOS
- 🗂️ **Tab Management**: Full multi-tab browsing with tab bar
- 🌐 **Full Web Browsing**: Visit any website, watch videos, use web apps
- ⌨️ **Keyboard Shortcuts**: Efficient tab and navigation controls
- 🎨 **Modern UI**: Clean, dark-themed interface
- 🔍 **Smart URL Bar**: Auto-detects URLs vs search queries
- 🚀 **Quick Links**: Fast access to popular websites
- 🔄 **Standard Browser Controls**: Back, forward, reload buttons

## 🛠️ Installation

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Setup

1. Install dependencies:
```bash
npm install
```

2. Run the application:
```bash
npm start
```

## 🎮 Usage

### Basic Navigation
1. Enter a URL or search term in the address bar
2. Press Enter or click "Go"
3. Use navigation buttons or keyboard shortcuts

### Tab Management
- **New Tab**: Click "+ New Tab" button or press `Cmd/Ctrl + T`
- **Close Tab**: Click × on tab or press `Cmd/Ctrl + W`
- **Switch Tabs**: Click on any tab

### Keyboard Shortcuts
- `Cmd/Ctrl + T` - Open new tab
- `Cmd/Ctrl + W` - Close current tab
- `Cmd/Ctrl + L` - Focus URL bar
- `Cmd/Ctrl + R` - Reload page
- `Cmd/Ctrl + [` - Go back
- `Cmd/Ctrl + ]` - Go forward
- `Enter` - Navigate to URL/search

### Quick Links
Click any of the quick link tiles on the welcome screen:
- 🔍 Google
- 💻 GitHub
- ▶️ YouTube
- 🗨️ Reddit
- 🐦 Twitter
- 📚 Stack Overflow

## 🔐 How It Works

The browser uses Electron's `contentProtection: true` feature, which leverages macOS's native screen capture protection APIs. When enabled:

1. The window is marked as "protected content" at the OS level
2. Screen sharing applications receive a blank/black window instead of the actual content
3. Works with all major screen sharing platforms (Zoom, Teams, Meet, Discord, OBS, etc.)

### Key Implementation
```javascript
mainWindow = new BrowserWindow({
  contentProtection: true,  // Main protection flag
  // ... other options
});

// Additional macOS-specific protection
if (process.platform === 'darwin') {
  mainWindow.setContentProtection(true);
}
```

## 🖥️ Platform Support

- ✅ **macOS**: Full support with native content protection
- ⚠️ **Windows**: Limited support (may not work with all screen sharing apps)
- ⚠️ **Linux**: Limited support (depends on window manager)

**Note**: Screen share protection works best on macOS due to native OS APIs.

## 🎯 Use Cases

- **Presentations**: Research notes while presenting
- **Meetings**: Check references during video calls
- **Live Streaming**: Browse privately while streaming
- **Teaching**: Prepare materials without showing them
- **Interviews**: Look up information during online interviews

## ⚙️ Configuration

### Hide from Dock (macOS)
The app automatically hides from the macOS dock for extra stealth. You can disable this by commenting out:

```javascript
// In main.js
if (process.platform === 'darwin' && app.dock) {
  app.dock.hide();  // Comment this line to show in dock
}
```

### Window Size
Adjust the default window size in `main.js`:

```javascript
mainWindow = new BrowserWindow({
  width: 1280,   // Change width
  height: 800,   // Change height
  // ...
});
```

### Always On Top
The browser stays on top of other windows by default. To disable:

```javascript
mainWindow = new BrowserWindow({
  alwaysOnTop: false,  // Change to false
  // ...
});
```

## 🔧 Development

### Enable DevTools
Uncomment this line in `main.js`:

```javascript
mainWindow.webContents.openDevTools();
```

### Debug Mode
Run with development flag:

```bash
npm run dev
```

## 🚨 Important Notes

1. **Ethical Use**: This tool is for privacy and productivity. Always respect meeting rules and policies.

2. **Legal Compliance**: Some organizations prohibit hidden screens during meetings. Use responsibly.

3. **Testing**: Test your screen share protection before important meetings:
   - Start a screen share on Zoom/Teams/etc.
   - Open the Invisible Browser
   - Verify it appears blank/black to viewers

4. **Limitations**: 
   - May not work on all platforms equally
   - Some screen recorders might still capture content
   - Corporate security software might detect the protection

## 🐛 Troubleshooting

### Browser not invisible?
- Ensure you're on macOS for best results
- Check that `contentProtection: true` is set
- Restart the application
- Update to latest Electron version

### Websites not loading?
- Check your internet connection
- Some sites may block embedded browsing
- Try opening DevTools to see console errors

### Tabs not working?
- Refresh the application
- Check console for JavaScript errors
- Ensure webview tag is enabled in Electron

## 📝 License

MIT License - feel free to use and modify!

## 🤝 Contributing

Contributions welcome! Feel free to:
- Report bugs
- Suggest features
- Submit pull requests

## ⚠️ Disclaimer

This software is provided for educational and privacy purposes. Users are responsible for complying with their organization's policies and local laws regarding screen recording and privacy. The developers assume no liability for misuse of this software.

---

**Built with Electron** | **Inspired by privacy-first browsing**
