import { useRef, type CSSProperties } from "react";
import { experience, learningByBuilding } from "~/content/experience";
import { useOnView } from "~/motion/effects";

const month = (iso: string) => { const [y, m] = iso.split("-").map(Number); return y * 12 + m; };
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const said = (iso: string) => `${MONTHS[Number(iso.slice(5)) - 1]} ${iso.slice(0, 4)}`;

const OWN_WORK = "2026-03", END = "2026-12"; // the end of the line is "today": the month this page was written
const STOPS = [
  ...[...experience].reverse().map((r) => ({ id: r.id, start: r.start, name: r.role, where: r.employer })),
  { id: "own", start: OWN_WORK, name: learningByBuilding.title, where: learningByBuilding.label },
];
const first = month(STOPS[0].start), all = month(END) - first;

/** Experience's one big moment: the line draws itself from my first role to today. On a wide screen the distances are
 *  the real ones, in months; the names take turns above and below it. */
export function CareerLine() {
  const ref = useRef<HTMLDivElement>(null);
  useOnView(ref, (el) => el.classList.add("go"), false, true);
  return (
    <div ref={ref} className="career">
      <ol>
        {STOPS.map((s) => (
          <li key={s.id} data-testid="career-stop" style={{ "--at": (month(s.start) - first) / all } as CSSProperties}>
            <span className="block text-small text-muted">{said(s.start)}</span>
            <span className="mt-1 block font-semibold">{s.name}</span>
            <span className="block text-small text-muted">{s.where}</span>
          </li>
        ))}
      </ol>
      <span className="career-today text-small font-semibold">Today</span>
    </div>
  );
}
