import { play } from "~/lib/sound";
import { newsletter } from "~/content/newsletter";
import { SocialLinks } from "~/components/SocialLinks";
import { Fragment, useState, type CSSProperties } from "react";
import { Link } from "react-router";
import { profile } from "~/content/profile";
import { PageHero, Container, ButtonLink, Button } from "~/components/ui";
import { Icon } from "~/components/Icon";
import { seo, asset } from "~/lib/meta";
import { track } from "~/lib/analytics";

export const meta = () => seo("Contact", `Email ${profile.name}, or find me on LinkedIn and GitHub. Available to interview now.`, "/contact");

const { email } = profile.contact;
/** The address in readable pieces: words from my name, then the rest. On a phone it may break before the @. */
const EMAIL_PARTS = email.match(/gaurav|kumar|singh|\d+|@\w+|\.\w+/g)!;

/** No backend and no data collection: the form validates, then opens the
 *  visitor's own email app with the message prefilled. It says so. */
export default function Contact() {
  const [form, setForm] = useState({ name: "", org: "", message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (form.name.trim().length < 2) er.name = "Please enter your name.";
    if (form.message.trim().length < 10) er.message = "Please write a little more, at least 10 characters.";
    setErrors(er);
    if (Object.keys(er).length) { document.getElementById(`c-${Object.keys(er)[0]}`)?.focus(); return; }
    const subject = `Portfolio enquiry from ${form.name.trim()}${form.org.trim() ? ` (${form.org.trim()})` : ""}`;
    track("contact_click", { via: "form" });
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(form.message.trim())}`;
    setSent(true);
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(email); setCopied(true); play("done"); setTimeout(() => setCopied(false), 2500); } catch { setCopied(false); }
  };

  return (
    <>
      <PageHero scene="contact" title="Let's talk about your team." intro="Email is the quickest way to reach me. I'm available to interview now and can join immediately." />
      <Container wide className="grid gap-16 pb-20 pt-6 lg:gap-24">
        <section aria-labelledby="direct">
          <h2 id="direct" className="sr-only">Email me</h2>
          {/* the address rises in pieces, after the title */}
          <p className="text-statement"><a href={`mailto:${email}`} onClick={() => track("contact_click", { via: "email" })} className="email-address underline-offset-8 hover:underline" data-testid="email-address">
            {EMAIL_PARTS.map((w, i) => <Fragment key={i}>{w.startsWith("@") && <wbr />}<span className="wd" style={{ "--i": i } as CSSProperties}>{w}</span></Fragment>)}
          </a></p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button onClick={copy} variant="primary" icon={copied ? "check" : "copy"} aria-live="polite" className="js-only" data-testid="copy-email">{copied ? "Copied. Talk soon." : "Copy email"}</Button>
            <ButtonLink to={asset(profile.cvFile)} download="Gaurav-Kumar-Singh-CV.pdf" icon="download" onClick={() => track("cv_downloaded", { from: "contact" })}>Download CV (PDF)</ButtonLink>
          </div>
        </section>
        <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <section aria-labelledby="elsewhere">
          <h2 id="elsewhere" className="text-card">Find me elsewhere</h2>
          <ul className="mt-5 divide-y divide-line border-y border-line">
            <li><a href={profile.contact.linkedin} target="_blank" rel="noopener noreferrer" className="flex min-h-14 items-center gap-3 hover:underline underline-offset-4"><Icon name="linkedin" />{profile.contact.linkedinLabel}<Icon name="external" size={14} className="ml-auto text-dim" /></a></li>
            <li><a href={profile.contact.github} target="_blank" rel="noopener noreferrer" className="flex min-h-14 items-center gap-3 hover:underline underline-offset-4"><Icon name="github" />{profile.contact.githubLabel}<Icon name="external" size={14} className="ml-auto text-dim" /></a></li>
            {newsletter.url && <li><a href={newsletter.url} target="_blank" rel="noopener noreferrer" className="flex min-h-14 items-center gap-3 py-3 hover:underline underline-offset-4"><Icon name="mail" /><span>Subscribe to {newsletter.name} <span className="text-dim">· {newsletter.cadence.toLowerCase()} on {newsletter.platform}</span></span><Icon name="external" size={14} className="ml-auto text-dim" /></a></li>}
            <li><Link to="/cv" className="flex min-h-14 items-center gap-3 hover:underline underline-offset-4"><Icon name="research" />View CV online</Link></li>
          </ul>
          <SocialLinks show="rest" label="Follow the build" className="mt-8" />
          <p className="mt-6 flex items-center gap-2 text-ink-soft" data-testid="contact-location"><Icon name="pin" size={20} />Based in {profile.location}</p>
          <p className="mt-2 text-small text-dim">My phone number isn't on the public CV. Ask, and I'll share it.</p>
        </section>

        <section aria-labelledby="compose" className="card self-start p-6 sm:p-8">
          <h2 id="compose" className="font-display text-card">Write a message</h2>
          <p className="mt-1 text-small text-muted">This opens your email app with the message ready. This site doesn't send or keep it.</p>
          <form noValidate onSubmit={submit} className="mt-6 grid gap-4">
            {([["name", "Your name", "text", true], ["org", "Company or team (optional)", "text", false]] as const).map(([k, l, t, req]) => (
              <div key={k}>
                <label htmlFor={`c-${k}`} className="mb-1.5 block text-small font-semibold">{l}</label>
                <input id={`c-${k}`} type={t} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} required={req} maxLength={120}
                  aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `c-${k}-err` : undefined} className="field" autoComplete={k === "name" ? "name" : "organization"} />
                {errors[k] && <p id={`c-${k}-err`} className="mt-1 text-small text-red">{errors[k]}</p>}
              </div>
            ))}
            <div>
              <label htmlFor="c-message" className="mb-1.5 block text-small font-semibold">Message</label>
              <textarea id="c-message" rows={6} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required maxLength={3000}
                aria-invalid={!!errors.message} aria-describedby={errors.message ? "c-message-err" : undefined} className="field" />
              {errors.message && <p id="c-message-err" className="mt-1 text-small text-red">{errors.message}</p>}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit" icon="mail">Open in my email app</Button>
              <button type="button" onClick={() => { setForm({ name: "", org: "", message: "" }); setErrors({}); setSent(false); }} className="min-h-11 rounded-xl px-4 text-muted hover:text-ink">Clear</button>
            </div>
            {sent && <p role="status" className="text-small text-ink">Your email app should now be open with the message. If nothing happened, email {email} directly.</p>}
          </form>
        </section>
        </div>
      </Container>
    </>
  );
}
