import { useId, type ReactNode } from "react";
import "./oz-old.css";
import type { GuideState } from "./machine";

/**
 * The old drawing. No page uses it since OS (Os.tsx); it stays until Gaurav says it can go.
 *
 * Oz, the Gaurav.OS guide (version B "Crisp", chosen 25 Dec 2026).
 * An original character: a round green body, big eyes with a green iris, rosy
 * cheeks and a sprout with a glowing bulb, in a small obsidian zip hoodie with a
 * neon G, sleeves pushed up, short legs and sneakers.
 *
 * Pure SVG + CSS (guide.css). The pose is chosen from the guide's state (one
 * expression per state, so every animation comes from a real state); CSS adds
 * the motion. Three CSS variables are written from outside without a re-render:
 * --ex / --ey (where the eyes look) and --mouth (how open the mouth is while
 * talking). No images, no canvas, no animation loop of its own, no sound.
 */

export type Expr = "idle" | "happy" | "presenting" | "thinking" | "curious" | "listening" | "talking" | "proud" | "confused" | "sorry" | "sleepy";
/** What the last answer offers: a live product (he holds a small screen), a page he opened (a flag) or links (he points at them). */
export type OzContext = "product" | "page" | "link" | null;

/** One expression per state. */
export const EXPR_FOR: Record<GuideState, Expr> = {
  sleeping: "sleepy", greeting: "happy", idle: "idle", listening: "listening", thinking: "thinking", speaking: "talking",
  happy: "happy", confused: "confused", error: "sorry", curious: "curious", proud: "proud", sorry: "sorry", leaving: "happy",
};

type P = [number, number];
type HandKind = "open" | "point" | "fist";
type Arm = { e: P; w: P; hand: HandKind; rot: number };
type EyeKind = "open" | "happy" | "content" | "half";
type MouthKind = "smile" | "grin" | "talk" | "o" | "side" | "wobble" | "frown" | "yawn" | "proud";
type Prop = "notebook" | "magnifier" | "headphones" | "screen" | "flag" | null;
type Extra = "sparkles" | "dots" | "q" | "sweat" | "zzz" | "waves";
type Pose = {
  eyes: [EyeKind, EyeKind]; look: P; eyeScale?: [number, number]; lid?: [number, number];
  brows: [P, P]; // [dy, angle]; a positive angle lowers the inner end
  mouth: MouthKind; armL: Arm; armR: Arm; prop: Prop; extras: Extra[]; tilt?: number; droop?: number; dim?: boolean;
};

const C = {
  ink: "#080B09", white: "#FFFFFF", paper: "#F4F7F4", gray: "#A3ABA5", teal: "#35D6D0", neon: "#B7FF35",
  cheek: "#FF8FA3", tongue: "#FF6F8B", gold: "#F2C14E", sweat: "#7FD3FF",
  skin: "#A8F24A", shade: "#4CC46A", limb: "#95E446", line: "#0D4A2C", iris: "#1C5B47",
  hood: "#18211C", hoodShade: "#0F1512", hoodRim: "#3A4A41", hoodBand: "#232E28", metal: "#C9D1CC", dark: "#1F2A24",
};
const O = 1.7; // outline width around limbs and hands

/* Geometry (viewBox 0 0 200 240). */
const G = {
  top: 54,
  body: "M100 54 C 137 54, 161 81, 161 116 C 161 151, 135 176, 100 176 C 65 176, 39 151, 39 116 C 39 81, 63 54, 100 54 Z",
  eyeY: 101, eyeX: [77, 123] as P, eyeR: [17, 19.5] as P, browY: 75, cheekY: 126, cheekX: [58, 142] as P, mouthY: 128,
  collarY: 150, legY: [166, 202] as P, footY: 208, shadowY: 220, shoulderL: [46, 153] as P, shoulderR: [154, 153] as P,
};

const REST_L: Arm = { e: [36, 170], w: [41, 188], hand: "open", rot: 192 };
const REST_R: Arm = { e: [164, 170], w: [159, 188], hand: "open", rot: 168 };

const POSES: Record<Exclude<Expr, "presenting">, Pose> = {
  idle: {
    eyes: ["open", "open"], look: [0, 1], brows: [[-3, -2], [-3, -2]], mouth: "smile",
    armL: REST_L, armR: REST_R, prop: null, extras: [],
  },
  happy: {
    eyes: ["happy", "happy"], look: [0, 0], brows: [[-5, -4], [-5, -4]], mouth: "grin",
    armL: { e: [27, 140], w: [23, 115], hand: "open", rot: -18 }, armR: { e: [173, 140], w: [177, 115], hand: "open", rot: 18 },
    prop: null, extras: ["sparkles"],
  },
  thinking: {
    eyes: ["open", "open"], look: [3, -4.5], brows: [[-7, -9], [-1, 7]], mouth: "side",
    armL: { e: [30, 168], w: [25, 151], hand: "fist", rot: -8 }, armR: { e: [150, 180], w: [114, 152], hand: "fist", rot: -22 },
    prop: "notebook", extras: ["dots"],
  },
  curious: {
    eyes: ["open", "open"], eyeScale: [1, 1.22], look: [2.5, 0], brows: [[-6, -6], [-9, -10]], mouth: "o",
    armL: { e: [28, 170], w: [50, 180], hand: "fist", rot: 120 }, armR: { e: [178, 152], w: [152, 134], hand: "fist", rot: -40 },
    prop: "magnifier", extras: [], tilt: 3,
  },
  listening: {
    eyes: ["open", "open"], eyeScale: [1.06, 1.06], look: [-2.5, 0], brows: [[-4, -4], [-4, -4]], mouth: "smile",
    armL: { e: [35, 168], w: [40, 184], hand: "open", rot: 196 }, armR: { e: [180, 136], w: [168, 112], hand: "open", rot: 8 },
    prop: "headphones", extras: ["waves"],
  },
  talking: {
    eyes: ["open", "open"], look: [3.2, 0], brows: [[-4, -3], [-6, -6]], mouth: "talk",
    armL: { e: [28, 166], w: [24, 146], hand: "open", rot: -48 }, armR: { e: [176, 152], w: [180, 140], hand: "point", rot: 78 },
    prop: null, extras: [],
  },
  proud: {
    eyes: ["content", "content"], look: [0, 0], brows: [[-2, 5], [-2, 5]], mouth: "proud",
    armL: { e: [36, 164], w: [30, 152], hand: "fist", rot: 0 }, armR: { e: [174, 172], w: [150, 182], hand: "fist", rot: -118 },
    prop: "flag", extras: [],
  },
  confused: {
    eyes: ["open", "half"], lid: [0, 0.38], look: [-1.5, -2], brows: [[-9, -12], [1, 10]], mouth: "wobble",
    armL: { e: [27, 168], w: [19, 152], hand: "open", rot: -72 }, armR: { e: [182, 118], w: [152, 74], hand: "open", rot: -38 },
    prop: null, extras: ["q"], tilt: -7,
  },
  sorry: {
    eyes: ["open", "open"], look: [0, 4.5], brows: [[-2, -17], [-2, -17]], mouth: "frown",
    armL: { e: [56, 184], w: [92, 180], hand: "fist", rot: 95 }, armR: { e: [144, 184], w: [108, 180], hand: "fist", rot: -95 },
    prop: null, extras: ["sweat"],
  },
  sleepy: {
    eyes: ["half", "half"], lid: [0.62, 0.62], look: [0, 2], brows: [[3, -6], [3, -6]], mouth: "yawn",
    armL: { e: [40, 172], w: [42, 189], hand: "open", rot: 190 }, armR: { e: [160, 172], w: [158, 189], hand: "open", rot: 170 },
    prop: null, extras: ["zzz"], tilt: 3, droop: 30, dim: true,
  },
};

/** The expression for a state: a happy answer that offers something to open becomes "presenting" (he points at it). */
export function exprFor(state: GuideState, context: OzContext = null): Expr {
  const e = EXPR_FOR[state];
  return e === "happy" && state === "happy" && context ? "presenting" : e;
}

/** The pose for an expression, with the prop the context asks for. */
export function poseFor(expr: Expr, context: OzContext = null): Pose {
  if (expr === "presenting") {
    const base = poseFor("talking", context === "product" ? "product" : null);
    return { ...base, mouth: "grin", brows: [[-5, -4], [-5, -4]], extras: ["sparkles"] };
  }
  const p = POSES[expr];
  if (expr === "talking" && context === "product") return { ...p, prop: "screen", armL: { e: [30, 170], w: [27, 154], hand: "fist", rot: 12 } };
  if (expr === "talking" && context === "page") return { ...POSES.proud, mouth: "talk", eyes: ["open", "open"], look: [-2, -1] };
  return p;
}

/* ------------------------------------------------------------- helpers */
const qp = (s: P, c: P, w: P, t: number): P => [
  (1 - t) ** 2 * s[0] + 2 * (1 - t) * t * c[0] + t * t * w[0],
  (1 - t) ** 2 * s[1] + 2 * (1 - t) * t * c[1] + t * t * w[1],
];
/** A thick stroke with an outline: the outline pass is drawn first, wider. */
function Stroke({ d, w, fill, line, o }: { d: string; w: number; fill: string; line: string; o: number }) {
  return (
    <>
      <path d={d} fill="none" stroke={line} strokeWidth={w + o * 2} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={fill} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
}

/** A hand at the wrist: fingers point up before rotation, thumb on the -x side. */
function Hand({ at, rot, kind, flip }: { at: P; rot: number; kind: HandKind; flip: boolean }) {
  const digits: [P, P, number][] =
    kind === "open" ? [[[-3.6, -11], [-5.2, -19.6], 4.3], [[0, -12.5], [0, -21.8], 4.3], [[3.6, -11], [5.2, -19.6], 4.3], [[-6, -5], [-11.6, -9.4], 4.3]]
    : kind === "point" ? [[[1, -11], [1.6, -22.5], 4.4], [[-5.8, -6], [-8.6, -11.4], 4.1]]
    : [];
  const palm = kind === "fist" ? { rx: 7.8, ry: 7.4 } : { rx: 7.2, ry: 6.8 };
  return (
    <g transform={`translate(${at[0]} ${at[1]}) rotate(${rot}) scale(${flip ? -1 : 1} 1)`}>
      <ellipse cx="0" cy="-7.5" rx={palm.rx} ry={palm.ry} fill={C.line} stroke={C.line} strokeWidth={O * 2} />
      {digits.map(([a, b, w], i) => <path key={i} d={`M${a[0]} ${a[1]} L${b[0]} ${b[1]}`} stroke={C.line} strokeWidth={w + O * 2} strokeLinecap="round" />)}
      <ellipse cx="0" cy="-7.5" rx={palm.rx} ry={palm.ry} fill={C.limb} />
      {digits.map(([a, b, w], i) => <path key={i} d={`M${a[0]} ${a[1]} L${b[0]} ${b[1]}`} stroke={C.limb} strokeWidth={w} strokeLinecap="round" />)}
      {kind === "fist" && (
        <g stroke={C.line} strokeWidth="1.1" strokeLinecap="round" fill="none">
          <path d="M-3.4 -14 L-3 -10.2" /><path d="M0 -14.8 L0 -10.6" /><path d="M3.4 -14 L3 -10.2" />
          <path d="M-6.6 -6.2 Q -3.4 -9.2 0.6 -8.4" />
        </g>
      )}
      <ellipse cx="-2.2" cy="-10" rx="2.4" ry="1.5" fill="#fff" opacity=".28" />
    </g>
  );
}

/** Sleeves pushed up: hoodie on the upper arm, a rolled cuff, a green forearm and the hand. */
function ArmShape({ s, arm, side }: { s: P; arm: Arm; side: "l" | "r" }) {
  const { e, w } = arm;
  const m = qp(s, e, w, 0.5);
  const c1: P = [(s[0] + e[0]) / 2, (s[1] + e[1]) / 2];
  return (
    <g className={`oz-arm oz-arm-${side}`} style={{ transformOrigin: `${s[0]}px ${s[1]}px` }}>
      <Stroke d={`M${s[0]} ${s[1]} Q ${e[0]} ${e[1]} ${w[0]} ${w[1]}`} w={10.5} fill={C.limb} line={C.line} o={O} />
      <Stroke d={`M${s[0]} ${s[1]} Q ${c1[0]} ${c1[1]} ${m[0]} ${m[1]}`} w={13} fill={C.hood} line={C.hoodRim} o={1.6} />
      <circle cx={m[0]} cy={m[1]} r="7.6" fill={C.hoodBand} stroke={C.hoodRim} strokeWidth="1.6" />
      <Hand at={w} rot={arm.rot} kind={arm.hand} flip={side === "l"} />
    </g>
  );
}

/** The neon G, a path so it renders the same without the font. */
function Logo({ x, y, s, w }: { x: number; y: number; s: number; w: number }) {
  const r = s / 2, a0 = (-40 * Math.PI) / 180, a1 = (10 * Math.PI) / 180;
  const p0: P = [x + r * Math.cos(a0), y + r * Math.sin(a0)], p1: P = [x + r * Math.cos(a1), y + r * Math.sin(a1)];
  return <path d={`M${p0[0]} ${p0[1]} A ${r} ${r} 0 1 0 ${p1[0]} ${p1[1]} L ${x + s * 0.06} ${p1[1]}`} fill="none" stroke={C.neon} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
}

function Eye({ cx, cy, kind, look, scale, lid, clip }: { cx: number; cy: number; kind: EyeKind; look: P; scale: number; lid: number; clip: string }) {
  const [rx, ry] = G.eyeR;
  if (kind === "happy" || kind === "content") {
    const h = kind === "happy" ? 10 : 6.5;
    return <path className="oz-eye-arc" d={`M${cx - 11} ${cy + 3} Q ${cx} ${cy + 3 - h * 1.25} ${cx + 11} ${cy + 3}`} fill="none" stroke={C.ink} strokeWidth="4.6" strokeLinecap="round" />;
  }
  const ly = cy - ry + ry * 2 * lid;
  return (
    <g className="oz-eye" transform={scale !== 1 ? `translate(${cx} ${cy}) scale(${scale}) translate(${-cx} ${-cy})` : undefined}>
      <defs><clipPath id={clip}><ellipse cx={cx} cy={cy} rx={rx} ry={ry} /></clipPath></defs>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={C.white} stroke={C.line} strokeWidth="2.4" />
      <g clipPath={`url(#${clip})`}>
        <g className="oz-pupil">
          <g transform={`translate(${look[0]} ${look[1]})`}>
            <circle cx={cx} cy={cy + 2} r="10.5" fill={C.iris} />
            <circle cx={cx} cy={cy + 2} r="6" fill="#050807" />
            <circle cx={cx - 3.8} cy={cy - 2.4} r="3.6" fill={C.white} />
            <circle cx={cx + 3.8} cy={cy + 5.6} r="1.7" fill={C.white} />
          </g>
        </g>
        {lid > 0 ? (
          <>
            <path d={`M${cx - rx - 2} ${cy - ry - 2} L${cx + rx + 2} ${cy - ry - 2} L${cx + rx + 2} ${ly} Q ${cx} ${ly + 5} ${cx - rx - 2} ${ly} Z`} fill={C.skin} />
            <path d={`M${cx - rx} ${ly} Q ${cx} ${ly + 5} ${cx + rx} ${ly}`} fill="none" stroke={C.line} strokeWidth="2.4" strokeLinecap="round" />
          </>
        ) : (
          /* blink: a lid that drops from the top for a moment (CSS) */
          <rect className="oz-lid" x={cx - rx - 2} y={cy - ry - 2} width={rx * 2 + 4} height={ry * 2 + 4} fill={C.skin} style={{ transform: "scaleY(0)" }} />
        )}
      </g>
    </g>
  );
}

function Brow({ cx, dy, ang, side }: { cx: number; dy: number; ang: number; side: "l" | "r" }) {
  const y = G.browY + dy;
  return <path d={`M${cx - 8.5} ${y} Q ${cx} ${y - 4} ${cx + 8.5} ${y}`} transform={`rotate(${side === "l" ? ang : -ang} ${cx} ${y})`} fill="none" stroke={C.line} strokeWidth="4" strokeLinecap="round" />;
}

function Mouth({ kind }: { kind: MouthKind }) {
  const y = G.mouthY;
  const s = { fill: "none", stroke: C.ink, strokeWidth: 3.2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (kind) {
    case "smile": return <path d={`M90 ${y} Q 100 ${y + 9} 110 ${y}`} {...s} />;
    case "grin": return (
      <g><path d={`M87 ${y - 2} Q 100 ${y + 16} 113 ${y - 2} Z`} fill={C.ink} stroke={C.ink} strokeWidth="1.6" strokeLinejoin="round" />
        <path d={`M93 ${y + 6.5} Q 100 ${y + 12} 107 ${y + 6.5} Q 100 ${y + 3.5} 93 ${y + 6.5} Z`} fill={C.tongue} /></g>);
    case "talk": return (
      <g className="oz-talk"><ellipse cx="100" cy={y + 4} rx="7.6" ry="6.6" fill={C.ink} /><ellipse cx="100" cy={y + 7.6} rx="4.4" ry="2.2" fill={C.tongue} /></g>);
    case "o": return <ellipse cx="100" cy={y + 4} rx="3.9" ry="4.7" fill={C.ink} />;
    case "side": return <path d={`M94 ${y + 4} Q 101 ${y + 6} 108 ${y + 1.5}`} {...s} />;
    case "wobble": return <path d={`M88.5 ${y + 4} q 2.9 -3.6 5.8 0 t 5.8 0 t 5.8 0 t 5.8 0`} {...s} strokeWidth={2.8} />;
    case "frown": return <path d={`M92 ${y + 7} Q 100 ${y + 1} 108 ${y + 7}`} {...s} />;
    case "yawn": return (
      <g><ellipse cx="100" cy={y + 5} rx="6" ry="8.4" fill={C.ink} /><ellipse cx="100" cy={y + 9.6} rx="3.8" ry="2.4" fill={C.tongue} /></g>);
    case "proud": return <path d={`M85 ${y - 1} Q 100 ${y + 13} 115 ${y - 1} Q 100 ${y + 6} 85 ${y - 1} Z`} fill={C.ink} stroke={C.ink} strokeWidth="1.4" strokeLinejoin="round" />;
  }
}

/* --------------------------------------------------------------- props */
function Notebook() {
  const x = 23, y = 137;
  return (
    <g className="oz-prop" transform={`rotate(-10 ${x} ${y})`}>
      <path d={`M${x - 19} ${y - 11} L${x + 19} ${y - 11} L${x + 19} ${y + 15} L${x - 19} ${y + 15} Z`} fill="#2C6F5E" stroke="#174A3E" strokeWidth="1.2" strokeLinejoin="round" />
      <path d={`M${x - 17} ${y - 12} Q ${x - 8} ${y - 15} ${x} ${y - 12} L${x} ${y + 12} Q ${x - 8} ${y + 9} ${x - 17} ${y + 12} Z`} fill={C.paper} stroke={C.gray} strokeWidth="1" />
      <path d={`M${x + 17} ${y - 12} Q ${x + 8} ${y - 15} ${x} ${y - 12} L${x} ${y + 12} Q ${x + 8} ${y + 9} ${x + 17} ${y + 12} Z`} fill={C.paper} stroke={C.gray} strokeWidth="1" />
      <g stroke={C.gray} strokeWidth="1.1" strokeLinecap="round" fill="none">
        {[-6, -1, 4].map((d) => <path key={d} d={`M${x - 14} ${y + d} Q ${x - 8} ${y + d - 2} ${x - 3} ${y + d}`} />)}
        {[-6, -1, 4].map((d) => <path key={`r${d}`} d={`M${x + 3} ${y + d} Q ${x + 8} ${y + d - 2} ${x + 14} ${y + d}`} />)}
      </g>
    </g>
  );
}
function Magnifier() {
  const c: P = [G.eyeX[1] + 1, G.eyeY], r = 23, h: P = [150, 128];
  const ang = Math.atan2(h[1] - c[1], h[0] - c[0]);
  const e: P = [c[0] + Math.cos(ang) * r, c[1] + Math.sin(ang) * r];
  return (
    <g className="oz-prop">
      <Stroke d={`M${e[0]} ${e[1]} L${h[0]} ${h[1]}`} w={6} fill={C.dark} line="#3D4D43" o={1} />
      <circle cx={c[0]} cy={c[1]} r={r} fill="#CFF6FF" fillOpacity=".16" stroke={C.metal} strokeWidth="4.2" />
      <circle cx={c[0]} cy={c[1]} r={r - 2.4} fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="1" />
      <path d={`M${c[0] - r * 0.62} ${c[1] - r * 0.2} A ${r * 0.66} ${r * 0.66} 0 0 1 ${c[0] - r * 0.15} ${c[1] - r * 0.64}`} fill="none" stroke="#fff" strokeOpacity=".8" strokeWidth="2.2" strokeLinecap="round" />
    </g>
  );
}
function Headphones() {
  const y = G.eyeY - 4, xl = 37, xr = 163;
  return (
    <g className="oz-prop">
      <path d={`M${xl + 3} ${y - 10} C ${xl - 2} ${G.top - 12}, ${xr + 2} ${G.top - 12}, ${xr - 3} ${y - 10}`} fill="none" stroke={C.dark} strokeWidth="7" strokeLinecap="round" />
      <path d={`M${xl + 4} ${y - 13} C ${xl + 1} ${G.top - 8}, ${xr - 1} ${G.top - 8}, ${xr - 4} ${y - 13}`} fill="none" stroke="#3D4D43" strokeWidth="1.4" strokeLinecap="round" />
      {[xl, xr].map((x) => (
        <g key={x}>
          <rect x={x - 8} y={y - 14} width="16" height="29" rx="7.5" fill={C.dark} stroke="#3D4D43" strokeWidth="1.6" />
          <rect x={x - 3} y={y - 7} width="6" height="15" rx="3" fill={C.teal} opacity=".85" />
        </g>
      ))}
    </g>
  );
}
function Screen() {
  const x = 24, y = 134;
  return (
    <g className="oz-prop" transform={`rotate(-8 ${x} ${y})`}>
      <rect x={x - 15} y={y - 21} width="30" height="42" rx="5" fill={C.dark} stroke="#3D4D43" strokeWidth="1.6" />
      <rect x={x - 12} y={y - 17} width="24" height="32" rx="2.5" fill="#0E1512" />
      <rect x={x - 9} y={y - 14} width="14" height="3" rx="1.5" fill={C.paper} />
      <rect x={x - 9} y={y - 8} width="18" height="2.4" rx="1.2" fill={C.gray} opacity=".8" />
      <rect x={x - 9} y={y - 4} width="12" height="2.4" rx="1.2" fill={C.gray} opacity=".8" />
      <rect x={x - 9} y={y + 3} width="18" height="7" rx="3.5" fill={C.teal} />
    </g>
  );
}
function Flag() {
  const x = 30, top = 50, bottom = G.footY + 4;
  return (
    <g className="oz-prop">
      <g className="oz-flag" style={{ transformOrigin: `${x}px ${top + 13}px` }}>
        <path d={`M${x} ${top + 2} L${x - 32} ${top + 13} L${x} ${top + 24} Z`} fill={C.teal} />
        <path d={`M${x} ${top + 13} L${x - 32} ${top + 13} L${x} ${top + 24} Z`} fill="#22A9A4" />
      </g>
      <Stroke d={`M${x} ${bottom} L${x} ${top}`} w={3.2} fill={C.metal} line="#5C6B62" o={0.8} />
      <circle cx={x} cy={top - 1.5} r="3.4" fill={C.metal} stroke="#5C6B62" strokeWidth=".8" />
    </g>
  );
}
function Spark({ x, y, s }: { x: number; y: number; s: number }) {
  return <path d={`M${x} ${y - s} L${x + s * 0.28} ${y - s * 0.28} L${x + s} ${y} L${x + s * 0.28} ${y + s * 0.28} L${x} ${y + s} L${x - s * 0.28} ${y + s * 0.28} L${x - s} ${y} L${x - s * 0.28} ${y - s * 0.28} Z`} fill={C.gold} />;
}

const PROPS: Record<Exclude<Prop, null>, () => ReactNode> = { notebook: Notebook, magnifier: Magnifier, headphones: Headphones, screen: Screen, flag: Flag };

/* --------------------------------------------------------------- Oz */
export function Oz({ state, mood, size = 72, context = null, expr, className = "" }: {
  state: GuideState; mood?: "dance" | "poke" | null; size?: number; context?: OzContext;
  /** Force an expression (design sheets and tests); normally derived from the state. */
  expr?: Expr; className?: string;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9-]/g, ""); // unique ids: several Oz can share a page
  const ex = expr ?? exprFor(state, context);
  const p = poseFor(ex, context);
  const scale = p.eyeScale ?? [1, 1], lid = p.lid ?? [0, 0];
  const id = (k: string) => `oz-${k}-${uid}`;
  const ShowProp = p.prop ? PROPS[p.prop] : null;
  const { footY } = G;

  return (
    <svg viewBox="0 0 200 240" width={size} height={size * 1.2} aria-hidden="true" focusable="false"
      className={`oz ${className}`} data-state={state} data-expr={ex} data-mood={mood ?? undefined} data-prop={p.prop ?? undefined}>
      <defs>
        <radialGradient id={id("bulb")} cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#E9FFFE" /><stop offset=".5" stopColor={C.teal} /><stop offset="1" stopColor="#168C88" />
        </radialGradient>
        <radialGradient id={id("glow")}><stop offset="0" stopColor={C.teal} stopOpacity=".55" /><stop offset="1" stopColor={C.teal} stopOpacity="0" /></radialGradient>
        <radialGradient id={id("floor")}><stop offset="0" stopColor={C.neon} stopOpacity=".2" /><stop offset="1" stopColor={C.neon} stopOpacity="0" /></radialGradient>
        <linearGradient id={id("hood")} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1E2822" /><stop offset="1" stopColor={C.hoodShade} /></linearGradient>
        <clipPath id={id("body")}><path d={G.body} /></clipPath>
        <clipPath id={id("hoodclip")}><path d={`M10 ${G.collarY} Q 100 ${G.collarY - 17} 190 ${G.collarY} L190 240 L10 240 Z`} /></clipPath>
      </defs>

      {/* floor: a soft green spot (a dark shadow cannot show on obsidian) and a contact shadow; both react to his hops */}
      <g className="oz-shadow">
        <ellipse cx="100" cy={G.shadowY} rx="58" ry="10" fill={`url(#${id("floor")})`} />
        <ellipse cx="100" cy={G.shadowY} rx="36" ry="4.6" fill="#000" opacity=".7" />
      </g>

      <g className="oz-float">
        <g className="oz-body">
          <g transform={p.tilt ? `rotate(${p.tilt} 100 ${footY})` : undefined}>
            {/* legs and sneakers */}
            <g className="oz-leg oz-leg-l"><Stroke d={`M85 ${G.legY[0]} L83 ${G.legY[1]}`} w={12.5} fill={C.limb} line={C.line} o={O} /></g>
            <g className="oz-leg oz-leg-r"><Stroke d={`M115 ${G.legY[0]} L117 ${G.legY[1]}`} w={12.5} fill={C.limb} line={C.line} o={O} /></g>
            {[false, true].map((m) => (
              <g key={String(m)} className={m ? "oz-foot oz-foot-r" : "oz-foot oz-foot-l"} transform={m ? "translate(200 0) scale(-1 1)" : undefined}>
                <path d={`M66 ${footY + 3} C 66 ${footY - 5}, 74 ${footY - 7.5}, 82 ${footY - 7.5} C 90 ${footY - 7.5}, 93.5 ${footY - 3}, 93.5 ${footY + 1} C 93.5 ${footY + 4}, 90 ${footY + 5}, 86 ${footY + 5} L70 ${footY + 5} C 67 ${footY + 5}, 66 ${footY + 4}, 66 ${footY + 3} Z`}
                  fill={C.paper} stroke={C.line} strokeWidth="2" strokeLinejoin="round" />
                <path d={`M67.5 ${footY + 2.6} L92.5 ${footY + 2.6}`} stroke={C.gray} strokeWidth="1.8" strokeLinecap="round" />
                <path d={`M76 ${footY - 5.5} L80 ${footY - 1.5} M80 ${footY - 6.5} L84 ${footY - 2.5}`} stroke={C.gray} strokeWidth="1.1" strokeLinecap="round" />
              </g>
            ))}

            {/* sprout with a glowing bulb */}
            <g className="oz-antenna">
              <g transform={p.droop ? `rotate(${p.droop} 100 ${G.top + 2})` : undefined}>
                <path d={`M100 ${G.top + 2} C 99 ${G.top - 8}, 104 ${G.top - 15}, 106 ${G.top - 23}`} stroke={C.line} strokeWidth="4.2" fill="none" strokeLinecap="round" />
                <path d={`M100.6 ${G.top - 7} C 91 ${G.top - 9}, 86 ${G.top - 16}, 88 ${G.top - 22} C 96 ${G.top - 22}, 101 ${G.top - 15}, 100.6 ${G.top - 7} Z`} fill="#C6FA6A" stroke={C.line} strokeWidth="2" strokeLinejoin="round" />
                {!p.dim && <circle className="oz-glow" cx="107" cy={G.top - 27} r="16" fill={`url(#${id("glow")})`} />}
                <circle className="oz-bulb" cx="107" cy={G.top - 27} r="7.2" fill={`url(#${id("bulb")})`} stroke={C.line} strokeWidth="1.8" opacity={p.dim ? 0.55 : 1} />
                <circle cx="104.6" cy={G.top - 29.6} r="2.1" fill="#fff" opacity={p.dim ? 0.4 : 0.85} />
              </g>
            </g>

            {/* body: cel shading (shadow crescent, base, a hard highlight), firm outline, a light rim */}
            <g clipPath={`url(#${id("body")})`}>
              <path d={G.body} fill={C.shade} />
              <path d={G.body} fill={C.skin} transform="translate(-7 -8)" />
              <path d="M58 86 C 60 74, 70 66, 82 64 C 80 72, 72 80, 58 86 Z" fill="#E6FFC8" />
              <circle cx="88" cy="63" r="2.6" fill="#F4FFE6" />
            </g>
            <path d={G.body} fill="none" stroke={C.line} strokeWidth="3" />

            {/* hoodie: lower part, light edge, rolled hood band, zip and a small neon G */}
            <g clipPath={`url(#${id("hoodclip")})`}><path d={G.body} fill={`url(#${id("hood")})`} stroke={C.hoodRim} strokeWidth="3.2" /></g>
            <g clipPath={`url(#${id("body")})`}>
              <path d={`M30 ${G.collarY + 1} Q 100 ${G.collarY - 16} 170 ${G.collarY + 1}`} fill="none" stroke={C.hoodBand} strokeWidth="10" strokeLinecap="round" />
              <path d={`M34 ${G.collarY - 3.5} Q 100 ${G.collarY - 20} 166 ${G.collarY - 3.5}`} fill="none" stroke={C.hoodRim} strokeWidth="1.4" />
              <path d={`M100 ${G.collarY - 3} L100 190`} stroke="#3D4D43" strokeWidth="1.6" />
              <rect x="97.6" y={G.collarY + 2} width="4.8" height="8" rx="2" fill={C.metal} />
              <Logo x={124} y={G.collarY + 13} s={10} w={2.6} />
            </g>

            {/* face */}
            <g className="oz-face">
              <Eye cx={G.eyeX[0]} cy={G.eyeY} kind={p.eyes[0]} look={p.look} scale={scale[0]} lid={lid[0]} clip={id("eye0")} />
              <Eye cx={G.eyeX[1]} cy={G.eyeY} kind={p.eyes[1]} look={p.look} scale={scale[1]} lid={lid[1]} clip={id("eye1")} />
              <Brow cx={G.eyeX[0]} dy={p.brows[0][0]} ang={p.brows[0][1]} side="l" />
              <Brow cx={G.eyeX[1]} dy={p.brows[1][0]} ang={p.brows[1][1]} side="r" />
              <ellipse cx={G.cheekX[0]} cy={G.cheekY} rx="7" ry="4.2" fill={C.cheek} opacity=".9" />
              <ellipse cx={G.cheekX[1]} cy={G.cheekY} rx="7" ry="4.2" fill={C.cheek} opacity=".9" />
              <Mouth kind={p.mouth} />
            </g>

            {p.prop === "headphones" && <Headphones />}
            {ShowProp && p.prop !== "headphones" && <ShowProp />}
            <ArmShape s={G.shoulderL} arm={p.armL} side="l" />
            <ArmShape s={G.shoulderR} arm={p.armR} side="r" />

            {/* extras */}
            {p.extras.includes("sparkles") && <g className="oz-x oz-sparkles"><Spark x={30} y={62} s={7} /><Spark x={172} y={78} s={5} /><Spark x={160} y={44} s={4} /></g>}
            {p.extras.includes("dots") && <g className="oz-x oz-dots" fill={C.teal}><circle cx="150" cy="60" r="3.2" /><circle cx="160" cy="48" r="4" /><circle cx="171" cy="35" r="5" /></g>}
            {p.extras.includes("q") && <text className="oz-x oz-q" x="30" y="66" fontSize="32" fontWeight="700" fill={C.teal} fontFamily="Hanken Grotesk, sans-serif">?</text>}
            {p.extras.includes("sweat") && <path className="oz-x oz-sweat" d="M152 68 q 6 8.5 0 12.5 q -6 -4 0 -12.5 z" fill={C.sweat} />}
            {p.extras.includes("zzz") && (
              <g className="oz-x oz-zzz" fill={C.teal} fontFamily="Hanken Grotesk, sans-serif" fontWeight="700">
                <text x="142" y="64" fontSize="16">z</text><text x="155" y="49" fontSize="13">z</text><text x="166" y="37" fontSize="10">z</text>
              </g>
            )}
            {p.extras.includes("waves") && (
              <g className="oz-x oz-waves" fill="none" stroke={C.teal} strokeWidth="2.6" strokeLinecap="round"><path d="M20 88 q -6 9 0 18" /><path d="M12 82 q -9 15 0 30" /></g>
            )}
          </g>
        </g>
      </g>
    </svg>
  );
}
