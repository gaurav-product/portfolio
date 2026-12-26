/** Soft click sounds. Off until the visitor turns them on in More; the choice stays on that device.
 *  This small file only knows the choice and which control makes which sound. The sounds themselves (soundbox.ts) are
 *  loaded after sound is on. One action makes one sound, never while Oz is talking, and a click never waits for it. */
export type Sound = "tap" | "open" | "close" | "theme" | "done";
const KEY = "gos-sound";
/** When one press asks for two sounds, the one that says more is played. */
const RANK: Record<Sound, number> = { tap: 0, close: 1, theme: 2, done: 2, open: 3 };

let box: Promise<typeof import("./soundbox")> | null = null;
let waiting: Sound | null = null, watching = false;
const talking = () => { const v = window.speechSynthesis; return !!v && (v.speaking || v.pending); }; // Oz's voice

export const soundOn = () => { try { return localStorage.getItem(KEY) === "on"; } catch { return false; } };
const load = () => (box ??= import("./soundbox").catch((e) => { box = null; throw e; }));

/** Ask for a sound. It is played after the click's own work, so nothing waits for it. */
export function play(name: Sound) {
  if (!soundOn()) return;
  if (waiting) { if (RANK[name] > RANK[waiting]) waiting = name; return; }
  waiting = name;
  setTimeout(() => {
    const now = waiting!; waiting = null;
    if (!soundOn() || talking()) return;
    load().then((b) => b.play(now)).catch(() => { /* no sound here: the site works the same */ });
  });
}

/** Main buttons and menu links tap; the CV says done. Everything else asks for its own sound. */
function onClick(e: MouseEvent) {
  const t = e.target instanceof Element ? e.target : null;
  if (t?.closest('a[download$="CV.pdf"]')) play("done");
  else if (t?.closest("[data-magnetic], .nav-item:not([data-menu-open]), .more-link")) play("tap");
}

function watch(on: boolean) {
  if (on === watching) return;
  watching = on;
  (on ? addEventListener : removeEventListener)("click", onClick as EventListener, true);
}

/** Once, when the site wakes up. */
export function startSound() { if (soundOn()) { watch(true); load().catch(() => {}); } }

export function setSound(on: boolean) {
  try { localStorage.setItem(KEY, on ? "on" : "off"); } catch { /* private mode: nothing to remember, so it stays off */ }
  watch(on);
  if (on) play("open"); // so the visitor hears what they turned on
}
