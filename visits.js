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

  // One event per visible document. No URL parameters, chat content or click tracking.
  function count() {
    if (document.visibilityState !== "visible") return;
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
      window.umami?.track(({website, hostname}) => ({
        website, hostname, referrer, language: site.lang,
        url: location.pathname === "/index.html" ? "/" : location.pathname
      }));
    };
    document.head.append(script);
  }
  document.addEventListener("visibilitychange", count);
  count();
})();
