// The behaviour module's per-face limits (config.noControls, config.speakingCaps), in Node on a fake clock.
//
//   node --test tests/behaviour-limits.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { createEngine } from "../viewer/openavatar-behaviour.js";

const CONTROLS = ["ah", "wide", "oo", "ee", "mid", "smile", "press", "gazeX", "gazeY", "blink", "xBrowUp", "xFrown", "xEyeSmile", "xSmileOpen", "xEyesWide", "xSad", "xSmileAh"];
const ranges = Object.fromEntries(CONTROLS.map(n => [n, [0, 1]]));
const run = (engine, s, f = () => ({})) => { const out = []; for (let i = 0; i < Math.round(s * 30); i++) out.push(engine.step({ dt: 1 / 30, ...f(i / 30) })); return out; };
const peak = (frames, n) => Math.max(0, ...frames.map(o => o.controls[n] || 0));

test("noControls: the open smile is never used; laugh, grin and laughing along become closed smiles", () => {
  for (const name of ["laugh", "grin"]) {
    const plain = createEngine({ controls: CONTROLS, ranges, seed: 3 }), limited = createEngine({ controls: CONTROLS, ranges, seed: 3, config: { noControls: ["xSmileOpen"] } });
    plain.cue(name); limited.cue(name);
    const a = run(plain, 3), b = run(limited, 3);
    assert.ok(peak(a, "xSmileOpen") > 0.4, `${name}: the full model opens the smile`);
    assert.equal(peak(b, "xSmileOpen"), 0, `${name}: no open smile`);
    assert.ok(peak(b, "smile") > 0.6, `${name}: a closed smile instead (${peak(b, "smile")})`);
  }
  // laughing along: three short voice onsets within 1.5 s while she listens
  const e = createEngine({ controls: CONTROLS, ranges, config: { noControls: ["xSmileOpen"] } });
  const fr = run(e, 3, t => { if (Math.abs(t - 0.3) < 1e-6 || Math.abs(t - 0.6) < 1e-6 || Math.abs(t - 0.9) < 1e-6) e.user({ type: "speechstart" }); return {}; });
  assert.equal(peak(fr, "xSmileOpen"), 0); assert.ok(peak(fr, "smile") > 0.3);
  // without the option nothing changes: same frames as before for a model with the control
  const x = createEngine({ controls: CONTROLS, ranges, seed: 5 }), y = createEngine({ controls: CONTROLS, ranges, seed: 5, config: { noControls: [] } });
  x.cue("laugh"); y.cue("laugh"); assert.deepEqual(run(x, 2), run(y, 2));
});

test("speakingCaps: smile and eye smile held under their caps while she speaks, eased in and out, untouched when quiet", () => {
  const caps = { smile: 0.25, xEyeSmile: 0.15 };
  const make = () => createEngine({ controls: CONTROLS, ranges, seed: 7, config: { speakingCaps: caps } });
  // quiet: the smile cue as before
  const q = make(), q0 = createEngine({ controls: CONTROLS, ranges, seed: 7 }); q.cue("smile"); q0.cue("smile");
  assert.deepEqual(run(q, 2.5), run(q0, 2.5), "no speech: the caps change nothing");
  // speaking from 0.5 s to 3.5 s with a smile cue at 1 s
  const e = make(), dw = { ah: 0.4, wide: 0.3 };
  const fr = run(e, 5.5, t => { if (Math.abs(t - 1) < 1e-6) e.cue("smile", { dur: 2.2 }); const sp = t >= 0.5 && t < 3.5; return { speaking: sp, driverWeights: sp ? dw : {} }; });
  const during = fr.slice(Math.round(1.2 * 30), Math.round(3.4 * 30));
  assert.ok(peak(during, "smile") <= 0.25 + 1e-9, `smile while speaking ${peak(during, "smile")}`);
  assert.ok(peak(during, "xEyeSmile") <= 0.15 + 1e-9, `eye smile while speaking ${peak(during, "xEyeSmile")}`);
  // no step bigger than an ordinary fade anywhere (the gate eases)
  for (const n of ["smile", "xEyeSmile"]) for (let i = 1; i < fr.length; i++) assert.ok(Math.abs((fr[i].controls[n] || 0) - (fr[i - 1].controls[n] || 0)) < 0.08, `${n} stepped at frame ${i}`);
});
