// Builds a crawlable page for every character and family tree, plus the A-Z index, sitemap.xml and robots.txt.
// Run from the repo root after changing the data in index.html, details.js, portraits.js or gallery.js:
//   node tools/build-seo.mjs
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const SITE = "https://lineage-of-middle-earth.github.io";
const NAME = "Lineages of Middle-earth";
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..");
const read = f => fs.readFileSync(path.join(root, f), "utf8");
const today = new Date().toISOString().slice(0, 10);

/* ---- load the same data the app uses ---- */
const html = read("index.html");
const dataSrc = html.slice(html.indexOf("const EM={"), html.indexOf("let cur="));
const ctx = vm.createContext({});
const D = vm.runInContext(
  [read("portraits.js"), read("details.js"), read("appearances.js"), read("beings.js"), read("gallery.js"), dataSrc,
   ";({T,ORDER,wt,SKIP,DETAILS,APPEAR,PORTRAITS,GALLERY})"].join("\n"), ctx);
const { T, ORDER, wt, SKIP, DETAILS, APPEAR, PORTRAITS, GALLERY } = D;
/* same works and story periods as WORKS in index.html */
const WORKS = {sil:["Books","The Silmarillion","First Age"],ut:["Books","Unfinished Tales","Ages of Middle-earth"],hom:["Books","The History of Middle-earth","Ages of Middle-earth"],hob:["Books","The Hobbit","TA 2941–2942"],lotr:["Books","The Lord of the Rings","TA 3018–3021"],
  hobf:["Films","The Hobbit trilogy","2012–2014, TA 2941"],lotrf:["Films","The Lord of the Rings trilogy","2001–2003, TA 3018"],rop:["Series","The Rings of Power","2022–, Second Age"]};
const AGEN = {YT:"Years of the Trees",FA:"First Age",SA:"Second Age",TA:"Third Age",FO:"Fourth Age"};

/* the GA tag and click tracking from index.html, so every page is measured the same way */
const gaStart = html.indexOf("<!-- Google tag (gtag.js) -->");
const gaEnd = html.indexOf("</script>", html.indexOf("ui_click")) + "</script>".length;
const GA = html.slice(gaStart, gaEnd);

/* ---- people index, built exactly as the app builds PEOPLE ---- */
const PEOPLE = {};
for (const k of ORDER) {
  let n = 0;
  (function walk(list, parent) {
    for (const o of list) {
      if (o.gap) { walk(o.c || [], parent); continue }
      const id = k + "-" + (n++);
      PEOPLE[id] = { id, o, tab: k, parent, kids: [] };
      if (parent) PEOPLE[parent].kids.push(id);
      walk(o.c || [], id);
    }
  })(T[k].roots, null);
}

export const slug = n => n.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
  .replace(/['‘’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
/* SKIP names are short or shared (Sam's son "Bilbo", two different "Finduilas"), so they get no page of their own */
const isPerson = n => /^[A-ZÀ-Þ]/.test(n) && !/^Other /.test(n) && !SKIP.has(n);

/* one page per name: a person who appears in several trees gets every appearance merged */
const byName = new Map();
for (const x of Object.values(PEOPLE)) {
  if (!isPerson(x.o.n)) continue;
  if (!byName.has(x.o.n)) byName.set(x.o.n, []);
  byName.get(x.o.n).push(x);
}
const slugs = new Map();
for (const n of byName.keys()) {
  const s = slug(n);
  if (slugs.has(s)) throw new Error(`slug clash: ${n} / ${slugs.get(s)}`);
  slugs.set(s, n);
}
const urlOf = n => `/characters/${slug(n)}/`;
/* the name people type into a search box, where it differs from the tree's formal name (URLs keep the formal one) */
const SEARCH = {
  "Aragorn II Elessar": "Aragorn", "Legolas Greenleaf": "Legolas", "Gimli Elf-friend": "Gimli", "Arwen Undómiel": "Arwen",
  "Samwise Gamgee": "Samwise Gamgee (Sam)", "Peregrin 'Pippin' Took": "Pippin (Peregrin Took)", "Meriadoc 'Merry' Brandybuck": "Merry (Meriadoc Brandybuck)",
  "Thorin II Oakenshield": "Thorin Oakenshield", "Dáin II Ironfoot": "Dáin Ironfoot", "Thorin III Stonehelm": "Thorin Stonehelm", "Durin I 'the Deathless'": "Durin the Deathless",
  "Elwë Singollo · Thingol": "Thingol (Elwë Singollo)", "Eärendil the Mariner": "Eärendil", "Beren Erchamion": "Beren", "Dior Eluchíl": "Dior", "Elwing the White": "Elwing",
  "Idril Celebrindal": "Idril", "Ereinion Gil-galad": "Gil-galad", "Finrod Felagund": "Finrod", "Elros Tar-Minyatur": "Elros", "Elendil the Tall": "Elendil",
  "Ar-Pharazôn the Golden": "Ar-Pharazôn", "Eorl the Young": "Eorl", "Fréaláf Hildeson": "Fréaláf", "Elfwine the Fair": "Elfwine",
  "Gerontius 'the Old Took'": "The Old Took (Gerontius Took)", "Hamfast 'the Gaffer' Gamgee": "The Gaffer (Hamfast Gamgee)", "Lotho 'Pimple'": "Lotho Sackville-Baggins",
  "Drogo": "Drogo Baggins", "Bungo": "Bungo Baggins", "Primula": "Primula Brandybuck", "Belladonna": "Belladonna Took",
};
const shown = n => SEARCH[n] || n;

/* ---- helpers ---- */
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const clip = (s, n) => s.length <= n ? s : s.slice(0, s.lastIndexOf(" ", n - 1)).replace(/[,;:·\s]+$/, "") + "…";
const tabLabel = k => T[k].label;
const colour = k => ({ elves: "var(--elf)", half: "var(--half)", men: "var(--men)", rohan: "var(--men)", hobbits: "var(--hob)", dwarves: "var(--dwa)", wizards: "var(--wiz)", species: "var(--spc)", villain: "var(--drk)", rop: "var(--gold)" })[k];
const link = n => isPerson(n) && byName.has(n) ? `<a href="${urlOf(n)}">${esc(n)}</a>` : esc(n);
const uniq = a => [...new Set(a)];
const spouseLinks = s => s.split(/,\s*/).map(p => link(p.replace(/\s*\((1st|2nd)\)$/, ""))).join(", ");

/* lineages that get a static tree page; wizards, species and Sauron's forms are not family trees */
const TREES = {
  elves: ["elves", "Elf Family Tree: The House of Finwë and the Sindar"],
  half: ["half-elven", "Half-elven Family Tree: The Peredhil"],
  men: ["men-of-the-west", "Númenor, Arnor and Gondor Family Tree"],
  rohan: ["rohan", "Kings of Rohan Family Tree"],
  hobbits: ["hobbits", "Hobbit Family Tree: Baggins, Took, Brandybuck and Gamgee"],
  dwarves: ["dwarves", "Dwarf Family Tree: The House of Durin"],
  rop: ["rings-of-power", "The Rings of Power Family Tree"],
};
const treeUrl = k => `/trees/${TREES[k][0]}/`;

const CSS = `:root{--bg:#f4f3ee;--panel:#ffffff;--surface:#eae8e0;--ink:#15171a;--muted:#5a5e66;--rule:#dddad0;--gold:#8e5e15;--elf:#2b6094;--half:#674696;--men:#963830;--hob:#426e28;--dwa:#a85816;color-scheme:light}
@media (prefers-color-scheme:dark){:root{--bg:#0c0d10;--panel:#15171c;--surface:#1d2027;--ink:#f1efe8;--muted:#979aa4;--rule:#282b34;--gold:#d9a752;--elf:#7db0e3;--half:#b89ae3;--men:#e3887e;--hob:#95c472;--dwa:#e89f5d;color-scheme:dark}}
*,*::before,*::after{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:15.5px/1.6 "Plus Jakarta Sans",system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-text-size-adjust:100%}
.wrap{max-width:860px;margin:0 auto;padding:18px 16px 64px}
a{color:var(--gold);text-underline-offset:3px}a:hover{text-decoration-thickness:2px}
nav.crumbs{font-size:13.5px;color:var(--muted);display:flex;flex-wrap:wrap;gap:6px;align-items:center}nav.crumbs a{color:var(--muted);text-decoration:none}nav.crumbs a:hover{color:var(--ink);text-decoration:underline}
h1{font:400 clamp(28px,6vw,44px)/1.1 "Marcellus SC",Georgia,serif;margin:14px 0 6px;letter-spacing:.02em}
h2{font:400 20px/1.2 "Marcellus SC",Georgia,serif;margin:28px 0 12px;color:var(--ink)}
.sub{color:var(--muted);font-size:16px;line-height:1.45;margin:0 0 12px}
.tags{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 20px;padding:0;list-style:none}
.tags li{border:1px solid color-mix(in srgb,var(--c) 55%,transparent);background:color-mix(in srgb,var(--c) 10%,transparent);color:var(--c);border-radius:999px;padding:2px 11px;font-size:12.5px;font-weight:600}
.tags a{color:inherit;text-decoration:none}.tags a:hover{text-decoration:underline}
.hero{display:grid;grid-template-columns:1fr;gap:18px;align-items:start}
.hero img{width:100%;max-width:260px;aspect-ratio:4/5;object-fit:cover;object-position:50% 18%;border-radius:14px;display:block;background:var(--panel);border:1px solid var(--rule)}
.lead{font-size:16px;line-height:1.65;margin:0;color:var(--ink);max-width:64ch}
.src{font-size:12.5px;color:var(--muted);margin:10px 0 0}
.box{background:var(--panel);border:1px solid var(--rule);border-radius:14px;overflow:hidden}
dl{margin:0;display:grid;grid-template-columns:1fr}
dl>div{display:flex;flex-direction:column;gap:3px;padding:10px 14px;border-bottom:1px solid var(--rule)}
dl>div:last-child{border-bottom:0}
dt{font-size:12px;font-weight:600;color:var(--muted);letter-spacing:.02em}
dd{margin:0;font-size:14.5px;font-weight:500;line-height:1.5;word-break:break-word}
dd a{color:var(--ink);text-decoration-color:var(--rule)}dd a:hover{color:var(--gold);text-decoration-color:var(--gold)}
.more{margin-top:16px;background:var(--panel);border:1px solid var(--rule);border-radius:14px;overflow:hidden}
.more summary{list-style:none;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 16px;font-size:14.5px;font-weight:600;color:var(--ink);user-select:none}
.more summary::-webkit-details-marker{display:none}
.more summary:hover{background:var(--surface)}
.more summary::after{content:"+";font-size:18px;color:var(--muted);line-height:1}
.more[open] summary{border-bottom:1px solid var(--rule)}
.more[open] summary::after{content:"−"}
.more-body{padding:14px 16px;display:flex;flex-direction:column;gap:16px}
.more-body h3{margin:0 0 8px;font-size:11.5px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);font-weight:600}
.more-body .box{border:0;border-radius:0;background:none}
.more-body dl>div{padding:8px 0}
ul.people{list-style:none;padding:0;margin:0;display:flex;flex-wrap:wrap;gap:8px}
ul.people li a{display:inline-block;background:var(--panel);border:1px solid var(--rule);border-radius:10px;padding:7px 12px;text-decoration:none;color:var(--ink);font-size:14px;transition:border-color .15s}
ul.people li a:hover{border-color:var(--gold)}
.gal{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:0;padding:0;list-style:none}
.gal img{width:100%;aspect-ratio:4/5;object-fit:cover;object-position:50% 18%;border-radius:12px;border:1px solid var(--rule);display:block}
.gal figcaption{font-size:12px;color:var(--muted);line-height:1.4;margin-top:5px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
figure{margin:0}
.cta{display:inline-flex;align-items:center;justify-content:center;margin-top:26px;background:var(--gold);color:#14110b;padding:11px 20px;border-radius:999px;text-decoration:none;font-weight:600;font-size:14.5px;transition:opacity .15s}
.cta:hover{opacity:.92}
.note{border-left:3px solid var(--gold);padding:4px 0 4px 14px;color:var(--muted);font-style:italic;margin:14px 0}
footer{margin-top:44px;padding-top:18px;border-top:1px solid var(--rule);font-size:13px;color:var(--muted)}
.az h2{margin-top:28px}.az ul.people li a small{color:var(--muted)}
ul.lineage,ul.lineage ul{list-style:none;margin:0;padding:0}ul.lineage ul{margin-left:4px;padding-left:10px;border-left:2px solid var(--rule)}
ul.lineage li{padding-top:8px}ul.lineage small{color:var(--muted);font-size:13.5px}ul.lineage .gap{color:var(--muted);font-style:italic}
@media (min-width:560px){
  .wrap{padding:26px 20px 72px}
  .hero{grid-template-columns:240px 1fr;gap:26px}
  dl>div{display:grid;grid-template-columns:138px 1fr;gap:14px;padding:10px 16px;align-items:baseline}
  dt{font-size:13.5px;font-weight:500}
  .gal{grid-template-columns:repeat(auto-fill,minmax(165px,1fr));gap:16px}
  ul.lineage ul{margin-left:6px;padding-left:16px}
}`;

const page = ({ title, desc, canonical, image, body, jsonld }) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
${GA}
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="canonical" href="${canonical}">
<meta property="og:type" content="article"><meta property="og:site_name" content="${NAME}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${canonical}">${image ? `<meta property="og:image" content="${image}">` : ""}
<meta name="twitter:card" content="${image ? "summary_large_image" : "summary"}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Marcellus+SC&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap">
<style>${CSS}</style>
<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, "\\u003c")}</script>
</head><body><div class="wrap">
${body}
<footer>${NAME} · family trees of Tolkien's Elves, Men, Hobbits and Dwarves. <a href="/">Open the interactive tree</a> · <a href="/trees/">Family trees</a> · <a href="/characters/">All characters A–Z</a></footer>
</div></body></html>
`;

const crumbsLd = items => ({ "@type": "BreadcrumbList", itemListElement: items.map(([name, url], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE + url })) });

/* a nested entry is not always a child: the species and Sauron tabs nest kinds and forms, and a guise is the same person */
const isKin = x => !["species", "villain"].includes(x.tab) && !/\bguise\b/.test(x.o.s || "");

/* ---- character pages ---- */
const out = path.join(root, "characters");
fs.rmSync(out, { recursive: true, force: true });
const entries = [];

for (const [name, apps] of byName) {
  const first = apps[0], o = first.o, key = wt(name), det = key && DETAILS[key];
  const subs = uniq(apps.map(a => a.o.s).filter(Boolean));
  const tabs = uniq(apps.map(a => a.tab));
  const parents = uniq(apps.filter(a => a.parent && isKin(a)).map(a => PEOPLE[a.parent].o.n).filter(isPerson));
  const kids = uniq(apps.flatMap(a => a.kids.map(k => PEOPLE[k]).filter(isKin).map(x => x.o.n)).filter(isPerson));
  const sibs = uniq(apps.filter(a => a.parent && isKin(a)).flatMap(a => PEOPLE[a.parent].kids.map(k => PEOPLE[k]).filter(isKin).map(x => x.o.n)).filter(n => n !== name && isPerson(n)));
  const spouse = uniq(apps.map(a => a.o.sp).filter(Boolean));
  const notes = uniq(apps.map(a => a.o.nt).filter(Boolean));
  const img = (key && PORTRAITS[key]) || (key && GALLERY[key] && GALLERY[key][0].f) || null;
  const gal = (key && GALLERY[key] || []).filter(g => g.f !== img).slice(0, 6);
  const lineage = tabs.map(tabLabel).join(" & ");
  const canonical = SITE + urlOf(name);

  const facts = (det && det.f || []).filter(([k]) => !/^(Spouse|Children|Parentage|Siblings)$/i.test(k));
  const ap = key && APPEAR[key], aw = ap ? ap.w : tabs.includes("rop") ? ["rop"] : o.k ? ["lotrf"] : [], aa = ap ? ap.a : [];

  const display = shown(name);
  const seriesOnly = tabs.every(t => t === "rop") && aw.every(w => w === "rop");
  const aka = uniq(facts.filter(([k]) => /^(Also known as|Other names?)$/i.test(k))
    .flatMap(([, v]) => v.replace(/\([^)]*\)?/g, "").split(/[,/;]/)).map(s => s.trim())
    .filter(s => s.length > 2 && s.length < 28 && /^[A-ZÀ-Þ"]/.test(s) && !/see more/i.test(s) && s !== name && s !== display)).slice(0, 4);
  const spouseNames = uniq(spouse.flatMap(s => s.split(/,\s*/)).map(n => n.replace(/\s*\((1st|2nd)\)$/, "")));
  const list = a => a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a.at(-1)}`;
  const some = a => a.length > 4 ? `${a.slice(0, 4).join(", ")} and others` : list(a);

  /* title names only the relations the page really has */
  const rel = [parents.length && "Parents", spouseNames.length && "Spouse", kids.length && "Children", sibs.length && "Siblings"].filter(Boolean).slice(0, 3);
  const who = display + (seriesOnly ? " (The Rings of Power)" : "");
  const title = rel.length ? `${who} Family Tree: ${rel.join(", ").replace(/, ([^,]*)$/, " & $1")} | Middle-earth`
    : `${who} in Tolkien's Middle-earth`;

  /* our own summary, built from the tree data, so each page says something no other site does word for word */
  const about = [
    `${display}${display !== name && !display.includes("(") ? ` (${name})` : ""}${subs[0] ? `: ${subs[0].replace(/\.$/, "")}` : ""}.`,
    aka.length && `Also known as ${list(aka)}.`,
    parents.length && `Child of ${list(parents)}.`,
    spouseNames.length && `Married to ${list(spouseNames)}.`,
    kids.length && `Parent of ${some(kids)}.`,
    sibs.length && `Sibling of ${some(sibs)}.`,
    `Part of the ${lineage} ${tabs.some(t => TREES[t]) ? "family tree" : "section"} of Middle-earth.`,
  ].filter(Boolean).join(" ");
  const lead = det ? det.s : about;
  const desc = clip(about, 158);
  const KEY_FACT = /^(Race|Culture|Born|Died|Played by|Actor|Realm|Reign)$/i;
  const topFacts = facts.filter(([k]) => KEY_FACT.test(k)).slice(0, 4);
  const topKeys = new Set(topFacts.map(([k]) => k));
  const extraFacts = facts.filter(([k]) => !topKeys.has(k));
  const dlRows = items => items.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("");
  const appears = [
    aa.length && `<div><dt>When</dt><dd>${aa.map(k => AGEN[k]).join(" → ")}</dd></div>`,
    ...["Books", "Films", "Series"].map(g => { const l = Object.keys(WORKS).filter(k => aw.includes(k) && WORKS[k][0] === g);
      return l.length && `<div><dt>${g}</dt><dd>${l.map(k => `${esc(WORKS[k][1])} (${esc(WORKS[k][2])})`).join("; ")}</dd></div>` }),
  ].filter(Boolean).join("");
  const fam = [
    parents.length && `<div><dt>Parent${parents.length > 1 ? "s" : ""}</dt><dd>${parents.map(link).join(", ")}</dd></div>`,
    spouse.length && `<div><dt>Spouse</dt><dd>${spouse.map(s => spouseLinks(s)).join("; ")}</dd></div>`,
    kids.length && `<div><dt>Children</dt><dd>${kids.map(link).join(", ")}</dd></div>`,
    sibs.length && `<div><dt>Siblings</dt><dd>${sibs.map(link).join(", ")}</dd></div>`,
  ].filter(Boolean).join("");

  const moreBlock = (extraFacts.length || appears) ? `<details class="more"><summary>More facts &amp; appearances</summary><div class="more-body">${extraFacts.length ? `<div><h3>Additional details</h3><div class="box"><dl>${dlRows(extraFacts)}</dl></div></div>` : ""}${appears ? `<div><h3>Where &amp; when they appear</h3><div class="box"><dl>${appears}</dl></div></div>` : ""}</div></details>` : "";

  const body = `<nav class="crumbs" aria-label="Breadcrumb"><a href="/">${NAME}</a> › <a href="/characters/">Characters</a> › <span>${esc(display)}</span></nav>
<article>
<h1>${esc(display)}</h1>
${subs.length ? `<p class="sub">${esc(subs.join(" · "))}</p>` : ""}
<ul class="tags">${tabs.map(t => `<li style="--c:${colour(t)}">${TREES[t] ? `<a href="${treeUrl(t)}">${esc(tabLabel(t))}</a>` : esc(tabLabel(t))}</li>`).join("")}${o.k ? `<li style="--c:var(--gold)">★ Key character</li>` : ""}</ul>
<div class="hero">${img ? `<img src="/${img}" alt="${esc(name)}" width="260" height="325">` : ""}<div>
<p class="lead">${esc(lead)}</p>
${det ? `<p class="src">Source: <a href="${esc(det.u)}" rel="noopener">Lord of the Rings Wiki</a> (CC BY-SA)</p>` : ""}
</div></div>
${fam ? `<h2>Family</h2><div class="box"><dl>${fam}</dl></div>` : ""}
${notes.map(n => `<p class="note">${esc(n)}</p>`).join("")}
${topFacts.length ? `<h2>Key facts</h2><div class="box"><dl>${dlRows(topFacts)}</dl></div>` : ""}
${moreBlock}
${gal.length ? `<h2>Images</h2><ul class="gal">${gal.map(g => `<li><figure><img src="/${g.f}" alt="${esc(g.c || name)}" loading="lazy"><figcaption>${esc(g.c || "")}</figcaption></figure></li>`).join("")}</ul>` : ""}
<a class="cta" href="/#${first.id}">See ${esc(display)} in the interactive tree →</a>
</article>`;

  const person = { "@type": "Person", name: display, description: lead, url: canonical,
    ...((aka.length || display !== name) && { alternateName: uniq([...(display !== name ? [name] : []), ...aka]) }),
    ...(img && { image: SITE + "/" + img }),
    ...(parents.length && { parent: parents.map(n => ({ "@type": "Person", name: n, ...(byName.has(n) && { url: SITE + urlOf(n) }) })) }),
    ...(kids.length && { children: kids.map(n => ({ "@type": "Person", name: n, url: SITE + urlOf(n) })) }),
    ...(spouseNames.length && { spouse: spouseNames.map(n => ({ "@type": "Person", name: n, ...(byName.has(n) && { url: SITE + urlOf(n) }) })) }),
    ...(det && { sameAs: det.u }) };
  const jsonld = { "@context": "https://schema.org", "@graph": [
    { "@type": "WebPage", "@id": canonical, url: canonical, name: title, description: desc, isPartOf: { "@type": "WebSite", name: NAME, url: SITE + "/" }, about: person, ...(img && { primaryImageOfPage: SITE + "/" + img }) },
    crumbsLd([[NAME, "/"], ["Characters", "/characters/"], [display, urlOf(name)]])] };

  const dir = path.join(out, slug(name));
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), page({ title, desc, canonical, image: img && SITE + "/" + img, body, jsonld }));
  entries.push({ name, tabs, sub: subs[0] });
}

/* ---- A-Z index, grouped by lineage ---- */
const sorted = [...entries].sort((a, b) => a.name.localeCompare(b.name));
const azBody = `<nav class="crumbs" aria-label="Breadcrumb"><a href="/">${NAME}</a> › Characters</nav>
<h1>All characters</h1>
<p class="sub">${entries.length} Elves, Men, Hobbits and Dwarves of Tolkien's Middle-earth, each with their parents, spouse and children.</p>
<div class="az">${ORDER.map(k => {
    const list = sorted.filter(e => e.tabs.includes(k));
    return `<h2>${esc(T[k].label)}</h2><ul class="people">${list.map(e => `<li><a href="${urlOf(e.name)}">${esc(shown(e.name))}${e.sub ? ` <small>${esc(clip(e.sub, 40))}</small>` : ""}</a></li>`).join("")}</ul>`;
  }).join("")}</div>
<p class="sub">Also: <a href="/rings/">the Rings of Power and their bearers</a> · <a href="/map/">the map of Middle-earth</a></p>
<a class="cta" href="/">Open the interactive family tree →</a>`;
fs.writeFileSync(path.join(out, "index.html"), page({
  title: `All Middle-earth Characters A–Z: Family Trees | ${NAME}`,
  desc: `Every character in the family trees of Tolkien's Middle-earth: ${entries.length} Elves, Men, Hobbits and Dwarves with their parents, spouses and children.`,
  canonical: SITE + "/characters/", image: null, body: azBody,
  jsonld: { "@context": "https://schema.org", "@graph": [
    { "@type": "CollectionPage", url: SITE + "/characters/", name: `All characters | ${NAME}` },
    crumbsLd([[NAME, "/"], ["Characters", "/characters/"]])] } }));

/* ---- family tree pages: each lineage as nested lists, readable without scripts ---- */
const treesOut = path.join(root, "trees");
fs.rmSync(treesOut, { recursive: true, force: true });
const named = (list, acc = []) => { for (const o of list) { if (!o.gap && isPerson(o.n)) acc.push(o.n); named(o.c || [], acc) } return acc };
const node = o => {
  const kids = o.c && o.c.length ? `<ul>${o.c.map(node).join("")}</ul>` : "";
  if (o.gap) return `<li><span class="gap">${esc(o.gap)}</span>${kids}</li>`;
  const bits = [o.s && esc(o.s), o.sp && `married ${spouseLinks(o.sp)}`, o.nt && esc(o.nt),
    o.j && TREES[o.j] && `see the <a href="${treeUrl(o.j)}">${esc(tabLabel(o.j))} tree</a>`].filter(Boolean);
  return `<li><strong>${link(o.n)}</strong>${bits.length ? ` <small>· ${bits.join(" · ")}</small>` : ""}${kids}</li>`;
};
const otherTrees = skip => `<ul class="people">${Object.keys(TREES).filter(k => k !== skip).map(k => `<li><a href="${treeUrl(k)}">${esc(TREES[k][1])}</a></li>`).join("")}</ul>`;

for (const [k, [dirName, heading]] of Object.entries(TREES)) {
  const t = T[k], names = uniq(named(t.roots)), canonical = SITE + treeUrl(k);
  const title = `${heading} | ${NAME}`;
  const desc = clip(`${heading}: ${names.slice(0, 4).join(", ")} and more, with parents, spouses and children. ${t.intro}`, 158);
  const body = `<nav class="crumbs" aria-label="Breadcrumb"><a href="/">${NAME}</a> › <a href="/trees/">Family trees</a> › ${esc(t.label)}</nav>
<article>
<h1>${esc(heading)}</h1>
<p class="lead">${esc(t.intro)}</p>
<a class="cta" href="/?tree=${k}">Explore this tree interactively →</a>
<h2>${esc(t.title)}</h2>
<ul class="lineage">${t.roots.map(node).join("")}</ul>
<h2>More family trees</h2>
${otherTrees(k)}
</article>`;
  const jsonld = { "@context": "https://schema.org", "@graph": [
    { "@type": "CollectionPage", url: canonical, name: title, description: desc, isPartOf: { "@type": "WebSite", name: NAME, url: SITE + "/" },
      mainEntity: { "@type": "ItemList", numberOfItems: names.length, itemListElement: names.map((n, i) => ({ "@type": "ListItem", position: i + 1, name: n, ...(byName.has(n) && { url: SITE + urlOf(n) }) })) } },
    crumbsLd([[NAME, "/"], ["Family trees", "/trees/"], [t.label, treeUrl(k)]])] };
  fs.mkdirSync(path.join(treesOut, dirName), { recursive: true });
  fs.writeFileSync(path.join(treesOut, dirName, "index.html"), page({ title, desc, canonical, image: null, body, jsonld }));
}
const treesDesc = "Family trees of Tolkien's Middle-earth: Elves, Half-elven, Númenor and Gondor, Rohan, Hobbits, the House of Durin and The Rings of Power.";
fs.writeFileSync(path.join(treesOut, "index.html"), page({
  title: `Middle-earth Family Trees: Elves, Men, Hobbits and Dwarves | ${NAME}`, desc: treesDesc,
  canonical: SITE + "/trees/", image: null,
  body: `<nav class="crumbs" aria-label="Breadcrumb"><a href="/">${NAME}</a> › Family trees</nav>
<h1>Middle-earth family trees</h1>
<p class="sub">${esc(treesDesc)}</p>
${otherTrees()}
<a class="cta" href="/">Open the interactive family tree →</a>`,
  jsonld: { "@context": "https://schema.org", "@graph": [
    { "@type": "CollectionPage", url: SITE + "/trees/", name: `Family trees | ${NAME}` },
    crumbsLd([[NAME, "/"], ["Family trees", "/trees/"]])] } }));

/* ---- sitemap and robots ---- */
const urls = ["/", "/map/", "/rings/", "/trees/", ...Object.keys(TREES).map(treeUrl), "/characters/", ...sorted.map(e => urlOf(e.name))];
fs.writeFileSync(path.join(root, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `<url><loc>${SITE}${encodeURI(u)}</loc><lastmod>${today}</lastmod></url>`).join("\n")}
</urlset>
`);
fs.writeFileSync(path.join(root, "robots.txt"), `User-agent: *\nAllow: /\nDisallow: /tools/\n\nSitemap: ${SITE}/sitemap.xml\n`);

console.log(`${entries.length} character pages, ${Object.keys(TREES).length} tree pages, indexes, sitemap.xml (${urls.length} urls), robots.txt`);
