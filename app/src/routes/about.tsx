import { Icon } from "~/components/Icon";
import { Link, useLocation } from "react-router";
import { useEffect, useRef } from "react";
import { profile } from "~/content/profile";
import { education, certificationGroups, certificationCount, writing, tools, topCertificates } from "~/content/experience";
import { NewsletterFeature } from "~/components/Newsletter";
import { newsletter } from "~/content/newsletter";
import { EARTH_CREDIT } from "~/content/universe";
import { legacy } from "~/content/data";
import { PageHero, Container, SectionHeader, Pill, ButtonLink, cx } from "~/components/ui";
import { seo, asset } from "~/lib/meta";
import { OperatingLoop } from "~/components/OperatingLoop";
import { CinematicImage, heroArt } from "~/components/CinematicImage";
import { NowGrid } from "~/components/NowGrid";
import { NOW_UPDATED } from "~/content/now";
import { learningByBuilding } from "~/content/experience";
import { STORY } from "~/content/story";

export const meta = () => seo("About", `About ${profile.name}: background, education, certifications and how evidence is labelled on this site.`, "/about");

const LEVELS: [string, string, string][] = [
  ["VERIFIED", "green", "Checked against a primary artefact — a public repository or the corpus."],
  ["CV", "cyan", "Stated in the CV; the underlying artefact (e.g. employer data) is not public."],
  ["CASE DATA", "violet", "Supplied by a course. Not production data."],
  ["DESIGNED, NOT RUN", "violet", "An experiment with a design and no result."],
  ["SELF-REPORTED", "amber", "Owner-stated with no public artefact."],
  ["NOT DOCUMENTED", "dim", "No evidence exists. Said plainly rather than filled in."],
];


const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "Aug 2026" → a sortable number; undated items sort last */
const monthIdx = (d?: string) => { if (!d) return -1; const [m, y] = d.split(" "); return Number(y) * 12 + MONTHS.indexOf(m); };

/** One line above the issuer cards: how many, from how many issuers, over which months (all from the supplied data). */
function CertSummary() {
  const all = certificationGroups.flatMap((g) => g.items);
  const dated = all.filter((i) => i.date).sort((a, b) => monthIdx(a.date) - monthIdx(b.date));
  return (
    <ul className="mb-5 flex flex-wrap gap-2 text-sm" data-testid="cert-summary">
      <li className="rounded-lg border border-line px-3 py-1"><b className="font-semibold text-ink">{all.length}</b> <span className="text-muted">certificates</span></li>
      <li className="rounded-lg border border-line px-3 py-1"><b className="font-semibold text-ink">{certificationGroups.length}</b> <span className="text-muted">issuers</span></li>
      {dated.length > 0 && <li className="rounded-lg border border-line px-3 py-1 text-muted">{dated[0].date} – {dated[dated.length - 1].date}</li>}
      <li className="rounded-lg border border-dashed border-line px-3 py-1 text-dim">{all.length - dated.length} without a stated date</li>
    </ul>
  );
}

export default function About() {
  const moreRef = useRef<HTMLDetailsElement>(null);
  const { hash } = useLocation();
  // a link such as /about#certifications or #writing-h opens the folded panel and scrolls to the section
  useEffect(() => {
    const el = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
    if (el && moreRef.current?.contains(el)) { moreRef.current.open = true; requestAnimationFrame(() => el.scrollIntoView()); }
  }, [hash]);
  return (
    <>
      <PageHero {...heroArt("render-about")} eyebrow="About" title="Behavioural research first. Product second. AI where it earns its place."
        intro={profile.summary}>
        <div className="flex flex-wrap gap-3">
          <ButtonLink to="/experience" variant="primary" icon="experience">Experience</ButtonLink>
          <ButtonLink to={asset(profile.cvFile)} download="Gaurav-Kumar-Singh-CV.pdf" icon="download">Download CV</ButtonLink>
          <ButtonLink to="/contact" variant="ghost" icon="mail">Contact</ButtonLink>
        </div>
      </PageHero>
      <Container className="grid gap-16 py-16">
        {/* My story in five short parts (Gaurav's own words): one drawn line with five stops */}
        <section aria-labelledby="story-h" id="story" data-testid="about-story">
          <div className="grid gap-10 lg:grid-cols-[1fr_18rem] lg:items-start">
          <div>
          <h2 id="story-h" className="text-3xl font-semibold tracking-tight">My story in five parts</h2>
          <ol className="relative mt-8 grid gap-9 pl-9 before:absolute before:bottom-2 before:left-[7px] before:top-2 before:w-0.5 before:rounded-full before:bg-ink" data-testid="story-line">
            {STORY.map((p, i) => (
              <li key={p.id} className="relative" data-testid="story-stop">
                <span aria-hidden className={cx("absolute -left-9 top-1 size-4 rounded-full border-2 border-ink", i === STORY.length - 1 ? "bg-ink" : "bg-paper")} />
                <h3 className="text-xl font-semibold leading-snug">{i === STORY.length - 1 ? <span className="hl">{p.title}</span> : p.title}</h3>
                <p className="paper-text mt-2 max-w-2xl text-lg leading-relaxed text-ink-soft">{p.text}</p>
              </li>
            ))}
          </ol>
          </div>
          {/* Gaurav's own photo (supplied 25 Dec 2026): resized only, not retouched */}
          {profile.portrait.src && <img src={asset(profile.portrait.src)} srcSet={`${asset(profile.portrait.src)} 480w, ${asset(profile.portrait.srcLarge)} 960w`}
            sizes="(min-width: 1024px) 288px, 70vw" width={profile.portrait.width} height={profile.portrait.height} loading="lazy" decoding="async"
            alt={profile.portrait.alt} data-testid="about-photo" className="w-full max-w-72 rounded-2xl border border-line max-lg:order-first" />}
          </div>
        </section>

        {/* Now (was its own page, /now, which redirects here) */}
        <section aria-labelledby="now-h" id="now" className="scroll-mt-24" data-testid="about-now">
          <SectionHeader id="now-h" eyebrow={`Now · updated ${NOW_UPDATED}`} title="What I am working on"
            intro={`${learningByBuilding.title} (${learningByBuilding.period}). ${learningByBuilding.label}: ${learningByBuilding.summary}`} />
          <NowGrid headingLevel={3} />
        </section>

        <section aria-labelledby="question">
          <SectionHeader id="question" eyebrow="The question behind the work" title={legacy.product_question.text} intro={legacy.product_question.note} />
        </section>

        <section aria-labelledby="roles">
          <SectionHeader id="roles" eyebrow="Open to" title="Roles" intro="Positioning, not a claim of seniority. Role fit follows the evidence on this site." />
          <ul className="flex flex-wrap gap-2">{profile.roles.map((r) => <li key={r}><Pill tone="green">{r}</Pill></li>)}</ul>
        </section>

        {/* Education, certifications and professional learning — three kinds, kept apart. Only owner-supplied
            facts: no credential IDs or verification links are shown, because none have been supplied. */}
        <section aria-labelledby="education-h" id="education">
          <SectionHeader id="education-h" eyebrow="Education" title="Degrees" />
          <ol className="relative grid gap-6 border-l border-line-soft pl-6 sm:ml-2">
            {education.filter((e) => e.kind === "Degree").map((e) => (
              <li key={e.id} className="relative" data-testid="degree">
                <span aria-hidden className="absolute -left-[31px] top-1.5 size-3 rounded-full border-2 border-green bg-bg" />
                <p className="tabular-nums text-xs text-dim">{e.period}</p>
                <p className="mt-1 font-display text-xl font-bold">{e.what}</p>
                <p className="text-muted">{e.org}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Stage 3: About stays short. The rest is folded here, not deleted; a link to one of these sections opens it. */}
        <details ref={moreRef} className="group border-t border-line pt-6" data-testid="about-more">
          <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 text-lg font-semibold text-ink [&::-webkit-details-marker]:hidden">
            Show more: how I think, certificates, writing, tools and how claims are labelled <Icon name="down" size={18} className="transition-transform group-open:rotate-180" />
          </summary>
          <div className="mt-10 grid gap-20">
          <section aria-labelledby="how-i-think-h" id="how-i-think">
            <SectionHeader id="how-i-think-h" eyebrow="How I think" title="Observe → frame → research → hypothesize → build → measure → learn → iterate."
              intro="The loop I run on every problem. Select a stage to see where it shows up in real work on this site." />
            <OperatingLoop idPrefix="about-loop" figure={<CinematicImage id="how-i-think" tag sizes="(min-width: 1024px) 460px, 100vw" className="mb-4 overflow-hidden rounded-xl border border-line" />} />
          </section>

        <section aria-labelledby="certifications-h" id="certifications">
          <SectionHeader id="certifications-h" eyebrow="Certifications" title="Top certificates"
            intro={`Four of ${certificationCount}, with issuer and issue date as stated. Where no date was supplied, none is shown.`} />
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" data-testid="top-certs">
            {topCertificates.map((c) => (
              <li key={c.title} className="card flex flex-col p-5">
                <p className="label">{c.issuer}</p>
                <p className="mt-3 font-display text-lg font-bold leading-snug">{c.title}</p>
                <p className="mt-auto pt-4 tabular-nums text-sm text-dim">{c.date ?? "Date not stated"}</p>
              </li>
            ))}
          </ul>
          <details className="group mt-6" data-testid="all-certs">
            <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-lg border border-line px-5 text-sm font-medium hover:border-ink">
              All certificates ({certificationCount})<Icon name="arrow" size={16} className="rotate-90 transition-transform group-open:-rotate-90" />
            </summary>
          <div className="mt-6"><CertSummary /></div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {certificationGroups.map((c) => {
              const items = [...c.items].sort((a, b) => monthIdx(b.date) - monthIdx(a.date));
              const dated = items.filter((i) => i.date).map((i) => i.date!);
              const span = dated.length ? (dated[0] === dated[dated.length - 1] ? dated[0] : `${dated[dated.length - 1]} – ${dated[0]}`) : "Dates not stated";
              return (
                <article key={c.issuer} className="card flex flex-col overflow-hidden" data-testid="cert-group">
                  <header className="flex items-center gap-3 border-b border-line-soft bg-raise/40 px-5 py-4">
                    {c.logo
                      ? <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white p-1.5"><img src={asset(c.logo)} alt="" width={28} height={28} className="size-7" /></span>
                      : <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-xl border border-line font-display text-sm font-bold text-ink">{c.issuer.split(/\s+/).map((w) => w[0]).join("").slice(0, 3)}</span>}
                    <div className="min-w-0">
                      <h3 className="font-display text-lg font-bold leading-tight">{c.issuer}</h3>
                      <p className="tabular-nums text-sm text-dim">{c.items.length} {c.items.length === 1 ? "certificate" : "certificates"} · {span}</p>
                    </div>
                  </header>
                  <ul className="grid flex-1 content-start gap-0 px-5 py-2">
                    {items.map((i) => (
                      <li key={i.title} className="grid grid-cols-[1fr_auto] items-start gap-3 border-t border-line-soft py-3 first:border-0">
                        <span className="flex items-start gap-3 text-sm leading-snug text-ink-soft">{i.badge && <img src={asset(i.badge)} alt={`${c.issuer} badge: ${i.title}`} width={48} height={48} loading="lazy" className="size-12 shrink-0" />}<span>{i.url ? <a href={i.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-ink">{i.title}</a> : i.title}</span></span>
                        <span className={cx("mt-0.5 whitespace-nowrap rounded-lg border px-2 py-0.5 tabular-nums text-sm", i.date ? "border-line text-muted" : "border-dashed border-line text-dim")}>{i.date ?? "Date not stated"}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
          </details>
          <p className="mt-3 text-xs text-dim">Titles, issuers and dates as supplied by Gaurav. Verification links will be added when supplied — none is shown or implied until then. Logos are trademarks of their owners, shown only to identify the issuer.</p>
        </section>

        <section aria-labelledby="learning-h" id="learning">
          <SectionHeader id="learning-h" eyebrow="Professional learning" title="Structured programmes" />
          <ul className="grid gap-3 md:grid-cols-2">
            {education.filter((e) => e.kind !== "Degree").map((e) => (
              <li key={e.id} className="card p-5" data-testid="programme">
                <p className="tabular-nums text-xs text-dim">{e.period} · {e.kind}</p>
                <p className="mt-1 font-display text-lg font-bold">{e.what}</p>
                <p className="text-muted">{e.org}</p>
                {"note" in e && e.note && <p className="mt-2 text-sm text-dim">{e.note}</p>}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="writing-h">
          <SectionHeader id="writing-h" eyebrow="Writing" title="Writing and research" />
          <div className="mb-6"><NewsletterFeature headingLevel={3} /></div>
          <p className="mb-6"><ButtonLink to="/writing/the-teardown" icon="arrow">Open The Teardown</ButtonLink> <span className="ml-2 text-sm text-dim">The latest edition, three to start with, and the subscriber count.</span></p>
          <ul className="divide-y divide-line border-y border-line">
            {/* The Teardown is already featured just above (NewsletterFeature); list only the other writing */}
            {writing.filter((w) => w.title !== newsletter.name).map((w) => (
              <li key={w.title} className="grid gap-1 py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-baseline sm:gap-6">
                <span>
                  <span className="font-medium">{w.title}</span> <Pill tone={w.status === "VERIFIED" ? "green" : "amber"} className="ml-1 align-middle">{w.status}</Pill>
                  <span className="mt-1 block text-sm text-muted">{w.detail}</span>
                </span>
                {w.href.startsWith("http") ? <a href={w.href} target="_blank" rel="noopener noreferrer" className="text-sm text-ink underline underline-offset-4">Open on LinkedIn</a>
                  : <Link to={w.href} className="text-sm text-ink underline underline-offset-4">Open the case studies</Link>}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="tools-h">
          <SectionHeader id="tools-h" eyebrow="Skills & tools" title="From the CV" action={<ButtonLink to="/skills" icon="arrow">Skills library with evidence</ButtonLink>} />
          <dl className="divide-y divide-line border-y border-line">
            {Object.entries(tools).map(([g, items]) => (
              <div key={g} className="grid gap-1 py-3 sm:grid-cols-[12rem_1fr] sm:gap-6"><dt className="font-medium">{g}</dt><dd className="text-ink-soft">{items.join(", ")}</dd></div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="evidence-h" id="evidence">
          <SectionHeader id="evidence-h" eyebrow="Evidence system" title="How claims are labelled" intro="The site makes unsupported claims hard to state. Every highlight carries one of these labels." />
          <dl className="divide-y divide-line border-y border-line">
            {LEVELS.map(([k, tone, d]) => (
              <div key={k} className="grid gap-1 py-3 sm:grid-cols-[12rem_1fr] sm:items-baseline sm:gap-6"><dt><Pill tone={tone as "green"}>{k}</Pill></dt><dd className="text-ink-soft">{d}</dd></div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="credits-h">
          <SectionHeader id="credits-h" eyebrow="Credits" title="Third-party assets" />
          <p className="max-w-3xl text-muted">The 3D Earth of case studies uses textures by <a href={EARTH_CREDIT.href} target="_blank" rel="noopener noreferrer" className="text-ink underline underline-offset-4">Solar System Scope</a>, licensed <a href={EARTH_CREDIT.license} target="_blank" rel="noopener noreferrer" className="text-ink underline underline-offset-4">CC BY 4.0</a> and based on NASA imagery, as distributed with three.js; resized for the web. All sound is synthesised in the browser and original.</p>
        </section>
          </div>
        </details>
      </Container>
    </>
  );
}
