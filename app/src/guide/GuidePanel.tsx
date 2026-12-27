import { useEffect, useRef } from "react";
import { Oz } from "./Oz";
import { useGuide } from "./GuideRoot";
import { Conversation } from "./Conversation";
import { STATE_LABEL } from "./machine";
import type { LangPref } from "./lang";
import { Icon } from "~/components/Icon";
import { cx } from "~/components/ui";
import { NO_HINDI_FONT } from "./select-font";

/** The floating conversation panel. Lazy-loaded the first time Oz is opened; the conversation itself is shared with the Ask page. */
export default function GuidePanel({ anchorLeft }: { anchorLeft: boolean }) {
  const { state, setOpen, lang, setLang, sound, setSound, ozContext } = useGuide();
  const panel = useRef<HTMLDivElement>(null);

  /* Escape minimises and returns focus to the launcher */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { e.stopPropagation(); setOpen(false); (document.querySelector(".oz-launch") as HTMLElement | null)?.focus(); } };
    const p = panel.current;
    p?.addEventListener("keydown", onKey);
    return () => p?.removeEventListener("keydown", onKey);
  }, [setOpen]);

  return (
    <div ref={panel} id="oz-panel" role="dialog" aria-modal="false" aria-label="Oz, the Gaurav.OS AI Guide"
      className={cx("fixed z-[46] flex flex-col overflow-hidden glass oz-panel rounded-3xl",
        "inset-x-2 bottom-2 max-h-[min(82dvh,640px)] sm:inset-x-auto sm:bottom-[calc(var(--oz-rest)+88px)] sm:w-[380px]", anchorLeft ? "sm:left-4" : "sm:right-4")}
      data-testid="oz-panel">
      {/* header */}
      <div className="flex items-center gap-2 border-b border-line-soft px-4 py-3">
        <Oz state={state} context={ozContext} size={48} />
        <div className="min-w-0 flex-1">
          <p className="font-display text-lead font-semibold">Oz</p>
          <p className="truncate text-small text-muted">Gaurav.OS AI Guide</p>
          <p className="flex items-center gap-1.5 whitespace-nowrap text-small text-dim" role="status" aria-live="polite" data-testid="oz-status">
            <span aria-hidden className={cx("size-1.5 rounded-full", state === "listening" ? "bg-red" : state === "speaking" ? "bg-muted" : state === "error" ? "bg-amber" : "bg-green")} />
            {STATE_LABEL[state]}
          </p>
        </div>
        <label className="sr-only" htmlFor="oz-lang">Reply language</label>
        <select style={NO_HINDI_FONT} id="oz-lang" value={lang} onChange={(e) => setLang(e.target.value as LangPref)} className="h-9 w-[84px] rounded-lg border border-line bg-bg px-2 text-small text-ink">
          <option value="auto">Auto</option><option value="en">English</option><option value="hi">हिंदी</option>
        </select>
        <button type="button" onClick={() => setSound(!sound)} aria-pressed={sound} aria-label="Speak replies aloud" title={sound ? "Voice on" : "Voice off"}
          className="inline-flex size-9 items-center justify-center rounded-lg border border-line text-ink hover:bg-raise"><Icon name={sound ? "sound" : "mute"} size={16} /></button>
        <button type="button" onClick={() => setOpen(false)} aria-label="Minimise Oz" className="inline-flex size-9 items-center justify-center rounded-lg border border-line text-ink hover:bg-raise"><Icon name="close" size={16} /></button>
      </div>

      <Conversation variant="panel" autoFocus />
    </div>
  );
}
