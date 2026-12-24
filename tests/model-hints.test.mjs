// A model's own hints (iris PLAN-editor W5): viewer.modelHints() reads rig.yaw_limit / pitch_limit / pitch_up_limit / behaviour from the header, and
// createBehaviour merges rig.behaviour (noControls, speakingCaps) under the page's config. In Node on a fake clock, plus one real viewer in Chromium.
//
//   node --test tests/model-hints.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { readModelHints } from "../viewer/openavatar-viewer.js";
import { createBehaviour, createEngine, configWithHints } from "../viewer/openavatar-behaviour.js";
import { start } from "./helpers.mjs";

const CONTROLS = ["ah", "wide", "oo", "ee", "mid", "smile", "press", "gazeX", "gazeY", "blink", "xBrowUp", "xFrown", "xEyeSmile", "xSmileOpen", "xEyesWide", "xSad", "xSmileAh"];
const header = file => { const b = fs.readFileSync(new URL(file, import.meta.url)); return JSON.parse(b.subarray(4, 4 + b.readUInt32LE(0)).toString()); };
const HINTS = { noControls: ["xSmileOpen"], speakingCaps: { smile: 0.25, xEyeSmile: 0.15 } };

// a viewer as far as createBehaviour needs it with enabled: false (no layer, no frame hook): its controls, limits and, when given, modelHints()
const fakeViewer = (behaviour, withMethod = true) => {
  const v = { controlNames: () => CONTROLS.slice(), controls: CONTROLS.map(name => ({ name, min: 0, max: 1 })), limits: { yaw: [-35 * Math.PI / 180, 35 * Math.PI / 180] },
              basePose: { yaw: 0, pitch: 0, zoom: 1 }, info: { n: 300000 } };
  if (withMethod) v.modelHints = () => readModelHints({ rig: { controls: CONTROLS, yaw_limit: 35, pitch_limit: 3, ...(behaviour ? { behaviour } : {}) } });
  return v;
};
const run = (e, s, f = () => ({})) => { const out = []; for (let i = 0; i < Math.round(s * 30); i++) out.push(e.step({ dt: 1 / 30, ...f(i / 30) })); return out; };
const peak = (frames, n) => Math.max(0, ...frames.map(o => o.controls[n] || 0));
// a laugh at 0.2 s and a smile while she speaks from 1 s to 3.5 s: exercises both hints
const script = e => run(e, 4.5, t => { if (Math.abs(t - 0.2) < 1e-6) e.cue("laugh"); if (Math.abs(t - 1.2) < 1e-6) e.cue("smile", { dur: 2 }); const sp = t >= 1 && t < 3.5; return { speaking: sp, driverWeights: sp ? { ah: 0.4, wide: 0.3 } : {} }; });

test("readModelHints: the shipped avatars declare limits, and only Ash, Basalt, Thrag and Velisse behaviour; values are checked; a fresh copy each call", () => {
  for (const a of ["iris", "sofia", "marcus", "nami", "nova", "soli", "ash", "basalt", "thrag", "velisse"]) {
    const h = header(`../avatars/${a}/tiny.bin`), m = readModelHints(h);
    assert.equal(m.yawLimitDeg, h.rig.yaw_limit, a); assert.equal(m.pitchLimitDeg, h.rig.pitch_limit, a);
    assert.equal(m.pitchUpLimitDeg, h.rig.pitch_up_limit ?? h.rig.pitch_limit, a);
    if (a === "basalt") { assert.equal(m.yawLimitDeg, 12); assert.deepEqual(m.behaviour, { noControls: ["xBrowUp", "xFrown", "xEyesWide", "xSmileOpen", "xSmileAh"], speakingCaps: { xEyeSmile: 0.15 } }); }
    else if (a === "ash") { assert.equal(m.yawLimitDeg, 9); assert.deepEqual(m.behaviour, { noControls: ["xSmileOpen"], speakingCaps: { smile: 0.25, xEyeSmile: 0.15 } }); }
    else if (a === "thrag" || a === "velisse") { assert.equal(m.yawLimitDeg, a === "thrag" ? 23.5 : 13.5); assert.deepEqual(m.behaviour, { noControls: ["xSmileAh", "xSad"], speakingCaps: { smile: 0.25, xEyeSmile: 0.15 } }); }
    else assert.equal(m.behaviour, null, a);
  }
  assert.deepEqual(readModelHints({}), { yawLimitDeg: null, pitchLimitDeg: null, pitchUpLimitDeg: null, behaviour: null });
  assert.deepEqual(readModelHints(null), { yawLimitDeg: null, pitchLimitDeg: null, pitchUpLimitDeg: null, behaviour: null });
  assert.deepEqual(readModelHints({ rig: { yaw_limit: 8, pitch_limit: 2 } }), { yawLimitDeg: 8, pitchLimitDeg: 2, pitchUpLimitDeg: 2, behaviour: null }, "chin up follows chin down");
  assert.deepEqual(readModelHints({ rig: { yaw_limit: 0, pitch_limit: -1, pitch_up_limit: "4", behaviour: [1] } }), { yawLimitDeg: null, pitchLimitDeg: null, pitchUpLimitDeg: null, behaviour: null }, "malformed values read as none");
  assert.deepEqual(readModelHints({ rig: { behaviour: { noControls: ["xSmileOpen", 3, ""], speakingCaps: { smile: 0.25, a: 2, b: -0.1, c: "0.1" }, mood: 1 } } }).behaviour,
                   { noControls: ["xSmileOpen"], speakingCaps: { smile: 0.25 } }, "only names and caps in 0..1 are kept; unknown keys dropped");
  assert.equal(readModelHints({ rig: { behaviour: { mood: 1 } } }).behaviour, null);
  const hdr = { rig: { behaviour: structuredClone(HINTS) } }, m = readModelHints(hdr);
  m.behaviour.noControls.push("smile"); m.behaviour.speakingCaps.smile = 1;
  assert.deepEqual(readModelHints(hdr).behaviour, HINTS, "changing what it returned changes nothing in the model");
});

test("configWithHints: none = the page's own object; hints go under the page; the page wins", () => {
  const page = { lively: { enabled: true } };
  assert.equal(configWithHints(page, null), page); assert.equal(configWithHints(undefined, { behaviour: null }), undefined);
  assert.equal(configWithHints(page, { behaviour: {} }), page, "an empty behaviour is no hint");
  assert.deepEqual(configWithHints(page, { behaviour: HINTS }), { lively: { enabled: true }, ...HINTS });
  assert.deepEqual(page, { lively: { enabled: true } }, "the page's config is not changed");
  assert.deepEqual(configWithHints({ noControls: [] }, { behaviour: HINTS }), { noControls: [], speakingCaps: HINTS.speakingCaps }, "a page list (even empty) replaces the model's");
  assert.deepEqual(configWithHints({ speakingCaps: { smile: 0.5, xSad: 0.1 } }, { behaviour: HINTS }).speakingCaps, { smile: 0.5, xEyeSmile: 0.15, xSad: 0.1 }, "page caps merge over the model's, control by control");
  assert.equal(configWithHints({ speakingCaps: null }, { behaviour: HINTS }).speakingCaps, null, "page null turns the model's caps off");
});

test("createBehaviour: a model with hints applies them (same frames as the page asking for them), and it says what it got", () => {
  const hinted = createBehaviour(fakeViewer(HINTS), { seed: 3, enabled: false });
  assert.deepEqual(hinted.modelHints.behaviour, HINTS); assert.deepEqual(hinted.config, HINTS);
  const asked = createBehaviour(fakeViewer(null), { seed: 3, enabled: false, config: structuredClone(HINTS) });
  const a = script(hinted), b = script(asked);
  assert.deepEqual(a, b);
  assert.equal(peak(a, "xSmileOpen"), 0, "no open smile"); assert.ok(peak(a.slice(0, 30), "smile") > 0.6, "the laugh is a closed smile");
  const during = a.slice(Math.round(1.5 * 30), Math.round(3.4 * 30));
  assert.ok(peak(during, "smile") <= 0.25 + 1e-9 && peak(during, "xEyeSmile") <= 0.15 + 1e-9, `capped while speaking (${peak(during, "smile")})`);
});

test("createBehaviour: a model without hints behaves bit for bit as before", () => {
  const page = { lively: { enabled: true } };
  for (const v of [fakeViewer(null), fakeViewer(null, false), fakeViewer({})]) {
    const now = createBehaviour(v, { seed: 5, enabled: false, config: page });
    assert.equal(now.config, page, "the page's own config object reaches the engine");
    // before W5 the adapter built its engine from exactly these options (tier from info.n, canShake / canWink / limits from the viewer)
    const before = createEngine({ seed: 5, enabled: false, config: page, tier: null, controls: CONTROLS, ranges: Object.fromEntries(CONTROLS.map(n => [n, [0, 1]])),
                                  canShake: () => true, canWink: () => true, limits: () => v.limits });
    assert.deepEqual(script(now), script(before));
  }
  const none = createBehaviour(fakeViewer(null), { seed: 5, enabled: false });
  assert.equal(none.config, undefined); assert.equal(none.modelHints.behaviour, null);
});

test("createBehaviour: the page overrides the model's hints, and modelHints: false ignores them", () => {
  const open = createBehaviour(fakeViewer(HINTS), { seed: 3, enabled: false, config: { noControls: [], speakingCaps: null } });
  const plain = createBehaviour(fakeViewer(null), { seed: 3, enabled: false, config: { noControls: [], speakingCaps: null } });
  const a = script(open); assert.deepEqual(a, script(plain)); assert.ok(peak(a, "xSmileOpen") > 0.4, "the page let the open smile back");
  const off = createBehaviour(fakeViewer(HINTS), { seed: 3, enabled: false, modelHints: false });
  assert.equal(off.modelHints, null); assert.deepEqual(script(off), script(createBehaviour(fakeViewer(null), { seed: 3, enabled: false })));
  const caps = createBehaviour(fakeViewer(HINTS), { seed: 3, enabled: false, config: { speakingCaps: { smile: 0.6 } } });
  assert.deepEqual(caps.config, { noControls: ["xSmileOpen"], speakingCaps: { smile: 0.6, xEyeSmile: 0.15 } });
});

test("a real viewer: modelHints() reads the header, and the model's yaw_limit bounds viewer.limits (Iris tiny, header edited in memory)", { timeout: 240_000 }, async () => {
  const S = await start();
  try {
    const page = await S.browser.newPage(); page.errors = [];   // a blank page on the test server, so the modules load from the same origin
    page.on("pageerror", e => page.errors.push(String(e.message || e))); page.on("console", m => { if (m.type() === "error") page.errors.push(m.text()); });
    await page.route(S.url + "model-hints-blank.html", r => r.fulfill({ contentType: "text/html", body: "<!doctype html><body></body>" }));
    await page.goto(S.url + "model-hints-blank.html");
    const r = await page.evaluate(async base => {
      const { OpenAvatarViewer } = await import(base + "viewer/openavatar-viewer.js"), { createBehaviour } = await import(base + "viewer/openavatar-behaviour.js");
      const buf = new Uint8Array(await (await fetch(base + "avatars/iris/tiny.bin")).arrayBuffer()), hl = new DataView(buf.buffer).getUint32(0, true);
      const make = async bytes => { const c = document.createElement("canvas"); c.width = 160; c.height = 200; document.body.appendChild(c); return OpenAvatarViewer.create(c, { model: bytes }); };
      const plain = await make(buf.slice());
      const hdr = JSON.parse(new TextDecoder().decode(buf.subarray(4, 4 + hl)));
      hdr.rig.yaw_limit = 8; hdr.rig.pitch_limit = 2; hdr.rig.behaviour = { noControls: ["xSmileOpen"], speakingCaps: { smile: 0.25 } };
      const js = new TextEncoder().encode(JSON.stringify(hdr)), out = new Uint8Array(4 + js.length + buf.length - 4 - hl);
      new DataView(out.buffer).setUint32(0, js.length, true); out.set(js, 4); out.set(buf.subarray(4 + hl), 4 + js.length);
      const hinted = await make(out), b = createBehaviour(hinted, { enabled: false }), b0 = createBehaviour(plain, { enabled: false });
      return { plain: plain.modelHints(), hinted: hinted.modelHints(), yaw: hinted.limits.yaw[1] * 180 / Math.PI, yaw0: plain.limits.yaw[1] * 180 / Math.PI, cfg: b.config, cfg0: b0.config ?? null };
    }, S.url);
    assert.deepEqual(r.plain, { yawLimitDeg: 40, pitchLimitDeg: 3, pitchUpLimitDeg: 3, behaviour: null });
    assert.deepEqual(r.hinted, { yawLimitDeg: 8, pitchLimitDeg: 2, pitchUpLimitDeg: 3, behaviour: { noControls: ["xSmileOpen"], speakingCaps: { smile: 0.25 } } });
    assert.ok(Math.abs(r.yaw - 8) < 1e-9 && Math.abs(r.yaw0 - 40) < 1e-9, `limits ${r.yaw} / ${r.yaw0}`);
    assert.deepEqual(r.cfg, { noControls: ["xSmileOpen"], speakingCaps: { smile: 0.25 } }); assert.equal(r.cfg0, null);
    assert.deepEqual(page.errors, []);
  } finally { await S.close(); }
});
