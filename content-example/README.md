# Sample Content Library

This folder contains example persona metadata and the expected directory structure for the local `content/` library.

**Important**: The real `content/` directory at the project root is gitignored. Never commit actual photos or videos.

## Setup Instructions

1. Copy this entire `content-example/` folder to the project root and rename it to `content/`:

   ```bash
   cp -r content-example content
   ```

2. Place your real media files into the corresponding `photos/` and `videos/` subfolders.

   The `path` values inside each `metadata.json` are relative to the persona folder.
   Example: `"path": "photos/bedroom_smile.jpg"` expects the file at `content/sofia/photos/bedroom_smile.jpg`.

3. Suggested placeholder filenames (replace with real files):

   - `photos/avatar.jpg` — main profile picture
   - Other filenames listed in each persona's `metadata.json`

4. A future seed script will read these `metadata.json` files and load personas + media unlock rules into SQLite.

## Structure

```
content/
├── sofia/
│   ├── metadata.json
│   ├── photos/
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
