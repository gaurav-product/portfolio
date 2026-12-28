import { useEffect, useRef, type CSSProperties } from "react";
import { studyByDay } from "~/content/corpus";
import type { CardColor } from "~/content/project-color";
import { onScrollFrame, reducedMotion } from "~/motion/scroll";

/** Four of the ninety, one from each of four topics (three on a phone, so each name can be read whole). Names, days and topics come from the studies themselves. */
const HAND: [number, CardColor][] = [[1, "sage"], [12, "sand"], [43, "lilac"], [84, "mist"]];

/** How far the hand is open: 1 at the top of the page, almost closed once the title has gone. */
export const handPose = (y: number, h: number) => 0.12 + 0.88 * (1 - Math.min(1, Math.max(0, y / (h * 0.6))));

/** The picture of the Case studies page: covers spread like a hand of cards that comes back together as you scroll. Only a
 *  picture: the same studies are in the list below. With reduced motion, or no scripts, it stays open. */
export function StudyHand() {
  const ref = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion()) return;
    return onScrollFrame((y, h) => el.style.setProperty("--open", handPose(y, h).toFixed(3)));
  }, []);
  return (
    <ul ref={ref} aria-hidden="true" className="study-hand" data-testid="study-hand" data-proof-skip>
      {HAND.map(([day, color], i) => {
        const s = studyByDay(day)!;
        return (
          <li key={day} className="color-card" data-color={color} style={{ "--at": i - 1.5 } as CSSProperties}>
            <span className="text-small">Day {day}</span><b className="text-card">{s.company}</b><span className="text-small">{s.category}</span>
          </li>
        );
      })}
    </ul>
  );
}
