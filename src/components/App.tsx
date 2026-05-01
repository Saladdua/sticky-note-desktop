import React, { useEffect, useState } from 'react'
import StickyNote from './StickyNote'

const App: React.FC = () => {
  const [noteId] = useState(() => `note-${Date.now()}`)
  const [isElectron, setIsElectron] = useState(false)

  useEffect(() => {
    // Check if we're running in Electron
    setIsElectron(!!window.electronAPI)
  }, [])

  const handleContentChange = (content: string) => {
    // Content changes are automatically saved by the StickyNote component
    console.log('Note content changed:', content)
  }

  const handleDelete = () => {
    // Handle note deletion
    if (window.electronAPI) {
      window.electronAPI.closeWindow()
    }
  }

  if (!isElectron) {
    // Web fallback for development
    return (
      <div className="h-screen w-full bg-neutral-100 flex items-center justify-center p-8">
        <div className="max-w-md text-center">
          <h1 className="text-2xl font-bold text-neutral-800 mb-4">
            Sticky Notes Desktop
          </h1>
          <p className="text-neutral-600 mb-4">
            This app is designed to run in Electron. Start the development server with:
          </p>
          <code className="bg-neutral-200 px-3 py-1 rounded text-sm">
            pnpm dev
          </code>
          <div className="mt-8 max-w-xs mx-auto">
            <StickyNote
              id="preview-note"
              initialContent="This is a preview of your sticky note!"
              color="yellow"
              onContentChange={handleContentChange}
              onDelete={handleDelete}
            />
          </div>
        </div>
      </div>
    )
  }

  return (
    <StickyNote
      id={noteId}
      color="yellow"
      onContentChange={handleContentChange}
      onDelete={handleDelete}
    />
  )
}

export default App