"use strict";

function createMotion(button) {
  const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const listeners = new Set();
  let paused = preference.matches;
  function refreshPreference() {
    try { paused = (sessionStorage.getItem("portfolio-paused") ?? String(preference.matches)) === "true"; } catch {}
  }
  refreshPreference();

  function allowed() {
    return !paused && !document.hidden;
  }

  function notify() {
    button.setAttribute("aria-pressed", String(paused));
    site.attr(button,"aria-label",paused ? "Resume motion" : "Pause motion");
    button.firstElementChild.textContent = paused ? "▶" : "Ⅱ";
    site.attr(button,"title",paused ? "Resume motion" : "Pause motion");
    document.documentElement.toggleAttribute("data-motion-paused", paused);
    for (const listener of listeners) listener();
  }

  button.addEventListener("click", () => {
    paused = !paused;
    try { sessionStorage.setItem("portfolio-paused",String(paused)); } catch {}
    notify();
  });
  preference.addEventListener("change", (event) => {
    paused = event.matches;
    try { sessionStorage.removeItem("portfolio-paused"); } catch {}
    notify();
  });
  window.addEventListener("pageshow",event=>{
    if(event.persisted) { refreshPreference(); notify(); }
  });
  document.addEventListener("visibilitychange", notify);
  notify();

  return {
    allowed,
    listen(listener) {
      listeners.add(listener);
      listener();
    },
  };
}

// Visibility handles clipping and scrolling; inert marks the active face of a deck or book.
function createInlinePlayback(motion) {
  const clips = new Map();
  const controls = [...document.querySelectorAll("[data-sound]")];
  const silentVideos = new Set(catalog.silentVideos);
  let wanted = true;
  let blocked = false;
  let preferred = null;
  try { wanted = sessionStorage.getItem("portfolio-sound") !== "off"; } catch {}
  function updateControls() {
    for (const control of controls) {
      control.setAttribute("aria-pressed", String(wanted && !blocked));
      const label=wanted && !blocked ? "Mute" : "Enable sound";
      site.attr(control,"title",label);
      site.attr(control,"aria-label",label);
    }
  }
  function setSound(on) {
    wanted = on;
    blocked = false;
    try { sessionStorage.setItem("portfolio-sound", on ? "on" : "off"); } catch {}
    updateControls();
    sync();
  }
  controls.forEach(control => control.addEventListener("click", () => setSound(!wanted || blocked)));
  // A normal navigation gesture can also unlock audio after a browser blocks autoplay.
  document.addEventListener("click", event => {
    if (event.isTrusted && blocked && wanted && !event.target.closest("[data-sound]")) setSound(true);
  }, true);
  updateControls();
  window.addEventListener("pageshow",event=>{
    if(event.persisted) {
      try { setSound(sessionStorage.getItem("portfolio-sound") !== "off"); } catch {}
    }
  });
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const clip = clips.get(entry.target);
      if (clip) clip.visible = entry.isIntersecting && entry.intersectionRatio > 0;
    }
    sync();
  });
  async function play(video) {
    try {
      await video.play();
    } catch (error) {
      if (error.name !== "NotAllowedError" || video.muted) throw error;
      blocked = true;
      updateControls();
      sync();
      await video.play();
    }
  }
  function closestToCentre(videos) {
    if (videos.length < 2) return videos[0];
    let best, nearest = Infinity;
    for (const video of videos) {
      const rect = video.getBoundingClientRect();
      const distance = Math.hypot(rect.left + rect.width / 2 - innerWidth / 2,
        rect.top + rect.height / 2 - innerHeight / 2);
      if (distance < nearest) { nearest = distance; best = video; }
    }
    return best;
  }
  function sync() {
    const active = new Set();
    for (const [video, clip] of clips) {
      if (clip.visible && !video.closest("[inert], [hidden]") && motion.allowed()) active.add(video);
    }
    const audible = [...active].filter(video => !silentVideos.has(clips.get(video).src));
    const soundOn = wanted && !blocked;
    const lead = soundOn
      ? (active.has(preferred) ? preferred : closestToCentre(audible))
      : null;
    // Silence the previous clip before opening the next audio channel.
    for (const video of clips.keys()) if (video !== lead && !video.muted) video.muted = true;
    for (const [video, clip] of clips) {
      const started = active.has(video);
      const unmute = video === lead && video.muted;
      if (unmute) video.muted = false;
      if (clip.active === started && !unmute) continue;
      clip.active = started;
      if (started) {
        if (!video.hasAttribute("src")) video.src = clip.src;
        play(video).catch(() => {});
      } else {
        video.pause();
      }
    }
  }
  function attach(host, src, title, poster) {
    const video = document.createElement("video");
    video.className = "inline-video";
    video.muted = video.defaultMuted = true;
    video.loop = video.playsInline = true;
    video.preload = "none";
    if (poster) video.poster = poster;
    site.attr(video,"aria-label",title);
    video.addEventListener("loadedmetadata", () => {
      if (!video.hidden && video.videoHeight) host.style.setProperty("--ratio",video.videoWidth/video.videoHeight);
    });
    video.addEventListener("playing", () => video.classList.add("playing"));
    function prefer() { preferred = video; sync(); }
    host.addEventListener("pointerenter", event => { if (event.pointerType === "mouse") prefer(); });
    host.addEventListener("pointerdown", prefer);
    host.addEventListener("pointerleave", () => {
      if (preferred === video) { preferred = null; sync(); }
    });
    host.append(video);
    clips.set(video, {src, visible:false, active:false});
    observer.observe(video);
    return video;
  }
  motion.listen(sync);
  return {attach, sync};
}


const clamp = (n, low = 0, high = 1) => Math.min(high, Math.max(low, n));
const smooth = n => { const t = clamp(n); return t*t*(3-2*t); };
const lerp = (a,b,t) => a+(b-a)*t;

function make(tag, className, parent) {
  const node = document.createElement(tag);
  node.className = className;
  parent.append(node);
  return node;
}

// Use integer backing dimensions so the canvas stays aligned with its CSS bounds.
function surface(canvas,ratio=Math.min(devicePixelRatio,1.65)) {
  const ctx=canvas.getContext("2d");
  const width=Math.round(canvas.clientWidth*ratio);
  const height=Math.round(canvas.clientHeight*ratio);
  if(canvas.width!==width || canvas.height!==height) {
    canvas.width=width;
    canvas.height=height;
  }
  ctx.clearRect(0,0,width,height);
  return {ctx,width,height,ratio};
}

// A single projection in viewport coordinates keeps the same curvature across
// the whole page, including gaps. The DOM owns playback and the scroll layout.
function createGalleryLens(schedule) {
  const canvas=make("canvas","gallery-lens",document.body);
  canvas.setAttribute("aria-hidden","true");
  canvas.hidden=true;
  const gl=canvas.getContext("webgl",{alpha:true,antialias:true,depth:false});
  if(!gl) { canvas.remove(); return null; }
  const program=gl.createProgram();
  function shader(type,source) {
    const part=gl.createShader(type);
    gl.shaderSource(part,source);
    gl.compileShader(part);
    gl.attachShader(program,part);
    gl.deleteShader(part);
  }
  const horizontal=.32, clearRadius2=.28, strength=.082;
  shader(gl.VERTEX_SHADER,`
    attribute vec2 uv;
    uniform vec2 viewport;
    uniform vec4 rect;
    uniform float speed, mode;
    varying vec2 tex;

    vec2 projectPage(vec2 page) {
      // One shared optical centre for the entire viewport. The falloff
      // starts outside the reading area and stays continuous across gaps.
      vec2 p=2.*page/viewport-1.;
      float r2=dot(p,p*vec2(${horizontal},1.));
      float rim=clamp((r2-${clearRadius2})/(1.-${clearRadius2}),0.,1.4);
      vec2 q=p*(1.+${strength}*rim*rim);
      float arch=1.-p.x*p.x;
      float lift=1.-smoothstep(.85,1.42,abs(p.y));
      q.y+=speed*lift*(.17*arch-.058);
      q.x+=p.x*abs(speed)*(.105*p.y*p.y-.05);
      // The leading cover bends at the bottom like a turning page.
      if(mode==1.) q.y-=.13*p.x*p.x*uv.y*uv.y;
      return q;
    }
    void main() {
      tex=uv;
      vec2 pos=projectPage(rect.xy+uv*rect.zw);
      gl_Position=vec4(pos*vec2(1.,-1.),0.,1.);
    }`);
  shader(gl.FRAGMENT_SHADER,`
    precision highp float;
    uniform sampler2D frame;
    uniform vec4 crop;
    uniform float speed;
    varying vec2 tex;
    void main() {
      float arch=4.*tex.x*(1.-tex.x);
      // Refraction follows the moving surface, with no sampling outside it.
      vec2 st=tex;
      st.y+=speed*.038*arch*sin(tex.y*6.2831853);
      gl_FragColor=texture2D(frame,crop.xy+st*crop.zw);
    }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) {
    canvas.remove();
    return null;
  }
  gl.useProgram(program);
  const viewport=gl.getUniformLocation(program,"viewport");
  const rect=gl.getUniformLocation(program,"rect");
  const uniforms={};
  for(const key of ["speed","crop","mode"]) uniforms[key]=gl.getUniformLocation(program,key);
  const mesh=[];
  const cols=32, rows=48;
  for(let y=0;y<rows;y++) {
    for(let x=0;x<cols;x++) {
      const l=x/cols,r=(x+1)/cols,t=y/rows,b=(y+1)/rows;
      mesh.push(l,t,l,b,r,t,r,t,l,b,r,b);
    }
  }
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(mesh),gl.STATIC_DRAW);
  const uv=gl.getAttribLocation(program,"uv");
  gl.enableVertexAttribArray(uv);
  gl.vertexAttribPointer(uv,2,gl.FLOAT,false,0,0);
  const posters=new WeakMap();
  const active=new Map();
  // Keep the text selectable and links clickable. Position their native boxes
  // on the same surface, using its local scale at the CSS transform origin.
  let page=null, labels=[], hosts=[];
  function projectText(w,h,speed) {
    for(const node of labels) {
      const top=node.offsetTop-window.scrollY;
      if(top>h || top+node.offsetHeight<0) {
        node.style.translate=node.style.scale="";
        continue;
      }
      // Each film caption follows the lower left corner of the curved frame.
      if(node.matches("figcaption")) {
        const x=2*node.offsetLeft/w-1,y=2*top/h-1;
        const rim=clamp((horizontal*x*x+y*y-clearRadius2)/(1-clearRadius2),0,1.4);
        const gain=strength*rim*rim;
        const lift=1-smooth((Math.abs(y)-.85)/.57);
        const dx=x*(gain+Math.abs(speed)*(.105*y*y-.05));
        const dy=y*gain+speed*lift*(.17*(1-x*x)-.058);
        node.style.translate=(dx*w/2)+"px "+(dy*h/2)+"px";
        continue;
      }
      const x=(2*node.offsetLeft+node.offsetWidth)/w-1;
      const y=(2*top+node.offsetHeight)/h-1;
      const rim=Math.max(0,(horizontal*x*x+y*y-clearRadius2)/(1-clearRadius2));
      const gain=strength*Math.min(1,rim*rim);
      const slope=4*strength*rim/(1-clearRadius2);
      node.style.translate=(x*gain*w/2)+"px "+(y*gain*h/2)+"px";
      // Limit the stretch on small text at the rim.
      node.style.scale=(1+gain+Math.min(.12,slope*horizontal*x*x))+" "+(1+gain+Math.min(.12,slope*y*y));
    }
  }
  function release(host,state) {
    if(state.callback!=null) state.source.cancelVideoFrameCallback(state.callback);
    gl.deleteTexture(state.texture);
    host.classList.remove("bending");
    active.delete(host);
  }
  function reset() {
    if(!page) return;
    active.forEach((state,host)=>release(host,state));
    for(const node of labels) node.style.translate=node.style.scale="";
    page=null;
    labels=hosts=[];
    canvas.hidden=true;
  }
  canvas.addEventListener("webglcontextlost",reset);
  function paint(host,box) {
    const video=host.querySelector("video:not([hidden])");
    const still=host.matches("img")?host:host.querySelector("img");
    let source=video?.readyState>=2 && video.videoWidth ? video : still;
    if(video?.poster && source!==video && !source?.naturalWidth) {
      source=posters.get(video);
      if(!source) {
        source=new Image();
        source.onload=schedule;
        source.src=video.poster;
        posters.set(video,source);
      }
    }
    if(!source || (source!==video && (!source.complete || !source.naturalWidth))) return;
    let state=active.get(host);
    if(!state) {
      state={texture:gl.createTexture(),dirty:true};
      active.set(host,state);
      gl.bindTexture(gl.TEXTURE_2D,state.texture);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    } else gl.bindTexture(gl.TEXTURE_2D,state.texture);
    state.visible=true;
    if(state.dirty || state.source!==source || state.url!==source.currentSrc) {
      if(state.callback!=null) {
        state.source.cancelVideoFrameCallback(state.callback);
        state.callback=null;
      }
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
      state.source=source;
      state.url=source.currentSrc;
      state.dirty=false;
      if(source===video && video.requestVideoFrameCallback) {
        state.callback=video.requestVideoFrameCallback(()=>{
          state.callback=null;
          state.dirty=true;
          schedule();
        });
      } else if(source===video && !video.paused) {
        state.dirty=true;
        schedule();
      }
    }
    // Preserve object-fit:cover and the art-directed focus of each poster.
    const ratio=(source.videoWidth||source.naturalWidth)/(source.videoHeight||source.naturalHeight);
    const fit=(box.width/box.height)/ratio;
    const sx=Math.min(1,fit),sy=Math.min(1,1/fit);
    const hero=host.matches(".project-hero:not(.single-film)");
    const focus=source===video ? .5 :
      parseFloat(still?.style.objectPosition.split(" ")[1] || (hero?36:50))/100;
    gl.uniform4f(uniforms.crop,(1-sx)*.5,(1-sy)*focus,sx,sy);
    gl.uniform1f(uniforms.mode,hero?1:0);
    gl.uniform4f(rect,box.left,box.top,box.width,box.height);
    gl.drawArrays(gl.TRIANGLES,0,mesh.length/2);
    host.classList.add("bending");
  }
  function draw(root,speed) {
    if(gl.isContextLost()) return;
    if(page!==root) {
      reset();
      page=root;
      labels=root.querySelectorAll(".project-meta > *, .return-home, .category-card figcaption");
      hosts=root.querySelectorAll(".project-hero, .gallery figure, .kinetic img, .showreel, .category-media");
    }
    const w=innerWidth,h=innerHeight;
    const scale=Math.min(devicePixelRatio,1.6,2400/Math.max(w,h));
    const width=Math.round(w*scale),height=Math.round(h*scale);
    if(canvas.width!==width||canvas.height!==height) {
      canvas.width=width;
      canvas.height=height;
      gl.viewport(0,0,width,height);
    }
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(viewport,w,h);
    gl.uniform1f(uniforms.speed,speed);
    active.forEach(state=>state.visible=false);
    for(const host of hosts) {
      if(host.hidden) continue;
      const box=host.getBoundingClientRect();
      if(!box.width||!box.height||box.bottom<=0||box.top>=h) continue;
      paint(host,box);
    }
    active.forEach((state,host)=>{if(!state.visible) release(host,state);});
    canvas.hidden=!active.size;
    projectText(w,h,speed);
  }
  return {draw,reset};
}
