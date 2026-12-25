import { cinematic } from "~/content/cinematic";
import { asset } from "~/lib/meta";
import { cx } from "./ui";

/** Responsive cinematic illustration at its original aspect ratio.
 *  decorative → alt="" (used as a backdrop behind real HTML text).
 *  tag → shows "Illustration" so it is never mistaken for a screenshot. */
export function CinematicImage({ id, className = "", decorative = false, tag = false, priority = false, sizes = "100vw", imgClassName = "" }:
  { id: string; className?: string; decorative?: boolean; tag?: boolean; priority?: boolean; sizes?: string; imgClassName?: string }) {
  const c = cinematic(id);
  const set = (m: Record<string, { file: string }>) => Object.entries(m).map(([w, f]) => `${asset(f.file)} ${w}w`).join(", ");
  return (
    <span className={cx("relative block", className)} data-cinematic={id}>
      {/* AVIF first (≈40 % smaller), WebP for browsers without AVIF */}
      <picture>
        {c.avif && <source type="image/avif" srcSet={set(c.avif)} sizes={sizes} />}
        <img src={asset(c.sizes["960"].file)} srcSet={set(c.sizes)} sizes={sizes} width={c.width} height={c.height}
          alt={decorative ? "" : `${c.alt} (Illustration)`} aria-hidden={decorative || undefined}
          loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} decoding={priority ? "sync" : "async"}
          className={cx("block h-auto w-full", imgClassName)} />
      </picture>
      {tag && <span className="pointer-events-none absolute bottom-2 right-2 rounded-md bg-black/60 px-2 py-0.5 tabular-nums text-sm text-white/80">Illustration</span>}
    </span>
  );
}

/** Header art for a page. The dark 3D renders do not sit on paper (design add-on: pages without their own
 *  paper object get paper and light only), so this gives no picture; pages with an object pass `scene`. */
export function heroArt(_id: string): { backdrop?: React.ReactNode; mobileArt?: React.ReactNode } {
  return {};
}
