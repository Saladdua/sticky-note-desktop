import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import StickyNote from './StickyNote'

// Mock the electronAPI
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

// Mock window.electronAPI
Object.defineProperty(window, 'electronAPI', {
  value: mockElectronAPI,
  writable: true
})

describe('StickyNote', () => {
  const defaultProps = {
    id: 'test-note',
    initialContent: '',
    color: 'yellow' as const,
    onContentChange: vi.fn(),
    onDelete: vi.fn()
  }

  it('renders with placeholder text when content is empty', () => {
    render(<StickyNote {...defaultProps} />)

    expect(screen.getByPlaceholderText('Type your note here...')).toBeInTheDocument()
  })

  it('renders with initial content when provided', () => {
    render(
      <StickyNote
        {...defaultProps}
        initialContent="Test note content"
      />
    )

    expect(screen.getByDisplayValue('Test note content')).toBeInTheDocument()
  })

  it('calls onContentChange when text is entered', () => {
    const onContentChange = vi.fn()
    render(<StickyNote {...defaultProps} onContentChange={onContentChange} />)

    const textarea = screen.getByPlaceholderText('Type your note here...')
    fireEvent.change(textarea, { target: { value: 'New content' } })

    expect(onContentChange).toHaveBeenCalledWith('New content')
  })

  it('applies correct color classes', () => {
    const { rerender } = render(<StickyNote {...defaultProps} color="pink" />)

    let container = document.querySelector('.bg-note-pink')
    expect(container).toBeInTheDocument()

    rerender(<StickyNote {...defaultProps} color="blue" />)
    container = document.querySelector('.bg-note-blue')
    expect(container).toBeInTheDocument()
  })

  it('handles close button click', async () => {
    render(<StickyNote {...defaultProps} />)

    const closeButton = screen.getByTitle('Close')
    fireEvent.click(closeButton)

    expect(mockElectronAPI.closeWindow).toHaveBeenCalled()
  })

  it('handles minimize button click', async () => {
    render(<StickyNote {...defaultProps} />)

    const minimizeButton = screen.getByTitle('Minimize')
    fireEvent.click(minimizeButton)

    expect(mockElectronAPI.minimizeWindow).toHaveBeenCalled()
  })

  it('handles new note button click', async () => {
    render(<StickyNote {...defaultProps} />)

    const newNoteButton = screen.getByTitle('New note')
    fireEvent.click(newNoteButton)

    expect(mockElectronAPI.createStickyNote).toHaveBeenCalled()
  })

  it('toggles always on top state', async () => {
    render(<StickyNote {...defaultProps} />)

    const alwaysOnTopButton = screen.getByTitle('Enable always on top')
    fireEvent.click(alwaysOnTopButton)

    expect(mockElectronAPI.setAlwaysOnTop).toHaveBeenCalledWith(true)
  })
})