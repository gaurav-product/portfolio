import { useState } from "react";

/** The picture of the Product Thinking page: one number to change, and a chart that draws itself again. The numbers are
 *  made up and say so. The full tool, with your own steps, is /product-thinking/funnel. */
const VISITS = 10_000, FINISH = 0.6, VALUE = 0.58;

export function LiveFunnel() {
  const [start, setStart] = useState(32);
  const begun = (VISITS * start) / 100, done = begun * FINISH;
  const steps: [string, number][] = [["Visited", VISITS], ["Started sign-up", begun], ["Finished sign-up", done], ["Reached first value", done * VALUE]];
  return (
    <figure className="live-funnel color-card" data-color="mist" data-testid="live-funnel" data-proof-skip>
      <figcaption className="text-small">Made-up numbers, to show the idea</figcaption>
      <ol className="funnel">
        {steps.map(([name, n]) => <li key={name}><span>{name}</span><b className="font-semibold">{Math.round(n).toLocaleString("en-IN")}</b><i style={{ width: `${(n / VISITS) * 100}%` }} /></li>)}
      </ol>
      <label className="js-only live-slider"><span className="text-small">Change one number: {start}% start sign-up</span>
        <input type="range" min={10} max={80} step={1} value={start} onChange={(e) => setStart(Number(e.target.value))} aria-valuetext={`${start}% start sign-up`} /></label>
    </figure>
  );
}
