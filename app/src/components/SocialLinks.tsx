import { profile } from "~/content/profile";
import { Icon } from "./Icon";
import { cx } from "./ui";

/** Gaurav's public accounts as one row of named links, from the one list in content/profile.ts.
 *  `rest` leaves out LinkedIn and GitHub where they are already shown above it (footer, Contact). */
export function SocialLinks({ show = "all", label, className }: { show?: "all" | "rest"; label?: string; className?: string }) {
  const accounts = show === "rest" ? profile.social.filter((s) => s.id !== "linkedin" && s.id !== "github") : profile.social;
  return (
    <div className={className} data-testid="social-links">
      {label && <p className="mono-label mb-2 text-muted">{label}</p>}
      <ul className="flex flex-wrap gap-2" aria-label={label ?? "Gaurav's accounts"}>
        {accounts.map((s) => (
          <li key={s.id}>
            <a href={s.href} target="_blank" rel="noopener noreferrer"
              className={cx("inline-flex min-h-10 items-center gap-2 rounded-full border border-line px-3 text-[13.5px] text-muted transition-colors hover:border-ink/40 hover:text-ink")}>
              <Icon name={s.id} size={16} />{s.name}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
