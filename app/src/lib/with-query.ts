/** Carries an old address's query string and hash over to the new address (e.g. ?category=AI, #now). */
export const withQuery = (to: string, search: string, hash: string) => {
  const [path, toHash] = to.split("#");
  // a target with its own query keeps it; the old address's query is appended to it
  const joined = !search ? path : path.includes("?") ? `${path}&${search.replace(/^\?/, "")}` : path + search;
  return joined + (hash || (toHash ? `#${toHash}` : ""));
};
