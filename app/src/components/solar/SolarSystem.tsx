import { useRef } from "react";
import { STOPS } from "~/content/stops";
import { SpaceCredit, StopPicture, StopText } from "./StopText";
import { goToStop, useSpace } from "./use-space";

/** The Playground: eleven stops of real words over one picture of space. The words are the page. The scene behind them
 *  is only a picture that moves (use-space.ts). */
export function SolarSystem() {
  const root = useRef<HTMLDivElement>(null);
  useSpace(root);
  const jump = (id: string) => (e: React.MouseEvent) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault(); goToStop(id); history.replaceState(history.state, "", `#${id}`);
  };
  return (
    <div ref={root} className="space" data-testid="space" data-oz-free="">
      <div className="space-words">
        {STOPS.map((s, i) => (
          <section key={s.id} aria-labelledby={`${s.id}-title`}>
            <span id={s.id} className="space-mark" />
            <StopPicture stop={s} first={i === 0} />
            <StopText stop={s} first={i === 0} />
          </section>
        ))}
        <SpaceCredit />
      </div>
      <div className="space-stage">
        <canvas data-oz-ok="" role="img" aria-label="A solar system. One sun lights eight planets, one for each project." />
        <div data-names aria-hidden="true">
          {STOPS.slice(1, 9).map((s) => <a key={s.id} href={`#${s.id}`} tabIndex={-1} onClick={jump(s.id)}>{s.name}</a>)}
        </div>
        <nav data-dots aria-label="Stops">
          {STOPS.map((s) => <a key={s.id} href={`#${s.id}`} onClick={jump(s.id)} aria-label={s.name}><span aria-hidden="true">{s.name}</span><i aria-hidden="true" /></a>)}
        </nav>
        <p data-tip aria-hidden="true" />
      </div>
    </div>
  );
}
