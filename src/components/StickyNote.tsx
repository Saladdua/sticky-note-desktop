import React, { useState, useRef, useEffect, useCallback } from 'react'
import { invoke } from '@tauri-apps/api/core'
import { getCurrentWindow } from '@tauri-apps/api/window'
import type { NoteColor } from '../types/note'

interface StickyNoteProps {
  id: string
  initialContent?: string
  color?: NoteColor
  initialCreatedAt?: string | null
  initialUpdatedAt?: Date | null
  onContentChange?: (content: string) => void
}

interface ChecklistItem {
  checked: boolean
  text: string
}

const colorClasses: Record<NoteColor, string> = {
  yellow: 'bg-amber-100/90 hover:bg-amber-100 focus-within:bg-amber-100',
  pink: 'bg-pink-100/90 hover:bg-pink-100 focus-within:bg-pink-100',
  green: 'bg-green-100/90 hover:bg-green-100 focus-within:bg-green-100',
  blue: 'bg-blue-100/90 hover:bg-blue-100 focus-within:bg-blue-100',
  purple: 'bg-purple-100/90 hover:bg-purple-100 focus-within:bg-purple-100',
  orange: 'bg-orange-100/90 hover:bg-orange-100 focus-within:bg-orange-100'
}

const colorDotClasses: Record<NoteColor, string> = {
  yellow: 'bg-amber-300',
  pink: 'bg-pink-300',
  green: 'bg-green-300',
  blue: 'bg-blue-300',
  purple: 'bg-purple-300',
  orange: 'bg-orange-300'
}

const NOTE_COLORS: NoteColor[] = ['yellow', 'pink', 'green', 'blue', 'purple', 'orange']
const RELATIVE_TIME_TICK_MS = 30_000

const getRelativeTime = (date: Date): string => {
  const diffMs = Date.now() - date.getTime()
  const diffMins = Math.floor(diffMs / 60_000)
  const diffHours = Math.floor(diffMins / 60)
  const diffDays = Math.floor(diffHours / 24)
  if (diffMins < 1) return 'just now'
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  return `${diffDays}d ago`
}

const parseChecklist = (text: string): ChecklistItem[] => {
  const lines = text.split('\n')
  if (lines.length === 0) return [{ checked: false, text: '' }]
  return lines.map(line => {
    if (line.startsWith('[x] ')) return { checked: true, text: line.slice(4) }
    if (line.startsWith('[ ] ')) return { checked: false, text: line.slice(4) }
    return { checked: false, text: line }
  })
}

const serializeChecklist = (items: ChecklistItem[]): string =>
  items.map(item => `${item.checked ? '[x]' : '[ ]'} ${item.text}`).join('\n')

const looksLikeChecklist = (text: string): boolean => {
  const nonEmpty = text.split('\n').filter(l => l.trim())
  return nonEmpty.length > 0 && nonEmpty.every(l => l.startsWith('[ ] ') || l.startsWith('[x] '))
}

const StickyNote: React.FC<StickyNoteProps> = ({
  id,
  initialContent = '',
  color: initialColor = 'yellow',
  initialCreatedAt = null,
  initialUpdatedAt = null,
  onContentChange
}) => {
  const [content, setContent] = useState(initialContent)
  const [color, setColor] = useState<NoteColor>(initialColor)
  const [isAlwaysOnTop, setIsAlwaysOnTop] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const [isFocused, setIsFocused] = useState(false)
  const [isChecklistMode, setIsChecklistMode] = useState(() => looksLikeChecklist(initialContent))
  const [lastEditedAt, setLastEditedAt] = useState<Date | null>(initialUpdatedAt)
  const [, setTimeTick] = useState(0)

  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const contentRef = useRef(content)
  contentRef.current = content
  const colorRef = useRef(color)
  colorRef.current = color
  const positionRef = useRef<[number, number]>([300, 300])
  const sizeRef = useRef<[number, number]>([320, 320])
  const createdAtRef = useRef(initialCreatedAt ?? new Date().toISOString())

  const showControls = isHovered || isFocused

  useEffect(() => {
    if (!lastEditedAt) return
    const interval = setInterval(() => setTimeTick(t => t + 1), RELATIVE_TIME_TICK_MS)
    return () => clearInterval(interval)
  }, [lastEditedAt])

  const buildNotePayload = useCallback(
    (overrides: Partial<{ content: string; color: NoteColor }> = {}) => ({
      id,
      content: overrides.content ?? contentRef.current,
      position: positionRef.current,
      size: sizeRef.current,
      color: overrides.color ?? colorRef.current,
      createdAt: createdAtRef.current,
      updatedAt: new Date().toISOString(),
    }),
    [id]
  )

  const updateContent = (newContent: string) => {
    setContent(newContent)
    setLastEditedAt(new Date())
    onContentChange?.(newContent)
  }

  // ── Text mode ─────────────────────────────────────────────────────────────

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    updateContent(e.target.value)
  }

  // ── Checklist mode ────────────────────────────────────────────────────────

  const handleToggleChecklist = () => {
    if (!isChecklistMode) {
      const converted = content.split('\n').map(line =>
        line.startsWith('[ ] ') || line.startsWith('[x] ') ? line : `[ ] ${line}`
      ).join('\n')
      setContent(converted)
      setIsChecklistMode(true)
    } else {
      const stripped = content.split('\n').map(line => {
        if (line.startsWith('[ ] ')) return line.slice(4)
        if (line.startsWith('[x] ')) return line.slice(4)
        return line
      }).join('\n')
      setContent(stripped)
      setIsChecklistMode(false)
    }
  }

  const handleCheckItem = (index: number) => {
    const items = parseChecklist(content)
    items[index] = { ...items[index], checked: !items[index].checked }
    updateContent(serializeChecklist(items))
  }

  const handleCheckItemText = (index: number, text: string) => {
    const items = parseChecklist(content)
    items[index] = { ...items[index], text }
    updateContent(serializeChecklist(items))
  }

  const handleCheckItemKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    const items = parseChecklist(content)
    if (e.key === 'Enter') {
      e.preventDefault()
      items.splice(index + 1, 0, { checked: false, text: '' })
      updateContent(serializeChecklist(items))
      setTimeout(() => {
        const inputs = document.querySelectorAll<HTMLInputElement>('.checklist-item-input')
        inputs[index + 1]?.focus()
      }, 0)
    } else if (e.key === 'Backspace' && items[index].text === '' && items.length > 1) {
      e.preventDefault()
      items.splice(index, 1)
      updateContent(serializeChecklist(items))
      setTimeout(() => {
        const inputs = document.querySelectorAll<HTMLInputElement>('.checklist-item-input')
        inputs[Math.max(0, index - 1)]?.focus()
      }, 0)
    }
  }

  // ── Window controls ───────────────────────────────────────────────────────

  const handleColorChange = (newColor: NoteColor) => {
    setColor(newColor)
    invoke('save_note', { noteData: buildNotePayload({ color: newColor }) }).catch(() => {})
  }

  const handleAlwaysOnTopToggle = () => {
    const next = !isAlwaysOnTop
    setIsAlwaysOnTop(next)
    getCurrentWindow().setAlwaysOnTop(next).catch(() => {})
  }

  const handleClose = () => getCurrentWindow().close().catch(() => {})
  const handleMinimize = () => getCurrentWindow().minimize().catch(() => {})
  const handleDelete = () => invoke('delete_note', { id }).catch(() => {})

  const handleNewNote = () => {
    invoke('new_note').catch(() => {})
  }

  const handleResizeStart = (e: React.MouseEvent) => {
    e.preventDefault()
    getCurrentWindow().startResizeDragging('SouthEast').catch(() => {})
  }

  // ── Persistence ───────────────────────────────────────────────────────────

  useEffect(() => {
    const timer = setTimeout(() => {
      if (!id) return
      invoke('save_note', { noteData: buildNotePayload() }).catch(() => {})
    }, 500)
    return () => clearTimeout(timer)
  }, [content, id, color, buildNotePayload])

  useEffect(() => {
    if (!id) return
    let timer: ReturnType<typeof setTimeout>

    const syncPositionAndSave = () => {
      clearTimeout(timer)
      timer = setTimeout(async () => {
        const win = getCurrentWindow()
        const [pos, size] = await Promise.all([win.outerPosition(), win.outerSize()])
        positionRef.current = [pos.x, pos.y]
        sizeRef.current = [size.width, size.height]
        await invoke('save_note', { noteData: buildNotePayload() })
      }, 500)
    }

    const win = getCurrentWindow()
    Promise.all([win.outerPosition(), win.outerSize()]).then(([pos, size]) => {
      positionRef.current = [pos.x, pos.y]
      sizeRef.current = [size.width, size.height]
    })

    const unlistenResized = win.onResized(syncPositionAndSave)
    const unlistenMoved = win.onMoved(syncPositionAndSave)

    return () => {
      clearTimeout(timer)
      unlistenResized.then((f) => f())
      unlistenMoved.then((f) => f())
    }
  }, [id, buildNotePayload])

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="h-screen w-full no-select">
      <div
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`
          relative w-full h-full flex flex-col rounded-lg transition-all duration-300 ease-out overflow-hidden
          ${colorClasses[color]}
          ${showControls ? 'shadow-lg border border-neutral-200/50' : 'shadow-none border-0'}
        `}
      >
        {/* Header */}
        <div data-tauri-drag-region className="h-8 flex-shrink-0 flex items-center justify-between px-1.5">

          {/* Left controls */}
          <div className={`flex space-x-0.5 bg-white/80 backdrop-blur-sm rounded-md p-0.5 shadow-sm transition-opacity duration-200 ${showControls ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
            <button onClick={handleNewNote} className="p-1.5 rounded hover:bg-neutral-100 text-neutral-600 transition-colors" title="New note">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            </button>

            <button
              onClick={handleToggleChecklist}
              className={`p-1.5 rounded transition-colors ${isChecklistMode ? 'bg-neutral-200 text-neutral-700' : 'hover:bg-neutral-100 text-neutral-600'}`}
              title={isChecklistMode ? 'Switch to text' : 'Switch to checklist'}
            >
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
              </svg>
            </button>

            {NOTE_COLORS.map((c) => (
              <button
                key={c}
                onClick={() => handleColorChange(c)}
                className={`w-4 h-4 rounded-full my-auto transition-all ${colorDotClasses[c]} ${color === c ? 'ring-1 ring-offset-1 ring-neutral-400 scale-110' : 'hover:scale-110'}`}
                title={`${c} note`}
              />
            ))}
          </div>

          {/* Right controls */}
          <div className={`flex space-x-0.5 bg-white/80 backdrop-blur-sm rounded-md p-0.5 shadow-sm transition-opacity duration-200 ${showControls ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
            <button
              onClick={handleAlwaysOnTopToggle}
              className={`p-1.5 rounded transition-colors ${isAlwaysOnTop ? 'bg-blue-100 text-blue-600' : 'hover:bg-neutral-100 text-neutral-500'}`}
              title={isAlwaysOnTop ? 'Unpin' : 'Pin on top'}
            >
              <svg className="w-3.5 h-3.5" fill={isAlwaysOnTop ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 17v5" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 10.76a2 2 0 01-1.11 1.79l-1.78.9A2 2 0 005 15.24V16a1 1 0 001 1h12a1 1 0 001-1v-.76a2 2 0 00-1.11-1.79l-1.78-.9A2 2 0 0115 10.76V7a1 1 0 011-1 2 2 0 000-4H8a2 2 0 000 4 1 1 0 011 1v3.76z" />
              </svg>
            </button>

            <button onClick={handleDelete} className="p-1.5 rounded hover:bg-red-100 text-neutral-400 hover:text-red-500 transition-colors" title="Delete note">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>

            <button onClick={handleMinimize} className="p-1.5 rounded hover:bg-neutral-100 text-neutral-600 transition-colors" title="Minimize">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
              </svg>
            </button>

            <button onClick={handleClose} className="p-1.5 rounded hover:bg-neutral-100 text-neutral-600 transition-colors" title="Close">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Note content */}
        <div className="flex-1 overflow-hidden px-3 pb-6">
          {isChecklistMode ? (
            <div className="w-full h-full overflow-y-auto py-0.5">
              {parseChecklist(content).map((item, index) => (
                <div key={index} className="flex items-center gap-2 py-0.5 min-h-[1.75rem]">
                  <input
                    type="checkbox"
                    checked={item.checked}
                    onChange={() => handleCheckItem(index)}
                    className="flex-shrink-0 w-3.5 h-3.5 cursor-pointer accent-neutral-600"
                  />
                  <input
                    type="text"
                    value={item.text}
                    onChange={(e) => handleCheckItemText(index, e.target.value)}
                    onKeyDown={(e) => handleCheckItemKeyDown(e, index)}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    placeholder={index === 0 ? 'List item...' : ''}
                    className={`checklist-item-input flex-1 bg-transparent border-none outline-none text-neutral-800 placeholder-neutral-400/70 leading-relaxed ${item.checked ? 'line-through text-neutral-400' : ''}`}
                  />
                </div>
              ))}
            </div>
          ) : (
            <textarea
              ref={textareaRef}
              value={content}
              onChange={handleContentChange}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              placeholder="Click to start typing..."
              className="w-full h-full bg-transparent border-none outline-none resize-none text-neutral-800 placeholder-neutral-400/70 leading-relaxed"
            />
          )}
        </div>

        {/* Timestamp — visible on hover */}
        <div className={`absolute bottom-1 left-2 right-6 flex justify-end pointer-events-none transition-opacity duration-200 ${showControls ? 'opacity-100' : 'opacity-0'}`}>
          {lastEditedAt && (
            <span className="text-xs text-neutral-400">{getRelativeTime(lastEditedAt)}</span>
          )}
        </div>

        {/* Resize handle */}
        <div
          onMouseDown={handleResizeStart}
          className={`absolute bottom-1 right-1 w-4 h-4 cursor-se-resize transition-opacity duration-200 ${showControls ? 'opacity-60 hover:opacity-100' : 'opacity-0 pointer-events-none'}`}
        >
          <svg className="w-full h-full text-neutral-400" fill="currentColor" viewBox="0 0 24 24">
            <circle cx="6" cy="6" r="1"/><circle cx="12" cy="6" r="1"/><circle cx="18" cy="6" r="1"/>
            <circle cx="12" cy="12" r="1"/><circle cx="18" cy="12" r="1"/><circle cx="18" cy="18" r="1"/>
          </svg>
        </div>
      </div>
    </div>
  )
}

export default StickyNote
