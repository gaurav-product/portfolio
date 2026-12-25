/**
 * Builds the Oz design sheet as one static HTML page (both versions, nine
 * expressions, large and at the real 56 px size).
 * Run: node design/oz/render.mjs   (bundles this file, writes HTML and a PNG)
 */
import { renderToStaticMarkup } from "react-dom/server";
import { EXPRESSIONS, OzDraft, type Variant } from "./OzDraft";

const LABEL: Record<string, string> = {
  happy: "Happy", thinking: "Thinking · notebook", curious: "Curious · magnifying glass", listening: "Listening · headphones",
  talking: "Talking · screen, pointing", proud: "Proud · flag", confused: "Confused", sorry: "Sorry", sleepy: "Sleepy",
};
const ABOUT: Record<Variant, [string, string]> = {
  a: ["A · Soft", "Closest to today's Oz. Soft gradient shading, a light rim on the right, a taller bean body. Hoodie with drawstrings, the G centred, full sleeves."],
  b: ["B · Crisp", "Cel-shaded with a firm outline that holds up at small size. Rounder body, longer legs, eyes with a green iris. Zip hoodie, a small G on the chest, sleeves pushed up."],
};

function Version({ v }: { v: Variant }) {
  return (
    <section className="version">
      <header><h2>{ABOUT[v][0]}</h2><p>{ABOUT[v][1]}</p></header>
      <div className="grid">
        {EXPRESSIONS.map((e) => (
          <figure key={e}><OzDraft variant={v} expr={e} size={200} uid="L" /><figcaption>{LABEL[e]}</figcaption></figure>
        ))}
      </div>
      <div className="small">
        <p className="note">Real size, 56 px (the guide button)</p>
        <div className="row">
          {EXPRESSIONS.map((e) => <div key={e} className="chip"><OzDraft variant={v} expr={e} size={56} uid="S" /></div>)}
        </div>
      </div>
    </section>
  );
}

export function sheetHtml(fontDir: string) {
  const body = renderToStaticMarkup(
    <main>
      <h1>Oz: two versions to choose from</h1>
      <p className="lede">Same character, nine expressions each. Pick A or B (or tell me what to take from each). Nothing is animated yet.</p>
      <div className="versions"><Version v="a" /><Version v="b" /></div>
    </main>,
  );
  return `<!doctype html><html><head><meta charset="utf-8"><title>Oz design sheet</title><style>
@font-face{font-family:"Space Grotesk";font-weight:500;src:url("${fontDir}/space-grotesk-latin-500-normal.woff2") format("woff2")}
@font-face{font-family:"Space Grotesk";font-weight:700;src:url("${fontDir}/space-grotesk-latin-700-normal.woff2") format("woff2")}
*{box-sizing:border-box;margin:0}
body{background:#080B09;color:#F4F7F4;font-family:"Space Grotesk",sans-serif;width:1560px}
main{padding:44px 48px 40px}
h1{font-size:34px;font-weight:700;letter-spacing:-.01em}
.lede{color:#A3ABA5;font-size:17px;margin-top:8px}
.versions{display:grid;grid-template-columns:1fr 1fr;gap:40px;margin-top:30px}
.version{border:1px solid #1E2621;border-radius:18px;padding:24px 22px 22px;background:#0B0F0C}
.version header h2{font-size:24px;font-weight:700;color:#B7FF35}
.version header p{color:#A3ABA5;font-size:14.5px;line-height:1.45;margin-top:6px;max-width:62ch}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:4px 8px;margin-top:14px}
figure{display:flex;flex-direction:column;align-items:center}
figure svg{display:block}
figcaption{font-size:13px;color:#C9D1CC;margin-top:-4px;text-align:center}
.small{margin-top:16px;border-top:1px solid #1E2621;padding-top:14px}
.note{font-size:13px;color:#A3ABA5}
.row{display:flex;gap:10px;margin-top:10px;flex-wrap:wrap}
.chip{width:62px;height:76px;display:grid;place-items:center;border-radius:12px;background:#080B09;border:1px solid #1E2621}
</style></head><body>${body}</body></html>`;
}
