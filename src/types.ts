export type Mood =
  | 'joy'
  | 'calm'
  | 'curiosity'
  | 'melancholy'
  | 'awe'
  | 'tension'
  | 'gratitude'
  | 'nostalgia'

export interface Star {
  id: string
  title: string
  body: string
  mood: Mood
  intensity: number
  createdAt: number
  updatedAt: number
  links: string[]
  x?: number
  y?: number
}

export const MOOD_META: Record<
  Mood,
  { label: string; hue: number; color: string; description: string }
> = {
  joy: { label: 'Joy', hue: 45, color: '#fbbf24', description: 'Warmth & lightness' },
  calm: { label: 'Calm', hue: 200, color: '#67e8f9', description: 'Still water' },
  curiosity: { label: 'Curiosity', hue: 280, color: '#c4b5fd', description: 'Open questions' },
  melancholy: { label: 'Melancholy', hue: 230, color: '#818cf8', description: 'Quiet depth' },
  awe: { label: 'Awe', hue: 310, color: '#f0abfc', description: 'Vastness' },
  tension: { label: 'Tension', hue: 15, color: '#fb923c', description: 'Edge & energy' },
  gratitude: { label: 'Gratitude', hue: 140, color: '#4ade80', description: 'Fullness' },
  nostalgia: { label: 'Nostalgia', hue: 25, color: '#fdba74', description: 'Soft looking back' },
}

export const MOODS = Object.keys(MOOD_META) as Mood[]
