/** Site switches. One place, so a change is one line. */

/** The 45-second intro film. Off: its voiceover calls Gaurav an APM, which is a role he is applying for.
 *  Off removes the opening film and the homepage film section; the file stays in public/media.
 *  Turn on only with a new film (NEW_INTRO_FILM). */
export const INTRO_FILM_ENABLED = false;

/** The site's look: paper first, chosen by Gaurav at the design STOP (25 Dec 2026). Research and reading
 *  pages are paper; product pages and sections are black (see lib/tone.ts). */
export const LOOK = "paper" as const;
