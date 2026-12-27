import { useEffect, useRef, useState } from "react";
import type { Ball, Look } from "./ball";
import type { GuideState } from "./machine";

/** The six ways OS looks. Every state of the guide has one, and STATE_LABEL says the same in words. */
export const LOOK_FOR: Record<GuideState, Look> = {
  sleeping: "idle", idle: "idle", curious: "idle", leaving: "idle",
  greeting: "happy", happy: "happy", proud: "happy",
  listening: "listen", thinking: "think", speaking: "speak",
  confused: "sorry", error: "sorry", sorry: "sorry",
};

/**
 * OS, the guide: a small ball of clear glass with two calm eyes. The glass is a still picture made with CSS (guide.css)
 * until he is `live` (open, or under the pointer); then the light inside moves (ball.ts, loaded at that moment).
 * --ex and --ey, set by GuideRoot, are where the eyes look.
 */
export function Os({ state, live, className }: { state: GuideState; live: boolean; className?: string }) {
  const host = useRef<HTMLSpanElement>(null), ball = useRef<Ball | null>(null);
  const [smiled, setSmiled] = useState(false);
  const look = LOOK_FOR[state] === "happy" && smiled ? "idle" : LOOK_FOR[state];

  // a smile lasts one second
  useEffect(() => {
    setSmiled(false);
    if (LOOK_FOR[state] !== "happy") return;
    const t = setTimeout(() => setSmiled(true), 1000);
    return () => clearTimeout(t);
  }, [state]);

  useEffect(() => {
    if (!live) return;
    let on = true;
    void import("./ball").then(({ makeBall }) => { if (on && host.current) { ball.current ??= makeBall(host.current); ball.current.run(); } }).catch(() => { /* the still glass stays */ });
    return () => { on = false; ball.current?.rest(); };
  }, [live]);
  useEffect(() => { ball.current?.look(); }, [look]);
  useEffect(() => {
    const word = () => ball.current?.word();
    addEventListener("oz:word", word);
    return () => { removeEventListener("oz:word", word); ball.current?.end(); ball.current = null; };
  }, []);

  return (
    <span ref={host} className={`os ${className ?? ""}`} data-look={look} data-state={state} aria-hidden="true">
      <span className="os-glass" />
      <span className="os-eyes"><b /><i /><b /><i /><b /></span>
    </span>
  );
}
