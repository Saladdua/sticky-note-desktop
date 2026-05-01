import { app, BrowserWindow, screen, ipcMain, Menu, Tray, nativeImage } from 'electron'
import { join } from 'path'
import { fileURLToPath } from 'url'

const __dirname = fileURLToPath(new URL('.', import.meta.url))

class StickyNotesApp {
  private windows: Set<BrowserWindow> = new Set()
  private tray: Tray | null = null
  private isQuitting = false

  constructor() {
    this.setupApp()
    this.setupIPC()
  }

  private setupApp(): void {
    // Enable live reloads for Electron in development
    if (!app.isPackaged) {
      require('electron-reload')(__dirname, {
        electron: join(__dirname, '../../node_modules/.bin/electron'),
        hardResetMethod: 'exit'
      })
    }

    app.whenReady().then(() => {
      this.createTrayIcon()
      this.createInitialWindow()
    })

    // Handle app activation (macOS behavior)
    app.on('activate', () => {
      if (this.windows.size === 0) {
        this.createInitialWindow()
      }
    })

    // Prevent app from quitting when all windows are closed
    app.on('window-all-closed', () => {
      // Keep the app running in the background
      if (process.platform !== 'darwin' && !this.isQuitting) {
        // Don't quit - keep running in tray
      } else if (this.isQuitting) {
        app.quit()
      }
    })

    // Handle app before quit
    app.on('before-quit', () => {
      this.isQuitting = true
    })
  }

  private createTrayIcon(): void {
    // Create tray icon (this keeps the app accessible)
    const trayIcon = nativeImage.createFromDataURL(
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAAABGdBTUEAALGPC/xhBQAAACBjSFJNAAB6JgAAgIQAAPoAAACA6AAAdTAAAOpgAAA6mAAAF3CculE8AAAAB3RJTUUH5QcRDjkAm8+SaAAAAGBQTFRF////9tMP9tMP9tMP9tMP9tMP9tMP9tMP9tMP9tMP9tMP9tMP9tMP9tMP9tMP9tMP9tMP9tMP9tMP9tMP9tMP9tMP9tMP9tMP9tMP9tMP9tMP9tMP9tMP9tMP9tMP9tMP///+UMeqAAAAH3RSTlMAAQIDBAUGBwgJCgsMDQ4PEBESExQVFhcYGRobHB0eHyYgNQkAAAABYktHRACIBR1IAAAA7klEQVQ4y4XTSRaCMBQE0MpYwgSMGgUHnOeJ/W+wfSGy/8GX6+VqV7VIJpNJgn8kCJBAkiQJgiAIEvJHBJLJZJJjqFGQBAEgCAJJEiRJEEiSJAiCgOTJNk1T13WdZZmmaaIoiiJJkiRJkiRJkiRJkiRJkqTJfDbNeDY5h9M0TRFF/VHEPxJP13V9/+maBsAyA4LANwxDLgSDYRiGYej7dh2HUdR13fegqmoeBEHQdR2AbW+bZpmm2b2wH4ZhGF8zTIgA2LZdVVXf95umyfO8riuHQ9w0TdO0rW9LMmiapu/7tm3btu1ZZ1kWRVF2qm0OcX7DRNF5KQAAAABJRU5ErkJggg=='
    )

    this.tray = new Tray(trayIcon)
    this.tray.setToolTip('Sticky Notes')

    // Create context menu for tray
    const contextMenu = Menu.buildFromTemplate([
      {
        label: 'New Note',
        click: () => this.createStickyNote()
      },
      {
        label: 'Show All Notes',
        click: () => this.showAllWindows()
      },
      { type: 'separator' },
      {
        label: 'Quit',
        click: () => {
          this.isQuitting = true
          app.quit()
        }
      }
    ])

    this.tray.setContextMenu(contextMenu)

    // Double-click to create new note
    this.tray.on('double-click', () => {
      this.createStickyNote()
    })
  }

  private createInitialWindow(): void {
    this.createStickyNote()
  }

  private createStickyNote(options: {
    x?: number
    y?: number
    width?: number
    height?: number
    content?: string
  } = {}): BrowserWindow {
    const { workAreaSize } = screen.getPrimaryDisplay()

    // Default positioning: center of screen with random offset
    const defaultX = Math.floor(workAreaSize.width / 2 - 128 + (Math.random() - 0.5) * 200)
    const defaultY = Math.floor(workAreaSize.height / 2 - 128 + (Math.random() - 0.5) * 200)

    const window = new BrowserWindow({
      width: options.width || 256,
      height: options.height || 256,
      x: options.x || defaultX,
      y: options.y || defaultY,
      minWidth: 128,
      minHeight: 128,
      maxWidth: 512,
      maxHeight: 512,
      frame: false,
      transparent: true,
      alwaysOnTop: false,
      skipTaskbar: true, // This prevents it from appearing in Alt+Tab
      show: false,
      titleBarStyle: 'hidden',
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
        enableRemoteModule: false,
        preload: join(__dirname, 'preload.js')
      }
    })

    // Track this window
    this.windows.add(window)

    // Load the React app
    if (app.isPackaged) {
      window.loadFile(join(__dirname, '../renderer/index.html'))
    } else {
      window.loadURL('http://localhost:5173')
    }

    // Show when ready
    window.once('ready-to-show', () => {
      window.show()
    })

    // Remove from tracking when closed
    window.on('closed', () => {
      this.windows.delete(window)
    })

    // Handle window moving (for repositioning)
    window.on('moved', () => {
      const position = window.getPosition()
      window.webContents.send('window-moved', position)
    })

    // Handle window resizing
    window.on('resized', () => {
      const size = window.getSize()
      window.webContents.send('window-resized', size)
    })

    return window
  }

  private showAllWindows(): void {
    this.windows.forEach(window => {
      if (!window.isVisible()) {
        window.show()
      }
      if (window.isMinimized()) {
        window.restore()
      }
    })
  }

  private setupIPC(): void {
    // Create new sticky note
    ipcMain.handle('create-sticky-note', async (event, options) => {
      return this.createStickyNote(options)
    })

    // Close current window
    ipcMain.handle('close-window', async (event) => {
      const window = BrowserWindow.fromWebContents(event.sender)
      if (window) {
        window.close()
      }
    })

    // Minimize current window
    ipcMain.handle('minimize-window', async (event) => {
      const window = BrowserWindow.fromWebContents(event.sender)
      if (window) {
        window.minimize()
      }
    })

    // Get window info
    ipcMain.handle('get-window-info', async (event) => {
      const window = BrowserWindow.fromWebContents(event.sender)
      if (window) {
        return {
          position: window.getPosition(),
          size: window.getSize(),
          isAlwaysOnTop: window.isAlwaysOnTop()
        }
      }
      return null
    })

    // Set window always on top
    ipcMain.handle('set-always-on-top', async (event, flag: boolean) => {
      const window = BrowserWindow.fromWebContents(event.sender)
      if (window) {
        window.setAlwaysOnTop(flag)
        return flag
      }
      return false
    })

    // Save note content (for persistence)
    ipcMain.handle('save-note', async (event, noteData) => {
      // TODO: Implement note persistence to file system
      console.log('Saving note:', noteData)
      return true
    })

    // Load saved notes
    ipcMain.handle('load-notes', async () => {
      // TODO: Implement loading notes from file system
      return []
    })
  }
}

// Initialize the app
new StickyNotesApp()