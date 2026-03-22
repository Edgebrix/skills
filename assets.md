# Assets API

All endpoints require authentication. Read the API key from the environment:

```ts
const apiKey = process.env.MEDIAX_API_KEY;
if (!apiKey) throw new Error("MEDIAX_API_KEY environment variable is not set");
```

## Asset Object

```ts
interface Asset {
  id: string;              // MongoDB ObjectID
  workspace_slug: string;
  user_id: string;
  filename: string;
  public_id: string;       // UUID — used in delivery URLs
  r2_key: string;          // e.g. originals/uuid.png
  content_type: string;    // e.g. image/png
  size: number;            // bytes
  width: number;
  height: number;
  folder_id: string | null; // ObjectID of parent folder
  created_at: string;       // ISO 8601
  delivery_url: string;     // ready-to-use CDN URL
  ai_labels: AILabel[];     // populated async after upload
  ai_description: string;   // populated async after upload
  embedding_model: string;
}

interface AILabel {
  name: string;
  confidence: number;
  categories: string[];
}
```

## Upload Asset

`POST /api/v1/assets/upload` — multipart/form-data

**Fields:**
- `file` (required) — image binary; must have `image/*` content type
- `folder_id` (optional) — ObjectID of a folder to place the asset in

**Response:** `201 Created` with Asset object

```ts
async function uploadAsset(filePath: string, folderId?: string): Promise<Asset> {
  const apiKey = process.env.MEDIAX_API_KEY;
  if (!apiKey) throw new Error("MEDIAX_API_KEY environment variable is not set");

  const form = new FormData();
  form.append("file", Bun.file(filePath));
  if (folderId) form.append("folder_id", folderId);

  const res = await fetch("https://api.mediax.studio/api/v1/assets/upload", {
    method: "POST",
    headers: { "X-API-Key": apiKey },
    body: form,
  });

  if (!res.ok) throw new Error(`Upload failed: ${res.status} ${await res.text()}`);
  return res.json();
}
```

**Notes:**
- AI analysis (labels, description, embeddings) is queued asynchronously — the returned asset will have empty `ai_labels` and `ai_description` initially.
- Max file size: 64 MB.

## List Assets

`GET /api/v1/assets`

**Query parameters:**
| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `limit` | integer | 50 | 1–200 |
| `offset` | integer | 0 | Pagination offset |
| `folder` | string | — | Filter by folder ObjectID |
| `root` | string | — | Set to `"true"` for root-level assets only |

**Response:** `200 OK` with `Asset[]`

```ts
async function listAssets(opts: {
  limit?: number;
  offset?: number;
  folderId?: string;
  root?: boolean;
} = {}): Promise<Asset[]> {
  const apiKey = process.env.MEDIAX_API_KEY;
  if (!apiKey) throw new Error("MEDIAX_API_KEY environment variable is not set");

  const params = new URLSearchParams();
  if (opts.limit)    params.set("limit", String(opts.limit));
  if (opts.offset)   params.set("offset", String(opts.offset));
  if (opts.folderId) params.set("folder", opts.folderId);
  if (opts.root)     params.set("root", "true");

  const res = await fetch(`https://api.mediax.studio/api/v1/assets?${params}`, {
    headers: { "X-API-Key": apiKey },
  });

  if (!res.ok) throw new Error(`List failed: ${res.status} ${await res.text()}`);
  return res.json();
}
```

## Search Assets

`GET /api/v1/assets/search`

Hybrid search: uses vector embeddings (Voyage AI) + text search when configured, otherwise falls back to text-only search on filename and `ai_description`.

**Query parameters:**
| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `q` | string | yes | Search query |
| `limit` | integer | no | 1–200, default 50 |

**Response:** `200 OK` with `Asset[]` sorted by relevance

```ts
async function searchAssets(query: string, limit = 50): Promise<Asset[]> {
  const apiKey = process.env.MEDIAX_API_KEY;
  if (!apiKey) throw new Error("MEDIAX_API_KEY environment variable is not set");

  const params = new URLSearchParams({ q: query, limit: String(limit) });

  const res = await fetch(`https://api.mediax.studio/api/v1/assets/search?${params}`, {
    headers: { "X-API-Key": apiKey },
  });

  if (!res.ok) throw new Error(`Search failed: ${res.status} ${await res.text()}`);
  return res.json();
}
```

## Get Asset by ID

`GET /api/v1/assets/{id}`

**Path parameter:** `id` — MongoDB ObjectID

**Response:** `200 OK` with Asset, or `404` if not found

```ts
async function getAsset(id: string): Promise<Asset> {
  const apiKey = process.env.MEDIAX_API_KEY;
  if (!apiKey) throw new Error("MEDIAX_API_KEY environment variable is not set");

  const res = await fetch(`https://api.mediax.studio/api/v1/assets/${id}`, {
    headers: { "X-API-Key": apiKey },
  });

  if (res.status === 404) throw new Error(`Asset not found: ${id}`);
  if (!res.ok) throw new Error(`Get failed: ${res.status} ${await res.text()}`);
  return res.json();
}
```

## Delete Asset

`DELETE /api/v1/assets/{id}`

Deletes from MongoDB **and** R2 storage.

**Response:** `204 No Content`

```ts
async function deleteAsset(id: string): Promise<void> {
  const apiKey = process.env.MEDIAX_API_KEY;
  if (!apiKey) throw new Error("MEDIAX_API_KEY environment variable is not set");

  const res = await fetch(`https://api.mediax.studio/api/v1/assets/${id}`, {
    method: "DELETE",
    headers: { "X-API-Key": apiKey },
  });

  if (!res.ok) throw new Error(`Delete failed: ${res.status} ${await res.text()}`);
}
```
