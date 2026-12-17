"use strict";

// The in/out points refer to the supplied masters, not the raw takes.
function createProcess(motion) {
  // Each step pairs its English copy with [tab, heading, explanation] in Spanish.
  const films=[
    {id:"snow",hash:"snowboard",name:"Wild Snowboard",duration:33,steps:[
      ["Rider","Character design","I gave the rider amber goggles, green gloves and a black jacket. You can pick him out just as easily in a wide shot of a jump as in a close-up.",
       ["Perfil", "El protagonista", "La máscara ámbar, los guantes verdes y la chaqueta negra te permiten seguir al protagonista incluso cuando pasamos de un primer plano a un salto."],10.6,14.4,["rider"]],
      ["Cast","Seven supporting riders","Each rider in the lift queue has a distinct silhouette and a splash of colour. That leaves our lead in black, easy to spot in the crowd.",
       ["Reparto", "Siete secundarios", "Cada personaje tiene una silueta y un color propios. Así reconoces al protagonista, de negro, hasta en la cola del telesilla."],4,8.35,Array.from({length:7},(_,i)=>"extra"+(i+1))],
      ["Lift","Through the clouds","Watch the red safety bar. It stays put across all three tests as the mountain fades into mist and the snow gives way to clouds.",
       ["Telesilla", "Entre nubes", "En las tres pruebas mantuve fija la barra roja del telesilla. Primero la niebla oculta la montaña y luego la nieve se convierte en una nube."],13.8,17.4,["sky4","sky5","sky6"]],
      ["Snowpark","Mapping the run","I mapped out the course from above, then dropped the camera to snow level to show where the rider takes off and lands.",
       ["Pista", "Trazar el recorrido", "Un plano cenital dibuja el recorrido. A ras de nieve se aprecia dónde despega el protagonista y cómo aterriza."],17.4,29.8,["sky7","sky9","sky10","sky11","sky12","sky8"]],
      ["Edit","From slope to sky","The bustle of the slope gives way to a quiet chairlift ride. A whiteout hides the cut to a snowpark above the clouds.",
       ["Montaje", "De la pista al cielo", "Del bullicio de la pista pasamos al silencio del telesilla. La imagen se funde en blanco y, al despejarse, aparece un parque de saltos sobre las nubes."],0,33]
    ]},
    {id:"bike",hash:"bicifocus",name:"BICIFOCUS",duration:33.26,steps:[
      ["Rider","Designing the cyclist","I used portraits and full-length shots to keep the cyclist recognisable from the city to the hills. Look for the moustache, camouflage top, backpack and leg tattoos.",
       ["Ciclista", "Diseño del ciclista", "Usé retratos y vistas de cuerpo entero para mantener los detalles del ciclista al cambiar de escenario. Fíjate en el bigote, la camiseta de camuflaje, la mochila y los tatuajes."],5.75,10.7,["bike-rider.png"]],
      ["Product","One tin, three views","I worked out how the tin would look closed, sealed and open. The hinge, the fold in the paper and the eight squares of chocolate guided the sequence of close-ups.",
       ["Producto", "Una misma lata", "La lata aparece cerrada, precintada y abierta. La bisagra, el pliegue del papel y las ocho onzas de chocolate marcan el orden de los planos de detalle."],10.7,16.3,["bike-product.png"]],
      ["Worlds","Two landscapes","Crosswalks and yellow taxis give way to rolling green hills. Keeping the handlebars in frame ties the two places together.",
       ["Entorno", "Dos paisajes", "Los pasos de cebra y los taxis amarillos dan paso a colinas verdes. El manillar se mantiene en cuadro y une los dos mundos."],14.8,20.2,["city50","city49","city48"]],
      ["Motion","Testing the transition","In the first test, the camera stays on the tin as the city changes. In the second, we follow the ride across the grass from the wheel, the handlebars and overhead.",
       ["Pruebas", "El cambio de escena", "En la primera prueba, la ciudad cambia alrededor de la lata. En la segunda, seguimos la bici por la hierba desde la rueda, el manillar y el aire."],15.4,28.8,["take3.mp4","take4.mp4"]],
      ["Edit","Breaking out of traffic","The quick cuts through traffic slow down as the cyclist opens the tin. Out in the hills, the shots get wider and the ride takes on a new rhythm.",
       ["Montaje", "Salir del tráfico", "Los cortes rápidos del tráfico se espacian cuando el ciclista abre la lata. Ya en el campo, los planos se abren y el viaje cambia de ritmo."],0,33.26]
    ]},
    {id:"red",hash:"la-hora-roja",name:"La hora roja",duration:26,steps:[
      ["Wolf","The wolf","The shoulders of the suit form a sharp triangle. I drew on front, side and back views to keep that silhouette intact throughout the chase.",
       ["Lobo", "El lobo", "Los hombros del traje dibujan un triángulo. Las vistas de frente, de perfil y de espaldas me ayudan a mantener esa silueta durante la persecución."],2.45,5.4,["cast1"]],
      ["Hare","The hare","The teal jacket stands out against the harbour. As the hare turns, the ears tell us which way the chase is heading.",
       ["Liebre", "La liebre", "La chaqueta verde azulada destaca sobre el fondo del puerto. Cuando la liebre gira, las orejas nos indican hacia dónde va."],4,7.3,["cast2"]],
      ["Gull","The handoff","The gull’s wingtips and orange feet stand out against the red sun. As the chase reaches the water, the gull takes over.",
       ["Gaviota", "El relevo", "Las puntas de las alas y las patas naranjas se recortan contra el sol rojo. Al llegar al agua, la gaviota toma el relevo de la persecución."],7.3,9.8,["cast3"]],
      ["Sound","Sound design","Six lines of dialogue play over the sounds of the boat. Switch tracks to hear the sound effects for the graphics on their own or in the final mix.",
       ["Sonido", "Diseño de sonido", "Seis frases de diálogo sobre el sonido ambiente del barco. Cambia de pista para escuchar los efectos de los gráficos por separado o en la mezcla final."],0,26,"layers"],
      ["Edit","A chase in 26 seconds","A red envelope connects the car, the dock and the boat. I held the wolf and the hare together in one long shot to let the exchange play out.",
       ["Montaje", "26 segundos de persecución", "Un sobre rojo conecta el coche, el muelle y el barco. Un plano largo con el lobo y la liebre juntos deja que la escena respire."],0,26]
    ]},
    {id:"carla",hash:"carla",name:"Carla, Carla",duration:40.25,steps:[
      ["Carla","Designing Carla","I designed Carla and created her Spanish voice separately. Her portrait, white shirt and gold jewellery gave me a visual reference for all four takes.",
       ["Carla", "Diseño del avatar", "Diseñé a Carla y generé su voz en español por separado. Su retrato, la camisa blanca y las joyas doradas sirven de referencia para las cuatro tomas."],5.7,8.46,["portrait"]],
      ["Studio","Matching the set","I started with an empty desk to place the laptop and camera. A reference frame helped me match the lighting on Carla between takes.",
       ["Estudio", "El mismo espacio", "La mesa vacía me sirve para fijar la cámara y el portátil. Con una imagen de referencia, mantengo la misma luz sobre Carla en cada toma."],0,8.46,["set","continuity"]],
      ["Voice","Voice comes first","I generated the question and Carla’s reply before animating her. That gave me time to fine-tune the Spanish pronunciation, rhythm and pauses.",
       ["Voz", "Primero, la voz", "Generé la pregunta y la respuesta de Carla antes de crear el vídeo. Así pude afinar la pronunciación en español, el ritmo y las pausas antes de animarla."],0,8.46,"voice"],
      ["Cuts","Cutting the dialogue","I split the audio at natural pauses. Six excerpts became four voice guides for Carla’s on-camera takes. The other four play over the graphics.",
       ["Cortes", "Cómo dividí el audio", "Corté el diálogo por las pausas naturales. Con seis fragmentos preparé cuatro guías para las tomas de Carla y reservé los otros cuatro para los gráficos."],0,8.46,"cuts"],
      ["Clips","From speech to motion","For each take, I paired a reference frame with a voice guide in Happy Wan. I left six seconds of silence at the start so Carla could listen before answering.",
       ["Tomas", "De la voz al gesto", "En Happy Wan combiné una imagen de referencia y una guía de voz para cada toma. En la primera dejé seis segundos de silencio para que Carla escuchara antes de responder."],0,8.46,"clips"],
      ["Edit","The final cut","I brought back the off-camera question, took the music out of the second take and cut between Carla and four animated graphics. Her voice holds the edit together.",
       ["Edición", "El montaje final", "Recuperé la pregunta en off, quité la música de la segunda toma y alterné los planos de Carla con cuatro gráficos animados. La voz da continuidad al montaje."],0,40.25]
    ]}
  ];
  const root=byId("process"), stage=byId("workspace"), steps=byId("steps");
  const board=byId("board"), copy=byId("explanation"), preview=byId("preview"), video=preview.querySelector("video");
  const dialog=byId("inspect"), viewer=dialog.querySelector("div"), sound=document.querySelector("footer [data-sound]");
  const base="assets/process/", url=name=>base+name+(name.includes(".")?"":".jpg");
  const tracks=fetch(base+"tracks.json").then(r=>r.json()).catch(()=>null);
  const two=n=>String(n).padStart(2,"0");
  const stamp=t=>two(Math.floor(t/60))+":"+two(Math.floor(t%60));
  const selectors=[], path=byId("cables"), signal=path.parentElement;
  let audition=null, voiceData;
  let active=-1, project, step, boardMedia, range, take=[], unmuted=false, stem=null, playhead, strip;
  const count=films.reduce((n,f)=>n+f.steps.length,0);
  root.style.height="calc(100svh + "+(count-1)*63+"svh)";
  const pitch=()=>Math.max(1,(root.offsetHeight-innerHeight)/(count-1));
  let lastPitch=pitch();
  window.addEventListener("resize",()=>{
    if(Math.abs(pitch()-lastPitch)>1 && active>=0){
      lastPitch=pitch();
      window.scrollTo({top:active*lastPitch,behavior:"instant"});
    }
  });
  function go(index) {
    const n=clamp(index,0,count-1);
    history.replaceState(null,"","#"+selectors[n].hash);
    window.scrollTo({top:n*pitch(),behavior:"instant"});
    change(n);
  }
  function fromHash(){
    const n=selectors.findIndex(s=>s.hash===location.hash.slice(1));
    if(n>=0) go(n);
  }
  films.forEach(film=>{
    const start=selectors.length;
    film.steps.forEach((_,j)=>selectors.push({film,j,start,hash:film.hash+(j?"-"+(j+1):"")}));
  });
  const next=byId("next-stage");
  next.replaceChildren();
  const nextWide=make("span","long-label",next);
  const nextShort=make("span","short-label",next);
  next.onclick=()=>go(active===count-1?0:active+1);
  window.addEventListener("hashchange",fromHash);
  document.addEventListener("keydown",e=>{
    if(e.target.matches("input") || dialog.open || !menu.inert || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
    if(["ArrowLeft","ArrowRight"].includes(e.key)) { e.preventDefault(); go(active+(e.key==="ArrowLeft"?-1:1)); }
  });

  // Route the animated paths from the actual board edge to the matching shot.
  function wire(){
    const a=board.getBoundingClientRect(), b=preview.getBoundingClientRect(), box=stage.getBoundingClientRect();
    const mobile=matchMedia("(max-width:760px) and (orientation:portrait)").matches;
    const w=box.width,h=box.height;
    const x0=mobile?a.left-box.left+a.width*.5:a.right-box.left;
    const y0=mobile?a.bottom-box.top:a.top-box.top+a.height*.5;
    const x1=mobile?b.left-box.left+b.width*.5:b.left-box.left;
    const y1=mobile?b.top-box.top:b.top-box.top+b.height*.5;
    const x=(x0+x1)/2,y=(y0+y1)/2;
    signal.style.setProperty("--joint-x",x+"px");
    signal.style.setProperty("--joint-y",y+"px");
    path.setAttribute("viewBox","0 0 "+w+" "+h);
    path.innerHTML=[-1,0,1].map((n,i)=>{
      const ax=x0+(mobile?n*a.width*.28:0),ay=y0+(mobile?0:n*a.height*.31);
      const d=mobile?"M"+ax+" "+ay+" C"+ax+" "+y+" "+x+" "+y0+" "+x+" "+y+" S"+x1+" "+y+" "+x1+" "+y1:
        "M"+ax+" "+ay+" C"+x+" "+ay+" "+(x0+(x-x0)*.46)+" "+y+" "+x+" "+y+" S"+x+" "+y1+" "+x1+" "+y1;
      return '<path d="'+d+'"/><path class="pulse" pathLength="100" style="animation-delay:-'+i*.58+'s" d="'+d+'"/><circle cx="'+ax+'" cy="'+ay+'" r="3"/>';
    }).join("")+'<circle cx="'+x1+'" cy="'+y1+'" r="4"/>';
  }
  const resize=new ResizeObserver(wire);
  resize.observe(board);resize.observe(preview);resize.observe(stage);

  function inspect(file,title) {
    const movie=file.endsWith(".mp4");
    const el=make(movie?"video":"img","",viewer);
    el.src=url(file);
    if(movie){
      el.controls=el.playsInline=true;
      if(file==="carla.mp4"){
        for(const code of ["es","en"]){
          const track=make("track","",el);
          track.kind=code==="es"?"captions":"subtitles";
          track.srclang=code;
          track.label=code==="es"?"Español":"English";
          track.default=code==="en" && site.lang==="en";
          track.src=base+(code==="es"?"carla.vtt":"carla-en.vtt");
        }
      }
    } else el.alt=title;
    dialog.setAttribute("aria-label",title);
    dialog.showModal();
    syncMedia();
    if(movie) el.play().catch(()=>{});
  }
  dialog.querySelector("button").onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target===dialog || e.target===viewer) dialog.close();};
  dialog.onclose=()=>{
    viewer.querySelector("video")?.pause();
    viewer.replaceChildren();
    syncMedia();
  };
  preview.onclick=()=>inspect(project.id+".mp4",project.name);
  function tryPlay(el){
    if(!el.paused) return;
    el.play().catch(err=>{
      if(err.name==="NotAllowedError" && !el.muted) {
        setSound(false);
        if(el===video && motion.allowed() && !dialog.open) video.play().catch(()=>{});
      }
    });
  }
  function setSound(on){
    unmuted=on;
    sound.setAttribute("aria-pressed",String(on));
    for(const prop of ["aria-label","title"]) site.attr(sound,prop,on?"Mute":"Enable sound");
    syncMedia();
  }
  function syncMedia(){
    const playing=motion.allowed() && !dialog.open;
    video.muted=!unmuted || !!stem || !!audition;
    if(audition){
      const source=audition.audio;
      if(playing && unmuted && source.paused) source.play().catch(err=>{
        if(err.name!=="AbortError" && audition?.audio===source) source.onerror?.();
      });
      if(!playing || !unmuted) source.pause();
    }
    for(const media of [video,...take]) {
      if(playing && media.hasAttribute("src")) tryPlay(media);
      else media.pause();
    }
    if(stem){
      if(playing && unmuted) {
        if(Math.abs(stem.currentTime-video.currentTime)>.14) stem.currentTime=video.currentTime;
        tryPlay(stem);
      } else stem.pause();
    }
  }
  sound.onclick=()=>{if(unmuted) stopSource();setSound(!unmuted);};
  motion.listen(syncMedia);
  setSound(false);
  function seek(t) {
    video.currentTime=t;
    if(stem) stem.currentTime=t;
  }
  function tick() {
    if(!range) return;
    const [start,end]=range;
    if(!video.paused && video.currentTime>=end-.035){
      if(audition) video.pause();
      else seek(start);
    }
    const t=video.currentTime;
    byId("timer").textContent=stamp(t)+" / "+stamp(project.duration);
    const pct=clamp(t/project.duration);
    if(playhead) {
      playhead.style.left=pct*100+"%";
      const slider=playhead.nextElementSibling;
      if(!slider.matches(":active")) slider.value=t;
    }
    if(strip) for(const node of strip.children) {
      const current=t>=+node.dataset.start && t<+node.dataset.end;
      node.classList.toggle("current",current);
      if(current && node.dataset.caption && byId("phase").textContent!==site.translate(node.dataset.caption)) site.text(byId("phase"),node.dataset.caption);
    }
    if(stem && !stem.paused && Math.abs(stem.currentTime-t)>.14) stem.currentTime=t;
  }
  video.ontimeupdate=tick;
  video.onended=()=>{seek(range[0]);syncMedia();};
  video.onwaiting=()=>stem?.pause();
  video.onplaying=()=>{if(stem) syncMedia();};

  function waveform(parent,bars){
    const c=make("canvas","wave",parent);
    c.width=bars.length*5;c.height=100;
    const ctx=c.getContext("2d");
    bars.forEach((bar,i)=>ctx.fillRect(i*5,50-bar/2,3,Math.max(2,bar)));
  }
  async function timeline(node,layers){
    const data=await tracks;
    if(!node.isConnected) return;
    if(!data) {site.prose(node,"The timeline couldn’t load. Watch the film to see the complete edit.","No se ha podido cargar la línea de tiempo. Abre el vídeo para ver el montaje completo.");return;}
    const track=data[project.id];
    const stack=make("div","sequence",node);
    if(layers){
      for(const [i,name] of [[2,"Voices & ambience"],[3,"Graphic effects"],[1,"Final mix"]]) {
        const btn=make("button","channel",stack);
        btn.setAttribute("aria-pressed",String(i===1));
        site.text(make("span","",btn),name);
        waveform(btn,data.layers[i-1]);
        btn.onclick=()=>{
          stem?.pause();
          stem=i===1?null:new Audio(base+"layer"+i+".m4a");
          for(const row of stack.children) row.setAttribute("aria-pressed",String(row===btn));
          if(i===3) {
            const bars=data.layers[2];
            seek(Math.max(0,bars.findIndex(v=>v>15)*26/bars.length-.2));
          }
          if(!motion.allowed()) byId("motion-toggle").click();
          setSound(true);
        };
      }
    } else {
      strip=make("div","storyboard",stack);
      track.times.forEach((t,i)=>{
        const btn=make("button","",strip);
        btn.dataset.start=t;btn.dataset.end=track.times[i+1]||project.duration;
        btn.style.flexGrow=btn.dataset.end-t;
        const timeLabel=()=>site.choose("Jump to "+t.toFixed(2)+"s","Ir al segundo "+t.toFixed(2).replace(".",","));
        if(project.id==="carla"){
          btn.dataset.caption=i===8?"Brand close":(i%2?"Graphics ":"Take ")+two(1+Math.floor(i/2));
        }
        const jump=()=>(btn.dataset.caption?site.translate(btn.dataset.caption)+" · ":"")+timeLabel();
        site.attr(btn,"aria-label",jump);
        site.attr(btn,"title",jump);
        const still=make("img","",btn);
        still.src=url(project.id+"-cut"+i);still.alt="";
        btn.onclick=()=>{seek(t);tick();};
      });
      waveform(stack,track.wave);
    }
    playhead=make("div","needle",node);
    const scrub=make("input","scrub",node);
    scrub.type="range";scrub.min=0;scrub.max=project.duration;scrub.step=.01;scrub.value=0;
    site.attr(scrub,"aria-label","Seek in "+project.name,"Avanzar o retroceder en "+project.name);
    scrub.oninput=()=>{seek(+scrub.value);tick();};
    const times=make("div","times",node);
    for(const t of [0,.25,.5,.75,1]) make("span","",times).textContent=stamp(t*project.duration);
    tick();
  }
  // Source dialogue and picture have different timings. Audition one source
  // at a time, keeping the matching passage of the finished film muted.
  const cuts=[
    [0,"¡Carla, Carla!"], [5.96,"Sí. Pero ven…"], [8.46,"Imagínate…"],
    [17.33,"Tú has mirado…"], [19.9,"Pues yo…"], [22.04,"Primero…"],
    [25,"Y luego…"], [29.67,"Así que…"], [33.38,"De esos dos mil…"], [35.17,"¿Cuánto…?"]
  ];
  const guides=[[1,2],[4,5],[7],[9]];
  const guideFor=n=>guides.findIndex(pair=>pair.includes(n));
  const cutEnd=n=>cuts[n]?.[0]??37.75;

  function stopSource(){
    if(!audition) return;
    const {audio,button}=audition;
    audition=null;
    audio.pause();
    audio.ontimeupdate=audio.onended=audio.onerror=null;
    button.setAttribute("aria-pressed","false");
    button.style.removeProperty("--played");
  }
  function listen(button,key,interval,raw){
    const same=audition?.button===button;
    stopSource();
    if(same){setSound(false);return;}
    const audio=new Audio(base+"voice/"+key+".m4a");
    audition={audio,button};
    button.setAttribute("aria-pressed","true");
    range=interval;
    seek(interval[0]);
    if(raw) raw.currentTime=0;
    audio.ontimeupdate=()=>{
      // Only the unedited take has the exact length of its guide.
      if(raw && !raw.paused && Math.abs(raw.currentTime-audio.currentTime)>.18) raw.currentTime=audio.currentTime;
      if(audio.duration) button.style.setProperty("--played",100*audio.currentTime/audio.duration+"%");
    };
    audio.onended=()=>{stopSource();setSound(false);};
    audio.onerror=()=>{
      if(audition?.audio!==audio) return;
      stopSource();setSound(false);
      site.prose(boardMedia.querySelector(".source-title"),"Audio unavailable. Try again.","No se ha podido reproducir el audio. Vuelve a intentarlo.");
    };
    if(!motion.allowed()) byId("motion-toggle").click();
    setSound(true);
  }
  async function speechBoard(node,mode){
    node.classList.add("speech",mode);
    voiceData??=fetch(base+"voice/waves.json").then(r=>r.json()).catch(()=>null);
    const data=await voiceData;
    if(!node.isConnected) return;
    const title=make("div","source-title",node);
    if(!data){site.prose(title,"Audio unavailable. Reload to try again.","Audio no disponible. Recarga la página para volver a intentarlo.");voiceData=null;return;}
    site.text(make("span","",title),{voice:"Original dialogue",cuts:"10 dialogue cuts",clips:"Voice guides"}[mode]);
    site.text(make("span","",title),mode==="clips"?"Generated take ↘":"Play a track ↓");
    const list=make("div","source-list",node);
    const snippets=["Carla!","Yes, but…","Say your company…","You went straight…","I went…","First…","And by law…","So before…","Of that €2,400…","How much…?"];
    function row(key,label,caption,interval){
      const phrase=()=>mode==="cuts"?site.choose(label.slice(0,4)+snippets[Number(key.slice(3))-1],label):site.translate(label);
      const detail=()=>mode==="voice"?site.choose(key==="voice1"?"“Carla! Is it true that…?”":"“Yes. But come here, look at this.”",caption):site.translate(caption);
      const btn=make("button","source-row",list);
      btn.style.setProperty("--i",list.childElementCount-1);
      btn.setAttribute("aria-pressed","false");
      site.attr(btn,"aria-label",()=>site.choose("Play ","Escuchar ")+phrase()+" — "+detail());
      make("i","",btn).setAttribute("aria-hidden","true");
      const line=make("span","source-info",btn);
      site.prose(make("b","",line),phrase);
      site.prose(make("span","",line),detail);
      const wave=make("span","source-wave",btn);
      waveform(wave,data[key].bars);
      if(mode!=="cuts") site.text(make("span","seconds",btn),()=>data[key].time.toFixed(1).replace(".",site.choose(".",","))+"s");
      btn.onclick=()=>listen(btn,key,interval);
      return btn;
    }
    if(mode==="voice"){
      row("voice1","Off-camera question","«¡Carla, Carla! ¿Es verdad que…?»",[0,5.96]);
      row("voice2","Carla’s reply","«Sí. Pero ven, mira esto.»",[5.96,37.75]);
    } else if(mode==="cuts"){
      cuts.forEach(([start,phrase],i)=>{
        const n=i+1,guide=guideFor(n);
        row("cut"+n,two(n)+"  "+phrase,guide<0?"Graphics":"Take "+two(guide+1),[start,cutEnd(n)]);
      });
    } else {
      const expand=make("button","sample raw-take",node);
      const raw=make("video","",expand);
      raw.muted=raw.loop=raw.playsInline=true;
      take.push(raw);
      const tag=make("span","take-tag",expand);
      const choose=i=>{
        const file="voice/raw"+(i+1)+".mp4";
        site.text(tag,"Take "+two(i+1));
        site.attr(expand,"aria-label","Watch original take "+two(i+1),"Ver toma original "+two(i+1));
        expand.onclick=()=>inspect(file,site.choose("Original take ","Toma original ")+two(i+1));
        raw.src=url(file);
        [...list.children].forEach((btn,j)=>btn.classList.toggle("selected",j===i));
      };
      guides.forEach((pair,i)=>{
        const interval=[cuts[pair[0]-1][0],cutEnd(pair.at(-1))];
        const btn=row("guide"+(i+1),pair.map(two).join(" + "),"Take "+two(i+1),interval);
        if(i===0) site.text(make("span","listening",btn.querySelector(".source-info")),"6.2s silent","6,2 s de silencio");
        btn.onclick=()=>{
          if(!btn.classList.contains("selected")) choose(i);
          listen(btn,"guide"+(i+1),interval,raw);
        };
      });
      choose(0);
      syncMedia();
    }
  }
  function composeBoard(sources) {
    for(const clip of take) clip.pause();
    take=[];strip=playhead=null;
    board.replaceChildren();
    boardMedia=make("div","materials",board);
    if(["voice","cuts","clips"].includes(sources)) return speechBoard(boardMedia,sources);
    if(!Array.isArray(sources)){
      boardMedia.classList.add("editor");
      timeline(boardMedia,sources==="layers");
      return;
    }
    boardMedia.dataset.size=sources.length;
    sources.forEach((file,i)=>{
      const btn=make("button","sample",boardMedia);
      const label=()=>project.name+" / "+site.choose(step[1],step[3][1])+(sources.length>1?" "+(i+1):"");
      site.attr(btn,"aria-label",()=>site.choose("Expand ","Ampliar ")+label());
      btn.style.setProperty("--i",i);
      const clip=file.endsWith(".mp4");
      const media=make(clip?"video":"img","",btn);
      if(clip) {
        media.muted=media.loop=media.playsInline=true;
        take.push(media);
      } else site.attr(media,"alt",label);
      media.src=url(file);
      if(!clip && sources.length===1 && motion.allowed()){
        const shutter=make("span","shutter",btn);
        for(let i=0;i<3;i++) make("i","",shutter);
        shutter.lastChild.onanimationend=()=>shutter.remove();
      }
      btn.onclick=()=>inspect(file,label());
    });
  }
  function change(index) {
    if(index===active) return;
    const {film,j,start}=selectors[index];
    const switched=film!==project;
    active=index;project=film;step=film.steps[j];
    if(switched) {
      steps.replaceChildren();
      steps.style.gridTemplateColumns="repeat("+film.steps.length+",minmax(0,1fr))";
      film.steps.forEach(([label],i)=>{
        const btn=make("button","",steps);
        make("sup","",btn).textContent=two(i+1);
        site.text(make("span","",btn),label,film.steps[i][3][0]);
        btn.onclick=()=>go(start+i);
      });
      stage.classList.toggle("wide",film.id==="red");
    }
    [...steps.children].forEach((el,i)=>{
      if(i===j) el.setAttribute("aria-current","step");
      else el.removeAttribute("aria-current");
    });
    const action=index===count-1?"Back to start ↑":j===film.steps.length-1?"Next film ↓":"Scroll ↓";
    site.attr(next,"aria-label",action);
    site.text(nextWide,action);
    site.text(nextShort,index===count-1?"Start ↑":"Next ↓",
      index===count-1?"Inicio ↑":j===film.steps.length-1?"Otro ↓":"Sigue ↓");
    site.text(copy.firstElementChild,step[1],step[3][1]);
    site.prose(copy.lastElementChild,step[2],step[3][2]);
    range=step.slice(4,6);
    if(audition){stopSource();setSound(false);}
    stem?.pause();stem=null;
    composeBoard(step[6]);
    site.text(byId("phase"),j===film.steps.length-1?"Final cut":"In the film");
    site.attr(preview,"aria-label","Watch full film — "+film.name,"Ver vídeo completo — "+film.name);
    video.poster=url(film.id==="carla" && j>=3 ? "carla-cut"+(j===3?1:0) : film.id+(j+1));
    if(switched) video.src=base+film.id+".mp4";
    seek(range[0]);
    video.onloadedmetadata=()=>seek(range[0]);
    if(motion.allowed()){
      const opts={duration:600,easing:"cubic-bezier(.2,.8,.24,1)"};
      copy.animate([{opacity:0,transform:"translateY(14px)"},{opacity:1,transform:"none"}],opts);
      preview.animate([{clipPath:"inset(0 0 98% 0)"},{clipPath:"inset(0)"}],opts);
      signal.querySelector(".spindle").animate([{transform:"scale(.3)"},{transform:"scale(1)"}],opts);
    }
    syncMedia();tick();wire();
  }
  function sync(){
    if(dialog.open) return;
    const p=clamp(window.scrollY/pitch(),0,count-1);
    const n=Math.round(p);
    if(active!==n) {
      if(active>=0 && location.hash) history.replaceState(null,"","#"+selectors[n].hash);
      change(n);
    }
    const lean=motion.allowed()?String(p-n):"0";
    if(stage.style.getPropertyValue("--lean")!==lean) stage.style.setProperty("--lean",lean);
  }
  fromHash();
  sync();
  return {sync};
}
