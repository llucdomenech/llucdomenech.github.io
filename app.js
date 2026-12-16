"use strict";

const byId = (id) => document.getElementById(id);
const {projects,collection,lifestyle} = buildPortfolio();
const motion = createMotion(byId("motion-toggle"));
const playback = currentPage==="process" ? createProcess(motion) : createInlinePlayback(motion);
// Bookmarked clips now open the corresponding scene in the campaign.
function projectFor(slug) {
  if(["edits","trackside","campaign-still"].includes(slug)) return lifestyle;
  const aliases={"modelo-pisa":"pisa","villa-033":"architecture","avatars":"avatar","wild-on-the-road":"roadstar"};
  return collection.find(item=>item.slug===(aliases[slug]||slug)
    ||item.scenes?.some(scene=>scene.slug===slug));
}
const intro=byId("top"), about=byId("about");
const detail=byId("project");
const params=new URLSearchParams(location.search);
const slug=params.get("id");
const detailItem=detail && projectFor(slug);
const categoryRoot=byId("category");
const curtain=document.querySelector(".curtain");
const cursor=document.querySelector(".cursor");
const reel=document.querySelector(".showreel");
if(reel) {
  const video=playback.attach(reel,"assets/media/about-reel.mp4","Lluc Domenech — Sports, automotive, fashion and animation reel","assets/opening/about-reel.jpg");
  video.classList.add("with-poster");
}
let frame=0,previous=0,scroll=0;
let lastPointer=0;
function schedule() {
  if(!frame) frame=requestAnimationFrame(render);
}
// The narrower home cards have their own vertical crops.
const openingFocus={
  "wild-technologic":.20, pisa:.24, [lifestyle.slug]:.29, "the-next-human":.55,
  bicifocus:.22, podcast:.38, "mountain-films":.58, roadstar:.55,
  stills:.16, avatar:.23, "wild-in-flow":.52, macarrisme:.37
};
const paintMark=createMonogram(document.querySelector(".mark"),schedule);
const sculpture=(intro||about) && createSculpture(schedule,intro?"llukis":"ornaments");
const ribbon=intro && createRibbon(collection.map(item=>({
  ...item,focus:openingFocus[item.slug]??item.focus
})),schedule,sculpture);
const kinetic=[...document.querySelectorAll(".kinetic")];
function bow(fraction,curve) {
  const points=[];
  for(let i=0;i<=22;i++) {
    const t=i/22;
    points.push((100*t)+"% "+(100*(fraction+curve*4*t*(1-t)))+"%");
  }
  return "polygon(0 100%,"+points.join(",")+",100% 100%)";
}
function drawAbout(h,speed) {
  const reduced=!motion.allowed();
  kinetic.forEach((row,i)=>{
    const distance=clamp(row.getBoundingClientRect().top/h-.45,-1,1);
    const ornament=row.querySelector("canvas");
    if(ornament && distance>-.67 && distance<.56) {
      const shown=sculpture?.symbol(ornament,ornament.dataset.shape,reduced?0:distance,speed);
      ornament.parentElement.classList.toggle("sculpted",!!shown);
      ornament.style.visibility=shown?"visible":"hidden";
    }
    row.style.transform=reduced?"none":"translateX("+distance*(i%2?13:-13)+"vw) skewY("+distance*3+"deg)";
  });
  const t=clamp(reel.getBoundingClientRect().top/h);
  reel.style.transform=reduced?"none":"perspective(1200px) rotateX("+(-15*t)+"deg) scale("+(1-t*.1)+")";
  drawLens(about,speed);
  document.body.classList.toggle("dark",reel.getBoundingClientRect().top>h*.84);
}
let galleryLens;
function drawLens(root,speed) {
  if(!motion.allowed()||location.protocol==="file:") {
    galleryLens?.reset();
    return false;
  }
  try {
    if(galleryLens===undefined) galleryLens=createGalleryLens(schedule);
    galleryLens?.draw(root,speed);
    return !!galleryLens;
  } catch(error) {
    galleryLens?.reset();
    galleryLens=null;
    console.warn("Using native media",error);
    return false;
  }
}
document.addEventListener("load",e=>{if(e.target instanceof HTMLImageElement) schedule();},true);
document.addEventListener("loadeddata",schedule,true);

function drawProject(h,speed) {
  const heading=detail.querySelector(".project-heading");
  const hero=detail.querySelector(".project-hero");
  const amount=smooth(1+(scroll-hero.offsetHeight)/(h*.34));
  const scale=1-amount*(innerWidth<=700?.66:.83);
  heading.style.transform="scale("+scale+") skewY("+(speed*2.2*(1-amount))+"deg)";
  // Keep the category legible as the title settles into its sticky position.
  heading.lastElementChild.style.transform="scale("+((1-.12*amount)/scale)+")";
  if(drawLens(detail,speed) || detailItem.scrollGallery) return;
  const figures=detail.querySelectorAll("figure");
  for(const node of figures) {
    const rect=node.getBoundingClientRect();
    if(rect.top>h*1.25||rect.bottom<-.25*h) continue;
    const t=smooth((h-rect.top)/(h*.58));
    node.style.transform=motion.allowed()?"perspective(1050px) rotateY("+((1-t)*Number(node.dataset.tilt))+"deg)":"none";
    node.style.clipPath=motion.allowed()?bow(-.03,Math.abs(speed)*.09):"none";
  }
}
function render(now) {
  frame=0;
  const dt=clamp((now-previous)/16.667,.25,3);
  previous=now;
  const animate=motion.allowed();
  const h=innerHeight;
  const lag=window.scrollY-scroll;
  scroll+=animate&&Math.abs(lag)<h*1.7?lag*(1-Math.exp(-dt*.16)):lag;
  if(Math.abs(lag)<.25) scroll=window.scrollY;
  const speed=animate?Math.tanh(lag/h*3):0;
  paintMark(dt,animate,(intro?intro.scrollTop:scroll)/h);
  if(detailItem) {
    drawProject(h,speed);
  } else if(intro) {
    ribbon.paint(dt,now,animate);
    if(animate) schedule();
  } else if(about) {
    drawAbout(h,speed);
  } else if(categoryRoot) {
    drawLens(categoryRoot,speed);
  }
  playback.sync();
  if(Math.abs(lag)>.25) schedule();
}
window.addEventListener("scroll",schedule,{passive:true});
window.addEventListener("resize",schedule);
motion.listen(schedule);

document.addEventListener("keydown",e=>{
  if(e.defaultPrevented) return;
  if(e.key==="Escape" && detailItem) detail.querySelector(".return-home").click();
  if(intro && ["ArrowRight","ArrowLeft"].includes(e.key) && byId("menu").inert) {
    ribbon.step(e.key==="ArrowRight"?1:-1);
  }
});
let hover=null;
document.addEventListener("pointermove",e=>{
  if(e.pointerType!=="mouse") return;
  const target=e.target.closest("[data-preview]");
  const link=target&&!e.buttons?target:null;
  if(link!==hover) {
    hover=link;
    cursor.classList.toggle("over",!!link);
    cursor.textContent=link?"View project":"";
    if(link && motion.allowed()) {
      const label=link.querySelector(".label");
      if(label) {
        const word=label.firstChild;
        const text=collection.find(item=>item.slug===link.dataset.preview).title;
        const start=performance.now();
        function reveal(now) {
          const n=Math.floor((now-start)/22);
          word.textContent=Array.from(text,(ch,i)=>i<n||ch===" "?ch:String.fromCharCode(65+Math.random()*26)).join("");
          if(n<text.length) requestAnimationFrame(reveal);
        }
        requestAnimationFrame(reveal);
      }
    }
  }
  cursor.style.opacity=e.buttons||e.target.closest(".navigation")?0:1;
  cursor.style.transform="translate3d("+Math.min(e.clientX+13,innerWidth-cursor.offsetWidth-6)+"px,"+(e.clientY+12)+"px,0)";
  lastPointer=performance.now();
},{passive:true});
document.documentElement.addEventListener("pointerleave",()=>cursor.style.opacity=0);
window.addEventListener("scroll",()=>{if(performance.now()-lastPointer>30) cursor.style.opacity=0;},{passive:true});

// Keep only the selected scene visible so the playback controller passes audio to it.
function bindScenes(clips,initial,onChange) {
  function select(index) {
    clips.forEach((clip,i)=>{
      clip.hidden=i!==index;
      if(i===index && clip.readyState) clip.currentTime=0;
    });
    onChange(index);
    playback.sync();
  }
  clips.forEach((clip,i)=>{
    clip.loop=false;
    clip.onended=()=>{
      if(!clip.hidden && clip.isConnected) select((i+1)%clips.length);
    };
  });
  select(initial);
  return select;
}
function buildScenes(item,route) {
  const hero=make("div","project-hero single-film",detail);
  const poster=make("img","",hero);
  const bar=make("nav","scene-bar",detail);
  bar.setAttribute("aria-label","Scenes");
  const current=item.scenes.findIndex(scene=>route===scene.slug);
  const clips=item.scenes.map(scene=>playback.attach(hero,scene.film.src,scene.title,scene.poster));
  const buttons=item.scenes.map((scene,i)=>{
    const button=make("button","",bar);
    const thumb=make("img","",button);
    thumb.src=scene.poster;
    thumb.alt="";
    make("small","",button).textContent=String(i+1).padStart(2,"0");
    make("span","",button).textContent=scene.title;
    button.onclick=()=>select(i);
    return button;
  });
  const select=bindScenes(clips,Math.max(0,current),index=>{
    const clip=clips[index];
    poster.src=item.scenes[index].poster;
    poster.alt=item.scenes[index].title;
    hero.style.setProperty("--ratio",clip.videoWidth/clip.videoHeight||9/16);
    buttons.forEach((button,i)=>button.setAttribute("aria-pressed",String(i===index)));
    schedule();
  });
}
function buildGallery(item,assets) {
  const gallery=make("div","gallery",detail);
  if(item.scrollGallery) gallery.classList.add("staggered");
  let paired=0;
  assets.forEach((asset,i)=>{
    const video=asset.type==="video";
    const wide=asset.wide||video||paired===2||i===assets.length-1&&paired===0||assets[i+1]?.type==="video"&&paired===0;
    paired=wide?0:paired+1;
    const figure=make("figure",wide?"wide":"",gallery);
    if(!item.scrollGallery) figure.dataset.tilt=wide?0:paired===1?32:-32;
    if(video) {
      figure.classList.add("film");
      if(asset.ratio) figure.style.setProperty("--ratio",asset.ratio);
      const clip=playback.attach(figure,asset.src,asset.description||item.title,asset.poster||item.poster);
      clip.addEventListener("loadedmetadata",schedule);
      if(item.scrollGallery) {
        // The portrait frame is already sized. Load each movie as it enters the viewport.
        clip.classList.add("with-poster");
        clip.addEventListener("playing",schedule);
      } else {
        clip.preload="metadata";
        clip.src=asset.src;
      }
    } else {
      const image=make("img","",figure);
      image.alt=item.title+" — "+asset.label;
      if(asset.ratio) image.style.aspectRatio=asset.ratio;
      image.loading="lazy";
      image.src=asset.src;
      image.onload=schedule;
    }
  });
}
function buildDetail(item,route) {
  const heroFilm=item.assets[0]?.type==="video" && (item.scrollGallery || item.assets.length===1 || item.slug==="pisa" || item.slug==="architecture");
  if(item.scenes && !item.scrollGallery) buildScenes(item,route);
  else {
    const hero=make("div","project-hero",detail);
    const coverImage=make("img","",hero);
    coverImage.alt=item.title;
    coverImage.src=item.poster;
    coverImage.style.objectPosition="center "+((item.focus??.4)*100)+"%";
    if(heroFilm) {
      hero.classList.add("single-film");
      if(item.film.ratio) hero.style.setProperty("--ratio",item.film.ratio);
      const video=playback.attach(hero,item.film.src,item.scenes?.[0].title||item.title,item.poster);
      if(item.scrollGallery) video.addEventListener("playing",schedule);
    }
  }
  const heading=make("header","project-heading",detail);
  make("h1","project-title",heading).textContent=item.title;
  make("small","",heading).textContent=item.category;
  const meta=make("div","project-meta",detail);
  const home="index.html?show="+encodeURIComponent(item.slug);
  for(const link of document.querySelectorAll('a[href="index.html"]')) link.href=home;
  const back=make("a","tag",meta);
  back.href=home;
  back.textContent="Back to Home";
  const projectIds={macarrisme:"macarrisme-catala",pisa:"pisa-campaign",stills:"city-cafe"};
  const summary=item.scenes ? item.summary : projects.get(projectIds[item.slug]||item.slug)?.description;
  if(summary) {
    make("p","summary",meta).textContent=summary;
  }
  if(item.scrollGallery) {
    buildGallery(item,item.scenes.slice(1).map(scene=>({
      ...scene.film,description:scene.title,poster:scene.poster
    })));
  } else if(!item.scenes && item.assets.length>Number(heroFilm)) {
    buildGallery(item,item.assets.slice(heroFilm?1:0));
  }
  const exit=make("a","return-home",detail);
  exit.href=home;
  exit.textContent="Home ↗";
  setupReturn(exit,heroFilm && item.assets.length===1 ? detail.querySelector("video") : null);
}

// Only the complete standalone film can finish a project. Gallery clips loop.
function setupReturn(exit,film) {
  let timer;
  const atEnd=()=>window.scrollY>0 && window.scrollY+innerHeight>=document.documentElement.scrollHeight-2;
  function finish() {
    clearTimeout(timer);
    if(!document.hidden && curtain.hidden && byId("menu").inert) exit.click();
  }
  if(film) {
    film.loop=false;
    film.addEventListener("ended",()=>{
      const box=film.getBoundingClientRect();
      if(box.bottom>0 && box.top<innerHeight) finish();
    });
  }
  // Allow the visitor to reverse the scroll or use the menu before leaving.
  let previousY=window.scrollY;
  window.addEventListener("scroll",()=>{
    const down=window.scrollY>previousY;
    previousY=window.scrollY;
    if(!atEnd()) clearTimeout(timer);
    else if(down && curtain.hidden) {
      clearTimeout(timer);
      timer=setTimeout(()=>{if(atEnd()) finish();},900);
    }
  },{passive:true});
  window.addEventListener("pagehide",()=>clearTimeout(timer));
}

// Each document initializes only its own gallery. Native history restores scroll.
if(detailItem) {
  document.title=detailItem.title+" — Lluc Domenech";
  buildDetail(detailItem,slug);
  const scene=detailItem.scenes?.findIndex(item=>item.slug===slug);
  if(detailItem.scrollGallery && scene>0) detail.querySelectorAll("video")[scene].scrollIntoView({block:"center"});
} else if(detail) {
  location.replace("index.html");
} else if(categoryRoot) {
  buildCategory(categoryRoot,currentPage);
} else if(intro && params.has("show")) {
  const item=projectFor(params.get("show"));
  if(item) ribbon.restore(item.slug);
}
scroll=window.scrollY;
schedule();

// Split the yellow wipe across the two documents at full coverage.
const pageNames={"index.html":"Llukis","about.html":"About","process.html":"Process"};
function titleCard(url,entering) {
  const page=url.pathname.split("/").pop();
  const item=page==="project.html" && projectFor(url.searchParams.get("id"));
  const title=item?.title||categories[page.replace(/\.html$/,"")]||pageNames[page]||"Llukis";
  const label=curtain.querySelector(".transition-title");
  const marker=curtain.querySelector("small");
  marker.textContent="000";
  const picture=curtain.querySelector("img");
  picture.hidden=!item;
  if(item) {
    picture.src=item.poster;
    picture.style.objectPosition="center "+((item.focus??.45)*100)+"%";
  }
  label.replaceChildren();
  for(const word of title.split(" ")) {
    const line=make("span","transition-word",label);
    for(const letter of word) make("span","",line).textContent=letter;
  }
  curtain.hidden=false;
  if(!entering) {
    const origin=hover?.getBoundingClientRect();
    if(item && origin && hover.dataset.preview===item.slug) {
      const end=picture.getBoundingClientRect();
      const dx=origin.left+origin.width/2-end.left-end.width/2;
      const dy=origin.top+origin.height/2-end.top-end.height/2;
      const floating=picture.cloneNode();
      floating.className="flying-cover";
      Object.assign(floating.style,{left:end.left+"px",top:end.top+"px",width:end.width+"px",height:end.height+"px"});
      document.body.append(floating);
      picture.style.visibility="hidden";
      floating.animate([{transform:"translate("+dx+"px,"+dy+"px) scale("+origin.width/end.width+","+origin.height/end.height+")"},
        {transform:"none"}],{duration:480,easing:"cubic-bezier(.68,0,.2,1)"}).finished.then(()=>{
          picture.style.visibility="";
          floating.remove();
        });
    }
  }
  const start=performance.now();
  const chars=[...label.querySelectorAll(".transition-word span")];
  function flicker(now) {
    const t=clamp((now-start+(entering?480:0))/1040);
    marker.textContent=String(Math.round(t*100)).padStart(3,"0");
    chars.forEach((letter,i)=>letter.classList.toggle("italic",Math.sin(t*13+i*2.7)>.1));
    if(!curtain.hidden && t<1) requestAnimationFrame(flicker);
  }
  requestAnimationFrame(flicker);
  return label;
}
function clearTransition() {
  curtain.hidden=true;
  curtain.getAnimations({subtree:true}).forEach(animation=>animation.cancel());
  document.querySelector(".flying-cover")?.remove();
  curtain.querySelector("img").style.visibility="";
}
async function arrive() {
  const label=titleCard(new URL(location.href),true);
  label.animate([{clipPath:"inset(0)"},{clipPath:"inset(0 0 100%)"}],
    {delay:345,duration:380,easing:"ease-in",fill:"forwards"});
  await curtain.animate([{transform:"translateY(0)"},{transform:"translateY(-100%)"}],
    {delay:530,duration:540,easing:"cubic-bezier(.76,0,.16,1)",fill:"both"}).finished;
  clearTransition();
}
document.addEventListener("click",async event=>{
  const link=event.target.closest('a[href]');
  if(!link||link.target||event.defaultPrevented||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button!==0) return;
  const url=new URL(link.href);
  if(url.protocol==="mailto:") {setMenu(false);return;}
  if(link.hash || url.origin!==location.origin || !url.pathname.endsWith(".html")) return;
  event.preventDefault();
  if(!curtain.hidden) return;
  setMenu(false);
  if(intro && link.dataset.preview) ribbon.remember(link.dataset.preview);
  if(motion.allowed()) {
    cursor.style.opacity=0;
    titleCard(url,false);
    await curtain.animate([{transform:"translateY(100%)"},{transform:"translateY(0)"}],
      {duration:480,easing:"cubic-bezier(.78,0,.2,1)"}).finished;
    try { sessionStorage.setItem("portfolio-transition",url.href); } catch {}
  }
  if(detail && url.pathname.endsWith("/index.html")) location.replace(url.href);
  else location.assign(url.href);
});
window.addEventListener("pageshow",event=>{
  if(event.persisted) {
    clearTransition();
    setMenu(false);
    schedule();
  }
});
if(enteringPage && motion.allowed()) arrive();
else curtain.hidden=true;
