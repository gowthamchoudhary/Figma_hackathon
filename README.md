# MemoryOS — Infinite Canvas Knowledge World

A premium knowledge management platform built with React, Vite, Tailwind CSS v4, and Supabase.

## Features

- **Infinite Canvas** — Pan and zoom across your knowledge universe with inertia scrolling
- **Board Skins** — 22 unique board backgrounds (textures, patterns, dark, bright)
- **Physical Sticky Notes** — Adhesive strip, stack effect, ruled lines, dog-ear fold corners
- **Team Worlds** — Create shared workspaces, invite members via 6-char codes, collaborate in real-time
- **Freewill Mode** — Move memories between boards by toggling freewill
- **Auto-fit** — Viewport automatically fits all boards on load
- **Full persistence** — All worlds, memories, and canvas positions saved to Supabase KV

## Tech Stack

- React 18 + TypeScript
- Vite 6 + Tailwind CSS v4
- Supabase (Auth + Edge Functions + KV store)
- Motion (Framer Motion v12)
- React Router v7
- Radix UI / shadcn components

## Getting Started

```bash
pnpm install
pnpm run dev
```

Requires Supabase project with:
- Auth enabled
- Edge function deployed (`supabase/functions/server/index.tsx`)
- KV store table (`kv_store_f4354ed1`)
