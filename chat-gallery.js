import {clean,destinations,gallerySources,projectMentions} from "./chat-guide.js?v=7";

const two=n=>String(n).padStart(2,"0");
const words={
  es:["Galería","Minimizar galería","Anterior","Siguiente","Ver en la galería","Abrir proyecto"],
  ca:["Galeria","Minimitza la galeria","Anterior","Següent","Veure a la galeria","Obrir el projecte"],
  en:["Gallery","Minimize gallery","Previous","Next","View in gallery","Open project"],
  fr:["Galerie","Réduire la galerie","Précédent","Suivant","Voir dans la galerie","Ouvrir le projet"],
  zh:["作品集","收起作品集","上一个","下一个","在作品集中查看","打开项目"],
  ja:["ギャラリー","ギャラリーを閉じる","前へ","次へ","ギャラリーで見る","作品を見る"]
};

// Use only portfolio-owned files, never a URL from a conversation.
export function galleryLibrary(groups){
  const media={};
  const items=page=>groups(page).flatMap(group=>group.assets);
  const films=[...items("films"),...items("animation")];
  const entry=(id,asset,title=asset.title||destinations[id][0])=>({
    id,title,src:asset.src,type:asset.type,thumb:asset.poster||asset.src,href:destinations[id][1]
  });
  for(const [id,[,path]] of Object.entries(destinations)){
    const asset=films.find(a=>a.id===path.split("#")[1]);
    if(asset) media[id]=[entry(id,asset)];
  }
  media.mountain=films.filter(a=>["alpine-chess","downhill"].includes(a.id)).map(a=>entry("mountain",a));
  media.films=[...media.snow,...media.bike,...media.roadstar];
  media.animation=[...media.tennis,...media.chase,...media.cat,...media.cruz,...media.player];
  for(const group of groups("sessions")){
    const id=Object.keys(destinations).find(key=>destinations[key][1]==="sessions.html#"+group.id);
    let still=0;
    media[id]=group.assets.map(a=>{
      const title=destinations[id][0]+(a.type==="image"?" · "+two(++still):"");
      return entry(id,a,title);
    });
  }
  media.sessions=[media.road[0],media.desert[0],media.pisa[0],media.cafe[0]];
  const [flight,hotel,comparison,villa,interiors]=groups("architecture");
  media.architecture=[entry("architecture",flight.assets[0],"Hotel Guadalpín"),
    ...hotel.assets.slice(0,3).map((a,i)=>entry("architecture",a,"Hotel Guadalpín · "+two(i+1))),
    entry("architecture",villa.assets[0],"Villa"),entry("architecture",interiors.assets[0],"Villa · 01")];
  media.comparison=comparison.assets.map((a,i)=>entry("comparison",a,i?"Villa":"Blender / Villa"));
  media.avatars=items("avatars").map(a=>entry("avatars",a));
  const sheet=(id,file)=>[entry(id,{type:"image",src:"assets/process/"+file})];
  media.snowProcess=sheet("snowProcess","rider.jpg");
  media.bikeProduct=sheet("bikeProduct","bike-product.png");
  media.bikeProcess=sheet("bikeProcess","bike-rider.png");
  media.chaseProcess=sheet("chaseProcess","cast1.jpg");
  media.carlaProcess=sheet("carlaProcess","portrait.jpg");
  media.carlaCuts=sheet("carlaCuts","continuity.jpg");
  media.carlaClips=[entry("carlaClips",{type:"video",src:"assets/process/voice/raw2.mp4",poster:"assets/process/carla-cut2.jpg"})];
  media.carlaEdit=[entry("carlaEdit",{type:"video",src:"assets/process/carla.mp4",poster:"assets/process/carla1.jpg"})];
  media.process=[...media.snowProcess,...media.bikeProcess,...media.chaseProcess,...media.carlaProcess];
  return media;
}

export function recommendations(library,id,reply,question,selection){
  // The live assistant returns an ordered list. Only older and local answers
  // need the text-based fallback below.
  if(Array.isArray(selection)){
    const picks=new Map();
    for(const key of selection){
      if(!Object.hasOwn(gallerySources,key)) continue;
      const [route,type,title]=gallerySources[key];
      for(const asset of library[route]||[]){
        if(type && asset.type!==type) continue;
        if(title && asset.title.replace(/ · \d+$/,"")!==title) continue;
        if(!picks.has(asset.src)) picks.set(asset.src,asset);
      }
    }
    return [...picks.values()];
  }
  if(id==="about") return [];
  const text=clean(reply), context=text+" "+question;
  if(destinations[id]?.[1].startsWith("process.html")) return library[id]||[];
  const mentions=projectMentions(reply);
  const keys=mentions.length?mentions:id?[id]:[];
  const picks=[];
  const videos=/\b(videos?|films?|clips?|reels?|pelicula|verlo|watch)\b|動画|视频/.test(question);
  const photos=/\b(fotos?|fotograf\w*|photos?|stills?|images?|imagenes|imatges)\b|写真|照片/.test(question);
  for(const key of keys){
    let list=library[key]||[];
    if(key==="avatars" || key==="mountain"){
      const selected=list.filter(a=>context.includes(clean(a.title)));
      if(selected.length) list=selected.sort((a,b)=>context.indexOf(clean(a.title))-context.indexOf(clean(b.title)));
      else if(key==="avatars" && context.includes("charito")) list=list.filter(a=>a.title==="Carla" || a.title.startsWith("Charito"));
      else if(key==="avatars" && context.includes("wild")) list=list.filter(a=>a.title.startsWith("Wild "));
      else if(key==="avatars") list=list.filter(a=>["Podcast","Creative","Carla","Host"].includes(a.title));
    }
    if(key==="architecture" && /hotel|guadalpin/.test(context)) list=list.filter(a=>a.title.includes("Hotel"));
    if(key==="architecture" && /villa/.test(context) && !/hotel|guadalpin/.test(context)) list=list.filter(a=>a.title.includes("Villa"));
    if(photos && !videos && list.some(a=>a.type==="image")) list=list.filter(a=>a.type==="image");
    else if(videos && !photos && list.some(a=>a.type==="video")) list=list.filter(a=>a.type==="video");
    else if(videos) {
      list=list.slice().sort((a,b)=>Number(b.type==="video")-Number(a.type==="video"));
    }
    for(const asset of list) if(!picks.some(p=>p.src===asset.src)) picks.push(asset);
  }
  return picks;
}

// Only send catalogue identifiers to the assistant. A photo selection
// identifies its session, without exposing URLs or browser metadata.
export function galleryKey(item){
  if(!item) return;
  return Object.keys(gallerySources).find(k=>{
    const [route,type,title]=gallerySources[k];
    return route===item.id && (!type || type===item.type) &&
      (!title || item.title.replace(/ · \d+$/,"")===title);
  });
}

// Resolve short playback commands against the actual cards, not the whole
// conversation. Leave new briefs, negations and ambiguous choices to the bot.
const replayAliases={
  downhillPOV:["descenso","descenso en bici","bajada en bici","downhill","descens"],
  alpineChess:["ajedrez","ajedrez en la montana","escacs","chess"],
  wildTechnologic:["nieve","snow","snowboard","neu"],bicifocus:["bici urbana","bici de ciudad"],
  hotelFlight:["vuelo del hotel","hotel","hotel flight"],blenderComparison:["comparativa","blender"],
  wildTenis:["tenis","tennis"],holaManu:["manu","cruz"],
  laHoraRoja:["animales","persecucion de animales"],playerConfig:["futbolista"]
};
export function replayChoice(q,shown,lastBatch,previous){
  const phrase=q.trim().replace(/^[¿¡]+|[!?.]+$/g,"");
  if(/^(?:ahora |ara |now )?(?:(?:vuelve al|vuelve a poner(?:me)? el|pon(?:me)? el|torna a l'|torna a posar l'|el) ?(?:video )?anterior|(?:go back to|play|show me) the previous (?:one|video|film)|anterior)(?: otra vez|,? por favor)?$/.test(phrase)) return previous;
  const command=phrase.match(
    /^(?:(?:ahora|ahora si|ara|now) )?(?:pon(?:me)?|repite(?:me)?|vuelve a poner(?:me)?|vull tornar a veure|torna a posar|replay|play|show me) (?:otra vez |de nuevo |solo )?(?:(?:el|la|the) )?(?:video )?(?:de |del )?(.+?)(?: otra vez| de nuevo| again| solo)?(?:,? por favor)?$/
  );
  if(!command) return;
  const name=command[1].replace(/^(?:video |film )/,"");
  const ordinal=[/^(primero|primer|first)$/, /^(segundo|segon|second)$/, /^(tercero|tercer|third)$/].findIndex(pattern=>pattern.test(name.replace(/ (?:one|film|video)$/,"")));
  if(ordinal>=0) return lastBatch[ordinal];
  const matches=shown.filter(item=>clean(item.title)===name || replayAliases[item.key]?.includes(name));
  if(matches.length===1) return matches[0];
}

// These sessions have both a video and a photo series. A previous
// "video only" applies to that turn, not a later request for the stills.
export function matchingSession(q,selected){
  if(!selected || !Object.hasOwn(gallerySources,selected)) return;
  const [route]=gallerySources[selected];
  if(!["road","pisa","cafe"].includes(route)) return;
  if(!/\b(?:misma sesion|esa sesion|esta sesion|mismo proyecto|ese proyecto|de esa misma|mateixa sessio|aquesta sessio|same (?:session|shoot|project)|that shoot)\b/.test(q)) return;
  if(projectMentions(q).some(key=>key!==route) ||
    /\b(?:no|sin|otra|other|without|precio|cost|presupuesto|derechos|contacto|uso|usar|licencia|rights|utilizar|puedo usar|enviar|hacer|deliver|producir)\b/.test(q)) return;
  const photo=/\b(?:fotos?|fotograf\w*|photos?|stills?|imagenes|imatges)\b/.test(q);
  const film=/\b(?:videos?|films?|clips?|pelicula)\b/.test(q);
  if(photo===film || !/\b(?:hay|tienes|ponme|ensena\w*|muestra\w*|ver|quiero|hi ha|tens|mostra\w*|veure|show|see|have|any)\b/.test(q)) return;
  return Object.keys(gallerySources).find(k=>gallerySources[k][0]===route && gallerySources[k][1]===(photo?"image":"video"));
}

// Keep single replays in place. A new comparison should be contiguous so
// the gallery arrows follow the same order as the cards in the message.
export function galleryOrder(entries,picks){
  if(!picks.length) return entries;
  const start=entries.findIndex(item=>item.src===picks[0].src);
  if(start>=0 && picks.every((item,i)=>entries[start+i]?.src===item.src)) return entries;
  const batch=new Map(picks.map(item=>[item.src,item]));
  return [...entries.filter(item=>!batch.has(item.src)),...batch.values()];
}

export function createChatGallery(panel,groups){
  const byId=id=>panel.querySelector("#"+id);
  const side=byId("chat-gallery"), toggle=byId("gallery-toggle");
  const thread=panel.querySelector(".chat-thread");
  const stage=side.querySelector(".gallery-stage"), strip=side.querySelector(".gallery-strip");
  const caption=side.querySelector(".gallery-caption a"), hide=side.querySelector(".gallery-hide");
  const prev=side.querySelector(".gallery-prev"), next=side.querySelector(".gallery-next");
  const small=matchMedia("(max-width:820px)");
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  let entries=[];
  const shown=[];
  let lastBatch=[], lastViewed, previousViewed, visibleKey;
  function context(){
    return {selected:visibleKey,open:!side.hidden,
      offered:[...new Set(lastBatch.map(item=>item?.key).filter(Boolean))]};
  }
  function replay(q,lang){
    const session=matchingSession(q,visibleKey);
    if(session && ["es","en","ca"].includes(lang)){
      const [id,type]=gallerySources[session];
      const label=type==="image"?{es:"las fotos de ",ca:"les fotos de ",en:"the stills from "}:{es:"el vídeo de ",ca:"el vídeo de ",en:"the film from "};
      const start={es:"Aquí tienes ",ca:"Aquí tens ",en:"Here’s "};
      if(type==="image") start.en="Here are ";
      return [start[lang]+label[lang]+destinations[id][0]+".",id,false,[session]];
    }
    const other=/^(?:y |ahora |ponme |ensename |show me |and )?(?:el otro|l.altre|the other one)(?:[, ]+(?:pero )?sin (?:volver a poner|repetir) el que acabo de ver)?[.!?]*$/.test(q);
    let item=replayChoice(q,shown,lastBatch,previousViewed);
    if(other && visibleKey){
      const alternatives=lastBatch.length===2 && lastBatch.some(a=>a.key===visibleKey)
        ?lastBatch.map(a=>a.key):["downhillPOV","bicifocus"];
      if(alternatives.includes(visibleKey)){
        const key=alternatives.find(k=>k!==visibleKey);
        const [asset]=recommendations(library,"","","",[key]);
        if(asset?.type==="video") item={...asset,key};
      }
    }
    if(!item) return;
    const title=site.translate(item.title,lang);
    const reply={es:"Aquí va "+title+".",ca:"Aquí tens "+title+".",en:"Here’s "+title+".",
      fr:"Voici "+title+".",ja:title+" です。",zh:"这是 "+title+"。"};
    return [reply[lang]||title,item.id,false,[item.key]];
  }
  let library, current=-1, minimized=false, labels=words.en;
  function label(button,text){
    button.setAttribute("aria-label",text);
    button.title=text;
  }
  function language(lang){
    labels=words[lang]||words.en;
    byId("gallery-title").textContent=labels[0];
    label(toggle,labels[0]+" · "+entries.length);
    toggle.querySelector("b").textContent=labels[0]+" "+entries.length;
    label(hide,labels[1]);
    label(prev,labels[2]);
    label(next,labels[3]);
    caption.title=labels[5];
    for(const button of panel.querySelectorAll(".gallery-card")) button.title=labels[4];
  }
  function pause(){
    stage.querySelector("video")?.pause();
  }
  function position(){
    const btn=strip.children[current];
    if(!btn || side.hidden) return;
    strip.scrollLeft=btn.offsetLeft-(strip.clientWidth-btn.offsetWidth)/2;
  }
  function select(index,replay=false){
    const item=entries[index];
    if(!item) return;
    visibleKey=galleryKey(item);
    // A card can be queued while minimized. Only count actual views.
    if(item.type==="video" && item.src!==lastViewed?.src){
      previousViewed=lastViewed;
      lastViewed=shown.find(clip=>clip.src===item.src);
    }
    const changed=current!==index;
    if(current>=0) strip.children[current].removeAttribute("aria-current");
    current=index;
    strip.children[index].setAttribute("aria-current","true");
    side.querySelector(".gallery-position").textContent=two(index+1)+" / "+two(entries.length);
    prev.disabled=next.disabled=entries.length<2;
    caption.href=item.href;
    site.text(caption,()=>site.translate(item.title)+" ↗");
    position();
    if(!changed && stage.childElementCount) {
      const currentVideo=stage.querySelector("video");
      if(currentVideo && (replay || currentVideo.ended) && !document.hidden && !reduced.matches){
        currentVideo.currentTime=0;
        currentVideo.play().catch(()=>{});
      }
      return;
    }
    pause();
    const movie=item.type==="video";
    const view=document.createElement(movie?"video":"img");
    if(movie){
      view.controls=view.playsInline=view.defaultMuted=view.muted=true;
      view.poster=item.thumb;
      site.attr(view,"aria-label",item.title);
    }else site.attr(view,"alt",item.title);
    view.onerror=()=>{
      if(view.isConnected) stage.replaceChildren(caption.cloneNode(true));
    };
    stage.replaceChildren(view);
    view.src=item.src;
    if(movie && panel.open && !side.hidden && !document.hidden && !reduced.matches) view.play().catch(()=>{});
  }
  function layout(){
    thread.inert=small.matches && !side.hidden;
    if(thread.inert && panel.open) hide.focus({preventScroll:true,focusVisible:false});
    position();
  }
  function open(index,explicit=false,replay=false){
    if(explicit) minimized=false;
    if(!minimized && (explicit || !small.matches) && panel.open){
      side.hidden=false;
      toggle.setAttribute("aria-expanded","true");
      layout();
      select(index,replay);
    } else {
      // Defer loading new media until the visitor expands the gallery.
      if(current<0 || side.hidden) {
        if(current>=0) strip.children[current].removeAttribute("aria-current");
        current=index;
        stage.replaceChildren();
      }
    }
  }
  function collapse(){
    const feed=thread.querySelector(".chat-scroll");
    const atBottom=!thread.inert && feed.scrollHeight-feed.scrollTop-feed.clientHeight<5;
    minimized=true;
    side.hidden=true;
    toggle.setAttribute("aria-expanded","false");
    pause();
    layout();
    if(atBottom) feed.scrollTop=feed.scrollHeight;
    toggle.focus({preventScroll:true});
  }
  toggle.onclick=()=>side.hidden?open(current,true):collapse();
  hide.onclick=collapse;
  prev.onclick=()=>select((current+entries.length-1)%entries.length);
  next.onclick=()=>select((current+1)%entries.length);
  side.onkeydown=e=>{
    if(e.target.tagName==="VIDEO" || e.altKey || e.ctrlKey || e.metaKey) return;
    if(e.key==="ArrowRight" || e.key==="ArrowLeft"){
      e.preventDefault();
      (e.key==="ArrowRight"?next:prev).click();
      if(strip.contains(e.target)) strip.children[current].focus({preventScroll:true});
    }
  };
  panel.addEventListener("cancel",e=>{
    if(!side.hidden){e.preventDefault();collapse();}
  });
  panel.addEventListener("close",pause);
  document.addEventListener("visibilitychange",()=>{if(document.hidden) pause();});
  small.addEventListener("change",layout);
  new ResizeObserver(position).observe(strip);
  function thumbnail(item){
    const button=document.createElement("button");
    button.type="button";
    const img=document.createElement("img");
    img.alt="";
    img.loading="lazy";
    img.src=item.thumb;
    button.append(img);
    button.className="gallery-thumb";
    if(item.type==="video") button.classList.add("movie");
    return button;
  }
  function offer(parent,id,reply,question,lang,selection){
    library??=galleryLibrary(groups);
    const picks=recommendations(library,id,reply,question,selection);
    if(!picks.length) return [];
    // Track the order of the cards, counting each photo series once.
    const choices=picks.map(item=>{
      const existing=shown.find(a=>a.src===item.src);
      if(existing) return existing;
      const key=galleryKey(item);
      if(!key) return null;
      const choice={key,...item};
      if(item.type==="video") shown.push(choice);
      return choice;
    });
    lastBatch=[...new Map(choices.filter(Boolean).map(a=>[a.key,a])).values()];
    const indexOf=item=>entries.findIndex(clip=>clip.src===item.src);
    const ordered=galleryOrder(entries,picks);
    if(ordered!==entries){
      const active=entries[current];
      const buttons=new Map(entries.map((item,i)=>[item.src,strip.children[i]]));
      entries=ordered;
      current=active?indexOf(active):-1;
      entries.forEach((item,index)=>{
        const btn=buttons.get(item.src)||thumbnail(item);
        for(const prop of ["title","aria-label"]) site.attr(btn,prop,()=>two(index+1)+" · "+site.translate(item.title));
        btn.onclick=()=>select(indexOf(item));
        strip.append(btn);
      });
    }
    toggle.hidden=false;
    language(lang);
    const seen=new Set();
    picks.forEach(item=>{
      const group=item.type==="video"?item.src:item.title.replace(/ · \d+$/,"");
      if(seen.has(group)) return;
      seen.add(group);
      const btn=thumbnail(item);
      btn.classList.add("gallery-card");
      const title=document.createElement("span");
      site.text(title,item.title.replace(/ · \d+$/,""));
      btn.append(title);
      const more=item.type==="video"?0:picks.filter(p=>p.type==="image" && p.title.replace(/ · \d+$/,"")===group).length-1;
      if(more) {
        const count=document.createElement("small");
        count.textContent="+"+more;
        btn.append(count);
      }
      site.attr(btn,"title",()=>labels[4]);
      btn.setAttribute("aria-controls","chat-gallery");
      btn.onclick=()=>open(indexOf(item),true,true);
      parent.append(btn);
    });
    open(indexOf(picks[0]),false,true);
    return picks;
  }
  return {offer,language,replay,context};
}
