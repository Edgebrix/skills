#!/usr/bin/env bun
/**
 * Delete an asset by ID (removes from storage and database).
 *
 * Usage:
 *   export MEDIAX_API_KEY=mo_live_...
 *   bun skills/mediax/scripts/delete-asset.ts <asset-id>
 *
 * Example:
 *   bun skills/mediax/scripts/delete-asset.ts 64f1a2b3c4d5e6f7a8b9c0d1
 */

import { deleteAsset } from "./client.ts";

const id = process.argv[2];

if (!id) {
  console.error("Usage: delete-asset.ts <asset-id>");
  process.exit(1);
}

await deleteAsset(id);
console.log(`Asset ${id} deleted.`);
