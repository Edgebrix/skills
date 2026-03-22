---
name: mediax
description: MediaX API skill for managing image assets and folders. Covers upload, listing, search, delivery with transforms, and folder organization. Use when building integrations with the MediaX platform.
user-invocable: false
---

# MediaX Skill

MediaX is an image asset management platform with on-the-fly transforms, AI analysis, and CDN delivery.

**Base URL:** `https://api.mediax.studio`

## Setup

### API Key

All data-plane requests require an API key. Always read it from the environment — never hardcode it.

```bash
export MEDIAX_API_KEY=mo_live_...
```

In scripts and code, read it like this:

```ts
const apiKey = process.env.MEDIAX_API_KEY;
if (!apiKey) throw new Error("MEDIAX_API_KEY environment variable is not set");
```

When helping a user, check whether `MEDIAX_API_KEY` is set before proceeding. If it is not set, tell them to export it:

```bash
export MEDIAX_API_KEY=mo_live_your_key_here
```

They can find their API key in the MediaX dashboard under **Settings → API Keys**.

### Authentication Headers

```ts
// API Key (two equivalent forms)
headers: { "X-API-Key": process.env.MEDIAX_API_KEY }
// or
headers: { "Authorization": `Bearer ${process.env.MEDIAX_API_KEY}` }
```

## APIs

See detailed references:

- [assets.md](./assets.md) — Upload, list, search, get, and delete image assets
- [folders.md](./folders.md) — List, create, and delete folders

## Scripts

Ready-to-run scripts are in the [scripts/](./scripts/) directory. Run them with `bun` or `tsx`:

```bash
# Prerequisites: set your API key
export MEDIAX_API_KEY=mo_live_...

# Upload an image
bun skills/mediax/scripts/upload-asset.ts ./photo.jpg

# List assets
bun skills/mediax/scripts/list-assets.ts

# Search assets
bun skills/mediax/scripts/search-assets.ts "sunset beach"

# Get a single asset
bun skills/mediax/scripts/get-asset.ts <asset-id>

# Delete an asset
bun skills/mediax/scripts/delete-asset.ts <asset-id>

# List folders
bun skills/mediax/scripts/list-folders.ts

# Create a folder
bun skills/mediax/scripts/create-folder.ts "My Folder"

# Delete a folder (add --force to also delete its assets)
bun skills/mediax/scripts/delete-folder.ts <folder-id>
bun skills/mediax/scripts/delete-folder.ts <folder-id> --force
```

## Image Delivery (No Auth Required)

Assets are served publicly via CDN. The `delivery_url` on each asset object is the direct URL.

**Original:**
```
GET https://api.mediax.studio/{workspace_slug}/{public_id}
```

**With transforms:**
```
GET https://api.mediax.studio/{workspace_slug}/{transforms}/{public_id}
```

Transform string format — comma-separated `key_value` pairs:

| Key | Description | Values |
|-----|-------------|--------|
| `w` | Width | 1–8000 px |
| `h` | Height | 1–8000 px |
| `c` | Crop mode | `fit`, `fill`, `smart`, `original` |
| `g` | Gravity | `center`, `north`, `south`, `east`, `west`, `northeast`, `northwest`, `southeast`, `southwest`, `auto` |
| `f` | Format | `jpg`, `jpeg`, `png`, `webp`, `avif` |
| `q` | Quality | 1–100 |

**Examples:**
```
# 800×600 WebP, smart crop, 80% quality
https://api.mediax.studio/my-workspace/w_800,h_600,c_smart,f_webp,q_80/abc123

# 400px wide thumbnail
https://api.mediax.studio/my-workspace/w_400,c_fit/abc123

# Original, unmodified
https://api.mediax.studio/my-workspace/original/abc123
```

Transforms are cached in R2 after the first request — subsequent requests are served instantly.
