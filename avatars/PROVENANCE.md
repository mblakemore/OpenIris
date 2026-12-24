# Avatar provenance

| Avatar | Version | Files | Details |
|---|---|---|---|
| **Iris** | v26 | `iris/full.bin`, `iris/small.bin`, `iris/tiny.bin` | [`iris/PROVENANCE.md`](iris/PROVENANCE.md) |
| **Sofia** | v17 | `sofia/full.bin`, `sofia/small.bin`, `sofia/tiny.bin` | [`sofia/PROVENANCE.md`](sofia/PROVENANCE.md) |
| **Marcus** | v4 | `marcus/full.bin`, `marcus/small.bin`, `marcus/tiny.bin` | [`marcus/PROVENANCE.md`](marcus/PROVENANCE.md) |
| **Nova** | template | `nova/full.bin`, `nova/small.bin`, `nova/tiny.bin` | [`nova/PROVENANCE.md`](nova/PROVENANCE.md) |
| **Nami** | v2 | `nami/full.bin`, `nami/small.bin`, `nami/tiny.bin` | [`nami/PROVENANCE.md`](nami/PROVENANCE.md) |
| **Soli** | v005 | `soli/full.bin`, `soli/small.bin`, `soli/tiny.bin` | [`soli/PROVENANCE.md`](soli/PROVENANCE.md) |
| **Ash** | v008 | `ash/full.bin`, `ash/small.bin`, `ash/tiny.bin` | [`ash/PROVENANCE.md`](ash/PROVENANCE.md) |
| **Basalt** | v007 | `basalt/full.bin`, `basalt/small.bin`, `basalt/tiny.bin` | [`basalt/PROVENANCE.md`](basalt/PROVENANCE.md) |
| **Thrag** | v005 | `thrag/full.bin`, `thrag/small.bin`, `thrag/tiny.bin` | [`thrag/PROVENANCE.md`](thrag/PROVENANCE.md) |
| **Velisse** | v003 | `velisse/full.bin`, `velisse/small.bin`, `velisse/tiny.bin` | [`velisse/PROVENANCE.md`](velisse/PROVENANCE.md) |
| **Iris, 360°** | v6b | `iris-360/full.bin`, `iris-360/small.bin`, `iris-360/tiny.bin` | [`iris-360/PROVENANCE.md`](iris-360/PROVENANCE.md) |

All are fictional characters, not likenesses of real people. The training images of Iris, Sofia, Marcus, Nova, Nami and
the 360° model were generated with Wan 2.2 T2V-A14B (Apache-2.0). Soli and Ash were made from a generated portrait with
image models instead (Z-Image-Turbo, FLUX.2 [klein] 4B and Qwen-Image-Edit-2511, all Apache-2.0); their own files say how.
Basalt's portrait and stills were made with FLUX.2 [klein] 4B, a RefControl LoRA for it and Qwen-Image-Edit-2511 (all
Apache-2.0); his file says how. Thrag's and Velisse's portraits and stills were made with FLUX.2 [klein] 4B alone. The 360° model is Iris again, trained on views from all around. `catalogue.json` records the
size and SHA-256 of each file.

Only the `tiny.bin` files are in git. Every `full.bin` and `small.bin` is in a public storage bucket at the same path
(`files.js`), which the published site loads all its models from; `npm run get-models` downloads them into a clone.

## License

The model files and posters in this folder are licensed under Creative Commons Attribution 4.0 International (CC BY 4.0,
`LICENSE` in this folder). Give credit where your users can find it, such as an about page, with the avatar's own name:

> "Iris" avatar by Mike Blakemore, from OpenIris (https://github.com/mblakemore/OpenIris), CC BY 4.0

If you changed the model, say so. The viewer code that draws the avatars is in `../viewer/` under Apache-2.0.

## Adding an avatar

Each avatar has a `PROVENANCE.md` beside its files that says whether the character is fictional, what generated the source
images, and the license.
