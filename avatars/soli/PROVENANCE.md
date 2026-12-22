# Soli: provenance

Soli is a fictional fire elemental character, not a likeness of any real person.

## Files

| File | Bytes | SHA-256 |
|---|---|---|
| `full.bin` | 53,008,532 | `bbfd178513fe58567401a167526bc40f05360fdd8805bde473a87ae86e7c4e18` |
| `small.bin` | 29,025,807 | `3c8aea0a5ca2547d3823b78bd367ad0819e9d373b8dae635f069943c3b859bff` |
| `tiny.bin` | 4,143,473 | `a3a020a9ae334637dc0f30440b28c7753d8c0aff4811b6fc02edfe247d18ee52` |

The three `.bin` files are the same model, version **v005**, at three sizes. The same sizes and hashes are in
`../catalogue.json`.

## How the model was made

The source portrait was generated from a written description with Z-Image-Turbo (Apache-2.0), with no photograph of a
real person, and its backdrop was then edited with FLUX.2 [klein] 4B (Apache-2.0). The expression stills and turned views
the model was trained on were made from that portrait with FLUX.2 [klein] 4B and Qwen-Image-Edit-2511 (Apache-2.0). The
model was trained and finished with the OpenAvatar training pipeline and OpenIris Editor (neither is part of this
repository).

## License

Creative Commons Attribution 4.0 International (CC BY 4.0, `../LICENSE`). Credit:

> "Soli" avatar by Mike Blakemore, from OpenIris (https://github.com/mblakemore/OpenIris), CC BY 4.0

## Rig

The same controls as Iris: speech shapes, gaze, `blink`, `browUp`, `furrow`, `breath` and the seven trained expressions.
`xSmileOpen` goes up to 0.65. The head turns up to ±40°.

## Known visual gaps

- The lower-teeth row does not show.
- The upper teeth look a little grey in a wide-open mouth.

## A request about use

Please do not present Soli as a real person, and do not use her to deceive people about who or what they are talking to.
