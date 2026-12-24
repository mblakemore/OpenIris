// Where the avatar model files are loaded from.
//
// A clone, or `npm run serve`, uses the .bin files in this folder. The published site doesn't: it is too big for GitHub
// Pages with them, so its copy of this file points FILES_BASE at a public storage bucket (Cloudflare R2) and leaves the
// .bin files out (scripts/site-avatars.mjs, run by .github/workflows/pages.yml). The bucket holds the same files at the
// same paths, and the workflow checks their sizes and hashes against catalogue.json before it publishes.
//
// One file is too big for git, which refuses files over 100 MiB: Thrag's full model (112 MB). It is only in the bucket,
// so a clone loads it from there too (HOSTED_ONLY). Every other file is in the repository.
export const HOSTED_BASE = "https://pub-2abd0b10bdf34cad9d2e17dc5178a6b1.r2.dev/avatars/";
export const FILES_BASE = "";                       // "" = this folder; the published site's copy has HOSTED_BASE here
export const HOSTED_ONLY = new Set(["thrag/full.bin"]);

/** The address of one model file: modelFileUrl("iris", "small") → …/avatars/iris/small.bin */
export function modelFileUrl(id, quality) {
  const file = `${id}/${quality}.bin`;
  const base = HOSTED_ONLY.has(file) ? HOSTED_BASE : FILES_BASE;
  return base ? base + file : new URL(file, import.meta.url).href;
}
