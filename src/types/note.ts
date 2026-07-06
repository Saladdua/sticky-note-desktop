export type NoteColor = 'yellow' | 'pink' | 'green' | 'blue' | 'purple' | 'orange'

export interface NoteData {
  id: string
  content: string
  position: [number, number]
  size: [number, number]
  color: NoteColor
  createdAt: string
  updatedAt: string
}
