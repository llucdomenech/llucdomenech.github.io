"use strict";

// Keep the original textContent for the chat transcript and copy/paste.
// A period within a number, email or URL has no following space.
function setProse(element,text) {
  const breaks=/(?:\.[”’"'»)]*[ \t]+|。[」』”）]*[ \t]*)(?=\S)/gu;
  const nodes=[];
  let start=0;
  for(const match of text.matchAll(breaks)){
    const end=match.index+match[0].length;
    nodes.push(text.slice(start,end),document.createElement("br"));
    start=end;
  }
  element.replaceChildren(...nodes,text.slice(start));
}

const categories={
  films:"Films", animation:"Animation", sessions:"Sessions",
  architecture:"Architecture", avatars:"Avatars"
};

// Also handle cached copies of the retired page that request the shared script.
if (document.body.dataset.page==="works") location.replace("index.html");

// Old bookmarks used fragments on the home page.
function resolveBookmark() {
  if(document.body.dataset.page!=="index") return;
  const route=location.hash.slice(1);
  if (["work","works","selected","stills","edits"].includes(route)) {
    location.replace("index.html");
    return;
  }
  const oldPages={about:"about",orbit:"about"};
  let destination;
  if(Object.hasOwn(oldPages,route)) destination=oldPages[route]+".html";
  if(Object.hasOwn(categories,route)) destination=route+".html";
  if(route.startsWith("project/")) destination=projectUrl(route.slice(8));
  if(destination) location.replace(destination);
}
function projectUrl(slug) {
  return "project.html?id="+encodeURIComponent(slug);
}
resolveBookmark();
window.addEventListener("hashchange",resolveBookmark);

const currentPage=document.body.dataset.page;
if(currentPage!=="index") document.body.insertAdjacentHTML("beforeend",`
  <footer>
    <div class="credits"><a href="index.html">© 2026 Lluc Domenech</a><button type="button" data-sound aria-label="Sound" title="Sound">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 9H7L12 5V19L7 15H3Z"/><path class="on" d="M15 9Q18 12 15 15M18 6Q24 12 18 18"/><path class="off" d="M15 9L21 15M21 9L15 15"/></svg>
    </button><button id="motion-toggle" aria-label="Pause motion"><span aria-hidden="true">Ⅱ</span></button></div>
  </footer>
  <div class="cursor" aria-hidden="true"></div>
  <div class="curtain" aria-hidden="true" hidden><img alt=""><div class="transition-title"></div><small></small></div>
`);
document.body.insertAdjacentHTML("beforeend",`
  <div class="navigation">
    <button id="toggle" aria-label="Menu" aria-controls="menu" aria-expanded="false"><span></span><span></span></button>
    <nav id="menu" aria-label="Main navigation" inert>
      <a href="index.html">Home</a>
      ${Object.entries(categories).map(([id,name])=>`<a href="${id}.html">${name}</a>`).join("")}
      <a href="process.html">Process</a>
      <a href="about.html">About</a><a href="index.html#talk" data-talk>Talk</a>
    </nav>
  </div>
`);
const navigation=document.querySelector(".navigation");
const toggle=document.getElementById("toggle");
const menu=document.getElementById("menu");
function setMenu(open) {
  navigation.classList.toggle("open",open);
  menu.inert=!open;
  toggle.setAttribute("aria-expanded",String(open));
}
toggle.onclick=()=>setMenu(menu.inert);
document.addEventListener("pointerdown",e=>{if(!navigation.contains(e.target)) setMenu(false);});
document.addEventListener("focusin",e=>{if(!navigation.contains(e.target)) setMenu(false);});
document.addEventListener("keydown",e=>{
  if(e.key==="Escape" && !menu.inert) {
    e.preventDefault();
    setMenu(false);
    toggle.focus();
  }
});
menu.addEventListener("click",e=>{if(e.target.closest("a")) setMenu(false);});
window.addEventListener("pageshow",()=>setMenu(false));
document.querySelector('#menu a[href="'+currentPage+'.html"]')?.setAttribute("aria-current","page");

// Keep the screen covered while deferred scripts prepare the destination.
let enteringPage=false;
try {
  enteringPage=sessionStorage.getItem("portfolio-transition")===location.href;
  sessionStorage.removeItem("portfolio-transition");
} catch {}
if(enteringPage && currentPage!=="index") document.querySelector(".curtain").hidden=false;
