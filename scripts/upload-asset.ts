#!/usr/bin/env bun
/**
 * Upload an image asset to MediaX.
 *
 * Usage:
 *   export MEDIAX_API_KEY=mo_live_...
 *   bun skills/mediax/scripts/upload-asset.ts <file-path> [folder-id]
 *
 * Examples:
 *   bun skills/mediax/scripts/upload-asset.ts ./photo.jpg
 *   bun skills/mediax/scripts/upload-asset.ts ./banner.png 64f1a2b3c4d5e6f7a8b9c0d1
 */

import { uploadAsset } from "./client.ts";

const [filePath, folderId] = process.argv.slice(2);

if (!filePath) {
  console.error("Usage: upload-asset.ts <file-path> [folder-id]");
  process.exit(1);
}

console.log(`Uploading ${filePath}...`);

const asset = await uploadAsset(filePath, folderId);

console.log("\nAsset uploaded successfully:");
console.log(`  ID:           ${asset.id}`);
console.log(`  Filename:     ${asset.filename}`);
console.log(`  Size:         ${(asset.size / 1024).toFixed(1)} KB`);
console.log(`  Dimensions:   ${asset.width}×${asset.height}`);
console.log(`  Folder:       ${asset.folder_id ?? "(root)"}`);
console.log(`  Delivery URL: ${asset.delivery_url}`);
console.log("\nNote: AI labels and description are populated asynchronously.");
