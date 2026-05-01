import '@testing-library/jest-dom'
import { vi } from 'vitest'

// Mock Electron APIs globally for tests
const mockElectronAPI = {
  setAlwaysOnTop: vi.fn().mockResolvedValue(true),
  closeWindow: vi.fn().mockResolvedValue(undefined),
  minimizeWindow: vi.fn().mockResolvedValue(undefined),
  createStickyNote: vi.fn().mockResolvedValue(undefined),
  getWindowInfo: vi.fn().mockResolvedValue({
    position: [100, 100] as [number, number],
    size: [256, 256] as [number, number],
    isAlwaysOnTop: false
  }),
  saveNote: vi.fn().mockResolvedValue(true),
  loadNotes: vi.fn().mockResolvedValue([]),
  onWindowMoved: vi.fn().mockReturnValue(() => {}),
  onWindowResized: vi.fn().mockReturnValue(() => {})
}

Object.defineProperty(window, 'electronAPI', {
  value: mockElectronAPI,
  writabl