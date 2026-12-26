import { Link } from "react-router";
import { districts } from "~/content/districts";
import { worlds } from "~/content/universe";
import { corpus } from "~/content/corpus";
import { IDEAS_NOT_BUILT } from "~/content/projects";
import { ProofMark } from "~/components/Proof";
import { PageHero, Container } from "~/components/ui";
import { Icon } from "~/components/Icon";
import { seo } from "~/lib/meta";

export const meta = () => seo("Playground", "The 3D side of the site in one place: the solar system, the 3D city and its districts, the project worlds, the guided tour and two ideas not built.", "/playground");

/** Stage 3.1: the 3D pages leave the menus and live behind one footer link. Each keeps its own address. */
const ITEMS = [
  { to: "/universe", name: "Solar system", line: `Gaurav.OS at the centre, one planet per project, and the Earth holding all ${corpus.counts.written} daily case studies.` },
  { to: "/worlds", name: "Project worlds", line: `${worlds.length} projects, each as a 3D building with its screenshots and case study floor by floor.` },
  { to: "/explore", name: "3D city", line: "Six districts, from Product Leadership to AI & Safety, each opening real pages of this site." },
  { to: "/writing/the-teardown/3d", name: "The Teardown workshop", line: "The newsletter as a 3D workshop, with its editions on the walls." },
  { to: "/tour", name: "Guided tour", line: "Eight stages through the work; plays on its own or step by step." },
] as const;

export default function Playground() {
  return (
    <>
      <PageHero eyebrow="Playground" title="The site in 3D"
        intro="For fun, and for a different way in. Everything here is also on the normal pages, so nothing is lost if you skip it. Needs a recent browser; phones get a lighter version." />
      <Container className="py-10">
        <ul className="divide-y divide-line border-y border-line" data-testid="playground-list">
          {ITEMS.map((i) => (
            <li key={i.to}>
              <Link to={i.to} className="group grid gap-1 py-5 sm:grid-cols-[14rem_1fr_auto] sm:items-baseline sm:gap-6">
                <span className="text-xl font-semibold">{i.name}</span>
                <span className="text-muted">{i.line}</span>
                <Icon name="arrow" size={20} className="hidden transition-transform group-hover:translate-x-1 sm:block" />
              </Link>
            </li>
          ))}
        </ul>
        <section aria-labelledby="ideas-h" className="mt-12" data-testid="playground-ideas">
          <h2 id="ideas-h" className="text-xl font-semibold">Two ideas, not built</h2>
          <p className="mt-3 text-muted">Written up as concepts; no product exists. {IDEAS_NOT_BUILT.map((i, n) => (
            <span key={i.name}>{n > 0 && " and "}<Link to={i.href} className="text-ink underline underline-offset-4">{i.name}</Link><ProofMark id={`idea:${i.name}`} /></span>
          ))}. Both are on <Link to="/ventures" className="text-ink underline underline-offset-4">Emerging Ventures</Link>.</p>
        </section>
        <h2 className="mt-12 text-xl font-semibold">Districts of the 3D city</h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {districts.map((d) => (
            <li key={d.id}><Link to={`/districts/${d.id}`} className="inline-flex min-h-11 items-center rounded-[10px] border border-line px-4 text-sm hover:border-ink">{d.name}</Link></li>
          ))}
        </ul>
      </Container>
    </>
  );
}
