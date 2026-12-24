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
├── frontend/          # React + Vite app
├── backend/           # Express API + SQLite
├── content/           # Pre-recorded media (ignored by git)
├── content-example/   # Sample metadata + structure (committed)
├── data/              # SQLite databases (ignored by git)
├── package.json       # Root scripts (concurrent dev)
└── README.md
```

## Content Library Setup

The real media library lives in `content/` (gitignored). A sample structure with metadata is provided in `content-example/`.

```bash
# Copy the sample structure locally
cp -r content-example content

# Then place your real photos and videos into the persona subfolders
# following the paths listed in each metadata.json
```

See `content-example/README.md` for full details on unlock conditions and expected layout.

## Notes
- All media in `content/` is local-only and not committed.
- Database files in `data/` are ignored.
- This is a local development setup only.
- Sample personas (Sofia, Mia, Emma) demonstrate affinity and choice-based unlock rules.
