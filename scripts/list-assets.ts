#!/usr/bin/env bun
/**
 * List assets in your MediaX workspace.
 *
 * Usage:
 *   export MEDIAX_API_KEY=mo_live_...
 *   bun skills/mediax/scripts/list-assets.ts [--folder <id>] [--limit <n>] [--offset <n>] [--root]
 *
 * Examples:
 *   bun skills/mediax/scripts/list-assets.ts
 *   bun skills/mediax/scripts/list-assets.ts --limit 10
 *   bun skills/mediax/scripts/list-assets.ts --folder 64f1a2b3c4d5e6f7a8b9c0d1
 *   bun skills/mediax/scripts/list-assets.ts --root
 */

import { listAssets } from "./client.ts";

const args = process.argv.slice(2);
const get = (flag: string) => {
  const i = args.indexOf(flag);
  return i !== -1 ? args[i + 1] : undefined;
};

const folderId = get("--folder");
const limit = get("--limit") ? Number(get("--limit")) : undefined;
const offset = get("--offset") ? Number(get("--offset")) : undefined;
const root = args.includes("--root");

const assets = await listAssets({ folderId, limit, offset, root });

if (assets.length === 0) {
  console.log("No assets found.");
  process.exit(0);
}

console.log(`Found ${assets.length} asset(s):\n`);
for (const asset of assets) {
  console.log(`  ${asset.id}  ${asset.filename.padEnd(40)}  ${asset.width}×${asset.height}  ${(asset.size / 1024).toFixed(1)} KB`);
}
