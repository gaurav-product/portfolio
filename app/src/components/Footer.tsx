import { Link } from "react-router";
import { NAV } from "~/content/nav";
import { profile } from "~/content/profile";
import { newsletter } from "~/content/newsletter";
import { Container } from "./ui";
import { Icon } from "./Icon";
import { Wordmark } from "./Header";
import { SocialLinks } from "./SocialLinks";
import { asset } from "~/lib/meta";

// the one 3D page (the solar system) sits behind the "Playground" link.
// Lab Notes are left out of the menus while every note is an unpublished draft.
const FOOTER_EXTRA = [
  { to: "/experience", label: "Experience" },
  { to: "/case-studies", label: "Case studies" },
  { to: "/contact", label: "Contact" },
  { to: "/demos", label: "Try my products" },
  { to: "/recruiter", label: "Recruiter Mode" },
  { to: "/product-thinking", label: "Product Thinking" },
  { to: "/skills", label: "Skills" },
  { to: "/proof", label: "Proof" },
  { to: "/playground", label: "Playground" },
] as const;

export function Footer() {
  return (
    <footer className="mt-16 border-t border-[var(--hair)] sm:mt-28 print:hidden">
      <Container wide className="grid gap-12 py-16 md:grid-cols-[1fr_0.7fr_1.3fr] lg:grid-cols-[1.3fr_1fr_1fr]">
        <div>
          <p className="text-section" aria-hidden="true"><Wordmark /></p>
          <p className="sr-only">{profile.brand}: {profile.brandLine}</p>
          <p className="mt-4 max-w-sm text-small text-muted">Every claim has a label. Where I can't prove something, I say so. <Link to="/proof" className="text-ink underline underline-offset-4">See every claim and its proof</Link></p>
        </div>
        <nav aria-label="Footer">
          <p className="label mb-3">Site</p>
          <ul className="grid gap-x-4 text-small min-[16em]:grid-cols-2 md:max-lg:grid-cols-1">
            {[...NAV, ...FOOTER_EXTRA].map((n) => <li key={n.to}><Link to={n.to} className="inline-flex min-h-8 items-center text-muted hover:text-ink">{n.label}</Link></li>)}
          </ul>
        </nav>
        <div>
          <p className="label mb-3">Contact</p>
          <ul className="grid gap-2 text-small">
            <li><a href={`mailto:${profile.contact.email}`} className="inline-flex min-h-7 max-w-full items-center gap-2 text-muted hover:text-ink"><Icon name="mail" /><span className="break-all">{profile.contact.email}</span></a></li>
            <li><a href={profile.contact.linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-7 items-center gap-2 text-muted hover:text-ink"><Icon name="linkedin" />LinkedIn</a></li>
            <li><a href={profile.contact.github} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-7 items-center gap-2 text-muted hover:text-ink"><Icon name="github" />GitHub</a></li>
            {newsletter.url && <li><a href={newsletter.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-7 items-center gap-2 text-muted hover:text-ink"><Icon name="mail" />{newsletter.name} newsletter</a></li>}
            <li><a href={asset(profile.cvFile)} download="Gaurav-Kumar-Singh-CV.pdf" className="inline-flex min-h-7 items-center gap-2 text-muted hover:text-ink"><Icon name="download" />Download CV (PDF)</a></li>
          </ul>
          <SocialLinks show="rest" label="Follow the build" className="mt-5" />
        </div>
      </Container>
      <Container wide className="flex flex-wrap justify-between gap-2 border-t border-line-soft py-5 text-small text-dim">
        <span>© {new Date().getFullYear()} {profile.name}. Text and case studies are mine; the code is MIT.</span>
        <span>Screenshots come from each project's own files, or from running it with sample data. Other pictures are covers or 3D renders, and say so.</span>
      </Container>
    </footer>
  );
}
