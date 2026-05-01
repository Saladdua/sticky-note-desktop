import { contextBridge, ipcRenderer } from 'electron'

// Define the API interface for type safety
export interface ElectronAPI {
  // Window management
  createStickyNote: (options?: {
    x?: number
    y?: number
    width?: number
    height?: number
    content?: string
  }) => Promise<void>
  closeWindow: () => Promise<void>
  minimizeWindow: () => Promise<void>
  getWindowInfo: () => Promise<{
    position: [number, number]
    size: [number, number]
    isAlwaysOnTop: boolean
  } | null>
  setAlwaysOnTop: (flag: boolean) => Promise<boolean>

  // Note management
  saveNote: (noteData: {
    id: string
    content: string
    position: [number, number]
    size: [number, number]
    color: string
    createdAt: string
    updatedAt: string
  }) => Promise<boolean>
  loadNotes: () => Promise<any[]>

  // Event listeners
  onWindowMoved: (callback: (position: [number, number]) => void) => () => void
  onWindowResized: (callback: (size: [number, number]) => void) => () => void
}

// Safely expose APIs to the renderer process
const electronAPI: ElectronAPI = {
  // Window management
  createStickyNote: (options) => ipcRenderer.invoke('create-sticky-note', options),
  closeWindow: () => ipcRenderer.invoke('close-window'),
  minimizeWindow: () => ipcRenderer.invoke('minimize-window'),
  getWindowInfo: () => ipcRenderer.invoke('get-window-info'),
  setAlwaysOnTop: (flag) => ipcRenderer.invoke('set-always-on-top', flag),

  // Note management
  saveNote: (noteData) => ipcRenderer.invoke('save-note', noteData),
  loadNotes: () => ipcRenderer.invoke('load-notes'),

  // Event listeners
  onWindowMoved: (callback) => {
    const subscription = (event: any, position: [number, number]) => callback(position)
    ipcRenderer.on('window-moved', subscription)

    // Return cleanup function
    return () => {
      ipcRenderer.removeListener('window-moved', subscription)
    }
  },

  onWindowResized: (callback) => {
    const subscription = (event: any, size: [number, number]) => callback(size)
    ipcRenderer.on('window-resized', subscription)

    // Return cleanup function
    return () => {
      ipcRenderer.removeListener('window-resized', subscription)
    }
  }
}

// Expose the API to the renderer process
contextBridge.exposeInMainWorld('electronAPI', electronAPI)

// Export the type for use in renderer
export default electronAPI