#!/usr/bin/env bun
/**
 * Delete a folder by ID.
 *
 * Usage:
 *   export MEDIAX_API_KEY=mo_live_...
 *   bun skills/mediax/scripts/delete-folder.ts <folder-id> [--force]
 *
 * --force also deletes all assets inside the folder (including R2 storage).
 * Without --force, only the folder record is deleted.
 *
 * Examples:
 *   bun skills/mediax/scripts/delete-folder.ts 64f1a2b3c4d5e6f7a8b9c0d1
 *   bun skills/mediax/scripts/delete-folder.ts 64f1a2b3c4d5e6f7a8b9c0d1 --force
 */

import { deleteFolder } from "./client.ts";

const [id, ...rest] = process.argv.slice(2);
const force = rest.includes("--force");

if (!id) {
  console.error("Usage: delete-folder.ts <folder-id> [--force]");
  process.exit(1);
}

if (force) {
  console.log(`Deleting folder ${id} and all its assets...`);
} else {
  console.log(`Deleting folder ${id} (assets will not be deleted)...`);
}

await deleteFolder(id, force);
console.log("Done.");
