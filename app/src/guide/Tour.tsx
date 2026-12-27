import { useEffect, useMemo, useState, type RefObject } from "react";
import { proof } from "~/content/proof";
import { ProofGlyph } from "~/components/Proof";
import { reducedMotion } from "~/motion/scroll";
import { useGuide, type ChatTurn } from "./GuideRoot";
import { SPEECH_TAG, type Reply } from "./lang";
import { L } from "./brain/words";
import { browserTTS } from "./voice/tts";
import { TOUR_STOPS } from "./tour";
import { count, FINISH, LABEL_SAYS, LAST, NEXT, SAYS, STOP, THE_LINE } from "./tour-words";
import { afterTour, tourButton } from "./suggest";
import Point from "./Point";

/** How long a stop stays when he does not speak, and the breath after he has spoken. */
const READ_MS = 9000, BREATH_MS = 700;

/** One stop: he stands beside the sentence and explains it. Next, Stop, or it moves on by itself. It waits while the
 *  pointer or the keyboard is on the bar, while the tab is hidden, and always when the visitor prefers less motion. */
export default function Tour({ step, r, host, onStep, onStop, onFinish }: {
  step: number; /** the language the tour was asked for in */ r: Reply; host: RefObject<HTMLElement | null>; onStep: (n: number) => void; onStop: () => void; onFinish: (turn: ChatTurn) => void;
}) {
  const { sound, rate } = useGuide(), id = TOUR_STOPS[step], p = proof(id), last = step === TOUR_STOPS.length - 1;
  const n = L(...count(step + 1, TOUR_STOPS.length), r), says = L(...SAYS[id], r), tts = useMemo(() => browserTTS(), []);
  const [ready, setReady] = useState(false), [wait, setWait] = useState<number | null>(null);
  const [near, setNear] = useState(false), [keys, setKeys] = useState(false), [away, setAway] = useState(false);

  const next = () => {
    tts.stop();
    if (!last) { onStep(step + 1); return; }
    const text = L(...LAST, r);
    onFinish({ id: Date.now(), role: "guide", text, reply: { text, speech: text, lang: r, kind: "answer", links: [], source: "local", topic: "tour", next: afterTour(r) } });
  };

  useEffect(() => {
    if (!ready) return;
    if (!sound || !tts.supported) { setWait(READ_MS); return; }
    tts.speak(says, SPEECH_TAG[r], rate, { onBoundary: () => dispatchEvent(new Event("oz:word")), onEnd: () => setWait(BREATH_MS), onError: () => setWait(READ_MS) });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);
  useEffect(() => () => tts.stop(), [tts]);
  useEffect(() => {
    const on = () => { setAway(document.hidden); if (document.hidden) { tts.stop(); setWait(READ_MS); } };
    document.addEventListener("visibilitychange", on); return () => document.removeEventListener("visibilitychange", on);
  }, [tts]);
  useEffect(() => {
    if (!ready || wait === null || near || keys || away || reducedMotion()) return;
    const t = setTimeout(next, wait); return () => clearTimeout(t);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, wait, near, keys, away]);

  return (
    <Point id={id} host={host} label={`${tourButton(r)}, ${n}`} line={L(...THE_LINE, r)} onReady={() => setReady(true)} onDone={onStop}>
      {(done) => (
        <div data-testid="oz-tour" lang={r === "hi" ? "hi" : undefined} onPointerEnter={(e) => e.pointerType === "mouse" && setNear(true)} onPointerLeave={() => setNear(false)}
          onFocus={(e) => setKeys(e.target.matches("button:focus-visible"))} onBlur={() => setKeys(false)}>
          <div id="oz-bar-says">
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-small text-muted">
              <span className="os-dots" aria-hidden="true">{TOUR_STOPS.map((s, i) => <i key={s} data-on={i <= step ? "" : undefined} />)}</span>
              <span className="whitespace-nowrap">{n}</span>
              <span className="inline-flex items-center gap-2 whitespace-nowrap"><ProofGlyph label={p.label} />{L(...LABEL_SAYS[p.label], r)}</span>
            </p>
            <p className="mt-2 text-body text-ink">{says}</p>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="os-chip os-main" onClick={next}>{L(...(last ? FINISH : NEXT), r)}</button>
            <button type="button" className="os-chip" onClick={done}>{L(...STOP, r)}</button>
          </div>
        </div>
      )}
    </Point>
  );
}
