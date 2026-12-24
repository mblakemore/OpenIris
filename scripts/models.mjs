// Every model file of this repository, from avatars/catalogue.json and the phone-sketch example's own list. Shared by
// scripts/get-models.mjs and scripts/site-avatars.mjs.
import fs from "node:fs";
import path from "node:path";

/** @returns {Array<{ id: string, size: string, path: string, bytes: number, sha256: string }>} path: relative to the repository */
export function listModels(root) {
  const out = [];
  const cat = JSON.parse(fs.readFileSync(path.join(root, "avatars/catalogue.json"), "utf8"));
  for (const a of cat.avatars || []) for (const [size, f] of Object.entries(a.files || {}))
    out.push({ id: a.id, size, path: "avatars/" + f, bytes: a.bytes[size], sha256: a.sha256[size] });
  const sketchDir = "examples/phone-sketch/avatar", sketch = path.join(root, sketchDir, "models.json");
  if (fs.existsSync(sketch)) for (const [size, f] of Object.entries(JSON.parse(fs.readFileSync(sketch, "utf8")).files))
    out.push({ id: "phone-sketch", size, path: `${sketchDir}/${f.path}`, bytes: f.bytes, sha256: f.sha256 });
  return out;
}
