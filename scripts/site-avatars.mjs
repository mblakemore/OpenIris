#!/usr/bin/env node
// For the published copy of the site, whose model files are hosted apart from it (a storage bucket with a public address,
// holding each file at the same path it has in this repository): writes the bucket's address into the copy's
// avatars/files.js (FILES_ROOT) and avatars/catalogue.json (filesBase), and removes every model file from the copy.
// Posters, the catalogue, the license and the provenance files stay in it. The repository itself is never changed.
//
//   node scripts/site-avatars.mjs --site _site --root https://example.r2.dev/ [--no-verify]
//
// Before changing anything it checks the bucket: <root>avatars/catalogue.json must record the same size and SHA-256 for
// every avatar model as this repository's catalogue, and every other model file (the phone-sketch example's) must be
// there with the size its models.json records. So a site is never published pointing at models that are missing or old.
// To update the bucket after a model changes: upload each changed file at its path, then avatars/catalogue.json.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { listModels } from "./models.mjs";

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

/** The root as the site stores it: an absolute http(s) address ending in "/". */
export function normalRoot(root) {
  const u = new URL(root); if (u.protocol !== "https:" && u.protocol !== "http:") throw new Error("the root must be an http(s) address");
  if (u.search || u.hash) throw new Error("the root must not have a query or a fragment");
  return u.href.endsWith("/") ? u.href : u.href + "/";
}

/** Point the copy in `site` at `root` and drop its model files. @returns {{ removed: string[], bytes: number }} */
export function pointSiteAt(site, root) {
  root = normalRoot(root);
  const removed = []; let bytes = 0;
  for (const m of listModels(site)) {
    const p = path.join(site, m.path); if (fs.existsSync(p)) { bytes += fs.statSync(p).size; fs.rmSync(p); removed.push(m.path); }
  }
  const catPath = path.join(site, "avatars/catalogue.json"), cat = JSON.parse(fs.readFileSync(catPath, "utf8"));
  cat.filesBase = root + "avatars/";
  fs.writeFileSync(catPath, JSON.stringify(cat, null, 2) + "\n");
  const filesPath = path.join(site, "avatars/files.js"), js = fs.readFileSync(filesPath, "utf8"), line = /^export const FILES_ROOT = "";/m;
  if (!line.test(js)) throw new Error("avatars/files.js has no `export const FILES_ROOT = \"\";` line to rewrite");
  fs.writeFileSync(filesPath, js.replace(line, `export const FILES_ROOT = ${JSON.stringify(root)};`));
  return { removed, bytes };
}

async function main() {
  const argv = process.argv.slice(2), opt = n => { const i = argv.indexOf("--" + n); return i >= 0 ? argv[i + 1] : undefined; };
  const site = opt("site"), rootArg = opt("root");
  if (!site || !rootArg) { console.error("usage: node scripts/site-avatars.mjs --site <dir> --root <https://…/> [--no-verify]"); process.exit(2); }
  const root = normalRoot(rootArg);
  if (!argv.includes("--no-verify")) {
    const local = JSON.parse(fs.readFileSync(path.join(site, "avatars/catalogue.json"), "utf8"));
    const response = await fetch(root + "avatars/catalogue.json", { cache: "no-store" });
    if (!response.ok) { console.error(`site-avatars: ${root}avatars/catalogue.json answered HTTP ${response.status}`); process.exit(1); }
    const diff = hostedDifferences(local, await response.json());
    for (const m of listModels(site).filter(m => !m.path.startsWith("avatars/"))) {
      const r = await fetch(root + m.path, { method: "HEAD" }), n = Number(r.headers.get("content-length"));
      if (!r.ok || n !== m.bytes) diff.push(`${m.path}: ${r.ok ? `${n} bytes hosted, ${m.bytes} here` : "HTTP " + r.status}`);
    }
    if (diff.length) { console.error("site-avatars: the hosted models are not the ones in this repository:\n  " + diff.join("\n  ") + "\nUpload them to the bucket first. Nothing was changed."); process.exit(1); }
  }
  const r = pointSiteAt(site, root);
  console.log(`site-avatars: models load from ${root} (${r.removed.length} files, ${(r.bytes / 2 ** 20).toFixed(0)} MiB left out of the site)`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
