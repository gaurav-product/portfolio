import { useEffect } from "react";
import { Os } from "./Os";
import { useGuide } from "./GuideRoot";
import { Conversation } from "./Conversation";
import { PanelTop } from "./PanelTop";

/**
 * OS on the Ask page: the same ball and panel, larger, in the page itself. It is the same conversation as the
 * floating panel, so the history carries across pages. While it is on screen the ball in the corner steps away.
 */
export function AskOz({ compact = false }: { compact?: boolean }) {
  const { state, setDocked } = useGuide();
  useEffect(() => { setDocked(true); return () => setDocked(false); }, [setDocked]);
  return (
    <section aria-label="Ask OS" className="os-page" data-compact={compact ? "" : undefined} data-testid="oz-ask">
      <Os state={state} live />
      <div className="glass oz-panel flex flex-col rounded-[32px]">
        <PanelTop />
        <Conversation variant="page" />
      </div>
    </section>
  );
}
