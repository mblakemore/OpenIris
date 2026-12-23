# Basalt: provenance

Basalt is a fictional stone golem character, not a likeness of any real person.

## Files

| File | Bytes | SHA-256 |
|---|---|---|
| `full.bin` | 71,581,338 | `2802ed36153c7dc48a0b4e72b0cdde9f494c354128f3275ca6fc3af1cf54c08b` |
| `small.bin` | 36,983,979 | `550b92559259402d482acd036ad56e716239c5a94de333d5b8405750202b63e7` |
| `tiny.bin` | 6,234,507 | `ff6a272a9fc935057e68d1894b6be79765e133027a6d692d9ed97fa29cc83c6e` |

The three `.bin` files are the same model, version **v006**, at three sizes. The same sizes and hashes are in
`../catalogue.json`.

## How the model was made

The source portrait was generated from a written description with FLUX.2 [klein] 4B (Apache-2.0), with no photograph of
a real person. The expression stills and turned views the model was trained on were made from that portrait with
FLUX.2 [klein] 4B, a RefControl reference-and-depth LoRA for it (listed as Apache-2.0) and Qwen-Image-Edit-2511
(Apache-2.0). The model was trained with the OpenAvatar training pipeline, and version 6's mouth was rebuilt from his
front stills in OpenIris Editor, with no further training (neither tool is part of this repository).

## License

Creative Commons Attribution 4.0 International (CC BY 4.0, `../LICENSE`). Credit:

> "Basalt" avatar by Mike Blakemore, from OpenIris (https://github.com/mblakemore/OpenIris), CC BY 4.0

## Rig

The same controls as Iris (listed in another order: look them up by name). His model declares its own limits in its
header, which the viewer and the behaviour module obey (`viewer.modelHints()`):

- The head turns only up to ±12°.
- The behaviour module leaves out `xBrowUp`, `xFrown`, `xEyesWide`, `xSmileOpen` and `xSmileAh`, and caps `xEyeSmile`
  at 0.15 while he talks.
- His gaze range is narrow.

He is the heaviest model in the kit: about 187,000 Gaussians at full size, about 1.4 times the others.

## Known visual gaps

- His eyes do not close fully in a blink.
- On wide the mouth pinches at the corners and has a small step near the middle of the lower lip; a slight dip in the chin.
- `small` ghosts slightly in a smile, and `tiny` is blurry.

## A request about use

Please do not present Basalt as a real person, and do not use him to deceive people about who or what they are talking to.
