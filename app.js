/* The app at /: home, characters, family trees and "how are they related?". People and kinship come from lineage.js. */
const $=id=>document.getElementById(id);
let view="home",kind="all",src="all",sort="known",cur="elves",query="",focusId=null;

/* ---- motion helpers ---- */
const calm=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
const EO="cubic-bezier(.16,1,.3,1)";
/* the highlight behind a chosen item slides over from the last one; "was" is markOf() from before the change */
const markOf=(box,sel="[aria-current]")=>{const a=box&&box.querySelector(sel);return a&&a.offsetParent?{k:a.getAttribute("href"),r:a.getBoundingClientRect(),sx:box.scrollLeft}:null};
function slideMark(was,box,pseudo,sel="[aria-current]"){const a=box&&box.querySelector(sel);if(!was||!a||!a.offsetParent||calm()||a.getAttribute("href")===was.k)return;
  const b=a.getBoundingClientRect(),dx=was.r.left+was.sx-box.scrollLeft-b.left,dy=was.r.top-b.top,o={duration:380,easing:EO,pseudoElement:pseudo};
  a.animate({transform:[`translate(${dx}px,${dy}px)`,"none"],width:[was.r.width+"px",b.width+"px"]},o);
  /* the label keeps its old colour until the highlight is under it */
  if(box.id!=="trees")a.animate({color:[box.id==="kinds"?"var(--muted)":"var(--ink)",getComputedStyle(a).color]},{duration:180,easing:"ease-in"})}
const esc=html,ini=initials;
const mark=s=>{const i=query?foldText(s).indexOf(query):-1;return i<0||foldText(s).length!==s.length?esc(s):esc(s.slice(0,i))+"<mark>"+esc(s.slice(i,i+query.length))+"</mark>"+esc(s.slice(i+query.length))};
const matches=(o,q)=>q&&[o.n,o.sp,o.s].some(v=>v&&foldText(v).includes(q));
function countHits(list,q){let c=0;for(const o of list){if(matches(o,q))c++;if(o.c)c+=countHits(o.c,q)}return c}
function subtreeHit(o,q){return matches(o,q)||(o.c||[]).some(x=>subtreeHit(x,q))}
/* portraits load after the tree is laid out */
function paint(){document.querySelectorAll(".med[data-t]:not(.has)").forEach(m=>{const u=PORTRAITS[m.dataset.t];if(!u)return;const im=new Image();im.alt="";im.onload=()=>{m.prepend(im);m.classList.add("has")};im.src=u})}

/* ---- family tree canvas ---- */
function li(o,d=0){
  const kids=o.c&&o.c.length;
  const open=!query||subtreeHit(o,query);
  const sub=kids?`<ul>${o.c.map(x=>li(x,d+1)).join("")}</ul>`:"",dv=` style="--d:${Math.min(d,14)}"`;
  if(o.gap)return `<li${dv}${open?"":' class="closed"'}><span class="gap">${esc(o.gap)}</span>${sub}</li>`;
  const t=T[cur],jt=o.j&&T[o.j];
  return `<li${dv}${open?"":' class="closed"'}><div class="card${o.k?" key":""}" role="button" tabindex="0" data-id="${o._id}"${matches(o,query)?" data-hit":""}>`+
   `<div class="med" aria-hidden="true"${wt(o.n)?` data-t="${esc(wt(o.n))}"`:""}>${em(t.e,t.c)}<b>${esc(ini(o.n))}</b></div>`+
   `<span class="nm">${esc(o.n)}</span>`+(o.s?`<span class="sub">${esc(o.s)}</span>`:"")+
   (o.sp?`<span class="sp">⚭ <b>${esc(o.sp)}</b></span>`:"")+(o.nt?`<span class="note">${esc(o.nt)}</span>`:"")+
   (jt?`<button type="button" class="jump" data-j="${o.j}" style="--c2:${jt.c}">→ ${jt.label}</button>`:"")+
   (kids?`<button class="tog" type="button" aria-label="Show or hide children" aria-expanded="${!!open}">${open?"−":"+"}</button>`:"")+
   `</div>${sub}</li>`;
}
let zoom=1,px=0,py=0;
const stage=()=>document.querySelector(".stage"),forest=()=>document.querySelector(".forest");
/* FigJam-style canvas: drag to pan, scroll to move, Ctrl/Cmd+scroll or pinch to zoom toward the cursor */
function apply(){const f=forest(),st=stage();if(f)f.style.transform=`translate(${px}px,${py}px) scale(${zoom})`;
  document.querySelectorAll(".zl").forEach(z=>z.textContent=Math.round(zoom*100)+"%");
  if(st){st.style.backgroundSize=`${24*zoom}px ${24*zoom}px`;st.style.backgroundPosition=`${px}px ${py}px`}}
function zoomAt(z,cx,cy){z=Math.max(.15,Math.min(2.5,z));px=cx-(cx-px)*(z/zoom);py=cy-(cy-py)*(z/zoom);zoom=z;apply()}
function setZoom(z){const st=stage();if(st)zoomAt(z,st.clientWidth/2,st.clientHeight/2)}
function fit(minZ=.15,topLeft=false){const st=stage(),f=forest();if(!st||!f)return;const w=f.offsetWidth,h=f.offsetHeight,pad=32;
  zoom=Math.max(minZ,Math.min(1,(st.clientWidth-pad*2)/w,(st.clientHeight-pad*2)/h));
  px=w*zoom<st.clientWidth&&!topLeft?(st.clientWidth-w*zoom)/2:pad;py=h*zoom<st.clientHeight&&!topLeft?(st.clientHeight-h*zoom)/2:pad;apply()}
/* opening view: readable zoom with the first root centred, or the whole tree when it fits */
function initView(){const st=stage(),f=forest();if(!st||!f)return;const w=st.clientWidth,h=st.clientHeight,small=innerWidth<860,z=small?.8:.72;
  if(f.offsetWidth*z<=w-64&&f.offsetHeight*z<=h-64)return fit(.5);
  const c=f.querySelector(".card,.gap");zoom=z;px=py=0;apply();const r=c.getBoundingClientRect(),sr=st.getBoundingClientRect();
  px=w/2-(r.left+r.width/2-sr.left);py=small?20:64;apply()}
/* animated camera, stopped by any direct input */
let viewAnim=0;
function stopView(){cancelAnimationFrame(viewAnim);viewAnim=0}
function flyTo(z,x,y,ms=460){stopView();if(calm()){zoom=z;px=x;py=y;apply();return}const a=[zoom,px,py],t0=performance.now();
  const f=t=>{const k=Math.min(1,Math.max(0,t-t0)/ms),e=1-(1-k)**4;zoom=a[0]+(z-a[0])*e;px=a[1]+(x-a[1])*e;py=a[2]+(y-a[2])*e;apply();if(k<1)viewAnim=requestAnimationFrame(f)};viewAnim=requestAnimationFrame(f)}
function tween(fn){const s=[zoom,px,py];fn();const e=[zoom,px,py];[zoom,px,py]=s;apply();flyTo(...e)}
function centerOn(card,pulse=true){const st=stage();if(!st)return;const r=card.getBoundingClientRect(),sr=st.getBoundingClientRect(),z=Math.max(zoom,.8);
  const cx=(r.left+r.width/2-sr.left-px)/zoom,cy=(r.top+r.height/2-sr.top-py)/zoom;flyTo(z,st.clientWidth/2-cx*z,st.clientHeight/2-cy*z);
  if(pulse){card.classList.remove("pulse");void card.offsetWidth;card.classList.add("pulse");setTimeout(()=>card.classList.remove("pulse"),2700)}}
function glide(v){if(calm())return;let t0=performance.now();const f=t=>{const dt=Math.min(32,t-t0);t0=t;px+=v.x*dt;py+=v.y*dt;const d=.994**dt;v.x*=d;v.y*=d;apply();if(Math.hypot(v.x,v.y)>.02)viewAnim=requestAnimationFrame(f)};stopView();viewAnim=requestAnimationFrame(f)}
/* layout change in the tree: cards slide to their new place, connectors fade back, the anchor card stays put under the cursor */
function flipTree(fn,anchor){const f=forest();stopView();clearTrace();const sync=()=>f.querySelectorAll(".tog").forEach(b=>b.setAttribute("aria-expanded",!b.closest("li").classList.contains("closed")));
  if(!f||calm()){fn();if(f)sync();return}
  const old=new Map();f.querySelectorAll(".card,.gap").forEach(c=>{if(c.offsetParent)old.set(c,c.getBoundingClientRect())});const a0=anchor&&anchor.getBoundingClientRect();
  fn();sync();
  if(anchor){const b=anchor.getBoundingClientRect();px+=a0.left-b.left;py+=a0.top-b.top;apply()}
  f.querySelectorAll(".card,.gap").forEach(c=>{if(!c.offsetParent)return;const r=c.getBoundingClientRect(),o=old.get(c);
    if(o){const dx=(o.left-r.left)/zoom,dy=(o.top-r.top)/zoom;if(Math.abs(dx)>.5||Math.abs(dy)>.5)c.animate([{transform:`translate(${dx}px,${dy}px)`},{transform:"none"}],{duration:400,easing:EO})}
    else c.animate([{opacity:0,transform:"translateY(-12px) scale(.94)"},{opacity:1,transform:"none"}],{duration:340,easing:EO,delay:90,fill:"backwards"})});
  f.classList.remove("reflow");void f.offsetWidth;f.classList.add("reflow");setTimeout(()=>f.classList.remove("reflow"),560)}
/* the person nearest the middle of the canvas */
function midCard(){const s=stage().getBoundingClientRect(),x=s.left+s.width/2,y=s.top+s.height/2;let best,d=Infinity;
  forest().querySelectorAll(".card").forEach(c=>{if(!c.offsetParent)return;const r=c.getBoundingClientRect(),q=Math.hypot(r.left+r.width/2-x,r.top+r.height/2-y);if(q<d){d=q;best=c}});return best}
/* golden thread: hovering a person draws their line from the root and dims everyone else */
let traceT=0;
function clearTrace(){clearTimeout(traceT);const f=forest();if(!f)return;f.classList.remove("tracing");f.querySelectorAll(".onpath").forEach(c=>c.classList.remove("onpath"));const s=f.querySelector(".thread");if(s)s.remove()}
function trace(card){clearTrace();const f=forest(),chain=[];let l=card.closest("li");while(l&&f.contains(l)){chain.unshift(l.querySelector(":scope>.card,:scope>.gap"));l=l.parentElement.closest("li")}
  if(chain.length<2)return;chain.forEach(c=>c.classList.add("onpath"));f.classList.add("tracing");
  const fr=f.getBoundingClientRect(),pt=el=>{const r=el.getBoundingClientRect();return{x:(r.left+r.width/2-fr.left)/zoom,top:(r.top-fr.top)/zoom,bot:(r.bottom-fr.top)/zoom}};
  let d="";for(let i=1;i<chain.length;i++){const a=pt(chain[i-1]),b=pt(chain[i]);d+=`M${a.x} ${a.bot}V${a.bot+26}H${b.x}V${b.top}`}
  f.insertAdjacentHTML("beforeend",`<svg class="thread" width="${f.offsetWidth}" height="${f.offsetHeight}" aria-hidden="true" style="--dur:${Math.min(.9,.25+chain.length*.07)}s"><path pathLength="1" d="${d}"/></svg>`)}
const ptrs=new Map();let drag=null,moved=false,capt=false,lastD=0,vel={x:0,y:0,cx:0,cy:0,t:0};
const pnl=document.getElementById("panel");
const mid=()=>{const [a,b]=[...ptrs.values()];return{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}};
pnl.addEventListener("pointerover",e=>{if(e.pointerType!=="mouse"||ptrs.size)return;const c=e.target.closest&&e.target.closest(".stage .card");clearTimeout(traceT);if(c)traceT=setTimeout(()=>trace(c),90)});
pnl.addEventListener("pointerout",e=>{if(e.pointerType==="mouse"&&!(e.relatedTarget&&e.relatedTarget.closest&&e.relatedTarget.closest(".stage .card")))clearTrace()});
pnl.addEventListener("focusin",e=>{if(e.target.matches(".card:focus-visible"))trace(e.target)});
pnl.addEventListener("focusout",e=>{if(e.target.matches(".card"))clearTrace()});
pnl.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.matches(".card")){e.preventDefault();openP(e.target.dataset.id,e.target)}});
pnl.addEventListener("pointerdown",e=>{const st=e.target.closest(".stage");if(!st||e.target.closest(".tog,.jump,.stool,#drawer")||e.button>1)return;
  stopView();clearTrace();ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=false;capt=false;vel={x:0,y:0,cx:e.clientX,cy:e.clientY,t:e.timeStamp};
  if(ptrs.size===1)drag={x:e.clientX,y:e.clientY,px,py};else if(ptrs.size===2){lastD=mid().d;drag=null}});
pnl.addEventListener("pointermove",e=>{if(!ptrs.has(e.pointerId))return;const st=stage(),r=st.getBoundingClientRect(),prev=ptrs.size>=2?mid():null;
  ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(ptrs.size>=2){const m=mid();px+=m.x-prev.x;py+=m.y-prev.y;zoomAt(zoom*(m.d/lastD),m.x-r.left,m.y-r.top);lastD=m.d;moved=true;return}
  if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!moved&&Math.hypot(dx,dy)<4)return;moved=true;
  if(!capt){try{st.setPointerCapture(e.pointerId)}catch(_){}capt=true;st.classList.add("panning");document.body.classList.add("panned")}
  const dt=Math.max(1,e.timeStamp-vel.t);vel={x:.6*(e.clientX-vel.cx)/dt+.4*vel.x,y:.6*(e.clientY-vel.cy)/dt+.4*vel.y,cx:e.clientX,cy:e.clientY,t:e.timeStamp};
  px=drag.px+dx;py=drag.py+dy;apply()});
const endPtr=e=>{ptrs.delete(e.pointerId);const st=stage();
  if(ptrs.size===1){const p=[...ptrs.values()][0];drag={x:p.x,y:p.y,px,py}}
  if(!ptrs.size){if(capt&&drag&&e.type==="pointerup"&&e.timeStamp-vel.t<60&&Math.hypot(vel.x,vel.y)>.15)glide({x:vel.x,y:vel.y});drag=null;if(st)st.classList.remove("panning")}};
pnl.addEventListener("pointerup",endPtr);pnl.addEventListener("pointercancel",endPtr);
pnl.addEventListener("click",e=>{if(moved){e.stopPropagation();e.preventDefault();moved=false}},true);
pnl.addEventListener("wheel",e=>{const st=e.target.closest(".stage");if(!st||e.target.closest("#drawer"))return;e.preventDefault();stopView();clearTrace();document.body.classList.add("panned");const r=st.getBoundingClientRect();
  if(e.ctrlKey||e.metaKey)zoomAt(zoom*Math.exp(-e.deltaY*.003),e.clientX-r.left,e.clientY-r.top);else{px-=e.deltaX;py-=e.deltaY;apply()}},{passive:false});
/* full screen: native Fullscreen API on the canvas, with a fixed-position fallback; the profile drawer moves inside so it stays visible */
function toggleFs(){const st=stage();if(!st)return;
  if(document.fullscreenElement){document.exitFullscreen();return}
  if(st.classList.contains("pfs")){st.classList.remove("pfs");fsChanged();return}
  const pseudo=()=>{st.classList.add("pfs");fsChanged()};
  if(st.requestFullscreen)st.requestFullscreen().catch(pseudo);else pseudo()}
function fsChanged(){const st=stage();if(!st)return;const on=document.fullscreenElement===st||st.classList.contains("pfs");
  (on?st:document.body).append(dr,scrim);closeP(1);
  document.querySelectorAll('[data-act="fs"]').forEach(b=>{b.classList.toggle("on",on);b.dataset.tip=on?"Exit full screen":"Full screen";b.setAttribute("aria-label",b.dataset.tip)});
  requestAnimationFrame(initView)}
document.addEventListener("fullscreenchange",fsChanged);
document.addEventListener("keydown",e=>{const st=stage();if(e.key==="Escape"&&st&&st.classList.contains("pfs")&&!dr.classList.contains("on")){st.classList.remove("pfs");fsChanged()}});
pnl.addEventListener("click",e=>{const b=e.target.closest(".about");if(b)b.setAttribute("aria-expanded",b.closest(".ph").classList.toggle("open"))});
pnl.addEventListener("click",e=>{const b=e.target.closest(".stool [data-act]");if(!b)return;const a=b.dataset.act;
  if(a==="z100")tween(()=>setZoom(1));else if(a==="zi")tween(()=>setZoom(zoom*1.2));else if(a==="zo")tween(()=>setZoom(zoom/1.2));else if(a==="fit")tween(()=>fit());
  else if(a==="expand")flipTree(()=>{document.querySelectorAll("#panel li.closed").forEach(l=>l.classList.remove("closed"));document.querySelectorAll("#panel .tog").forEach(b=>b.textContent="−")},midCard());
  else if(a==="collapse")flipTree(()=>{document.querySelectorAll("#panel .tree>li>ul>li, #panel .tree>li>ul>li>ul>li").forEach(l=>{if(l.querySelector("ul")){l.classList.add("closed");const b=l.querySelector(".tog");if(b)b.textContent="+"}});initView()});
  else toggleFs()});
function renderTree(fresh=true){
  const t=T[cur];
  document.getElementById("panel").style.setProperty("--c",t.c);
  document.getElementById("panel").innerHTML=`<div class="ph${fresh?" swap":""}"><span class="ph-em" aria-hidden="true">${em(t.e,t.c)}</span><div><h1>${t.title}</h1><button type="button" class="about" aria-expanded="false">About</button><p>${t.intro}</p></div></div>
   <div class="stage${fresh?" rise":""}"><div class="stool" role="toolbar" aria-label="Canvas controls"><div class="sg"><button type="button" class="" data-act="expand" data-tip="Expand all" aria-label="Expand all"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 9l5-5 5 5"/><path d="M7 15l5 5 5-5"/></svg></button><button type="button" class="" data-act="collapse" data-tip="Collapse all" aria-label="Collapse all"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5l5 5 5-5"/><path d="M7 19l5-5 5 5"/></svg></button></div><span class="sep"></span><div class="sg"><button type="button" class="" data-act="zo" data-tip="Zoom out" aria-label="Zoom out"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg></button><button type="button" class="zbtn" data-act="z100" data-tip="Reset to 100%" aria-label="Reset to 100%"><span class="zl">100%</span></button><button type="button" class="" data-act="zi" data-tip="Zoom in" aria-label="Zoom in"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M12 5v14"/></svg></button></div><span class="sep"></span><div class="sg"><button type="button" class="" data-act="fit" data-tip="Fit to screen" aria-label="Fit to screen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V5a1 1 0 0 1 1-1h4M15 4h4a1 1 0 0 1 1 1v4M20 15v4a1 1 0 0 1-1 1h-4M9 20H5a1 1 0 0 1-1-1v-4"/><rect x="9" y="9" width="6" height="6" rx="1"/></svg></button><button type="button" class="fsbtn" data-act="fs" data-tip="Full screen" aria-label="Full screen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg><svg class="alt" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"/></svg></button></div></div><div class="forest${fresh&&!calm()?" grow":""}">${t.roots.map(r=>`<ul class="tree">${li(r)}</ul>`).join("")}</div></div>
   <p class="legend"><span><i class="key-dot"></i>Gold ring: appears in The Hobbit or The Lord of the Rings</span><span>⚭ Married to</span><span class="hovertip">Point at someone to trace their line. Ctrl and scroll to zoom.</span></p>`;
  if(fresh){const f=forest();setTimeout(()=>f.classList.remove("grow"),1500)}
  if(query&&!pnl.querySelector(".card[data-hit]"))stage().insertAdjacentHTML("beforeend",`<div class="nohit" role="status">No one in this tree matches “${esc(query)}”</div>`);
  initView();
  renderTrees();
  paint();
  if(focusId){const c=pnl.querySelector(`.card[data-id="${focusId}"]`);if(c)requestAnimationFrame(()=>centerOn(c))}
}
/* the list of trees: family lines first, then the groups that are not families */
const treeBtn=k=>{const t=T[k],n=query?countHits(t.roots,query):0;return `<a href="/?tree=${k}" data-tree="${k}" style="--c:${t.c}"${k===cur?' aria-current="true"':""}>${em(t.e,t.c)}<span>${t.label}</span>${n?`<span class="n">${n}</span>`:""}</a>`};
function renderTrees(){const box=$("trees"),was=markOf(box);box.innerHTML=TREE_KEYS.map(treeBtn).join("")+`<h2>Not families</h2>`+["wizards","species","villain"].map(treeBtn).join("");
  const on=box.querySelector("[aria-current]");if(on&&box.scrollWidth>box.clientWidth)box.scrollLeft=on.offsetLeft-(box.clientWidth-on.offsetWidth)/2;slideMark(was,box,"::before")}
pnl.addEventListener("click",e=>{
  const tg=e.target.closest(".tog");if(tg){const l=tg.closest("li"),closing=!l.classList.contains("closed"),go=()=>flipTree(()=>{l.classList.toggle("closed");tg.textContent=l.classList.contains("closed")?"+":"−"},tg.closest(".card"));
    const u=l.querySelector(":scope>ul");if(closing&&u&&!calm()){const m=u.animate([{opacity:1,transform:"none"},{opacity:0,transform:"translateY(-10px)"}],{duration:130,easing:"ease-in"});m.onfinish=go}else go();return}
  const j=e.target.closest(".jump");if(j){const c=j.closest(".card"),to=c&&jumpTarget(PEOPLE[c.dataset.id].o);go(`/?tree=${j.dataset.j}${to?"&focus="+to.id:""}`)}
});
$("q").addEventListener("input",e=>{query=foldText(e.target.value.trim());$("qx").hidden=!query;
  /* nobody here by that name: move to the tree that has them */
  if(query&&!countHits(T[cur].roots,query)){const f=ORDER.find(k=>countHits(T[k].roots,query));if(f){cur=f;history.replaceState(null,"","/?tree="+f);routeKey=location.search}}
  render()});
$("qx").addEventListener("click",()=>{$("q").value="";query="";$("qx").hidden=true;render();$("q").focus()});


/* ---- characters ---- */
const NOMOVIE=new Set(["Celebrimbor","Lotho 'Pimple'","Otho Sackville-Baggins"]);
const isSeries=x=>x.tab==="rop",isMovie=x=>!isSeries(x)&&x.o.k&&!NOMOVIE.has(x.o.n);
function pool(kd,sc=src){const seen=new Set();return Object.values(PEOPLE).filter(x=>{
  if(kd!=="all"&&x.kind!==kd)return false;
  if(sc==="movie"&&!isMovie(x))return false;if(sc==="series"&&!isSeries(x))return false;
    if(!realPerson(x.o.n))return false;const id=KIN_OF[x.id];if(seen.has(id))return false;seen.add(id);return true})}
const pic=o=>{const t=wt(o.n);return t&&typeof PORTRAITS!=="undefined"?PORTRAITS[t]:null};
function gcard(x){const o=x.o,u=pic(o);
  return `<button type="button" class="gc" data-id="${x.id}" style="--c:${T[x.tab].c}"><div class="gimg">`+
   (u?`<img loading="lazy" alt="" src="${u}">`:`<div class="gfb"><b>${esc(ini(o.n))}</b></div>`)+(o.x?'<span class="gbadge">Series</span>':"")+
   `</div><div><div class="gnm-row"><span class="gnm">${esc(shortName(o.n))}</span></div>${o.s?`<div class="gsub">${esc(o.s)}</div>`:""}</div></button>`}
const KMETA={all:{label:"All",c:"var(--gold)",title:"Characters",intro:"Everyone in the family trees, with the wizards, creatures and servants of the Shadow around them."},
 other:{label:"Others",c:"var(--muted)",title:"Others",intro:"Maiar and other beings from The Rings of Power who belong to no single people."}};
const peopleUrl=o=>{const v={kind,src,sort,...o},q=new URLSearchParams({view:"people"});if(v.kind!=="all")q.set("kind",v.kind);if(v.src!=="all")q.set("in",v.src);if(v.sort!=="known")q.set("sort",v.sort);return"/?"+q};
/* cards are kept and reused, so filtering does not reload every portrait */
const gcEls=new Map();
function gridEl(x){let el=gcEls.get(x.id);
  if(!el){const t=document.createElement("template");t.innerHTML=gcard(x);el=t.content.firstElementChild;gcEls.set(x.id,el);
    const g=el.querySelector(".gimg"),im=g.querySelector("img");
    if(!im)g.classList.add("ok");
    else{im.addEventListener("load",()=>g.classList.add("ok"),{once:true});im.addEventListener("error",()=>{im.outerHTML=`<div class="gfb"><b>${esc(ini(x.o.n))}</b></div>`;g.classList.add("ok")},{once:true})}}
  return el}
const KINDS=["all",...ORDER.filter(k=>k!=="rop"),"other"],SRCS=[["all","Everything"],["movie","Films"],["series","The Rings of Power"]],SORTS=[["known","Best known first"],["az","A to Z"],["tree","By family line"]];
/* the names most visitors look for, in the order they tend to look */
const FAMOUS=["Aragorn II Elessar","Frodo Baggins","Gandalf","Samwise Gamgee","Legolas Greenleaf","Gimli Elf-friend","Galadriel","Arwen Undómiel","Bilbo Baggins","Elrond","Éowyn","Boromir","Meriadoc 'Merry' Brandybuck","Peregrin 'Pippin' Took","Sauron","Saruman","Faramir","Théoden","Éomer","Thorin II Oakenshield","Lúthien Tinúviel","Beren Erchamion","Fëanor","Witch-king of Angmar","Isildur","Thranduil","Kíli","Fíli","Balin","Celeborn","Tom Bombadil","Eärendil the Mariner","Celebrimbor","Elendil the Tall","Denethor II","Durin IV","Halbrand","Nori Brandyfoot","Arondir","Adar"];
const FAME=new Map(FAMOUS.map((n,i)=>[n,i]));
const order=l=>sort==="tree"?l:sort==="az"?[...l].sort((a,b)=>shortName(a.o.n).localeCompare(shortName(b.o.n))):[...l].sort((a,b)=>rankOf(a)-rankOf(b));
const rankOf=x=>FAME.has(x.o.n)?FAME.get(x.o.n):x.o.k?100:pic(x.o)?200:300;
function renderGrid(){
  const t=KMETA[kind]||T[kind],ppl=order(pool(kind));pnl.style.setProperty("--c",t.c);
  if(!pnl.querySelector("#grid")){pnl.innerHTML=`<div class="phead"><h1></h1><p></p></div>
    <div class="filters"><div class="kinds" id="kinds" role="group" aria-label="People"></div></div>
    <div class="gbar"><div class="gmeta" role="status"></div><div class="fsel"><label>Appears in<select id="srcs"></select></label><label>Order<select id="sort"></select></label></div></div><div class="grid" id="grid"></div><div id="gempty"></div>`;
    $("srcs").innerHTML=SRCS.map(([v,l])=>`<option value="${v}">${l}</option>`).join("");$("sort").innerHTML=SORTS.map(([v,l])=>`<option value="${v}">${l}</option>`).join("");
    $("srcs").onchange=e=>go(peopleUrl({src:e.target.value}),true);$("sort").onchange=e=>go(peopleUrl({sort:e.target.value}),true)}
  $("srcs").value=src;$("sort").value=sort;
  pnl.querySelector(".phead h1").textContent=t.title;
  pnl.querySelector(".phead p").innerHTML=esc(t.intro)+(T[kind]?` <a href="/?tree=${kind}">${NOT_KIN.has(kind)?"See them as a chart":"See their family tree"}</a>`:"");
  const mark0=markOf($("kinds"));$("kinds").innerHTML=KINDS.map(k=>{const m=KMETA[k]||T[k],n=pool(k).length;return `<a href="${peopleUrl({kind:k})}" data-replace style="--c:${m.c}"${k===kind?' aria-current="true"':""}${n?"":' class="none"'}>${m.label}<span class="n">${n}</span></a>`}).join("");
  const on=$("kinds").querySelector("[aria-current]");if($("kinds").scrollWidth>$("kinds").clientWidth)$("kinds").scrollLeft=on.offsetLeft-60;slideMark(mark0,$("kinds"),"::before");
  pnl.querySelector(".gmeta").textContent=ppl.length===1?"1 character":`${ppl.length} characters`;
  $("gempty").innerHTML=ppl.length?"":`<p class="empty"><b>No ${kind==="other"?"others":esc(t.label)} appear in ${src==="movie"?"the films":"The Rings of Power"}</b>Choose another people, or show everything.</p><a class="btn quiet" href="${peopleUrl({src:"all"})}" data-replace>Show everything</a>`;
  /* cards still in the list slide to their new place, new ones fade in; only those on screen move */
  const grid=$("grid"),seen=r=>r.bottom>0&&r.top<innerHeight,old=new Map();
  if(!calm())for(const c of grid.children){const r=c.getBoundingClientRect();if(seen(r))old.set(c,r);else if(r.top>innerHeight)break}
  grid.replaceChildren(...ppl.map(gridEl));
  if(old.size){const now=[];for(const c of grid.children){const r=c.getBoundingClientRect();if(seen(r))now.push([c,r]);else if(r.top>innerHeight)break}
    now.forEach(([c,r],i)=>{const o=old.get(c);
      if(!o)c.animate([{opacity:0,transform:"scale(.94)"},{opacity:1,transform:"none"}],{duration:320,delay:Math.min(i,12)*18,easing:EO,fill:"backwards"});
      else if(o.left!==r.left||o.top!==r.top)c.animate([{transform:`translate(${o.left-r.left}px,${o.top-r.top}px)`},{transform:"none"}],{duration:420,easing:EO})})}}
/* ---- how are they related? ---- */
let relA=null,relB=null,relLine=0;
const TRY=[["Frodo Baggins","Bilbo Baggins"],["Aragorn II Elessar","Arwen"],["Meriadoc Brandybuck","Peregrin Took"],["Galadriel","Elrond"],["Gimli","Thorin II"],["Samwise Gamgee","Peregrin Took"],["Boromir","Éomer"]].map(p=>p.map(k=>KIN.get(k)));
const setPair=(a,b)=>go(relateUrl(a,b),true);
const picker=(p,w,l)=>`<button type="button" class="pick" data-pick="${w}">${p?`${face(p)}<span><small>${l}</small><b>${esc(p.short)}</b><i>Change</i></span>`:`<span class="portrait empty"></span><span><small>${l}</small><b>Choose someone</b></span>`}</button>`;
/* one step in a drawn line; "gap" marks unnamed generations between two people */
const stepLi=(k,prev,word)=>{const p=KIN.get(k),q=prev&&KIN.get(prev),gap=q&&(q.from.includes(k)||q.to.includes(k)),t=p.url||treeUrl(p),end=p===relA||p===relB,inn=`${face(p)}<span><b>${esc(p.short)}</b>${word?`<small>${word}</small>`:p.s?`<small>${esc(p.s)}</small>`:""}</span>`;
  return `<li class="${gap?"gapped":""}${end?" end":""}">${gap?`<em>many generations</em>`:""}${t?`<a href="${t}">${inn}</a>`:`<span class="nolink">${inn}</span>`}</li>`};
const lineUl=l=>`<ol class="line">${l.map((k,i)=>stepLi(k,l[i-1])).join("")}</ol>`;
function drawLine(l){const down=l.path.slice(0,l.turn).reverse(),up=l.path.slice(l.turn+1),top=[l.top,l.topPair].filter(Boolean);
  return `<div class="meet"><div class="meet-top"><h3>${down.length&&up.length?"They share":"The line starts with"}</h3><div>${top.map(k=>{const p=KIN.get(k),t=p.url||treeUrl(p),i=`${face(p)}<b>${esc(p.short)}</b>`;return t?`<a href="${t}">${i}</a>`:`<span>${i}</span>`}).join("")}</div></div>
   <div class="meet-lines${down.length&&up.length?" two":""}">${down.length?`<ol class="line">${down.map((k,i)=>stepLi(k,i?down[i-1]:l.top)).join("")}</ol>`:""}${up.length?`<ol class="line">${up.map((k,i)=>stepLi(k,i?up[i-1]:l.top)).join("")}</ol>`:""}</div></div>`}
function chainHtml(path){return `<ol class="line solo">${path.map((k,i)=>{const p=KIN.get(k),q=i&&KIN.get(path[i-1]);return stepLi(k,i?path[i-1]:null,q?`${poss(q.short)} ${sexed(linkName(q,p),p)}`:"")}).join("")}</ol>`}
function renderRelated(){const box=$("related");let res="";
  if(relA&&relB){const r=relate(relA,relB),l=r.lines[relLine]||r.lines[0],others=r.lines.map((x,i)=>[x,i]).filter(([x])=>x!==l);
    const via=x=>esc([x.top,x.topPair].filter(Boolean).map(k=>KIN.get(k).short).join(" and "));
    const say=x=>/cousin|relative|sibling/.test(x.name)?x.name.replace(/cousin|relative|sibling/,m=>m+"s"):`${esc(poss(relA.short))} ${sexed(x.name,relB)}`;
    res=`<div class="answer"><h2>${esc(relateSentence(relA,relB,r))}</h2>`+
      (r.kind==="same"?`<p>Choose someone else for one of them.</p>`:r.kind==="none"?`<p>No parent, child or marriage links them in the trees on this site. People of the same kindred are the likeliest to connect.</p>`:"")+
      (r.married&&l?`<p>They also share ancestors: they are ${say(l)} through ${via(l)}.</p>`:r.kind==="marriage"?`<p>They share no ancestor here. This is the shortest way from one to the other.</p>`:"")+
      (l?drawLine(l):r.path?chainHtml(r.path):"")+
      (others.length?`<div class="also"><h3>${others.length>1?"Other lines between them":"Another line between them"}</h3>${others.map(([x,i])=>`<button type="button" data-line="${i}">As ${say(x)}, through ${via(x)}</button>`).join("")}</div>`:"")+`</div>`}
  box.innerHTML=`<div class="phead"><h1>How are they related?</h1><p>Choose two people to see the line of parents, children and marriages between them.</p></div>
   <div class="pair">${picker(relA,"a","First person")}<button type="button" class="flipbtn" aria-label="Swap the two people"${relA&&relB?"":" disabled"}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h15l-4-4M20 15H5l4 4"/></svg></button>${picker(relB,"b","Second person")}</div>
   <div role="status">${res}</div>
   <div class="try"><h2>${res?"Try another pair":"Or start with one of these"}</h2><ul>${TRY.filter(([a,b])=>!(a===relA&&b===relB)).map(([a,b])=>`<li><a href="${relateUrl(a,b)}" data-replace><span class="two">${face(a)}${face(b)}</span>${esc(a.short)} and ${esc(b.short)}</a></li>`).join("")}</ul></div>`;
  box.querySelectorAll(".line").forEach(l=>[...l.children].forEach((n,i)=>n.style.setProperty("--i",Math.min(i,12))))}
$("related").addEventListener("click",e=>{
  const p=e.target.closest("[data-pick]");if(p)return openSearch("",{title:"Choose a character",pick:k=>{const n=kinBySlug(k);p.dataset.pick==="a"?setPair(n,relB):setPair(relA,n)}});
  if(e.target.closest(".flipbtn")){const at=()=>[...$("related").querySelectorAll(".pick")],o=at().map(b=>b.getBoundingClientRect());setPair(relB,relA);if(calm())return;
    at().forEach((b,i)=>{const r=b.getBoundingClientRect(),f=o[1-i];b.animate([{transform:`translate(${f.left-r.left}px,${f.top-r.top}px)`},{transform:"none"}],{duration:460,easing:EO})});
    $("related").querySelector(".flipbtn svg").animate([{transform:"rotate(-180deg)"},{transform:"none"}],{duration:460,easing:EO});$("related").querySelector(".flipbtn").focus({preventScroll:true});return}
  const l=e.target.closest("[data-line]");if(l){relLine=+l.dataset.line;renderRelated()}});

/* ---- addresses: / · /?view=people · /?tree=men&focus=men-12 · /?view=related&a=…&b=… ; #men-12 opens that profile ---- */
let routeKey=null,atHome=false; /* atHome: at /, whichever home page this visitor gets */
function readRoute(){const q=new URLSearchParams(location.search),h=location.hash.slice(1);focusId=null;relLine=0;atHome=false;
  if(q.has("tree")||(!location.search&&PEOPLE[h]&&!(history.state&&history.state.home))){view="tree";const k=q.get("tree")||PEOPLE[h].tab;cur=T[k]?k:"elves";const f=q.get("focus")||h;focusId=PEOPLE[f]&&PEOPLE[f].tab===cur?f:null}
  else if(q.get("view")==="people"){view="people";const has=(l,v,d)=>l.includes(v)?v:d;kind=has(KINDS,q.get("kind"),"all");src=has(["all","movie","series"],q.get("in"),"all");sort=has(["known","az","tree"],q.get("sort"),"known")}
  else if(q.get("view")==="related"){view="related";relA=q.get("a")?kinBySlug(q.get("a")):null;relB=q.get("b")?kinBySlug(q.get("b")):null}
  else{atHome=true;view="home";if(window.homeArm()==="b"){view="people";kind="all";src="all";sort="known"}}}
const TITLES={home:document.title,people:"Characters of Middle-earth | Lineages of Middle-earth",related:"How are they related? | Lineages of Middle-earth"};
let lastScene="",shown="";
function render(){
  if(dr.parentNode!==document.body)document.body.append(dr,scrim);document.body.dataset.view=view;document.documentElement.classList.remove("deep");stopView();
  $("home").hidden=view!=="home";$("related").hidden=view!=="related";$("browse").hidden=view!=="people"&&view!=="tree";
  const nav=document.querySelector(".site nav"),nav0=markOf(nav);document.querySelectorAll("[data-nav]").forEach(a=>a.dataset.nav===view?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current"));
  slideMark(nav0,nav,"::before");if(atHome)window.homeTest("seen");
  document.title=view==="tree"?`${T[cur].title} | Lineages of Middle-earth`:TITLES[atHome?"home":view];
  const scene=view+"|"+cur,fresh=scene!==lastScene;lastScene=scene;
  if(view==="tree"){const v0=[zoom,px,py];renderTree(fresh);const hit=query&&pnl.querySelector(".card[data-hit]");if(hit){if(!fresh){[zoom,px,py]=v0;apply()}centerOn(hit)}}
  else if(view==="people"){if(!pnl.querySelector("#grid"))pnl.innerHTML="";renderGrid()}
  else if(view==="related")renderRelated();
  if(shown&&shown!==view&&view!=="tree"&&!calm())$({home:"home",people:"browse",related:"related"}[view]).animate([{opacity:0,transform:"translateY(8px)"},{opacity:1,transform:"none"}],{duration:300,easing:EO});shown=view}
/* follow a link inside the app; "swap" replaces the current entry, for filters */
function go(url,swap=false){const was=view;closeP(1);history[swap?"replaceState":"pushState"](null,"",url);readRoute();if(view==="tree"&&!swap){query="";$("q").value="";$("qx").hidden=true}routeKey=location.search;render();if(!swap||was!==view)scrollTo(0,0);
  gtag("event","page_view",{page_location:location.href,page_title:document.title})}
document.addEventListener("click",e=>{const a=e.target.closest("a[href]");if(!a||e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||a.target||a.origin!==location.origin||a.pathname!=="/"||a.hash)return;e.preventDefault();go(a.pathname+a.search,"replace"in a.dataset)});
addEventListener("popstate",()=>{const h=location.hash.slice(1);if(location.search!==routeKey){closeP(1);readRoute();routeKey=location.search;render()}
  if(PEOPLE[h])openP(h);else closeP(1)});

/* ---- profile ---- */
const dr=document.getElementById("drawer"),scrim=document.getElementById("scrim");
const row=(h,b)=>`<div class="drow"><h3>${h}</h3>${b}</div>`;
const kchip=(k,tab)=>{const p=KIN.get(k),i=p.ids.find(i=>PEOPLE[i].tab===tab)||homeId(p);
  return i?`<button type="button" class="chip" data-open="${i}" style="--c:${p.c}">${face(p)}<span class="t"><span class="nm">${esc(p.short)}</span>${p.s?`<small>${esc(p.s)}</small>`:""}</span></button>`:`<div class="chip out" style="--c:${p.c}">${face(p)}<span class="t"><span class="nm">${esc(p.short)}</span><small>Not in the trees</small></span></div>`};
const jumpTarget=o=>{if(!o.j)return null;const w=(o.sp||o.n).split(/[\s,]+/)[0];return Object.values(PEOPLE).find(x=>x.tab===o.j&&x.o.n.split(/[\s,]+/)[0]===w)||null};
const det=o=>{const t=wt(o.n);return t&&typeof DETAILS!=="undefined"?DETAILS[t]:null};
const TL={movie:"Movie",series:"Series",art:"Art & books",game:"Game"};
const gallery=o=>{const t=wt(o.n),l=t&&typeof GALLERY!=="undefined"?GALLERY[t]:null;return l?l.map(i=>({...i,t:o.x&&i.t==="art"?"series":i.t})):[]};
const capHtml=i=>`<span class="dtype t-${i.t}">${TL[i.t]||""}</span><span class="dcaps">${esc((i.c||"").replace(/\s+(in|and|from|as|by)(\s+(in|and|from|as|by))*\s*$/i,""))}</span>`;
function galHtml(gl){if(!gl.length)return"";
  return `<div class="dcap" id="dcap">${capHtml(gl[0])}</div>`+(gl.length<2?"":
   `<div class="gstrip">${gl.map((i,n)=>`<button type="button" class="gth" data-gi="${n}" data-gt="${i.t}" aria-current="${n===0}" aria-label="Image ${n+1}"><img loading="lazy" alt="" src="${i.f}"></button>`).join("")}</div>`)}
const WORKS={sil:["Books","The Silmarillion","First Age"],ut:["Books","Unfinished Tales","Ages of Middle-earth"],hom:["Books","The History of Middle-earth","Ages of Middle-earth"],hob:["Books","The Hobbit","TA 2941–2942"],lotr:["Books","The Lord of the Rings","TA 3018–3021"],
 hobf:["Films","The Hobbit trilogy","2012–2014 · TA 2941"],lotrf:["Films","The Lord of the Rings trilogy","2001–2003 · TA 3018"],rop:["Series","The Rings of Power","2022– · Second Age"]};
const AGEN={YT:"Years of the Trees",FA:"First Age",SA:"Second Age",TA:"Third Age",FO:"Fourth Age"};
function appearHtml(x){const o=x.o,t=wt(o.n),a=t&&typeof APPEAR!=="undefined"?APPEAR[t]:null;let w=a?a.w.slice():[];
  if(!a){if(isSeries(x))w=["rop"];else if(isMovie(x))w=["lotrf"]}
  const ag=a?a.a:[];if(!w.length&&!ag.length)return"";
  const ord=["sil","ut","hom","hob","lotr","hobf","lotrf","rop"],grp={};for(const k of ord)if(w.includes(k)){const[g,n,y]=WORKS[k];(grp[g]=grp[g]||[]).push(`<li><span>${n}</span><small>${y}</small></li>`)}
  return row("Appears in",`<div class="dapp">`+
   (ag.length?`<div class="dwhen">${ag.map(k=>AGEN[k]).join(" → ")}<small>Ages of Middle-earth they were part of</small></div>`:"")+
   Object.entries(grp).map(([g,l])=>`<div><h4>${g}</h4><ul>${l.join("")}</ul></div>`).join("")+`</div>`)}
let curP=null,drOrigin=null;
const navList=()=>[...pnl.querySelectorAll("[data-id]")].filter(el=>el.offsetParent&&!el.classList.contains("leaving"));
/* a portrait that flies between its card and the drawer hero */
function ghost(u,a,b,ra,rb){const g=new Image();g.src=u;g.className="ghost";g.alt="";dr.parentNode.append(g);
  const k=(r,rad)=>({left:r.left+"px",top:r.top+"px",width:r.width+"px",height:r.height+"px",borderRadius:rad});
  g.animate([k(a,ra),k(b,rb)],{duration:440,easing:EO,fill:"forwards"});
  g.animate([{opacity:1},{opacity:1,offset:.72},{opacity:0}],{duration:520,fill:"forwards"}).onfinish=()=>g.remove()}
function swapHero(u){const h=dr.querySelector("#dhero");if(!h)return;const tk=dr._tk=(dr._tk||0)+1,im=new Image();im.src=u;
  (im.decode?im.decode():Promise.resolve()).catch(()=>{}).then(()=>{if(tk!==dr._tk||!h.isConnected)return;if(calm()){h.src=u;return}
    const o=h.cloneNode();o.removeAttribute("id");o.classList.add("hfade");h.after(o);h.src=u;o.animate([{opacity:1},{opacity:0}],{duration:280,easing:"ease-out"}).onfinish=()=>o.remove()})}
function step(dir){const l=navList();if(l.length<2)return;const i=l.findIndex(el=>el.dataset.id===curP),n=l[(i+dir+l.length)%l.length];openP(n.dataset.id,n,dir);
  if(view==="tree"){const s=stage().getBoundingClientRect(),r=n.getBoundingClientRect();if(r.left<s.left||r.right>s.right||r.top<s.top||r.bottom>s.bottom)centerOn(n,false)}
  else{const r=n.getBoundingClientRect();if(r.top<70||r.bottom>innerHeight)n.scrollIntoView({block:"center",behavior:calm()?"auto":"smooth"})}}
const KEY_FACT=/^(Race|Culture|Born|Died|Played by|Actor|Realm|Reign)$/i;
function openP(id,from,dir=0){const x=PEOPLE[id];if(!x)return;window.homeTest("chose_character");const was=dr.classList.contains("on");curP=id;if(!was)drOrigin=from||document.activeElement;const o=x.o,t=T[x.tab],par=x.parent&&PEOPLE[x.parent],gl=gallery(o),u=gl.length?gl[0].f:pic(o),d=det(o);dr._gl=gl;gtag("event","view_profile",{person:o.n,lineage:x.tab});
  const allFacts=d?d.f.filter(([k])=>!/^(Spouse|Children|Parentage|Siblings)$/i.test(k)):[];
  const topFacts=allFacts.filter(([k])=>KEY_FACT.test(k)).slice(0,4);
  const topKeys=new Set(topFacts.map(([k])=>k));
  const extraFacts=allFacts.filter(([k])=>!topKeys.has(k));
  const appHtml=appearHtml(x);
  /* family comes from the merged graph, so mothers and children recorded in another tree are here too */
  const me=KIN.get(KIN_OF[id]),fam=(l,keys)=>keys.length?`<div class="dfam-grp"><span class="dfam-lbl">${l}</span><div class="chips">${keys.map(k=>kchip(k,x.tab)).join("")}</div></div>`:"",count=(n,a,b)=>n===1?a:`${b} (${n})`;
  const famParts=!me||NOT_KIN.has(x.tab)&&!me.parents.length&&!me.kids.length&&!me.spouses.length?"":fam(count(me.parents.length,"Parent","Parents"),me.parents)+fam("Descended from",me.from)+fam("Married to",me.spouses)+fam(count(me.kids.length,"Child","Children"),me.kids)+fam("Ancestor of",me.to)+fam(count(siblingsOf(me).length,"Sibling","Siblings"),siblingsOf(me));
  const factsHtml=l=>`<dl class="facts">${l.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`;
  const moreParts=[
    extraFacts.length?row("More facts",factsHtml(extraFacts)):"",
    appHtml,
    o.nt?`<p class="dnote">${esc(o.nt)}</p>`:""
  ].filter(Boolean).join("");
  const pageUrl=me&&me.url,treeId=view==="tree"?id:me?homeId(me):id;if(pageUrl)rememberPerson(pageUrl);
  const actions=`<div class="btns">${view==="tree"?"":`<a class="btn" href="/?tree=${PEOPLE[treeId].tab}&focus=${treeId}">Show in family tree</a>`}${pageUrl?`<a class="btn${view==="tree"?"":" quiet"}" href="${pageUrl}">Full page</a>`:""}${me&&famParts?`<a class="btn quiet" href="${relateUrl(me)}">Related to…</a>`:""}</div>`;
  dr.innerHTML=`<div class="dtop"><div class="dnav"><button type="button" data-step="-1" aria-label="Previous person"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><button type="button" data-step="1" aria-label="Next person"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button><span class="dpos"></span></div><button class="dclose" type="button" aria-label="Close">×</button></div><div class="dimg" style="--c:${t.c}">`+
   (u?`<img id="dhero" alt="${esc(o.n)}" src="${u}">`:`<div class="gfb"><b>${esc(ini(o.n))}</b></div>`)+
   `</div>${galHtml(gl)}<div class="dbody" style="--c:${t.c}"><div class="dhead"><div class="dtags"><span class="dtag">${t.label}</span>${o.x?'<span class="dtag">Series original</span>':""}</div>`+
   `<h2>${esc(o.n)}</h2>${o.s?`<p class="dsub">${esc(o.s)}</p>`:""}</div>`+actions+
   (d&&d.s?`<p class="dabout">${esc(d.s)}</p>`:"")+
   (famParts?row("Family",`<div class="dfam">${famParts}</div>`):"")+
   (topFacts.length?row("Key facts",factsHtml(topFacts)):"")+
   (moreParts?`<details class="dmore"><summary>More lore &amp; appearances</summary><div class="dmore-body">${moreParts}</div></details>`:"")+
   (d?`<div class="dfoot">${d?`<p class="dsrc">Source: <a href="${d.u}" target="_blank" rel="noopener">Lord of the Rings Wiki</a> (CC BY-SA)</p>`:""}</div>`:"")+`</div>`;
  dr.scrollTop=0;dr.classList.add("on");scrim.classList.add("on");
  const nl=navList(),ni=nl.findIndex(el=>el.dataset.id===id);dr.querySelector(".dpos").textContent=ni<0?"":`${ni+1} / ${nl.length}`;
  dr.querySelectorAll(".dbody>*").forEach((n,i)=>n.style.setProperty("--i",Math.min(i,8)));
  if(!calm()){const hero=dr.querySelector(".dimg img,.dimg .gfb");
    if(was)hero.animate([{opacity:0,transform:`translateX(${dir*28}px) scale(1.03)`},{opacity:1,transform:"none"}],{duration:380,easing:EO});
    else{const im=from&&from.querySelector(".gimg img,.med img");
      if(im&&im.complete&&im.naturalWidth){const di=dr.querySelector(".dimg");ghost(im.currentSrc||im.src,im.getBoundingClientRect(),{left:dr.offsetLeft,top:dr.offsetTop,width:dr.clientWidth,height:di.offsetHeight},"8px","0px");
        hero.animate([{opacity:0},{opacity:1}],{duration:170,delay:280,fill:"backwards"})}}}
  /* the browser back button closes the profile, and the URL can be shared */
  if(history.state&&history.state.p)history.replaceState({...history.state,p:id},"",location.pathname+location.search+"#"+id);else history.pushState({p:id,home:atHome},"",location.pathname+location.search+"#"+id);
  dr.querySelector(".dclose").focus({preventScroll:true})}
function closeP(plain){if(!dr.classList.contains("on"))return;
  if(!plain){const c=curP&&pnl.querySelector(`[data-id="${curP}"]`),hero=dr.querySelector("#dhero");
    if(c&&c.offsetParent){const im=c.querySelector(".gimg img,.med img"),r=im&&im.getBoundingClientRect();
      if(hero&&r&&!calm()&&dr.scrollTop<160&&r.bottom>0&&r.top<innerHeight)ghost(hero.src,hero.getBoundingClientRect(),r,"0px","8px");
      c.focus({preventScroll:true})}
    else if(drOrigin&&drOrigin.isConnected)drOrigin.focus({preventScroll:true})}
  dr.classList.remove("on");scrim.classList.remove("on");
  if(history.state&&history.state.p){if(plain||history.state.root)history.replaceState(null,"",location.pathname+location.search);else history.back()}}
dr.addEventListener("scroll",()=>{const h=dr.querySelector("#dhero");if(h&&!calm())h.style.translate=`0 ${Math.min(dr.scrollTop,420)*.22}px`},{passive:true});
/* phones: drag the sheet down by its image to dismiss, or swipe the image sideways for the next person */
let sheet=null;
const heroEl=()=>dr.querySelector(".dimg img,.dimg .gfb");
dr.addEventListener("pointerdown",e=>{if(innerWidth>=700||dr.scrollTop>0||e.target.closest("button")||!e.target.closest(".dimg"))return;sheet={x:e.clientX,y:e.clientY,t:e.timeStamp,d:0,s:0,way:""};try{dr.setPointerCapture(e.pointerId)}catch(_){}});
dr.addEventListener("pointermove",e=>{if(!sheet)return;const dx=e.clientX-sheet.x,dy=e.clientY-sheet.y;
  if(!sheet.way){if(Math.hypot(dx,dy)<8)return;sheet.way=Math.abs(dx)>Math.abs(dy)?"x":"y";if(sheet.way==="y")dr.style.transition="none"}
  if(sheet.way==="x"){sheet.s=dx;heroEl().style.transform=`translateX(${dx*.6}px)`;return}
  sheet.d=Math.max(0,dy);dr.style.transform=`translateY(${sheet.d}px)`;scrim.style.opacity=Math.max(.2,1-sheet.d/500)});
const endSheet=e=>{if(!sheet)return;const s=sheet,ms=Math.max(1,e.timeStamp-s.t);sheet=null;
  if(s.way==="x"){const h=heroEl(),from=h.style.transform;h.style.transform="";if(e.type==="pointerup"&&(Math.abs(s.s)>70||Math.abs(s.s)/ms>.5))step(s.s<0?1:-1);else if(!calm())h.animate([{transform:from},{transform:"none"}],{duration:240,easing:EO});return}
  dr.style.transition="";dr.style.transform="";scrim.style.opacity="";if(e.type==="pointerup"&&(s.d>110||s.d/ms>.6))closeP()};
dr.addEventListener("pointerup",endSheet);dr.addEventListener("pointercancel",endSheet);
document.getElementById("panel").addEventListener("click",e=>{if(e.target.closest(".tog,.jump"))return;const c=e.target.closest("[data-id]");if(c)openP(c.dataset.id,c)});
dr.addEventListener("click",e=>{
  if(e.target.closest(".dclose"))return closeP();
  const sb=e.target.closest("[data-step]");if(sb)return step(+sb.dataset.step);
  const th=e.target.closest(".gth");if(th){const i=dr._gl[+th.dataset.gi];swapHero(i.f);const cp=dr.querySelector("#dcap");cp.innerHTML=capHtml(i);if(!calm())cp.animate([{opacity:0},{opacity:1}],{duration:240});dr.querySelectorAll(".gth").forEach(b=>b.setAttribute("aria-current",b===th));return}
  const gf=e.target.closest("[data-gf]");if(gf){dr.querySelectorAll("[data-gf]").forEach(b=>b.setAttribute("aria-pressed",b===gf));dr.querySelectorAll(".gth").forEach(b=>b.classList.toggle("off",gf.dataset.gf!=="all"&&b.dataset.gt!==gf.dataset.gf));return}
  const c=e.target.closest("[data-open]");if(c)return openP(c.dataset.open);});
scrim.addEventListener("click",()=>closeP());
document.addEventListener("keydown",e=>{const on=dr.classList.contains("on"),inp=/INPUT|TEXTAREA/.test(document.activeElement.tagName);
  if(e.key==="Escape"){if(on)closeP();else if(document.activeElement.id==="q"&&query){e.preventDefault();$("qx").click()}}
  if(on){if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();step(e.key==="ArrowLeft"?-1:1)}
    if(e.key==="Tab"){const f=[...dr.querySelectorAll("button,a[href]")].filter(b=>b.offsetParent&&!b.classList.contains("off"));if(!f.length)return;const a=document.activeElement,l=f[f.length-1];
      if(e.shiftKey&&(a===f[0]||!dr.contains(a))){e.preventDefault();l.focus()}else if(!e.shiftKey&&(a===l||!dr.contains(a))){e.preventDefault();f[0].focus()}}
    return}
  if(inp)return;
  if(view==="tree"&&stage()&&!e.ctrlKey&&!e.metaKey){if(e.key==="+"||e.key==="=")tween(()=>setZoom(zoom*1.2));else if(e.key==="-")tween(()=>setZoom(zoom/1.2));else if(e.key==="0")tween(()=>fit())}});

/* ---- home: walk the family of whoever is in the middle ---- */
const walk=$("walker");
let walkAt=walk&&walk.dataset.key;
/* home of each family on images/hero-map.webp, 1000 wide by 558.8 (same places as ON_BASE in map.js); a few people lived elsewhere */
const HOMES={elves:[640,200],half:[592,172],men:[704,318],rohan:[626,282],hobbits:[500,150],dwarves:[716,70]},HOME_OF={"Fëanor":[190,180],"Thranduil":[680,96],"Legolas":[680,96]};
function mapTo(p){const m=document.querySelector(".hero-map img"),h=HOME_OF[p.key]||HOMES[p.tab];if(m&&h){m.style.setProperty("--x",h[0]/1000);m.style.setProperty("--y",h[1]/558.8)}
  document.querySelectorAll(".starts [data-walk]").forEach(a=>{if(a.dataset.walk===p.key)a.setAttribute("aria-current","true");else a.removeAttribute("aria-current")})}
function walkTo(key){const p=KIN.get(key);if(!p||key===walkAt)return;window.homeTest("chose_character");const box=walk.querySelector(".walk-kin");
  /* anyone in both pictures moves from their old place to their new one; the rest arrive along the branch that leads to them */
  const spots=new Map(),pics=new Map(),put=(k,el)=>{if(!el)return;spots.set(k,el.getBoundingClientRect());const im=el.querySelector("img");if(im&&im.complete)pics.set(k,im)},each=f=>{f(walkAt,box.querySelector(".kin-self .portrait"));box.querySelectorAll("li a[data-kin]").forEach(a=>f(a.dataset.kin,a.querySelector(".portrait")))};
  if(!calm())each(put);
  walkAt=key;mapTo(p);box.innerHTML=kinHtml(p,{max:8});walk.querySelector(".walk-links").innerHTML=`${p.url?`<a class="btn" href="${p.url}">Read about ${esc(p.short)}</a>`:""}${treeUrl(p)?`<a class="btn quiet" href="${treeUrl(p)}">Show in family tree</a>`:""}`;
  walk.querySelector(".walk-say").textContent=`Showing the family of ${p.short}`;
  if(calm())return;const kinEl=box.firstElementChild;kinEl.classList.add("walked","moving");setTimeout(()=>kinEl.classList.remove("moving"),560);
  /* the picture already on screen goes along, so nobody turns blank on the way */
  each((k,el)=>{const im=el&&el.querySelector("img");if(im){if(pics.has(k))im.replaceWith(pics.get(k));else im.loading="eager"}});
  each((k,el)=>{if(!el)return;const o=spots.get(k),r=el.getBoundingClientRect();
    if(o)el.animate([{transformOrigin:"0 0",transform:`translate(${o.left-r.left}px,${o.top-r.top}px) scale(${o.width/r.width},${o.height/r.height})`,zIndex:2},{transformOrigin:"0 0",transform:"none",zIndex:2}],{duration:520,easing:EO});
    else if(k!==key){const li=el.closest("li"),from=li.closest(".up")?"0,14px":li.closest(".down")?"0,-14px":li.closest(".kin-sp")?"-14px,0":"0,0";li.animate([{opacity:0,transform:`translate(${from})`},{opacity:1,transform:"none"}],{duration:380,delay:240,easing:EO,fill:"backwards"})}
    else el.animate([{opacity:0,transform:"scale(.9)"},{opacity:1,transform:"none"}],{duration:380,easing:EO})});
  box.querySelectorAll(".kin-nm,.kin h3,.kin-self>:not(.portrait),.kin-far").forEach(n=>n.animate([{opacity:0},{opacity:1}],{duration:260,delay:160,fill:"backwards"}))}
if(walk)walk.addEventListener("click",e=>{const a=e.target.closest("[data-kin]");if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return;const p=KIN.get(a.dataset.kin);if(p.outside)return;e.preventDefault();e.stopPropagation();walkTo(p.key);
  if(e.detail===0)requestAnimationFrame(()=>setTimeout(()=>{const f=walk.querySelector("[data-kin]");if(f)f.focus()},160))});
$("home").addEventListener("click",e=>{const b=e.target.closest("[data-walk]");if(b){e.preventDefault();e.stopPropagation();walkTo(b.dataset.walk);
  /* on a phone the family picture is further down */
  if(walk.querySelector(".kin-self").getBoundingClientRect().bottom>innerHeight-60)walk.scrollIntoView({behavior:calm()?"auto":"smooth"})}});

readRoute();routeKey=location.search;render();
/* opened from a shared link: closing clears the link rather than going back off the site */
if(PEOPLE[location.hash.slice(1)]){const id=location.hash.slice(1);if(!(history.state&&history.state.p))history.replaceState({p:id,root:1},"",location.pathname+location.search+"#"+id);openP(id)}
