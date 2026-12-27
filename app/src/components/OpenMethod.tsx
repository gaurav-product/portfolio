import { useRef } from "react";
import { Link } from "react-router";
import { PUBLIC_SKILLS, SKILL_INTRO } from "~/content/skills-public";
import { ProofMark } from "./Proof";
import { useOnView } from "~/motion/effects";

/** Skills' one big moment: a card with one of my Claude skills opens, and its three parts slide apart. */
export function OpenMethod() {
  const ref = useRef<HTMLElement>(null);
  useOnView(ref, (el) => el.classList.add("go"));
  const s = PUBLIC_SKILLS[0];
  const parts = [["My rule", s.rule], ["What Claude produces", s.produces], ["A real result", s.result]];
  return (
    <section ref={ref} aria-labelledby="method-h" className="method color-card" data-color="stone" data-proof-scope data-testid="open-method">
      <h2 id="method-h" className="text-section">A method I gave to Claude</h2>
      <p className="mt-4 max-w-[60ch] text-lead text-muted">{SKILL_INTRO} This one is called {s.name}.<ProofMark id="skills" /></p>
      <dl className="method-parts">
        {parts.map(([name, text], i) => (
          <div key={name} className="part"><dt className="font-semibold">{name}</dt>
            <dd className="mt-2">{text}{i === 2 && s.resultHref && <> <a href={s.resultHref} target="_blank" rel="noopener noreferrer" className="text-small underline underline-offset-4">{s.resultSource}</a></>}</dd></div>
        ))}
      </dl>
      <p className="mt-6"><Link to="/ai-lab#skills" className="card-more">All five skills</Link></p>
    </section>
  );
}
