# Pulse — Personal Rhythm Tracker

A premium, offline-first personal calendar + task + progress tracking system with real-time sync.

## Architecture

```
UI (React + Framer Motion)
  ↓
Local State (Zustand)
  ↓
Local Database (Dexie / IndexedDB)
  ↓
Background Sync Engine
  ↓
Supabase Cloud (optional)
```

**Core principle:** The UI never depends on network calls. All user actions write to IndexedDB instantly and update Zustand optimistically. Sync happens in the background.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS v4 |
| Animation | Framer Motion |
| State | Zustand |
| Local DB | Dexie.js (IndexedDB) |
| Backend | Supabase (optional) |
| PWA | Service Worker + Web Manifest |

## Project Structure

```
src/
├── app/                    # Next.js app router
├── components/
│   ├── analytics/          # Momentum, stats, insights
│   ├── calendar/           # Month view calendar
│   ├── heatmap/            # GitHub-style heatmaps
│   ├── layout/             # App shell, navigation
│   ├── tasks/              # Task cards, forms, daily view
│   └── ui/                 # Reusable primitives
├── hooks/                  # App initialization
├── lib/
│   ├── analytics/          # Momentum, streaks, heatmap computation
│   ├── db/                 # Dexie database layer
│   ├── progress/           # Completion status & intensity
│   ├── recurrence/         # Dynamic occurrence engine
│   ├── supabase/           # Cloud client
│   ├── sync/               # Background sync engine
│   └── utils/              # Date & ID helpers
├── stores/                 # Zustand stores
└── types/                  # Shared TypeScript types
```

## Data Model

### Tasks (definitions)
- `id`, `title`, `type` (binary | quantity | progress)
- `target`, `unit`, `category`, `color`
- `recurrence` (JSON rule — not expanded occurrences)
- `start_date`, `end_date`, `archived`

### DailyLogs (completions)
- `id`, `task_id`, `date`
- `completed_value`, `status` (missed | partial | completed | exceeded | pending)
- `note`

Analytics (streaks, momentum, heatmaps) are **computed dynamically** — never stored.

## Recurrence Engine

Recurrence rules are stored, not expanded. Occurrences are generated on-the-fly:

- Daily, alternate day, every N days
- Weekly with selected weekdays
- Monthly on specific day
- Start/end dates and exceptions

## Sync Engine

1. All writes mark records `_syncStatus: 'pending'`
2. On reconnect / interval, pending items push to Supabase
3. Realtime subscriptions pull remote changes
4. Last-write-wins conflict resolution via `updatedAt`
5. Works fully offline without Supabase configured

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Supabase Setup (optional)

1. Create a Supabase project
2. Run `supabase/migrations/001_initial_schema.sql` in the SQL editor
3. Copy `.env.local.example` to `.env.local` and add your keys:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

## Features

- **Calendar** — Month view with completion intensity indicators
- **Tasks** — Binary, quantity, and progress tracking types
- **Partial completion** — Proportional progress with visual rings/bars
- **Recurrence** — Flexible scheduling without DB bloat
- **Heatmaps** — GitHub-style activity visualization
- **Momentum** — Gradual decay scoring (not toxic streaks)
- **Offline-first** — Full functionality without internet
- **Realtime sync** — Cross-device updates via Supabase

## Design

Dark sapphire/teal minimalism inspired by Linear, Apple Health, and Notion Calendar. Premium glow effects, smooth Framer Motion animations, glass-like depth, and mobile-first bottom sheets.
