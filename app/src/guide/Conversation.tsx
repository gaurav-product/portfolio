import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useNavigate } from "react-router";
import { useGuide, type ChatTurn } from "./GuideRoot";
import { replyLang, SPEECH_TAG, LISTEN_TAG } from "./lang";
import { localBrain, GREETING } from "./brain/local";
import { defaultNext } from "./brain/checked";
import { L } from "./brain/words";
import { remoteBrain, GUIDE_API_URL } from "./brain/remote";
import type { AiChoice, GuideLink, GuideReply, Turn } from "./brain/types";
import { browserTTS } from "./voice/tts";
import { browserSTT } from "./voice/stt";
import { NO_HINDI_FONT } from "./select-font";
import type { LangPref, Reply } from "./lang";
import { splitReply, ProjectCardView, Evidence, LinkChip } from "./ReplyParts";
import { ProofCard, CompareTable, ComparePick, JobForm, JobResult, MailForm } from "./Things";
import { ASKS_TOUR } from "./tour";
import { quickPaths, tourButton } from "./suggest";
import { smallJob, type Job } from "./jobs";
import { chooseTheme } from "~/lib/theme";
import { jobReply } from "./brain/job";
import { tagOf } from "./brain/tag";
import type { Match } from "~/lib/fit";
import { profile } from "~/content/profile";
import { Icon } from "~/components/Icon";
import { cx } from "~/components/ui";
import { track } from "~/lib/analytics";

/* ---------------------------------------------------------------------------
   The one conversation with OS. The floating panel (GuidePanel) and the Ask
   page both render it, so there is a single brain, a single history and a
   single set of rules. Every look he has comes from an event sent to
   the guide state machine here (TYPING, ASK, ANSWER, SPEECH_*, OPENED, ...).
--------------------------------------------------------------------------- */

const CHIP = "os-chip";
const PRIMARY = "os-chip font-semibold";
/** Set once the visitor has read the line about the microphone. */
const MIC_KEY = "oz-mic";
const readMicLine = () => { try { return localStorage.getItem(MIC_KEY) === "1"; } catch { return false; } };
const RATES = [{ v: 0.85, label: "Slow" }, { v: 1, label: "Normal" }, { v: 1.15, label: "Fast" }];
const MAX = 500;
const MIC_NOTE = "Your browser turns speech into text. Some browsers use their own online service for this.";
/** the panel keeps its height while the short line about the microphone stands in it, so the ball does not jump */
const holdHeight = (on: boolean) => { const p = document.getElementById("oz-panel"); if (p) p.style.minHeight = on ? `${p.offsetHeight}px` : ""; };
const voiceCount = () => (typeof window !== "undefined" && "speechSynthesis" in window ? window.speechSynthesis.getVoices().length : 0);

/** Does a small job and says what happened. He says "Copied" only when the browser says so. */
async function doJob(job: Job, r: Reply, copied: Promise<boolean> | null): Promise<GuideReply> {
  const email = profile.contact.email;
  const done = (text: string, more: Partial<GuideReply> = {}): GuideReply => ({ text, speech: text, lang: r, kind: "answer", links: [], source: "local", topic: "job", next: defaultNext("answer", r), ...more });
  if (job.do === "voice") return done(job.on ? L("My voice is on.", "Meri awaaz on hai.", "मेरी आवाज़ चालू है।", r) : L("My voice is off.", "Meri awaaz band hai.", "मेरी आवाज़ बंद है।", r));
  if (job.do === "mail" && job.meet) return done(L(
    "I can't call him or book a time. An email works: say when suits you, and he can reply. You send it from your own email app.",
    "Main unhe call ya meeting book nahi kar sakta. Email theek rahega: likhiye ki aapko kab theek lagega. Send aap apne email app se karenge.",
    "मैं उन्हें कॉल या मीटिंग बुक नहीं कर सकता। ईमेल ठीक रहेगा: लिखिए कि आपको कब ठीक लगेगा। भेजेंगे आप, अपने ईमेल ऐप से।", r), { mail: true, links: [{ label: "Contact", to: "/contact" }] });
  if (job.do === "mail") return done(L(
    "Here is a start. Change what you like. I can't send it: it opens in your own email app, and you press Send.",
    "Yeh ek shuruaat hai. Jo chahein badal lijiye. Main ise bhej nahi sakta: yeh aapke email app mein khulega, aur Send aap dabayenge.",
    "यह एक शुरुआत है। जो चाहें बदल लीजिए। मैं इसे भेज नहीं सकता: यह आपके ईमेल ऐप में खुलेगा, और Send आप दबाएँगे।", r), { mail: true });
  if (job.do === "copy") return (await copied)
    ? done(L(`Copied: ${email}`, `Copy ho gaya: ${email}`, `कॉपी हो गया: ${email}`, r))
    : done(L(`Your browser didn't let me copy it. The address is ${email}`, `Aapke browser ne copy nahi karne diya. Address hai ${email}`, `आपके ब्राउज़र ने कॉपी नहीं करने दिया। पता है ${email}`, r));
  const now = document.documentElement.dataset.theme === "dark" ? "dark" : "light", to = job.to === "other" ? (now === "dark" ? "light" : "dark") : job.to;
  if (to === now) return done(to === "dark" ? L("Dark mode is already on.", "Dark mode pehle se on hai.", "डार्क मोड पहले से चालू है।", r) : L("Light mode is already on.", "Light mode pehle se on hai.", "लाइट मोड पहले से चालू है।", r));
  chooseTheme(to, document.querySelector(".oz-launch .os, .os") ?? document.body);
  return done(to === "dark" ? L("Done. Dark mode is on.", "Ho gaya. Dark mode on hai.", "हो गया। डार्क मोड चालू है।", r) : L("Done. Light mode is on.", "Ho gaya. Light mode on hai.", "हो गया। लाइट मोड चालू है।", r));
}

export function Conversation({ variant, autoFocus = false }: { variant: "panel" | "page"; autoFocus?: boolean }) {
  const { state, send, turns, setTurns, lang, setLang, sound, setSound, rate, setRate, ai, setAi, picked, setPicked, startTour } = useGuide();
  const navigate = useNavigate();
  const tts = useMemo(() => browserTTS(), []);
  const stt = useMemo(() => browserSTT(), []);
  const brain = useMemo(() => (GUIDE_API_URL ? remoteBrain() : localBrain), []);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [speakingId, setSpeakingId] = useState<number | null>(null);
  const [listening, setListening] = useState(false);
  /** the line about the microphone, shown before its first use */
  const [micLine, setMicLine] = useState(false);
  /** turn ids keep increasing even when two turns are made in the same millisecond (a reply takes id + 1) */
  const lastId = useRef(0);
  const newId = () => (lastId.current = Math.max(Date.now(), lastId.current + 2));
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
  /** a "no" is shown before it is said */
  const later = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  /** his voice as it is now: a request to turn it off counts for its own answer too */
  const aloud = useRef(sound);
  useEffect(() => { aloud.current = sound; }, [sound]);
  const settleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inflight = useRef<AbortController | null>(null);

  const settleSoon = useCallback((ms = 2200) => {
    if (settleTimer.current) clearTimeout(settleTimer.current);
    settleTimer.current = setTimeout(() => send({ type: "SETTLE" }), ms);
  }, [send]);

  /** tells the Universe audio to duck its ambient bed while he talks */
  const ozSpeaking = (on: boolean) => window.dispatchEvent(new CustomEvent("oz:speaking", { detail: on }));
  const stopSpeech = useCallback(() => { tts.stop(); setSpeakingId(null); ozSpeaking(false); send({ type: "STOP" }); }, [tts, send]);

  const speak = useCallback((id: number, r: GuideReply) => {
    if (!tts.supported) { setError("This browser can't speak replies aloud. The text is shown here instead."); return; }
    setSpeakingId(id);
    tts.speak(r.speech, SPEECH_TAG[r.lang], rate, {
      onStart: () => { ozSpeaking(true); send({ type: "SPEECH_START" }); },
      onBoundary: () => dispatchEvent(new Event("oz:word")), // his eyes follow the words
      onEnd: () => { ozSpeaking(false); setSpeakingId(null); send({ type: "SPEECH_END" }); settleSoon(1800); },
      onError: (why) => {
        ozSpeaking(false); setSpeakingId(null); send({ type: "FAIL" }); settleSoon(3000);
        if (/synthesis|voice|unavailable|not-allowed/.test(why) && !voiceCount()) {
          // no speech voice installed on this device: say so once and stop trying for this visit
          setSound(false);
          setError("This device has no speech voice installed, so OS can't talk aloud here. Every answer is shown as text.");
        } else setError(`Speech couldn't play (${why}). The answer is in the text above.`);
      },
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tts, rate, send, settleSoon, setSound]);

  /** Show a reply: add it, change his look, open a page if asked, speak it if voice is on. */
  const deliver = useCallback((reply: GuideReply, id: number) => {
    setTurns((t) => [...t, { id, role: "guide", text: reply.text, reply }]);
    send({ type: "ANSWER", kind: reply.kind });
    if (reply.navigate) { track("guide_navigate"); setTimeout(() => { navigate(reply.navigate!); send({ type: "OPENED" }); }, 600); }
    clearTimeout(later.current);
    if (!aloud.current) settleSoon(); // he speaks only when the visitor has turned his voice on
    else if (reply.kind !== "answer" && reply.kind !== "related") later.current = setTimeout(() => speak(id, reply), 1000);
    else speak(id, reply);
  }, [setTurns, send, navigate, speak, settleSoon]);

  /** `again`: ask the last question once more, now with the visitor's AI choice (no second visitor bubble). */
  const askOz = useCallback(async (raw: string, via: "text" | "voice" | "prompt", again?: { ai: AiChoice }) => {
    const text = raw.trim();
    if (!text) { setError("Type or say a question first."); input.current?.focus(); return; }
    if (text.length > MAX) { setError(`Please keep questions under ${MAX} characters.`); return; }
    setError(""); if (!again) setDraft("");
    setMicLine(false);
    if (ASKS_TOUR.test(text)) { startTour(replyLang(text, lang)); return; }
    const job = smallJob(text);
    if (job?.do === "voice") { aloud.current = job.on; setSound(job.on); }
    // the copy starts at once: a browser allows it only right after a press
    const copied = job?.do === "copy" ? navigator.clipboard?.writeText(profile.contact.email).then(() => true, () => false) ?? Promise.resolve(false) : null;
    clearTimeout(later.current); tts.stop(); stt.abort(); inflight.current?.abort();
    send({ type: "ASK" });
    track(via === "voice" ? "guide_voice" : via === "prompt" ? "guide_prompt" : "guide_text");
    const r = replyLang(text, lang);
    // only exchanges that already went to the AI go with a new AI question: never messages typed before the visitor chose it
    const history: Turn[] = turns.flatMap((t, i) => t.role === "guide" && t.reply?.source === "remote" && turns[i - 1]?.role === "visitor"
      ? [{ role: "visitor" as const, text: turns[i - 1].text }, { role: "guide" as const, text: t.text }] : []);
    // what the last answer was about, so "tell me more", "why?" and "show me" follow it
    const topic = [...turns].reverse().map((t) => t.reply?.topic).find((x) => x && x !== "refused");
    const id = newId();
    if (!again) setTurns((t) => [...t, { id, role: "visitor", text }]);
    const ctl = new AbortController(); inflight.current = ctl;
    try {
      const [reply] = await Promise.all([job ? doJob(job, r, copied) : brain.answer({ text, reply: r, history, topic, ai: again?.ai ?? ai }, ctl.signal), new Promise((res) => setTimeout(res, 450))]);
      if (ctl.signal.aborted) return;
      deliver(reply, id + 1);
    } catch {
      if (ctl.signal.aborted) return;
      send({ type: "FAIL" }); setError("I couldn't get an answer just now. Please try again."); settleSoon(3000);
    }
  }, [lang, turns, setTurns, brain, send, settleSoon, tts, stt, ai, deliver, setSound]);

  /** A short stop to think, then an answer that needs no brain: a matched job, or the proof behind a sentence. */
  const deliverSoon = (reply: GuideReply) => {
    setError(""); setMicLine(false); clearTimeout(later.current); tts.stop(); stt.abort(); inflight.current?.abort();
    send({ type: "ASK" });
    const ctl = new AbortController(), id = newId(); inflight.current = ctl;
    setTimeout(() => { if (!ctl.signal.aborted) deliver(reply, id); }, 450);
  };
  const onMatch = (m: Match[]) => deliverSoon(jobReply(m, replyLang("", lang)));

  /* words selected on a page: the proof behind them if they have one, else the brain answers */
  useEffect(() => {
    if (!picked) return;
    setPicked(null);
    if (!picked.proof.length) { void askOz(picked.text, "text"); return; }
    const r = replyLang("", lang), text = L("Here is what stands behind that line.", "Us line ke peeche yeh hai.", "उस लाइन के पीछे यह है।", r);
    setTurns((t) => [...t, { id: newId(), role: "visitor", text: `“${picked.text}”` }]);
    deliverSoon({ text, speech: text, lang: r, kind: "answer", links: [], source: "local", proof: picked.proof, next: defaultNext("answer", r) });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [picked]);

  /* the visitor agreed: the question that had no checked answer goes to Google's AI */
  const askAi = (turnId: number) => {
    const i = turns.findIndex((t) => t.id === turnId);
    const q = turns[i - 1]?.role === "visitor" ? turns[i - 1].text : "";
    setAi("on");
    if (q) void askOz(q, "text", { ai: "on" });
  };
  const lastGuideId = [...turns].reverse().find((t) => t.role === "guide")?.id;
  const latest = turns.length && turns[turns.length - 1].role === "guide" ? turns[turns.length - 1] : undefined;

  /* microphone: one utterance per press, only after the visitor asks for it */
  const mic = () => {
    setError("");
    if (!canListen) { setError("Please type. This browser can't listen."); input.current?.focus(); return; }
    if (listening) { stt.stop(); return; }
    if (!micLine && !readMicLine()) { stopSpeech(); holdHeight(true); setMicLine(true); return; }
    try { localStorage.setItem(MIC_KEY, "1"); } catch { /* private mode: he says it again next time */ }
    setMicLine(false);
    if (state === "speaking") stopSpeech();
    clearTimeout(later.current); tts.stop();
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
          unsupported: "Please type. This browser can't listen.",
          other: "Voice input stopped unexpectedly. Please try again or type instead.",
        }[why]);
      },
      onEnd: () => setListening(false),
    });
  };

  /* he knows when a question is being typed */
  const onDraft = (v: string) => { setDraft(v); send(v.trim() ? { type: "TYPING" } : { type: "TYPING_END" }); };

  /* lifecycle: greet, focus (panel only: on a page that would open a phone keyboard uninvited), stop all audio when hidden or gone */
  useEffect(() => {
    if (autoFocus) input.current?.focus();
    const t = setTimeout(() => send({ type: "GREETED" }), 1600);
    return () => clearTimeout(t);
  }, [send, autoFocus]);
  useEffect(() => {
    const onHide = () => { if (document.hidden) { clearTimeout(later.current); tts.stop(); ozSpeaking(false); stt.abort(); setSpeakingId(null); send({ type: "STOP" }); } };
    document.addEventListener("visibilitychange", onHide);
    return () => { document.removeEventListener("visibilitychange", onHide); clearTimeout(later.current); tts.stop(); ozSpeaking(false); stt.abort(); inflight.current?.abort(); if (settleTimer.current) clearTimeout(settleTimer.current); };
  }, [tts, stt, send]);
  const soundWas = useRef(sound);
  useEffect(() => { if (soundWas.current && !sound) { tts.stop(); ozSpeaking(false); setSpeakingId(null); } soundWas.current = sound; }, [sound, tts]); // turned off mid-answer: stop
  // follow the conversation, but a new reply is read from its first line: a tall one (a card, a list) opens at its top, never past the end
  useEffect(() => {
    const box = list.current;
    if (!box?.scrollTo) return;
    const newest = turns.at(-1);
    const reply = newest?.role === "guide" ? box.querySelector(`[data-turn="${newest.id}"]`) : null;
    const top = reply ? box.scrollTop + reply.getBoundingClientRect().top - box.getBoundingClientRect().top - 52 : box.scrollHeight;
    box.scrollTo({ top: Math.min(top, box.scrollHeight), behavior: "smooth" });
  }, [turns, error]);

  /* a press on the open ball does what the microphone button does */
  const talk = useRef(mic);
  talk.current = state === "speaking" ? stopSpeech : mic;
  useEffect(() => { const on = () => talk.current(); addEventListener("oz:talk", on); return () => removeEventListener("oz:talk", on); }, []);

  const [hello, ...about] = GREETING[lang === "hi" ? "hi" : "en"].split("\n");

  const log = (
    <div ref={list} className="os-log" aria-live="polite" data-testid="oz-log">
      <div className="text-center" data-hello><h2 className="text-card">{hello}</h2>{about.map((l) => <p key={l} className="mt-2 text-muted">{l}</p>)}</div>
      {turns.map((t) => t.role === "visitor"
        ? <p key={t.id} className="mb-2 mt-7 text-small text-muted" data-turn={t.id}><span className="sr-only">You said: </span>{t.text}</p>
        : <div key={t.id} className="os-answer text-lead text-ink" data-turn={t.id}>
            <span className="sr-only">OS said: </span>
            <ReplyBody t={t} onAsk={(q) => void askOz(q, "prompt")} onMatch={onMatch} />
            {t.reply?.aiOffer && ai === "ask" && t.id === lastGuideId && (
              <span className="mt-3 block rounded-2xl border border-line p-4 text-small" role="group" aria-label="Ask Google's AI" data-testid="oz-ai-offer">
                <span className="block text-ink">Google's AI can try this, using only what this site says.</span>
                <span className="mt-1 block text-muted">This answer uses Google's AI. Don't type personal details.</span>
                <span className="mt-3 flex flex-wrap gap-2">
                  <button type="button" onClick={() => askAi(t.id)} className={PRIMARY}>Ask Google's AI</button>
                  <button type="button" onClick={() => setAi("off")} className={CHIP}>Checked answers only</button>
                </span>
              </span>
            )}
            {!t.reply?.tool && <span className="mt-3 flex flex-wrap items-center gap-3 text-small text-muted">
              {tts.supported && (speakingId === t.id
                ? <button type="button" onClick={stopSpeech} className="inline-flex min-h-8 items-center gap-1.5 text-ink underline-offset-4 hover:underline"><Icon name="mute" size={15} />Stop</button>
                : <button type="button" onClick={() => t.reply && speak(t.id, t.reply)} aria-label="Replay this answer aloud" className="inline-flex min-h-8 items-center gap-1.5 text-ink underline-offset-4 hover:underline"><Icon name="sound" size={15} />Replay</button>)}
              {t.reply && tagOf(t.reply) && <span data-testid="oz-tag">{tagOf(t.reply)}</span>}
            </span>}
          </div>)}
      {error && <p role="alert" className="mt-4 rounded-2xl bg-raise px-4 py-3 text-small text-ink">{error}</p>}
    </div>
  );

  /* he listens: the words appear while the visitor speaks */
  const hearing = (
    <div className="os-log flex flex-col justify-center text-center" data-testid="oz-hearing">
      <p className="text-card" aria-live="polite">{draft || "I'm listening…"}</p>
      <p className="mt-3 text-small text-muted">{MIC_NOTE}</p>
    </div>
  );

  /* before the first use of the microphone: one line, then the visitor decides */
  const beforeMic = (
    <div className="os-log flex flex-col justify-center text-center" data-testid="oz-mic-line" role="group" aria-labelledby="oz-mic-says">
      <p id="oz-mic-says" className="text-lead text-ink">{MIC_NOTE}</p>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <button type="button" autoFocus onClick={mic} className="os-chip os-main">Start listening</button>
        <button type="button" onClick={() => { holdHeight(false); setMicLine(false); input.current?.focus(); }} className={CHIP}>Type instead</button>
      </div>
    </div>
  );

  const first = replyLang("", lang);
  const quick = turns.length === 0 && (
    <ul className="os-chips" aria-label="Quick paths" data-testid="oz-quick">
      <li className="contents"><button type="button" onClick={() => startTour(first)} className={CHIP}>{tourButton(first)}</button></li>
      {quickPaths(first).map((q) => <li key={q} className="contents"><button type="button" onClick={() => void askOz(q, "prompt")} className={CHIP}>{q}</button></li>)}
    </ul>
  );
  const next = latest && state !== "thinking" && !!latest.reply?.next?.length && (
    <ul className="os-chips os-next" aria-label="Ask next" data-testid="oz-next">
      {latest.reply.next.map((q) => <li key={q} className="contents"><button type="button" onClick={() => void askOz(q, "prompt")} className={CHIP}>{q}</button></li>)}
      {latest.reply.topic === "sixty" && <li className="contents"><button type="button" onClick={() => startTour(latest.reply!.lang)} className={PRIMARY}>{tourButton(latest.reply.lang)}</button></li>}
    </ul>
  );
  const composer = (
    <form className="os-ask" onSubmit={(e) => { e.preventDefault(); void askOz(draft, "text"); }}>
      <div className="flex items-end gap-2">
        <div className="os-box">
          <label htmlFor="oz-input" className="sr-only">Ask OS a question</label>
          <textarea id="oz-input" ref={input} rows={1} value={draft} maxLength={MAX} onChange={(e) => onDraft(e.target.value)}
            onBlur={() => { if (!draft.trim()) send({ type: "TYPING_END" }); }}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void askOz(draft, "text"); } }}
            placeholder={listening ? "Listening…" : "Ask me anything"} />
          {state === "speaking"
            ? <button type="button" onClick={stopSpeech} aria-label="Stop speaking" className="os-round m-[5px] size-11 text-ink hover:bg-raise"><span aria-hidden className="size-3.5 bg-ink" /></button>
            : <button type="submit" aria-label="Send" className="os-round m-[5px] size-11 text-ink hover:bg-raise"><Icon name="send" size={21} /></button>}
        </div>
        <button type="button" onClick={mic} aria-pressed={listening} aria-label={listening ? "Stop listening" : "Ask with your voice"}
          title={canListen ? (listening ? "Stop listening" : "Ask with your voice") : "This browser can't listen"}
          className={cx("os-round size-[54px]", listening ? "bg-red text-bg" : "bg-ink text-bg")}>
          <MicIcon on={listening} />
        </button>
      </div>
      <details className="mt-2 px-2 text-small text-muted" data-testid="oz-options">
        <summary className="mx-auto w-fit cursor-pointer list-none py-1 underline-offset-4 hover:underline [&::-webkit-details-marker]:hidden">Language and voice</summary>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pb-1 pt-2">
          <label className="inline-flex items-center gap-2">Reply language
            <select id="oz-lang" style={NO_HINDI_FONT} value={lang} onChange={(e) => setLang(e.target.value as LangPref)} className="h-11 rounded-[14px] border border-line bg-surface px-2 text-ink">
              <option value="auto">Auto</option><option value="en">English</option><option value="hi">हिंदी</option>
            </select>
          </label>
          <label className="inline-flex items-center gap-2">Voice speed
            <select value={rate} onChange={(e) => setRate(Number(e.target.value))} className="h-11 rounded-[14px] border border-line bg-surface px-2 text-ink">
              {RATES.map((r) => <option key={r.v} value={r.v}>{r.label}</option>)}
            </select>
          </label>
          {brain.name === "remote" && (
            <label className="inline-flex min-h-11 items-center gap-2">
              <input type="checkbox" checked={ai === "off"} onChange={(e) => setAi(e.target.checked ? "off" : "on")} className="size-4 accent-[var(--color-ink)]" />
              Checked answers only
            </label>
          )}
          <p className="w-full">{canListen ? `The microphone is on only after you press it. ${MIC_NOTE}` : "This browser can't listen. Typing works everywhere."}</p>
        </div>
      </details>
      {brain.name === "remote" && ai === "on" && <p className="mt-1 px-2 text-center text-small text-muted">Some answers use Google's AI. Don't type personal details.</p>}
    </form>
  );

  return <>{listening ? hearing : micLine ? beforeMic : log}{!listening && !micLine && (quick || next)}{composer}</>;
}

/**
 * One reply, short answer first. A project answer shows its card; the details and links sit under
 * "Show me the evidence". A refusal, an "I don't know" or a list of related pages shows its links
 * straight away, because the links are the answer.
 */
function ReplyBody({ t, onAsk, onMatch }: { t: ChatTurn; onAsk: (q: string) => void; onMatch: (m: Match[]) => void }) {
  const r = t.reply;
  if (!r) return <Text text={t.text} />;
  const chips = (links: GuideLink[]) => !!links.length && <span className="mt-3 flex flex-wrap gap-2">{links.map((l) => <LinkChip key={l.to} link={l} primary />)}</span>;
  if (r.tool) return <><Text text={r.text} />{r.tool === "compare" ? <ComparePick onAsk={onAsk} /> : <JobForm onMatch={onMatch} />}</>;
  if (r.mail) return <><Text text={r.text} /><MailForm />{chips(r.links)}</>;
  if (r.compare) return <><Text text={splitReply(r).short} /><CompareTable c={r.compare} />{chips(r.links)}</>;
  if (r.job?.length) return <><Text text={r.text} /><JobResult job={r.job} />{chips(r.links)}</>;
  if (r.kind !== "answer") return <><Text text={r.text} />{chips(r.links)}</>;
  const { short, more } = splitReply(r);
  const onCard = new Set([r.card?.to, r.card?.tryIt?.to]);
  const links = r.links.filter((l) => !onCard.has(l.to));
  // a way to try something stays a button; after he opens a page, its links are next steps, not evidence
  const direct = links.filter((l) => l.action || r.navigate);
  const cards = r.proof?.map((id) => <ProofCard key={id} id={id} />);
  return (
    <>
      <Text text={short} />
      {r.card ? <ProjectCardView card={r.card} /> : cards}
      {chips(direct)}
      <Evidence more={more} links={links.filter((l) => !direct.includes(l))} proof={r.card && cards}>{(text) => <Text text={text} />}</Evidence>
    </>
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
