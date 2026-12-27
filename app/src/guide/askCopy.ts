import { GUIDE_API_URL } from "./brain/remote";

/**
 * What the Ask page says about how OS answers. It has to be true on the day it is live, so
 * it follows the same switch as the AI itself: the Google wording appears only in a build
 * that has an AI endpoint (VITE_GUIDE_API_URL).
 */
export function askCopy(aiConnected: boolean) {
  return aiConnected
    ? {
        meta: "Ask OS about Gaurav's work: checked answers from his CV and project repositories first, Google's AI only if you agree. Unsupported questions are refused.",
        intro: "OS answers from checked answers built from the CV and project repositories, and unsupported asks are refused first. When no checked answer fits, he can ask Google's AI, but only if you agree. The AI sees only what this site says, and an AI answer that names a figure or name the site doesn't have is refused.",
      }
    : {
        meta: "Ask about Gaurav's work, in English or Hindi. Every answer is checked. If there's no answer, the guide says so.",
        intro: "The guide picks from answers Gaurav has checked. No AI model is connected. If nothing fits, it says so and shows you where to look.",
      };
}

export const ASK_COPY = askCopy(!!GUIDE_API_URL);
