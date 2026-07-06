/// <reference types="vitest/globals" />
import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import StickyNote from './StickyNote'

const { mockInvoke, mockWindow } = vi.hoisted(() => {
  const mockWindow = {
    label: 'test-note',
    setAlwaysOnTop: vi.fn().mockResolvedValue(undefined),
    close: vi.fn().mockResolvedValue(undefined),
    minimize: vi.fn().mockResolvedValue(undefined),
    startResizeDragging: vi.fn().mockResolvedValue(undefined),
    outerPosition: vi.fn().mockResolvedValue({ x: 100, y: 100 }),
    outerSize: vi.fn().mockResolvedValue({ width: 320, height: 320 }),
    onResized: vi.fn().mockResolvedValue(() => {}),
    onMoved: vi.fn().mockResolvedValue(() => {}),
  }
  return { mockInvoke: vi.fn().mockResolvedValue(null), mockWindow }
})

vi.mock('@tauri-apps/api/core', () => ({ invoke: mockInvoke }))
vi.mock('@tauri-apps/api/window', () => ({ getCurrentWindow: () => mockWindow }))

describe('StickyNote', () => {
  const defaultProps = {
    id: 'test-note',
    initialContent: '',
    color: 'yellow' as const,
    onContentChange: vi.fn()
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders with placeholder text when content is empty', () => {
    render(<StickyNote {...defaultProps} />)
    expect(screen.getByPlaceholderText('Click to start typing...')).toBeInTheDocument()
  })

  it('renders with initial content when provided', () => {
    render(<StickyNote {...defaultProps} initialContent="Test note content" />)
    expect(screen.getByDisplayValue('Test note content')).toBeInTheDocument()
  })

  it('calls onContentChange when text is entered', () => {
    const onContentChange = vi.fn()
    render(<StickyNote {...defaultProps} onContentChange={onContentChange} />)

    const textarea = screen.getByPlaceholderText('Click to start typing...')
    fireEvent.change(textarea, { target: { value: 'New content' } })

    expect(onContentChange).toHaveBeenCalledWith('New content')
  })

  it('applies correct color class for yellow', () => {
    render(<StickyNote {...defaultProps} color="yellow" />)
    expect(document.querySelector('.bg-amber-100\\/90')).toBeInTheDocument()
  })

  it('applies correct color class for blue', () => {
    render(<StickyNote {...defaultProps} color="blue" />)
    expect(document.querySelector('.bg-blue-100\\/90')).toBeInTheDocument()
  })

  it('closes the window when close button is clicked', () => {
    render(<StickyNote {...defaultProps} />)
    fireEvent.click(screen.getByTitle('Close'))
    expect(mockWindow.close).toHaveBeenCalled()
  })

  it('minimizes the window when minimize button is clicked', () => {
    render(<StickyNote {...defaultProps} />)
    fireEvent.click(screen.getByTitle('Minimize'))
    expect(mockWindow.minimize).toHaveBeenCalled()
  })

  it('invokes new_note command when new note button is clicked', () => {
    render(<StickyNote {...defaultProps} />)
    fireEvent.click(screen.getByTitle('New note'))
    expect(mockInvoke).toHaveBeenCalledWith('new_note')
  })

  it('invokes delete_note command with note id when delete button is clicked', () => {
    render(<StickyNote {...defaultProps} />)
    fireEvent.click(screen.getByTitle('Delete note'))
    expect(mockInvoke).toHaveBeenCalledWith('delete_note', { id: 'test-note' })
  })

  it('toggles always on top state', () => {
    render(<StickyNote {...defaultProps} />)
    fireEvent.click(screen.getByTitle('Pin on top'))
    expect(mockWindow.setAlwaysOnTop).toHaveBeenCalledWith(true)

    fireEvent.click(screen.getByTitle('Unpin'))
    expect(mockWindow.setAlwaysOnTop).toHaveBeenCalledWith(false)
  })

  describe('checklist mode', () => {
    it('converts plain lines to checklist items when toggled', () => {
      render(<StickyNote {...defaultProps} initialContent={'task one\ntask two'} />)
      fireEvent.click(screen.getByTitle('Switch to checklist'))

      expect(screen.getAllByRole('checkbox')).toHaveLength(2)
      expect(screen.getByDisplayValue('task one')).toBeInTheDocument()
      expect(screen.getByDisplayValue('task two')).toBeInTheDocument()
    })

    it('starts in checklist mode when content is checklist-formatted', () => {
      render(<StickyNote {...defaultProps} initialContent={'[ ] open\n[x] done'} />)

      const checkboxes = screen.getAllByRole('checkbox')
      expect(checkboxes).toHaveLength(2)
      expect(checkboxes[0]).not.toBeChecked()
      expect(checkboxes[1]).toBeChecked()
    })

    it('serializes checked state back into content on toggle', () => {
      const onContentChange = vi.fn()
      render(
        <StickyNote
          {...defaultProps}
          initialContent={'[ ] task one'}
          onContentChange={onContentChange}
        />
      )

      fireEvent.click(screen.getByRole('checkbox'))
      expect(onContentChange).toHaveBeenCalledWith('[x] task one')
    })

    it('strips checklist markers when toggled back to text', () => {
      render(<StickyNote {...defaultProps} initialContent={'[ ] task one'} />)
      fireEvent.click(screen.getByTitle('Switch to text'))

      expect(screen.getByDisplayValue('task one')).toBeInTheDocument()
      expect(screen.queryByRole('checkbox')).not.toBeInTheDocument()
    })
  })
})
