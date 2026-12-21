# phone-sketch: the phone call with the sketch avatar and sanoTTS

A second version of [`../phone/`](../phone/) for trying two things together: the sketch avatar (`avatar/`) and
[sanoTTS](https://github.com/Ampixa/sanoTTS) as his voice. Nothing else in the repository links here.

Open `examples/phone-sketch/` (`?quality=tiny|small|full`, default `full`). Pick a voice and a pitch, press
**Hear the voice** to try them, then fill in a text model's base URL and key and start a call as on the phone page.

**He looks where you point.** Press, tap or click anywhere on the picture and his eyes and head turn to that spot;
drag and they follow. Let go and he holds the look for about two seconds, then turns back to you. It is the phone
page's `look.js`, a motion layer added after the behaviour module's, so his own small movements carry on underneath. His head tilts only
±3°, so looking up or down is mostly his eyes.

## The voice

sanoTTS is a small neural text-to-speech model that runs in the page, with no server and no key. `sano-voice.js`
imports `sanotts-web@0.4.0` from jsDelivr at run time; the package then fetches its WebAssembly from
`ampixa.github.io` and the voice from Hugging Face, about 17 MB the first time, cached by the browser after that.

- **License:** GPL-3.0. None of it is copied into this repository. For commercial use the project asks to be
  contacted (Ampixa Labs).
- **Voices:** sanoTTS's English voices are all female. All of them are in the list to compare: the three nano voices
  (`hfc`, `amy`, `kristin`), `heart`, and the older, larger 22 kHz versions of `hfc`, `amy` and `kristin`. The pitch
  slider lowers them: the line is synthesized faster by the pitch factor and played at that fraction of its sample
  rate, which lowers the pitch and keeps the speed. `heart` ignores the speed setting, so lowering it also slows it
  down. 1.00 is the voice unchanged.
- **Lip sync:** sanoTTS returns audio but no timings, so the stage aligns the text to the audio itself
  (`viewer/openavatar-align.js`), as it does for any engine without timings.
- **ElevenLabs** is in the list too, with the key and voice fields of the phone page (and its **Find my voices**
  lookup). It sends its own timings, so no alignment is needed; the pitch slider does not apply. The key warning is
  the phone page's: a key typed into a page should be one you can rotate.
- **The browser's own voice** is in the list for comparison, and takes over if the chosen voice fails, until the
  call ends or another voice is picked.

## The avatar

`avatar/full.bin`, `small.bin` and `tiny.bin` are one model at three sizes, with the same rig as Iris. It is not in
`avatars/catalogue.json`, and `avatars/LICENSE` does not cover it.

## Files

| File | What it is |
|---|---|
| `index.html`, `app.js` | the page; the styles and the text-model code are `../phone/`'s |
| `sano-voice.js` | loading sanoTTS and turning a line into a WAV at the chosen pitch |
| `../phone/elevenlabs.js`, `../phone/look.js` | the ElevenLabs voice and looking where you point, shared with the phone page |
| `avatar/` | the sketch model |
