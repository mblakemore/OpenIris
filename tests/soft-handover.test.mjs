// The soft hand-over (setTrack / setDriver with { soft: true }): more timings of the clip that is playing must not restart the speech release.
// Three viewers on one audio clock, drawn back to back in one task (the audio clock does not move inside a task): A gets the same track again the
// old way (a speech release from the last shown frame), B gets it soft, C gets nothing. B must follow C; A shows what the release cost.
//
//   node --test tests/soft-handover.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { start, openPage } from "./helpers.mjs";

test("a soft setTrack / setDriver while the sound plays on: no speech release, a 60 ms cross-fade", { timeout: 180000 }, async t => {
  const env = await start(); t.after(() => env.close());
  const page = await openPage(env.browser, env.url + "README.md");
  const r = await page.evaluate(async () => {
    const { OpenAvatarViewer: V } = await import("/viewer/openavatar-viewer.js");
    const clip = await (await fetch("/media/samples/iris.json")).json();
    const ctx = new AudioContext(); const src = ctx.createConstantSource(); src.offset.value = 0; src.start(); src.connect(ctx.destination);
    await ctx.resume(); for (let i = 0; i < 50 && ctx.state !== "running"; i++) await new Promise(f => setTimeout(f, 20));
    const vs = [];
    for (let i = 0; i < 3; i++) {
      const c = document.createElement("canvas"); c.width = 160; c.height = 180; document.body.append(c);
      vs.push(await V.create(c, { modelUrl: "/avatars/iris/tiny.bin", autostart: false }));
    }
    const t0 = ctx.currentTime + 0.1;
    for (const v of vs) { v.attachAudio(src, { startTime: t0, lookahead: 0 }); v.setDriver("timed", { timings: clip.timings }); }
    const Ks = 7, end = clip.timings[clip.timings.length - 1].end, errA = [], errB = [], frames = [];
    let k = 0, lastT = -1;
    while (ctx.currentTime - t0 < Math.min(end, 4)) {
      await new Promise(f => setTimeout(f, 33));
      if (ctx.currentTime === lastT) continue; lastT = ctx.currentTime;
      if (k > 5 && k % 4 === 0) { vs[0].setTrack({ timings: clip.timings }); vs[1].setTrack({ timings: clip.timings }, { soft: true }); }
      const w = vs.map(v => { v.renderOnce(1 / 30); return v.getWeights().slice(0, Ks); });
      let a = 0, b = 0; for (let j = 0; j < Ks; j++) { a = Math.max(a, Math.abs(w[0][j] - w[2][j])); b = Math.max(b, Math.abs(w[1][j] - w[2][j])); }
      errA.push(a); errB.push(b); frames.push(Math.max(...w[2])); k++;
    }
    // a soft driver switch to the same driver keeps it; to another one cross-fades and leaves no stray driver
    vs[1].setDriver("loudness", { soft: true }); vs[1].renderOnce(1 / 30); vs[1].setDriver("timed", { soft: true }); vs[1].renderOnce(1 / 30);
    const hard = vs[0].getPreset().driver, soft = vs[1].getPreset().driver;
    for (const v of vs) v.destroy(); await ctx.close();
    return { n: errA.length, maxA: Math.max(...errA), maxB: Math.max(...errB), spoken: frames.filter(x => x > 0.2).length, softKey: "soft" in soft, hardName: hard.name, softName: soft.name };
  });
  if (process.env.SOFT_REPORT) console.log(JSON.stringify(r));
  assert.deepEqual(page.errors, []);
  assert.ok(r.n >= 40, `${r.n} frames`); assert.ok(r.spoken >= 10, `the mouth moved on ${r.spoken} frames`);
  assert.ok(r.maxB < 0.02, `soft: an identical track moved a speech weight by ${r.maxB}`);
  assert.ok(r.maxA > 0.1, `the old way should show the release (${r.maxA}), else this test measures nothing`);
  assert.equal(r.softKey, false, "soft is an option of the call, not a preset setting");
  assert.equal(r.softName, "timed");
});
