// Builds the A4 portfolio from src/data/content.json.
// Usage: npm run pdf -- [--works=slug,slug] [--out=pdf/output/name.pdf]
import { readFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const c = JSON.parse(await readFile(resolve(root, "src/data/content.json"), "utf8"));
const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split("=").slice(1).join("=");

const wanted = arg("works")?.split(",") ?? c.projects.map((p) => p.slug);
if (wanted.length > 5) throw new Error("Select at most five works.");
const works = wanted.map((slug) => {
  const p = c.projects.find((x) => x.slug === slug);
  if (!p) throw new Error(`Unknown work "${slug}". Choose from: ${c.projects.map((x) => x.slug).join(", ")}`);
  return p;
});
const out = resolve(root, arg("out") ?? "pdf/output/Aditi-Raj-Portfolio.pdf");

const font = async (family, file, name, weight = 400) =>
  `@font-face{font-family:'${name}';font-weight:${weight};src:url(data:font/woff2;base64,${(await readFile(resolve(root, "node_modules", family, "files", file))).toString("base64")})}`;
const fonts = [
  await font("@fontsource/shippori-mincho", "shippori-mincho-latin-500-normal.woff2", "Mincho", 500),
  await font("@fontsource-variable/instrument-sans", "instrument-sans-latin-wght-normal.woff2", "Sans", "400 700"),
  await font("@fontsource/ibm-plex-mono", "ibm-plex-mono-latin-400-normal.woff2", "Mono"),
].join("");

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const list = (items) => `<ul>${items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;
const host = (u) => u.replace("https://", "");
const { profile: me } = c;

const pages = [];
const page = (label, body, cls = "") => pages.push({ label, body, cls });

page("", `
  <svg class="orb" viewBox="-110 -110 220 220">${Array.from({ length: 260 }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / 260, r = Math.sqrt(1 - y * y), a = i * 2.39996, z = Math.sin(a) * r;
    return `<circle cx="${(Math.cos(a) * r * 100).toFixed(1)}" cy="${(y * 100).toFixed(1)}" r="${(0.7 + (z + 1) * 0.5).toFixed(2)}" fill="${i % 17 ? "#f3c9da" : "#f2efe6"}" opacity="${(0.35 + (z + 1) * 0.3).toFixed(2)}"/>`;
  }).join("")}</svg>
  <p class="meta">${me.identity} · Portfolio ${new Date().getFullYear()}</p>
  <div class="bottom"><h1>Aditi Raj</h1><p class="lead">${esc(me.headline)}</p><p class="meta">${esc(me.focus)}<br>${esc(me.positioning)}</p></div>`, "cover");

page("Introduction", `
  <h2>Introduction</h2>
  <div class="about">${me.about.map((p) => `<p>${esc(p)}</p>`).join("")}</div>
  <div class="row"><h3>Education</h3><div><b>${esc(me.education.degree)}</b><br>${me.education.school}, ${me.education.place} · ${me.education.period} · ${me.education.cgpa}</div></div>
  <div class="row"><h3>Interests</h3><div>${c.interests.map((x) => esc(x[0])).join(" · ")}</div></div>
  <div class="row"><h3>Contact</h3><div><a href="mailto:${me.email}">${me.email}</a><br><a href="${me.github}">${host(me.github)}</a><br><a href="${me.linkedin}">${host(me.linkedin)}</a></div></div>
  <h3 class="toc-h">Selected works</h3>
  <ol class="toc">${works.map((p, i) => `<li><span>${String(i + 1).padStart(2, "0")}</span><b>${esc(p.title)}</b><i>${esc(p.category)}</i><em>${i + 3}</em></li>`).join("")}</ol>`);

works.forEach((p, i) => {
  page(p.title, `
    <div class="bar" style="background:${p.accent}"></div>
    <p class="meta" style="color:${p.accent}">Work ${String(i + 1).padStart(2, "0")} · ${esc(p.category)}</p>
    <h2>${esc(p.title)}</h2>
    <p class="context">${esc(p.org)}<br>${p.period} · ${p.status}</p>
    <p class="lead2">${esc(p.overview)}</p>
    <div class="cols"><div><h3>Problem</h3><p>${esc(p.problem)}</p></div><div><h3>Objective</h3><p>${esc(p.objective)}</p></div></div>
    <div class="cols"><div><h3>My contribution</h3>${list(p.contribution)}</div><div><h3>Technical approach</h3><p>${esc(p.approach)}</p><p class="stack">${p.stack.map(esc).join(" · ")}</p></div></div>
    <h3>${esc(p.flowTitle)}</h3>
    <ol class="flow" style="--a:${p.accent}">${p.flow.map((s, n) => `<li style="--n:${Math.min(p.flow.length, 4)}"><span>${n + 1}</span>${esc(s[0])}</li>`).join("")}</ol>
    <div class="metrics" style="--a:${p.accent}">${p.metrics.map(([v, l]) => `<div><strong>${v}</strong><span>${esc(l)}</span></div>`).join("")}</div>
    ${p.status_table
      ? `<div class="status">${p.status_table.map(([k, v]) => `<div class="row"><h3>${k}</h3><div>${esc(v)}</div></div>`).join("")}</div>`
      : `<h3>Outcomes</h3>${list(p.results)}`}
    <div class="cols"><div><h3>Key takeaway</h3><p>${esc(p.takeaway)}</p></div><div><h3>Limitations</h3><p>${esc(p.limitations)}</p></div></div>`, "work");
});

page("Experience", `
  <h2>Professional experience</h2>
  ${c.experience.map((e) => `<div class="row xp"><div class="meta">${e.period}<br>${e.place}</div><div><h4>${esc(e.org)}</h4><p class="role">${esc(e.role)}</p>${list(e.points)}</div></div>`).join("")}`);

page("Research and recognition", `
  <h2>Research</h2>
  ${c.publications.map((p) => `<div class="row"><div class="meta">${p.status}</div><div><h4>${esc(p.title)}</h4><p class="role">${esc(p.venue)}${p.outlet ? ` · ${esc(p.outlet)}` : ""}</p><p>${esc(p.text)}</p></div></div>`).join("")}
  <h2 class="second">Recognition</h2>
  ${c.achievements.map(([y, t, by]) => `<div class="row tight"><div class="meta">${y}</div><div>${esc(t)} <span class="soft">— ${esc(by)}</span></div></div>`).join("")}`);

page("Technical skills", `
  <h2>Technical skills</h2>
  ${c.skills.map(([g, l]) => `<div class="row"><h3>${esc(g)}</h3><div>${l.map(esc).join(" · ")}</div></div>`).join("")}
  <h2 class="second">Certifications</h2>
  ${c.certificates.map(([y, t, by]) => `<div class="row tight"><div class="meta">${y}</div><div>${esc(t)} <span class="soft">— ${esc(by)}</span></div></div>`).join("")}`);

const css = `${fonts}
@page{size:A4;margin:0}*{box-sizing:border-box;margin:0;padding:0}
body{font:9.4pt/1.5 Sans,sans-serif;color:#1b1b1d;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.page{width:210mm;height:297mm;position:relative;background:#ffffff;padding:18mm 18mm 0;page-break-after:always;overflow:hidden}
.body{height:262mm;overflow:hidden}
.foot{position:absolute;left:18mm;right:18mm;bottom:8mm;display:flex;justify-content:space-between;border-top:.3mm solid #f0d5e0;padding-top:2.5mm;font:7pt Mono;letter-spacing:.1em;text-transform:uppercase;color:#6a6970}
h1,h2,h4,.lead,.lead2,strong{font-family:Mincho,serif;font-weight:500}
h1{font-size:60pt;line-height:1.1}h2{font-size:25pt;line-height:1.15;margin-bottom:5mm}h2.second{margin-top:9mm;font-size:19pt}
h3{font:7.2pt/1.6 Mono;letter-spacing:.11em;text-transform:uppercase;color:#970747;margin-bottom:1.5mm}
h4{font-size:13pt;line-height:1.3}a{color:inherit}
.meta{font:7.2pt/1.7 Mono;letter-spacing:.11em;text-transform:uppercase;color:#6a6970}
ul{padding-left:4mm}li{margin-bottom:.8mm}
.cover{background:#970747;color:#ffffff;padding:20mm}.cover .body{height:257mm}.cover .meta{color:#fbe0ec}
.orb{position:absolute;width:150mm;height:150mm;left:45mm;top:38mm}
.bottom{position:absolute;left:20mm;right:20mm;bottom:24mm}.lead{font-size:19pt;line-height:1.4;max-width:140mm;margin:4mm 0 8mm}
.about{font-size:10.5pt;margin-bottom:7mm}.about p{margin-bottom:3mm}
.row{display:grid;grid-template-columns:38mm 1fr;gap:5mm;border-top:.3mm solid #f0d5e0;padding:3mm 0}
.row.tight{padding:1.6mm 0}.row h3{margin:0}.row.xp{padding:5mm 0}.role{color:#970747;margin-bottom:1.5mm}.soft{color:#6a6970}
.toc-h{margin-top:8mm}.toc{list-style:none;padding:0}.toc li{display:grid;grid-template-columns:10mm 1fr 58mm 6mm;border-top:.3mm solid #f0d5e0;padding:2.2mm 0;margin:0}.toc i,.toc span{font-style:normal;color:#6a6970}.toc em{font-style:normal;text-align:right}
.bar{position:absolute;left:0;top:0;width:100%;height:7mm}.work{font-size:8.8pt}.work h2{margin:1mm 0 1.5mm}.context{color:#6a6970;font-size:8.4pt}
.lead2{font-size:11.5pt;line-height:1.5;margin:4mm 0;padding:3.5mm 0;border-block:.3mm solid #1b1b1d}
.cols{display:grid;grid-template-columns:1fr 1fr;gap:7mm;margin-bottom:4mm}
.stack{font:7.4pt/1.6 Mono;margin-top:2mm;color:#970747}
.flow{list-style:none;padding:0;display:flex;flex-wrap:wrap;gap:1.6mm;margin-bottom:4mm}
.flow li{flex:1 1 calc((100% - 5mm) / var(--n));background:var(--a);color:#fff;padding:2mm 2.5mm;font-size:7.8pt;line-height:1.35;margin:0}
.flow span{display:block;font:6.5pt Mono;color:#fff}
.metrics{display:flex;gap:12mm;margin-bottom:4mm}.metrics div{display:flex;align-items:baseline;gap:3mm}.metrics strong{font-size:21pt;color:var(--a)}.metrics span{max-width:48mm;font-size:8pt;line-height:1.35;color:#55545a}
.work>.body>ul{margin-bottom:4mm}.status{margin-bottom:3mm}.status .row{padding:1.6mm 0}`;

const html = `<!doctype html><html lang="en"><meta charset="utf-8"><title>Aditi Raj — Portfolio</title><style>${css}</style><body>${pages
  .map((p, i) => `<section class="page ${p.cls}"><div class="body">${p.body}</div>${i ? `<div class="foot"><span>Aditi Raj · ${esc(p.label)}</span><span>${i + 1} / ${pages.length}</span></div>` : ""}</section>`)
  .join("")}</body></html>`;

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" });
try {
  const tab = await browser.newPage();
  await tab.setContent(html, { waitUntil: "load" });
  await tab.evaluate(() => document.fonts.ready);
  const fit = await tab.$$eval(".page .body", (els) => els.map((e, i) => ({ page: i + 1, over: e.scrollHeight - e.clientHeight, spare: Math.round(e.clientHeight - Math.max(0, ...[...e.children].map((k) => k.getBoundingClientRect().bottom - e.getBoundingClientRect().top))) })));
  const cropped = fit.filter((f) => f.over > 1 && f.page > 1);
  if (cropped.length) throw new Error(`Content would be cropped: ${JSON.stringify(cropped)}`);
  await mkdir(dirname(out), { recursive: true });
  await tab.pdf({ path: out, format: "A4", printBackground: true, preferCSSPageSize: true, tagged: true, outline: true });
  console.log(`Wrote ${out} (${pages.length} pages). Spare px per page: ${fit.map((f) => f.spare).join(", ")}`);
} finally {
  await browser.close();
}
