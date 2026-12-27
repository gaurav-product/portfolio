import type { Light } from "../system/planets";
import { studyTitle } from "../lib/study-title";
import names from "../data/generated/study-names.json";

/** The 90 studies as the Earth's lights: the day, the name a visitor reads, and the topic that gives the colour. */
export const studyLights: Light[] = names.map((s) => {
  const title = studyTitle(s);
  return { day: s.day, name: title ? `${s.company}: ${title}` : s.company, topic: s.category };
});
