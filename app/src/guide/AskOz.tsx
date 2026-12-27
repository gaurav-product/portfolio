import { useEffect } from "react";
import { Oz } from "./Oz";
import { useGuide } from "./GuideRoot";
import { Conversation } from "./Conversation";
import { STATE_LABEL } from "./machine";
import type { LangPref } from "./lang";
import { Icon } from "~/components/Icon";
import { cx } from "~/components/ui";
import { NO_HINDI_FONT } from "./select-font";

/**
 * Oz docked on a page: a large Oz beside the conversation (above the question
 * box on phones, smaller while the keyboard is open). It is the same
 * conversation as the floating panel, so the history carries across pages.
 * While it is on screen the floating launcher steps away.
 */
export function AskOz({ compact = false }: { compact?: boolean }) {
  const { state, setDocked, lang, setLang, sound, setSound, ozContext } = useGuide();
  useEffect(() => { setDocked(true); return () => setDocked(false); }, [setDocked]);

  const stage = (
    <div className="oz-stage">
      <div className="oz-enter oz-stage-figure"><Oz state={state} context={ozContext} size={260} className="oz-stage-oz" /></div>
      <div className="oz-stage-meta">
        <p className="font-display text-lead font-semibold text-ink">Oz</p>
        <p className="flex items-center gap-1.5 text-small text-dim" role="status" aria-live="polite" data-testid="oz-status">
          <span aria-hidden className={cx("size-1.5 rounded-full", state === "listening" ? "bg-red" : state === "speaking" ? "bg-muted" : state === "error" || state === "sorry" ? "bg-amber" : "bg-green")} />
          {STATE_LABEL[state]}
        </p>
        <div className="mt-2 flex items-center gap-2">
          <label className="sr-only" htmlFor="oz-page-lang">Reply language</label>
          <select style={NO_HINDI_FONT} id="oz-page-lang" value={lang} onChange={(e) => setLang(e.target.value as LangPref)} className="h-9 w-[92px] rounded-lg border border-line bg-bg px-2 text-small text-ink">
            <option value="auto">Auto</option><option value="en">English</option><option value="hi">हिंदी</option>
          </select>
          <button type="button" onClick={() => setSound(!sound)} aria-pressed={sound} aria-label="Speak replies aloud" title={sound ? "Voice on" : "Voice off"}
            className="inline-flex size-9 items-center justify-center rounded-lg border border-line text-ink hover:bg-raise"><Icon name={sound ? "sound" : "mute"} size={16} /></button>
        </div>
      </div>
    </div>
  );

  return (
    <section aria-label="Ask Oz" className={cx("oz-ask overflow-hidden rounded-3xl border border-line bg-surface", compact && "oz-ask-compact")} data-testid="oz-ask">
      <Conversation variant="page" stage={stage} />
    </section>
  );
}
