# Sofia: provenance

Sofia is a fictional character, not a likeness of any real person.

## Files

| File | Bytes | SHA-256 |
|---|---|---|
| `full.bin` | 62,751,803 | `748ad0226c338ef42af0eb0913e28fcc92e9e03d8b85e041990da921dfe5fb80` |
| `small.bin` | 35,500,687 | `022c7a4f42669f78e877b8ba686722dab10c74b51055bbc9eca34ec507b74d57` |
| `tiny.bin` | 6,429,722 | `86aa57f2ef09fa3c1d7f401134420a9c2c89e3df635c22c07bd095764f9be2ee` |

The three `.bin` files are the same model, version **v17**, at three sizes. The same sizes and hashes are in `../catalogue.json`.

## How the model was made

The training images were generated with Wan 2.2 T2V-A14B (Apache-2.0), one frame per image. The model was trained from them
with the OpenAvatar training pipeline (not part of this repository).

Version 13 is version 8 reworked with OpenIris Editor and the OpenAvatar tools (neither is part of this repository):
new eyes and eyelids, with a measured gaze range and a resting point that looks at the camera; `ee`, `smile`, `press`
and the expressions retrained (her smile no longer doubles); the neckline of her top closed; and her lips repaired on
"ah" and at the corners of a grin. Version 17 is version 13 with her mouth rebuilt from her front stills in OpenIris
Editor, with no further training: her lower teeth now drop with the jaw.

## License

Creative Commons Attribution 4.0 International (CC BY 4.0, `../LICENSE`). Credit:

> "Sofia" avatar by Mike Blakemore, from OpenIris (https://github.com/mblakemore/OpenIris), CC BY 4.0

## Known visual gaps

- Black between the upper lip and the teeth in open smiles, and the teeth look a little grey.
- The "wide" mouth can look cut out, with a few specks at one corner.
- A grey-brown patch on the near cheek when the head is turned.
- The ears are ragged when the head is turned, and the far cheek breaks up past 30° turns.
- Loose hair is softer than Iris's braid: the model has no strand detail.

## A request about use

Please do not present Sofia as a real person, and do not use her to deceive people about who or what they are talking to.
