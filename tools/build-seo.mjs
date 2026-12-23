// Builds a crawlable page for every character and family tree, plus the A-Z index, sitemap.xml and robots.txt.
// Also writes search-index.js, the home page content, and the shared header and footer of index.html, map/ and rings/.
// Run from the repo root after changing tree-data.js, details.js, portraits.js, gallery.js or tools/chrome.mjs:
//   node tools/build-seo.mjs
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { headLinks, header, footer, siteScript, inject, V } from "./chrome.mjs";

const SITE = "https://lineage-of-middle-earth.github.io";
const NAME = "Lineages of Middle-earth";
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..");
const read = f => fs.readFileSync(path.join(root, f), "utf8");
const today = new Date().toISOString().slice(0, 10);

/* ---- load the same data the app uses ---- */
const html = read("index.html");
const ctx = vm.createContext({});
const D = vm.runInContext(
  ["portraits.js", "details.js", "appearances.js", "beings.js", "gallery.js", "tree-data.js", "lineage.js"].map(read)
    .concat(";({T,ORDER,wt,SKIP,DETAILS,APPEAR,PORTRAITS,GALLERY,PEOPLE,KIN,KIN_OF,NOT_KIN,TREE_KEYS,kinHtml,face,siblingsOf,treeUrl,relateUrl,relate,relateSentence,homeId,slugOf,hasPage,shortName})").join("\n"), ctx);
const { T, ORDER, wt, SKIP, DETAILS, APPEAR, PORTRAITS, GALLERY, PEOPLE, KIN, KIN_OF } = D;
/* same works and story periods as WORKS in index.html */
const WORKS = {sil:["Books","The Silmarillion","First Age"],ut:["Books","Unfinished Tales","Ages of Middle-earth"],hom:["Books","The History of Middle-earth","Ages of Middle-earth"],hob:["Books","The Hobbit","TA 2941–2942"],lotr:["Books","The Lord of the Rings","TA 3018–3021"],
  hobf:["Films","The Hobbit trilogy","2012–2014, TA 2941"],lotrf:["Films","The Lord of the Rings trilogy","2001–2003, TA 3018"],rop:["Series","The Rings of Power","2022–, Second Age"]};
const AGEN = {YT:"Years of the Trees",FA:"First Age",SA:"Second Age",TA:"Third Age",FO:"Fourth Age"};

/* the GA tag and click tracking from index.html, so every page is measured the same way */
const gaStart = html.indexOf("<!-- Google tag (gtag.js) -->");
const gaEnd = html.indexOf("</script>", html.indexOf("ui_click")) + "</script>".length;
const GA = html.slice(gaStart, gaEnd);

const slug = D.slugOf, isPerson = D.hasPage;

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
const treePage = k => `/trees/${TREES[k][0]}/`;

const page = ({ title, desc, canonical, image, body, jsonld, active = "" }) => `<!doctype html>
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
${headLinks}
<link rel="stylesheet" href="/pages.css?v=${V}">
<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, "\\u003c")}</script>
</head><body>
${header(active)}
<main id="main" class="wrap">
${body}
</main>
${footer}
${siteScript}
</body></html>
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
  const me = KIN.get(KIN_OF[first.id]), node = k => KIN.get(k), names = l => uniq(l.map(k => node(k).name));
  const isFamily = !tabs.every(t => D.NOT_KIN.has(t));
  const parents = names(me.parents), kids = names(me.kids), sibs = names(D.siblingsOf(me)), spouse = names(me.spouses);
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
  const spouseNames = spouse;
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
  const hasKin = parents.length || kids.length || sibs.length || spouse.length || me.from.length || me.to.length;
  const treeLink = `/?tree=${first.tab}&focus=${D.homeId(me)}`.replace(/tree=\w+/, "tree=" + PEOPLE[D.homeId(me)].tab);
  const body = `<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> › <a href="/?view=people">Characters</a> › ${esc(display)}</nav>
<article class="profile">
<div class="p-head"><h1>${esc(display)}</h1>
${subs.length ? `<p class="sub">${subs.slice(0, 2).map(esc).join("<br>")}</p>` : ""}</div>
<div class="p-kin">${D.kinHtml(me, { name: false, heading: "p" })}</div>
<div class="p-about"><p class="lead">${esc(lead)}</p>
${notes.map(n => `<p class="note">${esc(n)}</p>`).join("")}
<div class="btns"><a class="btn" href="${esc(treeLink)}">Show in ${tabs.every(t => D.NOT_KIN.has(t)) ? "the chart" : "family tree"}</a>${hasKin ? `<a class="btn quiet" href="${esc(D.relateUrl(me))}">Related to…</a>` : ""}</div>
${topFacts.length ? `<dl class="facts">${dlRows(topFacts)}<div><dt>${tabs.length > 1 ? "Trees" : isFamily ? "Tree" : "Group"}</dt><dd>${tabs.map(t => TREES[t] ? `<a href="${treePage(t)}">${esc(tabLabel(t))}</a>` : `<a href="/?tree=${t}">${esc(tabLabel(t))}</a>`).join(", ")}</dd></div></dl>` : ""}
</div>
</article>
${gal.length ? `<section class="p-sec"><h2>Images</h2><ul class="gal">${gal.map(g => `<li><figure><img src="/${g.f}" alt="${esc(g.c || name)}" loading="lazy"><figcaption>${esc(g.c || "")}</figcaption></figure></li>`).join("")}</ul></section>` : ""}
${extraFacts.length || appears ? `<div class="p-two">${appears ? `<section class="p-sec"><h2>Where they appear</h2><dl class="facts">${appears}</dl></section>` : ""}${extraFacts.length ? `<section class="p-sec"><h2>More about ${esc(display.replace(/ \(.*/, ""))}</h2><dl class="facts">${dlRows(extraFacts)}</dl></section>` : ""}</div>` : ""}
${det ? `<p class="src">Biography and facts from the <a href="${esc(det.u)}" rel="noopener">Lord of the Rings Wiki</a> (CC BY-SA).</p>` : ""}`;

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
  fs.writeFileSync(path.join(dir, "index.html"), page({ title, desc, canonical, image: img && SITE + "/" + img, body, jsonld, active: "people" }));
  entries.push({ name, tabs, sub: subs[0] });
}

/* ---- A-Z index, grouped by lineage ---- */
const sorted = [...entries].sort((a, b) => a.name.localeCompare(b.name));
const azBody = `<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> › Characters</nav>
<h1>All characters</h1>
<p class="sub">${entries.length} Elves, Men, Hobbits and Dwarves of Tolkien's Middle-earth, each with their parents, spouse and children.</p>
<div class="az">${ORDER.map(k => {
    const list = sorted.filter(e => e.tabs.includes(k));
    return `<h2>${esc(T[k].label)}</h2><ul class="people">${list.map(e => `<li><a href="${urlOf(e.name)}">${esc(shown(e.name))}${e.sub ? ` <small>${esc(clip(e.sub, 40))}</small>` : ""}</a></li>`).join("")}</ul>`;
  }).join("")}</div>
<div class="btns"><a class="btn" href="/?view=people">Browse with portraits</a></div>`;
fs.writeFileSync(path.join(out, "index.html"), page({
  title: `All Middle-earth Characters A–Z: Family Trees | ${NAME}`,
  desc: `Every character in the family trees of Tolkien's Middle-earth: ${entries.length} Elves, Men, Hobbits and Dwarves with their parents, spouses and children.`,
  canonical: SITE + "/characters/", image: null, body: azBody, active: "people",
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
    o.j && TREES[o.j] && `see the <a href="${treePage(o.j)}">${esc(tabLabel(o.j))} tree</a>`].filter(Boolean);
  return `<li><strong>${link(o.n)}</strong>${bits.length ? ` <small>· ${bits.join(" · ")}</small>` : ""}${kids}</li>`;
};
const otherTrees = skip => `<ul class="people">${Object.keys(TREES).filter(k => k !== skip).map(k => `<li><a href="${treePage(k)}">${esc(TREES[k][1])}</a></li>`).join("")}</ul>`;

for (const [k, [dirName, heading]] of Object.entries(TREES)) {
  const t = T[k], names = uniq(named(t.roots)), canonical = SITE + treePage(k);
  const title = `${heading} | ${NAME}`;
  const desc = clip(`${heading}: ${names.slice(0, 4).join(", ")} and more, with parents, spouses and children. ${t.intro}`, 158);
  const body = `<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> › <a href="/trees/">Family trees</a> › ${esc(t.label)}</nav>
<article>
<h1>${esc(heading)}</h1>
<p class="lead">${esc(t.intro)}</p>
<div class="btns"><a class="btn" href="/?tree=${k}">Open the interactive tree</a></div>
<h2>${esc(t.title)}</h2>
<ul class="lineage">${t.roots.map(node).join("")}</ul>
<h2>More family trees</h2>
${otherTrees(k)}
</article>`;
  const jsonld = { "@context": "https://schema.org", "@graph": [
    { "@type": "CollectionPage", url: canonical, name: title, description: desc, isPartOf: { "@type": "WebSite", name: NAME, url: SITE + "/" },
      mainEntity: { "@type": "ItemList", numberOfItems: names.length, itemListElement: names.map((n, i) => ({ "@type": "ListItem", position: i + 1, name: n, ...(byName.has(n) && { url: SITE + urlOf(n) }) })) } },
    crumbsLd([[NAME, "/"], ["Family trees", "/trees/"], [t.label, treePage(k)]])] };
  fs.mkdirSync(path.join(treesOut, dirName), { recursive: true });
  fs.writeFileSync(path.join(treesOut, dirName, "index.html"), page({ title, desc, canonical, image: null, body, jsonld, active: "tree" }));
}
const treesDesc = "Family trees of Tolkien's Middle-earth: Elves, Half-elven, Númenor and Gondor, Rohan, Hobbits, the House of Durin and The Rings of Power.";
fs.writeFileSync(path.join(treesOut, "index.html"), page({
  title: `Middle-earth Family Trees: Elves, Men, Hobbits and Dwarves | ${NAME}`, desc: treesDesc,
  canonical: SITE + "/trees/", image: null, active: "tree",
  body: `<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> › Family trees</nav>
<h1>Middle-earth family trees</h1>
<p class="sub">${esc(treesDesc)}</p>
${otherTrees()}
<div class="btns"><a class="btn" href="/?tree=elves">Open the interactive trees</a></div>`,
  jsonld: { "@context": "https://schema.org", "@graph": [
    { "@type": "CollectionPage", url: SITE + "/trees/", name: `Family trees | ${NAME}` },
    crumbsLd([[NAME, "/"], ["Family trees", "/trees/"]])] } }));

/* ---- search list for site.js: characters, trees, places on the map, pages ---- */
const people = [...KIN.values()].filter(p => !p.outside).map(p => {
  const det = DETAILS[p.key], aka = det && det.f.filter(([k]) => /^(Also known as|Other names?|Title)$/i.test(k)).map(f => f[1]).join(", ");
  return { t: "person", n: p.short, a: [p.name, aka].filter(Boolean).join(", ").slice(0, 220), s: p.s || T[p.tab].label, u: p.url || D.treeUrl(p), i: p.img, c: p.c, k: p.k, id: D.slugOf(p.key) };
});
const places = vm.runInNewContext(read("places.js") + ";Object.keys(PLACE_IMG)");
const index = [...people,
  ...Object.keys(T).map(k => ({ t: "tree", n: T[k].label, a: T[k].title, s: T[k].title, u: `/?tree=${k}`, k: 1 })),
  ...places.map(n => ({ t: "place", n, a: "", s: "", u: `/map/#${D.slugOf(n)}`, k: 1 })),
  { t: "page", n: "How are they related?", a: "relationship cousins", s: "See the line between any two people", u: "/?view=related", k: 1 },
  { t: "page", n: "Map of Middle-earth", a: "", s: "Regions, cities, havens and ruins", u: "/map/", k: 1 },
  { t: "page", n: "The Rings of Power", a: "one ring narya nenya vilya", s: "The Three, the Seven, the Nine and the One", u: "/rings/", k: 1 }];
fs.writeFileSync(path.join(root, "search-index.js"), `/* generated by tools/build-seo.mjs */\nconst SEARCH_INDEX=[\n${index.map(e => JSON.stringify(e)).join(",\n")}\n];\n`);

/* ---- home page ---- */
const kin = k => KIN.get(k), START = "Aragorn II Elessar";
const HOUSES = {
  elves: ["From Finwë and Thingol to Galadriel and Legolas", ["Galadriel", "Fëanor", "Legolas", "Thranduil", "Celeborn"]],
  half: ["The children of Elves and Men, who had to choose between the two", ["Elrond", "Arwen", "Lúthien", "Beren", "Eärendil"]],
  men: ["From the first King of Númenor down to Aragorn", ["Aragorn II Elessar", "Boromir", "Faramir", "Isildur", "Denethor II"]],
  rohan: ["Eorl the Young to Éomer, across three lines of kings", ["Éowyn", "Théoden", "Éomer", "Théodred", "Eorl the Young"]],
  hobbits: ["Baggins, Took, Brandybuck and Gamgee, all tangled together", ["Frodo Baggins", "Samwise Gamgee", "Bilbo Baggins", "Peregrin Took", "Meriadoc Brandybuck"]],
  dwarves: ["Durin the Deathless to Thorin’s Company and Gimli", ["Gimli", "Thorin II", "Balin", "Kíli", "Dís"]],
  rop: ["The Second Age as the television series tells it", ["Arondir", "Elanor Brandyfoot", "Disa", "Durin IV", "Adar"]],
};
const PAIRS = [["Frodo Baggins", "Bilbo Baggins"], ["Aragorn II Elessar", "Arwen"], ["Meriadoc Brandybuck", "Peregrin Took"], ["Galadriel", "Elrond"], ["Gimli", "Thorin II"]];
for (const k of [START, ...Object.values(HOUSES).flatMap(h => h[1]), ...PAIRS.flat()]) if (!kin(k)) throw new Error("home page names someone not in the trees: " + k);
const short = (a, b) => { const r = D.relate(kin(a), kin(b)); if (r.kind === "married") return `Married, and distant relatives through ${kin(r.lines[0].top).short}`;
  const n = r.name.replace("cousin", "cousins"); return n[0].toUpperCase() + n.slice(1) };
const CAST = [[START, "Aragorn"], ["Galadriel", "Galadriel"], ["Frodo Baggins", "Frodo"], ["Elrond", "Elrond"], ["Éowyn", "Éowyn"], ["Samwise Gamgee", "Sam"], ["Thorin II", "Thorin"], ["Fëanor", "Fëanor"]];
const home = `<section class="hero"><div class="hero-map" aria-hidden="true"><img src="/images/hero-map.webp" width="2400" height="1341" alt=""></div>
<div class="wrap hero-grid"><div class="hero-in">
<h1>The family trees of Middle&#8209;earth</h1>
<p>See the parents, marriages and children of ${people.length} of Tolkien’s Elves, Men, Hobbits and Dwarves.</p>
<button type="button" class="bigfind" data-search><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4-4"/></svg>Search for a character</button>
<div class="starts"><h2>Whose family do you want to see?</h2><ul>${CAST.map(([k, n], i) => `<li><a href="${kin(k).url}" data-walk="${k}"${i ? "" : ' aria-current="true"'}>${D.face(kin(k))}<span>${n}</span></a></li>`).join("")}</ul></div>
</div>
<div id="walker" data-key="${START}"><p class="walk-hint">Choose a relative to move along the line</p>
<div class="walk-kin">${D.kinHtml(kin(START), { max: 8 })}</div>
<div class="walk-links"><a class="btn" href="${kin(START).url}">Read about Aragorn</a><a class="btn quiet" href="${esc(D.treeUrl(kin(START)))}">Show in family tree</a></div>
<p class="walk-say vh" role="status"></p></div>
</div></section>
<section class="wrap band"><h2>Family trees</h2><p>Each one is a chart you can move around, from the founder of the line down.</p>
<ul class="houses">${D.TREE_KEYS.map(k => `<li style="--c:${T[k].c}"><a href="/?tree=${k}"><div><b>${esc(T[k].label)}</b><p>${HOUSES[k][0]}</p></div><span class="faces">${HOUSES[k][1].map(n => D.face(kin(n))).join("")}</span></a></li>`).join("")}</ul>
<p class="others">Also charted, though not families: ${["wizards", "species", "villain"].map(k => `<a href="/?tree=${k}">${esc(T[k].label)}</a>`).join(", ")}. Or <a href="/?view=people">browse all characters by portrait</a>.</p></section>
<section class="wrap band relate-band"><div><h2>How are they related?</h2><p>Pick any two people and see the parents, children and marriages that join them.</p><div class="btns" style="margin-top:22px"><a class="btn" href="/?view=related">Choose two people</a></div></div>
<ul class="pairs">${PAIRS.map(([a, b]) => `<li><a href="${D.relateUrl(kin(a), kin(b))}"><span class="two">${D.face(kin(a))}${D.face(kin(b))}</span><span class="a"><b>${esc(kin(a).short)} and ${esc(kin(b).short)}</b>${esc(short(a, b))}</span></a></li>`).join("")}</ul></section>
<section class="wrap places" aria-label="Places and rings"><a href="/map/"><img src="/images/middle-earth-map-2.webp" alt="" loading="lazy"><b>Map of Middle-earth</b><span>Zoom from the great regions down to cities, havens and ruins.</span></a>
<a href="/rings/"><img class="rimg" src="/images/rings/one.webp" alt="" loading="lazy"><b>The Rings of Power</b><span>Who made the twenty Rings, and who bore them.</span></a></section>`;

const appScripts = siteScript + ["portraits", "details", "appearances", "beings", "gallery", "tree-data", "lineage", "app"].map(f => `<script src="/${f}.js?v=${V}"></script>`).join("");
const putChrome = (file, active, extra = {}) => { let s = read(file);
  for (const [k, v] of Object.entries({ links: headLinks, header: header(active), footer, scripts: siteScript, ...extra })) s = inject(s, k, v);
  fs.writeFileSync(path.join(root, file), s) };
putChrome("index.html", "home", { home, scripts: appScripts });
putChrome("map/index.html", "map");
putChrome("rings/index.html", "rings");

/* ---- sitemap and robots ---- */
const urls = ["/", "/map/", "/rings/", "/trees/", ...Object.keys(TREES).map(treePage), "/characters/", ...sorted.map(e => urlOf(e.name))];
fs.writeFileSync(path.join(root, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `<url><loc>${SITE}${encodeURI(u)}</loc><lastmod>${today}</lastmod></url>`).join("\n")}
</urlset>
`);
fs.writeFileSync(path.join(root, "robots.txt"), `User-agent: *\nAllow: /\nDisallow: /tools/\n\nSitemap: ${SITE}/sitemap.xml\n`);

console.log(`${entries.length} character pages, ${Object.keys(TREES).length} tree pages, indexes, sitemap.xml (${urls.length} urls), robots.txt`);
