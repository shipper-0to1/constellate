import { useState, useEffect, useCallback, useMemo } from 'react'
import type { Star, Mood } from './types'
import { MOOD_META, MOODS } from './types'
import {
  listStars,
  saveStar,
  deleteStar,
  linkStars,
  unlinkStars,
  exportAll,
  importAll,
  seedDemo,
} from './db'
import { SkyCanvas } from './SkyCanvas'
import { StarEditor } from './StarEditor'

export default function App() {
  const [stars, setStars] = useState<Star[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [editing, setEditing] = useState<Star | null | 'new'>(null)
  const [search, setSearch] = useState('')
  const [filterMood, setFilterMood] = useState<Mood | 'all'>('all')
  const [view, setView] = useState<'sky' | 'list'>('sky')
  const [loaded, setLoaded] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    const all = await listStars()
    setStars(all)
  }, [])

  useEffect(() => {
    ;(async () => {
      await seedDemo()
      await refresh()
      setLoaded(true)
    })()
  }, [refresh])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2800)
    return () => clearTimeout(t)
  }, [toast])

  const filtered = useMemo(() => {
    let list = stars
    if (filterMood !== 'all') list = list.filter((s) => s.mood === filterMood)
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          s.body.toLowerCase().includes(q)
      )
    }
    return list
  }, [stars, filterMood, search])

  const selected = stars.find((s) => s.id === selectedId) ?? null

  const handleSave = async (data: {
    id?: string
    title: string
    body: string
    mood: Mood
    intensity: number
    links: string[]
  }) => {
    const star = await saveStar(data)
    await refresh()
    setEditing(null)
    setSelectedId(star.id)
    setToast(data.id ? 'Star updated' : 'Star placed in the sky')
  }

  const handleDelete = async (id: string) => {
    await deleteStar(id)
    await refresh()
    setEditing(null)
    setSelectedId(null)
    setToast('Star dissolved')
  }

  const handleLink = async (a: string, b: string) => {
    await linkStars(a, b)
    await refresh()
    setToast('Stars linked')
  }

  const handleUnlink = async (a: string, b: string) => {
    await unlinkStars(a, b)
    await refresh()
    setToast('Link removed')
  }

  const handleExport = async () => {
    const json = await exportAll()
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `constellate-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    setToast('Exported')
  }

  const handleImport = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'application/json'
    input.onchange = async () => {
      const file = input.files?.[0]
      if (!file) return
      try {
        const text = await file.text()
        const n = await importAll(text)
        await refresh()
        setToast(`Imported ${n} stars`)
      } catch {
        setToast('Import failed - invalid file')
      }
    }
    input.click()
  }

  if (!loaded) {
    return (
      <div className="h-full flex items-center justify-center text-[var(--muted)] text-sm">
        Opening the sky...
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col">
      <header className="shrink-0 flex items-center gap-3 px-4 py-3 border-b border-[var(--border)] bg-[var(--bg)]/80 backdrop-blur-md z-20">
        <div className="flex items-center gap-2">
          <span className="text-lg tracking-widest font-light">CONSTELLATE</span>
          <span className="text-[10px] uppercase tracking-wider text-[var(--muted)] hidden sm:inline">
            local-first memory sky
          </span>
        </div>
        <div className="flex-1" />
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setView('sky')}
            className={`px-2.5 py-1 text-xs rounded-md ${
              view === 'sky'
                ? 'bg-[var(--accent)]/20 text-[var(--glow)]'
                : 'text-[var(--muted)] hover:text-white'
            }`}
          >
            Sky
          </button>
          <button
            onClick={() => setView('list')}
            className={`px-2.5 py-1 text-xs rounded-md ${
              view === 'list'
                ? 'bg-[var(--accent)]/20 text-[var(--glow)]'
                : 'text-[var(--muted)] hover:text-white'
            }`}
          >
            List
          </button>
        </div>
        <button
          onClick={() => setEditing('new')}
          className="px-3 py-1.5 text-xs rounded-lg bg-[var(--accent)] text-black font-medium hover:brightness-110 pulse-glow"
        >
          + Star
        </button>
      </header>

      <div className="shrink-0 flex flex-wrap items-center gap-2 px-4 py-2 border-b border-[var(--border)] bg-[var(--surface)]/50 z-10">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search the sky..."
          className="flex-1 min-w-[140px] max-w-xs rounded-lg bg-[var(--bg)] border border-[var(--border)] px-3 py-1.5 text-sm"
        />
        <select
          value={filterMood}
          onChange={(e) => setFilterMood(e.target.value as Mood | 'all')}
          className="rounded-lg bg-[var(--bg)] border border-[var(--border)] px-2 py-1.5 text-xs text-[var(--muted)]"
        >
          <option value="all">All moods</option>
          {MOODS.map((m) => (
            <option key={m} value={m}>
              {MOOD_META[m].label}
            </option>
          ))}
        </select>
        <div className="flex-1" />
        <button onClick={handleExport} className="text-xs text-[var(--muted)] hover:text-white px-2 py-1">
          Export
        </button>
        <button onClick={handleImport} className="text-xs text-[var(--muted)] hover:text-white px-2 py-1">
          Import
        </button>
        <span className="text-[10px] text-[var(--muted)] tabular-nums">
          {filtered.length}/{stars.length}
        </span>
      </div>

      <main className="flex-1 relative min-h-0 flex">
        {view === 'sky' ? (
          <div className="flex-1 relative">
            <SkyCanvas
              stars={filtered}
              selectedId={selectedId}
              onSelect={(id) => {
                setSelectedId(id)
                if (id) {
                  const s = stars.find((x) => x.id === id)
                  if (s) setEditing(s)
                }
              }}
            />
            {filtered.length === 0 && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <p className="text-[var(--muted)] text-sm">
                  {stars.length === 0
                    ? 'Your sky is empty. Place a star.'
                    : 'No stars match this filter.'}
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-4">
            {filtered.length === 0 ? (
              <p className="text-[var(--muted)] text-sm text-center mt-12">No stars here.</p>
            ) : (
              <ul className="max-w-2xl mx-auto space-y-2">
                {filtered.map((s) => (
                  <li key={s.id}>
                    <button
                      onClick={() => {
                        setSelectedId(s.id)
                        setEditing(s)
                      }}
                      className="w-full text-left rounded-xl border border-[var(--border)] bg-[var(--surface)]/80 hover:border-[var(--accent)]/40 px-4 py-3 transition animate-fade-in"
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ background: MOOD_META[s.mood].color }}
                        />
                        <span className="font-medium text-sm" children={s.title} />
                        <span
                          className="text-[10px] text-[var(--muted)] ml-auto"
                          children={new Date(s.createdAt).toLocaleDateString()}
                        />
                      </div>
                      {s.body ? (
                        <p
                          className="text-xs text-[var(--muted)] line-clamp-2 pl-[18px]"
                          children={s.body}
                        />
                      ) : null}
                      {s.links.length > 0 ? (
                        <p
                          className="text-[10px] text-[var(--accent)]/70 pl-[18px] mt-1"
                          children={`${s.links.length} link${s.links.length > 1 ? 's' : ''}`}
                        />
                      ) : null}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {view === 'sky' && selected && editing === null ? (
          <aside className="w-72 shrink-0 border-l border-[var(--border)] bg-[var(--surface)]/90 backdrop-blur p-4 overflow-y-auto animate-fade-in hidden md:block">
            <div className="flex items-center gap-2 mb-3">
              <span
                className="w-3 h-3 rounded-full"
                style={{ background: MOOD_META[selected.mood].color }}
              />
              <h3 className="font-medium" children={selected.title} />
            </div>
            <p
              className="text-xs text-[var(--muted)] mb-2"
              children={`${MOOD_META[selected.mood].label} - intensity ${selected.intensity}`}
            />
            <p
              className="text-sm leading-relaxed whitespace-pre-wrap mb-4"
              children={selected.body || '-'}
            />
            <p
              className="text-[10px] text-[var(--muted)] mb-4"
              children={new Date(selected.createdAt).toLocaleString()}
            />
            <button
              onClick={() => setEditing(selected)}
              className="text-xs text-[var(--accent)] hover:underline"
            >
              Edit star ->
            </button>
          </aside>
        ) : null}
      </main>

      <footer className="shrink-0 px-4 py-1.5 text-[10px] text-[var(--muted)] border-t border-[var(--border)] flex justify-between">
        <span>All data stays on this device - IndexedDB</span>
        <span>Constellate</span>
      </footer>

      {editing !== null ? (
        <StarEditor
          star={editing === 'new' ? null : editing}
          allStars={stars}
          onSave={handleSave}
          onDelete={handleDelete}
          onClose={() => setEditing(null)}
          onLink={handleLink}
          onUnlink={handleUnlink}
        />
      ) : null}

      {toast ? (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[60] px-4 py-2 rounded-full bg-[var(--surface)] border border-[var(--border)] text-sm shadow-lg animate-fade-in">
          {toast}
        </div>
      ) : null}
    </div>
  )
}
