#!/usr/bin/env bun
/**
 * Create a folder in your MediaX workspace.
 *
 * Usage:
 *   export MEDIAX_API_KEY=mo_live_...
 *   bun skills/mediax/scripts/create-folder.ts <name> [--parent <parent-id>]
 *
 * Examples:
 *   bun skills/mediax/scripts/create-folder.ts "Marketing"
 *   bun skills/mediax/scripts/create-folder.ts "Banners" --parent 64f1a2b3c4d5e6f7a8b9c0d1
 */

import { createFolder } from "./client.ts";

const args = process.argv.slice(2);
const parentIndex = args.indexOf("--parent");
const parentId = parentIndex !== -1 ? args[parentIndex + 1] : undefined;
const nameParts = args.filter((a, i) => a !== "--parent" && i !== parentIndex + 1);
const name = nameParts.join(" ");

if (!name) {
  console.error('Usage: create-folder.ts <name> [--parent <parent-id>]');
  process.exit(1);
}

const folder = await createFolder(name, parentId);

console.log("Folder created:");
console.log(`  ID:     ${folder.id}`);
console.log(`  Name:   ${folder.name}`);
console.log(`  Parent: ${folder.parent_id ?? "(root)"}`);
