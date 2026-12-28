"use strict";

(() => {
  const key = "umami.disabled";
  const privacySignal = navigator.globalPrivacyControl === true ||
    [navigator.doNotTrack, window.doNotTrack, navigator.msDoNotTrack].some(value => ["1", "yes", 1].includes(value));
  function excluded() {
    try { return privacySignal || !!localStorage.getItem(key); }
    catch { return true; } // Do not count if the preference cannot be checked.
  }

  // This settings page is never counted, including on first use from a new device.
  if (document.body.dataset.page === "privacy") {
    const status = document.querySelector("#status");
    const button = document.querySelector("#preference");
    const params = new URL(location.href);
    const render = () => {
      button.disabled = privacySignal;
      status.textContent = privacySignal
        ? site.choose("Your browser’s privacy setting blocks analytics.", "La opción de privacidad del navegador bloquea las estadísticas.")
        : excluded() ? site.choose("Visits from this browser are excluded.", "Las visitas de este navegador están excluidas.")
        : site.choose("Visits from this browser count.", "Las visitas de este navegador se cuentan.");
      button.textContent = excluded() ? site.choose("Count my visits", "Contar mis visitas")
        : site.choose("Exclude my visits", "Excluir mis visitas");
    };
    function update(disable) {
      try {
        if (disable) localStorage.setItem(key, "1");
        else localStorage.removeItem(key);
        if (!!localStorage.getItem(key) !== disable) throw Error();
        render();
      } catch {
        status.textContent = site.choose("This browser could not save your preference.", "Este navegador no ha podido guardar tu preferencia.");
        button.disabled = true;
      }
    }
    document.title = site.choose("Privacy", "Privacidad") + " — Lluc Domenech";
    document.querySelector("#back").href = "/?lang=" + site.lang;
    button.onclick = () => update(!excluded());
    window.addEventListener("storage", render);
    window.addEventListener("pageshow", event => { if (event.persisted) render(); });
    if (params.hash === "#excluir") {
      update(true);
      history.replaceState(null, "", params.pathname + params.search);
    } else render();
    return;
  }

  const menu = document.getElementById("menu");
  const link = document.createElement("a");
  link.href = "privacy.html";
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.style.cssText = "font-size:14px;letter-spacing:0;margin-top:12px;padding:5px";
  site.text(link, "Privacy ↗", "Privacidad ↗");
  menu.append(link);

  if (location.origin !== "https://llucdomenech.github.io" || window.top !== window ||
      !document.querySelector('meta[name="portfolio-static"]') || excluded()) return;

  // Only editorial labels from the portfolio may appear in an event. Never use
  // document titles, user text, query strings or chat messages as dimensions.
  function videoTitles() {
    return new Map([
      ["assets/media/about-reel.mp4","Showreel"],
      ["assets/process/snow.mp4","Wild Snowboard"],
      ["assets/process/red.mp4","La hora roja"],
      ["assets/process/bike.mp4","BICIFOCUS"],
      ["assets/process/carla.mp4","Carla, Carla"],
      ["assets/media/wild-technologic.mp4","Wild Technologic"],["assets/media/d35b61027ab1c68f1b7e.mp4","BICIFOCUS"],["assets/media/77707c3fc0455ee7f74a.mp4","Roadstar"],["assets/media/wild-skate.mp4","Wild — NOC*FFEE Skate"],["assets/media/wild-navidad.mp4","Wild — Christmas"],["assets/media/a790323793863480f8e0.mp4","GTA WILD"],["assets/media/2e8c06b9b70297b8e2c8.mp4","The Next Human"],["assets/media/wild-nocoffee.mp4","Wild — NOC*FFEE"],["assets/media/4fcf8505736a08963350.mp4","Alpine Chess"],["assets/media/efc1946763b358d1f186.mp4","Downhill POV"],["assets/media/wild-tenis.mp4","Wild — Tenis"],["assets/media/la-hora-roja.mp4","La hora roja"],["assets/media/d5bab099b91336bbd4db.mp4","Character Study"],["assets/media/hola-manu.mp4","Hola, soy Manu"],["assets/media/eb20506a1e0aa6500fca.mp4","Player Config"],["assets/media/280aa945a60fb892780b.mp4","Road Trip"],["assets/media/e078763441315e3c93a2.mp4","Pisa Sporting Club"],["assets/media/4b8adbf82835069a844b.mp4","City Café"],["assets/guadalpin/hotel.mp4","Hotel Guadalpín"],["assets/media/4676ba8ffcb95f4b1b3a.mp4","Blender and final footage side by side"],["assets/media/c67c52adcfa950fc1c0e.mp4","Finished villa walkthrough"],["assets/media/cca58d3be27ef460a5cb.mp4","Forest villa fly-through"],["assets/media/9b4b552acff535de0823.mp4","Forest villa detail"],["assets/media/cd3369927f220f4c658e.mp4","Podcast"],["assets/media/8d5b891317e31583724f.mp4","Creative"],["assets/media/7b10aaefe7b7a41b51de.mp4","Athlete"],["assets/media/b34cb7243697cb507ff9.mp4","Fighter"],["assets/media/b04d7d7371e0331a7a89.mp4","Italian"],["assets/media/86a880136a6e02f777d6.mp4","Runner"],["assets/media/a98708b8d9b46bc8edc4.mp4","Traveller"],["assets/avatars/host.mp4","Host"],["assets/avatars/carla-11-post.mp4","Charito 01"],["assets/avatars/carla-14-post.mp4","Charito 02"],["assets/avatars/carla-15-post.mp4","Carla"],["assets/avatars/carla-17-post.mp4","Charito 03"],["assets/avatars/carla-18-post.mp4","Charito 04"],["assets/media/next-human-01.mp4","Wild chocolate in the desert"],["assets/media/next-human-02.mp4","Desert encounter"],["assets/media/01b8bcf5dfd6786be572.mp4","Gasolinera"],["assets/media/wild-treadmill.mp4","Treadmill"],["assets/media/wild-boxing.mp4","Boxing"],["assets/media/wild-vending.mp4","Vending Machine"],["assets/media/wild-track-run.mp4","Track Run"],["assets/media/wild-corner-store.mp4","Corner Store"],["assets/media/3fae1a70c12450e3b69b.mp4","Beach Kiosk"],["assets/media/wild-coastal-run.mp4","Coastal Run"]
    ]);
  }

  function measure(send) {
    const page = document.body.dataset.page;
    const titles = videoTitles();
    const playing = new Map();
    const milestones = [25,50,75,100];
    let furthest = {percent:0,section:page==="index" ? "Inicio" : page};
    let active = 0, reported = 0, clock = null;
    let last = performance.now(), interaction = last;
    function progress() {
      if (page==="index" && typeof homeReadingPosition==="function") return homeReadingPosition();
      const distance = document.documentElement.scrollHeight - innerHeight;
      const percent = distance <= 0 ? 0 : scrollY >= distance-1 ? 100 : Math.floor(100*scrollY/distance);
      return {percent,section:page};
    }
    function depth() {
      const current = progress();
      if (current.percent<=furthest.percent) return;
      furthest = current;
      while (milestones.length && milestones[0]<=current.percent) {
        send("Scroll · "+milestones.shift()+"%",{pagina:page,seccion:current.section});
      }
    }
    function report() {
      // Only the delta is additive. totalPagina is the running time for this page.
      const total = Math.round(active/1000);
      if (total<=reported) return;
      send("Tiempo activo",{pagina:page,segundos:total-reported,totalPagina:total,
        avance:furthest.percent,seccion:furthest.section});
      reported = total;
    }
    function reportClip(state) {
      if (state.ms<2000) return;
      const total = Math.round(state.ms/1000);
      if (total<=state.sent) return;
      const prefix = state.expanded ? "Ampliado" : "Vídeo visible";
      send(prefix+" · "+state.title,{pagina:page,video:state.title,segundos:total-state.sent,
        totalTramo:total,modo:state.expanded ? "ampliado" : "en página"});
      state.sent = total;
    }
    function visible(video,dialog,selected) {
      if (video.paused || video.ended || video.seeking || video.readyState<2 ||
          (dialog && !dialog.contains(video)) || (selected && video!==selected)) return false;
      // On Home the button is the visible crop. The source video may extend far beyond it.
      const box = video.closest(".home-films button:not([aria-pressed=true])") || video;
      const rect = box.getBoundingClientRect();
      if (!rect.width || !rect.height || getComputedStyle(video).visibility!=="visible") return false;
      const w = Math.max(0,Math.min(innerWidth,rect.right)-Math.max(0,rect.left));
      const h = Math.max(0,Math.min(innerHeight,rect.bottom)-Math.max(0,rect.top));
      return w*h>=.5*Math.min(innerWidth,rect.width)*Math.min(innerHeight,rect.height);
    }
    function sample() {
      if (excluded()) return disable();
      const now = performance.now();
      const elapsed = now-last;
      last = now;
      // Discard suspended timers instead of crediting a sleeping device.
      const dt = elapsed<=2000 ? elapsed : 0;
      const dialog = document.querySelector("dialog[open]");
      const selected = dialog ? null : document.querySelector(".home-films button[aria-pressed=true] video");
      const seen = new Set();
      let watching = false;
      for (const video of document.querySelectorAll("video")) {
        if (!visible(video,dialog,selected)) continue;
        const src = video.getAttribute("src")?.split("?")[0];
        const take = src?.match(/^assets\/process\/(?:voice\/)?(take|raw)(\d+)\.mp4$/);
        const title = titles.get(src) || (take && (take[1]==="raw" ? "Carla · toma " : "Prueba ")+take[2]);
        if (!title) continue;
        const expanded = !!selected || !!video.closest(".screening,#inspect") ||
          video===document.fullscreenElement || video.webkitDisplayingFullscreen===true;
        if (!expanded && now-interaction>45000) continue;
        seen.add(video);
        const position = video.currentTime;
        let state = playing.get(video);
        if (!state || state.title!==title || state.expanded!==expanded) {
          if (state) reportClip(state);
          state = {title,expanded,position,ms:0,sent:0};
          playing.set(video,state);
        }
        if (position!==state.position) {
          state.ms += dt;
          if (expanded) watching = true;
          if (state.ms-state.sent*1000>=30000) reportClip(state);
        }
        state.position = position;
      }
      for (const [video,state] of playing) {
        if (!seen.has(video)) { reportClip(state); playing.delete(video); }
      }
      if (!watching && now-interaction>45000) { report(); return; }
      active += dt;
      depth();
      if (active-reported*1000>=30000) report();
    }
    function stop() {
      if (clock===null) return;
      clearInterval(clock);
      clock = null;
      if (!excluded()) {
        depth();
        for (const state of playing.values()) reportClip(state);
        report();
      }
      playing.clear();
    }
    function start() {
      if (clock!==null || document.visibilityState!=="visible" || !document.hasFocus() || excluded()) return;
      last = interaction = performance.now();
      clock = setInterval(sample,500);
      sample();
    }
    function disable() {
      stop();
      controller.abort();
    }
    const controller = new AbortController();
    const options = {signal:controller.signal,passive:true,capture:true};
    for (const event of ["pointerdown","pointermove","keydown","touchmove","wheel","scroll"]) {
      window.addEventListener(event,()=>{interaction=performance.now();},options);
    }
    window.addEventListener("storage",()=>{if(excluded()) disable();},options);
    window.addEventListener("pagehide",stop,options);
    window.addEventListener("pageshow",start,options);
    window.addEventListener("focus",start,{signal:controller.signal});
    window.addEventListener("blur",stop,{signal:controller.signal});
    document.addEventListener("visibilitychange",()=>document.hidden ? stop() : start(),options);
    start();
  }

  // One pageview per visible document. Reuse its sanitized fields for all events.
  let loaded = false;
  function count() {
    if (loaded || document.visibilityState !== "visible") return;
    loaded = true;
    document.removeEventListener("visibilitychange", count);
    if (excluded()) return;
    const script = document.createElement("script");
    script.src = "https://cloud.umami.is/script.js";
    script.async = true;
    script.referrerPolicy = "no-referrer";
    script.dataset.websiteId = "e3678d82-c5f5-4553-81ee-6acf13aa3be4";
    script.dataset.autoTrack = "false";
    script.dataset.doNotTrack = "true";
    script.onload = () => {
      if (excluded()) return;
      let referrer = "";
      try {
        const source = new URL(document.referrer);
        if (source.origin !== location.origin && /^https?:$/.test(source.protocol)) referrer = source.origin;
      } catch { /* Direct visit. */ }
      if (!window.umami?.track) return;
      const url = location.pathname === "/index.html" ? "/" : location.pathname;
      function send(name,data) {
        if (excluded()) return;
        window.umami.track(({website,hostname})=>({
          website,hostname,referrer,language:site.lang,url,...(name ? {name,data} : {})
        }));
      }
      send();
      const ready = ()=>{ if (!excluded()) measure(send); };
      if (document.readyState==="loading") {
        document.addEventListener("DOMContentLoaded",ready,{once:true});
      } else ready();
    };
    document.head.append(script);
  }
  document.addEventListener("visibilitychange", count);
  count();
})();
