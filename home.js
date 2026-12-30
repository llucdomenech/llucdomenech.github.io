"use strict";

const signature = document.querySelector("#signature");
const heading = signature.closest("h1");
const signatureButton = signature.closest("button");
signatureButton.addEventListener("click",()=>{
  // The initial click runs the turn and the first reveal in one sequence.
  if (stage === 0) advance(1);
  advance(1);
});

const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const films = document.querySelector(".opening-films");
const clips = [...films.querySelectorAll("video")];
const skate = document.querySelector(".skate");
const skateFilm = skate.querySelector("video");
const mountains = document.querySelector(".mountains");
const mountainClips = [...mountains.querySelectorAll("video")];
const pisa = document.querySelector(".pisa");
const pisaFilm = pisa.querySelector("video");
const pisaPhotos = [...pisa.querySelectorAll("img")];
const cafe = document.querySelector(".city-cafe");
const cafeFilm = cafe.querySelector("video");
const cafeItems = [...cafe.children];
const stream = document.querySelector(".scene-stream");
const roadstar = document.querySelector(".roadstar");
const roadstarFilm = roadstar.querySelector("video");
const roadstarStop = 1220;
let finaleTime = 0, finaleTarget = 0;
const {collection,projects} = buildPortfolio();
const project = slug => collection.find(item => item.slug === slug);
const buildings = project("architecture");
const podcast = project("podcast");
const featuredPhotos = new Set([...document.querySelectorAll(".roadtrip img,.city-cafe img")].map(img=>img.getAttribute("src")));
const lifestylePhotos = project("lifestyle-product-shoot").assets.filter(asset =>
  asset.type === "image" && !featuredPhotos.has(asset.src));

function closingSection(name,assets) {
  const section = document.querySelector(".closing."+name);
  const items = assets.map(asset=>{
    const isFilm = asset.type === "video";
    const card = document.createElement(isFilm ? "button" : "img");
    if (isFilm) {
      card.type = "button";
      site.attr(card,"aria-label",asset.description || asset.label);
      card.setAttribute("aria-pressed","false");
      const video = document.createElement("video");
      video.muted = video.defaultMuted = video.loop = video.playsInline = true;
      video.preload = "none";
      video.src = asset.src;
      card.append(video);
    } else {
      site.attr(card,"alt",asset.label);
      card.decoding = "async";
    }
    section.append(card);
    return card;
  });
  const videos = [...section.querySelectorAll("video")];
  // Fetch stills and posters only as the previous section arrives.
  function prepare() {
    items.forEach((card,i)=>{
      const video = card.firstElementChild;
      if (video) {
        if (!video.hasAttribute("poster")) video.poster = assets[i].poster;
      } else if (!card.hasAttribute("src")) card.src = assets[i].src;
    });
  }
  return {section,items,videos,prepare};
}
const [flight,...villaFilms] = buildings.assets.filter(asset=>asset.type==="video");
const architecture = closingSection("architecture",[{...flight,poster:buildings.poster}]);
const buildingPhotos = buildings.assets.filter(asset=>asset.type==="image");
const spaces = closingSection("spaces",buildingPhotos);
const villas = closingSection("villas",villaFilms);
const interview = closingSection("podcast",[{...podcast.film,poster:podcast.poster,label:podcast.title}]);
const avatars = closingSection("avatars",project("avatar").scenes.map(scene=>({
  ...scene.film,poster:scene.poster,label:scene.title
})));
const lifestyle = closingSection("lifestyle",lifestylePhotos);
const galleries = [spaces,lifestyle];
for (const panel of galleries) {
  panel.progress = panel.target = 0;
  panel.prints = panel.items.map((card,i)=>({
    card, size:Math.random(), offset:Math.random(), angle:(Math.random()-.5)*5,
    ratio:panel===spaces ? buildingPhotos[i].ratio : [.78,.75,.80,.91,.93,.75,.67,.91,.80,1.35][i] || .8
  }));
}
const closing = [architecture,spaces,villas,interview,avatars,lifestyle];
const finaleStops = [0,roadstarStop];
for (const panel of closing) {
  panel.start = finaleStops.at(-1);
  panel.stop = panel.start + (panel.prints ? 1340 : 1120 + (panel.items.length-1)*36);
  finaleStops.push(panel.stop);
}

const contactStop = lifestyle.stop + 1320;
finaleStops.push(contactStop);
const contactLink = document.querySelector(".landing-contact");
let contactShift = 0;

const scenes = wildScenes.map((scene,i)=>{
  const card = document.createElement("button");
  card.type = "button";
  site.attr(card,"aria-label",scene.title);
  card.setAttribute("aria-pressed","false");
  const video = document.createElement("video");
  video.muted = video.defaultMuted = video.loop = video.playsInline = true;
  video.preload = "none";
  video.poster = "assets/"+scene.poster+".jpg";
  video.src = scene.src;
  card.append(video);
  stream.append(card);
  // Sample once so reversing the scroll follows exactly the same path.
  return {card,video,ratio:scene.ratio,side:i%2,offset:Math.random(),size:Math.random(),
    gap:.07+Math.random()*.11,tilt:Math.random()*12-6,visible:false};
});
const zoomable = [...clips, skateFilm, ...mountainClips, pisaFilm, cafeFilm,roadstarFilm,
  ...closing.flatMap(panel=>panel.videos),...scenes.map(scene=>scene.video)];
const landing = films.closest(".landing");
const copy = landing.querySelector(".landing-copy");
const chatPanel = document.getElementById("chat");
const roadtrip = landing.querySelector(".roadtrip");
const stills = [...roadtrip.querySelectorAll("img")];
const drive = landing.querySelector(".roadtrip-film video");
const photoDelays = [.12,0,.06,.18];
let selected = null;
function soundWanted() {
  try { return sessionStorage.getItem("portfolio-sound") !== "off"; } catch { return true; }
}

// The two full-width films share the same framing and sound preference.
function makeFeature(selector,enter,start,end,leave) {
  const section = document.querySelector(selector);
  const video = section.querySelector("video");
  const button = section.querySelector("button");
  const active = () => time >= start && time <= end && !document.hidden && !chatPanel.open;
  function setSound(on) {
    video.muted = !on;
    button.setAttribute("aria-pressed",String(on));
    site.attr(button,"aria-label",on ? "Mute" : "Enable sound");
  }
  async function play(sound) {
    setSound(sound);
    try {
      await video.play();
    } catch (error) {
      if (error.name !== "NotAllowedError" || video.muted || !active()) return;
      setSound(false);
      video.play().catch(()=>{});
    }
  }
  button.addEventListener("click",()=>{
    const sound = video.muted;
    try { sessionStorage.setItem("portfolio-sound",sound ? "on" : "off"); } catch {}
    play(sound);
  });
  function sync() {
    if (active()) {
      if (video.paused) play(soundWanted());
    } else {
      if (!video.paused) video.pause();
      if ((time <= enter || time >= leave) && video.currentTime > 0) video.currentTime = 0;
    }
  }
  function position(progress,centred,exit) {
    section.inert = time < start || time > end;
    section.style.visibility = time > enter && exit < 1 ? "visible" : "hidden";
    const tilt = Math.sin((progress-exit)*Math.PI);
    section.style.transform = `translate3d(0,calc(${100*(1-progress)}dvh + ${centred*featureShift}px - ${exit*110}%),0)
      perspective(1600px) rotateX(${-9*tilt}deg) scale(${1-.06*tilt})`;
  }
  return {section,video,sync,position};
}

// Use the same decoder in both views. The small crop opens to the full frame.
function frameClip(video) {
  const card = video.parentElement;
  const w = card.offsetWidth, h = card.offsetHeight;
  if (!w || !h) return;
  const ratio = video.videoWidth/video.videoHeight || w/h;
  const width = Math.min(innerWidth*.96,innerHeight*.95*ratio);
  const height = width/ratio;
  const scale = Math.max(w/width,h/height);
  const cropX = Math.max(0,50*(1-w/(width*scale)));
  const cropY = Math.max(0,50*(1-h/(height*scale)));
  const style = video.style;
  style.setProperty("--film-width",width+"px");
  style.setProperty("--film-height",height+"px");
  style.setProperty("--preview-scale",scale);
  style.setProperty("--crop",cropY+"% "+cropX+"%");
  style.setProperty("--offset-x",(innerWidth/2-card.offsetLeft-w/2)+"px");
  style.setProperty("--offset-y",(innerHeight/2-card.offsetTop-h/2)+"px");
}

function selectClip(video) {
  const previous = selected;
  selected = video;
  if (video && stream.contains(video)) scrollTarget = Math.max(0,(time-streamStop)/1000);
  landing.classList.toggle("viewing",!!video);
  heading.inert = copy.inert = !!video;
  for (const clip of zoomable) {
    const card = clip.parentElement;
    card.inert = !!video && clip !== video;
    card.setAttribute("aria-pressed",String(clip === video));
  }
  if (previous) {
    previous.muted = true;
    if (reduced.matches) previous.pause();
    previous.parentElement.focus({preventScroll:true});
    if (stream.contains(previous)) composeScenes();
  }
  if (avatars.section.contains(previous) || avatars.section.contains(video)) syncAvatars();
  if (video) {
    video.muted = !soundWanted();
    video.play().catch(()=>{
      if (selected !== video || video.muted) return;
      video.muted = true;
      video.play().catch(()=>{});
    });
  }
}
for (const video of zoomable) {
  video.addEventListener("loadedmetadata",()=>{
    if (video.paused) video.currentTime = 0;
    frameClip(video);
  });
  video.parentElement.addEventListener("click",()=>selectClip(selected ? null : video));
}
landing.addEventListener("click",event=>{
  if (selected && event.target === landing) selectClip(null);
});
const sculpture = createSculpture(schedule, "llukis");
let frame = 0, last = 0, x = .5, y = .5, targetX = x, targetY = y;

// One reversible timeline. A second gesture during the turn queues the entrance.
const spin = 1060, slide = 860, stagger = 170;
const group = spin + slide + stagger*(clips.length-1);
const skateStop = group + 1040;
const christmasStop = skateStop + 1040;
const featureStop = christmasStop + 1040;
const photosStop = featureStop + 920;
const roadStop = photosStop + 1100;
const roadFocus = roadStop + 810;
const collapseDuration = 800, mountainSlide = 870, mountainDelay = 220, mountainStagger = 110;
const roadEnd = roadFocus + collapseDuration;
const mountainStop = roadFocus + mountainDelay + mountainSlide + mountainStagger;
const mountainExit = 720;
const pisaStart = mountainStop + 185;
const pisaStop = pisaStart + 1310;
const pisaExit = 770;
const cafeDelay = 380, cafeSlide = 820;
// Film first, then alternating portraits and finally the two product shots.
const cafeDelays = [0,90,310,145,200,365,255];
const cafeStop = pisaStop + cafeDelay + cafeSlide + Math.max(...cafeDelays);
const streamStop = cafeStop + 1160;
const stops = [0,spin,group,skateStop,christmasStop,featureStop,photosStop,roadStop,roadFocus,mountainStop,pisaStop,cafeStop,streamStop];
let stage = 0, time = 0, drawn = -1;
const christmas = makeFeature(".home-feature.christmas",skateStop,christmasStop,christmasStop,featureStop);
const tennis = makeFeature(".home-feature.tennis",christmasStop,featureStop,photosStop,roadStop);
let small, rise, skateShift, featureShift, signatureShift, roadstarShift, photoFrames, cafeOffsets, driveScale, driveShift;
let scrollTarget = 0, scrollLimit = 0, streamHeight = 1, streamShift = 0;
function measureScenes(signatureTop,signatureHeight) {
  // Reserve a strip for the signature when the two columns become one.
  const width = stream.clientWidth;
  stream.style.bottom = "";
  streamHeight = stream.clientHeight;
  const narrow = width < streamHeight;
  streamShift = narrow ? streamHeight-signatureTop-signatureHeight-10 : 0;
  if (narrow) {
    stream.style.bottom = "calc(var(--intro-height) + "+(signatureHeight+20)+"px)";
    streamHeight = stream.clientHeight;
  }
  // Large portraits flank the signature. On phones the clips alternate
  // down one track so they can be wider than half the screen.
  const next = [.025,.115];
  const room = width*(narrow ? .75 : .395);
  for (const scene of scenes) {
    const {card,side,ratio,size,offset,gap} = scene;
    const maxHeight = streamHeight*(.825+.10*size);
    const w = Math.min(maxHeight*ratio,room*(.90+.10*size));
    const x = width*.025 + (room-w)*(narrow ? .3*offset : .18+.7*offset);
    const track = narrow ? 0 : side;
    scene.top = next[track];
    scene.height = w/ratio/streamHeight;
    next[track] += scene.height + gap;
    card.style.width = w+"px";
    card.style.height = w/ratio+"px";
    card.style.left = (side ? width-x-w : x)+"px";
  }
  const last = scenes.slice(narrow ? -1 : -2);
  scrollLimit = Math.max(...last.map(scene=>scene.top+scene.height))-.975;
  scrollTarget = finaleTarget ? scrollLimit : clamp(scrollTarget,0,scrollLimit);
}
// A stack of prints opens around the campaign film. In portrait, fan them
// above the film so the outer portraits stay inside the viewport.
let pisaLayout;
function measurePisa(signatureTop,signatureHeight) {
  const w=pisa.clientWidth, h=pisa.clientHeight;
  const portrait=w<h*1.12;
  const space=h-signatureHeight;
  const printWidth=portrait ? Math.min(w*.27,space*.24) : Math.min(w*.19,space*.41);
  const fanHeight=portrait ? printWidth*1.52 : 0;
  const filmWidth=Math.min(w*(portrait ? .72 : .26),(space-fanHeight-h*.065)*9/16);
  const filmHeight=filmWidth*16/9;
  const top=(space-filmHeight+fanHeight)/2;
  const centre=top+filmHeight/2;
  pisa.style.setProperty("--w",filmWidth+"px");
  pisa.style.setProperty("--film-top",top+"px");
  pisa.style.setProperty("--print-width",printWidth+"px");
  pisaLayout={
    centre, shift:top+filmHeight+h*.025-signatureTop,
    prints:pisaPhotos.map((_,i)=>{
      const side=i%2 ? 1 : -1;
      const outer=i<2;
      return {
        side, angle:side*(outer?12:5),
        x:side*(portrait ? printWidth*(outer ? 1.18 : .405) : filmWidth/2+printWidth*(outer ? 1.24 : .45)),
        y:portrait ? top-printWidth*(outer ? .44 : .62) : centre+printWidth*(outer ? .26 : .045)
      };
    })
  };
}
// Keep the composition stable on resize and when reversing a gesture.
// On narrow screens the prints share a single winding path above the logo.
function measurePrints(panel,w,h,signatureTop,signatureHeight) {
  const narrow = w < h*.93;
  const height = narrow ? h-signatureHeight-h*.045 : h;
  const gap = Math.min(w,h)*.03;
  const laneWidth = narrow ? w-gap*2 : (w-heading.offsetWidth*small)/2-gap*2;
  const next = narrow ? [.04] : [.045,.28];
  let bottom = 0;
  panel.shift = (narrow ? height+h*.022 : h/2-signatureHeight/2)-signatureTop;
  panel.height = height;
  panel.section.style.height = height+"px";
  panel.prints.forEach((print,i)=>{
    const lane = narrow || next[0]<=next[1] ? 0 : 1;
    const side = narrow ? i%2 : lane;
    const {size,offset,angle,ratio,card} = print;
    const maxHeight = height*(panel===lifestyle ? .76 : .66);
    const width = Math.min(laneWidth*(narrow ? .67+.28*size : .68+.32*size),maxHeight*ratio);
    const inset = gap+(laneWidth-width)*offset*(narrow ? .35 : 1);
    print.side = side ? 1 : -1;
    print.top = next[lane];
    print.height = width/ratio/height;
    bottom = Math.max(bottom,print.top+print.height);
    next[lane] += print.height + .09 + Math.abs(angle)*.024;
    Object.assign(card.style,{
      width:width+"px",height:width/ratio+"px",top:"0px",
      left:(side ? w-width-inset : inset)+"px"
    });
  });
  panel.limit = Math.max(0,bottom-.94);
}

function composePrints(panel,elapsed,exit) {
  const travel = panel.progress*panel.limit;
  panel.prints.forEach(({card,top,height,angle,side},i)=>{
    const enter = smooth((elapsed-120-Math.min(i,4)*62)/960);
    const y = top-travel+(1-enter)*1.12-exit*1.14;
    const visible = y < 1.08 && y+height > -.08;
    card.style.visibility = visible ? "inherit" : "hidden";
    if (!visible) return;
    const distance = y+height/2-.5;
    const curve = reduced.matches ? 0 : Math.sign(distance)*smooth((Math.abs(distance)-.19)/.61);
    card.style.transform = `translate3d(${side*curve*5}vw,${y*panel.height}px,0)
      perspective(1250px) rotateX(${-curve*32}deg) rotateY(${side*curve*14}deg)
      rotateZ(${angle+curve*side*6}deg) scale(${1-.12*Math.abs(curve)})`;
  });
}

// Size each row by its combined aspect ratio. Keep architectural footage
// uncropped, and use tighter editorial crops for portraits and stills.
function measureClosing(signatureTop,signatureHeight) {
  const w = architecture.section.clientWidth, h = architecture.section.clientHeight;
  const portrait = w < h*1.04;
  const gap = Math.min(w*.014,h*.019);
  const band = signatureHeight + gap*2.6;
  function arrange(panel,rows,after) {
    const span = w*.94;
    const heights = rows.map(row=>(span-gap*(row.length-1))/row.reduce((a,b)=>a+b,0));
    const total = heights.reduce((a,b)=>a+b,0);
    const room = h*.96-band-gap*(rows.length-1);
    const scale = Math.min(1,room/total);
    let y = (h-total*scale-band-gap*(rows.length-1))/2;
    let index = 0;
    rows.forEach((row,r)=>{
      const height = heights[r]*scale;
      const width = row.reduce((a,b)=>a+b,0)*height + (row.length-1)*gap;
      let x = (w-width)/2;
      for (const ratio of row) {
        const card = panel.items[index++];
        const itemWidth = height*ratio;
        Object.assign(card.style,{left:x+"px",top:y+"px",width:itemWidth+"px",height:height+"px"});
        x += itemWidth+gap;
      }
      y += height;
      if (r === after) {
        panel.shift = y + gap*1.3 - signatureTop;
        y += band;
      }
      y += gap;
    });
  }
  arrange(architecture,[[16/9]],0);
  arrange(villas,[[9/8,9/16]],0);
  arrange(interview,[[9/16]],0);
  const count = avatars.items.length;
  const outer = Math.round(count/3);
  const portraitRows = portrait ? [outer,count-2*outer,outer] : [Math.ceil(count/2),Math.floor(count/2)];
  arrange(avatars,portraitRows.map(n=>Array(n).fill(portrait ? .61 : .69)),portrait ? 2 : 0);
  for (const panel of galleries) measurePrints(panel,w,h,signatureTop,signatureHeight);
}
// Fit the full portraits on both sides of the signature, then animate between those layouts.
function measureRoadTrip(signatureTop) {
  const width = roadtrip.clientWidth;
  const bottom = roadtrip.offsetTop;
  const gap = Math.min(width*.014,innerHeight*.022);
  const twoRows = matchMedia("(max-aspect-ratio:3/4)").matches;
  const nav = menu.parentElement.getBoundingClientRect();
  const ratios = stills.map(img=>img.naturalWidth/img.naturalHeight || 800/1075);
  function layout(above) {
    const room = above ? signatureTop : Math.max(1,roadtrip.clientHeight);
    const origin = above ? -bottom : 0;
    if (twoRows) {
      return stills.map((_,i)=>{
        const right = i%2;
        const inset = above && right && width*.5+room*.38 > nav.left
          ? nav.bottom+gap : room*(right ? .02 : .055);
        const height = Math.min((room-inset-gap*2)/2,(width*.46-gap)/ratios[i]);
        const x = width/2 + (right ? gap/2 : -gap/2-height*ratios[i]);
        const y = origin + inset + (i<2 ? 0 : height+gap);
        return {x,y,height};
      });
    }
    // The outer pair can extend alongside the logo without covering it.
    const extra = Math.min(room*.37,bottom-signatureTop+room*.12);
    const heights = [room*.92+extra,room*.87,room*.93,room*.88+extra];
    if (above) heights[3] = Math.min(heights[3],copy.offsetTop-nav.bottom-2*gap);
    const total = heights.reduce((sum,h,i)=>sum+h*ratios[i],0);
    const fit = Math.min(1,(width*.95-3*gap)/total);
    let x = (width-total*fit-3*gap)/2;
    return heights.map((h,i)=>{
      const height = h*fit;
      const offset = Math.max(room*.03,(room-height)/2);
      const top = x+height*ratios[i] > nav.left ? Math.max(offset,nav.bottom+gap) : offset;
      const y = above ? origin + top : room-height-offset;
      const frame = {x,y,height};
      x += height*ratios[i]+gap;
      return frame;
    });
  }
  const start = layout(false), end = layout(true);
  return stills.map((img,i)=>{
    img.style.height = end[i].height+"px";
    return {start:start[i],end:end[i]};
  });
}
function measure() {
  landing.style.setProperty("--intro-height",copy.offsetHeight+"px");
  const style = getComputedStyle(heading);
  small = Number(style.getPropertyValue("--small"));
  rise = Number(style.getPropertyValue("--rise")) * (innerHeight-films.clientHeight);
  if (rise) small = Math.min(small,films.clientHeight*.14/heading.clientHeight);
  // Reserve the space above the settled wordmark without moving the introduction.
  const signatureTop = heading.offsetTop + heading.offsetHeight*(1-small)/2 + rise;
  christmas.section.style.height = tennis.section.style.height = signatureTop+"px";
  landing.style.setProperty("--above-signature",signatureTop+"px");
  landing.style.setProperty("--below-signature",(signatureTop + heading.offsetHeight*small)+"px");
  landing.style.setProperty("--road-origin",(-heading.offsetHeight*small/2)+"px");
  landing.style.setProperty("--signature-height",heading.offsetHeight*small+"px");
  // Keep the opening size. On a short screen make room for the email above the bio.
  const signatureBottom = heading.offsetTop + heading.offsetHeight;
  const contactTop = signatureBottom + innerHeight*.025;
  contactShift = Math.min(0,copy.offsetTop-contactLink.offsetHeight-contactTop);
  contactLink.style.setProperty("--contact-top",(contactTop+contactShift)+"px");
  const belowFilm = card => card.offsetTop + card.offsetHeight + innerHeight*.025 - signatureTop;
  skateShift = belowFilm(skateFilm.parentElement);
  roadstarShift = roadstarFilm.parentElement.offsetHeight + innerHeight*.05 - signatureTop;
  // Centre the film on its own, keeping the signature just below the frame.
  const gap = innerHeight*.025;
  const frameHeight = tennis.video.parentElement.offsetHeight;
  const roomBelow = copy.offsetTop - heading.offsetHeight*small - gap;
  const centre = Math.min(innerHeight/2,roomBelow - frameHeight/2);
  featureShift = centre - tennis.section.offsetHeight/2;
  signatureShift = centre + frameHeight/2 + gap - signatureTop;
  // Fit the 4:5 film in the viewport, keeping a white margin on every side.
  const focusHeight = Math.min(landing.clientHeight*.82,landing.clientWidth*.88*5/4);
  driveScale = focusHeight / Math.max(1,drive.clientHeight);
  driveShift = landing.clientHeight/2 - drive.parentElement.offsetTop - drive.offsetTop - drive.clientHeight/2;
  photoFrames = measureRoadTrip(signatureTop);
  cafeOffsets = cafeItems.map(item=>({
    x:landing.clientWidth/2 - item.offsetLeft - item.offsetWidth/2,
    y:signatureTop + heading.offsetHeight*small/2 - item.offsetTop - item.offsetHeight/2
  }));
  measurePisa(signatureTop,heading.offsetHeight*small);
  measureScenes(signatureTop,heading.offsetHeight*small);
  measureClosing(signatureTop,heading.offsetHeight*small);
  zoomable.forEach(frameClip);
  drawn = -1;
  schedule();
}
function schedule() {
  if (!frame && !document.hidden) frame = requestAnimationFrame(paint);
}
function advance(direction) {
  if (selected) {selectClip(null); return;}
  const gallery = scrollableGallery(direction);
  if (gallery) {
    scrollGallery(gallery,direction*.53*streamHeight);
    return;
  }
  if (finaleTarget || finaleTime || (stops[stage] === streamStop && direction > 0 && scrollTarget >= scrollLimit)) {
    // Stop at each composition, even with residual trackpad momentum.
    if ((finaleTarget-finaleTime)*direction > 0) return;
    const next = direction > 0 ? finaleStops.find(t=>t>finaleTime)
      : finaleStops.findLast(t=>t<finaleTime);
    if (next === undefined) return;
    finaleTarget = next;
    for (const panel of closing) {
      if (panel.start === next || panel.stop === next) panel.prepare();
    }
    schedule();
    return;
  }
  const next = clamp(stage+direction,0,stops.length-1);
  if (next === stage) return;
  stage = next;
  if (stops[stage] === streamStop) roadstarFilm.preload = "metadata";
  if (stops[stage] === cafeStop) {
    for (const {video} of scenes.slice(0,4)) video.preload = "metadata";
  }
  if (stops[stage] === group) skateFilm.preload = "metadata";
  if (stops[stage] === skateStop) christmas.video.preload = "metadata";
  if (stops[stage] === christmasStop) tennis.video.preload = "metadata";
  if (stops[stage] === photosStop) drive.preload = "auto";
  if (stops[stage] === mountainStop) pisaFilm.preload = "metadata";
  if (stops[stage] === pisaStop) cafeFilm.preload = "metadata";
  if (stops[stage] === roadStop) {
    for (const clip of mountainClips) clip.preload = "metadata";
  }
  if (stage === 1 && time === 0 && !reduced.matches) {
    for (const clip of clips) clip.preload = "metadata";
  }
  schedule();
}
// Talk has its own player. Keep Home quiet until the dialog closes.
new MutationObserver(()=>{
  if(chatPanel.open) document.querySelectorAll(".home-stage video").forEach(video=>video.pause());
  else syncPlayback(true);
}).observe(chatPanel,{attributes:true,attributeFilter:["open"]});
function syncPlayback(force = false) {
  if(chatPanel.open) return;
  if (force) syncFinale();
  // Hold the outgoing frame until it has left the viewport.
  christmas.sync();
  tennis.sync();
  const roadHidden = time >= roadEnd;
  if (time >= roadStop && time <= roadFocus && !document.hidden) {
    if (drive.paused) drive.play().catch(()=>{});
  } else if (document.hidden || time < roadStop || roadHidden) {
    if (!drive.paused) drive.pause();
    if ((time <= photosStop || roadHidden) && drive.currentTime > 0) drive.currentTime = 0;
  }
  // The group keeps moving during its exit. On return, wait for the cards
  // to come back into view before starting them again.
  const resume = group + (skateStop-group)*.3;
  function syncClip(video,start,playAt,leaveAt,hideAt) {
    const visible = time >= playAt && time <= leaveAt;
    const hidden = time <= start || time >= hideAt;
    const wasHidden = drawn <= start || drawn >= hideAt;
    const entering = visible && (drawn < playAt || drawn > leaveAt);
    if (!force && !entering && !(hidden && !wasHidden)) return;
    if (video === selected) {
      if (document.hidden) video.pause();
      else if (video.paused) video.play().catch(()=>{});
    } else if (hidden || reduced.matches) {
      if (!video.paused) video.pause();
      if (video.currentTime > 0) video.currentTime = 0;
    } else if (document.hidden) {
      video.pause();
    } else if (visible && video.paused) {
      video.muted = true;
      video.play().catch(()=>{}); // Leave the poster visible if autoplay is blocked.
    }
  }
  clips.forEach((video,i)=>{
    const start = spin + i*stagger;
    syncClip(video,start,start + slide*.7,resume,skateStop);
  });
  syncClip(skateFilm,group,skateStop,skateStop,christmasStop);
  mountainClips.forEach((video,i)=>{
    const start = roadFocus + mountainDelay + i*mountainStagger;
    syncClip(video,start,start + mountainSlide*.78,mountainStop + mountainExit*.4,mountainStop + mountainExit);
  });
  syncClip(pisaFilm,pisaStart,pisaStart+760,pisaStop+280,pisaStop+pisaExit);
  const start = pisaStop + cafeDelay;
  syncClip(cafeFilm,start,start + cafeSlide*.9,cafeStop+280,cafeStop+750);
  if (force) for (const scene of scenes) syncScene(scene);
}
function syncScene({video,visible}) {
  if (chatPanel.open || !visible || document.hidden || (reduced.matches && selected !== video)) {
    if (!video.paused) video.pause();
    if (!visible && video.currentTime) video.currentTime = 0;
  } else if (video.paused) {
    if (video !== selected) video.muted = true;
    video.play().catch(()=>{});
  }
}
function composeMountains() {
  // Both layers have the same origin at the centre of the signature.
  const elapsed = time-roadFocus;
  const shrink = smooth(elapsed/collapseDuration);
  const collapse = elapsed > 0 ? `scale(${1-shrink})` : "";
  roadtrip.style.transform = drive.parentElement.style.transform = collapse;
  const focus = smooth((time-roadStop)/(roadFocus-roadStop));
  const foreground = focus * (1-shrink);
  drive.parentElement.classList.toggle("focused",foreground > 0);
  roadtrip.style.opacity = 1 - .85*focus;
  roadtrip.style.filter = foreground > 0 ? `blur(${foreground*7}px)` : "";
  copy.style.opacity = 1 - foreground;
  heading.inert = copy.inert = foreground > .35 || !!selected;
  mountains.inert = time !== mountainStop;
  const departure = smooth((time-mountainStop)/mountainExit);
  mountains.style.visibility = elapsed > mountainDelay && departure < 1 ? "visible" : "hidden";
  mountainClips.forEach((video,i)=>{
    const side = i ? 1 : -1;
    const t = smooth((elapsed-mountainDelay-i*mountainStagger)/mountainSlide) - departure;
    const arc = Math.sin(t*Math.PI);
    video.parentElement.style.transform = t === 1 ? "none" :
      `translate3d(${side*(1-t)*80}vw,${side*arc*3}dvh,0)
       perspective(1200px) rotateY(${-side*42*(1-t)}deg) rotateZ(${side*arc*4}deg)`;
  });
}
function composePisa() {
  const elapsed=time-pisaStart;
  const departure=time-pisaStop;
  const drop=smooth(elapsed/800);
  const lift=smooth((departure-170)/(pisaExit-170));
  const visible=drop>0 && lift<1;
  pisa.inert=time!==pisaStop;
  pisa.style.visibility=visible?"visible":"hidden";
  if (!finaleTime) heading.style.translate=visible ? `0 ${pisaLayout.shift*(smooth(elapsed/540)-lift)}px` : "";
  if (!visible) return;
  const away=1-drop+lift;
  const stack=`translate3d(0,${-108*away}dvh,0) perspective(1200px) rotateX(${-52*away}deg) rotateZ(${-9*away}deg) scale(${1-.38*away})`;
  pisaFilm.parentElement.style.transform=away ? stack : "none";
  pisaPhotos.forEach((photo,i)=>{
    const {side,x,y,angle}=pisaLayout.prints[i];
    const delay=[530,610,375,455][i];
    const spread=smooth((elapsed-delay)/700)*(1-smooth(departure/490));
    const arc=Math.sin(spread*Math.PI);
    photo.style.transform=`translateY(${pisaLayout.centre}px) ${stack}
      translate3d(${x*spread}px,${(y-pisaLayout.centre)*spread-arc*30}px,0)
      rotateY(${side*arc*26}deg) rotateZ(${angle*spread}deg) scale(${.64+.36*spread})`;
  });
}
function composeCafe() {
  if (!finaleTime && time >= cafeStop) {
    const shift = streamShift*smooth((time-cafeStop)/(streamStop-cafeStop));
    heading.style.translate = shift ? `0 ${shift}px` : "";
  }
  const elapsed = time-pisaStop-cafeDelay;
  const exit = smooth((time-cafeStop)/750);
  cafe.inert = time !== cafeStop;
  cafe.style.visibility = elapsed > 0 && exit < 1 ? "visible" : "hidden";
  cafe.style.transform = exit ? `translate3d(0,${-104*exit}dvh,0)` : "";
  cafeItems.forEach((item,i)=>{
    const t = smooth((elapsed-cafeDelays[i])/cafeSlide);
    const {x,y} = cafeOffsets[i];
    const distance = 1-t;
    item.style.opacity = smooth(t*2.5);
    item.style.transform = t === 1 ? "none" :
      `translate3d(${x*distance}px,${y*distance}px,0)
       perspective(1100px) rotateY(${Math.sign(x)*distance*32}deg)
       rotateX(${Math.sign(y)*distance*18}deg) scale(${t})`;
  });
}
// Rotate a handful of muted previews, giving hover and zoom priority.
let avatarTimer, avatarIndex = 0, hoveredAvatar = null;
function syncAvatars() {
  const active = finaleTime === avatars.stop && !document.hidden && !reduced.matches;
  if (active && !avatarTimer) {
    avatarTimer = setInterval(()=>{
      avatarIndex = (avatarIndex+3)%avatars.videos.length;
      syncAvatars();
    },5200);
  } else if (!active && avatarTimer) {
    clearInterval(avatarTimer);
    avatarTimer = null;
    hoveredAvatar = null;
    avatarIndex = 0;
  }
  avatars.videos.forEach((video,i)=>{
    const preview = (i-avatarIndex+avatars.videos.length)%avatars.videos.length < 3;
    const play = selected ? selected === video : active && (preview || video === hoveredAvatar);
    syncScene({video,visible:play && !avatars.section.inert});
  });
}
for (const video of avatars.videos) {
  video.parentElement.addEventListener("pointerenter",event=>{
    if (event.pointerType === "touch") return;
    hoveredAvatar = video;
    syncAvatars();
  });
  video.parentElement.addEventListener("pointerleave",()=>{
    if (hoveredAvatar === video) hoveredAvatar = null;
    syncAvatars();
  });
}
function syncFinale() {
  if(chatPanel.open) return;
  function syncFilm(video,stop,hidden) {
    if (finaleTime === stop && !document.hidden && (!reduced.matches || selected === video)) {
      if (video.paused) video.play().catch(()=>{});
    } else {
      if (!video.paused) video.pause();
      if (hidden && video.currentTime) video.currentTime = 0;
    }
  }
  syncFilm(roadstarFilm,roadstarStop,roadstar.style.visibility === "hidden");
  for (const panel of [architecture,villas,interview]) {
    for (const video of panel.videos) syncFilm(video,panel.stop,panel.section.style.visibility === "hidden");
  }
  syncAvatars();
}
function composeClosing(panel) {
  const {section,items,start,stop} = panel;
  const elapsed = finaleTime-start;
  const exit = smooth((finaleTime-stop)/790);
  const visible = elapsed > 120 && exit < 1;
  section.inert = finaleTime !== stop;
  section.style.visibility = visible ? "visible" : "hidden";
  if (!visible) return;
  if (panel.prints) return composePrints(panel,elapsed,exit);
  items.forEach((card,i)=>{
    const side = i%2 ? 1 : -1;
    const away = 1-smooth((elapsed-120-i*36)/1000);
    if (!away && !exit) {
      card.style.transform = "none";
      return;
    }
    const turn = away-exit;
    if (panel === avatars) {
      card.style.transform = `translate3d(${side*105*away}vw,${-exit*108}dvh,0)
        perspective(1200px) rotateY(${-side*away*52}deg) rotateX(${exit*32}deg)`;
    } else {
      const tilt = panel === architecture ? 42 : 25;
      card.style.transform = `translate3d(0,${turn*108}dvh,0) perspective(1300px)
        rotateX(${-tilt*turn}deg) scale(${1-.19*Math.abs(turn)})`;
    }
  });
}
function composeFinale() {
  const enter = smooth((finaleTime-200)/(roadstarStop-200));
  const roadExit = smooth((finaleTime-roadstarStop)/790);
  const roadTilt = 1-enter-roadExit;
  roadstar.inert = finaleTime !== roadstarStop;
  roadstar.style.visibility = enter > 0 && roadExit < 1 ? "visible" : "hidden";
  roadstarFilm.parentElement.style.transform = roadTilt === 0 ? "none" :
    `translate3d(0,${roadTilt*106}dvh,0) perspective(1200px) rotateX(${-31*roadTilt}deg) scale(${1-.18*Math.abs(roadTilt)})`;
  let shift = lerp(streamShift,roadstarShift,enter);
  for (const panel of closing) {
    composeClosing(panel);
    shift = lerp(shift,panel.shift,smooth((finaleTime-panel.start)/(panel.stop-panel.start)));
  }
  const outro = (finaleTime-lifestyle.stop)/(contactStop-lifestyle.stop);
  const grow = smooth((outro-.24)/.64);
  const reveal = smooth((outro-.61)/.39);
  heading.style.translate = enter || streamShift ? `0 ${lerp(shift,contactShift,grow)}px` : "";
  if (enter) heading.style.transform = `translateY(${rise*(1-grow)}px) scale(${lerp(small,1,grow)})`;
  contactLink.inert = finaleTime !== contactStop;
  contactLink.style.visibility = reveal ? "visible" : "hidden";
  contactLink.style.opacity = reveal;
  contactLink.style.transform = `translateY(${(1-reveal)*18}px)`;
  syncFinale();
}
function composeScenes() {
  const entry = clamp((time-cafeStop)/(streamStop-cafeStop));
  const exit = smooth(finaleTime/810);
  const scroll = Math.max(0,(time-streamStop)/1000)+exit*1.1;
  stream.style.visibility = entry > 0 && exit < 1 ? "visible" : "hidden";
  stream.inert = entry < 1 || finaleTime > 0;
  for (const scene of scenes) {
    const {card,side,top,height,tilt,video} = scene;
    const rise = 1-smooth((entry-.13-side*.07)/(.8+side*.07));
    const y = top + rise*1.07 - scroll;
    const bottom = y+height;
    const visible = y < 1 && bottom > 0;
    if (scene.visible !== visible) {
      scene.visible = visible;
      syncScene(scene);
    }
    card.style.visibility = visible ? "visible" : "hidden";
    card.inert = (selected && selected !== video) || bottom < .05 || y > .95;
    if (!visible) continue;
    const edge = smooth((Math.abs(y+height/2-.5)-.24)/.54);
    const angle = y+height/2 > .5 ? -1 : 1;
    card.style.setProperty("--scene-y",y*streamHeight+"px");
    card.style.setProperty("--bend",`perspective(1100px) rotateX(${angle*edge*29}deg)
      rotateZ(${tilt*edge}deg) scale(${1-edge*.12})`);
  }
}
function compose() {
  if (drawn === time) return;
  const enter = time-spin;
  films.style.visibility = enter > 0 && time < skateStop ? "visible" : "hidden";
  syncPlayback();
  if (time > cafeStop || drawn > cafeStop || drawn < 0) composeScenes();
  if (time > streamStop && drawn >= streamStop) { drawn = time; return; }
  films.inert = time !== group;
  if (time > roadStop || drawn > roadStop || drawn < 0) composeMountains();
  if (time > mountainStop || drawn > mountainStop || drawn < 0) composePisa();
  if (time > pisaStop || drawn > pisaStop || drawn < 0) composeCafe();
  if (time > group || drawn > group || drawn < 0) {
    const skateEntry = smooth((time-group)/(skateStop-group));
    const christmasEntry = smooth((time-skateStop)/(christmasStop-skateStop));
    const progress = smooth((time-christmasStop)/(featureStop-christmasStop));
    const turn = 1-skateEntry-christmasEntry;
    skate.inert = time !== skateStop;
    skate.style.visibility = time > group && time < christmasStop ? "visible" : "hidden";
    skateFilm.parentElement.style.transform = turn === 0 ? "none" :
      `translate3d(0,${turn*106}dvh,0) perspective(1300px) rotateX(${-30*turn}deg) scale(${1-.18*Math.abs(turn)})`;
    const photosPhase = clamp((time-featureStop)/(photosStop-featureStop));
    const centred = progress * (1-smooth(photosPhase));
    const roadPhase = clamp((time-photosStop)/(roadStop-photosStop));
    const exit = smooth(roadPhase/.84);
    const christmasCentre = christmasEntry*(1-progress);
    christmas.position(christmasEntry,christmasCentre,progress);
    tennis.position(progress,centred,exit);
    films.style.transform = skateEntry ? `translate3d(0,${-100*skateEntry}dvh,0) scale(${1-.06*Math.sin(skateEntry*Math.PI)})` : "";
    const shift = skateEntry*(1-christmasEntry)*skateShift + (christmasCentre+centred)*signatureShift;
    heading.style.transform = `translateY(${rise+shift}px) scale(${small})`;
    roadtrip.style.visibility = photosPhase > 0 && time < roadEnd ? "visible" : "hidden";
    const expand = smooth(roadPhase);
    stills.forEach((photo,i)=>{
      const lift = smooth((photosPhase-photoDelays[i])/.82);
      const up = smooth((roadPhase-photoDelays[i]*.6)/.84);
      const {start,end} = photoFrames[i];
      const left = lerp(start.x,end.x,expand);
      const top = lerp(start.y,end.y,up);
      const scale = lerp(start.height/end.height,1,expand);
      photo.style.transform = `translate3d(${left}px,calc(${(1-lift)*100}dvh + ${top}px),0)
        perspective(1000px) rotateX(${-12*Math.sin((lift+up)*Math.PI)}deg) scale(${scale})`;
    });
    const arrival = smooth((roadPhase-.32)/.68);
    drive.style.visibility = arrival > 0 && time < roadEnd ? "visible" : "hidden";
    const zoom = smooth((time-roadStop)/(roadFocus-roadStop));
    drive.style.transform = zoom > 0
      ? `translate3d(0,${zoom*driveShift}px,0) scale(${lerp(1,driveScale,zoom)})`
      : `translate3d(0,${(1-arrival)*105}%,0) perspective(1000px) rotateX(${-10*Math.sin(arrival*Math.PI)}deg)`;
    if (time > group && drawn >= group) { drawn = time; return; }
  }
  const shrink = smooth(enter/600);
  heading.style.transform = `translateY(${rise*shrink}px) scale(${lerp(1,small,shrink)})`;
  if (enter > 0) clips.forEach((clip,i)=>{
    const side = i%2 ? 1 : -1;
    const t = clamp((enter-i*stagger)/slide);
    const away = (1-t)**4*(1+4*t);
    const arc = Math.sin(Math.PI*away);
    clip.parentElement.style.transform = `translate3d(${side*away*55}vw,${side*arc*3}vh,0)
      perspective(950px) rotateY(${-side*away*48}deg) rotateZ(${side*arc*6}deg)`;
  });
  drawn = time;
}
function paint(now) {
  frame = 0;
  const dt = Math.min(now-last,64);
  last = now;
  const goal = stops[stage] + scrollTarget*1000;
  if (reduced.matches) time = goal;
  else if (time >= streamStop && goal >= streamStop) {
    time = Math.abs(goal-time) < .5 ? goal : lerp(time,goal,1-Math.exp(-dt/105));
  } else time += clamp(goal-time,-dt,dt);
  let movingPrints = false;
  for (const panel of galleries) {
    const delta = panel.target-panel.progress;
    if (!delta) continue;
    panel.progress = reduced.matches || Math.abs(delta)*panel.limit < .0005
      ? panel.target : lerp(panel.progress,panel.target,1-Math.exp(-dt/105));
    movingPrints = true;
  }
  const previousFinale = finaleTime;
  if (reduced.matches) finaleTime = finaleTarget;
  else if (time >= goal-10 || finaleTime) finaleTime += clamp(finaleTarget-finaleTime,-dt,dt);
  const updateFinale = (previousFinale !== finaleTime || drawn < 0) && (finaleTime || previousFinale);
  if (previousFinale !== finaleTime && drawn === time && Math.min(previousFinale,finaleTime) < roadstarStop) composeScenes();
  compose();
  if (updateFinale) {
    composeFinale();
  } else if (movingPrints) {
    for (const panel of galleries) {
      if (panel.stop === finaleTime) composePrints(panel, panel.stop-panel.start, 0);
    }
  }
  const ease = 1 - Math.exp(-dt/110);
  x = lerp(x,targetX,ease);
  y = lerp(y,targetY,ease);
  const turn = reduced.matches ? 0 : smooth(time/spin);
  const {ctx,width,height} = surface(signature,Math.min(2,2000/Math.max(1,signature.clientWidth)));
  const ready = sculpture?.signature(ctx,width,height,0,0,
    reduced.matches ? 0 : now*.00086, x, reduced.matches ? -2 : y+.25, turn);
  signatureButton.classList.toggle("sculpted",!!ready);
  signatureButton.style.transform = ready ? "" : `perspective(1000px) rotateX(${-360*turn}deg)`;
  if (movingPrints || time !== goal || finaleTime !== finaleTarget || (ready && !reduced.matches)) schedule();
}

// Home has no native scroll. Report the last scene actually rendered, not queued input.
// Each stop and each long gallery occupy one step regardless of the viewport size.
function homeReadingPosition() {
  const opening = ["Inicio","Firma","Destacados","Skate","Navidad","Tenis","Road Trip · fotos",
    "Road Trip","Road Trip · ampliado","Mountain Films","Pisa","City Café","Escenas"];
  const ending = ["Roadstar","Hotel","Arquitectura · fotos","Villas","Podcast","Avatares","Lifestyle","Contacto"];
  const last = stops.length-1;
  let step = stops.findLastIndex(stop=>time>=stop);
  let section = opening[step];
  if (step === last) {
    step += scrollLimit>0 ? clamp((time-streamStop)/(scrollLimit*1000)) : 1;
    const reached = finaleStops.findLastIndex(stop=>finaleTime>=stop);
    step += reached;
    if (reached) section = ending[reached-1];
    for (const panel of galleries) {
      if (finaleTime>panel.stop) step++;
      else if (finaleTime===panel.stop) step += panel.limit ? panel.progress : 1;
    }
  }
  const total = last+1+ending.length+galleries.length;
  return {percent:finaleTime===contactStop ? 100 : Math.min(99,Math.floor(100*step/total)),section};
}

// A single gesture stays inside its gallery, including trackpad inertia.
function scrollableGallery(direction) {
  if (selected || finaleTime !== finaleTarget) return null;
  if (!finaleTime && stops[stage] === streamStop) {
    return (direction > 0 ? scrollTarget < scrollLimit : scrollTarget > 0) ? stream : null;
  }
  return galleries.find(panel=>panel.stop === finaleTime && panel.limit > 0 &&
    (direction > 0 ? panel.target < 1 : panel.target > 0));
}
function scrollGallery(panel,distance) {
  if (panel === stream) scrollTarget = clamp(scrollTarget+distance/streamHeight,0,scrollLimit);
  else panel.target = clamp(panel.target+distance/(panel.height*panel.limit));
  schedule();
}
// Group trackpad momentum into the gesture that started it.
let wheelAt = -Infinity, accumulated = 0, consumed = false, scrolling = false;
window.addEventListener("wheel",event=>{
  if (chatPanel.open || !menu.inert) return;
  if (event.ctrlKey || !event.deltaY || Math.abs(event.deltaX)>Math.abs(event.deltaY)) return;
  event.preventDefault();
  const now = performance.now();
  if (now-wheelAt > 165 || Math.sign(event.deltaY)!==Math.sign(accumulated)) {
    consumed = false;
    scrolling = scrollableGallery(event.deltaY);
    accumulated = 0;
  }
  wheelAt = now;
  const delta = event.deltaY * (event.deltaMode === 1 ? 32 : event.deltaMode === 2 ? streamHeight : 1);
  accumulated += delta;
  if (scrolling && !selected) {
    scrollGallery(scrolling,clamp(delta,-.65*streamHeight,.65*streamHeight));
    return;
  }
  if (!consumed && Math.abs(accumulated)>=8) {
    consumed = true;
    const direction = Math.sign(accumulated);
    const target = stops[stage];
    // Let each Road Trip beat settle before another wheel burst can skip it.
    // A turn in the opposite direction can still reverse the movement.
    if (((target >= skateStop && target <= roadStop) || target === pisaStop) && (target-time)*direction > 0) return;
    advance(direction);
  }
},{passive:false});

let startY = null, draggingGallery = null;
window.addEventListener("touchstart",event=>{
  draggingGallery = null;
  startY = !chatPanel.open && menu.inert && event.touches.length===1 ? event.touches[0].clientY : null;
},{passive:true});
window.addEventListener("touchmove",event=>{
  if (chatPanel.open || startY===null || event.touches.length!==1) return;
  const distance = startY-event.touches[0].clientY;
  if (!draggingGallery && Math.abs(distance)>5) draggingGallery = scrollableGallery(distance);
  if (draggingGallery) {
    startY = event.touches[0].clientY;
    scrollGallery(draggingGallery,distance);
    return;
  }
  if (Math.abs(distance)>32) {
    advance(Math.sign(distance));
    startY = null;
  }
},{passive:true});
window.addEventListener("keydown",event=>{
  if (chatPanel.open || !menu.inert || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.repeat) return;
  if (event.key==="Escape" && selected) {selectClip(null);return;}
  if (event.key===" " && event.target.closest("button")) return;
  if (["ArrowDown","PageDown"," "].includes(event.key)) advance(event.shiftKey?-1:1);
  else if (["ArrowUp","PageUp"].includes(event.key)) advance(-1);
  else return;
  event.preventDefault();
});
window.addEventListener("pointermove",event=>{
  targetX = event.clientX/innerWidth;
  targetY = event.clientY/innerHeight;
},{passive:true});
window.addEventListener("resize",measure);
new ResizeObserver(measure).observe(copy);
document.addEventListener("visibilitychange",()=>{syncPlayback(true); schedule();});
reduced.addEventListener("change",()=>{syncPlayback(true); schedule();});
measure();
