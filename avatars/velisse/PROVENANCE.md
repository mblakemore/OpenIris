# Velisse: provenance

Velisse is a fictional alien character, not a likeness of any real person.

## Files

| File | Bytes | SHA-256 |
|---|---|---|
| `full.bin` | 100,715,748 | `70764d813fdc6576d8637cb6698ceb75ff7ab672ef2a7cbe186d678ab460f4c5` |
| `small.bin` | 57,832,047 | `5c6686fe035590c954edccbddea1240beda1ea45d2d3be44af41efa4a07eb246` |
| `tiny.bin` | 13,570,851 | `80db1665a4d49d14f5c805a1a504ac9f4fdc635c9e620ab94f25539fafb51740` |

The three `.bin` files are the same model, version **v003**, at three sizes. The same sizes and hashes are in
`../catalogue.json`.

## How the model was made

The source portrait was generated from a written description with FLUX.2 [klein] 4B (Apache-2.0), with no photograph of
a real person, and the expression stills and turned views were made from it with the same model. The model was trained
with the OpenAvatar training pipeline, with her crest and ear fins built as rigid parts fixed to the head. Then in
OpenIris Editor her mouth, eyelids and irises were built from her own stills, with no further training (neither tool is
part of this repository). v003 is v002 with new eyelids: her own closed-eye stills make the end of each blink.

## License

Creative Commons Attribution 4.0 International (CC BY 4.0, `../LICENSE`). Credit:

> "Velisse" avatar by Mike Blakemore, from OpenIris (https://github.com/mblakemore/OpenIris), CC BY 4.0

## Rig

The same controls as Iris. Her model declares its own limits in its header, which the viewer and the behaviour module
obey (`viewer.modelHints()`):

- The head turns only up to ±13.5°. Past that, small nicks show where the crest meets the skull.
- The behaviour module leaves out `xSmileAh` and `xSad`, and caps `smile` at 0.25 and `xEyeSmile` at 0.15 while she talks.
- Her eyes travel only a little.

## Known visual gaps

- Open grins, especially turned, are her weakest expression, and her frown is faint.
- Her blink flickers slightly.
- The fine texture of the lower face smooths out when her mouth moves; a tiny dark mark on the chin.
- A thin pale rim on the jaw and skull shows against dark backgrounds.
- `small` has a few dark marks at the hairline; `tiny` is soft at the edge of the crest.

## A request about use

Please do not present Velisse as a real person, and do not use her to deceive people about who or what they are talking to.
