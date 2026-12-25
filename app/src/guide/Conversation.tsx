import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link, useNavigate } from "react-router";
import { useGuide, type ChatTurn } from "./GuideRoot";
import { replyLang, SPEECH_TAG, LISTEN_TAG } from "./lang";
import { localBrain, GREETING } from "./brain/local";
import { remoteBrain, GUIDE_API_URL } from "./brain/remote";
import type { AiChoice, GuideReply, Turn } from "./brain/types";
import type { OzContext } from "./Oz";
import { browserTTS } from "./voice/tts";
import { browserSTT } from "./voice/stt";
import { Icon } from "~/components/Icon";
import { cx } from "~/components/ui";
import { track } from "~/lib/analytics";

/* ---------------------------------------------------------------------------
   The one conversation with Oz. The floating panel (GuidePanel) and the Ask
   page both render it, so there is a single brain, a single history and a
   single set of rules. Every expression Oz shows comes from an event sent to
   the guide state machine here (TYPING, ASK, ANSWER, SPEECH_*, OPENED, ...).
--------------------------------------------------------------------------- */

const PROMPTS = ["Explore Gaurav's projects", "Tell me about his product experience", "Show me his AI work", "I'm a recruiter"];
const RATES = [{ v: 0.85, label: "Slow" }, { v: 1, label: "Normal" }, { v: 1.15, label: "Fast" }];
const MAX = 500;
const voiceCount = () => (typeof window !== "undefined" && "speechSynthesis" in window ? window.speechSynthesis.getVoices().length : 0);
/** Every Oz on the page lip-syncs together (the panel's, or the large one on the Ask page). */
const ozSvgs = () => (typeof document === "undefined" ? [] : Array.from(document.querySelectorAll<SVGSVGElement>("svg.oz")));
/** What Oz holds while he talks about a reply: a flag for a page he opened, a screen for a live product. */
const contextFor = (r: GuideReply): OzContext =>
  r.navigate ? "page" : r.links.some((l) => /^https?:/.test(l.to) && !/linkedin|github\.com|mailto/i.test(l.to)) ? "product" : r.links.length ? "link" : null;

/** Oz points at the button he is talking about: his right arm turns towards it and his eyes follow (once per answer, no loop). */
function aimAt(target: Element | null) {
  ozSvgs().forEach((svg) => {
    if (!target) { svg.style.removeProperty("--aim"); return; }
    const r = svg.getBoundingClientRect(), t = target.getBoundingClientRect();
    if (!r.width || !t.width) return;
    const sx = r.left + r.width * 0.77, sy = r.top + r.height * 0.64; // his right shoulder (154, 153 in the 200 × 240 drawing)
    const tx = t.left + t.width / 2, ty = t.top + t.height / 2;
    const deg = (Math.atan2(ty - sy, tx - sx) * 180) / Math.PI + 26.6; // the pointing arm rests at about -26.6°
    svg.style.setProperty("--aim", `${Math.max(-70, Math.min(80, deg)).toFixed(1)}deg`);
    const ex = tx - (r.left + r.width / 2), ey = ty - (r.top + r.height * 0.42), d = Math.hypot(ex, ey) || 1;
    svg.style.setProperty("--ex", (ex / d).toFixed(2)); svg.style.setProperty("--ey", (ey / d).toFixed(2));
  });
}

export function Conversation({ variant, stage, autoFocus = false }: {
  variant: "panel" | "page";
  /** the large Oz on the Ask page: beside the conversation on wide screens, above the question box on phones */
  stage?: ReactNode;
  autoFocus?: boolean;
}) {
  const { state, send, turns, setTurns, lang, sound, setSound, ai, setAi, setOzContext } = useGuide();
  const navigate = useNavigate();
  const tts = useMemo(() => browserTTS(), []);
  const stt = useMemo(() => browserSTT(), []);
  const brain = useMemo(() => (GUIDE_API_URL ? remoteBrain() : localBrain), []);
  const [draft, setDraft] = useState("");
  const [rate, setRate] = useState(1);
  const [error, setError] = useState("");
  const [speakingId, setSpeakingId] = useState<number | null>(null);
  const [listening, setListening] = useState(false);
  const [keyboard, setKeyboard] = useState(false);
  // voice support is only known in the browser: read it after mount so the prerendered page and the first render match
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
    // a question typed before the app loaded (kept by OZ_EARLY_SCRIPT): put it back in the box
    const w = window as unknown as { __ozReady?: boolean; __ozEarlyDraft?: string };
    w.__ozReady = true;
    if (w.__ozEarlyDraft?.trim()) { setDraft(w.__ozEarlyDraft); send({ type: "TYPING" }); }
    w.__ozEarlyDraft = undefined;
  }, [send]);
  const canListen = mounted && stt.supported;
  const input = useRef<HTMLTextAreaElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const settleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inflight = useRef<AbortController | null>(null);

  const settleSoon = useCallback((ms = 2200) => {
    if (settleTimer.current) clearTimeout(settleTimer.current);
    settleTimer.current = setTimeout(() => send({ type: "SETTLE" }), ms);
  }, [send]);

  /* lip-sync: word boundaries pop the mouth open; without boundary events a CSS loop runs while audio plays */
  const mouthDecay = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pulseMouth = () => {
    const open = (0.75 + Math.random() * 0.25).toFixed(2);
    ozSvgs().forEach((svg) => { svg.dataset.lipsync = "boundary"; svg.style.setProperty("--mouth", open); });
    if (mouthDecay.current) clearTimeout(mouthDecay.current);
    mouthDecay.current = setTimeout(() => ozSvgs().forEach((svg) => svg.style.setProperty("--mouth", "0.2")), 140);
  };

  /** tells the Universe audio to duck its ambient bed while Oz talks */
  const ozSpeaking = (on: boolean) => window.dispatchEvent(new CustomEvent("oz:speaking", { detail: on }));
  const stopSpeech = useCallback(() => { tts.stop(); setSpeakingId(null); ozSpeaking(false); send({ type: "STOP" }); }, [tts, send]);

  const speak = useCallback((id: number, r: GuideReply) => {
    if (!tts.supported) { setError("This browser can't speak replies aloud. The text is shown here instead."); return; }
    ozSvgs().forEach((svg) => { svg.dataset.lipsync = "loop"; svg.style.setProperty("--mouth", "0.35"); });
    setSpeakingId(id);
    tts.speak(r.speech, SPEECH_TAG[r.lang], rate, {
      onStart: () => { ozSpeaking(true); send({ type: "SPEECH_START" }); },
      onBoundary: pulseMouth,
      onEnd: () => { ozSpeaking(false); setSpeakingId(null); send({ type: "SPEECH_END" }); settleSoon(1800); },
      onError: (why) => {
        ozSpeaking(false); setSpeakingId(null); send({ type: "FAIL" }); settleSoon(3000);
        if (/synthesis|voice|unavailable|not-allowed/.test(why) && !voiceCount()) {
          // no speech voice installed on this device: say so once and stop trying for this visit
          setSound(false);
          setError("This device has no speech voice installed, so Oz can't talk aloud here. Every answer is shown as text.");
        } else setError(`Speech couldn't play (${why}). The answer is in the text above.`);
      },
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tts, rate, send, settleSoon, setSound]);

  /** `again`: ask the last question once more, now with the visitor's AI choice (no second visitor bubble). */
  const askOz = useCallback(async (raw: string, via: "text" | "voice" | "prompt", again?: { ai: AiChoice }) => {
    const text = raw.trim();
    if (!text) { setError("Type or say a question first."); input.current?.focus(); return; }
    if (text.length > MAX) { setError(`Please keep questions under ${MAX} characters.`); return; }
    setError(""); if (!again) setDraft("");
    tts.stop(); stt.abort(); inflight.current?.abort(); aimAt(null);
    send({ type: "ASK" });
    track(via === "voice" ? "guide_voice" : via === "prompt" ? "guide_prompt" : "guide_text");
    const r = replyLang(text, lang);
    // only exchanges that already went to the AI go with a new AI question: never messages typed before the visitor chose it
    const history: Turn[] = turns.flatMap((t, i) => t.role === "guide" && t.reply?.source === "remote" && turns[i - 1]?.role === "visitor"
      ? [{ role: "visitor" as const, text: turns[i - 1].text }, { role: "guide" as const, text: t.text }] : []);
    // what the last answer was about, so "tell me more", "why?" and "show me" follow it
    const topic = [...turns].reverse().map((t) => t.reply?.topic).find((x) => x && x !== "refused");
    const id = Date.now();
    if (!again) setTurns((t) => [...t, { id, role: "visitor", text }]);
    const ctl = new AbortController(); inflight.current = ctl;
    try {
      const [reply] = await Promise.all([brain.answer({ text, reply: r, history, topic, ai: again?.ai ?? ai }, ctl.signal), new Promise((res) => setTimeout(res, 450))]);
      if (ctl.signal.aborted) return;
      const turn: ChatTurn = { id: id + 1, role: "guide", text: reply.text, reply };
      setTurns((t) => [...t, turn]);
      setOzContext(contextFor(reply));
      send({ type: "ANSWER", kind: reply.kind });
      if (reply.links.length) requestAnimationFrame(() => requestAnimationFrame(() => aimAt(list.current?.querySelector(`[data-turn="${turn.id}"] [data-turn-link]`) ?? null)));
      if (reply.navigate) { track("guide_navigate"); setTimeout(() => { navigate(reply.navigate!); send({ type: "OPENED" }); }, 600); }
      if (sound || via === "voice") speak(turn.id, reply); else settleSoon(); // a spoken question gets a spoken answer
    } catch {
      if (ctl.signal.aborted) return;
      send({ type: "FAIL" }); setError("I couldn't get an answer just now. Please try again."); settleSoon(3000);
    }
  }, [lang, turns, setTurns, brain, send, sound, speak, settleSoon, navigate, tts, stt, setOzContext, ai]);

  /* the visitor agreed: the question that had no checked answer goes to Google's AI */
  const askAi = (turnId: number) => {
    const i = turns.findIndex((t) => t.id === turnId);
    const q = turns[i - 1]?.role === "visitor" ? turns[i - 1].text : "";
    setAi("on");
    if (q) void askOz(q, "text", { ai: "on" });
  };
  const lastGuideId = [...turns].reverse().find((t) => t.role === "guide")?.id;

  /* microphone: one utterance per press, only after the visitor asks for it */
  const mic = () => {
    setError("");
    if (!canListen) { setError("Voice input isn't supported in this browser (Chrome, Edge and Safari support it). Please type instead."); return; }
    if (listening) { stt.stop(); return; }
    if (state === "speaking") stopSpeech();
    tts.stop();
    send({ type: "LISTEN" }); setListening(true); setDraft("");
    stt.start(LISTEN_TAG[lang === "hi" ? "hi" : "en"], {
      onInterim: (t) => setDraft(t),
      onFinal: (t) => { setListening(false); send({ type: "HEARD" }); void askOz(t, "voice"); },
      onNoSpeech: () => { setListening(false); send({ type: "LISTEN_END" }); setError("I didn't catch that. Try again, a little closer to the mic?"); settleSoon(); },
      onError: (why) => {
        setListening(false);
        if (why === "aborted") return;
        send({ type: "FAIL" }); settleSoon(3500);
        setError({
          denied: "Microphone access was blocked. Allow it in your browser's site settings, or type your question instead.",
          "no-mic": "No microphone was found. You can type your question instead.",
          network: "The browser's speech service couldn't be reached. Please type instead, or try again.",
          unsupported: "Voice input isn't supported in this browser. Please type instead.",
          other: "Voice input stopped unexpectedly. Please try again or type instead.",
        }[why]);
      },
      onEnd: () => setListening(false),
    });
  };

  /* typing makes Oz curious (he leans in with his magnifying glass); an empty box lets him relax */
  const onDraft = (v: string) => { setDraft(v); send(v.trim() ? { type: "TYPING" } : { type: "TYPING_END" }); };

  /* lifecycle: greet, focus (panel only: on a page that would open a phone keyboard uninvited), stop all audio when hidden or gone */
  useEffect(() => {
    if (autoFocus) input.current?.focus();
    const t = setTimeout(() => send({ type: "GREETED" }), 1600);
    return () => clearTimeout(t);
  }, [send, autoFocus]);
  useEffect(() => {
    const onHide = () => { if (document.hidden) { tts.stop(); ozSpeaking(false); stt.abort(); setSpeakingId(null); send({ type: "STOP" }); } };
    document.addEventListener("visibilitychange", onHide);
    return () => { document.removeEventListener("visibilitychange", onHide); tts.stop(); ozSpeaking(false); stt.abort(); inflight.current?.abort(); if (settleTimer.current) clearTimeout(settleTimer.current); };
  }, [tts, stt, send]);
  const soundWas = useRef(sound);
  useEffect(() => { if (soundWas.current && !sound) { tts.stop(); setSpeakingId(null); } soundWas.current = sound; }, [sound, tts]); // turned off mid-answer: stop
  useEffect(() => { list.current?.scrollTo?.({ top: list.current.scrollHeight, behavior: "smooth" }); }, [turns, error]);

  /* phones: when the on-screen keyboard opens, the large Oz shrinks so the conversation stays visible */
  useEffect(() => {
    if (variant !== "page" || typeof window === "undefined" || !window.visualViewport) return;
    const vv = window.visualViewport;
    const on = () => setKeyboard(window.innerHeight - vv.height > 140);
    vv.addEventListener("resize", on); on();
    return () => vv.removeEventListener("resize", on);
  }, [variant]);

  const greeting = GREETING[lang === "hi" ? "hi" : "en"];

  const log = (
    <div ref={list} className={cx("space-y-3 overflow-y-auto px-4 py-4", variant === "panel" ? "min-h-[180px] flex-1" : "oz-convo-log")} aria-live="polite" data-testid="oz-log">
      <Bubble who="guide">{greeting}</Bubble>
      {turns.map((t) => t.role === "visitor"
        ? <Bubble key={t.id} who="visitor">{t.text}</Bubble>
        : <Bubble key={t.id} who="guide" turn={t.id}>
            <Text text={t.text} />
            {!!t.reply?.links.length && (
              <span className="mt-2 flex flex-wrap gap-1.5">
                {t.reply.links.map((l) => /^https?:/.test(l.to)
                  ? <a key={l.to} data-turn-link href={l.to} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-8 items-center gap-1 rounded-full border border-green/40 px-3 text-xs text-green hover:bg-green/10">{l.label}<Icon name="external" size={12} /></a>
                  : <Link key={l.to} data-turn-link to={l.to} onClick={() => track("guide_navigate")} className="inline-flex min-h-8 items-center gap-1 rounded-full border border-green/40 px-3 text-xs text-green hover:bg-green/10">{l.label}<Icon name="arrow" size={12} /></Link>)}
              </span>
            )}
            {t.reply?.aiOffer && ai === "ask" && t.id === lastGuideId && (
              <span className="mt-3 block rounded-xl border border-line p-3 text-xs" role="group" aria-label="Ask Google's AI" data-testid="oz-ai-offer">
                <span className="block text-ink">Google's AI can try this, using only what this site says.</span>
                <span className="mt-1 block text-muted">This answer uses Google's AI. Don't type personal details.</span>
                <span className="mt-2 flex flex-wrap gap-1.5">
                  <button type="button" onClick={() => askAi(t.id)} className="min-h-8 rounded-full border border-green/40 px-3 text-xs text-green hover:bg-green/10">Ask Google's AI</button>
                  <button type="button" onClick={() => setAi("off")} className="min-h-8 rounded-full border border-line px-3 text-xs text-ink hover:bg-raise">Checked answers only</button>
                </span>
              </span>
            )}
            <span className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-dim">
              {tts.supported && (speakingId === t.id
                ? <button type="button" onClick={stopSpeech} className="inline-flex min-h-7 items-center gap-1 rounded-full border border-line px-2.5 text-ink hover:bg-raise"><Icon name="mute" size={12} />Stop</button>
                : <button type="button" onClick={() => t.reply && speak(t.id, t.reply)} aria-label="Replay this answer aloud" className="inline-flex min-h-7 items-center gap-1 rounded-full border border-line px-2.5 text-ink hover:bg-raise"><Icon name="sound" size={12} />Replay</button>)}
              <span>{t.reply?.source === "remote" ? "Live AI · grounded" : t.reply?.fellBack ? "Verified local answer (AI service unavailable)" : "Verified local answer"}</span>
            </span>
          </Bubble>)}
      {state === "thinking" && <p className="text-sm text-dim" role="status">Oz is thinking…</p>}
      {turns.length < 2 && (
        <div>
          <p className="label mb-2">Try asking</p>
          <ul className="flex flex-wrap gap-1.5">
            {PROMPTS.map((p) => <li key={p}><button type="button" onClick={() => void askOz(p, "prompt")} className="min-h-8 rounded-full border border-line px-3 text-left text-xs text-muted hover:border-green/60 hover:text-ink">{p}</button></li>)}
          </ul>
        </div>
      )}
      {error && <p role="alert" className="rounded-xl border border-amber/40 bg-amber/10 px-3 py-2 text-sm text-[#F5DCA0]">{error}</p>}
    </div>
  );

  const composer = (
    <form className={cx("border-t border-line-soft p-3", variant === "page" && "oz-convo-composer")} onSubmit={(e) => { e.preventDefault(); void askOz(draft, "text"); }}>
      <div className="flex items-end gap-2">
        <button type="button" onClick={mic} aria-pressed={listening} aria-label={listening ? "Stop listening" : "Ask with your voice"}
          title={canListen ? (listening ? "Stop listening" : "Ask with your voice") : "Voice input isn't supported in this browser"}
          className={cx("inline-flex size-11 shrink-0 items-center justify-center rounded-full border transition-colors",
            listening ? "border-red bg-red/15 text-red" : "border-line text-ink hover:bg-raise", !canListen && "opacity-60")}>
          <MicIcon on={listening} />
        </button>
        <label htmlFor="oz-input" className="sr-only">Ask Oz a question</label>
        <textarea id="oz-input" ref={input} rows={1} value={draft} maxLength={MAX} onChange={(e) => onDraft(e.target.value)}
          onBlur={() => { if (!draft.trim()) send({ type: "TYPING_END" }); }}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void askOz(draft, "text"); } }}
          placeholder={listening ? "Listening…" : "Ask in English or Hindi…"} className="field max-h-28 min-h-11 flex-1 resize-none py-2.5" />
        {state === "speaking"
          ? <button type="button" onClick={stopSpeech} aria-label="Stop speaking" className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-ink text-bg"><span aria-hidden className="size-3.5 rounded-[3px] bg-bg" /></button>
          : <button type="submit" aria-label="Send" className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-green text-green-ink hover:bg-[#8cebb2]"><Icon name="arrow" /></button>}
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-dim">
        <span>{canListen ? "Mic only listens while it's red. Your browser turns speech into text; nothing is recorded or stored here." : "Voice input isn't available in this browser. Typing works everywhere."}</span>
        <label className="inline-flex items-center gap-1">Voice speed
          <select value={rate} onChange={(e) => setRate(Number(e.target.value))} className="rounded-full border border-line bg-bg px-1.5 py-0.5 text-[11px] text-ink">
            {RATES.map((r) => <option key={r.v} value={r.v}>{r.label}</option>)}
          </select>
        </label>
        {brain.name === "remote" && (
          <label className="inline-flex items-center gap-1.5">
            <input type="checkbox" checked={ai === "off"} onChange={(e) => setAi(e.target.checked ? "off" : "on")} className="size-3.5 accent-[#B7FF35]" />
            Checked answers only
          </label>
        )}
        {brain.name === "remote" && ai === "on" && <span className="w-full">Some answers use Google's AI. Don't type personal details.</span>}
      </div>
    </form>
  );

  if (variant === "panel") return <>{log}{composer}</>;
  return (
    <div className="oz-convo" data-keyboard={keyboard ? "" : undefined}>
      {stage && <div className="oz-convo-stage">{stage}</div>}
      {log}
      {composer}
    </div>
  );
}

function Bubble({ who, turn, children }: { who: "guide" | "visitor"; turn?: number; children: ReactNode }) {
  return (
    <div className={cx("flex", who === "visitor" && "justify-end")} data-turn={turn}>
      <div className={cx("max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[14.5px] leading-relaxed",
        who === "guide" ? "rounded-tl-sm bg-raise text-[#DDE5E1]" : "rounded-tr-sm bg-green/15 text-ink")}>
        <span className="sr-only">{who === "guide" ? "Oz said: " : "You said: "}</span>{children}
      </div>
    </div>
  );
}
function Text({ text }: { text: string }) {
  const lines = text.split("\n");
  return <>{lines.map((l, i) => l.startsWith("• ")
    ? <span key={i} className="mt-1 flex gap-2"><span aria-hidden className="text-green">•</span><span>{l.slice(2)}</span></span>
    : <span key={i} className={cx("block", i > 0 && "mt-1.5")}>{l}</span>)}</>;
}
function MicIcon({ on }: { on: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="9" y="3" width="6" height="11" rx="3" fill={on ? "currentColor" : "none"} /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
    </svg>
  );
}
