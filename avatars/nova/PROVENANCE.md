# Nova: provenance

Nova is a fictional android character, not a likeness of any real person.

## Files

| File | Bytes | SHA-256 |
|---|---|---|
| `full.bin` | 24,401,059 | `72412fd8469c074202bdd14221a4ec900918d1c627fa10f9286ee07931ab0434` |
| `small.bin` | 17,315,782 | `93825c31e3a0ac2f8826c466739997b9f341db00f2d4a670159087bf4c5e2da9` |
| `tiny.bin` | 2,441,009 | `61cfcb18f4592eee0d6b1a64985b37b8a020455a20a91b9bf9968ad7e576de62` |

The three `.bin` files are the same model, the **template** build, at three sizes. The same sizes and hashes are in
`../catalogue.json`. It replaces the earlier `v1-hq` build, whose open mouth showed a white haze in speech.

## How the model was made

The training images were generated with Wan 2.2 T2V-A14B (Apache-2.0), one frame per image. The model was trained from them
with the OpenAvatar training pipeline (not part of this repository).

## License

Creative Commons Attribution 4.0 International (CC BY 4.0, `../LICENSE`). Credit:

> "Nova" avatar by Mike Blakemore, from OpenIris (https://github.com/mblakemore/OpenIris), CC BY 4.0

## Rig

Speech shapes (`ah wide oo ee mid smile press`), gaze (`gazeX gazeY`) and `blink` only. There are no brow, furrow or breath
controls and no trained expressions, so expression tags such as `[smile]` or `[brow]` do nothing on her.

## Known visual gaps

- A faint diagonal streak below the collar, at the bottom left of the picture.
- `tiny` is noticeably softer and blotchier than `small` and `full`.

## A request about use

Please do not present Nova as a real person, and do not use her to deceive people about who or what they are talking to.
