// The one-page product overview ("kay.ai במבט אחד"), rendered from HTML to
// client/public/guides/overview/1.png. Same design language as the app: one
// light tinted neutral, ink type, Kaya's teal as the only accent, Heebo, and a
// REAL screenshot of the product as the hero (not a mock-up).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { OVERVIEW } from "./overviewContent.mjs";

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

function html(fontDir, heroDataUrl) {
  const font = (file) => pathToFileURL(path.join(fontDir, file)).href;
  const c = OVERVIEW;
  return `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><style>
@font-face{font-family:Heebo;src:url(${font("heebo-hebrew-wght-normal.woff2")}) format("woff2");font-weight:100 900;unicode-range:U+0590-05FF,U+200C-2010,U+20AA,U+25CC,U+FB1D-FB4F}
@font-face{font-family:Heebo;src:url(${font("heebo-latin-wght-normal.woff2")}) format("woff2");font-weight:100 900}
:root{--ink:hsl(215 28% 12%);--muted:hsl(215 12% 38%);--line:hsl(195 16% 84%);--brand:hsl(184 64% 28%);--soft:hsl(184 45% 92%)}
*{box-sizing:border-box;margin:0}
body{width:794px;font-family:Heebo,sans-serif;color:var(--ink);background:linear-gradient(180deg,hsl(186 42% 95%),hsl(204 34% 95%));line-height:1.55}
.page{padding:44px 48px 0}
.mark{display:flex;align-items:center;gap:10px;font-weight:600;font-size:15px}
.mark i{width:30px;height:30px;border-radius:50%;background:var(--ink);color:#fff;display:grid;place-items:center;font-style:normal;font-size:14px;box-shadow:0 0 0 2px #fff,0 0 0 4px var(--brand)}
h1{font-size:40px;font-weight:500;letter-spacing:-.02em;line-height:1.15;margin-top:28px}
.lead{font-size:17px;color:var(--muted);margin-top:12px;max-width:600px}
.hero{margin-top:28px;border-radius:16px;overflow:hidden;border:1px solid var(--line);box-shadow:0 18px 40px -18px rgba(15,23,32,.35);background:#fff}
.hero img{display:block;width:100%}
h2{font-size:13px;font-weight:500;color:var(--brand);margin:40px 0 14px}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.item{background:#fff;border:1px solid var(--line);border-radius:14px;padding:16px 18px}
.item b{display:block;font-weight:500;font-size:16px}
.item span{display:block;font-size:14px;color:var(--muted);margin-top:3px}
.num{font-size:12px;color:var(--brand);font-variant-numeric:tabular-nums;margin-bottom:6px;display:block}
.steps{display:grid;grid-template-columns:repeat(3,1fr);background:#fff;border:1px solid var(--line);border-radius:14px}
.steps>div{padding:16px 18px}.steps>div+div{border-right:1px solid var(--line)}
.t{display:block;font-weight:500;font-size:16px}.d{display:block;font-size:14px;color:var(--muted);margin-top:3px}
.gains{display:grid;grid-template-columns:1fr 1fr;gap:8px 24px;font-size:15px}
.gains p{display:flex;gap:10px;align-items:baseline}.gains p:before{content:"";width:6px;height:6px;border-radius:50%;background:var(--brand);flex:none;transform:translateY(-2px)}
.trust{margin-top:40px;background:var(--soft);border-radius:14px;padding:18px 20px;display:grid;gap:8px;font-size:15px}
.trust b{font-weight:600}
footer{margin-top:40px;padding:18px 48px 24px;border-top:1px solid var(--line);display:flex;justify-content:space-between;font-size:14px;color:var(--muted)}
footer b{color:var(--ink);font-weight:500}
</style></head><body><div class="page">
<div class="mark"><i>ק</i>kay.ai</div>
<h1>${esc(c.title)}</h1><p class="lead">${esc(c.lead)}</p>
<div class="hero"><img src="${heroDataUrl}" alt=""></div>
<h2>${esc(c.whatHeading)}</h2>
<div class="grid">${c.what.map(([t, d], i) => `<div class="item"><span class="num">0${i + 1}</span><b>${esc(t)}</b><span>${esc(d)}</span></div>`).join("")}</div>
<h2>${esc(c.howHeading)}</h2>
<div class="steps">${c.how.map(([t, d], i) => `<div><span class="num">${c.stepLabel} ${i + 1}</span><b class="t">${esc(t)}</b><span class="d">${esc(d)}</span></div>`).join("")}</div>
<h2>${esc(c.gainsHeading)}</h2>
<div class="gains">${c.gains.map((g) => `<p>${esc(g)}</p>`).join("")}</div>
<div class="trust">${c.trust.map(([t, d]) => `<p><b>${esc(t)}</b> ${esc(d)}</p>`).join("")}</div>
</div><footer><b>${esc(c.contact.name)}</b><span dir="ltr">${c.contact.lines.map(esc).join(" · ")}</span></footer></body></html>`;
}

export async function renderOverview(browser, appPage, base, root, outFile) {
  // Hero: the app as it really looks — a client open and a finished answer.
  const hero = await appPage.screenshot({ type: "jpeg", quality: 90 });
  const heroUrl = `data:image/jpeg;base64,${hero.toString("base64")}`;
  const fontDir = path.join(root, "client/node_modules/@fontsource-variable/heebo/files");
  const tmp = path.join(os.tmpdir(), `kay-overview-${Date.now()}.html`);
  fs.writeFileSync(tmp, html(fontDir, heroUrl));

  const page = await browser.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 2 });
  await page.goto(pathToFileURL(tmp).href);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: outFile, fullPage: true });
  await page.close();
  fs.rmSync(tmp);
}
