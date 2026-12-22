/* The family graph behind every page: who is whose parent, spouse and child, how two people are related,
   and the "kin" family picture. Loaded by the site after tree-data.js + beings.js, and by tools/build-seo.mjs. */

/* ---- everyone in the trees, one entry per place they appear ---- */
const PEOPLE={};
for(const k of ORDER){let n=0;(function walk(list,parent,gap){for(const o of list){if(o.gap){walk(o.c||[],parent,true);continue}
  const id=k+"-"+(n++);o._id=id;PEOPLE[id]={id,o,tab:k,kind:k==="rop"?o.kd:k,parent,gap:!!(gap&&parent),kids:[]};if(parent)PEOPLE[parent].kids.push(id);walk(o.c||[],id,false)}})(T[k].roots,null,false)}

/* trees that group kinds, forms or colleagues instead of recording descent */
const NOT_KIN=new Set(["wizards","species","villain"]),FOLLOWERS=new Set(["Adar","Sauron","Other members of Thorin's Company"]);
const TREE_KEYS=["elves","half","men","rohan","hobbits","dwarves","rop"];

/* the name people know them by, where it differs from the tree's formal name */
const SHORT={
  "Aragorn II Elessar":"Aragorn","Legolas Greenleaf":"Legolas","Gimli Elf-friend":"Gimli","Arwen Undómiel":"Arwen",
  "Peregrin 'Pippin' Took":"Pippin Took","Meriadoc 'Merry' Brandybuck":"Merry Brandybuck","Thorin II Oakenshield":"Thorin Oakenshield",
  "Dáin II Ironfoot":"Dáin Ironfoot","Thorin III Stonehelm":"Thorin Stonehelm","Durin I 'the Deathless'":"Durin the Deathless","Elwë Singollo · Thingol":"Thingol",
  "Eärendil the Mariner":"Eärendil","Beren Erchamion":"Beren","Dior Eluchíl":"Dior","Elwing the White":"Elwing","Idril Celebrindal":"Idril","Lúthien Tinúviel":"Lúthien",
  "Ereinion Gil-galad":"Gil-galad","Finrod Felagund":"Finrod","Elros Tar-Minyatur":"Elros","Elendil the Tall":"Elendil","Ar-Pharazôn the Golden":"Ar-Pharazôn",
  "Eorl the Young":"Eorl","Fréaláf Hildeson":"Fréaláf","Elfwine the Fair":"Elfwine","Gerontius 'the Old Took'":"The Old Took","Hamfast 'the Gaffer' Gamgee":"Gaffer Gamgee",
  "Lotho 'Pimple'":"Lotho Sackville-Baggins","Rorimac 'Old Rory'":"Rorimac Brandybuck","Saradoc 'Scattergold'":"Saradoc Brandybuck",
  "Drogo":"Drogo Baggins","Bungo":"Bungo Baggins","Primula":"Primula Brandybuck","Belladonna":"Belladonna Took","Esmeralda":"Esmeralda Took","Mirabella":"Mirabella Took","Mungo":"Mungo Baggins"};
const shortName=n=>SHORT[n]||n;
const foldText=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[’‘]/g,"'");
const slugOf=n=>n.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/['‘’]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const hasPage=n=>/^[A-ZÀ-Þ]/.test(n)&&!/^Other /.test(n)&&!SKIP.has(n);
const realPerson=n=>/^[A-ZÀ-Þ]/.test(n)&&!/^Other /.test(n);
const html=s=>String(s??"").replace(/[&<>"]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[m]));
const initials=n=>{const w=n.replace(/['"‘’(].*?['"‘’)]/g,"").replace(/^(Tar-|Ar-|The )/,"").split(/[\s·,-]+/).filter(x=>x&&/^[A-ZÁÉÍÓÚÂÊÎÔÛÄËÏÖÜ]/.test(x));return((w[0]||n)[0]+(w.length>1&&!/^(II|III|IV|VI|I)$/.test(w[1])?w[1][0]:"")).toUpperCase()};

/* ---- one node per person, merged across trees ---- */
const KIN=new Map(),KIN_OF={};
(function(){
  const node=x=>{const key=SKIP.has(x.o.n)?x.o.n+"#"+x.id:wt(x.o.n);let p=KIN.get(key);
    if(!p){p={key,name:x.o.n,short:shortName(x.o.n),s:x.o.s||"",tab:x.tab,ids:[],k:0,series:false,parents:[],spouses:[],kids:[],from:[],to:[],
      img:SKIP.has(x.o.n)?null:PORTRAITS[key]||null,url:hasPage(x.o.n)?`/characters/${slugOf(x.o.n)}/`:null,c:T[x.tab].c};KIN.set(key,p)}
    p.ids.push(x.id);if(x.o.k)p.k=1;if(!p.s&&x.o.s)p.s=x.o.s;return p};
  const list=Object.values(PEOPLE).filter(x=>realPerson(x.o.n));
  for(const x of list)KIN_OF[x.id]=node(x).key;
  const add=(a,v)=>{if(v&&!a.includes(v))a.push(v)},of=id=>KIN.get(KIN_OF[id]);
  const child=(p,c)=>{if(p===c)return;add(p.kids,c.key);add(c.parents,p.key)};
  /* "Tuor, a Man" / "Primula Brandybuck" / "Éowyn of Rohan" -> the person in the trees, if they are in one */
  const FIXED={"Rose 'Rosie' Cotton":null,"Tom Cotton":null,"Tuor, a Man":"Tuor","Goldilocks Gamgee":"Goldilocks","Finduilas of Dol Amroth":"Finduilas","Finduilas":"Finduilas"};
  const books=list.filter(x=>!NOT_KIN.has(x.tab)),surname=n=>n.split(/\s+/).slice(1).join(" ");
  const findSpouse=(raw,from)=>{
    if(raw in FIXED&&!FIXED[raw])return null;
    const want=FIXED[raw]||raw.split(",")[0].trim(),first=want.split(/\s+/)[0],mine=(from.o.n.split(/\s+/)[0]);
    if(from.tab==="rop"){const r=books.filter(x=>x.tab==="rop"&&(x.o.n===want||x.o.n.split(/\s+/)[0]===first));return r.length?of(r[0].id):null}
    const exact=books.filter(x=>x.o.n===want);if(exact.length&&!(raw in FIXED))return of(exact[0].id);
    let hits=books.filter(x=>x.o.n===want||wt(x.o.n)===want||x.o.n.split(/\s+/)[0]===first);
    /* a real match names the other one back; that settles shared first names */
    const back=hits.filter(x=>x.o.sp&&foldText(x.o.sp).includes(foldText(mine)));if(back.length)return of(back[0].id);
    hits=hits.filter(x=>x.o.n===want||wt(x.o.n)===want);return hits.length?of(hits[0].id):null};
  const outside=(raw,by)=>{const name=raw.split(",")[0].trim(),key="~"+name;let p=KIN.get(key);
    if(!p){p={key,name,short:name.replace(/\s+(the Maia|of the Vanyar|Chief Marshal)$/,""),s:"",tab:by.tab,ids:[],k:0,parents:[],spouses:[],kids:[],from:[],to:[],img:null,url:null,c:T[by.tab].c,outside:true};KIN.set(key,p)}return p};
  for(const x of list){
    if(NOT_KIN.has(x.tab))continue;const me=of(x.id);
    if(x.parent&&!FOLLOWERS.has(PEOPLE[x.parent].o.n)){const p=of(x.parent);
      if(p&&p!==me){if(x.gap){add(p.to,me.key);add(me.from,p.key)}else child(p,me)}}}
  for(const x of list){if(!x.o.sp||NOT_KIN.has(x.tab))continue;const me=of(x.id);
    const wives=x.o.sp.split(/;|,\s*(?=[A-ZÀ-Þ][^,]*\()/).map(r=>r.replace(/\s*\((1st|2nd|fiancée)[^)]*\)/,"").trim()).map(r=>findSpouse(r,x)||outside(r,me)).filter(w=>w!==me);
    for(const w of wives){add(me.spouses,w.key);add(w.spouses,me.key)}
    for(const kid of x.kids.filter(k=>!PEOPLE[k].gap)){const c=of(kid);if(!c)continue;
      if(wives.length===1)child(wives[0],c);
      else{const m=(PEOPLE[kid].o.s||"").match(/(?:son|daughter) of (\S+)/),w=m&&wives.find(w=>w.name.startsWith(m[1]));if(w)child(w,c)}}}
  for(const p of KIN.values())p.series=p.ids.length>0&&p.ids.every(i=>PEOPLE[i].tab==="rop");
})();
const siblingsOf=p=>[...new Set(p.parents.flatMap(k=>KIN.get(k).kids))].filter(k=>k!==p.key);
/* the place in the trees to show this person: the one with the most family around them, books before series */
const homeId=p=>[...p.ids].sort((a,b)=>score(b)-score(a))[0];
const score=id=>{const x=PEOPLE[id];return(x.tab==="rop"?0:100)+(x.parent?10:0)+Math.min(9,x.kids.length)-(NOT_KIN.has(x.tab)?50:0)};
const treeUrl=p=>{const id=homeId(p);return id?`/?tree=${PEOPLE[id].tab}&focus=${id}`:null};
const relateUrl=(a,b)=>`/?view=related${a?"&a="+encodeURIComponent(slugOf(a.key)):""}${b?"&b="+encodeURIComponent(slugOf(b.key)):""}`;
const kinBySlug=s=>[...KIN.values()].find(p=>slugOf(p.key)===s)||null;

/* ---- how two people are related ---- */
const WOMEN=new Set("Míriel Indis Nerdanel Anairë Findis Írimë Elenwë Idril Aredhel Eärwen Finduilas Galadriel Celebrían Melian Lúthien Nimloth Elwing Arwen Silmariën Gilraen Lothíriel Morwen Elfhild Théodwyn Éowyn Rosa Eglantine Pearl Pimpernel Pervinca Diamond Esmeralda Belladonna Mirabella Menegilda Estella Primula Asphodel Donnamira Berylla Laura Belba Camellia Lobelia Linda Chica Pansy Peony Angelica Tanta Ruby Dora Daisy Lily Bell May Rose Elanor Goldilocks Primrose Marigold Dís Disa Bronwyn Tar-Míriel Eärien Dilly Poppy Malva Gundabale Goldberry Mairen".split(" "));
const isWoman=p=>WOMEN.has(p.name.split(/[\s,]+/)[0])||p.name==="Nori Brandyfoot";
const HERS={parent:["father","mother"],child:["son","daughter"],"aunt or uncle":["uncle","aunt"],"niece or nephew":["nephew","niece"],sibling:["brother","sister"],spouse:["husband","wife"],ancestor:["ancestor","ancestor"]};
/* "great-grandparent" -> "great-grandmother", "aunt or uncle" -> "uncle" */
const sexed=(name,p)=>name.replace(/aunt or uncle|niece or nephew|parent|child|sibling|spouse/,w=>HERS[w][isWoman(p)?1:0]);
const ORD=["","first","second","third","fourth","fifth","sixth","seventh","eighth","ninth","tenth"];
const TIMES=n=>n===1?"once":n===2?"twice":`${["","","","three","four","five","six","seven","eight","nine","ten"][n]||n} times`;
const greats=(n,w)=>(n>3?`${n}× great-`:"great-".repeat(n))+w;
/* every ancestor with the shortest line down to p; "far" marks lines that skip unnamed generations */
function ancestors(p){const seen=new Map([[p.key,{d:0,far:false,via:null}]]);let q=[p.key];
  while(q.length){const next=[];for(const k of q){const n=KIN.get(k),a=seen.get(k);
    for(const[list,far]of[[n.parents,false],[n.from,true]])for(const u of list){if(seen.has(u))continue;seen.set(u,{d:a.d+1,far:a.far||far,via:k});next.push(u)}}q=next}
  return seen}
const lineTo=(map,k)=>{const out=[];while(k){out.push(k);k=map.get(k).via}return out}; /* ancestor first, person last */
/* how b is related to a, given their distances from the shared ancestor: "Bilbo is Frodo's ..." */
function bloodName(da,db,far){
  if(da===0)return far?"distant descendant":db===1?"child":db===2?"grandchild":greats(db-2,"grandchild");
  if(db===0)return far?"distant ancestor":da===1?"parent":da===2?"grandparent":greats(da-2,"grandparent");
  if(far)return"distant relative";
  if(da===1&&db===1)return"sibling";
  if(db===1)return da===2?"aunt or uncle":greats(da-2,"aunt or uncle");
  if(da===1)return db===2?"niece or nephew":greats(db-2,"niece or nephew");
  const c=Math.min(da,db)-1,r=Math.abs(da-db);return`${ORD[c]||c+"th"} cousin${r?`, ${TIMES(r)} removed`:""}`}
/* all separate blood lines, closest first; an ancestor already covered by a closer one is left out */
function bloodLines(a,b){const A=ancestors(a),B=ancestors(b),out=[];
  const shared=[...A.keys()].filter(k=>B.has(k)).sort((x,y)=>(A.get(x).d+B.get(x).d+(A.get(x).far||B.get(x).far?100:0))-(A.get(y).d+B.get(y).d+(A.get(y).far||B.get(y).far?100:0)));
  const used=new Set();
  for(const k of shared){const la=lineTo(A,k),lb=lineTo(B,k);
    if(la.length>1&&lb.length>1&&la[1]===lb[1])continue;
    const mark=(la[1]||"")+"|"+(lb[1]||"");if(used.has(mark))continue;used.add(mark);
    const da=A.get(k),db=B.get(k),far=da.far||db.far;
    const pair=KIN.get(k).spouses.filter(s=>A.has(s)&&B.has(s)&&A.get(s).d===da.d&&B.get(s).d===db.d);
    out.push({name:bloodName(da.d,db.d,far),far,top:k,topPair:pair[0]||null,path:[...la].reverse().concat(lb.slice(1)),turn:la.length-1})}
  return out}
/* shortest chain through parents, children and spouses, for people joined only by marriage */
function chain(a,b){const prev=new Map([[a.key,null]]);let q=[a.key];
  while(q.length){const next=[];for(const k of q){if(k===b.key){const out=[];let c=k;while(c){out.unshift(c);c=prev.get(c)}return out}
    const n=KIN.get(k);for(const u of[...n.parents,...n.kids,...n.spouses,...n.from,...n.to])if(!prev.has(u)){prev.set(u,k);next.push(u)}}q=next}
  return null}
function linkName(a,b){if(a.spouses.includes(b.key))return"spouse";if(a.parents.includes(b.key))return"parent";if(a.kids.includes(b.key))return"child";if(a.from.includes(b.key))return"distant ancestor";if(a.to.includes(b.key))return"distant descendant";return""}
function relate(a,b){
  if(a===b)return{kind:"same",lines:[]};
  const married=a.spouses.includes(b.key),lines=bloodLines(a,b);
  if(married||lines.length)return{kind:married?"married":"blood",married,lines,name:married?"spouse":lines[0].name,path:married?[a.key,b.key]:lines[0].path};
  const path=chain(a,b);return path?{kind:"marriage",lines:[],path,name:"related by marriage"}:{kind:"none",lines:[]}}
const poss=n=>n+(/s$/.test(n)?"’":"’s");
function relateSentence(a,b,r=relate(a,b)){
  if(r.kind==="same")return`That’s the same person twice`;
  if(r.kind==="married")return`${a.short} and ${b.short} are married`;
  if(r.kind==="none")return`${a.short} and ${b.short} are not connected in these trees`;
  if(r.kind==="marriage")return`${a.short} and ${b.short} are connected by marriage`;
  if(/cousin/.test(r.name)){return`${a.short} and ${b.short} are ${r.name.replace("cousin","cousins")}`}
  if(r.name==="sibling")return`${a.short} and ${b.short} are siblings`;
  if(r.name==="distant relative")return`${a.short} and ${b.short} are distant relatives`;
  return`${b.short} is ${poss(a.short)} ${sexed(r.name,b)}`}

/* ---- the family picture: parents above, the person and spouse in the middle, children below ---- */
const face=(p,cls="")=>`<span class="portrait ${cls}" style="--c:${p.c}">${p.img?`<img src="/${p.img}" alt=""${cls==="big"?"":' loading="lazy"'}>`:`<b>${html(initials(p.short))}</b>`}</span>`;
function kinPerson(k,role,cls=""){const p=KIN.get(k),t=p.url||treeUrl(p),in_=`${face(p)}<span class="kin-nm">${html(p.short)}</span>`;
  return t?`<li class="${cls}"><a href="${t}" data-kin="${html(p.key)}"${role?` aria-label="${html(p.short)}, ${role}"`:""}>${in_}</a></li>`:`<li class="${cls}"><span class="kin-out">${in_}</span></li>`}
function kinHtml(p,{heading="h2",siblings=true,max=99,name=true}={}){
  const row=(cls,label,keys,role)=>{const more=keys.length-max;return`<div class="kin-row ${cls}"><h3>${label}${keys.length>4?` (${keys.length})`:""}</h3><ul>${keys.slice(0,max).map(k=>kinPerson(k,role)).join("")}${more>0&&p.url?`<li class="kin-more"><a href="${p.url}">${more} more</a></li>`:""}</ul></div>`};
  const far=(list,w)=>list.length?`<p class="kin-far">${w} ${list.map(k=>{const q=KIN.get(k);return`<a href="${q.url||treeUrl(q)}" data-kin="${html(q.key)}">${html(q.short)}</a>`}).join(", ")}, many generations ${w.startsWith("Desc")?"back":"on"}</p>`:"";
  const sib=siblings?siblingsOf(p):[];
  return`<div class="kin" style="--c:${p.c}">`+
    (p.parents.length?row("up",p.parents.length>1?"Parents":"Parent",p.parents,"parent"):far(p.from,"Descended from"))+
    `<div class="kin-mid"><div class="kin-self">${face(p,"big")}${name?`<${heading} class="kin-name">${html(p.short)}</${heading}>${p.s?`<p>${html(p.s)}</p>`:""}`:""}</div>`+
    (p.spouses.length?`<div class="kin-sp"><h3>Married</h3><ul>${p.spouses.map(k=>kinPerson(k,"spouse")).join("")}</ul></div>`:"")+`</div>`+
    (p.kids.length?row("down",p.kids.length>1?"Children":"Child",p.kids,"child"):far(p.to,"Ancestor of"))+
    (sib.length?row("side",sib.length>1?"Siblings":"Sibling",sib,"sibling"):"")+`</div>`}
