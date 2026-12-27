/** The buttons OS shows before the first question and after the tour, in the language of the conversation.
 *  Each one is a sentence he answers himself: tests/unit/os-buttons.test.ts presses them all. */
import type { Reply } from "./lang";
import { L } from "./brain/words";

export const tourButton = (r: Reply) => L("Quick tour", "Chhota tour dikhao", "छोटा टूर", r);
const matchJob = (r: Reply) => L("Match a job", "Job match karo", "नौकरी से मिलाओ", r);

/** What most visitors come for, after the quick tour. */
export const quickPaths = (r: Reply) => [
  L("I'm a recruiter", "Main recruiter hoon", "मैं रिक्रूटर हूँ", r), matchJob(r),
  L("Compare two products", "Do products compare karo", "दो प्रोडक्ट की तुलना करो", r), L("Show me a demo", "Mujhe demo dikhao", "मुझे डेमो दिखाओ", r),
];
export const afterTour = (r: Reply) => [
  matchJob(r), L("What can't he do yet?", "Woh abhi kya nahi kar sakte?", "वे अभी क्या नहीं कर सकते?", r), L("Write to Gaurav", "Gaurav ko email likho", "गौरव को ईमेल लिखो", r),
];
