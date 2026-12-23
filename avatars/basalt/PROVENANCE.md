# Basalt: provenance

Basalt is a fictional stone golem character, not a likeness of any real person.

## Files

| File | Bytes | SHA-256 |
|---|---|---|
| `full.bin` | 73,585,962 | `dc8035ed1823f3ba9798f9da5a7215273591225c01b1f7c901aa992ff527fc23` |
| `small.bin` | 38,988,604 | `81d531c6574a9686b5069b555a4e924097f0c51ef1f8651044aab6167d0e4375` |
| `tiny.bin` | 7,124,456 | `6d5b9f1d78480eb97befa00ba0bc6df0cf1f110ff93c6b6e54c2cd3e730a7dc9` |

The three `.bin` files are the same model, version **v007**, at three sizes. The same sizes and hashes are in
`../catalogue.json`.

## How the model was made

The source portrait was generated from a written description with FLUX.2 [klein] 4B (Apache-2.0), with no photograph of
a real person. The expression stills and turned views the model was trained on were made from that portrait with
FLUX.2 [klein] 4B, a RefControl reference-and-depth LoRA for it (listed as Apache-2.0) and Qwen-Image-Edit-2511
(Apache-2.0). The model was trained with the OpenAvatar training pipeline, then in OpenIris Editor his mouth was rebuilt from his
front stills and his eyelids made solid, so his blinks close fully, with no further training (neither tool is part of
this repository).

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

He is the heaviest model in the kit: about 193,000 Gaussians at full size, about 1.4 times the others.

## Known visual gaps

- On wide the mouth pinches at the corners and has a small step near the middle of the lower lip; a slight dip in the chin.
- `small` ghosts slightly in a smile, and `tiny` is blurry.

## A request about use

Please do not present Basalt as a real person, and do not use him to deceive people about who or what they are talking to.
