/** A study's own title without the parts the page already shows: the company's name, a day number, and the general words
 *  "Product Management Case Study". Empty when nothing else is left. The archive's text itself is never changed. */
export function studyTitle({ company, title }: { company: string; title: string }): string {
  const rest = title.replace(/^Day \d+ — /, "").replace(/^[^:—]{1,45}?\s*(?:—|:)\s+/, "");
  if (rest === company || /^(.{0,30} )?(A )?Product (Management |Teardown( & Strategy)? ?)?(Case Study|Teardown)?$/i.test(rest) || /\((private|NYSE: \w+)\)|Limited/.test(rest)) return "";
  return rest[0].toUpperCase() + rest.slice(1);
}
