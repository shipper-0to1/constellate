import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import type { Star } from './types'
import { v4 as uuid } from 'uuid'

interface ConstellateDB extends DBSchema {
  stars: {
    key: string
    value: Star
    indexes: { 'by-created': number; 'by-mood': string }
  }
}

let dbPromise: Promise<IDBPDatabase<ConstellateDB>> | null = null

function getDB() {
  if (!dbPromise) {
    dbPromise = openDB<ConstellateDB>('constellate', 1, {
      upgrade(db) {
        const store = db.createObjectStore('stars', { keyPath: 'id' })
        store.createIndex('by-created', 'createdAt')
        store.createIndex('by-mood', 'mood')
      },
    })
  }
  return dbPromise
}

export async function listStars(): Promise<Star[]> {
  const db = await getDB()
  const all = await db.getAllFromIndex('stars', 'by-created')
  return all.reverse()
}

export async function getStar(id: string): Promise<Star | undefined> {
  const db = await getDB()
  return db.get('stars', id)
}

export async function saveStar(
  partial: Omit<Star, 'id' | 'createdAt' | 'updatedAt' | 'links'> & {
    id?: string
    links?: string[]
  }
): Promise<Star> {
  const db = await getDB()
  const now = Date.now()
  const existing = partial.id ? await db.get('stars', partial.id) : undefined

  const star: Star = {
    id: partial.id ?? uuid(),
    title: partial.title.trim(),
    body: partial.body.trim(),
    mood: partial.mood,
    intensity: Math.min(5, Math.max(1, partial.intensity)),
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
    links: partial.links ?? existing?.links ?? [],
    x: existing?.x,
    y: existing?.y,
  }

  await db.put('stars', star)
  return star
}

export async function deleteStar(id: string): Promise<void> {
  const db = await getDB()
  const all = await db.getAll('stars')
  for (const s of all) {
    if (s.links.includes(id)) {
      s.links = s.links.filter((l) => l !== id)
      s.updatedAt = Date.now()
      await db.put('stars', s)
    }
  }
  await db.delete('stars', id)
}

export async function linkStars(a: string, b: string): Promise<void> {
  if (a === b) return
  const db = await getDB()
  const [starA, starB] = await Promise.all([db.get('stars', a), db.get('stars', b)])
  if (!starA || !starB) return
  if (!starA.links.includes(b)) {
    starA.links = [...starA.links, b]
    starA.updatedAt = Date.now()
    await db.put('stars', starA)
  }
  if (!starB.links.includes(a)) {
    starB.links = [...starB.links, a]
    starB.updatedAt = Date.now()
    await db.put('stars', starB)
  }
}

export async function unlinkStars(a: string, b: string): Promise<void> {
  const db = await getDB()
  const [starA, starB] = await Promise.all([db.get('stars', a), db.get('stars', b)])
  if (starA && starA.links.includes(b)) {
    starA.links = starA.links.filter((l) => l !== b)
    starA.updatedAt = Date.now()
    await db.put('stars', starA)
  }
  if (starB && starB.links.includes(a)) {
    starB.links = starB.links.filter((l) => l !== a)
    starB.updatedAt = Date.now()
    await db.put('stars', starB)
  }
}

export async function exportAll(): Promise<string> {
  const stars = await listStars()
  return JSON.stringify({ version: 1, exportedAt: Date.now(), stars }, null, 2)
}

export async function importAll(json: string): Promise<number> {
  const data = JSON.parse(json)
  if (!data.stars || !Array.isArray(data.stars)) throw new Error('Invalid export format')
  const db = await getDB()
  let count = 0
  for (const s of data.stars) {
    if (s.id && s.title) {
      await db.put('stars', {
        id: s.id,
        title: String(s.title),
        body: String(s.body ?? ''),
        mood: s.mood ?? 'calm',
        intensity: Number(s.intensity) || 3,
        createdAt: Number(s.createdAt) || Date.now(),
        updatedAt: Number(s.updatedAt) || Date.now(),
        links: Array.isArray(s.links) ? s.links : [],
        x: s.x,
        y: s.y,
      })
      count++
    }
  }
  return count
}

export async function seedDemo(): Promise<void> {
  const existing = await listStars()
  if (existing.length > 0) return

  const demos = [
    {
      title: 'First light',
      body: 'The moment I realized the sky looks different when you stop naming the stars.',
      mood: 'awe' as const,
      intensity: 4,
    },
    {
      title: 'Quiet Tuesday',
      body: 'Coffee, rain on the window, and a book that refused to end. Nothing happened. Everything was enough.',
      mood: 'calm' as const,
      intensity: 3,
    },
    {
      title: 'The question that stayed',
      body: 'What would I build if I knew no one would see it?',
      mood: 'curiosity' as const,
      intensity: 5,
    },
    {
      title: 'Old photograph',
      body: 'Found a photo from 2017. Same eyes, different gravity. Soft ache.',
      mood: 'nostalgia' as const,
      intensity: 3,
    },
    {
      title: 'Small win',
      body: 'Shipped something tiny. Felt disproportionate joy. Noted for later.',
      mood: 'joy' as const,
      intensity: 4,
    },
    {
      title: 'Threshold',
      body: 'Left the familiar room. The door closed softer than expected.',
      mood: 'melancholy' as const,
      intensity: 2,
    },
  ]

  const ids: string[] = []
  for (const d of demos) {
    const star = await saveStar(d)
    ids.push(star.id)
  }
  if (ids.length >= 4) {
    await linkStars(ids[0], ids[2])
    await linkStars(ids[1], ids[3])
    await linkStars(ids[2], ids[4])
  }
}
