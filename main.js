import { app, BrowserWindow, dialog, shell } from 'electron'
import path from 'node:path'

if (!app.requestSingleInstanceLock()) app.exit()

let win
app.on('second-instance', () => { if (win?.isMinimized()) win.restore(); win?.focus() })
app.on('window-all-closed', () => app.quit())

app.whenReady().then(async () => {
  process.env.PORT = '0' // any free port
  process.env.DOWNLOAD_DIR = path.join(app.getPath('downloads'), 'Torrents')
  try {
    const { ready } = await import('./server.js')
    const url = `http://localhost:${await ready}`
    win = new BrowserWindow({ width: 820, height: 640, autoHideMenuBar: true })
    win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
    await win.loadURL(url)
  } catch (err) {
    dialog.showErrorBox('Torrent Downloader could not start', String(err?.stack || err))
    app.quit()
  }
})
