import { useEffect, useMemo, useState, type RefObject } from "react";
import { LABELS, proof } from "~/content/proof";
import { ProofGlyph } from "~/components/Proof";
import { reducedMotion } from "~/motion/scroll";
import { useGuide, type ChatTurn } from "./GuideRoot";
import { replyLang, SPEECH_TAG } from "./lang";
import { L } from "./brain/words";
import { browserTTS } from "./voice/tts";
import { TOUR_STOPS } from "./tour";
import Point from "./Point";

/** What he says at each stop: English, Hinglish, Hindi. Only facts that the proof entry of the stop holds. */
const SAYS: Record<(typeof TOUR_STOPS)[number], [string, string, string]> = {
  "cc-pivot": [
    "He starts with research. Here it rejected his own first idea, so he built something else.",
    "Woh research se shuru karte hain. Yahan research ne unka apna pehla idea galat bataya, isliye unhone kuch aur banaya.",
    "वे रिसर्च से शुरू करते हैं। यहाँ रिसर्च ने उनका अपना पहला आइडिया ग़लत बताया, इसलिए उन्होंने कुछ और बनाया।"],
  "gg-heldout": [
    "He tests honestly. The tuned tests gave 100%. New questions gave 88%, then 75%, and he shows all three.",
    "Woh imaandaari se test karte hain. Tuned tests mein 100% aaya. Naye sawaalon par 88%, phir 75%, aur woh teeno dikhate hain.",
    "वे ईमानदारी से जाँचते हैं। ट्यून किए टेस्ट में 100% आया। नए सवालों पर 88%, फिर 75%, और वे तीनों दिखाते हैं।"],
  "sb-scenarios": [
    "He checks what AI says about wellness, with 160 public test scenarios.",
    "AI wellness ke baare mein kya kehta hai, woh use 160 public test scenarios se jaanchte hain.",
    "AI वेलनेस के बारे में क्या कहता है, वे इसे 160 सार्वजनिक टेस्ट से जाँचते हैं।"],
  "role-ask": [
    "He has done this in a job too: product, research and analysis at Adhyatm Sadhna Kendra.",
    "Yeh kaam unhone naukri mein bhi kiya hai: product, research aur analysis, Adhyatm Sadhna Kendra mein.",
    "यह काम उन्होंने नौकरी में भी किया है: प्रोडक्ट, रिसर्च और एनालिसिस, अध्यात्म साधना केंद्र में।"],
};
/** How long a stop stays when he does not speak, and the breath after he has spoken. */
const READ_MS = 9000, BREATH_MS = 700;

/** One stop: he stands beside the sentence and explains it. Next, Stop, or it moves on by itself. It waits while the
 *  pointer or the keyboard is on the bar, while the tab is hidden, and always when the visitor prefers less motion. */
export default function Tour({ step, host, onStep, onStop, onFinish }: {
  step: number; host: RefObject<HTMLElement | null>; onStep: (n: number) => void; onStop: () => void; onFinish: (turn: ChatTurn) => void;
}) {
  const { lang, sound, rate } = useGuide(), r = replyLang("", lang), id = TOUR_STOPS[step], p = proof(id), last = step === TOUR_STOPS.length - 1;
  const says = L(...SAYS[id], r), tts = useMemo(() => browserTTS(), []);
  const [ready, setReady] = useState(false), [wait, setWait] = useState<number | null>(null);
  const [near, setNear] = useState(false), [keys, setKeys] = useState(false), [away, setAway] = useState(false);

  const next = () => {
    tts.stop();
    if (!last) { onStep(step + 1); return; }
    const text = L("That's Gaurav in four stops. What next?", "Yeh the Gaurav, chaar stops mein. Ab kya dekhna hai?", "ये थे गौरव, चार पड़ावों में। अब क्या देखना है?", r);
    onFinish({ id: Date.now(), role: "guide", text, reply: { text, speech: text, lang: r, kind: "answer", links: [], source: "local", topic: "tour", next: ["Match a job", "What can't he do yet?", "Write to Gaurav"] } });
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
    <Point id={id} host={host} label={`Quick tour, ${step + 1} of ${TOUR_STOPS.length}`} onReady={() => setReady(true)} onDone={onStop}>
      {(done) => (
        <div data-testid="oz-tour" onPointerEnter={(e) => e.pointerType === "mouse" && setNear(true)} onPointerLeave={() => setNear(false)}
          onFocus={(e) => setKeys(e.target.matches("button:focus-visible"))} onBlur={() => setKeys(false)}>
          <div id="oz-bar-says">
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-small text-muted">
              <span className="os-dots" aria-hidden="true">{TOUR_STOPS.map((s, i) => <i key={s} data-on={i <= step ? "" : undefined} />)}</span>
              <span className="whitespace-nowrap">{step + 1} of {TOUR_STOPS.length}</span>
              <span className="inline-flex items-center gap-2 whitespace-nowrap"><ProofGlyph label={p.label} />{LABELS[p.label].name}</span>
            </p>
            <p className="mt-2 text-body text-ink" lang={r === "hi" ? "hi" : undefined}>{says}</p>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="os-chip os-main" onClick={next}>{last ? "Finish" : "Next"}</button>
            <button type="button" className="os-chip" onClick={done}>Stop</button>
          </div>
        </div>
      )}
    </Point>
  );
}
