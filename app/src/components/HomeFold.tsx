import { useEffect, useRef } from "react";
import { HOME_INTRO, HOME_LINE, NOTE, STORY } from "~/content/home";
import { profile } from "~/content/profile";
import { track } from "~/lib/analytics";
import { asset } from "~/lib/meta";
import { Rise } from "~/motion/effects";
import { clamp01, ease, onScrollFrame, part } from "~/motion/scroll";
import { ButtonLink } from "./ui";
import { ProofMark } from "./Proof";

const PHONE = asset("/screenshots/careconnect-phone.webp");
const RATIO = 320 / 678; // the phone screen, as it was photographed
const STILL = "(prefers-reduced-motion: reduce), (max-height: 34.99em)";

function Note({ pan }: { pan: number }) {
  return (
    <div className="fold-note on-paper" style={{ "--pan": pan } as React.CSSProperties}>
      <p className="text-small text-muted">{NOTE.label}</p>
      <p className="paper-text text-sheet mt-2 mb-3 sm:mt-3 sm:mb-5">{NOTE.before}<span className="hl">{NOTE.found}</span>{NOTE.after}</p>
      <p className="paper-text text-body text-ink-soft">{NOTE.then}</p>
    </div>
  );
}

/** One line of the note that the lens reads: where it lies on the sheet, and whether it is part of the finding. */
interface Line { left: number; right: number; y: number; found: boolean }

/** Where the words of the note lie, measured on the flat sheet (every transform is off for a moment). `last` is the
 *  middle of the last word, after the finding: the lens fades out there. */
function measure(sheet: HTMLElement): { lines: Line[]; last: { x: number; y: number } } {
  const parts = [sheet, ...sheet.querySelectorAll<HTMLElement>(".fold-pan")], was = parts.map((e) => e.style.transform);
  parts.forEach((e) => { e.style.transform = "none"; });
  const o = sheet.getBoundingClientRect(), p = sheet.querySelector(".fold-note .text-sheet")!, lines: Line[] = [];
  const mark = p.querySelector(".hl")!, range = document.createRange();
  range.setStart(p, 0); range.setEndBefore(mark);
  for (const [box, found] of [[range, false], [mark, true]] as const) for (const r of box.getClientRects())
    if (r.width > 4) lines.push({ left: r.left - o.left, right: r.right - o.left, y: r.top - o.top + r.height / 2, found });
  range.selectNodeContents(p); range.setStartAfter(mark);
  const end = [...range.getClientRects()].at(-1)!, last = { x: end.left - o.left + end.width / 2, y: end.top - o.top + end.height / 2 };
  parts.forEach((e, i) => { e.style.transform = was[i]; });
  return { lines, last };
}

/** Home's one big moment: a lens reads my research note, the finding turns green, both sides fold behind, and the
 *  folded paper turns around once: CareConnect's phone is on its other side. The visitor's scroll moves it, both ways.
 *  Without scripts, with reduced motion or on a very short screen the note lies open beside the phone (look.css). */
export function HomeFold() {
  const stage = useRef<HTMLElement>(null);
  useEffect(() => {
    const root = stage.current!, still = matchMedia(STILL);
    const $ = <T extends HTMLElement>(s: string) => root.querySelector<T>(s)!;
    const sheet = $(".fold-sheet"), scene = $(".fold-scene"), words = $(".fold-words"), top = $(".fold-top"), ground = $(".fold-ground");
    const loupe = $(".loupe"), copy = $(".loupe-note"), phone = $(".fold-phone"), glare = $(".fold-glare");
    const pans = [...root.querySelectorAll<HTMLElement>(".fold-pan")], shades = pans.map((p) => p.querySelector<HTMLElement>(".fold-shade")!);
    const caps = [...root.querySelectorAll<HTMLElement>(".fold-caps > *")];
    const small = matchMedia("(max-width: 820px)");
    let shown = 0, start0 = 0, run = 1, lines: Line[] = [], last = { x: 0, y: 0 }, W = 0, H = 0, w = 0, h = 0, r = 0, lift = 0, over = 0, room = 0;

    // measured once, not on every frame: reading while other parts write makes the browser do its work twice
    const size = () => {
      start0 = root.getBoundingClientRect().top + scrollY; run = root.offsetHeight - innerHeight;
      ({ lines, last } = measure(sheet)); W = scene.offsetWidth; H = scene.offsetHeight; w = sheet.offsetWidth; h = sheet.offsetHeight; r = loupe.offsetWidth / 2;
      lift = small.matches ? top.offsetHeight - 16 : 0; // on a phone the title scrolls away, so the product can be large
      over = Math.max(0, h - H); // a short phone: the title leaves first, so the lens reads the whole note above the menu
      room = small.matches ? Math.min(lift, Math.max(0, h + 16 - H)) : 0;
    };

    /** The lens reads word by word. The marker follows it, so what it has read is green. */
    const read = (p: number) => {
      const SWEEP = 0.16 * w; // the way back to the start of the next line
      const total = lines.reduce((n, l) => n + l.right - l.left, 0) + SWEEP * (lines.length - 1), green = lines.reduce((n, l) => n + (l.found ? l.right - l.left : 0), 0);
      let at = part(p, room ? 0.07 : 0.015, 0.36) * total, done = 0, x = 0, y = 0;
      for (const [i, l] of lines.entries()) {
        const long = l.right - l.left, a = Math.min(at, long), next = lines[i + 1];
        if (l.found) done += Math.max(0, a);
        x = l.left + a; y = l.y; at -= long;
        if (at <= 0 || !next) break;
        const k = ease(clamp01(at / SWEEP)); x += (next.left - x) * k; y += (next.y - y) * k; at -= SWEEP;
        if (at <= 0) break;
      }
      sheet.style.setProperty("--m", String(Math.round((1000 * done) / green) / 1000));
      // it rests on whole words at the start, and fades out over the last word: it is never an empty ball beside the note
      const out = part(p, 0.36, 0.42), go = ease(out), X = Math.max(x, r * 0.92) + go * (last.x - Math.max(x, r * 0.92)), Y = y + go * (last.y - y);
      // first its words settle back to the size of the note, then it fades: nothing is seen double
      const flat = ease(part(out, 0, 0.55)), zoom = 1.26 - 0.26 * flat;
      loupe.style.transform = `translate3d(${X - r}px, ${Y - r}px, ${26 - 25 * flat}px)`;
      copy.style.transform = `translate(${r - X * zoom}px, ${r - Y * zoom}px) scale(${zoom})`;
      loupe.style.opacity = String(1 - part(out, 0.45, 1)); loupe.style.visibility = out >= 1 ? "hidden" : "visible";
    };

    const draw = (p: number) => {
      const sm = small.matches;
      read(p);
      // both sides go behind, then the folded paper turns around once
      const left = ease(part(p, 0.5, 0.64)), right = ease(part(p, 0.52, 0.66)), turn = ease(part(p, 0.55, 0.81)), grow = ease(part(p, 0.58, 0.84));
      const tilt = 1 - turn, angle = -9 * tilt + 12 * Math.sin(Math.PI * part(p, 0.46, 0.66)) * tilt + 187 * turn;
      const front = angle < 90; // edge-on, paper and phone are both a line: nothing is ever seen through or empty
      const up = room * ease(part(p, 0, 0.07)), rest = -(lift + over) / 2, moved = up + (lift - up) * grow;
      const tall = Math.min(H + lift - (sm ? 60 : 90), 660, (W * 0.9) / RATIO), zoom = 1 + (tall / h - 1) * grow;
      pans[0].style.transform = `translateZ(-1px) rotateY(${left * 179}deg)`;
      pans[2].style.transform = `translateZ(${-(1 + right * 2)}px) rotateY(${-right * 179}deg)`;
      // a side that faces away is switched off here: some browsers would draw its words from behind, mirrored
      const seen = [angle + left * 179 < 90, true, angle - right * 179 > -90];
      pans.forEach((e, i) => { e.style.visibility = front && seen[i] ? "" : "hidden"; });
      phone.style.visibility = front ? "hidden" : "visible";
      sheet.style.transform = `translateY(${-up + (up + rest + (sm ? 8 : 0)) * grow}px) rotateX(${10 * tilt + 2 * turn}deg) rotateY(${angle}deg) rotateZ(${-1.5 * tilt}deg) scale(${zoom})`;
      // one light from the top left: what turns away from it gets a little darker. The phone lights up as soon as its screen turns to us
      const away = Math.sin(Math.PI * turn);
      shades[0].style.opacity = String(left * 0.14); shades[2].style.opacity = String(right * 0.1); shades[1].style.opacity = String(away * 0.12); glare.style.opacity = String(0.12 * (1 - part(angle, 92, 112)));
      const wide = front ? 1 - 0.667 * Math.max(left, right) * 0.98 : (h * RATIO) / w;
      ground.style.transform = `translate(-50%, ${-up + (up + rest) * grow + (h * zoom) / 2 + (sm ? 2 : 12)}px) scaleX(${wide * zoom * (0.35 + 0.65 * Math.abs(Math.cos((angle * Math.PI) / 180)))})`;
      words.style.transform = `translateY(${-moved}px)`; top.style.opacity = String(lift ? 1 - part(moved / lift, 0.8, 0.98) : 1);
      const k = p < 0.17 ? 0 : p < 0.49 ? 1 : p < 0.68 ? 2 : 3;
      if (k !== shown) { caps[shown].removeAttribute("data-on"); caps[k].setAttribute("data-on", ""); shown = k; }
    };

    let stop = () => {};
    const reset = () => [sheet, loupe, copy, phone, glare, ground, words, top, ...pans, ...shades].forEach((el) => { el.style.transform = el.style.opacity = el.style.visibility = ""; el.style.removeProperty("--m"); });
    const start = () => {
      stop(); stop = () => {};
      if (still.matches) { reset(); return; }
      const step = (y: number, win: number) => { if (y < start0 + run + win) draw(clamp01((y - start0) / run)); };
      const again = () => { if (!sheet.offsetWidth) return; /* the visitor has just left Home */ size(); step(scrollY, innerHeight); };
      size();
      const ro = new ResizeObserver(again); ro.observe(scene); ro.observe(top);
      document.fonts?.ready.then(() => { if (!still.matches) again(); });
      const stopScroll = onScrollFrame(step);
      stop = () => { ro.disconnect(); stopScroll(); };
    };
    start();
    still.addEventListener("change", start);
    return () => { still.removeEventListener("change", start); stop(); };
  }, []);

  return (
    <section ref={stage} id="p-hero" aria-labelledby="hero-title" className="fold" data-hero data-proof-scope>
      <div className="fold-pin">
        <div className="fold-in mx-auto max-w-[1240px] px-5 min-[821px]:px-8">
          <div className="fold-words">
            <div className="fold-top">
              <Rise as="h1" first id="hero-title" className="text-hero max-w-[9.6em]">{profile.tagline}</Rise>
              <p className="text-lead pt-3 pb-4 text-muted min-[821px]:pt-5 min-[821px]:pb-7"><span className="block text-ink">{HOME_INTRO}</span><span className="mt-1.5 block text-body">{HOME_LINE}</span></p>
            </div>
            <ButtonLink to="/demos" variant="primary" onClick={() => track("cta_click", { cta: "try_products" })}>Try my products</ButtonLink>
            <div className="fold-caps">
              {STORY.map(([line, sub], i) => (
                <p key={line} data-on={i === 0 ? "" : undefined}><span className="font-semibold">{line}</span>
                  <span className="block text-small text-muted">{sub}{i === 0 && <ProofMark id="cc-pivot" />}</span></p>
              ))}
            </div>
          </div>
          <div className="fold-scene">
            <p className="sr-only">{NOTE.label}: {NOTE.before}{NOTE.found}{NOTE.after} {NOTE.then}</p>
            <div className="fold-ground" aria-hidden="true" />
            <div className="fold-sheet" aria-hidden="true" data-oz-avoid>
              {[0, 1, 2].map((pan) => <div key={pan} className="fold-pan" data-pan={pan}><Note pan={pan} /><div className="fold-shade" /></div>)}
              <div className="fold-phone"><img src={PHONE} alt="" width={880} height={1864} decoding="async" fetchPriority="low" /><div className="fold-glare" /></div>
              <div className="loupe glass"><div className="loupe-note"><Note pan={0} /></div></div>
            </div>
            <img src={PHONE} width={880} height={1864} loading="lazy" className="fold-beside" alt="CareConnect on a phone, demo data: day 9 of 30, who is on the night shift, and one missed task to look at." />
          </div>
        </div>
      </div>
    </section>
  );
}
