import { Form, Link } from "react-router";
import { Button, PageHero } from "~/components/ui";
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
    <PageHero note="Page not found" title="This page has moved or never existed. Here's the work instead."
      intro="Search for it, or start with one of these.">
      <Form method="get" action="/search" role="search" className="flex max-w-xl gap-2">
        <label htmlFor="nf-q" className="sr-only">Search the site</label>
        <input id="nf-q" name="q" type="search" required placeholder="A project, a company, a skill" className="field h-12" />
        <Button type="submit" variant="primary">Search</Button>
      </Form>
      <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2">
        {WAYS_ON.map(([name, to]) => <li key={to}><Link to={to} className="inline-flex min-h-11 items-center underline underline-offset-4">{name}</Link></li>)}
      </ul>
    </PageHero>
  );
}
