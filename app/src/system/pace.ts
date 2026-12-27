/** Keeps the scene from slowing a device down: first it asks for fewer pixels, and if that is not enough it asks to stop. */

/** Drawing on the processor instead of a graphics card: far too slow for this scene, and it would freeze the page. */
export const drawnBySoftware = (renderer: string) => /swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer);

/** Can this browser draw the scene, with a graphics card? Asked on a canvas of its own, before any 3D is fetched: a browser
 *  that can't gets no download and no errors. "force" also accepts drawing on the processor (tests and pictures). */
export function canDraw(force: boolean) {
  const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: !force });
  if (!gl) return false;
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const drawer = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return force || !drawnBySoftware(drawer);
}

/** Slower than 45 frames a second: draw fewer pixels. Slower than 15 at the fewest pixels: give up, the still pictures are better. */
const SLOW = 1000 / 45, HOPELESS = 1000 / 15, ENOUGH = 24;

/** Tell it how long each frame took, in ms; frames after a rest are not counted by the caller. */
export function makePace(sharpest: number, softest: number) {
  let sharp = sharpest, slow = 0;
  return {
    get sharp() { return sharp; },
    frame(ms: number): "fine" | "softer" | "stop" {
      const least = sharp <= softest;
      // one very long frame says as much as many short ones
      slow = Math.max(0, slow + (ms > (least ? HOPELESS : SLOW) ? Math.max(1, Math.min(8, ms / 40)) : -1));
      if (slow < ENOUGH) return "fine";
      slow = 0;
      if (least) return "stop";
      sharp = Math.max(softest, sharp * 0.8);
      return "softer";
    },
  };
}
