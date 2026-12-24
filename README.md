# Vibes – Local Adult Messaging Game

Local-only (18+) Snapchat-style messaging game. Pre-recorded photos/videos are served from a local library after affinity/chemistry unlocks.

## Tech Stack
- Frontend: React + Vite
- Backend: Express + SQLite
- Media: Local `content/` folder (gitignored)

## Quick Start

```bash
# Install all dependencies (root + frontend + backend)
npm run install:all

# Start both servers concurrently
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:3001

## Structure
```
/
├── frontend/     # React + Vite app
├── backend/      # Express API + SQLite
├── types/        # Shared TypeScript interfaces (Persona, MediaItem, etc.)
├── content/      # Pre-recorded media (ignored by git)
├── data/         # SQLite databases (ignored by git)
├── package.json  # Root scripts (concurrent dev)
└── README.md
```

## Notes
- All media in `content/` is local-only and not committed.
- Database files in `data/` are ignored.
- This is a local development setup only.
