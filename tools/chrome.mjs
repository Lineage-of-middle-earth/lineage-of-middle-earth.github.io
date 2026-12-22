// The parts every page shares: head links, header, phone tab bar and footer.
// build-seo.mjs writes them into the generated pages, and between the <!--chrome:x--> markers of index.html, map/ and rings/.
export const V = "20261224"; // change when site.css, site.js, app.css, app.js or the data files change, so browsers fetch them again

export const headLinks = `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alegreya+Sans:wght@400;500;700&family=Alegreya:wght@500;700&display=swap">
<link rel="stylesheet" href="/site.css?v=${V}">
<script>try{const t=localStorage.getItem("me-theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(_){}</script>`;

const NAV = [
  ["people", "/?view=people", "Characters", "Characters", '<circle cx="9" cy="8" r="3.5"/><path d="M2.500 20c.5-4 3-6 6.500-6s6 2 6.500 6"/><path d="M15.500 5a3.500 3.500 0 0 1 0 6.500M18 14.500c2 .8 3.200 2.700 3.500 5.500"/>'],
  ["tree", "/?tree=elves", "Family trees", "Trees", '<circle cx="12" cy="5" r="2.200"/><circle cx="6" cy="19" r="2.200"/><circle cx="18" cy="19" r="2.200"/><path d="M12 7.200V12M6 16.800V12h12v4.800"/>'],
  ["related", "/?view=related", "How are they related?", "Related", '<circle cx="5.500" cy="12" r="3"/><circle cx="18.500" cy="12" r="3"/><path d="M8.500 12h7"/>'],
  ["map", "/map/", "Map", "Map", '<path d="M9 4 3 6.500V20l6-2.500 6 2.500 6-2.500V4l-6 2.500z"/><path d="M9 4v13.500M15 6.500V20"/>'],
  ["rings", "/rings/", "Rings", "Rings", '<circle cx="12" cy="14" r="6.500"/><path d="M9 6.500 12 3l3 3.500-3 1.800z"/>'],
];
const cur = (k, active) => k === active ? ' aria-current="page"' : "";

export const header = active => `<a class="skip" href="#main">Skip to content</a>
<header class="site"><div class="site-in">
<a class="brand" href="/"><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="11" fill="none" stroke="var(--gold)" stroke-width="5"/></svg><span>Lineages of Middle-earth</span></a>
<nav aria-label="Main">${NAV.map(([k, u, l]) => `<a href="${u}" data-nav="${k}"${cur(k, active)}>${l}</a>`).join("")}</nav>
<button type="button" class="find-btn" data-search aria-label="Search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.500"/><path d="M20 20l-4-4"/></svg><span>Search</span><kbd>/</kbd></button>
<button type="button" class="icon-btn" id="theme" aria-label="Switch theme"><svg class="ic-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.500v2.500M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300 7 7M17 17l1.700 1.700M18.700 5.300 17 7M7 17l-1.700 1.700"/></svg><svg class="ic-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z"/></svg></button>
</div></header>
<nav class="dock" aria-label="Main">${NAV.map(([k, u, , s, i]) => `<a href="${u}" data-nav="${k}"${cur(k, active)}><svg viewBox="0 0 24 24" aria-hidden="true">${i}</svg>${s}</a>`).join("")}</nav>`;

const POPULAR = [["aragorn-ii-elessar", "Aragorn"], ["frodo-baggins", "Frodo"], ["samwise-gamgee", "Sam"], ["gandalf", "Gandalf"], ["legolas-greenleaf", "Legolas"], ["gimli-elf-friend", "Gimli"], ["boromir", "Boromir"], ["galadriel", "Galadriel"], ["elrond", "Elrond"], ["arwen-undomiel", "Arwen"], ["eowyn", "Éowyn"], ["theoden", "Théoden"], ["bilbo-baggins", "Bilbo"], ["thorin-ii-oakenshield", "Thorin"], ["sauron", "Sauron"]];
const TREE_LINKS = [["elves", "Elves"], ["half-elven", "Half-elven"], ["men-of-the-west", "Númenor, Arnor and Gondor"], ["rohan", "Rohan"], ["hobbits", "Hobbits"], ["dwarves", "Dwarves"], ["rings-of-power", "The Rings of Power series"]];
const list = (a, base) => `<ul>${a.map(([s, n]) => `<li><a href="${base}${s}/">${n}</a></li>`).join("")}</ul>`;

export const footer = `<footer class="foot"><div class="foot-in">
<div class="one-col"><h2>Explore</h2><ul><li><a href="/characters/">All characters, A to Z</a></li><li><a href="/?view=related">How are they related?</a></li><li><a href="/map/">Map of Middle-earth</a></li><li><a href="/rings/">The Rings of Power</a></li></ul></div>
<div class="one-col"><h2>Family trees as text</h2>${list(TREE_LINKS, "/trees/")}</div>
<div><h2>Popular characters</h2>${list(POPULAR, "/characters/")}</div>
<p>Compiled from Tolkien's published texts, chiefly the Appendices to The Lord of the Rings and The Silmarillion. Where Tolkien changed his mind (for example Gil-galad's parentage) the published reading is shown and the alternative noted. Long royal lines are abridged where marked. Biographies and images come from the <a href="https://lotr.fandom.com/" rel="noopener">Lord of the Rings Wiki</a> (CC BY-SA).</p>
</div></footer>`;

export const siteScript = `<script src="/site.js?v=${V}"></script>`;
/* replace what sits between <!--chrome:name--> and <!--/chrome:name--> */
export const inject = (src, name, what) => {
  const a = `<!--chrome:${name}-->`, b = `<!--/chrome:${name}-->`, i = src.indexOf(a), j = src.indexOf(b);
  if (i < 0 || j < 0) throw new Error(`missing ${a} markers`);
  return src.slice(0, i + a.length) + "\n" + what + "\n" + src.slice(j);
};
