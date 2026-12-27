/** CareConnect's automated tests, counted by running them. The one place this number lives: every page, the CV
 *  and Oz read it from here. Re-run and update the date when the CareConnect repository changes. */
export const CARECONNECT_TESTS = {
  unit: 86, // unit and integration (vitest): `npm test`
  e2e: 72, // end-to-end in a browser (Playwright, phone and tablet sizes): `npm run test:e2e`
  checked: "27 Dec 2026",
  commit: "8cc0c4a",
} as const;

export const careconnectTestTotal = CARECONNECT_TESTS.unit + CARECONNECT_TESTS.e2e;

/** "158 automated tests (86 unit and integration, 72 end-to-end), all passing on 27 Dec 2026" */
export const careconnectTestsLine =
  `${careconnectTestTotal} automated tests (${CARECONNECT_TESTS.unit} unit and integration, ${CARECONNECT_TESTS.e2e} end-to-end), all passing on ${CARECONNECT_TESTS.checked}`;
