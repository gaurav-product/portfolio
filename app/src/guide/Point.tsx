import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router";
import { LABELS, proof, proofHref } from "~/content/proof";
import { placeOf } from "~/content/proof-places";
import { ProofGlyph } from "~/components/Proof";
import { reducedMotion } from "~/motion/scroll";
import { LinkChip } from "./ReplyParts";
import { findClaim, linesOf } from "./sentence";
import { textIn } from "./textIn";

const bare = (p: string) => p.split("#")[0].replace(/(.)\/+$/, "$1");
interface Line { left: number; top: number; width: number }

/**
 * OS shows a proof where it is written: he opens the page, scrolls to the sentence, draws the green line under it and
 * stands beside it. A small bar says the label, what the proof does not show, and opens it. He never stands on words:
 * when there is no free place beside the sentence, he waits inside the bar. The quick tour puts its own words in the bar.
 */
export default function Point({ id, host, onDone, label = "OS shows the proof", line = "The line on this page", onReady, children }: {
  id: string; host: RefObject<HTMLElement | null>; onDone: () => void; label?: string; line?: string; onReady?: () => void; children?: (done: () => void) => ReactNode;
}) {
  const p = proof(id), place = placeOf(id), at = useLocation(), go = useNavigate();
  const bar = useRef<HTMLDivElement>(null), range = useRef<Range | null>(null), mark = useRef<HTMLElement | null>(null);
  const [lines, setLines] = useState<Line[]>([]), [inBar, setInBar] = useState(true), [said, setSaid] = useState("");
  const here = bare(at.pathname) === bare(place), arrived = useRef(false);

  useEffect(() => { if (!here) { if (arrived.current) onDone(); else go(place); } else arrived.current = true; }, [here, place, go, onDone]);
  useEffect(() => { bar.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => {
    const on = (e: KeyboardEvent) => { if (e.key === "Escape" && !e.defaultPrevented) done(); };
    addEventListener("keydown", on); return () => removeEventListener("keydown", on);
  });
  const done = () => { (mark.current?.closest("button") ?? document.getElementById("main"))?.focus({ preventScroll: true }); onDone(); };

  useEffect(() => {
    if (!here) return;
    let on = true, tries = 0, raf = 0, wait: ReturnType<typeof setTimeout>, quiet: ReturnType<typeof setTimeout> | undefined, spot: { dx: number; dy: number } | null = null;
    const find = (): Range | null => {
      const row = place.startsWith("/proof#") && document.getElementById(place.split("#")[1])?.querySelector("th");
      if (row) { const r = document.createRange(); r.selectNodeContents(row); return r; }
      const at = findClaim(id, p.claim);
      if (!at) return null;
      for (let d = at.mark.closest("details"); d; d = d.parentElement!.closest("details")) d.open = true;
      if (linesOf(at.range).length) { mark.current = at.mark; return at.range; }
      return null;
    };
    /** Where the ball stands: beside the sentence if that place is free, else in the bar. `again` looks for a new place. */
    const stand = (again: boolean) => {
      const h = host.current, r = range.current, b = bar.current?.getBoundingClientRect();
      if (!h || !b) return;
      const own = h.getBoundingClientRect(), size = own.width, rows = r ? linesOf(r) : [], first = rows[0], last = rows.at(-1);
      const free = (x: number, y: number) => x >= 8 && x + size <= innerWidth - 8 && y >= 64 && y + size <= b.top - 8
        && !textIn({ left: x - 4, right: x + size + 4, top: y - 4, bottom: y + size + 4 }, h);
      if (first && last && (again || spot)) {
        const right = Math.max(last.right, mark.current?.getBoundingClientRect().right ?? 0) + 14, mid = (last.top + last.bottom - size) / 2, wide = Math.max(...rows.map((l) => l.right)) + 14;
        const tries = [[right, mid], [wide, (first.top + last.bottom - size) / 2], [first.left - size - 14, (first.top + first.bottom - size) / 2],
          [last.left, last.bottom + 12], [last.right - size, last.bottom + 12], [first.left, first.top - size - 12], [first.right - size, first.top - size - 12], [innerWidth - size - 12, first.top - size - 12], [innerWidth - size - 12, last.bottom + 12]];
        if (again) { const t = tries.find(([x, y]) => free(x, y)); spot = t ? { dx: t[0] - last.left, dy: t[1] - last.top } : null; }
      } else spot = null;
      const x = spot && last ? last.left + spot.dx : b.left + 12, y = spot && last ? last.top + spot.dy : b.top + 12;
      setInBar(!spot);
      h.style.setProperty("--px", `${Math.round(x - own.left)}px`); h.style.setProperty("--py", `${Math.round(y - own.top)}px`);
    };
    const draw = () => { if (range.current) setLines(linesOf(range.current).map((l) => ({ left: l.left + scrollX, top: l.bottom + scrollY - 3, width: l.right - l.left }))); };
    const settle = () => { clearTimeout(quiet); quiet = setTimeout(() => { host.current?.removeAttribute("data-moving"); stand(true); }, 180); };
    const onScroll = () => { host.current?.setAttribute("data-moving", ""); if (!raf) raf = requestAnimationFrame(() => { raf = 0; stand(false); }); settle(); };
    const onSize = () => { draw(); settle(); };
    const start = () => {
      if (!on) return;
      const r = find();
      if (!r) { if (tries++ < 60) wait = setTimeout(start, 80); else { stand(false); setSaid(""); onReady?.(); } return; }
      range.current = r; setSaid(r.toString().trim());
      const rows = linesOf(r), top = (rows[0].top + rows.at(-1)!.bottom) / 2 + scrollY - (bar.current?.getBoundingClientRect().top ?? innerHeight) / 2;
      scrollTo({ top: Math.max(0, top), behavior: reducedMotion() || Math.abs(top - scrollY) > innerHeight * 3 ? "auto" : "smooth" });
      draw(); settle(); onReady?.();
    };
    range.current = null; setLines([]); stand(false);
    wait = setTimeout(start, 120); // the new page puts itself at its top first
    addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", onSize);
    const size = new ResizeObserver(onSize); size.observe(document.body);
    return () => { on = false; clearTimeout(wait); clearTimeout(quiet); cancelAnimationFrame(raf); size.disconnect(); removeEventListener("scroll", onScroll); removeEventListener("resize", onSize); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [here, id, p.claim, place, host]);
  useLayoutEffect(() => { const h = host.current; return () => { h?.style.removeProperty("--px"); h?.style.removeProperty("--py"); h?.removeAttribute("data-moving"); }; }, [host]);

  return createPortal(
    <>
      <div aria-hidden="true" data-testid="oz-green">{lines.map((l, i) => <i key={`${i}-${lines.length}`} className="os-green" style={{ left: l.left, top: l.top, width: l.width, animationDelay: `${0.45 + i * 0.35}s` }} />)}</div>
      <div ref={bar} role="region" aria-label={label} aria-describedby="oz-bar-says" tabIndex={-1} className="os-bar glass" data-ball={inBar ? "" : undefined} data-testid="oz-bar">
        {children ? <>{children(done)}{said && <p className="sr-only">{line}: {said}</p>}</> : <><div id="oz-bar-says">
          <p className="flex items-center gap-2 text-small font-semibold text-ink"><ProofGlyph label={p.label} /><span className="whitespace-nowrap">{LABELS[p.label].name}</span></p>
          {p.source && <p className="text-small text-muted">{p.source}</p>}
          {said && <p className="sr-only">{line}: {said}</p>}
          <p className="mt-1 text-small text-ink">What it doesn't show: {p.limit}</p>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {p.href && <LinkChip link={{ label: "Open the proof", to: proofHref(p.href) }} />}
          <button type="button" className="os-chip" onClick={done}>Done</button>
        </div></>}
      </div>
    </>, document.body);
}
