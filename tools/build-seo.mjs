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

const CSS = `:root{--bg:#0b0b0d;--panel:#151518;--ink:#f2f2f3;--muted:#9a9aa2;--rule:#26262b;--gold:#d9a650;--elf:#86b4e0;--half:#b79be0;--men:#e08a80;--hob:#9cc77a;--dwa:#e7a062;color-scheme:dark}
@media (prefers-color-scheme:light){:root{--bg:#f7f4ee;--panel:#fff;--ink:#1d1b18;--muted:#5f5a52;--rule:#e2ddd3;--gold:#94681c;--elf:#2f6aa5;--half:#7046b0;--men:#b0473b;--hob:#4d7d2c;--dwa:#a9581b;color-scheme:light}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.6 Inter,system-ui,sans-serif}
.wrap{max-width:860px;margin:0 auto;padding:24px 16px 64px}a{color:var(--gold)}a:hover{text-decoration-thickness:2px}
nav.crumbs{font-size:14px;color:var(--muted)}nav.crumbs a{color:var(--muted)}
h1{font:400 clamp(32px,6vw,48px)/1.1 "Marcellus SC",serif;margin:16px 0 4px}h2{font:400 22px/1.2 "Marcellus SC",serif;margin:36px 0 12px;border-bottom:1px solid var(--rule);padding-bottom:8px}
.sub{color:var(--muted);font-size:18px;margin:0 0 12px}.tags{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 20px;padding:0;list-style:none}
.tags li{border:1px solid var(--c);color:var(--c);border-radius:99px;padding:2px 12px;font-size:13px}
.hero{display:grid;grid-template-columns:minmax(0,260px) 1fr;gap:24px;align-items:start}.hero img{width:100%;border-radius:14px;display:block;background:var(--panel)}
@media (max-width:640px){.hero{grid-template-columns:1fr}.hero img{max-width:320px}}
.lead{font-family:Alegreya,serif;font-size:19px;margin:0}.src{font-size:13px;color:var(--muted)}
dl{display:grid;grid-template-columns:max-content 1fr;gap:6px 20px;margin:0}dt{color:var(--muted)}dd{margin:0}
ul.people{list-style:none;padding:0;margin:0;display:flex;flex-wrap:wrap;gap:8px}ul.people li a{display:inline-block;background:var(--panel);border:1px solid var(--rule);border-radius:10px;padding:6px 12px;text-decoration:none;color:var(--ink)}ul.people li a:hover{border-color:var(--gold)}
.gal{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px;margin:0;padding:0;list-style:none}.gal img{width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:10px}.gal figcaption{font-size:13px;color:var(--muted)}figure{margin:0}
.cta{display:inline-block;margin-top:28px;background:var(--gold);color:#16130c;padding:10px 18px;border-radius:99px;text-decoration:none;font-weight:600}
.note{border-left:3px solid var(--gold);padding:4px 0 4px 14px;color:var(--muted)}footer{margin-top:48px;font-size:13px;color:var(--muted)}
.az h2{margin-top:28px}.az ul.people li a small{color:var(--muted)}
.tags a{color:inherit;text-decoration:none}.tags a:hover{text-decoration:underline}
ul.lineage,ul.lineage ul{list-style:none;margin:0;padding:0}ul.lineage ul{margin-left:6px;padding-left:14px;border-left:2px solid var(--rule)}
@media (max-width:640px){ul.lineage ul{margin-left:1px;padding-left:6px;border-left-width:1px}}
ul.lineage li{padding-top:8px}ul.lineage small{color:var(--muted);font-size:14px}ul.lineage .gap{color:var(--muted);font-style:italic}`;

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
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&family=Marcellus+SC&family=Alegreya&display=swap">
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
  const appears = [
    aa.length && `<dt>When</dt><dd>${aa.map(k => AGEN[k]).join(" → ")}</dd>`,
    ...["Books", "Films", "Series"].map(g => { const l = Object.keys(WORKS).filter(k => aw.includes(k) && WORKS[k][0] === g);
      return l.length && `<dt>${g}</dt><dd>${l.map(k => `${esc(WORKS[k][1])} (${esc(WORKS[k][2])})`).join("; ")}</dd>` }),
  ].filter(Boolean).join("");
  const fam = [
    parents.length && `<dt>Parent${parents.length > 1 ? "s" : ""}</dt><dd>${parents.map(link).join(", ")}</dd>`,
    spouse.length && `<dt>Spouse</dt><dd>${spouse.map(s => spouseLinks(s)).join("; ")}</dd>`,
    kids.length && `<dt>Children</dt><dd>${kids.map(link).join(", ")}</dd>`,
    sibs.length && `<dt>Siblings</dt><dd>${sibs.map(link).join(", ")}</dd>`,
  ].filter(Boolean).join("");

  const body = `<nav class="crumbs" aria-label="Breadcrumb"><a href="/">${NAME}</a> › <a href="/characters/">Characters</a> › ${esc(display)}</nav>
<article>
<h1>${esc(display)}</h1>
${subs.length ? `<p class="sub">${esc(subs.join(" · "))}</p>` : ""}
<ul class="tags">${tabs.map(t => `<li style="--c:${colour(t)}">${TREES[t] ? `<a href="${treeUrl(t)}">${esc(tabLabel(t))} family tree</a>` : esc(tabLabel(t))}</li>`).join("")}${o.k ? `<li style="--c:var(--gold)">★ Key character</li>` : ""}</ul>
<div class="hero">${img ? `<img src="/${img}" alt="${esc(name)}" width="260" height="347">` : ""}<div>
<p class="lead">${esc(about)}</p>
${det ? `<p>${esc(det.s)}</p>` : ""}
${det ? `<p class="src">From the <a href="${esc(det.u)}" rel="noopener">Lord of the Rings Wiki</a> (CC BY-SA).</p>` : ""}
</div></div>
${fam ? `<h2>Family of ${esc(display)}</h2><dl>${fam}</dl>` : ""}
${notes.map(n => `<p class="note">${esc(n)}</p>`).join("")}
${facts.length ? `<h2>Facts</h2><dl>${facts.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl>` : ""}
${appears ? `<h2>Where and when ${esc(display)} appears</h2><dl>${appears}</dl>` : ""}
${gal.length ? `<h2>Images of ${esc(display)}</h2><ul class="gal">${gal.map(g => `<li><figure><img src="/${g.f}" alt="${esc(g.c || name)}" loading="lazy"><figcaption>${esc(g.c || "")}</figcaption></figure></li>`).join("")}</ul>` : ""}
${[...parents, ...spouseNames, ...kids, ...sibs].some(n => byName.has(n)) ? `<h2>Related characters</h2><ul class="people">${uniq([...parents, ...spouseNames, ...kids, ...sibs]).filter(n => byName.has(n)).map(n => `<li><a href="${urlOf(n)}">${esc(n)}</a></li>`).join("")}</ul>` : ""}
<a class="cta" href="/#${first.id}">See ${esc(display)} in the interactive family tree →</a>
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
