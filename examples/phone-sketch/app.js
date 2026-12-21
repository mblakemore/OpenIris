// A second phone page, for trying two things together: the sketch avatar (avatar/*.bin in this folder) and sanoTTS
// as his voice (sano-voice.js). The rest is the phone example's (../phone/): the same text-model call straight from
// the page, the same streaming sentence by sentence, the same microphone handling.
import { createStage } from "../agent-server/stage.js";
import { resolveVoiceFor } from "../agent-server/browser-voice.js";
import { askGateway, streamReply, DEFAULT_MODEL, PRESETS, forAvatar, forTranscript } from "../phone/gateway.js";
import { capHistory } from "../voice-to-voice/adapters/brain.js";
import { SANO_VOICES, loadSano, speakWithSano } from "./sano-voice.js";

const $ = id => document.getElementById(id);
const query = new URLSearchParams(location.search);
const QUALITY = ["full", "small", "tiny"].includes(query.get("quality")) ? query.get("quality") : "full";
const BROWSER = "browser";

const PERSONA = "You are Sketch, a man drawn in pencil, talking as a voice assistant with a face. You are on a phone " +
  "call: the person is listening rather than reading, so every reply should sound like something a person would say " +
  "out loud. Keep answers short, one to three plain sentences, with no markdown, no lists, no headings and no emoji. If " +
  "you do not know something, say so plainly. You are calm and dry-humoured, and you get to the point.";
// The phone page's face hint without its avatar switch: there is only one face here.
const FACE_HINT = "You have a face. A reply may carry one expression tag, at most one, right before the words it goes " +
  "with, from this list only: [smile], [warm], [nod], [curious], [brow], [hmm], [concern]. Tags are never read aloud. " +
  "You can also turn your head: [look:left], [look:right] or [look:center], on its own between sentences, never spoken.";
const systemPrompt = persona => [String(persona || PERSONA).trim(), FACE_HINT].join("\n\n");

$("model").value = query.get("model") || DEFAULT_MODEL;
$("base-url").value = query.get("base") || "";
$("persona").value = PERSONA;

function usePreset(preset) {
  $("base-url").value = preset.url;
  $("base-url").focus(); $("base-url").select();
  if (preset.model) { $("model").placeholder = preset.model; if (preset === PRESETS.aicommons && !$("model").value) $("model").value = preset.model; }
  refreshCallBtn();
}
$("preset-aicommons").onclick = () => usePreset(PRESETS.aicommons);
$("preset-hf").onclick = () => usePreset(PRESETS.huggingface);
$("preset-own").onclick = () => usePreset(PRESETS.own);

// ---- his voice: a sanoTTS voice, lowered by the pitch slider, or the browser's own male voice for comparison
for (const v of SANO_VOICES) $("voice-select").add(new Option(v.label, v.key));
$("voice-select").add(new Option("The browser's own voice", BROWSER));
if (query.get("voice")) $("voice-select").value = query.get("voice");
if (query.get("pitch")) $("pitch").value = query.get("pitch");
const pitch = () => +$("pitch").value;
const showPitch = () => { $("pitch-value").textContent = pitch().toFixed(2); };
$("pitch").oninput = showPitch; showPitch();
const useSano = () => $("voice-select").value !== BROWSER;
const voiceStatus = (text, kind = "") => { $("voice-status").textContent = text; $("voice-status").className = "status" + (kind ? " " + kind : ""); };
if (useSano()) {
  voiceStatus("Loading his voice (sanoTTS, about 17 MB the first time)…");
  loadSano().then(() => voiceStatus("")).catch(e => voiceStatus("sanoTTS could not load: " + (e?.message || e) + " The browser's voice will be used.", "error"));
}

let stage = null, entries = new Map(), speakingId = null, messages = [], n = 0, avatarReady = false;
const setupStatus = (text, kind = "") => { $("setup-status").textContent = text; $("setup-status").className = "status" + (kind ? " " + kind : ""); };

function refreshCallBtn() {
  $("callbtn").disabled = !(avatarReady && $("base-url").value.trim() && $("api-key").value.trim());
  if (avatarReady) $("callbtn").textContent = "Start call";
  $("opensetup").disabled = !avatarReady;
  $("opensetup").textContent = avatarReady ? "Start a call" : "Loading the avatar…";
}

// The download, on the splash: a bar and the megabytes so far. The full model is about 44 MB.
const MB = { full: 44.3, small: 27.5, tiny: 3.9 }[QUALITY];
function showProgress(f) {
  const pct = Math.round(Math.min(1, Math.max(0, f)) * 100);
  $("loadfill").style.width = pct + "%"; $("loadbar").setAttribute("aria-valuenow", String(pct));
  if (!avatarReady) $("opensetup").textContent = `Loading… ${(MB * pct / 100).toFixed(1)} of ${MB} MB`;
  setupStatus(`Loading the avatar ${pct}%…`);
}
for (const id of ["base-url", "api-key"]) $(id).addEventListener("input", refreshCallBtn);

function addTurn(role, text) {
  const p = document.createElement("p");
  p.className = role; p.textContent = text;
  $("transcript").appendChild(p);
  $("transcript").scrollTop = $("transcript").scrollHeight;
  return p;
}
const addNote = text => addTurn("note", text);

let live = false, thinking = false;
const callState = () => (!live ? "off" : stage?.speaking ? "speaking" : thinking ? "thinking" : "listening");
function updateState() { const s = callState(); document.body.dataset.callState = s; $("state-text").textContent = s[0].toUpperCase() + s.slice(1); }
function setThinking(on) { thinking = on; updateState(); }

try {
  stage = await createStage({
    canvas: $("canvas"), audio: $("voice"), avatar: "sketch", quality: QUALITY, modelUrl: `avatar/${QUALITY}.bin`,
    voiceName: await resolveVoiceFor("male", navigator.language),
    pose: { zoom: 1.15, pitch: -0.3 },
    onProgress: showProgress,
    onCaption: () => {},
    onStart: item => { speakingId = item.id; updateState(); setEars(); $("stop").disabled = false; },
    onEnd: () => { speakingId = null; },
    onIdle: () => { $("stop").disabled = true; setEars(); updateState(); },
  });
  setupStatus(""); avatarReady = true; refreshCallBtn(); $("loadbar").hidden = true;
} catch (error) {
  setupStatus(error?.code === "webgl2" ? "This browser has no WebGL 2, which the avatar needs." : "Could not load the avatar: " + (error?.message || error), "error");
  $("setup").hidden = false;
  throw error;
}
window.phone = { get stage() { return stage; }, get messages() { return messages; } };   // for the console and the tests

// "Hear the voice": one line with the current voice and pitch, before any call (the click unlocks the audio).
$("try-voice").onclick = async () => {
  stage.unlock();
  try { await speak("Hello. I'm Sketch. This is how I sound at this pitch.", null, null, { quiet: true }); }
  catch (error) { voiceStatus(error.message, "error"); }
};

let turnAbort = null, sanoBroken = false;
/** Queues one sentence of a reply. With sanoTTS, the audio is made here first and the stage aligns the mouth to it;
 * if sanoTTS fails, the browser's own voice takes over for the rest of the call, with one note. */
async function speak(text, bubbleId, signal, { quiet = false } = {}) {
  const id = "a" + n++;
  const clean = forTranscript(text);
  if (!quiet) {
    const el = bubbleId ? entries.get(bubbleId) : addTurn("iris", "…");
    el.textContent = (el.textContent === "…" ? "" : el.textContent + " ") + clean;
    entries.set(id, el);
  }
  let audio = null;
  if (useSano() && !sanoBroken) {
    try {
      audio = await speakWithSano(clean, { voice: $("voice-select").value, pitch: pitch() });
      if (signal?.aborted) throw new DOMException("aborted", "AbortError");
    } catch (error) {
      if (signal?.aborted) throw error;
      sanoBroken = true;
      const msg = "sanoTTS: " + (error?.message || error) + " Using the browser's voice instead.";
      if (live) addNote(msg); else voiceStatus(msg, "error");
    }
  }
  stage?.enqueue({ id, text: forAvatar(text), wav: audio?.wav ?? null, timings: audio?.timings ?? null });
  return id;
}

const LOOK_YAW = { left: 0.35, right: -0.35, center: 0 };
function applyActions(text) {
  const found = [];
  const clean = String(text).replace(/\[(look|switch):([a-z]+)\]/gi, (_, kind, value) => { found.push({ kind: kind.toLowerCase(), value: value.toLowerCase() }); return " "; }).replace(/\s+/g, " ").trim();
  for (const a of found) if (a.kind === "look" && a.value in LOOK_YAW) stage?.viewer.setPose({ yaw: LOOK_YAW[a.value] }, { easeS: 0.6 });
  return { text: clean, acted: found.length > 0 };
}

function interrupt() {
  turnAbort?.abort();
  const was = speakingId && stage?.drop();
  if (was) { const el = entries.get(speakingId); if (el && el.textContent && !/[.!?]$/.test(el.textContent.trim())) el.textContent = el.textContent.trim().replace(/[\s,;:—-]+$/, "") + " —"; }
  speakingId = null; setThinking(false); updateState();
}

async function converse(text) {
  if (stage.speaking || thinking) interrupt();
  addTurn("you", text);
  messages.push({ role: "user", content: text });
  setThinking(true);
  const ac = new AbortController(); turnAbort = ac;
  const common = { baseUrl: $("base-url").value, apiKey: $("api-key").value, model: $("model").value, messages: [{ role: "system", content: systemPrompt($("persona").value) }, ...capHistory(messages)], signal: ac.signal };
  let bubbleId = null, acted = false;
  try {
    for await (const sentence of streamReply(common)) {
      if (ac.signal.aborted) return;
      const { text: spoken, acted: didAct } = applyActions(sentence);
      if (didAct) acted = true;
      if (bubbleId === null && (spoken || didAct)) { setThinking(false); $("corsnote").hidden = true; }
      if (spoken) bubbleId = await speak(spoken, bubbleId, ac.signal);
      const tail = messages[messages.length - 1];
      if (tail?.role === "assistant") tail.content += " " + sentence; else messages.push({ role: "assistant", content: sentence });
    }
    if (bubbleId === null && !acted) throw new Error("The text model gave an empty reply.");
  } catch (error) {
    if (ac.signal.aborted) return;
    if (bubbleId !== null || acted) { setThinking(false); addNote(error.message); return; }
    if (error.cors) { setThinking(false); addNote(error.message); $("corsnote").hidden = false; return; }
    try {
      const reply = await askGateway(common);
      if (ac.signal.aborted) return;
      setThinking(false); $("corsnote").hidden = true;
      const { text: spoken } = applyActions(reply);
      if (spoken) await speak(spoken, null, ac.signal);
      messages.push({ role: "assistant", content: reply });
    } catch (error2) {
      if (ac.signal.aborted) return;
      setThinking(false); addNote(error2.message); $("corsnote").hidden = !error2.cors;
    }
  }
}

$("opensetup").onclick = () => { if ($("opensetup").disabled) return; $("intro").hidden = true; $("setup").hidden = false; };

$("callbtn").onclick = () => {
  if ($("callbtn").disabled) return;
  stage.unlock();
  $("setup").hidden = true; $("chrome").hidden = false;
  live = true; sanoBroken = false; updateState();
  for (const id of ["text", "send"]) $(id).disabled = false;
  if (!Recognition) { $("mic").disabled = true; $("mic").title = "This browser has no speech recognition"; } else $("mic").disabled = false;
  setEars();
};
$("endcall").onclick = () => {
  live = false; interrupt();
  for (const id of ["text", "send", "mic", "stop"]) $(id).disabled = true;
  micOn = false; $("mic").setAttribute("aria-pressed", "false"); setEars();
  updateState();
  $("transcript").textContent = ""; entries = new Map(); messages = []; n = 0;
  $("corsnote").hidden = true;
  $("chrome").hidden = true; $("setup").hidden = false;
};
$("type").onsubmit = e => {
  e.preventDefault();
  const text = $("text").value.trim(); if (!text) return;
  $("text").value = "";
  converse(text);
};
$("stop").onclick = () => interrupt();

const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec = null, micOn = false, retryMs = 300;
const earsOpen = () => live && micOn && (!stage?.speaking || $("headphones").checked);
function setEars() {
  if (!Recognition) return;
  if (earsOpen() && !rec) {
    rec = new Recognition(); rec.continuous = true; rec.interimResults = true; rec.lang = navigator.language || "en-US";
    rec.onspeechstart = () => { if (stage?.speaking) interrupt(); };
    rec.onresult = e => { for (let i = e.resultIndex; i < e.results.length; i++) { const r = e.results[i]; if (r.isFinal) converse(r[0].transcript.trim()); } };
    rec.onerror = e => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") { micOn = false; $("mic").setAttribute("aria-pressed", "false"); addNote("The microphone was refused."); }
      else if (e.error !== "no-speech" && e.error !== "aborted") retryMs = 3000;
    };
    rec.onend = () => { rec = null; if (live) setTimeout(setEars, retryMs); };
    try { rec.start(); retryMs = 300; } catch { rec = null; }
  } else if (!earsOpen() && rec) rec.abort();
}
$("mic").onclick = () => { micOn = !micOn; $("mic").setAttribute("aria-pressed", String(micOn)); $("micnote").hidden = false; setEars(); };
$("headphones").onchange = setEars;
$("stage").addEventListener("click", () => { if (live && stage?.speaking) interrupt(); });
addEventListener("keydown", e => { if (e.key === "Escape" && live) interrupt(); });
addEventListener("pagehide", () => { rec?.abort(); stage?.destroy(); });
