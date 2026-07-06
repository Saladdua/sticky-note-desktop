import React, { useEffect, useState } from 'react'
import { invoke } from '@tauri-apps/api/core'
import { getCurrentWindow } from '@tauri-apps/api/window'
import StickyNote from './StickyNote'
import type { NoteData } from '../types/note'

const App: React.FC = () => {
  const [noteId, setNoteId] = useState('')
  const [initialData, setInitialData] = useState<NoteData | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const id = getCurrentWindow().label
    setNoteId(id)
    invoke<NoteData | null>('get_initial_data', { noteId: id })
      .then((data) => {
        setInitialData(data)
        setReady(true)
      })
      .catch(() => setReady(true))
  }, [])

  if (!ready) return null

  return (
    <StickyNote
      id={noteId}
      initialContent={initialData?.content ?? ''}
      color={initialData?.color ?? 'yellow'}
      initialCreatedAt={initialData?.createdAt ?? null}
      initialUpdatedAt={initialData?.updatedAt ? new Date(initialData.updatedAt) : null}
    />
  )
}

export default App
