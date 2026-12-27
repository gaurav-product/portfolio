/** What the quick tour says, in English, Hinglish and Hindi. */
import type { ProofLabel } from "~/content/proof";
import type { TOUR_STOPS } from "./tour";

type Three = [en: string, hinglish: string, hi: string];
/** Only facts that the marked line of the stop holds: its numbers are the page's own. */
export const SAYS: Record<(typeof TOUR_STOPS)[number], Three> = {
  "cc-pivot": [
    "He starts with research. Here it rejected his own first idea, so he built something else.",
    "Woh research se shuru karte hain. Yahan research ne unka apna pehla idea galat bataya, isliye unhone kuch aur banaya.",
    "वे रिसर्च से शुरू करते हैं। यहाँ रिसर्च ने उनका अपना पहला आइडिया ग़लत बताया, इसलिए उन्होंने कुछ और बनाया।"],
  "gg-heldout": [
    "He tests honestly. His app passed every test while he tuned it. On new questions it got 37 of 42, then 21 of 28, and he shows both.",
    "Woh imaandaari se test karte hain. Tuning ke dauraan app har test mein pass hua. Naye sawaalon par 42 mein se 37, phir 28 mein se 21 sahi hue, aur woh dono dikhate hain.",
    "वे ईमानदारी से जाँचते हैं। ट्यूनिंग के दौरान ऐप हर टेस्ट में पास हुआ। नए सवालों पर 42 में से 37, फिर 28 में से 21 सही हुए, और वे दोनों दिखाते हैं।"],
  "sb-scenarios": [
    "He checks what AI says about wellness, with 160 public test scenarios.",
    "AI wellness ke baare mein kya kehta hai, woh use 160 public test scenarios se jaanchte hain.",
    "AI वेलनेस के बारे में क्या कहता है, वे इसे 160 सार्वजनिक टेस्ट से जाँचते हैं।"],
  "role-ask": [
    "He has done this in a job too: product, research and analysis at Adhyatm Sadhna Kendra.",
    "Yeh kaam unhone naukri mein bhi kiya hai: product, research aur analysis, Adhyatm Sadhna Kendra mein.",
    "यह काम उन्होंने नौकरी में भी किया है: प्रोडक्ट, रिसर्च और एनालिसिस, अध्यात्म साधना केंद्र में।"],
};
export const LABEL_SAYS: Record<ProofLabel, Three> = {
  public: ["Public proof", "Public proof", "सार्वजनिक सबूत"], request: ["On request", "Maangne par", "माँगने पर"],
  word: ["My word", "Unki baat", "उनकी बात"], unproven: ["Not proven", "Sabit nahi", "साबित नहीं"],
};
export const NEXT: Three = ["Next", "Aage", "आगे"], FINISH: Three = ["Finish", "Khatam", "समाप्त"], STOP: Three = ["Stop", "Rokiye", "रोकिए"];
export const LAST: Three = ["That's Gaurav in four stops. What next?", "Yeh the Gaurav, chaar stops mein. Ab kya dekhna hai?", "ये थे गौरव, चार पड़ावों में। अब क्या देखना है?"];
export const THE_LINE: Three = ["The line on this page", "Is page ki line", "इस पेज की पंक्ति"];
export const count = (n: number, of: number): Three => [`${n} of ${of}`, `${of} mein se ${n}`, `${of} में से ${n}`];
