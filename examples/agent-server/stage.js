// The avatar "stage" both pages in this kit's agent examples share: the viewer, the behaviour module, one <audio>
// element, and a queue that plays one line after another through them.
//
//   const stage = await createStage({ canvas, audio, avatar: "iris", quality: "small", onProgress, onCaption });
//   stage.unlock();                       // inside the first click
//   stage.enqueue({ id, text: "Hi [smile] there.", wav: ArrayBuffer | null, timings: [...] | null, filler: false });
//   stage.drop();                         // interrupt: stop the line being spoken and forget the queue
import { OpenAvatarViewer } from "../../viewer/openavatar-viewer.js";
import { alignText, decodeAudio } from "../../viewer/openavatar-align.js";
import { createBehaviour, parseTags, anchorCues } from "../../viewer/openavatar-behaviour.js";
import { estimateTimings, silentWavUrl, speakWithBrowser, unlockBrowserVoice, resolveVoiceFor } from "./browser-voice.js";
import { homeZoomFor } from "../../avatars/home-zoom.js";
import { behaviourConfigFor } from "../../avatars/behaviour.js";
import { modelFileUrl } from "../../avatars/files.js";   // this folder, or the bucket on the published site

export const AVATARS = ["iris", "sofia", "marcus", "nova", "nami", "soli", "ash", "basalt", "thrag", "velisse"];
export const QUALITIES = ["full", "small", "tiny"];
const MALE = new Set(["marcus", "ash", "basalt", "thrag", "sketch"]);      // for the browser voice's guess; the rest are women

// modelUrl: a model file outside ../../avatars/ (then `avatar` is only a name, and no per-avatar zoom correction applies).
// pointer: false leaves the canvas's drag and zoom to the page.
// behaviour: { persona, config } for this face, merged over the defaults below (e.g. a face's noControls / speakingCaps).
export async function createStage({ canvas, audio, avatar = "iris", quality = "small", modelUrl, pointer = true, behaviour: face = {}, background = "#14151a", voiceName, pose, onProgress, onCaption = () => {}, onStart = () => {}, onEnd = () => {}, onIdle = () => {} }) {
  if (!modelUrl && !AVATARS.includes(avatar)) avatar = AVATARS[0];
  if (!QUALITIES.includes(quality)) quality = "small";
  // No voice named: one guessed for this avatar from the browser's own (a Google voice of the right gender if it has
  // one; browser-voice.js's voiceNameFor), rather than the browser's default voice, whoever that is.
  if (!voiceName) voiceName = await resolveVoiceFor(MALE.has(avatar) ? "male" : "female", globalThis.navigator?.language) || undefined;
  const viewer = await OpenAvatarViewer.create(canvas, { modelUrl: modelUrl || modelFileUrl(avatar, quality), background, pointer, on: { progress: onProgress } });
  await OpenAvatarViewer.loadLexicon();                           // optional pronouncing dictionary: better lip shapes
  // The default camera frames a close talking-head shot (her hairline runs off the top of the canvas); a page with
  // more room to show her in can pull back and down instead, with { zoom, pitch } (see openavatar-viewer.js's own
  // setPose - zoom > 1 pulls the camera back, pitch < 0 tilts it down, both clamped to the rig's own limits).
  // homeZoomFor: Marcus's own default camera distance differs from the rest at this quality tier; corrects for it
  // so he frames the same amount of head and shoulders as whatever zoom the page itself asked for (1, if none did).
  viewer.setPose({ ...pose, zoom: homeZoomFor(avatar, quality, pose?.zoom ?? 1) });
  // An agent often works longer than the behaviour module's 9 s of "thinking": keep her thinking until the page says otherwise.
  const behaviour = createBehaviour(viewer, { persona: { seed: (AVATARS.indexOf(avatar) + 1) || 7, ...face.persona }, config: { thinkTimeoutS: 120, ...(modelUrl ? {} : behaviourConfigFor(avatar)), ...face.config } });   // behaviourConfigFor: e.g. Sofia's smile cap
  behaviour.setDirector(true);                                    // idle life: glances, posture shifts

  const queue = [];
  let current = null, generation = 0, words = [], unlocked = false;   // current: { item, clean, cancel } of the line being played
  const heard = () => Math.max(0, audio.currentTime - viewer.audioLatency);   // the time you hear: the element's clock minus the viewer's output delay
  // Captions: the viewer says when each word starts; show the line up to the end of that word (with its punctuation).
  viewer.on("word", e => { if (current && words.length) onCaption(current.clean.slice(0, words[e.index] ?? current.clean.length), current.item); });

  /** Work that can be done before the line's turn comes: decode the audio and, without timings from the engine, align the text to it. */
  async function prepare(item) {
    const { text, tags } = parseTags(item.text);
    const p = { clean: text, tags, timings: item.timings || null, pcm: null, rate: 0, url: null };
    if (item.wav) {
      p.url = URL.createObjectURL(new Blob([item.wav], { type: "audio/wav" }));
      try {
        const d = await decodeAudio(item.wav.slice(0));            // a copy: decoding empties the buffer it is given
        p.pcm = d.pcm; p.rate = d.sr;
        if (!p.timings) p.timings = alignText(d.pcm, d.sr, text).timings;
      } catch { /* cannot decode or align: the loudness driver moves the mouth from the sound */ }
    } else p.timings = estimateTimings(text);                      // no audio: the browser's voice will speak
    return p;
  }

  const ended = () => new Promise(r => { const f = () => { audio.removeEventListener("ended", f); audio.removeEventListener("error", f); r(); }; audio.addEventListener("ended", f); audio.addEventListener("error", f); });

  async function play(item, p, gen) {
    const timed = Array.isArray(p.timings) && p.timings.length > 0, stale = () => gen !== generation;
    words = timed ? [...p.clean.matchAll(/[\p{L}\p{N}'’]+[^\s\p{L}\p{N}]*/gu)].map(m => m.index + m[0].length) : [];   // where each word ends in the text
    current.clean = p.clean;
    viewer.setDriver("timed", { timings: timed ? p.timings : [] }); viewer.setTrack({ timings: timed ? p.timings : [] });   // no timings: the timed driver falls back to loudness
    // A filler is mouth only: the behaviour stays in "thinking" until the real reply (auto off, or it would switch to
    // "speaking" as soon as the mouth moves). A reply gets head motion and its tags' expressions.
    behaviour.auto = !item.filler;
    const act = () => { if (item.filler) behaviour.think(); else behaviour.speak({ ...(p.pcm ? { pcm: p.pcm, sampleRate: p.rate } : {}), ...(timed ? { timings: p.timings } : {}), cues: timed ? anchorCues(p.tags, p.timings) : [], clock: heard }); };
    onStart(item); onCaption(timed ? "" : p.clean, item);
    if (p.url) {                                                   // real audio from a speech engine
      audio.src = p.url; act();
      try { await audio.play(); await (current.wait = ended()); } catch { /* play() refused or stopped by drop() */ }
      URL.revokeObjectURL(p.url);
    } else {                                                       // the browser's voice, on a silent clock
      const total = p.timings.at(-1).end, clock = silentWavUrl(total * 2 + 2);
      audio.src = clock;
      const startClock = () => { audio.currentTime = viewer.audioLatency; act(); return audio.play().catch(() => {}); };   // skip ahead by the output delay: the browser's voice has none
      const speech = speakWithBrowser(p.clean, {
        voiceName, onStart: startClock,
        // the browser says which word it is at: move the clock there when the estimate has drifted
        onWord: i => { const want = p.timings[i]?.start; if (want !== undefined && Math.abs(heard() - want) > 0.12) audio.currentTime = want + viewer.audioLatency; },
      });
      current.cancel = speech.cancel;
      const how = await speech.done;
      if (how === "silent" && !stale()) {                          // no voice here: play the line silently so the mouth and captions still run
        await startClock();
        await new Promise(r => { const tick = () => (stale() || audio.paused || heard() >= total + 0.2 ? r() : setTimeout(tick, 50)); tick(); });
      }
      if (!stale()) audio.pause();
      URL.revokeObjectURL(clock);
    }
    behaviour.auto = true;
    if (stale()) return false;
    if (!item.filler) { onCaption(p.clean, item); behaviour.endReply(); }
    return true;
  }

  async function pump() {
    if (current) return;
    while (queue.length) {
      const gen = generation, item = queue.shift();
      current = { item };
      const p = await item.ready;
      const finished = gen === generation && await play(item, p, gen);
      current = null;
      if (finished) onEnd(item);
    }
    onIdle();
  }

  return {
    viewer, behaviour, avatar, quality,
    /** The browser voice's name (the next line said with the browser's voice uses it). */
    get voiceName() { return voiceName; }, set voiceName(v) { voiceName = v || undefined; },
    get speaking() { return !!current || queue.length > 0; },
    /** Inside the first click or tap: wire the audio element to the viewer and let the browser's voice start later. */
    unlock() {
      if (unlocked) return; unlocked = true;
      viewer.attachAudio(audio, { driver: "timed" });
      const u = silentWavUrl(0.05); audio.src = u; audio.play().catch(() => {}).finally(() => URL.revokeObjectURL(u));
      unlockBrowserVoice();
    },
    enqueue(item) { item.ready = prepare(item); queue.push(item); pump(); },
    /** Stop now and forget what is queued. `yielding`: react as to an interruption (eyes back on the user). */
    drop({ yielding = true } = {}) {
      const was = !!current;
      generation++; queue.length = 0;
      if (current?.cancel) current.cancel();
      audio.pause(); audio.dispatchEvent(new Event("ended"));      // wakes a play() that waits for the end
      if (was && yielding) behaviour.yield();
      return was;
    },
    destroy() { generation++; queue.length = 0; behaviour.destroy(); viewer.destroy(); audio.pause(); },
  };
}
