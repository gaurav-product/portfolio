import { aiUse, aiUseProofId } from "~/content/ai-use";
import { ProofMark } from "~/components/Proof";

/** "What AI did / What I did", from the project's own files, or "Not recorded". */
export function AiUseLine({ slug }: { slug: string }) {
  const u = aiUse(slug), id = aiUseProofId(slug);
  return (
    <dl className="mb-10 grid gap-3 border-y border-line py-4 text-small sm:grid-cols-2 sm:gap-6" data-testid="ai-use" data-proof-scope>
      <div><dt className="font-semibold text-ink">What AI did{id && <ProofMark id={id} />}</dt><dd className="mt-1 text-ink-soft">{u.ai}</dd></div>
      <div><dt className="font-semibold text-ink">What I did</dt><dd className="mt-1 text-ink-soft">{u.me}{u.meHref && <> <a href={u.meHref} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">See the record</a></>}</dd></div>
    </dl>
  );
}
