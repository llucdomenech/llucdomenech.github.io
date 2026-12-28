"use strict";

// Reuse the same masters and covers as Home and the project archive.
function categoryGroups(page) {
  const item=slug=>collection.find(project=>project.slug===slug);
  const media=id=>projects.get(id).media;
  const film=({film,poster,title,slug},ratio=9/16)=>({...film,poster,title,ratio,id:slug==="sequence-01"?"gta-wild":slug});
  const opening=(file,title,ratio,version="")=>({
    id:file,type:"video",src:"assets/media/"+file+".mp4"+version,poster:"assets/opening/"+file+".jpg"+version,title,ratio
  });
  const group=(layout,assets,title="",id="")=>({layout,assets,title,id});
  switch(page) {
    case "films":
      return [
        group("portraits",["wild-technologic","bicifocus","roadstar"].map(slug=>film(item(slug)))),
        group("cinema",[
          opening("wild-skate","Wild — NOC*FFEE Skate",4/3,"?v=2"),
          opening("wild-navidad","Wild — Christmas",16/9)
        ]),
        group("portraits",["sequence-01","the-next-human"]
          .map(slug=>film(item(slug))).concat(opening("wild-nocoffee","Wild — NOC*FFEE",3/4))),
        group("pair",item("mountain-films").scenes.map(scene=>film(scene)),"Mountain Films","mountain")
      ];
    case "animation": {
      const [cover,cat]=media("motion-studies");
      return [
        group("cinema",[
          opening("wild-tenis","Wild — Tenis",16/9),
          opening("la-hora-roja","La hora roja",16/9)
        ]),
        group("pair",[
          {...cat,id:"character-study",poster:cover.src,title:"Character Study",ratio:9/16},
          opening("hola-manu","Hola, soy Manu",9/16)
        ]),
        group("cinema",[film(item("player-config"),16/9)])
      ];
    }
    case "sessions": {
      const [chocolate,windowShot,driver,roadside,drive]=media("roadtrip");
      const [pisa,...kit]=item("pisa").assets;
      const cafe=item("stills");
      const [ice,box,counter,pour,portrait,seat]=cafe.assets.filter(a=>a.type==="image");
      return [
        group("shoot",[windowShot,{...drive,poster:"assets/opening/roadtrip.jpg",ratio:4/5},chocolate,roadside,driver],"Road Trip","road-trip"),
        group("shoot",[...media("desert"),media("orbit-stills")[4]],"Desert","desert"),
        group("shoot",[kit[2],{...pisa,poster:"assets/opening/pisa-film.jpg",ratio:9/16},...kit.filter((_,i)=>i!==2)],"Pisa Sporting Club","pisa"),
        group("shoot",[portrait,{...cafe.film,poster:"assets/opening/cafe-film.jpg",ratio:4/3},pour,box,counter,seat,ice],"City Café","city-cafe")
      ];
    }
    case "architecture": {
      const architecture=item("architecture");
      const [flight,...rest]=architecture.assets;
      const comparison=rest.findIndex(a=>a.type==="video");
      const [,forestFilm,poster]=media("real-estate");
      const studies=media("architectural-studies");
      // The terrace and interior also occur in the villa selection.
      const exterior=studies.filter((a,i)=>a.type==="image" && i!==1 && i!==6);
      return [
        group("cinema",[{...flight,poster:architecture.poster}]),
        group("spaces",rest.slice(0,comparison)),
        group("comparison",rest.slice(comparison,comparison+2),"","comparison"),
        group("cinema",[{...forestFilm,poster:poster.src,ratio:16/9,description:"Forest villa fly-through"}]),
        group("spaces",[poster,...rest.slice(comparison+2),...exterior,
          {...studies[9],poster:studies[7].src,ratio:9/16,description:"Forest villa detail"}])
      ];
    }
    case "avatars":
      return [group("portraits",[item("podcast"),...item("avatar").scenes].map(scene=>film(scene)))];
  }
}

function buildCategory(root,page) {
  const groups=categoryGroups(page);
  const header=root.querySelector("header");
  const links=make("nav","category-links",header);
  site.attr(links,"aria-label","Collections");
  for(const [id,title] of Object.entries(categories)) {
    const link=make("a","",links);
    link.href=id+".html";
    site.text(link,title);
    if(id===page) link.setAttribute("aria-current","page");
  }
  const viewer=make("dialog","screening",document.body);
  const close=make("button","",viewer);
  site.text(close,"Close ×");
  close.onclick=()=>viewer.close();
  const player=make("video","",viewer);
  player.controls=player.playsInline=true;
  viewer.addEventListener("click",event=>{if(event.target===viewer) viewer.close();});
  let opener;
  viewer.addEventListener("close",()=>{
    player.pause();
    player.removeAttribute("src");
    player.load();
    root.inert=false;
    opener.focus({preventScroll:true});
    playback.sync();
    schedule();
  });
  function screen(asset,label,host) {
    opener=host;
    player.style.setProperty("--ratio",host.style.getPropertyValue("--ratio"));
    root.inert=true;
    playback.sync();
    viewer.setAttribute("aria-label",label);
    player.setAttribute("aria-label",label);
    player.poster=asset.poster;
    player.onloadedmetadata=()=>player.style.setProperty("--ratio",player.videoWidth/player.videoHeight);
    player.src=asset.src;
    player.muted=document.querySelector("footer [data-sound]").getAttribute("aria-pressed")!=="true";
    viewer.showModal();
    player.play().catch(()=>{}); // Native controls remain available.
  }
  const jump=page==="sessions" && make("nav","shoot-links",root);
  if(jump) site.attr(jump,"aria-label","Sessions");
  let number=0;
  for(const {layout,assets,title,id} of groups) {
    const section=make(title?"section":"div","category-group "+layout,root);
    if(id) section.id=id;
    if(title) {
      site.attr(section,"aria-label",title);
      if(jump) {
        const link=make("a","",jump);
        link.href="#"+id;
        site.text(link,()=>site.translate(title)+" ↓");
      }
    }
    const grid=make("div","category-grid",section);
    for(const asset of assets) {
      const card=make("figure","category-card",grid);
      if(asset.id) card.id=asset.id;
      const isFilm=asset.type==="video";
      const label=asset.title || asset.description || title || asset.label;
      const host=make(isFilm?"button":"div","category-media",card);
      host.style.setProperty("--ratio",asset.ratio || (layout==="spaces"?3/2:id==="pisa"?2/3:3/4));
      if(asset.id==="hola-manu") host.id="cruz-dia-0"; // Preserve links to the previous cut.
      if(isFilm) {
        site.attr(host,"aria-label",()=>site.choose("Watch ","Ver ")+site.translate(label));
        const clip=playback.attach(host,asset.src,label,asset.poster);
        clip.classList.add("with-poster");
        clip.addEventListener("playing",schedule);
        host.onclick=()=>screen(asset,site.translate(label),host);
      } else {
        const img=make("img","",host);
        site.attr(img,"alt",()=>[title,asset.label].filter(Boolean).map(s=>site.translate(s)).join(" — "));
        img.loading="lazy";
        img.decoding="async";
        img.src=asset.src;
      }
      if(asset.title) {
        const caption=make("figcaption","",card);
        make("span","",caption).textContent=String(++number).padStart(2,"0");
        site.text(make("strong","",caption),asset.title);
      }
    }
  }
  const ids=Object.keys(categories);
  const next=ids[ids.indexOf(page)+1];
  const end=make("a","category-next",root);
  end.href=(next||"index")+".html";
  site.text(end,()=>site.translate(categories[next]||"Home")+" ↗");
}
