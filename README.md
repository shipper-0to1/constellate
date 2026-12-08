# Constellate

**A local-first personal memory constellation.**

Your short reflections become stars. Moods color them. Links form constellations. Everything lives in your browser — no accounts, no servers, no tracking.

## Why

Most journals are lists. Most social apps are feeds. Constellate is a *sky*.

You place stars — brief moments, questions, feelings — and watch them drift and connect. Over time the shape of your inner weather becomes visible without reducing it to analytics.

## Features

- **Sky view** — interactive canvas of glowing stars that slowly drift
- **Mood spectrum** — Joy, Calm, Curiosity, Melancholy, Awe, Tension, Gratitude, Nostalgia
- **Intensity** — star size reflects emotional weight
- **Links** — connect related moments into constellations
- **List view** — searchable, filterable archive
- **Local-only** — IndexedDB; data never leaves the device unless you export
- **Import / Export** — plain JSON backup

## Quick start

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

```bash
npm run build   # production build → dist/
npm run preview # preview the production build
```

## Stack

- Vite + React 19 + TypeScript
- Tailwind CSS v4
- idb (IndexedDB)
- Canvas 2D for the living sky

## Philosophy

- Private by default
- Beautiful over busy
- Moments over metrics
- Your device is the source of truth

## License

MIT
