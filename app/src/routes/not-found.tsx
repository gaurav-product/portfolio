import { Form, Link } from "react-router";
import { Container } from "~/components/ui";
import { seo } from "~/lib/meta";

/** No canonical or og:url: there is no /404 page to point at (the host serves this for any unknown
 *  path), and a not-found page is never indexed. */
export const meta = () => [
  ...seo("Page not found", "This page does not exist.", "/404").filter((t) => t.rel !== "canonical" && t.property !== "og:url"),
  { name: "robots", content: "noindex" },
];

const WAYS_ON = [
  ["Work", "/projects"],
  ["Case studies", "/case-studies"],
  ["Contact", "/contact"],
] as const;

export default function NotFound() {
  return (
    <Container className="py-24">
      <div className="paper max-w-2xl p-8 sm:p-12">
        <p className="label">Page not found</p>
        <h1 className="paper-text mt-3 text-sheet">This sheet isn't in the drawer.</h1>
        <p className="mt-4 text-muted">The link may be old or mistyped. Search for it, or start from one of these.</p>
        <Form method="get" action="/search" role="search" className="mt-8 flex gap-2">
          <label htmlFor="nf-q" className="sr-only">Search the site</label>
          <input id="nf-q" name="q" type="search" required placeholder="A project, a company, a skill" className="field h-12" />
          <button type="submit" className="inline-flex h-12 shrink-0 items-center rounded-lg bg-green px-5 text-small font-semibold text-green-ink transition hover:opacity-90 active:translate-y-px">Search</button>
        </Form>
        <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2">
          {WAYS_ON.map(([name, to]) => <li key={to}><Link to={to} className="underline decoration-line underline-offset-4 hover:decoration-ink">{name}</Link></li>)}
        </ul>
      </div>
    </Container>
  );
}
