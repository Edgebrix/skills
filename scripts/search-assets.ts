#!/usr/bin/env bun
/**
 * Search assets in your MediaX workspace.
 * Uses hybrid vector + text search (or text-only fallback).
 *
 * Usage:
 *   export MEDIAX_API_KEY=mo_live_...
 *   bun skills/mediax/scripts/search-assets.ts <query> [--limit <n>]
 *
 * Examples:
 *   bun skills/mediax/scripts/search-assets.ts "sunset beach"
 *   bun skills/mediax/scripts/search-assets.ts "product photo" --limit 20
 */

import { searchAssets } from "./client.ts";

const args = process.argv.slice(2);
const limitIndex = args.indexOf("--limit");
const limit = limitIndex !== -1 ? Number(args[limitIndex + 1]) : 50;
const queryParts = args.filter((a, i) => a !== "--limit" && i !== limitIndex + 1);
const query = queryParts.join(" ");

if (!query) {
  console.error("Usage: search-assets.ts <query> [--limit <n>]");
  process.exit(1);
}

console.log(`Searching for "${query}"...\n`);

const assets = await searchAssets(query, limit);

if (assets.length === 0) {
  console.log("No assets matched your query.");
  process.exit(0);
}

console.log(`Found ${assets.length} result(s):\n`);
for (const asset of assets) {
  const desc = asset.ai_description ? `  "${asset.ai_description.slice(0, 60)}..."` : "";
  console.log(`  ${asset.id}  ${asset.filename}`);
  if (desc) console.log(`            ${desc}`);
  console.log(`            ${asset.delivery_url}`);
  console.log();
}
