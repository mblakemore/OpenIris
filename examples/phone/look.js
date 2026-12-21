// The avatar looks where you point: press (or tap, or click) on the picture and the eyes and head turn to that spot;
// drag and they follow it. Let go and the look holds a moment, then comes back to you. Shared by the phone pages.
//
// It is a motion layer added after the behaviour module's, so its gaze wins while a look is on and the avatar's own
// head motion carries on underneath. The page creates its stage with `pointer: false`, so the viewer's own drag (which
// turns the view) does not run as well.
//
//   const look = lookWherePointed($("stage"), { canvas: () => $("canvas") });
//   look.attach(stage);          // each time a stage is created (the phone page makes a new one per avatar)

const LOOK = { holdS: 1.8, followS: 0.18, returnS: 0.45, eyeX: 32, eyeY: 22, headShare: 0.75, pitchShare: 0.35 };
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/**
 * @param {HTMLElement} surface  the picture and what lies over it (the splash, the state pill): presses anywhere on it
 *   count, except on its controls
 * @param {{ canvas: () => HTMLCanvasElement }} o  the current canvas (the phone page replaces it per avatar)
 */
export function lookWherePointed(surface, { canvas }) {
  const look = { want: null, x: 0, y: 0, pressed: false, releasedAt: 0, on: false };
  let current = null;                                          // the stage the layer is on now
  /** A point on the page, in degrees from the avatar's eyes: x+ to the picture's right, y+ up. The eyes sit about 40% down it. */
  function degreesAt(clientX, clientY) {
    const r = canvas().getBoundingClientRect();
    const x = (clientX - (r.left + r.width / 2)) / r.width, y = (clientY - (r.top + r.height * 0.4)) / r.height;
    return { x: clamp(x * 90, -LOOK.eyeX, LOOK.eyeX), y: clamp(-y * 80, -LOOK.eyeY, LOOK.eyeY) };
  }
  const lookAt = e => { look.want = degreesAt(e.clientX, e.clientY); look.on = true; current?.behaviour.pauseDirector(LOOK.holdS + 1); };
  const onControl = e => !!e.target.closest("button, a, input, select, textarea, label, summary");
  surface.style.touchAction = "none";
  surface.addEventListener("pointerdown", e => {
    if (onControl(e)) return;
    surface.setPointerCapture(e.pointerId); look.pressed = true; lookAt(e);
  });
  surface.addEventListener("pointermove", e => { if (look.pressed) lookAt(e); });
  const release = () => { if (look.pressed) { look.pressed = false; look.releasedAt = performance.now(); } };
  surface.addEventListener("pointerup", release); surface.addEventListener("pointercancel", release);

  return {
    /** Puts the look on this stage's viewer (and takes it off when the stage goes: destroy() drops its layers). */
    attach(stage) {
      current = stage;
      stage.viewer.addLayer(ctx => {
        const dt = clamp(+ctx.dt || 0, 0, 0.1);
        if (look.want && !look.pressed && performance.now() - look.releasedAt > LOOK.holdS * 1000) look.want = null;
        const to = look.want || { x: 0, y: 0 }, k = 1 - Math.exp(-dt / (look.want ? LOOK.followS : LOOK.returnS));
        look.x += (to.x - look.x) * k; look.y += (to.y - look.y) * k;
        if (!look.want && Math.abs(look.x) + Math.abs(look.y) < 0.3) { look.x = look.y = 0; look.on = false; }
        if (!look.on) return null;                             // nothing to add: the behaviour module's gaze and head as they were
        stage.behaviour.pauseDirector(1);
        return { gaze: { x: look.x, y: look.y }, yawDeg: -look.x * LOOK.headShare, pitchDeg: look.y * LOOK.pitchShare };
      });
    },
  };
}
