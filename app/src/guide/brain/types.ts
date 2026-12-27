import type { AnswerKind } from "../machine";
import type { Reply } from "../lang";
import type { Match } from "~/lib/fit";

/** `action`: a way to try or open something (a live demo, a 3D world). It is shown as a button, never folded into the evidence. */
export interface GuideLink { label: string; to: string; action?: boolean }
export interface Turn { role: "visitor" | "guide"; text: string }

export interface GuideReply {
  /** Shown in the chat (plain text; lines starting with "• " render as a list). */
  text: string;
  /** What is spoken aloud: shorter, without bullets or URLs. */
  speech: string;
  lang: Reply;
  kind: AnswerKind;
  links: GuideLink[];
  /** A route the visitor explicitly asked to open ("open RupeeRadar"). */
  navigate?: string;
  /** Which brain produced the reply. "local" is the grounded on-device engine. */
  source: "local" | "remote";
  /** Set when the remote brain failed and the local one answered instead. */
  fellBack?: boolean;
  /** What the answer was about ("project:careconnect", "join", ...): follow-ups such as "tell me more" use it. */
  topic?: string;
  /** Three useful next questions, chosen from the topic. */
  next?: string[];
  /** A project answer is shown as a small card. */
  card?: ProjectCard;
  /** No checked answer: Google's AI could try, once the visitor has seen the notice and agreed. */
  aiOffer?: boolean;
  /** Entries of the proof file behind this answer, shown as proof cards. */
  proof?: string[];
  /** Two products, the same facts side by side. */
  compare?: Compare;
  /** Something for the visitor to fill in: which two products, or a job to match. */
  tool?: "compare" | "job";
  /** The start of an email to Gaurav, for the visitor to change and send. */
  mail?: boolean;
  /** The result of matching a job. It is worked out in the browser and stays there. */
  job?: Match[];
}

export interface Compare { names: [string, string]; /** [fact, first product, second product] */ rows: [string, string, string][]; tryIt: [GuideLink?, GuideLink?] }

/** Whether Oz may send a question without a checked answer to Google's AI: not asked yet, yes, or checked answers only. */
export type AiChoice = "ask" | "on" | "off";

export interface ProjectCard { slug: string; name: string; status: string; cover?: string; to: string; tryIt?: GuideLink }

/** The replaceable "brain". Implementations must only state verified portfolio facts. */
export interface Brain {
  readonly name: "local" | "remote";
  answer(input: { text: string; reply: Reply; history: Turn[]; topic?: string; ai?: AiChoice }, signal?: AbortSignal): Promise<GuideReply>;
}
