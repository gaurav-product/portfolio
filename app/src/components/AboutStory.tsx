import { useEffect, useRef } from "react";
import { profile } from "~/content/profile";
import { STORY } from "~/content/story";
import { asset } from "~/lib/meta";
import { onScrollNear, clamp01, reducedMotion } from "~/motion/scroll";
import { Marker, useOnView } from "~/motion/effects";

/** Gaurav's own photo (supplied 25 Dec 2026): resized only, not retouched. It comes into focus when the page opens. */
export function Portrait() {
  const p = profile.portrait;
  return (
    <div className="portrait">
      <img src={asset(p.src!)} srcSet={`${asset(p.src!)} 480w, ${asset(p.srcLarge)} 960w`} sizes="(min-width: 1024px) 420px, (min-width: 640px) 320px, 88vw"
        width={p.width} height={p.height} decoding="async" alt={p.alt} data-testid="about-photo" />
    </div>
  );
}

/** "Paper becomes product", once on the whole site: "research" stays in the font of my research notes, and "product"
 *  turns from that font into the site's own. */
function StoryTitle() {
  const ref = useRef<HTMLHeadingElement>(null);
  useOnView(ref, (el) => el.classList.add("go"));
  return (
    <h2 ref={ref} id="story-h" aria-label="From research to product" className="story-title text-section">
      <span aria-hidden="true">From <span className="on-note">research</span> to <span className="p2p"><span className="on-note">product</span><span>product</span></span></span>
    </h2>
  );
}

/** About's one big moment: five stops on one line that draws itself with the scroll. */
export function StoryLine() {
  const line = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const el = line.current!, stops = [...el.children] as HTMLElement[];
    if (reducedMotion()) return;
    const stop = onScrollNear(el, (_, h) => {
      const read = h * 0.62 - el.getBoundingClientRect().top, tops = stops.map((s) => s.offsetTop);
      stops.forEach((s, i) => {
        if (i < stops.length - 1) s.style.setProperty("--s", clamp01((read - tops[i]) / (tops[i + 1] - tops[i])).toFixed(3));
        s.toggleAttribute("data-ahead", tops[i] > read);
      });
    });
    return () => { stop(); stops.forEach((s) => { s.style.removeProperty("--s"); s.removeAttribute("data-ahead"); }); };
  }, []);
  return (
    <section aria-labelledby="story-h" id="story" data-testid="about-story">
      <StoryTitle />
      <ol ref={line} className="story-line" data-testid="story-line">
        {STORY.map((p, i) => (
          <li key={p.id} data-testid="story-stop">
            <p className="text-small text-muted">{p.when}</p>
            <div>
              <h3 className="text-card">{i === STORY.length - 1 ? <Marker>{p.title}</Marker> : p.title}</h3>
              <p className="mt-2 max-w-[60ch] text-lead text-ink-soft">{p.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
