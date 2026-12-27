/** The quick tour: four stops on four real pages. Each stop is an entry of the proof file, shown where it is written. */
export const TOUR_STOPS = ["cc-pivot", "gg-heldout", "sb-scenarios", "role-ask"] as const;
/** "Give me a tour", "quick tour", "tour dikhao" */
export const ASKS_TOUR = /^tour[.! ]*$|\b(quick|short|60[- ]second|four[- ]stop) tour\b|\b(take|give|start|show|begin)\b.*\btour\b|\btour (dikhao|dikhaiye|karao|shuru|do)\b|टूर/i;
