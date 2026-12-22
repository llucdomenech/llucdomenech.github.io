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
if (document.body.dataset.page==="works") location.replace(languageLink(new URL("index.html",location.href)));

// Old bookmarks used fragments on the home page.
function resolveBookmark() {
  if(document.body.dataset.page!=="index") return;
  const route=location.hash.slice(1);
  if (["work","works","selected","stills","edits"].includes(route)) {
    location.replace(languageLink(new URL("index.html",location.href)));
    return;
  }
  const oldPages={about:"about",orbit:"about"};
  let destination;
  if(Object.hasOwn(oldPages,route)) destination=oldPages[route]+".html";
  if(Object.hasOwn(categories,route)) destination=route+".html";
  if(route.startsWith("project/")) destination=projectUrl(route.slice(8));
  if(destination) location.replace(languageLink(new URL(destination,location.href)));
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
    <button type="button" id="toggle" aria-label="Menu" aria-controls="menu" aria-expanded="false"><span></span><span></span></button>
    <nav id="menu" aria-label="Main navigation" inert>
      <a href="index.html">Home</a>
      ${Object.entries(categories).map(([id,name])=>`<a href="${id}.html">${name}</a>`).join("")}
      <a href="process.html">Process</a>
      <a href="about.html">About</a><a href="index.html#talk" data-talk>Talk</a>
      <a data-enquiry href="mailto:llukis@dotmail.com?subject=Portfolio%20%C2%B7%20Solicitud%20de%20contacto">Email Lluc ↗</a>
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

// Language controls live outside the menu so both versions are one tap away.
const switcher=document.createElement("div");
switcher.className="languages";
switcher.setAttribute("role","group");
switcher.setAttribute("aria-label","Language");
switcher.innerHTML='<button lang="en" aria-label="English" type="button">EN</button><button lang="es" aria-label="Español" type="button">ES</button>';
navigation.prepend(switcher);
for(const button of switcher.children) button.onclick=()=>site.select(button.lang);
site.onChange(()=>{
  for(const button of switcher.children) button.setAttribute("aria-pressed",String(button.lang===site.lang));
});

// Explicit language links work even when browser storage is disabled.
function languageLink(url){
  const code=new URL(location.href).searchParams.get("lang");
  if((code==="en"||code==="es") && url.origin===location.origin && url.pathname.endsWith(".html")) {
    url.searchParams.set("lang",site.lang);
  }
  return url;
}
document.addEventListener("click",event=>{
  const link=event.target.closest('a[href]');
  if(link && !link.getAttribute("href").startsWith("#") && link.pathname.endsWith(".html")) {
    link.href=languageLink(new URL(link.href)).href;
  }
},true);

for(const node of document.querySelectorAll("[aria-label]:not([lang]),[alt]:not([alt='']),[title]")){
  for(const name of ["aria-label","alt","title"]) if(node.hasAttribute(name)) site.attr(node,name,node.getAttribute(name));
}
for(const node of document.querySelectorAll("#menu a,.category-head h1,.studio h1,.watch,#inspect button,.bio h2,.bio .tag,#chat-launch span:first-of-type,#chat-title,#chat header>span")){
  site.text(node,node.textContent);
}
const enquiryURL="mailto:llukis@dotmail.com?subject="+encodeURIComponent("Portfolio · Solicitud de contacto");
site.text(menu.querySelector("[data-enquiry]"),"Email Lluc ↗","Escribir a Lluc ↗");
for(const link of document.querySelectorAll("[data-enquiry],.landing-contact")) link.href=enquiryURL;
const descriptions={
  index:"Dirección creativa y producción con IA desde Barcelona. Vídeos, campañas y personajes digitales de Lluc Domenech.",
  films:"Del snowboard a las calles de Barcelona. Una selección de vídeos de Lluc Domenech para Wild.",
  animation:"Animaciones de Lluc Domenech, entre ellas Wild — Tenis, La hora roja, Estudio de personaje, Hola, soy Manu y Player Config.",
  sessions:"Fotografía y vídeo para Road Trip, Desert, Pisa Sporting Club y City Café. Por Lluc Domenech.",
  architecture:"Hoteles y villas en foto y vídeo. Del modelo en Blender al plano final, por Lluc Domenech.",
  avatars:"Avatares con IA, presentadores de pódcast y personajes digitales de Lluc Domenech.",
  process:"Así hice cuatro vídeos, desde el diseño de personajes, los productos y los escenarios hasta la animación, el sonido y el montaje.",
  about:"Soy Lluc Domenech, director creativo en Barcelona. Trabajo con IA, vídeo, fotografía y animación.",
  project:"Un proyecto de Lluc Domenech."
};
const descriptionMeta=document.querySelector('meta[name="description"]');
site.attr(descriptionMeta,"content",descriptionMeta.content,descriptions[currentPage]);
const pageTitle=document.title;
site.text(document.querySelector("title"),pageTitle,currentPage==="index"?
  "Lluc Domenech — Dirección creativa y producción con IA":site.translate(pageTitle.split(" — ")[0],"es")+" — Lluc Domenech");

if(currentPage==="index"){
  const [intro,work,availability]=document.querySelectorAll(".landing-copy p");
  site.text(intro,intro.textContent,"Soy director creativo freelance en Barcelona.");
  if(availability) site.text(availability,availability.textContent,"Disponible para nuevos proyectos.");
  site.text(work,work.textContent,"Creo vídeos, fotos de producto y avatares con IA para marcas y agencias.");
}
if(currentPage==="about"){
  const paragraphs=document.querySelectorAll(".bio p");
  const spanish=[
    "Soy Lluc.<br>Me formé en diseño gráfico y gestión de marca.<br>Hace más de cuatro años empecé a probar herramientas de IA y me enganché.",
    "Hoy la IA es la base de mi trabajo.<br>Ayudo a las marcas a crear campañas, diseñar webs y producir todo tipo de piezas, desde fotos de producto hasta animaciones en 3D.",
    "Dirección de arte<br>Campañas<br>Lettering<br>Vídeo y montaje",
    "Personajes con IA<br>Animación<br>Visualización 3D<br>Gráfica en movimiento"
  ];
  const words=document.querySelectorAll(".kinetic b");
  const slogan=["ID<i>EAS</i>","E<i>N</i>","MOVI<i>MI</i>ENTO.","DES<i>DE</i>","B<i>C</i>N.",""];
  const blocks=[...paragraphs,...words],english=blocks.map(el=>el.innerHTML);
  site.onChange(()=>{
    const content=site.choose(english,[...spanish,...slogan]);
    blocks.forEach((el,i)=>el.innerHTML=content[i]);
  });
}
