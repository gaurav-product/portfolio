import { useEffect, useRef } from "react";
import { HOME_LINE, NOTE, STORY } from "~/content/home";
import { profile } from "~/content/profile";
import { track } from "~/lib/analytics";
import { bend, canBend } from "~/lib/glass";
import { asset } from "~/lib/meta";
import { Rise } from "~/motion/effects";
import { clamp01, ease, onScrollFrame, part } from "~/motion/scroll";
import { ButtonLink } from "./ui";
import { ProofMark } from "./Proof";

const PHONE = asset("/screenshots/careconnect-phone.webp");
const STILL = "(prefers-reduced-motion: reduce), (max-height: 559px)";

function Note({ pan }: { pan: number }) {
  return (
    <div className="fold-note on-paper" style={{ "--pan": pan } as React.CSSProperties}>
      <p className="text-small text-muted">{NOTE.label}</p>
      <p className="paper-text text-sheet mt-2 mb-3 sm:mt-3 sm:mb-5">{NOTE.before}<span className="hl">{NOTE.found}</span>{NOTE.after}</p>
      <p className="paper-text text-body text-ink-soft">{NOTE.then}</p>
    </div>
  );
}

/** Home's one big moment: a glass lens reads my research note, the finding turns green, and the note folds into
 *  CareConnect's phone. The visitor's scroll moves it, both ways. Without scripts, with reduced motion or on a very
 *  short screen the note lies open beside the phone (look.css). */
export function HomeFold() {
  const stage = useRef<HTMLElement>(null);
  useEffect(() => {
    const root = stage.current!, still = matchMedia(STILL);
    const $ = <T extends HTMLElement>(s: string) => root.querySelector<T>(s)!;
    const sheet = $(".fold-sheet"), scene = $(".fold-scene"), loupe = $(".loupe"), phone = $(".fold-phone");
    const pans = [...root.querySelectorAll<HTMLElement>(".fold-pan")], faces = pans.map((p) => p.querySelector<HTMLElement>(".fold-face")!);
    const shades = pans.map((p) => p.querySelector<HTMLElement>(".fold-shade")!), ground = $(".fold-ground");
    const words = faces[1].querySelector<HTMLElement>(".fold-note")!;
    const caps = [...root.querySelectorAll<HTMLElement>(".fold-caps > *")];
    const small = matchMedia("(max-width: 820px)");
    let shown = 0;

    const draw = (p: number) => {
      const sm = small.matches;
      const read = part(p, 0.08, 0.3), left = ease(part(p, 0.36, 0.58)), right = ease(part(p, 0.44, 0.66)), grow = ease(part(p, 0.66, 0.84));
      const turn = Math.sin(Math.PI * part(p, 0.34, 0.7));
      sheet.style.setProperty("--m", String(read));
      pans[0].style.transform = `translateZ(-1px) rotateY(${-left * 178}deg)`;
      pans[2].style.transform = `translateZ(${-(1 + right * 2)}px) rotateY(${right * 178}deg)`;
      // one light from the top left: the left part turns its face away from it first, and gets darker
      shades[0].style.opacity = String(left * 0.42); shades[2].style.opacity = String(right * 0.24); shades[1].style.opacity = String(turn * 0.07);
      ground.style.transform = `translateZ(-30px) translateX(${turn * 3}%) scaleX(${1 - 0.52 * Math.max(left, right) + 0.1 * grow})`;
      sheet.style.transform = `rotateX(${10 - 6 * grow}deg) rotateY(${-9 + turn * 16 + 5 * grow}deg) rotateZ(${-1.5 + 1.5 * grow}deg) scale(${1 + grow * (sm ? 0.14 : 0.3)})`;
      // the words leave the middle part before the screen arrives on it, so they never show through each other
      words.style.opacity = String(1 - part(p, 0.57, 0.655));
      const screen = part(p, 0.665, 0.73);
      phone.style.opacity = String(screen); phone.style.borderRadius = `${grow * (sm ? 13 : 22)}px`;
      pans[0].style.visibility = pans[2].style.visibility = grow > 0.12 ? "hidden" : "";
      faces[1].style.visibility = screen === 1 ? "hidden" : "";
      const k = p < 0.07 ? 0 : p < 0.36 ? 1 : p < 0.68 ? 2 : 3;
      if (k !== shown) { caps[shown].removeAttribute("data-on"); caps[k].setAttribute("data-on", ""); shown = k; }

      // the lens comes in, reads the finding along its lines, then leaves
      const W = scene.offsetWidth, H = scene.offsetHeight, w = sheet.offsetWidth, r = loupe.offsetWidth / 2, x0 = W / 2 - w / 2;
      const second = read >= 0.62, t = second ? (read - 0.62) / 0.38 : read / 0.62;
      const X = x0 + (second ? 0.1 + 0.34 * t : 0.46 + 0.44 * t) * w, Y = H / 2 + (sm ? (second ? -18 : -42) : second ? -26 : -72);
      const inn = ease(part(p, 0, 0.08)), out = ease(part(p, 0.3, 0.4));
      const x = (x0 + w * 0.9) * (1 - inn) + X * inn + out * W * 0.5, y = (H / 2 + (sm ? 92 : 150)) * (1 - inn) + Y * inn - out * H * 0.3;
      // on a phone it stays whole inside the screen until it leaves
      const keep = out > 0 ? x : Math.min(x, W - r + (sm ? 12 : 0));
      loupe.style.transform = `translate(${keep}px, ${y}px) scale(${1 - out * 0.6})`;
      loupe.style.opacity = String(1 - out); loupe.style.visibility = out >= 1 ? "hidden" : "visible";
    };

    let stopScroll = () => {}, stopLens = () => {};
    const reset = () => [sheet, loupe, phone, ground, words, ...pans, ...faces, ...shades].forEach((el) => { el.style.transform = el.style.opacity = el.style.visibility = el.style.borderRadius = ""; el.style.removeProperty("--m"); });
    const start = () => {
      stopScroll(); stopLens(); stopScroll = stopLens = () => {};
      if (still.matches) { reset(); return; }
      if (canBend()) stopLens = bend(loupe, true);
      stopScroll = onScrollFrame((_, h) => { const b = root.getBoundingClientRect(); if (b.bottom > -50) draw(clamp01(-b.top / (b.height - h))); });
    };
    start();
    still.addEventListener("change", start);
    return () => { still.removeEventListener("change", start); stopScroll(); stopLens(); };
  }, []);

  return (
    <section ref={stage} id="p-hero" aria-labelledby="hero-title" className="fold" data-hero data-proof-scope>
      <div className="fold-pin">
        <div className="fold-in mx-auto max-w-[1240px] px-5 min-[821px]:px-8">
          <div data-oz-avoid>
            <Rise as="h1" first id="hero-title" className="text-hero max-w-[9.6em]">{profile.tagline}</Rise>
            <p className="text-lead mt-3 text-muted min-[821px]:mt-5"><span className="font-semibold text-ink">{profile.name}.</span> {HOME_LINE}</p>
            <ButtonLink to="/demos" variant="primary" className="mt-4 min-[821px]:mt-7" onClick={() => track("cta_click", { cta: "try_products" })}>Try my products</ButtonLink>
            <div className="fold-caps">
              {STORY.map(([line, sub], i) => (
                <p key={line} data-on={i === 0 ? "" : undefined}><span className="font-semibold">{line}</span>
                  <span className="block text-small text-muted">{sub}{i === 0 && <ProofMark id="cc-pivot" />}</span></p>
              ))}
            </div>
          </div>
          <div className="fold-scene">
            <p className="sr-only">{NOTE.label}: {NOTE.before}{NOTE.found}{NOTE.after} {NOTE.then}</p>
            <div className="fold-sheet" aria-hidden="true" data-oz-avoid>
              <div className="fold-ground" />
              {[0, 1, 2].map((pan) => (
                <div key={pan} className="fold-pan" data-pan={pan}>
                  <div className="fold-face"><Note pan={pan} /><div className="fold-shade" /></div>
                  {pan === 1 ? <div className="fold-phone"><img src={PHONE} alt="" width={780} height={1656} decoding="async" fetchPriority="low" /></div> : <div className="fold-back" />}
                </div>
              ))}
            </div>
            <img src={PHONE} width={780} height={1656} loading="lazy" className="fold-beside" alt="CareConnect on a phone, demo data: day 9 of 30, who is on the night shift, and one missed task to look at." />
            <div className="loupe glass" aria-hidden="true" />
          </div>
        </div>
      </div>
    </section>
  );
}
