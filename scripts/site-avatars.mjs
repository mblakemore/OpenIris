#!/usr/bin/env node
// For the published copy of the site, whose avatar models are hosted apart from it (a storage bucket with a public address):
// writes the bucket's address into the copy's avatars/files.js (FILES_BASE) and avatars/catalogue.json (filesBase), and
// removes the model files from the copy. Posters, the catalogue, the license and the provenance files stay in it. The
// repository itself is never changed: a clone and a local server keep using their own files.
//
//   node scripts/site-avatars.mjs --site _site --base https://example.r2.dev/avatars/ [--no-verify]
//
// Before changing anything it fetches <base>catalogue.json and checks that every model there has the size and SHA-256 this
// repository's catalogue records, so a site is never published pointing at models that are missing or out of date.
// To update the bucket after a model changes: upload avatars/<id>/<size>.bin for each changed file, then avatars/catalogue.json.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/** What differs between this catalogue's models and the hosted one's: [] when the hosted copy can stand in for the local files. */
export function hostedDifferences(local, hosted) {
  const out = [];
  for (const a of local.avatars || []) {
    const b = (hosted.avatars || []).find(x => x.id === a.id);
    for (const q of Object.keys(a.files || {})) {
      if (!b || !b.files?.[q]) out.push(`${a.id} ${q}: not in the hosted catalogue`);
      else if (b.files[q] !== a.files[q]) out.push(`${a.id} ${q}: path ${b.files[q]} (here ${a.files[q]})`);
      else if (b.sha256?.[q] !== a.sha256?.[q] || b.bytes?.[q] !== a.bytes?.[q]) out.push(`${a.id} ${q}: another file is hosted (sha256 ${String(b.sha256?.[q]).slice(0, 12)}, here ${String(a.sha256?.[q]).slice(0, 12)})`);
    }
  }
  return out;
}

/** The base as the site stores it: an absolute http(s) address ending in "/". */
export function normalBase(base) {
  const u = new URL(base); if (u.protocol !== "https:" && u.protocol !== "http:") throw new Error("the base must be an http(s) address");
  if (u.search || u.hash) throw new Error("the base must not have a query or a fragment");
  return u.href.endsWith("/") ? u.href : u.href + "/";
}

/** Point the copy in `site` at `base` and drop its model files. @returns {{ removed: string[], bytes: number }} */
export function pointSiteAt(site, base) {
  const catPath = path.join(site, "avatars/catalogue.json"), cat = JSON.parse(fs.readFileSync(catPath, "utf8"));
  cat.filesBase = normalBase(base);
  const removed = []; let bytes = 0;
  for (const a of cat.avatars || []) for (const f of Object.values(a.files || {})) {
    const p = path.join(site, "avatars", f); if (fs.existsSync(p)) { bytes += fs.statSync(p).size; fs.rmSync(p); removed.push(f); }
  }
  fs.writeFileSync(catPath, JSON.stringify(cat, null, 2) + "\n");
  const filesPath = path.join(site, "avatars/files.js"), js = fs.readFileSync(filesPath, "utf8");
  const line = /^export const FILES_BASE = "";/m;
  if (!line.test(js)) throw new Error("avatars/files.js has no `export const FILES_BASE = \"\";` line to rewrite");
  fs.writeFileSync(filesPath, js.replace(line, `export const FILES_BASE = ${JSON.stringify(cat.filesBase)};`));
  return { removed, bytes };
}

async function main() {
  const argv = process.argv.slice(2), opt = n => { const i = argv.indexOf("--" + n); return i >= 0 ? argv[i + 1] : undefined; };
  const site = opt("site"), base = opt("base");
  if (!site || !base) { console.error("usage: node scripts/site-avatars.mjs --site <dir> --base <https://…/avatars/> [--no-verify]"); process.exit(2); }
  const b = normalBase(base), local = JSON.parse(fs.readFileSync(path.join(site, "avatars/catalogue.json"), "utf8"));
  if (!argv.includes("--no-verify")) {
    const response = await fetch(b + "catalogue.json", { cache: "no-store" });
    if (!response.ok) { console.error(`site-avatars: ${b}catalogue.json answered HTTP ${response.status}`); process.exit(1); }
    const diff = hostedDifferences(local, await response.json());
    if (diff.length) { console.error("site-avatars: the hosted models are not the ones in this repository:\n  " + diff.join("\n  ") + "\nUpload avatars/ to the bucket first. Nothing was changed."); process.exit(1); }
  }
  const r = pointSiteAt(site, b);
  console.log(`site-avatars: models load from ${b} (${r.removed.length} files, ${(r.bytes / 2 ** 20).toFixed(0)} MiB left out of the site)`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
