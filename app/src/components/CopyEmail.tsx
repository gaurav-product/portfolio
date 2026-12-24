import { useState } from "react";
import { profile } from "~/content/profile";
import { cx } from "~/components/ui";

/** Copies the public email address. If the clipboard refuses, the address is shown to select by hand.
 *  Without JavaScript the button is hidden; the "Email me" link beside it still works. */
export function CopyEmail({ className }: { className?: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const copy = async () => {
    try { await navigator.clipboard.writeText(profile.contact.email); setState("copied"); }
    catch { setState("failed"); }
    setTimeout(() => setState("idle"), 2500);
  };
  return (
    <span className={cx("js-only inline-flex items-center gap-2", className)}>
      <button type="button" onClick={copy} data-press data-testid="copy-email"
        className="inline-flex min-h-11 items-center rounded-full border border-line px-5 text-[15px] transition-[transform,border-color] hover:border-ink/40 active:scale-[.97]">
        {state === "copied" ? "Email copied" : "Copy email"}
      </button>
      <span role="status" className="text-sm text-muted">{state === "failed" ? `Copy failed. The address is ${profile.contact.email}` : ""}</span>
    </span>
  );
}
