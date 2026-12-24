# Agents.md – Shared Context for AI Agents

This file provides the shared context that every AI agent working on this project should read before starting a task.

## Project Overview
Local-only adult (18+) Snapchat-style messaging game called **Vibes**. Players chat with multiple personas. Affinity/chemistry progress unlocks pre-recorded photos and videos stored in a local `content/` library. Media is only served after unlock conditions are met.

## Current Repo State (as of Handoff 2 – Shared Types)
- Monorepo with `frontend/` (React + Vite + TypeScript skeleton), `backend/` (Express + CORS, health check + empty `/api/personas`), root `package.json` with `concurrently` for `npm run dev`.
- `content/` and `data/` folders planned and gitignored.
- Frontend shows a basic “Vibes” placeholder.
- Backend has a minimal Express server on port 3001.
- Shared TypeScript types in `/types/index.ts` (Persona, MediaItem, UserProgress, ChatMessage, UnlockCondition).
- No SQLite, no real API, no UI screens yet.

## Tech Stack
- **Frontend**: React + Vite + TypeScript
- **Backend**: Express (Node.js)
- **Database**: SQLite (planned, local file in `data/`)
- **Media**: Local filesystem under `content/` (gitignored)

## Goal of This Phase
Fully local, testable MVP with multi-persona chats, affinity tracking, and unlock-gated media matching the provided UI mockups. All work stays on the local machine. No external hosting required.

## Repository
https://github.com/mischiefmuse/PersonaChat

Agents should clone the repo, create a branch, implement their task, and open a PR.

## Important Rules
- Keep all media in `content/` (never commit real media).
- Database files go in `data/` (gitignored).
- Prefer TypeScript where possible.
- Follow the existing monorepo structure.
- After completing a task, ensure `npm run dev` still starts both servers cleanly.

## Shared Types
Shared TypeScript interfaces live in `/types/index.ts` and are importable from both frontend and backend:

```ts
import type { Persona, MediaItem, UserProgress, ChatMessage, UnlockCondition } from '../types';
```

(From `frontend/src/` the relative path is `../../types`. Adjust as needed.)

Defined types:
- `Persona`
- `MediaItem`
- `UserProgress`
- `ChatMessage`
- `UnlockCondition` (JSON-based unlock rules)

## Content Library Structure
```
content/
├── {personaId}/
│   ├── photos/
│   ├── videos/
│   └── metadata.json
```

`metadata.json` should define media items and their unlock conditions.

## Notes for Agents
- This is an adult (18+) project. All content must be pre-recorded and local.
- Focus on making the local testing loop work: chat → affinity rises → media unlocks → media can be viewed.
- Match the dark, mobile-first UI style of the provided mockups where relevant.
