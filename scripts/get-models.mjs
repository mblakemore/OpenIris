#!/usr/bin/env node
// Download the avatar models that are not in git (the full and small sizes) from the public storage bucket into this
// clone, at the paths the examples load them from. Each file's size and SHA-256 are checked against avatars/catalogue.json
// (or examples/phone-sketch/avatar/models.json); a file already here with the right hash is skipped.
//
//   npm run get-models                          every avatar, full and small (about 1 GB)
//   npm run get-models -- iris sofia            only these avatars ("phone-sketch" for that example's sketch man)
//   npm run get-models -- --sizes full          only this size (full, small, tiny; comma-separated)
//   npm run get-models -- --list                what would be downloaded, and what is already here
//
// You don't need this to try the examples with `npm run serve`: it sends a request for a model that isn't here on to the
// bucket. Download them to work offline, or to serve the repository with another web server.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { HOSTED_ROOT, HOSTED_SIZES } from "../avatars/files.js";
import { listModels } from "./models.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const argv = process.argv.slice(2), opt = n => { const i = argv.indexOf("--" + n); return i >= 0 ? argv[i + 1] : undefined; };
const sizes = (opt("sizes") || HOSTED_SIZES.join(",")).split(",").map(s => s.trim()).filter(Boolean);
const ids = argv.filter((a, i) => !a.startsWith("--") && argv[i - 1] !== "--sizes");
const mb = n => (n / 1e6).toFixed(1) + " MB";

const hashOf = file => new Promise((resolve, reject) => {
  const h = crypto.createHash("sha256"); fs.createReadStream(file).on("data", d => h.update(d)).on("end", () => resolve(h.digest("hex"))).on("error", reject);
});
const have = async m => { const f = path.join(ROOT, m.path); return fs.existsSync(f) && fs.statSync(f).size === m.bytes && (await hashOf(f)) === m.sha256; };

async function download(m) {
  const file = path.join(ROOT, m.path), part = file + ".part";
  const r = await fetch(HOSTED_ROOT + m.path);
  if (!r.ok) throw new Error(`${m.path}: HTTP ${r.status}`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const out = fs.createWriteStream(part), h = crypto.createHash("sha256"); let got = 0, shown = -1;
  for await (const chunk of r.body) {
    h.update(chunk); got += chunk.length;
    if (!out.write(chunk)) await new Promise(res => out.once("drain", res));
    const pct = Math.floor(100 * got / m.bytes); if (process.stdout.isTTY && pct !== shown) { shown = pct; process.stdout.write(`\r  ${m.path}  ${pct} %`); }
  }
  await new Promise((res, rej) => out.end(err => (err ? rej(err) : res())));
  if (process.stdout.isTTY) process.stdout.write("\r");
  const sha = h.digest("hex");
  if (got !== m.bytes || sha !== m.sha256) { fs.rmSync(part, { force: true }); throw new Error(`${m.path}: got ${got} bytes, sha256 ${sha.slice(0, 12)}; expected ${m.bytes}, ${m.sha256.slice(0, 12)}`); }
  fs.renameSync(part, file);
}

const all = listModels(ROOT), known = new Set(all.map(m => m.id));
for (const id of ids) if (!known.has(id)) { console.error(`get-models: no avatar "${id}" (have: ${[...known].join(", ")})`); process.exit(2); }
for (const s of sizes) if (!["full", "small", "tiny"].includes(s)) { console.error(`get-models: no size "${s}" (full, small, tiny)`); process.exit(2); }
const want = all.filter(m => (!ids.length || ids.includes(m.id)) && sizes.includes(m.size));

let fetched = 0, bytes = 0, failed = 0;
for (const m of want) {
  if (await have(m)) { console.log(`  here      ${m.path}`); continue; }
  if (argv.includes("--list")) { console.log(`  to get    ${m.path}  ${mb(m.bytes)}`); continue; }
  try { await download(m); fetched++; bytes += m.bytes; console.log(`  got       ${m.path}  ${mb(m.bytes)}`); }
  catch (e) { failed++; console.error(`  failed    ${e.message}`); }
}
if (!argv.includes("--list")) console.log(`get-models: ${fetched} downloaded (${mb(bytes)}), ${want.length - fetched - failed} already here${failed ? `, ${failed} failed` : ""}`);
process.exit(failed ? 1 : 0);
