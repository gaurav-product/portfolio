import { useEffect, useRef, useState } from "react";
import { proofsAt, wholeWords } from "./sentence";

export interface Picked { text: string; proof: string[] }
interface Spot { picked: string; range: Range; left: number; top: number }

/** "Ask OS about this": a small button under words a visitor selects on the page. Loaded at the first selection. */
export default function AskLine({ onAsk }: { onAsk: (p: Picked) => void }) {
  const [spot, setSpot] = useState<Spot | null>(null), pressed = useRef(false);
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const look = () => {
      const s = getSelection(), picked = s?.toString().replace(/\s+/g, " ").trim() ?? "", range = s?.rangeCount ? s.getRangeAt(0) : null;
      const at = range && (range.commonAncestorContainer instanceof Element ? range.commonAncestorContainer : range.commonAncestorContainer.parentElement);
      if (!range || picked.length < 4 || picked.length > 400 || !at?.closest("main") || at.closest("input,textarea,[popover],.oz-panel")) { if (!pressed.current) setSpot(null); return; }
      const box = range.getClientRects(), last = box[box.length - 1];
      if (!last) return;
      const below = last.bottom + 10, room = below + 60 < innerHeight;
      const whole = wholeWords(range, s!.toString());
      setSpot({ picked: whole.text, range: whole.range, left: Math.max(10, Math.min(innerWidth - 200, last.left)) + scrollX, top: (room ? below : Math.max(8, box[0].top - 54)) + scrollY });
    };
    const on = () => { clearTimeout(t); t = setTimeout(look, 160); };
    document.addEventListener("selectionchange", on); on();
    return () => { clearTimeout(t); document.removeEventListener("selectionchange", on); };
  }, []);
  if (!spot) return null;
  return (
    <button type="button" className="os-chip os-main os-line-ask" style={{ left: spot.left, top: spot.top }} data-testid="oz-line"
      onPointerDown={(e) => { e.preventDefault(); pressed.current = true; }} onPointerCancel={() => { pressed.current = false; }}
      onClick={() => { pressed.current = false; const proof = proofsAt(spot.range); getSelection()?.removeAllRanges(); setSpot(null); onAsk({ text: spot.picked, proof }); }}>
      Ask OS about this
    </button>
  );
}
