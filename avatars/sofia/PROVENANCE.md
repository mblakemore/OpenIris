# Sofia: provenance

Sofia is a fictional character, not a likeness of any real person.

## Files

| File | Bytes | SHA-256 |
|---|---|---|
| `full.bin` | 47,984,454 | `403bc038ed328d902be32288f874447ff07d910d1712d3ec38e3d7391d5ef2b8` |
| `small.bin` | 28,886,364 | `b5e4366c04af05652317ed45ce85366d20793c5cf29c05243938bf29f0acccc4` |
| `tiny.bin` | 4,911,279 | `4930b859b5f826774298e80579c03f280a5587497d9ac6efce77792983de76c8` |

The three `.bin` files are the same model, version **v13**, at three sizes. The same sizes and hashes are in `../catalogue.json`.

## How the model was made

The training images were generated with Wan 2.2 T2V-A14B (Apache-2.0), one frame per image. The model was trained from them
with the OpenAvatar training pipeline (not part of this repository).

Version 13 is version 8 reworked with OpenIris Editor and the OpenAvatar tools (neither is part of this repository):
new eyes and eyelids, with a measured gaze range and a resting point that looks at the camera; `ee`, `smile`, `press`
and the expressions retrained (her smile no longer doubles); the neckline of her top closed; and her lips repaired on
"ah" and at the corners of a grin.

## License

Creative Commons Attribution 4.0 International (CC BY 4.0, `../LICENSE`). Credit:

> "Sofia" avatar by Mike Blakemore, from OpenIris (https://github.com/mblakemore/OpenIris), CC BY 4.0

## Known visual gaps

- The teeth are a little see-through in a half-open smile.
- The lower teeth drop less on an open "ah" than in her photos.
- The ears are ragged when the head is turned, and the far cheek breaks up past 30° turns.
- Loose hair is softer than Iris's braid: the model has no strand detail.

## A request about use

Please do not present Sofia as a real person, and do not use her to deceive people about who or what they are talking to.
