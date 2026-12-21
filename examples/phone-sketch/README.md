# phone-sketch: the phone call with the sketch avatar and sanoTTS

A second version of [`../phone/`](../phone/) for trying two things together: the sketch avatar (`avatar/`) and
[sanoTTS](https://github.com/Ampixa/sanoTTS) as his voice. Nothing else in the repository links here.

Open `examples/phone-sketch/` (`?quality=tiny|small|full`, default `small`). Pick a voice and a pitch, press
**Hear the voice** to try them, then fill in a text model's base URL and key and start a call as on the phone page.

## The voice

sanoTTS is a small neural text-to-speech model that runs in the page, with no server and no key. `sano-voice.js`
imports `sanotts-web@0.4.0` from jsDelivr at run time; the package then fetches its WebAssembly from
`ampixa.github.io` and the voice from Hugging Face, about 17 MB the first time, cached by the browser after that.

- **License:** GPL-3.0. None of it is copied into this repository. For commercial use the project asks to be
  contacted (Ampixa Labs).
- **Voices:** sanoTTS's English voices are all female. The three nano voices (`hfc`, `amy`, `kristin`) are offered
  with a pitch slider: the line is synthesized faster by the pitch factor and played at that fraction of its sample
  rate, which lowers the pitch and keeps the speed. 1.00 is the voice unchanged.
- **Lip sync:** sanoTTS returns audio but no timings, so the stage aligns the text to the audio itself
  (`viewer/openavatar-align.js`), as it does for any engine without timings.
- **The browser's own voice** is in the list for comparison, and takes over if sanoTTS fails to load.

## The avatar

`avatar/full.bin`, `small.bin` and `tiny.bin` are one model at three sizes, with the same rig as Iris. It is not in
`avatars/catalogue.json`, and `avatars/LICENSE` does not cover it.

## Files

| File | What it is |
|---|---|
| `index.html`, `app.js` | the page; the styles and the text-model code are `../phone/`'s |
| `sano-voice.js` | loading sanoTTS and turning a line into a WAV at the chosen pitch |
| `avatar/` | the sketch model |
