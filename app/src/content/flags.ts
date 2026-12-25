/** Site switches. One place, so a change is one line. */

/** The 45-second intro film. Off: its voiceover calls Gaurav an APM, which is a role he is applying for.
 *  Off removes the opening film and the homepage film section; the file stays in public/media.
 *  Turn on only with a new film (NEW_INTRO_FILM). */
export const INTRO_FILM_ENABLED = false;

/** The site's look (design add-on STOP): "paper" (research on paper, products on black) or "dark" (the
 *  older all-black plan with the new fonts). Set at build time with VITE_LOOK, so both can be built and
 *  compared; nothing switches it in the browser. Keep one once Gaurav has chosen. */
export const LOOK: "paper" | "dark" = import.meta.env.VITE_LOOK === "dark" ? "dark" : "paper";
