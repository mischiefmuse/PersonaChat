# Sample Content Library

This folder contains example persona metadata, directory structure, and **AI-generated placeholder images** for the local `content/` library.

**Important**: The real `content/` directory at the project root is gitignored. Never commit actual user media or large production assets there. These sample images are placeholders only.

## Setup Instructions

1. Copy this entire `content-example/` folder to the project root and rename it to `content/`:

   ```bash
   cp -r content-example content
   ```

2. The sample images are already placed in each persona's `photos/` folder matching the paths in `metadata.json`.
   You can replace them with your own real media files at any time. Paths are relative to the persona folder.

3. Video files (`videos/*.mp4`) are still placeholders (no sample videos committed yet). Add your own when ready.

4. A future seed script will read these `metadata.json` files and load personas + media unlock rules into SQLite.

## Structure

```
content/
├── sofia/
│   ├── metadata.json
│   ├── photos/          # avatar.jpg + sample photos included
│   └── videos/
├── mia/
│   ├── metadata.json
│   ├── photos/
│   └── videos/
└── emma/
    ├── metadata.json
    ├── photos/
    └── videos/
```

## Unlock Conditions

Each media item has an `unlockConditions` array. Conditions are AND-ed (all must be satisfied).

Supported types (for future implementation):

- `affinity` — requires `minAffinity` (0–100)
- `choice` — requires a specific player choice (`choiceKey` + `requiredAnswer`)

You can mix them. The sample personas demonstrate both pure affinity thresholds and choice-based unlocks.
