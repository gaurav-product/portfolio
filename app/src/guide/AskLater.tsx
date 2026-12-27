import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { useGuide } from "./GuideRoot";

const AskOz = lazy(() => import("./AskOz").then((m) => ({ default: m.AskOz })));

/** The guide's question box far down a page: it loads when the visitor comes near, so the first screen stays quick. */
export function AskLater() {
  const { setDocked } = useGuide();
  const place = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => { setDocked(true); return () => setDocked(false); }, [setDocked]);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: "900px 0px" });
    io.observe(place.current!);
    return () => io.disconnect();
  }, []);
  const link = <Link to="/ask" className="font-semibold text-ink underline underline-offset-4">Open the Ask page</Link>;
  return <div ref={place} className="min-h-[440px]">{near ? <Suspense fallback={link}><AskOz compact /></Suspense> : link}</div>;
}
