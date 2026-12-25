import { asset } from "~/lib/meta";

/** Still pictures of the paper scene (scripts/build-paper-scenes.mjs): a paper object on the page's own
 *  paper, light from the upper right. Decorative: the page's title and text carry the meaning. */
export type SceneId = "work" | "experience" | "research" | "ai-lab" | "contact" | "try";

const src = (id: SceneId, name: string, ext: "avif" | "webp") => asset(`/scenes/${id}-${name}.${ext}`);

/** Desktop: the object in the right 45% of a 16:9 frame whose left edge is plain paper. */
export function PaperSceneWide({ id }: { id: SceneId }) {
  const set = (ext: "avif" | "webp") => `${src(id, "800", ext)} 800w, ${src(id, "1600", ext)} 1600w`;
  return (
    <picture>
      <source type="image/avif" srcSet={set("avif")} sizes="100vw" />
      <img src={src(id, "1600", "webp")} srcSet={set("webp")} sizes="100vw" width={1600} height={900} alt="" aria-hidden
        loading="eager" decoding="async" className="block h-full w-full object-cover object-right" />
    </picture>
  );
}

/** Phones: a short crop of the object, above the title. */
export function PaperScenePhone({ id }: { id: SceneId }) {
  return (
    <picture>
      <source type="image/avif" srcSet={src(id, "phone-800", "avif")} />
      <img src={src(id, "phone-800", "webp")} width={800} height={320} alt="" aria-hidden loading="eager" decoding="async"
        className="block h-full w-full object-cover" />
    </picture>
  );
}
