# media/samples

One short line per avatar, used by the README and by the examples.

| File | What |
|---|---|
| `samples.json` | The lines, written the way a language model would write them, with expression tags such as `[smile]`. |
| `<id>.wav`, `<id>.json` | The line in that avatar's voice (24 kHz mono) and its timings: `{ text, timings: [{ char, start, end }] }`, one entry per character, in seconds. |
| `<id>.webm` | A recording of the avatar saying the line, picture and sound (VP9 and Opus, 480 by 600). |
| `<id>.webp` | The same recording as a silent animated picture. |

`iris-360` has no line of its own: its recording is Iris's line with the camera making one lap around the model.

The voices are Kokoro-82M voices (Apache-2.0 model): `af_heart` (Iris), `af_bella` (Sofia), `am_michael` (Marcus), `af_nova`
(Nova), `af_river` (Nami), `af_kore` (Soli), `am_echo` (Ash), `am_onyx` (Basalt), `am_adam` (Thrag) and `af_aoede` (Velisse). Soli's, Ash's, Basalt's, Thrag's and Velisse's lines were spoken a clause at a time with
short pauses between, and their timings come from the kit's aligner (`../../viewer/openavatar-align.js`): Kokoro's own
word times drifted from its audio. The recordings were made from this repository's own viewer by `scripts/make-samples.mjs`.

Everything here is CC BY 4.0 (`../../avatars/LICENSE`).
