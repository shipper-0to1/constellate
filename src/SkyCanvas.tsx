import { useEffect, useRef, useCallback } from "react"
import type { Star } from "./types"
import { MOOD_META } from "./types"

interface Props {
  stars: Star[]
  selectedId: string | null
  onSelect: (id: string | null) => void
}

interface Node {
  id: string
  x: number
  y: number
  vx: number
  vy: number
  r: number
  color: string
  intensity: number
  title: string
}

function hashPos(id: string, seed: number): number {
  let h = seed
  for (let i = 0; i < id.length; i++) {
    h = (h * 31 + id.charCodeAt(i)) >>> 0
  }
  return (h % 10000) / 10000
}

export function SkyCanvas({ stars, selectedId, onSelect }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const nodesRef = useRef<Node[]>([])
  const animRef = useRef<number>(0)
  const selectedRef = useRef(selectedId)
  selectedRef.current = selectedId

  useEffect(() => {
    const prev = new Map(nodesRef.current.map((n) => [n.id, n]))
    nodesRef.current = stars.map((s) => {
      const existing = prev.get(s.id)
      const meta = MOOD_META[s.mood]
      const r = 4 + s.intensity * 2.2
      if (existing) {
        return { ...existing, r, color: meta.color, intensity: s.intensity, title: s.title }
      }
      return {
        id: s.id,
        x: 0.15 + hashPos(s.id, 7) * 0.7,
        y: 0.12 + hashPos(s.id, 13) * 0.76,
        vx: (hashPos(s.id, 3) - 0.5) * 0.00015,
        vy: (hashPos(s.id, 5) - 0.5) * 0.00015,
        r,
        color: meta.color,
        intensity: s.intensity,
        title: s.title,
      }
    })
  }, [stars])

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const dpr = window.devicePixelRatio || 1
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.scale(dpr, dpr)
    }

    ctx.clearRect(0, 0, w, h)
    const nodes = nodesRef.current
    const byId = new Map(nodes.map((n) => [n.id, n]))

    for (const n of nodes) {
      n.x += n.vx
      n.y += n.vy
      if (n.x < 0.05 || n.x > 0.95) n.vx *= -1
      if (n.y < 0.05 || n.y > 0.95) n.vy *= -1
      n.x = Math.min(0.95, Math.max(0.05, n.x))
      n.y = Math.min(0.95, Math.max(0.05, n.y))
    }

    const linkSet = new Set<string>()
    for (const s of stars) {
      for (const lid of s.links) {
        const key = [s.id, lid].sort().join(":")
        if (linkSet.has(key)) continue
        linkSet.add(key)
        const a = byId.get(s.id)
        const b = byId.get(lid)
        if (!a || !b) continue
        ctx.beginPath()
        ctx.moveTo(a.x * w, a.y * h)
        ctx.lineTo(b.x * w, b.y * h)
        ctx.strokeStyle = "rgba(167, 139, 250, 0.18)"
        ctx.lineWidth = 1
        ctx.stroke()
      }
    }

    for (const n of nodes) {
      const px = n.x * w
      const py = n.y * h
      const isSelected = n.id === selectedRef.current

      const grad = ctx.createRadialGradient(px, py, 0, px, py, n.r * (isSelected ? 5 : 3.5))
      grad.addColorStop(0, n.color + (isSelected ? "aa" : "66"))
      grad.addColorStop(1, "transparent")
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.arc(px, py, n.r * (isSelected ? 5 : 3.5), 0, Math.PI * 2)
      ctx.fill()

      ctx.beginPath()
      ctx.arc(px, py, n.r, 0, Math.PI * 2)
      ctx.fillStyle = n.color
      ctx.fill()

      if (isSelected) {
        ctx.beginPath()
        ctx.arc(px, py, n.r + 3, 0, Math.PI * 2)
        ctx.strokeStyle = "rgba(255,255,255,0.7)"
        ctx.lineWidth = 1.5
        ctx.stroke()
      }
    }

    animRef.current = requestAnimationFrame(draw)
  }, [stars])

  useEffect(() => {
    animRef.current = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(animRef.current)
  }, [draw])

  const handleClick = (e: React.MouseEvent) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const mx = (e.clientX - rect.left) / rect.width
    const my = (e.clientY - rect.top) / rect.height

    let closest: Node | null = null
    let best = 0.04
    for (const n of nodesRef.current) {
      const dx = n.x - mx
      const dy = n.y - my
      const d = Math.sqrt(dx * dx + dy * dy)
      if (d < best) {
        best = d
        closest = n
      }
    }
    onSelect(closest ? closest.id : null)
  }

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full cursor-crosshair"
      onClick={handleClick}
    />
  )
}
