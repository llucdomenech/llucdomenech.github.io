import {callbackDraft,replyChannel,recapRequest,contextTurns,maxTurns,clean, destinations, emailPattern, phonePattern, businessAnswer, presentAnswer, namedProject, projectMentions, selectionForReply, quickAnswer} from "./chat-guide.js?v=6";

import {transcriptFromLog,contactText} from "./contact-content.js?v=5";
import {createChatGallery} from "./chat-gallery.js?v=7";

(() => {
  const panel=document.getElementById("chat");
  const gallery=createChatGallery(panel,categoryGroups);
  const launch=document.getElementById("chat-launch");
  const feed=panel.querySelector(".chat-scroll");
  const log=feed.querySelector('[role="log"]');
  const starters=feed.querySelector(".chat-starters");
  const pending=feed.querySelector(".chat-pending");
  const form=panel.querySelector(".chat-compose");
  const input=form.querySelector("textarea");
  const send=form.querySelector("button");
  const email=document.querySelector(".landing-contact").getAttribute("href");
  const address=new URL(email).pathname;
  const turns=[];
  // Keep the actual gallery results with their visible reply, independently
  // of model context trimming, active thumbnails and subsequent replays.
  const examplesByReply=new WeakMap();
  const shownMedia=Object.create(null);
  const request=panel.querySelector(".chat-request");
  const field=request.elements.contact;
  const note=request.elements.note;
  const submit=request.querySelector('[type="submit"]');
  const status=request.querySelector(".request-status");
  let lang="en", copy=chatCopy.en, lastLink="";
  const addBrief=request.querySelector(".add-brief");
  let channel="", reviewedSummary="", draftController;
  let mailReady=false, sending=false, accepted=false;
  // Static hosting has no server endpoints. Keep questions and drafts on the device.
  const staticSite=!!document.querySelector('meta[name="portfolio-static"]');
  const capability=staticSite ? Promise.resolve() : fetch("/api/contact",{signal:AbortSignal.timeout(3500)})
    .then(r=>r.ok?r.json():null).then(info=>{mailReady=info?.enabled===true;}).catch(()=>{});

  function resizePanel() {
    const view=window.visualViewport;
    if(!view || !panel.open) return;
    panel.style.setProperty("--keyboard",Math.max(0,innerHeight-view.offsetTop-view.height)+"px");
    panel.style.setProperty("--usable-height",view.height+"px");
  }
  function openChat() {
    if(panel.open) return;
    launch.setAttribute("aria-expanded","true");
    panel.showModal();
    resizePanel();
    const target=panel.querySelector(".chat-thread").inert?panel.querySelector(".gallery-hide"):request.hidden?input:field;
    target.focus({preventScroll:true});
    feed.scrollTop=feed.scrollHeight;
  }
  launch.onclick=openChat;
  document.querySelector("[data-talk]").addEventListener("click",event=>{
    if(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button!==0) return;
    event.preventDefault();
    openChat();
  });
  function openFromLink() {
    if(location.hash!=="#talk") return;
    history.replaceState(history.state,"",location.pathname+location.search);
    openChat();
  }
  window.addEventListener("hashchange",openFromLink);
  openFromLink();
  panel.querySelector("#chat-minimize").onclick=()=>panel.close();
  panel.addEventListener("click",event=>{
    if(event.target!==panel) return;
    const rect=panel.getBoundingClientRect();
    if(event.clientX<rect.left || event.clientX>rect.right || event.clientY<rect.top || event.clientY>rect.bottom) panel.close();
  });
  panel.addEventListener("close",()=>{
    launch.setAttribute("aria-expanded","false");
    launch.focus({preventScroll:true});
  });
  window.visualViewport?.addEventListener("resize",resizePanel);
  window.visualViewport?.addEventListener("scroll",resizePanel);

  function compose() {
    input.style.height="auto";
    input.style.height=input.scrollHeight+"px";
    send.disabled=!input.value.trim() || !pending.hidden;
  }
  input.addEventListener("input",compose);
  input.addEventListener("keydown",event=>{
    if(event.key!=="Enter" || event.shiftKey || event.isComposing) return;
    event.preventDefault();
    if(!send.disabled) form.requestSubmit();
  });
  starters.addEventListener("click",event=>{
    const button=event.target.closest("button");
    if(!button) return;
    input.value=button.textContent;
    compose();
    form.requestSubmit();
  });

  function topic(q) {
    if(/alpine chess|downhill|mountain|montana/.test(q)) return "mountain";
    if(/pisa|sportswear|jersey|equipacion|camiseta|ropa deportiva/.test(q)) return "pisa";
    if(/road ?trip/.test(q)) return "road";
    if(/city caf|caf[eé] city|cafeteria/.test(q)) return "cafe";
    if(/desert|desierto/.test(q)) return "desert";
    if(/建筑|建築|arquitect|architect|villa|hotel|blender|interior/.test(q)) return "architecture";
    if(/アバター|数字人|虚拟人|avatar|podcast|charito|carla|influencer|digital character/.test(q)) return "avatars";
    if(/动画|アニメ|animaci|animat|hora roja|player config|character study|\bcruz\b|gato/.test(q)) return "animation";
    if(/摄影|写真|shoot|sesion|session|foto|photo/.test(q)) return "sessions";
    if(/roadstar|gta wild|bicifocus|wild technologic|snowboard|next human|nocoffee/.test(q)) return "films";
    if(/影片|视频|動画|映像|film|videos?|pelicula|snow|bici|bike|cycling|roadstar|gta|sport|deport|next human|technologic/.test(q)) return "films";
    return "";
  }
  function useLanguage(code) {
    if(!Object.hasOwn(chatCopy,code)) return;
    lang=code;
    copy=chatCopy[code];
    if(staticSite) {
      copy={...copy,review:copy.manual,hello:copy.hello.replace("AI ","")};
      if(code==="es") copy.request="Preparar correo";
      if(code==="en") copy.request="Draft an email";
    }
    gallery.language(code);
    input.placeholder=copy.placeholder;
    pending.firstElementChild.textContent=copy.thinking;
  }
  const greeting=log.firstElementChild;
  site.onChange(()=>{
    useLanguage(site.lang);
    if(!turns.length) setProse(greeting,copy.hello);
    [...starters.children].forEach((el,i)=>{el.textContent=copy.starters[i];});
    for(const button of log.querySelectorAll(".request-button")) button.textContent=copy.request;
    if(!request.hidden) requestLabels();
  });

  function language(raw,q) {
    if(/[ぁ-ヿ]|見積|料金|連絡先|納期|電話番号/.test(raw)) useLanguage("ja");
    else if(/\p{Script=Han}/u.test(raw)) useLanguage("zh");
    else if(/^(?:now )?(?:play|replay|show me|go back to)\b/.test(q)) useLanguage("en");
    else if(/^(?:ara )?(?:torna a|vull tornar a veure)\b/.test(q)) useLanguage("ca");
    else if(/^(?:ahora )?(?:pon|ponme|repite|repiteme|vuelve al|vuelve a poner|vuelve a ponerme)\b/.test(q)) useLanguage("es");
    else if(/\b(bonjour|merci|voir les films|que fait lluc|contacter lluc|combien|coutent?|devis)\b/.test(q)) useLanguage("fr");
    else if(/\b(quin|quina|quins|quines|ets|vull|tens|puc|com|molt|gracies|projectes?|preus?|quant|pressupost|serveis|marques|amb|treballa|treballes|feu|fas|fa|truca|correu|telefon|terminis?|temps|triga|eines|soc|necessito|pots|aixo|em|en lluc|bon dia|bona tarda|contacte|veure)\b/.test(q)) useLanguage("ca");
    else if(/[¿¡ñ]|\b(que|quiero|puedes|presupuesto|cuanto|gracias|donde|como|soy|para|ver|eres|contacto|sesiones|desierto|deporte|animacion|arquitectura|avatares|fotos|cine|peliculas|quien|proyectos?|sobre|me interesa|me gustaria|hay|una|este|tambien|con|del|los|las|llamame|precios?|cuesta|telefono|correo|marcas|plazos?|servicios|necesito|herramientas|buenas)\b/.test(q)) useLanguage("es");
    else if(/\b(hello|hi|what|where|why|which|your|you|can|about|tell|show|start|thanks|project|how|who|i|do|does|the|price|pricing|budget|contact|call|phone|get in touch|services|brands|cost|please|is|need|time|rates|timeline|deadline)\b/.test(q)) useLanguage("en");
    else if(/^hola\b/.test(q) && lang!=="ca") useLanguage("es");
  }
  function fallback(q) {
    const price=/presupuest|pressupost|precio|preu|tarifa|cotiza|cuanto (vale|cobras)|\bcost|cuesta|price|pricing|budget|quote|devis|prix|多少钱|报价|费用|价格|预算|費用|見積|料金|価格|いくら|€|\$/.test(q);
    const time=/plazo|entrega|tardais|termini|triga|lliurament|deadline|timeline|how (fast|long|quick)|turnaround|delivery|delai|多久|交付|納期/.test(q);
    if(price && time) return [copy.both,"",true];
    if(price || time) return [price?copy.price:copy.timing,"",true];
    if(/contact|llamame|me llame|truca|correo|correu|e-?mail|telefon|phone|hablar con|parlar amb|call me|联系|連絡/.test(q)) return businessAnswer("contact",copy,q);
    const id=namedProject(q) || topic(q);
    if(staticSite) {
      if(id==="films") return [copy.films,id];
      if(id && Object.hasOwn(destinations,id)) return [site.translate(destinations[id][0],lang),id];
      return [copy.redirect,"",true];
    }
    return [copy.unavailable,id,true];
  }
  async function answer(q) {
    const instant=gallery.replay(q,lang) || quickAnswer(q,copy,turns.length>1,accepted);
    if(instant) return instant;
    if(staticSite) return fallback(q);
    const viewing=gallery.context();
    try {
      const result=await fetch("/api/chat",{
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({turns:contextTurns(turns),language:lang,gallery:viewing}),signal:AbortSignal.timeout(20000)
      });
      if(result.status===429){
        const seconds=Math.min(60,Math.max(1,Number(result.headers.get("Retry-After"))||5));
        return [copy.rateLimit.replace("{s}",seconds),"",false,[]];
      }
      if(result.ok) {
        const data=await result.json();
        useLanguage(data.language);
        // The local plain-text fallback has no structured routing. Keep
        // commercial questions on the reviewed answers if OpenAI is down.
        if(!data.intent && /presupuest|preu|precio|plazo|cost|deadline|quote|pricing|price|contact|llama(me|r)|me llame|call me|e-?mail/.test(q)) return fallback(q);
        const localized=Object.hasOwn(chatCopy,data.language) ? copy : {};
        const resultText=presentAnswer(data,localized,q);
        if(resultText) {
          if(!data.link && !resultText[1]) resultText[1]=topic(q);
          if(data.intent==="work" && Array.isArray(data.gallery)) resultText[3]=selectionForReply(data.gallery,q,viewing.selected);
          return resultText;
        }
      }
    } catch { /* The guide also works without the model. */ }
    return fallback(q);
  }
  function bubble(value,user=false) {
    const p=document.createElement("p");
    p.dir="auto";
    setProse(p,value);
    if(user) p.className="chat-user";
    log.append(p);
    return p;
  }
  function link(parent,label,href) {
    const a=document.createElement("a");
    a.href=href;
    site.text(a,()=>site.translate(label)+" ↗");
    parent.append(a);
  }
  const scrollBottom=()=>{feed.scrollTop=feed.scrollHeight;};
  function actions(id,contact,reply,q,selection,message) {
    const links=document.createElement("div");
    links.className="chat-links";
    const offered=contact?[]:gallery.offer(links,id,reply,q,lang,selection);
    if(offered.length){
      examplesByReply.set(message,offered.map(item=>item.src));
      for(const item of offered) shownMedia[item.src]=item;
    }else if(Object.hasOwn(destinations,id)){
      link(links,...destinations[id]);
      // Keep the current chat available while the visitor watches a reference.
      links.lastChild.target="_blank";
      links.lastChild.rel="noopener";
    }
    if(contact) {
      log.querySelectorAll(".chat-contact").forEach(group=>group.remove());
      const group=document.createElement("div");
      group.className="chat-contact";
      if(channel!=="phone") link(group,address,email);
      if(channel!=="email") link(group,"+34 664 292 535","tel:+34664292535");
      const button=document.createElement("button");
      button.className="request-button";
      button.textContent=copy.request;
      button.onclick=()=>openRequest();
      group.append(button);
      links.append(group);
    }
    if(links.childElementCount) log.append(links);
  }

  // The visitor reviews the exact callback details. They never enter the AI context.
  function setNote(value){
    note.value=value;
    note.rows=value.length>100?5:2;
    addBrief.hidden=staticSite || !!value || turns.length<4;
  }
  note.addEventListener("input",()=>{addBrief.hidden=staticSite || !!note.value || turns.length<4;});
  // Generate only on request, using the existing redacted chat context.
  // Never send the form inputs or insert a late draft over the visitor's edits.
  addBrief.onclick=async()=>{
    if(note.value || draftController) return;
    const controller=draftController=new AbortController();
    addBrief.disabled=submit.disabled=true;
    addBrief.textContent=copy.thinking;
    try {
      const result=await fetch("/api/chat",{
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({turns:contextTurns([...turns,copy.briefPrompt]),language:lang}),
        signal:AbortSignal.any([controller.signal,AbortSignal.timeout(16000)])
      });
      if(!result.ok) throw Error();
      const data=await result.json();
      if(data.intent!=="work" || !data.reply || data.link!=="none" || data.gallery?.length) throw Error();
      if(!controller.signal.aborted && !note.value){
        setNote(callbackDraft(data.reply,turns,channel));
        setProse(status,mailReady?"":copy.manual);
      }
    } catch {
      if(!controller.signal.aborted) setProse(status,copy.briefError+" "+(mailReady?"":copy.manual));
    } finally {
      if(draftController===controller){
        draftController=undefined;
        addBrief.disabled=submit.disabled=false;
        addBrief.textContent=copy.addBrief;
      }
    }
  };
  function openRequest(contact="",message="") {
    if(sending || !pending.hidden) return;
    field.value=contact;
    if(contact) channel=contact.includes("@")?"email":"phone";
    field.type=channel==="email"?"email":channel==="phone"?"tel":"text";
    addBrief.textContent=copy.addBrief;
    addBrief.disabled=submit.disabled=false;
    setNote(message || callbackDraft(reviewedSummary,turns,channel));
    form.hidden=true;
    request.hidden=false;
    requestLabels();
    field.focus({preventScroll:true});
    scrollBottom();
  }
  function requestLabels(){
    addBrief.textContent=copy.addBrief;
    setProse(request.querySelector(".request-notice"),copy.notice);
    field.previousElementSibling.textContent=channel==="email"?copy.emailField:channel==="phone"?copy.phoneField:copy.field;
    note.previousElementSibling.textContent=copy.note;
    request.querySelector(".cancel-request").textContent=copy.cancel;
    setProse(status,mailReady?"":copy.manual);
    submit.textContent=mailReady?copy.send:copy.draft;
  }
  function closeRequest() {
    request.hidden=true;
    starters.hidden=turns.length>0;
    form.hidden=false;
    input.focus({preventScroll:true});
    scrollBottom();
  }
  request.querySelector(".cancel-request").onclick=()=>{
    draftController?.abort();
    draftController=undefined;
    request.reset();
    closeRequest();
  };
  request.addEventListener("submit",async event=>{
    event.preventDefault();
    if(sending || draftController) return;
    const contact=field.value.trim();
    const details=note.value.trim();
    const isEmail=/^[^\s@<>(),;:]+@[^\s@<>(),;:]+\.[^\s@<>(),;:]+$/u.test(contact);
    if((channel==="phone" && isEmail) || !isEmail && !(/^\+?[\d ()-]+$/.test(contact) && /^\d{7,15}$/.test(contact.replace(/\D/g,"")))) {
      setProse(status,copy.invalid);
      field.focus();
      return;
    }
    const transcript=transcriptFromLog(log,examplesByReply);
    if(!mailReady) {
      const body=contactText(contact,details,transcript,shownMedia,document.baseURI,lang,site.translate);
      location.href=email+"&body="+encodeURIComponent(body);
      setProse(status,copy.manual);
      return;
    }
    accepted=false;
    sending=true;
    for(const control of request.elements) control.disabled=true;
    try {
      const response=await fetch("/api/contact",{
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({contact,note:details,transcript,confirmed:true}),signal:AbortSignal.timeout(30000)
      });
      if(!response.ok || !(await response.json()).accepted) throw new Error();
      request.reset();
      accepted=true;
      reviewedSummary="";
      log.querySelectorAll(".chat-contact").forEach(group=>group.remove());
      bubble(copy.done);
      closeRequest();
    } catch {
      setProse(status,copy.error+" ");
      link(status,address,email);
    } finally {
      sending=false;
      for(const control of request.elements) control.disabled=false;
    }
  });
  form.addEventListener("submit",async event=>{
    event.preventDefault();
    const question=input.value.trim();
    if(!question || !pending.hidden || !request.hidden) return;
    starters.hidden=true;
    const q=clean(question);
    language(question,q.replace(emailPattern,""));
    input.value="";
    const contact=question.match(emailPattern)?.[0] || question.match(phonePattern)?.[0];
    if(contact) {
      pending.hidden=false;
      compose();
      await capability;
      pending.hidden=true;
      compose();
      const details=question.replace(contact,"").trim()
        .replace(/\b(?:a|al|en|at|on|to)\s{2,}/gi,"")
        .replace(/ {2,}/g," ")
        .replace(/\s+(?:al|a|en|at|on|to|is|es|és)\s*[:.,!]?$/i,"")
        .replace(/\s+([,.;!?])/g,"$1");
      openRequest(contact.includes("@")?contact:contact.replaceAll("."," "),details);
      return;
    }

    bubble(question,true);
    // A standalone greeting need not displace the opening brief in long chats.
    if(turns.length===2 && Object.values(chatCopy).some(c=>c.hello===turns[1])) turns.length=0;
    channel=replyChannel(q,channel);
    turns.push(question);
    pending.hidden=false;
    compose();
    input.focus({preventScroll:true});
    scrollBottom();
    const [result]=await Promise.all([answer(q),capability]);
    const [original,id,showContact,selection]=result;
    const reply=channel==="email" && [copy.contact,copy.callback].includes(original)?copy.byEmail:
      channel==="phone" && original===copy.contact?copy.callback:original;
    // Carry only a requested, visible brief into the editable form. Drop it
    // when the visitor changes the project or declines to share a summary.
    if(!showContact){
      reviewedSummary=!reply.includes(copy.rateLimit.split("{s}")[0]) && recapRequest(q) && !id && !selection?.length &&
        ![copy.unavailable,copy.hold,copy.redirect].includes(reply) ? reply : "";
    }else if(/\b(?:sin resumen|sin detalles|no incluyas|sense resum|no summary|do not include|don.t include|solo (?:mi )?(?:correo|telefono))\b/.test(q)) reviewedSummary="";
    if(reply===copy.hello && log.childElementCount===2) log.firstElementChild.remove();
    const message=bubble(reply);
    turns.push(reply);
    if(turns.length>maxTurns+1) turns.splice(6,2);
    pending.hidden=true;
    const wantsLink=/\b(?:pon|ponme|ponlo|ponmelo|otra vez|repite|play|replay|ver|veure|mira|ensena|ensenar|ensename|donde|on|link|enllaç|enlace|pasame|muestra|muestrame|mostrarme|mostrar|ejemplos?|fotos?|videos?|show|watch|where|see|voir|lien)\b|見る|見せ|看|链接/.test(q);
    const mentioned=projectMentions(reply);
    const localOffer=selection===undefined && ((id && (id!==lastLink || wantsLink || id==="avatars")) ||
      mentioned.length>1 || (wantsLink && mentioned.length));
    if(showContact || id==="about" || selection?.length || localOffer) {
      actions(id,showContact,reply,q,selection,message);
    }
    lastLink=id||"";
    compose();
    scrollBottom();
  });
})();
