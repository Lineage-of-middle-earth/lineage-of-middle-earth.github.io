/* Shared by every page: light/dark switch and the search dialog. The search list (search-index.js) loads on first use. */
(function(){
const root=document.documentElement,store=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(_){return null}};
const btn=document.getElementById("theme");
const now=()=>root.dataset.theme||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");
const paintTheme=t=>{root.dataset.theme=t;if(btn)btn.setAttribute("aria-label",t==="dark"?"Switch to light theme":"Switch to dark theme");
  /* the phone browser's own bar takes the page colour */
  let m=document.querySelector("meta[name=theme-color]");if(!m){m=document.createElement("meta");m.name="theme-color";document.head.append(m)}m.content=getComputedStyle(root).getPropertyValue("--bg").trim()};
paintTheme(now());
const calm=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
/* the new theme spreads out from the button that was pressed */
if(btn)btn.onclick=()=>{const t=now()==="dark"?"light":"dark",set=()=>paintTheme(t);store("me-theme",t);
  if(calm()||!document.startViewTransition)return set();
  btn.classList.remove("turned");void btn.offsetWidth;btn.classList.add("turned");root.classList.add("theming");
  const b=btn.getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2,far=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y)),v=document.startViewTransition(set);
  v.ready.then(()=>root.animate({clipPath:[`circle(0 at ${x}px ${y}px)`,`circle(${far}px at ${x}px ${y}px)`]},{duration:480,easing:"cubic-bezier(.65,0,.35,1)",pseudoElement:"::view-transition-new(root)"})).catch(()=>{});
  v.finished.finally(()=>root.classList.remove("theming"))};
/* a relative on a character page: their portrait moves to the middle of the next page */
const heroes=()=>document.querySelectorAll(".kin .portrait");
document.addEventListener("click",e=>{const a=e.target.closest(".kin li a");if(!a||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey)return;
  heroes().forEach(p=>p.style.viewTransitionName="none");a.querySelector(".portrait")?.style.setProperty("view-transition-name","hero")});
addEventListener("pageshow",()=>heroes().forEach(p=>p.style.viewTransitionName=""));

/* phones: the header steps aside while reading down and returns on the way up. The tree and the map fill the screen, so theirs stays */
let lastY=scrollY;
addEventListener("scroll",()=>{const y=scrollY,d=y-lastY;if(Math.abs(d)<8)return;lastY=y;
  root.classList.toggle("tucked",d>0&&y>160&&innerWidth<860&&document.body.dataset.view!=="tree"&&!document.getElementById("mapcv"))},{passive:true});
document.addEventListener("focusin",e=>{if(e.target.closest(".site"))root.classList.remove("tucked")});

/* ---- search ---- */
const fold=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[’‘]/g,"'");
const esc=s=>String(s??"").replace(/[&<>"]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[m]));
let dlg,input,out,loading,sel=0,picking=null;
const load=()=>loading||(loading=new Promise((ok,no)=>{const s=document.createElement("script");s.src="/search-index.js";s.onload=ok;s.onerror=()=>{loading=null;no()};document.head.append(s)}).then(()=>SEARCH_INDEX.forEach(e=>{e.f=fold(e.n);e.a=fold(e.a);e.fs=fold(e.s)})));
const recents=()=>{try{return JSON.parse(store("me-recent")||"[]")}catch(_){return[]}};
/* pages call this when someone is looked at, so search can offer them again */
window.rememberPerson=u=>{if(u)store("me-recent",JSON.stringify([u,...recents().filter(x=>x!==u)].slice(0,6)))};
/* best first: name starts with it, a word in the name starts with it, another name matches, then titles */
function rank(e,q){const w=(" "+e.f).indexOf(" "+q);let r=e.f===q?0:e.f.startsWith(q)?1:w>=0?2:e.f.includes(q)?3:(" "+e.a).includes(" "+q)?4:q.length>2&&(" "+e.fs).includes(" "+q)?5:-1;return r<0?r:r*10+(e.k?0:3)}
const mark=(t,q)=>{const i=q?fold(t).indexOf(q):-1;return i<0||fold(t).length!==t.length?esc(t):esc(t.slice(0,i))+"<mark>"+esc(t.slice(i,i+q.length))+"</mark>"+esc(t.slice(i+q.length))};
const rowHtml=(e,q)=>`<a href="${e.u}"${e.id?` data-key="${e.id}"`:""} role="option" aria-selected="false">${e.t==="person"?`<span class="portrait" style="--c:${e.c}">${e.i?`<img src="/${e.i}" alt="" loading="lazy">`:`<b>${esc(e.n[0])}</b>`}</span>`:""}<span class="t"><b>${mark(e.n,q)}</b>${e.s?`<small>${mark(e.s,q)}</small>`:""}</span></a>`;
const group=(h,l,q)=>l.length?`<h3>${h}</h3>${l.map(e=>rowHtml(e,q)).join("")}`:"";
function draw(){const q=fold(input.value.trim());let h="";
  if(!q){const by=new Map(SEARCH_INDEX.map(e=>[e.u,e])),r=recents().map(u=>by.get(u)).filter(Boolean);
    const known=["frodo-baggins","aragorn-ii-elessar","galadriel","gandalf","thorin-ii-oakenshield","eowyn"].map(s=>by.get(`/characters/${s}/`)).filter(e=>e&&!r.includes(e));if(picking)r.splice(0,r.length,...r.filter(e=>e.id));
    h=group("Recently viewed",r,"")+group("Well known",known.slice(0,r.length>3?3:6),"")+(picking?"":group("Family trees",SEARCH_INDEX.filter(e=>e.t==="tree"),""))}
  else{const hit=SEARCH_INDEX.map(e=>[rank(e,q),e]).filter(x=>x[0]>=0).sort((a,b)=>a[0]-b[0]).map(x=>x[1]),of=(t,n)=>picking&&t!=="person"?[]:hit.filter(e=>e.t===t).slice(0,n);
    h=group("Characters",of("person",12),q)+group("Family trees",of("tree",4),q)+group("Places on the map",of("place",5),q)+group("Pages",of("page",4),q);
    if(!h)h=`<p class="finder-none"><b>Nothing matches “${esc(input.value.trim())}”</b>Try a first name, such as Aragorn, or a place, such as Rivendell. Accents are optional.</p>`}
  out.innerHTML=h;out.scrollTop=0;sel=0;pick(0)}
const rows=()=>[...out.querySelectorAll("a")];
function pick(i){const r=rows();if(!r.length){input.removeAttribute("aria-activedescendant");return}sel=(i+r.length)%r.length;r.forEach((a,n)=>{a.id="fr"+n;a.setAttribute("aria-selected",n===sel)});input.setAttribute("aria-activedescendant","fr"+sel);r[sel].scrollIntoView({block:"nearest"})}
function build(){dlg=document.createElement("dialog");dlg.className="finder";dlg.setAttribute("aria-label","Search");
  dlg.innerHTML=`<form method="dialog"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4-4"/></svg><input type="search" placeholder="Name, title or place" aria-label="Search characters, trees and places" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="true" aria-controls="finder-out"><button type="button" class="finder-x">Close</button></form><div class="finder-out" id="finder-out" role="listbox" aria-label="Results"></div>`;
  document.body.append(dlg);input=dlg.querySelector("input");out=dlg.querySelector(".finder-out");
  input.addEventListener("input",()=>loading&&typeof SEARCH_INDEX!=="undefined"&&draw());
  dlg.addEventListener("keydown",e=>{if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();pick(sel+(e.key==="ArrowDown"?1:-1))}
    else if(e.key==="Enter"&&e.target===input){e.preventDefault();const a=rows()[sel];if(a)a.click()}});
  dlg.addEventListener("click",e=>{if(e.target===dlg||e.target.closest(".finder-x"))dlg.close();else{const a=e.target.closest("a");if(!a||e.ctrlKey||e.metaKey)return;if(picking){e.preventDefault();const f=picking;dlg.close();f(a.dataset.key)}else dlg.close()}})}
/* with "pick", choosing someone hands their key back instead of opening their page */
window.openSearch=(q="",{pick:fn=null,title="Name, title or place"}={})=>{if(!dlg)build();picking=fn;input.placeholder=title;input.value=q;out.innerHTML="";dlg.showModal();input.focus();input.select();
  load().then(draw,()=>{out.innerHTML=`<p class="finder-none"><b>Search didn’t load</b>Check your connection, then close this and open it again.</p>`})};
document.addEventListener("click",e=>{const b=e.target.closest("[data-search]");if(b){e.preventDefault();window.openSearch()}});
document.addEventListener("keydown",e=>{if(dlg&&dlg.open)return;const typing=/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
  if((e.key==="/"&&!typing&&!e.ctrlKey&&!e.metaKey)||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k")){e.preventDefault();window.openSearch()}});
/* home page test: each visitor is counted once for seeing a home page, and once more if they choose a character within 30 minutes.
   Only visitors index.html put in the test have "me-home"; previews, crawlers and blocked storage are never counted. */
window.homeTest=what=>{try{const L=localStorage,v=L.getItem("me-home");if(!v||sessionStorage.getItem("me-home-preview"))return;
  if(what==="seen"){if(window.clarity)clarity("set","home_test",v);if(L.getItem("me-home-seen"))return;L.setItem("me-home-seen",Date.now())}
  else{const t=+L.getItem("me-home-seen");if(!t||L.getItem("me-home-done")||Date.now()-t>18e5)return;L.setItem("me-home-done","1")}
  const name=`home_${v}_${what}`;gtag("event",name);if(window.clarity)clarity("event",name)}catch(_){}};
if(/^\/characters\/[^/]+\/$/.test(location.pathname)){window.rememberPerson(location.pathname);window.homeTest("chose_character")}
})();
