/**
 * The small jobs OS does himself: light or dark mode, copying Gaurav's email, starting an email to him, and his own voice.
 * He never sends anything: the visitor checks the email and sends it from their own email app.
 * Opening a page or the CV is part of the brain (brain/local.ts).
 */
import type { Theme } from "~/lib/theme";

export type Job = { do: "theme"; to: Theme | "other" } | { do: "copy" } | { do: "mail"; /** they asked for a call or a meeting: he can only offer the email */ meet?: true } | { do: "voice"; on: boolean };

/** A question about a product or a person is not a job: "Does CareConnect have dark mode?", "How do I email him?" */
const QUESTION = /\b(how|what|which|why|when|does|did|has|had|is|was|can he|could he|will he)\b|\b(kaise|kya hai|kyun)\b|कैसे|क्यों|क्या है/i;
/** "Call Gaurav", "Can I book a meeting with him?", "Meeting book karo". Not "Does he do customer calls?" */
const MEET = /^(?:please |can (?:i|you|we) |could (?:i|you|we) |how (?:do|can) i |i want to |i(?:['’]d| would) like to |let['’]?s )*(?:(?:call|phone|ring|meet)(?: with)? (?:gaurav|him)\b|(?:book|schedule|set ?up|arrange|fix|plan) (?:a |an |the )?(?:quick |short |video |phone )?(?:meeting|call|interview|chat)\b)|\b(?:gaurav|unhe|unko|unse) (?:ko |se )?(?:call|phone|baat) kar|\b(?:meeting|call|interview) (?:book|schedule|fix|set) kar|(?:गौरव को|उन्हें|उनको) (?:कॉल|फ़ोन|फोन)|(?:मीटिंग|इंटरव्यू|कॉल) (?:बुक|तय|शेड्यूल)/i;
const HUSH = /^(?:please |os,? )*(?:(?:stop|quit) (?:talking|speaking)|be quiet|quiet|shut up|hush|mute(?: yourself| your voice| os)?|(?:turn |switch )?(?:your |the )?(?:voice|sound) off|(?:turn|switch) off (?:your |the )?(?:voice|sound)|don['’]?t (?:talk|speak)|bolna band kar\w*|chup(?: ho jao| raho| karo)?|(?:apni )?(?:awaa?z|voice) band kar\w*)(?: please| now)*$|^(?:बोलना|(?:अपनी )?आवाज़|आवाज) बंद कर|^चुप/i;
const ALOUD = /^(?:please |os,? )*(?:(?:turn |switch )?(?:your |the )?(?:voice|sound) on|(?:turn|switch) on (?:your |the )?(?:voice|sound)|unmute|(?:speak|talk|answer|reply) aloud|(?:apni )?(?:awaa?z|voice) (?:chalu|on|shuru) kar\w*|bol ?kar batao)(?: please)?$|^(?:अपनी )?(?:आवाज़|आवाज) (?:चालू|शुरू) कर/i;
const MAIL = /\b(e-?mail|mail|message|note)\b/i;

export function smallJob(text: string): Job | null {
  const q = text.trim();
  if (q.length > 120) return null;
  const line = q.replace(/[.!?।\s]+$/, "");
  if (HUSH.test(line)) return { do: "voice", on: false };
  if (ALOUD.test(line)) return { do: "voice", on: true };
  if (MEET.test(line)) return { do: "mail", meet: true };
  if (QUESTION.test(q)) return null;
  const mode = /\b(dark|night|light|day)[ -]?(mode|theme)\b|(डार्क|लाइट) ?(मोड|थीम)/i.exec(q);
  if (mode) return { do: "theme", to: /dark|night|डार्क/i.test(mode[0]) ? "dark" : "light" };
  if (/\b(change|switch|toggle)\b.*\b(theme|colou?rs?)\b|\b(theme|colou?rs?) (badlo|badliye|change karo)\b|थीम बदल/i.test(q)) return { do: "theme", to: "other" };
  if ((/\bcopy\b(?! of\b)/i.test(q) && /\b(e-?mail|mail)\b/i.test(q)) || /ईमेल.*कॉपी|कॉपी.*ईमेल/.test(q)) return { do: "copy" };
  // only to Gaurav: "write an email to my boss", or asking for his address, is not this job
  if (/\b(address|id|send me|give me|share)\b/i.test(q) || /\bto (?!gaurav\b|him\b)\w+/i.test(q)) return null;
  if ((/\b(write|draft|compose|start|send|prepare)\b/i.test(q) && (MAIL.test(q) || /\bwrite to (gaurav|him)\b/i.test(q))) || /^(please )?(e-?mail|message) (gaurav|him)\b/i.test(q)
    || (/\b(likho|likhiye|likhna|bhejo|bhejna|bhejiye)\b/i.test(q) && MAIL.test(q)) || /ईमेल.*(लिख|भेज)/.test(q)) return { do: "mail" };
  return null;
}

/** A start for the email. The visitor changes it, and sends it themselves. */
export const MAIL_SUBJECT = "Hello from your portfolio";
export const MAIL_BODY = "Hi Gaurav,\n\nI saw your work on Gaurav.OS and would like to talk about a role.\n\nRole:\nCompany:\nA good time to talk:\n";
export const mailLink = (to: string, subject: string, body: string) => `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\r?\n/g, "\r\n"))}`;
