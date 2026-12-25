/**
 * Oz, full-body drafts for the Phase 2 design sheet (two versions).
 * Not shipped: nothing in src/ imports this. The chosen version becomes
 * src/guide/Oz.tsx; the other is deleted.
 *
 * Keeps what makes Oz Oz: round green body, big eyes, rosy cheeks, and the
 * sprout with a glowing bulb. Adds legs, sneakers, hands with fingers, a small
 * obsidian hoodie with a neon "G", props and nine expressions. Original
 * drawing; no reference character.
 */
import type { ReactNode } from "react";

export type Expr = "happy" | "thinking" | "curious" | "listening" | "talking" | "proud" | "confused" | "sorry" | "sleepy";
export type Variant = "a" | "b";
export const EXPRESSIONS: Expr[] = ["happy", "thinking", "curious", "listening", "talking", "proud", "confused", "sorry", "sleepy"];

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
  hood: "#18211C", hoodShade: "#0F1512", hoodRim: "#3A4A41", hoodBand: "#232E28", metal: "#C9D1CC", dark: "#1F2A24",
};

/** Per-version geometry and style. */
const V = {
  a: {
    name: "Soft", top: 50,
    body: "M100 50 C 141 50, 162 80, 162 120 C 162 161, 136 188, 100 188 C 64 188, 38 161, 38 120 C 38 80, 59 50, 100 50 Z",
    eyeY: 100, eyeX: [78, 122] as P, eyeR: [15, 17] as P, browY: 77, cheekY: 123, cheekX: [61, 139] as P, mouthY: 128,
    collarY: 155, legY: [178, 205] as P, footY: 210, shadowY: 222,
    skin: "#8FE15A", limb: "#6FD062", line: "#178A52", lineW: 2.2, o: 1.4, lid: "#A6EE55", brow: "#0F5A35",
    sleeve: "full" as const,
  },
  b: {
    name: "Crisp", top: 54,
    body: "M100 54 C 137 54, 161 81, 161 116 C 161 151, 135 176, 100 176 C 65 176, 39 151, 39 116 C 39 81, 63 54, 100 54 Z",
    eyeY: 101, eyeX: [77, 123] as P, eyeR: [17, 19.5] as P, browY: 75, cheekY: 126, cheekX: [58, 142] as P, mouthY: 128,
    collarY: 150, legY: [166, 202] as P, footY: 208, shadowY: 220,
    skin: "#A8F24A", limb: "#95E446", line: "#0D4A2C", lineW: 3, o: 1.7, lid: "#A8F24A", brow: "#0D4A2C",
    sleeve: "pushed" as const,
  },
};
type VV = (typeof V)[Variant];

const POSES: Record<Expr, Pose> = {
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
    armL: { e: [30, 170], w: [27, 154], hand: "fist", rot: 12 }, armR: { e: [176, 152], w: [180, 140], hand: "point", rot: 78 },
    prop: "screen", extras: [],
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

/* ------------------------------------------------------------- helpers */
const qp = (s: P, c: P, w: P, t: number): P => [
  (1 - t) ** 2 * s[0] + 2 * (1 - t) * t * c[0] + t * t * w[0],
  (1 - t) ** 2 * s[1] + 2 * (1 - t) * t * c[1] + t * t * w[1],
];
/** Thick stroke with an outline: the outline pass is drawn first, wider. */
function Stroke({ d, w, fill, line, o }: { d: string; w: number; fill: string; line: string; o: number }) {
  return (
    <>
      <path d={d} fill="none" stroke={line} strokeWidth={w + o * 2} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={fill} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
}

/** A hand at the wrist, fingers pointing up before rotation; thumb on the -x side. */
function Hand({ at, rot, kind, flip, v }: { at: P; rot: number; kind: HandKind; flip: boolean; v: VV }) {
  const digits: [P, P, number][] =
    kind === "open" ? [[[-3.6, -11], [-5.2, -19.6], 4.3], [[0, -12.5], [0, -21.8], 4.3], [[3.6, -11], [5.2, -19.6], 4.3], [[-6, -5], [-11.6, -9.4], 4.3]]
    : kind === "point" ? [[[1, -11], [1.6, -22.5], 4.4], [[-5.8, -6], [-8.6, -11.4], 4.1]]
    : [];
  const palm = kind === "fist" ? { rx: 7.8, ry: 7.4 } : { rx: 7.2, ry: 6.8 };
  const o = v.o;
  return (
    <g transform={`translate(${at[0]} ${at[1]}) rotate(${rot}) scale(${flip ? -1 : 1} 1)`}>
      {/* outline pass */}
      <ellipse cx="0" cy="-7.5" rx={palm.rx} ry={palm.ry} fill={v.line} stroke={v.line} strokeWidth={o * 2} />
      {digits.map(([a, b, w], i) => <path key={i} d={`M${a[0]} ${a[1]} L${b[0]} ${b[1]}`} stroke={v.line} strokeWidth={w + o * 2} strokeLinecap="round" />)}
      {/* fill pass */}
      <ellipse cx="0" cy="-7.5" rx={palm.rx} ry={palm.ry} fill={v.limb} />
      {digits.map(([a, b, w], i) => <path key={i} d={`M${a[0]} ${a[1]} L${b[0]} ${b[1]}`} stroke={v.limb} strokeWidth={w} strokeLinecap="round" />)}
      {kind === "fist" && (
        <g stroke={v.line} strokeWidth="1.1" strokeLinecap="round" fill="none">
          <path d="M-3.4 -14 L-3 -10.2" /><path d="M0 -14.8 L0 -10.6" /><path d="M3.4 -14 L3 -10.2" />
          <path d="M-6.6 -6.2 Q -3.4 -9.2 0.6 -8.4" />
        </g>
      )}
      <ellipse cx="-2.2" cy="-10" rx="2.4" ry="1.5" fill="#fff" opacity=".28" />
    </g>
  );
}

function ArmShape({ s, arm, v, side }: { s: P; arm: Arm; v: VV; side: "l" | "r" }) {
  const { e, w } = arm;
  const d = `M${s[0]} ${s[1]} Q ${e[0]} ${e[1]} ${w[0]} ${w[1]}`;
  let body: ReactNode;
  if (v.sleeve === "full") {
    const c = qp(s, e, w, 0.84);
    body = (
      <>
        <Stroke d={d} w={12.5} fill={C.hood} line={C.hoodRim} o={1.6} />
        <path d={`M${c[0]} ${c[1]} L${w[0]} ${w[1]}`} stroke={C.hoodBand} strokeWidth="13" strokeLinecap="round" />
      </>
    );
  } else {
    // sleeves pushed up: hoodie on the upper arm, a rolled cuff, green forearm
    const m = qp(s, e, w, 0.5);
    const c1: P = [(s[0] + e[0]) / 2, (s[1] + e[1]) / 2];
    body = (
      <>
        <Stroke d={d} w={10.5} fill={v.limb} line={v.line} o={v.o} />
        <Stroke d={`M${s[0]} ${s[1]} Q ${c1[0]} ${c1[1]} ${m[0]} ${m[1]}`} w={13} fill={C.hood} line={C.hoodRim} o={1.6} />
        <circle cx={m[0]} cy={m[1]} r="7.6" fill={C.hoodBand} stroke={C.hoodRim} strokeWidth="1.6" />
      </>
    );
  }
  return (
    <g data-part={`arm-${side}`}>
      {body}
      <Hand at={w} rot={arm.rot} kind={arm.hand} flip={side === "l"} v={v} />
    </g>
  );
}

/** The neon G, drawn as a path so it renders the same without the font. */
function G({ x, y, s, w }: { x: number; y: number; s: number; w: number }) {
  const r = s / 2;
  const a0 = (-40 * Math.PI) / 180, a1 = (10 * Math.PI) / 180;
  const p0: P = [x + r * Math.cos(a0), y + r * Math.sin(a0)], p1: P = [x + r * Math.cos(a1), y + r * Math.sin(a1)];
  return <path d={`M${p0[0]} ${p0[1]} A ${r} ${r} 0 1 0 ${p1[0]} ${p1[1]} L ${x + s * 0.06} ${p1[1]}`} fill="none" stroke={C.neon} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
}

function Eye({ cx, cy, v, kind, look, scale, lid, uid, i }: { cx: number; cy: number; v: VV; kind: EyeKind; look: P; scale: number; lid: number; uid: string; i: number }) {
  const [rx, ry] = v.eyeR;
  if (kind === "happy" || kind === "content") {
    const h = kind === "happy" ? 10 : 6.5;
    return <path d={`M${cx - 11} ${cy + 3} Q ${cx} ${cy + 3 - h * 1.25} ${cx + 11} ${cy + 3}`} fill="none" stroke={C.ink} strokeWidth="4.6" strokeLinecap="round" />;
  }
  const crisp = v === V.b;
  const clip = `ozeye-${uid}-${i}`;
  return (
    <g transform={`translate(${cx} ${cy}) scale(${scale}) translate(${-cx} ${-cy})`}>
      <defs><clipPath id={clip}><ellipse cx={cx} cy={cy} rx={rx} ry={ry} /></clipPath></defs>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={C.white} stroke={v.line} strokeWidth={crisp ? 2.4 : 1.6} />
      <g clipPath={`url(#${clip})`}>
        <g transform={`translate(${look[0]} ${look[1]})`}>
          {crisp ? (
            <>
              <circle cx={cx} cy={cy + 2} r="10.5" fill="#1C5B47" />
              <circle cx={cx} cy={cy + 2} r="6" fill="#050807" />
              <circle cx={cx - 3.8} cy={cy - 2.4} r="3.6" fill={C.white} />
              <circle cx={cx + 3.8} cy={cy + 5.6} r="1.7" fill={C.white} />
            </>
          ) : (
            <>
              <circle cx={cx} cy={cy + 2} r="8.6" fill={C.ink} />
              <circle cx={cx - 3} cy={cy - 1.6} r="3.1" fill={C.white} />
              <circle cx={cx + 3.1} cy={cy + 5.2} r="1.4" fill={C.white} opacity=".85" />
            </>
          )}
        </g>
        {lid > 0 && (
          <>
            <path d={`M${cx - rx - 2} ${cy - ry - 2} L${cx + rx + 2} ${cy - ry - 2} L${cx + rx + 2} ${cy - ry + ry * 2 * lid} Q ${cx} ${cy - ry + ry * 2 * lid + 5} ${cx - rx - 2} ${cy - ry + ry * 2 * lid} Z`} fill={v.lid} />
            <path d={`M${cx - rx} ${cy - ry + ry * 2 * lid} Q ${cx} ${cy - ry + ry * 2 * lid + 5} ${cx + rx} ${cy - ry + ry * 2 * lid}`} fill="none" stroke={v.line} strokeWidth="2.4" strokeLinecap="round" />
          </>
        )}
      </g>
    </g>
  );
}

function Brow({ cx, y, dy, ang, side, v }: { cx: number; y: number; dy: number; ang: number; side: "l" | "r"; v: VV }) {
  const yy = y + dy;
  return (
    <path d={`M${cx - 8.5} ${yy} Q ${cx} ${yy - 4} ${cx + 8.5} ${yy}`} transform={`rotate(${side === "l" ? ang : -ang} ${cx} ${yy})`}
      fill="none" stroke={v.brow} strokeWidth={v === V.b ? 4 : 3.6} strokeLinecap="round" />
  );
}

function Mouth({ kind, y }: { kind: MouthKind; y: number }) {
  const s = { fill: "none", stroke: C.ink, strokeWidth: 3.2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (kind) {
    case "smile": return <path d={`M90 ${y} Q 100 ${y + 9} 110 ${y}`} {...s} />;
    case "grin": return (
      <g><path d={`M87 ${y - 2} Q 100 ${y + 16} 113 ${y - 2} Z`} fill={C.ink} stroke={C.ink} strokeWidth="1.6" strokeLinejoin="round" />
        <path d={`M93 ${y + 6.5} Q 100 ${y + 12} 107 ${y + 6.5} Q 100 ${y + 3.5} 93 ${y + 6.5} Z`} fill={C.tongue} /></g>);
    case "talk": return (
      <g><ellipse cx="100" cy={y + 4} rx="7.6" ry="6.6" fill={C.ink} /><ellipse cx="100" cy={y + 7.6} rx="4.4" ry="2.2" fill={C.tongue} /></g>);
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
function Notebook({ x, y, rot }: { x: number; y: number; rot: number }) {
  return (
    <g transform={`rotate(${rot} ${x} ${y})`}>
      <path d={`M${x - 19} ${y - 11} L${x + 19} ${y - 11} L${x + 19} ${y + 15} L${x - 19} ${y + 15} Z`} fill="#2C6F5E" stroke="#174A3E" strokeWidth="1.2" strokeLinejoin="round" />
      <path d={`M${x - 17} ${y - 12} Q ${x - 8} ${y - 15} ${x} ${y - 12} L${x} ${y + 12} Q ${x - 8} ${y + 9} ${x - 17} ${y + 12} Z`} fill={C.paper} stroke={C.gray} strokeWidth="1" />
      <path d={`M${x + 17} ${y - 12} Q ${x + 8} ${y - 15} ${x} ${y - 12} L${x} ${y + 12} Q ${x + 8} ${y + 9} ${x + 17} ${y + 12} Z`} fill={C.paper} stroke={C.gray} strokeWidth="1" />
      <g stroke={C.gray} strokeWidth="1.1" strokeLinecap="round">
        {[-6, -1, 4].map((d) => <path key={d} d={`M${x - 14} ${y + d} Q ${x - 8} ${y + d - 2} ${x - 3} ${y + d}`} fill="none" />)}
        {[-6, -1, 4].map((d) => <path key={`r${d}`} d={`M${x + 3} ${y + d} Q ${x + 8} ${y + d - 2} ${x + 14} ${y + d}`} fill="none" />)}
      </g>
    </g>
  );
}
function Magnifier({ c, r, h }: { c: P; r: number; h: P }) {
  const ang = Math.atan2(h[1] - c[1], h[0] - c[0]);
  const e: P = [c[0] + Math.cos(ang) * r, c[1] + Math.sin(ang) * r];
  return (
    <g>
      <Stroke d={`M${e[0]} ${e[1]} L${h[0]} ${h[1]}`} w={6} fill={C.dark} line="#3D4D43" o={1} />
      <circle cx={c[0]} cy={c[1]} r={r} fill="#CFF6FF" fillOpacity=".16" stroke={C.metal} strokeWidth="4.2" />
      <circle cx={c[0]} cy={c[1]} r={r - 2.4} fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="1" />
      <path d={`M${c[0] - r * 0.62} ${c[1] - r * 0.2} A ${r * 0.66} ${r * 0.66} 0 0 1 ${c[0] - r * 0.15} ${c[1] - r * 0.64}`} fill="none" stroke="#fff" strokeOpacity=".8" strokeWidth="2.2" strokeLinecap="round" />
    </g>
  );
}
function Headphones({ v }: { v: VV }) {
  const y = v.eyeY - 4, xl = 37, xr = 163;
  return (
    <g>
      <path d={`M${xl + 3} ${y - 10} C ${xl - 2} ${v.top - 12}, ${xr + 2} ${v.top - 12}, ${xr - 3} ${y - 10}`} fill="none" stroke={C.dark} strokeWidth="7" strokeLinecap="round" />
      <path d={`M${xl + 4} ${y - 13} C ${xl + 1} ${v.top - 8}, ${xr - 1} ${v.top - 8}, ${xr - 4} ${y - 13}`} fill="none" stroke="#3D4D43" strokeWidth="1.4" strokeLinecap="round" />
      {[xl, xr].map((x) => (
        <g key={x}>
          <rect x={x - 8} y={y - 14} width="16" height="29" rx="7.5" fill={C.dark} stroke="#3D4D43" strokeWidth="1.6" />
          <rect x={x - 3} y={y - 7} width="6" height="15" rx="3" fill={C.teal} opacity=".85" />
        </g>
      ))}
    </g>
  );
}
function Screen({ x, y, rot }: { x: number; y: number; rot: number }) {
  return (
    <g transform={`rotate(${rot} ${x} ${y})`}>
      <rect x={x - 15} y={y - 21} width="30" height="42" rx="5" fill={C.dark} stroke="#3D4D43" strokeWidth="1.6" />
      <rect x={x - 12} y={y - 17} width="24" height="32" rx="2.5" fill="#0E1512" />
      <rect x={x - 9} y={y - 14} width="14" height="3" rx="1.5" fill={C.paper} />
      <rect x={x - 9} y={y - 8} width="18" height="2.4" rx="1.2" fill={C.gray} opacity=".8" />
      <rect x={x - 9} y={y - 4} width="12" height="2.4" rx="1.2" fill={C.gray} opacity=".8" />
      <rect x={x - 9} y={y + 3} width="18" height="7" rx="3.5" fill={C.teal} />
    </g>
  );
}
function Flag({ x, top, bottom }: { x: number; top: number; bottom: number }) {
  return (
    <g>
      <path d={`M${x} ${top + 2} L${x - 32} ${top + 13} L${x} ${top + 24} Z`} fill={C.teal} />
      <path d={`M${x} ${top + 13} L${x - 32} ${top + 13} L${x} ${top + 24} Z`} fill="#22A9A4" />
      <Stroke d={`M${x} ${bottom} L${x} ${top}`} w={3.2} fill={C.metal} line="#5C6B62" o={0.8} />
      <circle cx={x} cy={top - 1.5} r="3.4" fill={C.metal} stroke="#5C6B62" strokeWidth=".8" />
    </g>
  );
}

function Spark({ x, y, s }: { x: number; y: number; s: number }) {
  return <path d={`M${x} ${y - s} L${x + s * 0.28} ${y - s * 0.28} L${x + s} ${y} L${x + s * 0.28} ${y + s * 0.28} L${x} ${y + s} L${x - s * 0.28} ${y + s * 0.28} L${x - s} ${y} L${x - s * 0.28} ${y - s * 0.28} Z`} fill={C.gold} />;
}

/* --------------------------------------------------------------- Oz */
export function OzDraft({ variant, expr, size = 220, uid = "x" }: { variant: Variant; expr: Expr; size?: number; uid?: string }) {
  const v = V[variant], p = POSES[expr];
  const id = `${variant}-${expr}-${uid}`;
  const crisp = variant === "b";
  const sL: P = [46, crisp ? 153 : 157], sR: P = [154, crisp ? 153 : 157];
  const footY = v.footY;
  const scale = p.eyeScale ?? [1, 1];
  const lid = p.lid ?? [0, 0];

  const prop = p.prop;
  const behindArms: ReactNode[] = [];
  if (prop === "notebook") behindArms.push(<Notebook key="n" x={23} y={137} rot={-10} />);
  if (prop === "screen") behindArms.push(<Screen key="s" x={24} y={134} rot={-8} />);
  if (prop === "flag") behindArms.push(<Flag key="f" x={30} top={50} bottom={footY + 4} />);
  if (prop === "magnifier") behindArms.push(<Magnifier key="m" c={[v.eyeX[1] + 1, v.eyeY]} r={crisp ? 23 : 21} h={[150, 128]} />);

  return (
    <svg viewBox="0 0 200 240" width={size} height={size * 1.2} role="img" aria-label={`Oz, ${expr}`} style={{ overflow: "visible" }}>
      <defs>
        <radialGradient id={`skin-${id}`} cx="36%" cy="28%" r="82%">
          <stop offset="0" stopColor="#D8FFE3" /><stop offset=".42" stopColor="#B7FF35" /><stop offset="1" stopColor="#22A563" />
        </radialGradient>
        <radialGradient id={`shade-${id}`} cx="36%" cy="30%" r="80%">
          <stop offset=".55" stopColor="#0A4A2A" stopOpacity="0" /><stop offset="1" stopColor="#0A4A2A" stopOpacity=".42" />
        </radialGradient>
        <linearGradient id={`hood-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1E2822" /><stop offset="1" stopColor={C.hoodShade} />
        </linearGradient>
        <radialGradient id={`bulb-${id}`} cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#E9FFFE" /><stop offset=".5" stopColor={C.teal} /><stop offset="1" stopColor="#168C88" />
        </radialGradient>
        <radialGradient id={`glow-${id}`}>
          <stop offset="0" stopColor={C.teal} stopOpacity=".55" /><stop offset="1" stopColor={C.teal} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`floor-${id}`}>
          <stop offset="0" stopColor={C.neon} stopOpacity=".2" /><stop offset="1" stopColor={C.neon} stopOpacity="0" />
        </radialGradient>
        <clipPath id={`body-${id}`}><path d={v.body} /></clipPath>
        <clipPath id={`hoodclip-${id}`}><path d={`M10 ${v.collarY} Q 100 ${v.collarY - 17} 190 ${v.collarY} L190 240 L10 240 Z`} /></clipPath>
      </defs>

      {/* floor: a soft green spot (a dark shadow cannot show on obsidian) and a contact shadow */}
      <ellipse cx="100" cy={v.shadowY} rx="58" ry="10" fill={`url(#floor-${id})`} />
      <ellipse cx="100" cy={v.shadowY} rx="36" ry="4.6" fill="#000" opacity=".7" />

      <g transform={`rotate(${p.tilt ?? 0} 100 ${footY})`}>
        {/* legs and sneakers */}
        <Stroke d={`M85 ${v.legY[0]} L83 ${v.legY[1]}`} w={12.5} fill={v.limb} line={v.line} o={v.o} />
        <Stroke d={`M115 ${v.legY[0]} L117 ${v.legY[1]}`} w={12.5} fill={v.limb} line={v.line} o={v.o} />
        {[false, true].map((m) => (
          <g key={String(m)} transform={m ? "translate(200 0) scale(-1 1)" : undefined}>
            <path d={`M66 ${footY + 3} C 66 ${footY - 5}, 74 ${footY - 7.5}, 82 ${footY - 7.5} C 90 ${footY - 7.5}, 93.5 ${footY - 3}, 93.5 ${footY + 1} C 93.5 ${footY + 4}, 90 ${footY + 5}, 86 ${footY + 5} L70 ${footY + 5} C 67 ${footY + 5}, 66 ${footY + 4}, 66 ${footY + 3} Z`}
              fill={C.paper} stroke={crisp ? v.line : "#2A3530"} strokeWidth={crisp ? 2 : 1.6} strokeLinejoin="round" />
            <path d={`M67.5 ${footY + 2.6} L92.5 ${footY + 2.6}`} stroke={C.gray} strokeWidth="1.8" strokeLinecap="round" />
            <path d={`M76 ${footY - 5.5} L80 ${footY - 1.5} M80 ${footY - 6.5} L84 ${footY - 2.5}`} stroke={C.gray} strokeWidth="1.1" strokeLinecap="round" />
          </g>
        ))}

        {/* sprout with a glowing bulb */}
        <g transform={`rotate(${p.droop ?? 0} 100 ${v.top + 2})`}>
          <path d={`M100 ${v.top + 2} C 99 ${v.top - 8}, 104 ${v.top - 15}, 106 ${v.top - 23}`} stroke={crisp ? v.line : "#24A866"} strokeWidth={crisp ? 4.2 : 3.6} fill="none" strokeLinecap="round" />
          <path d={`M100.6 ${v.top - 7} C 91 ${v.top - 9}, 86 ${v.top - 16}, 88 ${v.top - 22} C 96 ${v.top - 22}, 101 ${v.top - 15}, 100.6 ${v.top - 7} Z`}
            fill={crisp ? "#C6FA6A" : C.neon} stroke={crisp ? v.line : "#24A866"} strokeWidth={crisp ? 2 : 1.4} strokeLinejoin="round" />
          {!p.dim && <circle cx="107" cy={v.top - 27} r="16" fill={`url(#glow-${id})`} />}
          <circle cx="107" cy={v.top - 27} r="7.2" fill={`url(#bulb-${id})`} stroke={crisp ? v.line : "none"} strokeWidth={crisp ? 1.8 : 0} opacity={p.dim ? 0.55 : 1} />
          <circle cx="104.6" cy={v.top - 29.6} r="2.1" fill="#fff" opacity={p.dim ? 0.4 : 0.85} />
        </g>

        {/* body */}
        {crisp ? (
          <>
            <g clipPath={`url(#body-${id})`}>
              <path d={v.body} fill="#4CC46A" />
              <path d={v.body} fill={v.skin} transform="translate(-7 -8)" />
              <path d="M58 86 C 60 74, 70 66, 82 64 C 80 72, 72 80, 58 86 Z" fill="#E6FFC8" />
              <circle cx="88" cy="63" r="2.6" fill="#F4FFE6" />
            </g>
            <path d={v.body} fill="none" stroke={v.line} strokeWidth={v.lineW} />
          </>
        ) : (
          <>
            <path d={v.body} fill={`url(#skin-${id})`} stroke={v.line} strokeWidth={v.lineW} />
            <path d={v.body} fill={`url(#shade-${id})`} />
            <ellipse cx="73" cy="71" rx="15" ry="7.5" fill="#fff" opacity=".42" transform="rotate(-26 73 71)" />
            <circle cx="92" cy="61" r="2.6" fill="#fff" opacity=".6" />
            <path d="M151 80 C 160 93, 163 108, 161.4 126" fill="none" stroke="#F0FFF5" strokeOpacity=".6" strokeWidth="2.4" strokeLinecap="round" />
          </>
        )}

        {/* hoodie: lower third, light edge, hood band, neon G */}
        <g clipPath={`url(#hoodclip-${id})`}>
          <path d={v.body} fill={`url(#hood-${id})`} stroke={C.hoodRim} strokeWidth="3.2" />
        </g>
        <g clipPath={`url(#body-${id})`}>
          <path d={`M30 ${v.collarY + 1} Q 100 ${v.collarY - 16} 170 ${v.collarY + 1}`} fill="none" stroke={C.hoodBand} strokeWidth={crisp ? 10 : 8} strokeLinecap="round" />
          <path d={`M34 ${v.collarY - 3.5} Q 100 ${v.collarY - 20} 166 ${v.collarY - 3.5}`} fill="none" stroke={C.hoodRim} strokeWidth="1.4" />
          {crisp ? (
            <>
              <path d={`M100 ${v.collarY - 3} L100 190`} stroke="#3D4D43" strokeWidth="1.6" />
              <rect x="97.6" y={v.collarY + 2} width="4.8" height="8" rx="2" fill={C.metal} />
              <G x={124} y={v.collarY + 13} s={10} w={2.6} />
            </>
          ) : (
            <>
              <path d={`M93 ${v.collarY - 6} L91.5 ${v.collarY + 5} M107 ${v.collarY - 6} L108.5 ${v.collarY + 5}`} stroke={C.paper} strokeWidth="1.8" strokeLinecap="round" />
              <circle cx="91.5" cy={v.collarY + 6.5} r="1.6" fill={C.paper} /><circle cx="108.5" cy={v.collarY + 6.5} r="1.6" fill={C.paper} />
              <G x={100} y={v.collarY + 18} s={11.5} w={2.8} />
            </>
          )}
        </g>

        {/* face */}
        <g>
          <Eye cx={v.eyeX[0]} cy={v.eyeY} v={v} kind={p.eyes[0]} look={p.look} scale={scale[0]} lid={lid[0]} uid={id} i={0} />
          <Eye cx={v.eyeX[1]} cy={v.eyeY} v={v} kind={p.eyes[1]} look={p.look} scale={scale[1]} lid={lid[1]} uid={id} i={1} />
          <Brow cx={v.eyeX[0]} y={v.browY} dy={p.brows[0][0]} ang={p.brows[0][1]} side="l" v={v} />
          <Brow cx={v.eyeX[1]} y={v.browY} dy={p.brows[1][0]} ang={p.brows[1][1]} side="r" v={v} />
          <ellipse cx={v.cheekX[0]} cy={v.cheekY} rx="7" ry="4.2" fill={C.cheek} opacity={crisp ? 0.9 : 0.72} />
          <ellipse cx={v.cheekX[1]} cy={v.cheekY} rx="7" ry="4.2" fill={C.cheek} opacity={crisp ? 0.9 : 0.72} />
          <Mouth kind={p.mouth} y={v.mouthY} />
        </g>

        {prop === "headphones" && <Headphones v={v} />}
        {behindArms}
        <ArmShape s={sL} arm={p.armL} v={v} side="l" />
        <ArmShape s={sR} arm={p.armR} v={v} side="r" />

        {/* extras */}
        {p.extras.includes("sparkles") && <><Spark x={30} y={62} s={7} /><Spark x={172} y={78} s={5} /><Spark x={160} y={44} s={4} /></>}
        {p.extras.includes("dots") && <g fill={C.teal}><circle cx="150" cy="60" r="3.2" /><circle cx="160" cy="48" r="4" /><circle cx="171" cy="35" r="5" /></g>}
        {p.extras.includes("q") && <text x="30" y="66" fontSize="32" fontWeight="700" fill={C.teal} fontFamily="Space Grotesk, sans-serif">?</text>}
        {p.extras.includes("sweat") && <path d="M152 68 q 6 8.5 0 12.5 q -6 -4 0 -12.5 z" fill={C.sweat} />}
        {p.extras.includes("zzz") && (
          <g fill={C.teal} fontFamily="Space Grotesk, sans-serif" fontWeight="700">
            <text x="142" y="64" fontSize="16">z</text><text x="155" y="49" fontSize="13">z</text><text x="166" y="37" fontSize="10">z</text>
          </g>
        )}
        {p.extras.includes("waves") && (
          <g fill="none" stroke={C.teal} strokeWidth="2.6" strokeLinecap="round">
            <path d="M20 88 q -6 9 0 18" /><path d="M12 82 q -9 15 0 30" />
          </g>
        )}
      </g>
    </svg>
  );
}
