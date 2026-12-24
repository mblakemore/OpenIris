// Where the avatar model files are loaded from.
//
// The repository keeps only each avatar's tiny.bin. Every model file, all three sizes, is in a public storage bucket
// (Cloudflare R2) at the same path it has in this repository, e.g. <bucket>/avatars/iris/full.bin.
//
// - The published site loads every model from the bucket. Its copy of this file has FILES_ROOT set to HOSTED_ROOT, and
//   its model files are left out (scripts/site-avatars.mjs, run by .github/workflows/pages.yml).
// - A clone asks for its own files. `npm run serve` (scripts/serve.mjs) sends a request for a full.bin or small.bin that
//   isn't on disk on to the bucket, so they work without a download. `npm run get-models` downloads them, after which
//   they load from disk (for working offline, or with another web server). See "The model files" in README.md.
export const HOSTED_ROOT = "https://pub-2abd0b10bdf34cad9d2e17dc5178a6b1.r2.dev/";
export const FILES_ROOT = "";                       // "" = this repository; the published site's copy has HOSTED_ROOT here

/** The sizes that are only in the bucket, not in git. */
export const HOSTED_SIZES = ["full", "small"];

/** The address of a file by its path in this repository: fileUrl("examples/phone-sketch/avatar/full.bin") */
export const fileUrl = repoPath => (FILES_ROOT ? FILES_ROOT + repoPath : new URL("../" + repoPath, import.meta.url).href);

/** The address of one avatar's model: modelFileUrl("iris", "small") → …/avatars/iris/small.bin */
export const modelFileUrl = (id, quality) => fileUrl(`avatars/${id}/${quality}.bin`);
