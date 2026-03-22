/**
 * MediaX API client
 *
 * Requires MEDIAX_API_KEY to be set in your environment:
 *   export MEDIAX_API_KEY=mo_live_...
 */

const BASE_URL = "https://api.mediax.studio";

export interface Asset {
  id: string;
  workspace_slug: string;
  user_id: string;
  filename: string;
  public_id: string;
  r2_key: string;
  content_type: string;
  size: number;
  width: number;
  height: number;
  folder_id: string | null;
  created_at: string;
  delivery_url: string;
  ai_labels: { name: string; confidence: number; categories: string[] }[];
  ai_description: string;
  embedding_model: string;
}

export interface Folder {
  id: string;
  workspace_slug: string;
  name: string;
  parent_id: string | null;
  created_at: string;
}

function getApiKey(): string {
  const key = process.env.MEDIAX_API_KEY;
  if (!key) {
    console.error(
      "\nError: MEDIAX_API_KEY is not set.\n\n" +
      "Export your API key before running this script:\n" +
      "  export MEDIAX_API_KEY=mo_live_your_key_here\n\n" +
      "You can find your API key in the MediaX dashboard under Settings → API Keys.\n"
    );
    process.exit(1);
  }
  return key;
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const apiKey = getApiKey();
  const res = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: {
      "X-API-Key": apiKey,
      ...init.headers,
    },
  });

  if (res.status === 204) return undefined as T;
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`MediaX API error ${res.status}: ${body}`);
  }
  return res.json();
}

// ── Assets ────────────────────────────────────────────────────────────────────

export async function uploadAsset(filePath: string, folderId?: string): Promise<Asset> {
  const apiKey = getApiKey();
  const form = new FormData();

  // Works with Bun and Node 18+
  const file = await readFileAsBlob(filePath);
  const filename = filePath.split("/").pop() ?? "upload";
  form.append("file", file, filename);
  if (folderId) form.append("folder_id", folderId);

  const res = await fetch(`${BASE_URL}/api/v1/assets/upload`, {
    method: "POST",
    headers: { "X-API-Key": apiKey },
    body: form,
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Upload failed ${res.status}: ${body}`);
  }
  return res.json();
}

async function readFileAsBlob(filePath: string): Promise<Blob> {
  // Bun
  if (typeof Bun !== "undefined") {
    return Bun.file(filePath);
  }
  // Node 18+
  const { readFile } = await import("fs/promises");
  const { lookup } = await import("mime-types").catch(() => ({ lookup: () => "application/octet-stream" }));
  const data = await readFile(filePath);
  const mimeType = (lookup(filePath) || "application/octet-stream") as string;
  return new Blob([data], { type: mimeType });
}

export function listAssets(opts: {
  limit?: number;
  offset?: number;
  folderId?: string;
  root?: boolean;
} = {}): Promise<Asset[]> {
  const params = new URLSearchParams();
  if (opts.limit != null)  params.set("limit", String(opts.limit));
  if (opts.offset != null) params.set("offset", String(opts.offset));
  if (opts.folderId)       params.set("folder", opts.folderId);
  if (opts.root)           params.set("root", "true");
  const qs = params.size ? `?${params}` : "";
  return request(`/api/v1/assets${qs}`);
}

export function searchAssets(query: string, limit = 50): Promise<Asset[]> {
  const params = new URLSearchParams({ q: query, limit: String(limit) });
  return request(`/api/v1/assets/search?${params}`);
}

export function getAsset(id: string): Promise<Asset> {
  return request(`/api/v1/assets/${id}`);
}

export function deleteAsset(id: string): Promise<void> {
  return request(`/api/v1/assets/${id}`, { method: "DELETE" });
}

// ── Folders ───────────────────────────────────────────────────────────────────

export function listFolders(): Promise<Folder[]> {
  return request("/api/v1/folders");
}

export function createFolder(name: string, parentId?: string): Promise<Folder> {
  return request("/api/v1/folders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, ...(parentId && { parent_id: parentId }) }),
  });
}

export function deleteFolder(id: string, force = false): Promise<void> {
  const qs = force ? "?force=true" : "";
  return request(`/api/v1/folders/${id}${qs}`, { method: "DELETE" });
}
