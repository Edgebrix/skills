#!/usr/bin/env bun
/**
 * List all folders in your MediaX workspace.
 *
 * Usage:
 *   export MEDIAX_API_KEY=mo_live_...
 *   bun skills/mediax/scripts/list-folders.ts [--tree]
 *
 * Examples:
 *   bun skills/mediax/scripts/list-folders.ts
 *   bun skills/mediax/scripts/list-folders.ts --tree
 */

import { listFolders, type Folder } from "./client.ts";

const tree = process.argv.includes("--tree");

const folders = await listFolders();

if (folders.length === 0) {
  console.log("No folders found.");
  process.exit(0);
}

if (!tree) {
  console.log(`Found ${folders.length} folder(s):\n`);
  for (const folder of folders) {
    const parent = folder.parent_id ? `(parent: ${folder.parent_id})` : "(root)";
    console.log(`  ${folder.id}  ${folder.name.padEnd(30)}  ${parent}`);
  }
} else {
  // Build and print tree
  const map = new Map(folders.map(f => [f.id, { ...f, children: [] as (Folder & { children: any[] })[] }]));
  const roots: (Folder & { children: any[] })[] = [];

  for (const node of map.values()) {
    if (node.parent_id && map.has(node.parent_id)) {
      map.get(node.parent_id)!.children.push(node);
    } else {
      roots.push(node);
    }
  }

  function print(nodes: (Folder & { children: any[] })[], indent = "") {
    for (const node of nodes) {
      console.log(`${indent}${node.id}  ${node.name}`);
      print(node.children, indent + "  ");
    }
  }

  print(roots);
}
