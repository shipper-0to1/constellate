import { useState, useEffect } from 'react'
import type { Star, Mood } from './types'
import { MOODS, MOOD_META } from './types'

interface Props {
  star: Star | null
  allStars: Star[]
  onSave: (data: {
    id?: string
    title: string
    body: string
    mood: Mood
    intensity: number
    links: string[]
  }) => void
  onDelete?: (id: string) => void
  onClose: () => void
  onLink?: (a: string, b: string) => void
  onUnlink?: (a: string, b: string) => void
}

export function StarEditor({
  star,
  allStars,
  onSave,
  onDelete,
  onClose,
  onLink,
  onUnlink,
}: Props) {
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [mood, setMood] = useState<Mood>('calm')
  const [intensity, setIntensity] = useState(3)
  const [linkSearch, setLinkSearch] = useState('')

  useEffect(() => {
    if (star) {
      setTitle(star.title)
      setBody(star.body)
      setMood(star.mood)
      setIntensity(star.intensity)
    } else {
      setTitle('')
      setBody('')
      setMood('calm')
      setIntensity(3)
    }
  }, [star])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    onSave({
      id: star?.id,
      title: title.trim(),
      body: body.trim(),
      mood,
      intensity,
      links: star?.links ?? [],
    })
  }

  const linked = star ? allStars.filter((s) => star.links.includes(s.id)) : []
  const candidates = allStars.filter(
    (s) =>
      s.id !== star?.id &&
      !star?.links.includes(s.id) &&
      (s.title.toLowerCase().includes(linkSearch.toLowerCase()) ||
        s.body.toLowerCase().includes(linkSearch.toLowerCase()))
  )

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
      <div
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium tracking-wide">
              {star ? 'Edit star' : 'New star'}
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="text-[var(--muted)] hover:text-white text-sm px-2 py-1"
            >
              Close
            </button>
          </div>

          <div>
            <label className="block text-xs text-[var(--muted)] mb-1">Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="A short name for this moment…"
              className="w-full rounded-lg bg-[var(--bg)] border border-[var(--border)] px-3 py-2 text-sm focus:border-[var(--accent)]"
              autoFocus
              required
            />
          </div>

          <div>
            <label className="block text-xs text-[var(--muted)] mb-1">Reflection</label>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="What stays with you…"
              rows={4}
              className="w-full rounded-lg bg-[var(--bg)] border border-[var(--border)] px-3 py-2 text-sm resize-y focus:border-[var(--accent)]"
            />
          </div>

          <div>
            <label className="block text-xs text-[var(--muted)] mb-2">Mood</label>
            <div className="flex flex-wrap gap-2">
              {MOODS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMood(m)}
                  className={`px-2.5 py-1 rounded-full text-xs border transition ${
                    mood === m
                      ? 'border-transparent text-black font-medium'
                      : 'border-[var(--border)] text-[var(--muted)] hover:border-[var(--accent)]'
                  }`}
                  style={mood === m ? { background: MOOD_META[m].color } : undefined}
                >
                  {MOOD_META[m].label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs text-[var(--muted)] mb-1">
              Intensity · {intensity}
            </label>
            <input
              type="range"
              min={1}
              max={5}
              value={intensity}
              onChange={(e) => setIntensity(Number(e.target.value))}
              className="w-full accent-[var(--accent)]"
            />
          </div>

          {star && (
            <div className="space-y-2 pt-2 border-t border-[var(--border)]">
              <label className="block text-xs text-[var(--muted)]">Linked stars</label>
              {linked.length === 0 && (
                <p className="text-xs text-[var(--muted)]">None yet</p>
              )}
              <div className="flex flex-wrap gap-1.5">
                {linked.map((s) => (
                  <span
                    key={s.id}
                    className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-[var(--bg)] border border-[var(--border)]"
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ background: MOOD_META[s.mood].color }}
                    />
                    {s.title}
                    {onUnlink && (
                      <button
                        type="button"
                        onClick={() => onUnlink(star.id, s.id)}
                        className="text-[var(--muted)] hover:text-red-400 ml-0.5"
                      >
                        ×
                      </button>
                    )}
                  </span>
                ))}
              </div>

              {onLink && (
                <div className="mt-2">
                  <input
                    value={linkSearch}
                    onChange={(e) => setLinkSearch(e.target.value)}
                    placeholder="Search to link another star…"
                    className="w-full rounded-lg bg-[var(--bg)] border border-[var(--border)] px-3 py-1.5 text-xs"
                  />
                  {linkSearch && candidates.length > 0 && (
                    <ul className="mt-1 max-h-28 overflow-y-auto rounded-lg border border-[var(--border)] bg-[var(--bg)]">
                      {candidates.slice(0, 6).map((s) => (
                        <li key={s.id}>
                          <button
                            type="button"
                            onClick={() => {
                              onLink(star.id, s.id)
                              setLinkSearch('')
                            }}
                            className="w-full text-left px-3 py-1.5 text-xs hover:bg-[var(--border)] flex items-center gap-2"
                          >
                            <span
                              className="w-1.5 h-1.5 rounded-full shrink-0"
                              style={{ background: MOOD_META[s.mood].color }}
                            />
                            {s.title}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            {star && onDelete ? (
              <button
                type="button"
                onClick={() => {
                  if (confirm('Dissolve this star?')) onDelete(star.id)
                }}
                className="text-xs text-red-400/80 hover:text-red-400"
              >
                Dissolve
              </button>
            ) : (
              <span />
            )}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-1.5 text-sm rounded-lg text-[var(--muted)] hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 text-sm rounded-lg bg-[var(--accent)] text-black font-medium hover:brightness-110"
              >
                {star ? 'Save' : 'Place in sky'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
