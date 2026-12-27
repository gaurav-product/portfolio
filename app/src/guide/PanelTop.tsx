import { useGuide } from "./GuideRoot";
import { STATE_LABEL } from "./machine";
import { LOOK_FOR } from "./Os";
import { Icon } from "~/components/Icon";
import { cx } from "~/components/ui";

const ROUND = "os-round size-11 text-ink hover:bg-raise";

/** The top of the panel, on both sides of the ball: his voice, what he is doing in words, and Close. */
export function PanelTop({ onClose }: { onClose?: () => void }) {
  const { state, sound, setSound } = useGuide();
  return (
    <div className="os-top relative">
      <button type="button" onClick={() => setSound(!sound)} aria-pressed={sound} aria-label="Speak replies aloud" title={sound ? "Voice on" : "Voice off"} className={ROUND}><Icon name={sound ? "sound" : "mute"} size={21} /></button>
      <p className={cx("os-state text-small text-muted", LOOK_FOR[state] === "idle" && "sr-only")} role="status" data-testid="oz-status">{STATE_LABEL[state]}</p>
      {onClose && <button type="button" onClick={onClose} aria-label="Close OS" className={ROUND}><Icon name="close" size={21} /></button>}
    </div>
  );
}
