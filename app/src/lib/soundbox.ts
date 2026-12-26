import type { Sound } from "./sound";

/** The five sounds, made in the browser: no files, no package. Each note is
 *  [start Hz, end Hz, start time s, length s, volume]. */
const NOTES: Record<Sound, [number, number, number, number, number][]> = {
  tap: [[1150, 820, 0, .045, .10], [2300, 1900, 0, .018, .03]],
  open: [[520, 780, 0, .13, .07], [1040, 1560, .02, .16, .025]],
  close: [[760, 500, 0, .11, .06], [1500, 1000, 0, .09, .018]],
  theme: [[392, 392, 0, .20, .055], [587, 587, .07, .28, .055]],
  done: [[659, 659, 0, .16, .055], [988, 988, .09, .34, .055], [1976, 1976, .09, .2, .012]],
};

let ctx: AudioContext | null = null;

export async function play(name: Sound) {
  ctx ??= new AudioContext();
  if (ctx.state !== "running") await ctx.resume();
  const t0 = ctx.currentTime + .005, soft = ctx.createBiquadFilter();
  soft.type = "lowpass"; soft.frequency.value = 3600; soft.connect(ctx.destination);
  for (const [from, to, at, long, volume] of NOTES[name]) {
    const o = ctx.createOscillator(), g = ctx.createGain(), t = t0 + at;
    o.type = "sine"; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + long);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(volume, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + long);
    o.connect(g).connect(soft); o.start(t); o.stop(t + long + .02);
  }
}
