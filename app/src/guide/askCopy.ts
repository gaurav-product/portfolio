import { GUIDE_API_URL } from "./brain/remote";

/**
 * What the Ask page says about how Oz answers. It has to be true on the day it is live, so
 * it follows the same switch as the AI itself: the Google wording appears only in a build
 * that has an AI endpoint (VITE_GUIDE_API_URL).
 */
export function askCopy(aiConnected: boolean) {
  return aiConnected
    ? {
        meta: "Ask Oz about Gaurav's work: checked answers from his CV and project repositories first, Google's AI only if you agree. Unsupported questions are refused.",
        intro: "Oz answers from checked answers built from the CV and project repositories, and unsupported asks are refused first. When no checked answer fits, he can ask Google's AI, but only if you agree. The AI sees only what this site says, and an AI answer that names a figure or name the site doesn't have is refused.",
      }
    : {
        meta: "Ask Oz about Gaurav's work: checked answers from his CV and project repositories. No live AI model; unsupported questions are refused.",
        intro: "Oz answers from checked answers built from the CV and project repositories. No language model is connected. Your question is checked for unsupported asks first; if nothing matches, Oz says so and suggests where to look.",
      };
}

export const ASK_COPY = askCopy(!!GUIDE_API_URL);
