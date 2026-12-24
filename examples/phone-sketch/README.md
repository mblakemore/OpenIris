# phone-sketch: the phone call with the sketch avatar and sanoTTS

A second version of [`../phone/`](../phone/) for trying two things together: the sketch avatar (`avatar/`) and
[sanoTTS](https://github.com/Ampixa/sanoTTS) as his voice. Nothing else in the repository links here.

Open `examples/phone-sketch/` (`?quality=tiny|small|full`, default `full`). He starts on the browser's own
voice; pick another (and, for a sanoTTS one, a pitch), press **Hear the voice** to try it, then fill in a text model's base URL and key and start a call as on the phone page.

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
- **The browser's own voice** is the default: Google UK English Male when the browser has it (Chrome's), else the
  shared guess for a man (`../agent-server/browser-voice.js`). Its **Browser voice** list shows every voice the
  browser has, this page's language first. It also takes over if another chosen voice fails, until the call ends
  or another voice is picked. Each choice shows only its own settings (pitch, browser voice, ElevenLabs' fields).

## The avatar

`avatar/full.bin`, `small.bin` and `tiny.bin` are build v007 of one model at three sizes (113,060 / 71,798 / 9,997
Gaussians; 43.2 / 27.5 / 3.9 MB; sha256 `02b291ae542e…` / `02522be5162e…` / `0897527d6e92…`), with the same rig and
control order as Iris. It is not in `avatars/catalogue.json`, and `avatars/LICENSE` does not cover it. As with the avatars,
only `tiny.bin` is in git: `full.bin` and `small.bin` are in the storage bucket (`avatar/models.json` lists all three), and
`npm run get-models -- phone-sketch` downloads them. `npm run serve` sends the page to the bucket for them meanwhile.

His smile family ghosts at middle weights (doubled, smeared lip lines), more visibly on a charcoal drawing than on a
photographic face. So the page gives the behaviour module his limits (`createStage`'s `behaviour` option):
`noControls: ["xSmileOpen", "xSmileAh"]` (a laugh becomes a closed smile) and
`speakingCaps: { smile: 0.25, xEyeSmile: 0.15 }` while he talks, with his persona `{ seed: 73, thinkDir: "up-left",
leanIn: 0 }`. In a `[smile] … [laugh] …` reply on the full model the smile peaked at 0.25 and the eye smile at 0.15,
the other two stayed at 0, and his lips stayed clean; without the limits the smile reached 0.85 and the lips smeared.
Head turns are limited to 40° yaw, 3° pitch and −1° to 4° roll: he is a front-facing drawing.

## Files

| File | What it is |
|---|---|
| `index.html`, `app.js` | the page; the styles and the text-model code are `../phone/`'s |
| `sano-voice.js` | loading sanoTTS and turning a line into a WAV at the chosen pitch |
| `../phone/elevenlabs.js`, `../phone/look.js` | the ElevenLabs voice and looking where you point, shared with the phone page |
| `avatar/` | the sketch model |
