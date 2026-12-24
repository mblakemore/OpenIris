# Thrag: provenance

Thrag is a fictional orc character, not a likeness of any real person.

## Files

| File | Bytes | SHA-256 |
|---|---|---|
| `full.bin` | 112,354,909 | `dfabe5489e82f9342f1d398b6dd1e52f3c91996446e045f63768ea531c273f82` |
| `small.bin` | 54,130,470 | `eaf1b82a1c9651f8407faea1bde007e606ab6d1372403f16c06d9e54e6e9cab7` |
| `tiny.bin` | 8,630,828 | `59f1f9211666288f98732355dee1300ce1cd2c36d6ec03e84c45950096d4e397` |

The three `.bin` files are the same model, version **v005**, at three sizes. The same sizes and hashes are in
`../catalogue.json`.

`full.bin` is over git's 100 MiB limit, so it is not in the repository. It is in the storage bucket the published site
loads its models from, and `../files.js` sends every page there for it, a clone included.

## How the model was made

The source portrait was generated from a written description with FLUX.2 [klein] 4B (Apache-2.0), with no photograph of
a real person, and the expression stills and turned views were made from it with the same model. The tusks were drawn
into the portrait and blended by the image model. The model was trained with the OpenAvatar training pipeline, without
the tusks. Then in OpenIris Editor his mouth and eyelids were built from his own stills, the tusks were added as solid
parts that move with the head and jaw, and his lower lip was raised into a collar around each tusk base, with no further
training (neither tool is part of this repository).

## License

Creative Commons Attribution 4.0 International (CC BY 4.0, `../LICENSE`). Credit:

> "Thrag" avatar by Mike Blakemore, from OpenIris (https://github.com/mblakemore/OpenIris), CC BY 4.0

## Rig

The same controls as Iris. His model declares its own limits in its header, which the viewer and the behaviour module
obey (`viewer.modelHints()`):

- The head turns only up to ±23.5°.
- The behaviour module leaves out `xSmileAh` and `xSad`, and caps `smile` at 0.25 and `xEyeSmile` at 0.15 while he talks.
- His eyes travel only a little.

He is the heaviest model in the kit: about 294,000 Gaussians at full size.

## Known visual gaps

- A small lip peak beside each tusk on "ah" and "wide", and faint short lines beside the tusks on wide turns.
- Raised brows and wide eyes are mild, so he always looks a little stern.
- The lashes on his closed lids are softer than in his stills.
- `small` is softer than `full`. `tiny` is blurry around the eyes and the fur, with a few dark specks.

## A request about use

Please do not present Thrag as a real person, and do not use him to deceive people about who or what they are talking to.
