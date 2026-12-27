import { useRef, type CSSProperties } from "react";
import { LABELS, type ProofLabel } from "~/content/proof";
import { useOnView } from "~/motion/effects";

/** Where a dot waits before it joins its group: the same place on every visit, spread over the whole row. */
const from = (i: number) => ({ "--x": `${((i * 197) % 101) - 50}cqw`, "--y": `${(((i * 73) % 61) - 30) * 4}px`, "--d": `${(i * 37) % 420}ms` }) as CSSProperties;

/** Proof's one big moment: one dot for each claim, and all of them gather into their four groups. */
export function ProofDots({ order, all }: { order: ProofLabel[]; all: Record<ProofLabel, number> }) {
  const ref = useRef<HTMLDListElement>(null);
  useOnView(ref, (el) => el.classList.add("go"), false, true);
  return (
    <dl ref={ref} className="proof-dots" data-testid="proof-counts">
      {order.map((l, g) => {
        const before = order.slice(0, g).reduce((n, x) => n + all[x], 0);
        return (
          <div key={l}>
            <dt className="font-semibold">{LABELS[l].name}</dt>
            <dd className="mt-2 text-number tabular-nums" data-label-count={l}>{all[l]}</dd>
            <dd className="dots" data-dots={l} aria-hidden="true">{Array.from({ length: all[l] }, (_, i) => <i key={i} className={`proof-glyph proof-glyph--${l}`} style={from(before + i)} />)}</dd>
            <dd className="mt-4 text-small text-muted">{LABELS[l].meaning}</dd>
          </div>
        );
      })}
    </dl>
  );
}
