import React, { useState, useRef, useEffect } from 'react'

interface StickyNoteProps {
  id: string
  initialContent?: string
  color?: 'yellow' | 'pink' | 'green' | 'blue' | 'purple' | 'orange'
  onContentChange?: (content: string) => void
  onDelete?: () => void
}

const colorClasses = {
  yellow: 'bg-note-yellow border-primary-300',
  pink: 'bg-note-pink border-pink-300',
  green: 'bg-note-green border-green-300',
  blue: 'bg-note-blue border-blue-300',
  purple: 'bg-note-purple border-purple-300',
  orange: 'bg-note-orange border-orange-300'
}

const StickyNote: React.FC<StickyNoteProps> = ({
  id,
  initialContent = '',
  color = 'yellow',
  onContentChange,
  onDelete
}) => {
  const [content, setContent] = useState(initialContent)
  const [isAlwaysOnTop, setIsAlwaysOnTop] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Handle content changes
  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newContent = e.target.value
    setContent(newContent)
    onContentChange?.(newContent)
  }

  // Handle always on top toggle
  const handleAlwaysOnTopToggle = async () => {
    if (window.electronAPI) {
      const result = await window.electronAPI.setAlwaysOnTop(!isAlwaysOnTop)
      setIsAlwaysOnTop(result)
    }
  }

  // Handle window close
  const handleClose = async () => {
    if (window.electronAPI) {
      await window.electronAPI.closeWindow()
    }
  }

  // Handle window minimize
  const handleMinimize = async () => {
    if (window.electronAPI) {
      await window.electronAPI.minimizeWindow()
    }
  }

  // Handle creating new note
  const handleNewNote = async () => {
    if (window.electronAPI) {
      await window.electronAPI.createStickyNote()
    }
  }

  // Auto-resize textarea to content
  useEffect(() => {
    const textarea = textareaRef.current
    if (textarea) {
      textarea.style.height = 'auto'
      textarea.style.height = `${textarea.scrollHeight}px`
    }
  }, [content])

  // Save note when content changes (debounced)
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (content && window.electronAPI) {
        const windowInfo = await window.electronAPI.getWindowInfo()
        if (windowInfo) {
          await window.electronAPI.saveNote({
            id,
            content,
            position: windowInfo.position,
            size: windowInfo.size,
            color,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          })
        }
      }
    }, 500)

    return () => clearTimeout(timer)
  }, [content, id, color])

  return (
    <div className="h-screen w-full p-2 no-select">
      <div
        className={`
          relative w-full h-full rounded-lg shadow-note transition-all duration-200
          ${colorClasses[color]}
          ${isDragging ? 'shadow-note-drag opacity-90' : 'hover:shadow-note-hover'}
          border-2 overflow-hidden
        `}
      >
        {/* Header with controls */}
        <div className="flex justify-between items-center p-2 border-b border-neutral-200 bg-white/20">
          {/* Left controls */}
          <div className="flex space-x-1">
            <button
              onClick={handleNewNote}
              className="p-1.5 rounded hover:bg-white/30 text-neutral-600 transition-colors"
              title="New note"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            </button>

            <button
              onClick={handleAlwaysOnTopToggle}
              className={`p-1.5 rounded transition-colors ${
                isAlwaysOnTop
                  ? 'bg-white/50 text-primary-600'
                  : 'hover:bg-white/30 text-neutral-600'
              }`}
              title={isAlwaysOnTop ? 'Disable always on top' : 'Enable always on top'}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
              </svg>
            </button>
          </div>

          {/* Right controls */}
          <div className="flex space-x-1">
            <button
              onClick={handleMinimize}
              className="p-1.5 rounded hover:bg-white/30 text-neutral-600 transition-colors"
              title="Minimize"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
              </svg>
            </button>

            <button
              onClick={handleClose}
              className="p-1.5 rounded hover:bg-red-200 text-red-600 transition-colors"
              title="Close"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Note content */}
        <div className="flex-1 p-3 h-full overflow-hidden">
          <textarea
            ref={textareaRef}
            value={content}
            onChange={handleContentChange}
            placeholder="Type your note here..."
            className="w-full h-full bg-transparent border-none outline-none resize-none text-note text-neutral-800 placeholder-neutral-500 leading-relaxed"
            style={{ minHeight: '150px' }}
          />
        </div>

        {/* Resize handle */}
        <div className="absolute bottom-0 right-0 w-4 h-4 cursor-nw-resize opacity-40 hover:opacity-80 transition-opacity">
          <svg className="w-full h-full text-neutral-500" fill="currentColor" viewBox="0 0 24 24">
            <path d="M22 22H2v-2h18V2h2v20zM2 22l10-10-1.41-1.41L2 20.59V22zM2 22l15-15-1.41-1.41L2 20.59V22z" />
          </svg>
        </div>
      </div>
    </div>
  )
}

export default StickyNote