# Ash: provenance

Ash is a fictional autumn spirit character, not a likeness of any real person.

## Files

| File | Bytes | SHA-256 |
|---|---|---|
| `full.bin` | 51,085,329 | `f361916e5b6be83dd3d18f79179c7c2a203fe33e8a5d14b66de23ae078253e75` |
| `small.bin` | 27,508,671 | `8947dc118a68b0d87796d1c1b5fbb32b315c21a708c6062895d3394de7bc356c` |
| `tiny.bin` | 3,855,229 | `06508b0183319bada9f9d3dc3dba2a3c84c85aa4ac87a18801c57962e1c766b2` |

The three `.bin` files are the same model, version **v008**, at three sizes. The same sizes and hashes are in
`../catalogue.json`.

## How the model was made

The source portrait was generated from a written description with Z-Image-Turbo (Apache-2.0), with no photograph of a
real person, and its backdrop was then edited with FLUX.2 [klein] 4B (Apache-2.0). The expression stills and turned views
the model was trained on were made from that portrait with FLUX.2 [klein] 4B and Qwen-Image-Edit-2511 (Apache-2.0). The
model was trained and finished with the OpenAvatar training pipeline and OpenIris Editor (neither is part of this
repository).

## License

Creative Commons Attribution 4.0 International (CC BY 4.0, `../LICENSE`). Credit:

> "Ash" avatar by Mike Blakemore, from OpenIris (https://github.com/mblakemore/OpenIris), CC BY 4.0

## Rig

The same controls as Iris: speech shapes, gaze, `blink`, `browUp`, `furrow`, `breath` and the seven trained expressions.
His model declares its own limits in its header, which the viewer and the behaviour module obey (`viewer.modelHints()`):

- The head turns only up to ±9°: past that, turns blur.
- The behaviour module leaves `xSmileOpen` out (a laugh becomes a closed smile), and while he talks it caps `smile` at
  0.25 and `xEyeSmile` at 0.15.
- His sideways gaze range is narrower than the others': past it one eye ghosts.

## Known visual gaps

- Turns past about 9° blur, hence the limit above.
- The lower-teeth row hides behind the lower lip, and the upper teeth look a little grey in a wide-open mouth.

## A request about use

Please do not present Ash as a real person, and do not use him to deceive people about who or what they are talking to.
