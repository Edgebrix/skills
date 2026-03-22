# Folders API

All endpoints require authentication. Read the API key from the environment:

```ts
const apiKey = process.env.MEDIAX_API_KEY;
if (!apiKey) throw new Error("MEDIAX_API_KEY environment variable is not set");
```

## Folder Object

```ts
interface Folder {
  id: string;             // MongoDB ObjectID
  workspace_slug: string;
  name: string;
  parent_id: string | null; // ObjectID of parent folder (null = root)
  created_at: string;       // ISO 8601
}
```

## List Folders

`GET /api/v1/folders`

Returns all folders in the workspace (flat list — nesting is expressed via `parent_id`).

**Response:** `200 OK` with `Folder[]`

```ts
async function listFolders(): Promise<Folder[]> {
  const apiKey = process.env.MEDIAX_API_KEY;
  if (!apiKey) throw new Error("MEDIAX_API_KEY environment variable is not set");

  const res = await fetch("https://api.mediax.studio/api/v1/folders", {
    headers: { "X-API-Key": apiKey },
  });

  if (!res.ok) throw new Error(`List failed: ${res.status} ${await res.text()}`);
  return res.json();
}
```

## Create Folder

`POST /api/v1/folders`

**Body (JSON):**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | yes | Folder display name |
| `parent_id` | string | no | ObjectID of parent folder for nesting |

**Response:** `201 Created` with Folder object

```ts
async function createFolder(name: string, parentId?: string): Promise<Folder> {
  const apiKey = process.env.MEDIAX_API_KEY;
  if (!apiKey) throw new Error("MEDIAX_API_KEY environment variable is not set");

  const res = await fetch("https://api.mediax.studio/api/v1/folders", {
    method: "POST",
    headers: {
      "X-API-Key": apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ name, ...(parentId && { parent_id: parentId }) }),
  });

  if (!res.ok) throw new Error(`Create failed: ${res.status} ${await res.text()}`);
  return res.json();
}
```

## Delete Folder

`DELETE /api/v1/folders/{id}`

**Path parameter:** `id` — MongoDB ObjectID

**Query parameter:** `force` — set to `"true"` to cascade-delete all assets inside the folder (including their R2 objects). Without `force`, only the folder record is deleted.

**Response:** `204 No Content`

```ts
async function deleteFolder(id: string, force = false): Promise<void> {
  const apiKey = process.env.MEDIAX_API_KEY;
  if (!apiKey) throw new Error("MEDIAX_API_KEY environment variable is not set");

  const params = force ? "?force=true" : "";

  const res = await fetch(`https://api.mediax.studio/api/v1/folders/${id}${params}`, {
    method: "DELETE",
    headers: { "X-API-Key": apiKey },
  });

  if (!res.ok) throw new Error(`Delete failed: ${res.status} ${await res.text()}`);
}
```

## Building a Folder Tree

The API returns a flat list. To build a nested tree from it:

```ts
function buildTree(folders: Folder[]) {
  const map = new Map(folders.map(f => [f.id, { ...f, children: [] as any[] }]));
  const roots: any[] = [];

  for (const node of map.values()) {
    if (node.parent_id && map.has(node.parent_id)) {
      map.get(node.parent_id)!.children.push(node);
    } else {
      roots.push(node);
    }
  }

  return roots;
}
```
