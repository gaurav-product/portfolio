import { Link } from "react-router";
import { DEMOS } from "~/content/demos";
import { ABILITIES } from "~/content/ai-page";
import { careconnectTestTotal } from "~/content/test-counts";
import { Container, SectionHeader } from "~/components/ui";
import { ScreenFrame, PaperNote } from "~/components/premium";
import { Proved, ProofMark } from "~/components/Proof";
import { track } from "~/lib/analytics";

/* Home, after the first screen. Each project appears once on Home:
 * three demos to try, three AI proofs, then CareConnect's decision. */

/** The three demos on Home, in this order. The other five are on /demos. */
export const HOME_DEMOS = ["proofflow", "nexus", "vetready"] as const;
/** The three AI proofs on Home, from the AI page. */
export const HOME_ABILITIES = ["test", "rules", "check"] as const;

const GREEN = "inline-flex min-h-11 items-center rounded-lg bg-green px-5 text-sm font-semibold text-green-ink transition-opacity hover:opacity-90";
const QUIET = "inline-flex min-h-11 items-center rounded-lg border border-white/25 px-4 text-sm font-medium text-ink transition-colors hover:border-white/60";

/** Three products to open now. Products sit on black; the one green button opens all of them. */
export function TryThree() {
  const demos = HOME_DEMOS.map((s) => DEMOS.find((d) => d.slug === s)!);
  return (
    <section aria-labelledby="try-h" className="tone-dark py-14 sm:py-20 lg:py-24" data-testid="home-try">
      <Container wide>
        <SectionHeader id="try-h" title="Try three products"
          intro="No login. Each says what to try and what it does not show. The rest are on Try my products." />
        <ul className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 sm:-mx-6 sm:px-6 md:mx-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0" aria-label="Three products to try" data-oz-avoid>
          {demos.map((d) => (
            <li key={d.slug} className="relative flex w-[85%] shrink-0 snap-start flex-col md:w-auto" data-testid="home-demo" data-slug={d.slug}>
              <ScreenFrame slug={d.slug} label={new URL(d.to).host} />
              <p className="mt-5 text-sm text-muted">{d.kind}<ProofMark id={`project:${d.slug}`} /></p>
              <h3 className="mt-1 text-2xl font-semibold">{d.name}</h3>
              <p className="mt-2 leading-relaxed">{d.try}</p>
              <p className="mt-2 text-sm text-muted">{d.limit}</p>
              <a href={d.to} target="_blank" rel="noopener noreferrer" className={`${QUIET} mt-5 self-start`}
                onClick={() => track("cta_click", { cta: `home_demo_${d.slug}` })}>Open {d.name}<span className="sr-only"> (opens in a new tab)</span></a>
            </li>
          ))}
        </ul>
        <Link to="/demos" className={`${GREEN} mt-12`} onClick={() => track("cta_click", { cta: "home_all_demos" })}>See every demo</Link>
      </Container>
    </section>
  );
}

/** Three things I can do with AI, each with its proof. */
export function AiProofs() {
  const items = HOME_ABILITIES.map((id) => ABILITIES.find((a) => a.id === id)!);
  return (
    <section aria-labelledby="ai-h" className="py-14 sm:py-20 lg:py-24" data-testid="home-ai">
      <Container wide>
        <SectionHeader id="ai-h" title="What I can do with AI"
          intro="Three things, each with its proof. Open the mark next to a claim to see the source." />
        <ul className="paper divide-y divide-line">
          {items.map((a) => (
            <li key={a.id} className="grid gap-2 p-5 sm:p-6 md:grid-cols-[16rem_1fr] md:gap-8" data-testid="home-ability">
              <h3 className="text-2xl font-semibold leading-snug">{a.title}</h3>
              <div>
                <p className="paper-text text-lg leading-relaxed"><Proved ids={a.proof}>{a.text}</Proved></p>
                <Link to={a.href} className="mt-2 inline-block text-sm underline underline-offset-4">{a.link}</Link>
              </div>
            </li>
          ))}
        </ul>
        <Link to="/ai-lab" className="mt-6 inline-block text-sm underline underline-offset-4">How I work with AI, and what failed</Link>
      </Container>
    </section>
  );
}

const DECISION_LOG = "https://github.com/gaurav-product/careconnect/blob/main/docs/05-decisions/decision-log.md";
const CARECONNECT_DEMO = DEMOS.find((d) => d.slug === "careconnect")!.to;

/** CareConnect decision D-01, from its decision log. Research on paper; the note's highlighter is the one green mark. */
export function Decision() {
  const rows: [string, string][] = [
    ["The brief", "A marketplace to help families find a home attendant."],
    ["What the research showed", "Agencies, hospital referrals and WhatsApp networks all find someone within a day. No source I read described a family unable to find an attendant. They described what happened afterwards."],
    ["What I gave up", "The bigger and more obvious business, and the fee on each booking."],
    ["What I built", `A care record for the first 30 days after discharge: a working MVP with demo data and ${careconnectTestTotal} automated tests. No users yet.`],
  ];
  return (
    <section aria-labelledby="decision-h" className="border-t border-line-soft py-14 sm:py-20 lg:py-24" data-testid="home-decision">
      <Container wide>
        <SectionHeader id="decision-h" title="One decision I changed"
          intro="CareConnect, decision D-01. The research said my own brief was wrong, so I changed it." />
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5" data-decision-note>
            <PaperNote label="Research note · CareConnect, decision D-01">
              <>Finding an attendant was not the problem. <span className="hl">Proving the day's care happened</span> was.</>
            </PaperNote>
          </div>
          <div className="lg:col-span-7">
            <dl className="grid gap-5">
              {rows.map(([dt, dd]) => (
                <div key={dt}><dt className="text-sm text-muted">{dt}</dt><dd className="mt-1 text-lg leading-relaxed"><Proved ids={dt === "What I built" ? ["cc-pivot", "cc-tests"] : ["cc-pivot"]}>{dd}</Proved></dd></div>
              ))}
            </dl>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
              <a href={DECISION_LOG} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">Read decision D-01<span className="sr-only"> (opens in a new tab)</span></a>
              <a href={CARECONNECT_DEMO} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">Try the CareConnect demo<span className="sr-only"> (opens in a new tab)</span></a>
              <Link to="/projects/careconnect" className="underline underline-offset-4">Read the case study</Link>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
