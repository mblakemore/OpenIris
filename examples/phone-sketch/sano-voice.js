// sanoTTS (https://github.com/Ampixa/sanoTTS): a small neural voice that runs in the page, with no server and no key.
// It is GPL-3.0, so none of it is copied into this repository: the package is imported from jsDelivr at run time, and it
// fetches its own WebAssembly from the project's GitHub Pages site and its voice weights from Hugging Face.
//
// Its English voices are all female. For the sketch avatar the voice is lowered: the line is synthesized faster by
// `pitch` (lengthScale) and then played at `pitch` times its sample rate, which lowers the pitch (and the formants) by
// that factor and brings the speed back to normal. Only the nano voices honour lengthScale, so only they are offered.

const PACKAGE = "https://cdn.jsdelivr.net/npm/sanotts-web@0.4.0/dist/index.js";

export const SANO_VOICES = [
  { key: "hfc-nano", label: "hfc (sanoTTS)" },
  { key: "amy-nano", label: "amy (sanoTTS)" },
  { key: "kristin-nano", label: "kristin (sanoTTS)" },
];

let ready = null;
/** Loads the package and its WebAssembly once; later calls share the same promise. */
export function loadSano() {
  ready ??= import(PACKAGE).then(m => m.SanoTTS.load()).catch(error => { ready = null; throw error; });
  return ready;
}

/** Float32 samples (mono) -> an ArrayBuffer holding a 16-bit WAV file at `rate`. */
function wavFromFloat(samples, rate) {
  const buf = new ArrayBuffer(44 + samples.length * 2), v = new DataView(buf);
  const str = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  str(0, "RIFF"); v.setUint32(4, 36 + samples.length * 2, true); str(8, "WAVEfmt ");
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  str(36, "data"); v.setUint32(40, samples.length * 2, true);
  for (let i = 0; i < samples.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, samples[i])) * 0x7fff, true);
  return buf;
}

/**
 * Speaks `text` and resolves to { wav, timings: null }, the shape the stage's queue takes: with no timings it aligns
 * the text to the audio itself (openavatar-align.js), so the mouth follows the real sound.
 * @param {string} text
 * @param {{ voice?: string, pitch?: number }} o  pitch: 0.6 to 1; 1 is the voice as it is
 */
export async function speakWithSano(text, { voice = SANO_VOICES[0].key, pitch = 1 } = {}) {
  const tts = await loadSano();
  const p = Math.min(1, Math.max(0.5, +pitch || 1));
  const r = await tts.synthesize(text, { voice, lengthScale: p, maxSeconds: 30 });
  if (!r.samples?.length) throw new Error("sanoTTS gave no audio for that line.");
  return { wav: wavFromFloat(r.samples, Math.round(r.sampleRate * p)), timings: null };
}
