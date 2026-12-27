import { asset } from "~/lib/meta";

/** The picture beside a page's title: one paper object without a background, one for each light
 *  (scripts/build-paper-scenes.mjs). Decorative: the title and the text carry the meaning. */
export type SceneId = "ai-lab" | "experience" | "research" | "contact";

/** Two pictures, and only the one for the page's light is shown and loaded (look.css). */
export function ByLight({ src, width, height, className, first }: { src: (light: "light" | "dark") => string; width: number; height: number; className?: string; /** on the first screen: shown together with the words */ first?: boolean }) {
  return (["light", "dark"] as const).map((t) => (
    <img key={t} data-for={t} src={asset(src(t))} width={width} height={height} alt="" loading="lazy" decoding={first ? "sync" : "async"} className={className} />
  ));
}

export function PaperScene({ id }: { id: SceneId }) {
  return <div aria-hidden="true" className="hero-scene" data-testid="hero-scene"><ByLight src={(t) => `/scenes/${id}-${t}.webp`} width={1200} height={900} first /></div>;
}
