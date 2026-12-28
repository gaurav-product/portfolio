# One solar system on /playground

Goal: the Playground is one place, a solar system you travel through by scrolling. It replaces the project worlds, the 3D city and its six districts, the Teardown workshop, the old guided tour and the ideas' worlds.
Not in this plan: deleting the old rooms' code, pictures or packages (that needs a yes), and any change to a project's facts.
Branch: `feat/solar-system`, local.

| Task | Files | Test first | Done when |
| --- | --- | --- | --- |
| 1. The page and its words, one still picture per stop | `src/content/stops.ts`, `src/components/solar/*`, `src/solar.css`, `scripts/build-solar-stills.mjs` | `tests/unit/solar-system.test.ts`: eleven stops, names, statuses and links from the content files | the page reads whole without JavaScript |
| 2. The scene, loaded only here, after the words | `src/system/*`, `public/solar/*` | counts: 8 planets, 90 lights, 21 rocks; the camera never flies through a planet | Home and AI load none of it |
| 3. Scroll, stops, dots, drag, lights, keyboard | `src/components/solar/use-space.ts`, `src/system/hands.ts` | `tests/e2e/solar.spec.ts` | each stop has its own link; arrows and Page keys move between stops |
| 4. Old addresses, links, search, OS | `src/content/moved.ts`, `src/routes.ts`, `src/lib/search.ts`, `src/guide/*` | `tests/unit/old-3d.test.ts` | every old address opens the right page, and nothing links to a room |
| 5. Phones, less motion, weak devices | the same files | sizes 360 to 1920 px and a phone sideways; 20 visits give the memory back | the full suite passes |

Where the six districts go: Product Leadership → Product thinking. HealthTech Innovation → Work, filtered to health. AI & Safety Lab → AI. Research & Analytics → Case studies. Professional Experience → Experience. Knowledge & Headquarters → About.

Risk: 3D is slow on weak devices. The page then keeps its still pictures, draws fewer pixels, and rests after 40 seconds without a touch.
The browser tests of the old rooms are kept in `app/tests/old-3d/`. They don't run, because no address opens a room.
