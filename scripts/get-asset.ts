#!/usr/bin/env bun
/**
 * Get a single asset by ID.
 *
 * Usage:
 *   export MEDIAX_API_KEY=mo_live_...
 *   bun skills/mediax/scripts/get-asset.ts <asset-id>
 *
 * Example:
 *   bun skills/mediax/scripts/get-asset.ts 64f1a2b3c4d5e6f7a8b9c0d1
 */

import { getAsset } from "./client.ts";

const id = process.argv[2];

if (!id) {
  console.error("Usage: get-asset.ts <asset-id>");
  process.exit(1);
}

const asset = await getAsset(id);

console.log("Asset details:");
console.log(JSON.stringify(asset, null, 2));
