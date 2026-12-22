// The model selects a key. Only the portfolio supplies destinations and labels.
export const destinations={
  about:["About","about.html"],
  films:["Films","films.html"],
  snow:["Wild Technologic","films.html#wild-technologic"],
  bike:["BICIFOCUS","films.html#bicifocus"],
  roadstar:["Roadstar","films.html#roadstar"],
  gta:["GTA Wild","films.html#gta-wild"],
  human:["The Next Human","films.html#the-next-human"],
  nocoffee:["Wild NOC*FFEE","films.html#wild-nocoffee"],
  mountain:["Mountain Films","films.html#mountain"],
  sessions:["Sessions","sessions.html"],
  road:["Road Trip","sessions.html#road-trip"],
  desert:["Desert","sessions.html#desert"],
  pisa:["Pisa Sporting Club","sessions.html#pisa"],
  cafe:["City Café","sessions.html#city-cafe"],
  animation:["Animation","animation.html"],
  tennis:["Wild — Tenis","animation.html#wild-tenis"],
  chase:["La hora roja","animation.html#la-hora-roja"],
  player:["Player Config","animation.html#player-config"],
  cat:["Character Study","animation.html#character-study"],
  cruz:["Hola, soy Manu","animation.html#hola-manu"],
  architecture:["Architecture","architecture.html"],
  comparison:["Blender","architecture.html#comparison"],
  avatars:["Avatars","avatars.html"],
  process:["Process","process.html"],
  snowProcess:["Process · Wild Snowboard","process.html#snowboard"],
  bikeProduct:["BICIFOCUS · Product","process.html#bicifocus-2"],
  bikeProcess:["Process · BICIFOCUS","process.html#bicifocus"],
  chaseProcess:["Process · La hora roja","process.html#la-hora-roja"],
  carlaProcess:["Carla · Voice","process.html#carla-3"],
  carlaCuts:["Carla · Cuts","process.html#carla-4"],
  carlaClips:["Carla · Clips","process.html#carla-5"],
  carlaEdit:["Carla · Edit","process.html#carla-6"]
};

// A page can contain several distinct films. These identifiers select the
// actual gallery assets, independently of the link to the project page.
export const gallerySources={
  wildTechnologic:["snow"], bicifocus:["bike"], downhillPOV:["mountain","video","Downhill POV"],
  alpineChess:["mountain","video","Alpine Chess"], roadstar:["roadstar"], gtaWild:["gta"],
  nextHuman:["human"], wildNocoffee:["nocoffee"],
  wildTenis:["tennis"], laHoraRoja:["chase"], playerConfig:["player"], characterStudy:["cat"], holaManu:["cruz"],
  cityCafeFilm:["cafe","video"], cityCafePhotos:["cafe","image"],
  roadTripFilm:["road","video"], roadTripPhotos:["road","image"],
  pisaFilm:["pisa","video"], pisaPhotos:["pisa","image"], desertPhotos:["desert","image"],
  hotelFlight:["architecture","video","Hotel Guadalpín"], hotelPhotos:["architecture","image","Hotel Guadalpín"],
  blenderComparison:["comparison","video","Blender / Villa"], villaTour:["comparison","video","Villa"],
  forestVilla:["architecture","video","Villa"], villaPhotos:["architecture","image","Villa"],
  ...Object.fromEntries(["Podcast","Carla","Host","Creative","Athlete","Fighter","Italian","Runner",
    "Traveller","AI Influencer Content","Charito 01","Charito 02","Charito 03","Charito 04"].map(title=>[title.replaceAll(" ",""),["avatars","video",title]])),
  ...Object.fromEntries(["snowProcess","bikeProduct","bikeProcess","chaseProcess","carlaProcess",
    "carlaCuts","carlaClips","carlaEdit"].map(key=>[key,[key]]))
};

export const emailPattern=/[^\s@<>(),;:]+@[^\s@<>(),;:]+\.[^\s@<>(),;:.!?]+/u;
export const phonePattern=/\+?\d(?:[ ().-]*\d){6,14}/;
export function isSafeReply(text) {
  if(typeof text!=="string" || !text.trim() || text.length>380) return false;
  // Do allow durations, aspect ratios, quantities and 3D.
  return !phonePattern.test(text) &&
    !/soy lluc|soc (en )?lluc|i('m| am|’m) lluc|https?:|www\.|@|[€$£¥]|\b(euros?|dollars?|d[oó]lares|usd|eur|gbp|sent|forwarded|enviado|enviat|reservado|booked)\b|\d\s*(元|円)|\d[.,]?\d*\s*(?:por hora|per hour|\/h\b)|\*\*/i.test(text);
}

export const clean=text=>text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");

const projectNames={
    mountain:/downhill pov|alpine chess|mountain films/,
    bike:/\bbicifocus\b/,gta:/\bgta wild\b/,snow:/wild technologic/,roadstar:/\broadstar\b/,
    human:/the next human/,nocoffee:/noc\*?ffee|nocoffee/,road:/road ?trip/,
    desert:/\bdesert\b|\bdesierto\b/,cafe:/city caf|cafe city/,pisa:/\bpisa\b/,cruz:/\bmanu\b|cruz\s*[—–-]?\s*dia 0/,
    tennis:/\btennis\b|\btenis\b|テニス|网球/,chase:/la hora roja/,cat:/character study/,player:/player config/
};

export function projectMentions(text){
  const q=clean(text);
  return Object.keys(projectNames).filter(key=>projectNames[key].test(q))
    .sort((a,b)=>q.search(projectNames[a])-q.search(projectNames[b]));
}
export function namedProject(text) {
  return projectMentions(text)[0]||"";
}

// Keep the opening brief and the most recent complete exchanges. No shared session.
export const maxTurns=49, maxContextChars=6000;
export function contextTurns(turns){
  // An agency often introduces itself before sharing the actual brief.
  const first=turns.slice(0,Math.min(6,turns.length-1));
  const recent=turns.slice(-1);
  let length=first.join("").length+recent[0].length;
  for(let i=turns.length-3;i>=first.length && recent.length+first.length<maxTurns;i-=2){
    length+=turns[i].length+turns[i+1].length;
    if(length>maxContextChars) break;
    recent.unshift(turns[i],turns[i+1]);
  }
  return [...first,...recent];
}

// Only infer a channel from the visitor's preference, never a project
// mention of a phone screen, or the assistant's own contact options.
export function replyChannel(q,previous=""){
  if(/\b(?:call|phone|llamada|llame|telefon|trucada)\b.*(?:rather than|instead of|en vez de|en lugar de|en comptes de) (?:e-?mail|correo|correu)\b/.test(q)) return "phone";
  if(/\b(?:rather than|instead of|en vez de|en lugar de|en comptes de) (?:a |una )?(?:call\w*|phone|llamada|trucada)\b/.test(q)) return "email";
  const noPhone=/\b(?:nada de llamadas|sin llamadas|no (?:me )?(?:llame\w*|llamadas|truc\w*)|sense trucades|no calls|don.t call|pas d.appel\w*)\b/.test(q);
  const noMail=/\b(?:sin (?:correo|mail)|nada de (?:correo|mail)|no (?:e-?mails?|correo|correu)|sense correu|don.t email)\b/.test(q);
  if(noPhone && noMail) return "";
  if(noPhone) return "email";
  if(noMail) return "phone";
  const email=/\b(?:e-?mail|correo|correu|me escriba|m.escrigui|write to me|courriel)\b|メール|邮箱/.test(q);
  const phone=/\b(?:telefono|telefon|movil|phone|llamada|llamame|me llame|truca\w*|call me|call back|callback|whatsapp|telephone)\b|电话|電話/.test(q);
  if(email && phone) return "";
  if(email) return "email";
  if(phone && !/\b(?:pantalla|screen|video|reel|anuncio|spot)\b/.test(q)) return "phone";
  return previous;
}

// Preserve stated time zones in callback drafts, without copying a whole
// message or inferring the caller's location from the project market.
export function callbackDraft(text,turns,channel){
  if(channel!=="phone" || !text) return text;
  const zone=/\b(?:([A-Z][a-z]+(?: [A-Z][a-z]+)?) (?:local )?time|hora (?:de |d’|d')([A-ZÀ-Þ][a-zà-ÿ]+)|(?:CEST|CET|PST|PDT|GMT|EST|EDT|UTC)(?:[+-]\d{1,2})?)\b/g;
  for(let i=turns.length-2;i>=0;i-=2){
    const match=[...turns[i].matchAll(zone)].at(-1);
    if(!match || /^(what|first|last|next|one|any|this|my|same|our|your|local) /i.test(match[0])) continue;
    const label=match[0];
    if(clean(text).includes(clean(match[1]||match[2]||label)) || text.length+label.length+1>600) return text;
    return text+"\n"+label;
  }
  return text;
}

export const recapRequest=q=>/\b(?:resum\w*|recap|summari[sz]e|summary|que (?:le pasarias|tienes apuntado|tens apuntat|hemos decidido)|what did we agree)\b|要約|总结/.test(q);

export function quickAnswer(q,copy,followup=false,accepted=false) {
  // Intercept only complete, unambiguous intents. A keyword inside a brief
  // ("cómo se llama", "GTA Wild", "modelos de ropa") isn't a request.
  const key=q.replace(/^[¿¡\s]+|[!.,?！。？\s]+$/gu,"");
  if(accepted && /^(?:ya (?:le )?(?:ha llegado|lo ha recibido|lo has enviado)|lo ha leido|se ha enviado|lo has mandado|le ha llegado|li ha arribat|ho ha rebut|did (?:he|lluc) (?:get|read|receive)|did you send|has (?:he|lluc) (?:read|received)|est.ce qu.il a recu|收到了吗|届きましたか)(?: (?:it|the message|the request|mi mensaje|el mensaje|la solicitud))?$/.test(key)) return [copy.accepted];
  if(!followup && /(?:trabaja(?:is)?|colabora|treballa|work|works) (?:lluc )?(?:(?:como |com a |as a )?freelance )?(?:con |amb |with )(?:equipos externos|agencias|agencies|equips externs|external teams)$/.test(key) &&
     !/precio|cuanto|cost|plazo|disponib|ejemplo|show me/.test(key)) return [copy.agency];
  if(/^(hola|hi|hello|hey|bonjour|buenas|bon dia|bona tarda|你好|こんにちは|quien eres|qui ets|who are you|你是谁|誰ですか)$/.test(key)) return [copy.hello];
  if(/^(?:lo dejamos (?:en pausa|aqui|para mas adelante)|lo pensamos|lo pausamos|ho deixem aqui|let.s pause|let.s leave it here|no (?:le )?(?:pases|mandes|envies) nada)(?:[., ]+(?:no (?:le )?(?:pases|mandes|envies) nada|todavia|de momento|por ahora|gracias|thanks|gracies))*$/.test(key)) return [copy.hold];
  if(/^(?:me han hablado del|(?:ponme|ensename|me pones|quiero ver|puedo ver|tienes) el|el) (?:video )?de (?:la )?bici(?:cleta)?(?:[, ]+¿?me lo (?:pones|ensenas))?$/.test(key)) return [copy.bikeChoice,"",false,[]];
  if(/^(thanks|merci|thank you|gracias|gracies|muchas gracias|moltes gracies|谢谢|ありがとう)$/.test(key)) return [copy.thanks];
  if(/^(what does lluc do|que fait lluc|que hace lluc|que fa en lluc|servicios|services|serveis|lluc做什么|llucは何をしていますか)$/.test(key)) return [copy.services];
  if(/^(?:y )?(?:como|donde|com|on|how|where)\b/.test(key) && /(?:te |le |os |us |li )paso|pasar(?:te|os|le)|mand|envi|adjunt|send|attach|share|pujo|penjo/.test(key) && /fotos?|archivos?|arxius?|referencias?|referencies|material|photos?|files?|images?/.test(key)) return [copy.materials,"",true];
  if(/^(ya le ha llegado|ya lo has enviado|lo has mandado|le ha llegado|li ha arribat|ja li ha arribat|did he get it|did you send it|has he received it)$/.test(key)) return [copy.review,"",true];
  if(/^(llamame|call me|truca'm)$/.test(key)) return [copy.callback,"",true];
  if(/^(get in touch|contacter lluc|contact|contacto|contacte|contacta con lluc|quiero hablar con lluc|联系|連絡先|correo|e-?mail|correu)$/.test(key)) return [copy.contact,"",true];
  if(/^(telefono|telefono de lluc|numero de telefono|telefon|phone|phone number|whatsapp|电话|電話番号)$/.test(key)) return [copy.phone,"",true];
  if(followup) return;
  if(/^(precios?|presupuesto|preus?|pressupost|price|pricing|rates|价格|料金)$/.test(key)) return [copy.price,"",true];
  if(/^(plazos?|terminis?|deadline|timeline|納期)$/.test(key)) return [copy.timing,"",true];
  if(/^(show me films|voir les films|films|ver videos|veure videos|查看影片|映像を見る)$/.test(key)) return [copy.films,"films"];
}

// Only attach links grounded in the question or the answer. A follow-up
// about a production brief may not need another portfolio link at all.
export function selectionForReply(keys,q,selected){
  // Identifying a playing film or discussing a guarantee must not seek to zero.
  if(/\b(no me (?:ensenes|muestres) mas|sin mas ejemplos|no more examples|no mes exemples)\b/.test(q)) return [];
  const identify=/\b(como se llama|estoy viendo|tengo abiert[oa]|estoy mirando|que estoy viendo|estic veient|tinc obert[ae]?|what am i watching|which one is playing|what.s playing)\b/.test(q);
  const request=/\b(ensena\w*|muestra\w*|ponme|ponlo|pon|otra vez|vuelve a poner|repite\w*|ver|replay|play|show|watch|see|example\w*|torna a posar|veure|mostra\w*)\b/.test(q);
  if(!request && (identify || (keys.length===1 && keys[0]===selected))) return [];
  if(keys.includes("bikeProcess") && /\b(?:etiqueta|packaging|label|envase|logotipo|caja|caixa)\b/.test(q) &&
     !/\b(?:ciclista|rider|personaje|character)\b/.test(q)) return [...new Set(keys.map(k=>k==="bikeProcess"?"bikeProduct":k))];
  return keys;
}

export function relevantLink(link,q,reply) {
  const text=clean(reply);
  const context=q+" "+text;
  if(/bicifocus/.test(text) && /ficha.{0,20}product|fitxa.{0,20}product|product (?:sheet|continuity)|continuidad.{0,20}(?:product|envase)|continu[iï]tat.{0,20}product/.test(context)) return "bikeProduct";
  if(link==="none") return "";
  if(Object.hasOwn(destinations,link) && destinations[link][1].startsWith("process.html")) return link;
  const title=namedProject(text) || namedProject(q);
  if(link==="bike" && /bicifocus/.test(text)) return "bike";
  if(title) return title;
  if(link==="about" && !/experi|formaci|barcelona|bio|quien es|qui es|who is|trayectoria/.test(q)) return "";
  const evidence={
    about:/about|experi|formaci|barcelona|bio|quien es|qui es|who is|trayectoria/,
    comparison:/blender|villa|building|arquitect|architect|edificio|建筑|建築/,
    architecture:/arquitect|architect|villa|hotel|interior|建筑|建築/,
    avatars:/avatar|podcast|digital presenter|charito|carla|\bugc\b|アバター|数字人|虚拟人/,
    animation:/animac|animat|アニメ|动画/,
    films:/films?|videos?|pelicula|snow|bici|bike|cycling|sport|deport|影片|视频|動画|映像/,
    sessions:/shoot|sesio|session|foto|photo|摄影|写真/,
    mountain:/mountain|montana|descens|downhill|muntanya|山/,
    bike:/\bbici|cycl|bike|自転車|骑行/,
    snow:/snow|nieve|neu\b|滑雪|スノー/,
    gta:/\bgta\b|videojuego/,roadstar:/coches?|cotxes?|car\b|auto/,
    human:/next human/,nocoffee:/noc\*?ffee/,
    cafe:/caf[eè]|coffee|咖啡|コーヒー/,pisa:/sportswear|jersey|equipacio|camiseta|ropa deportiva|roba esportiva|football kit/,
    desert:/desert|desierto|沙漠|砂漠/,road:/road ?trip|viaje|suv/,
    chase:/animales|animals|persecucio|動物|动物/,cat:/gato|gat\b|cat\b|猫/,
    player:/futbolista|footballer|game menu|videojuego|サッカー|足球/,cruz:/cruz|subtit|字幕/
  };
  if(Object.hasOwn(evidence,link) && evidence[link].test(context)) return link;
  if(evidence.avatars.test(context)) return "avatars";
  if(evidence.pisa.test(context)) return "pisa";
  return "";
}

export function businessAnswer(intent,copy,q) {
  if(intent==="unrelated" && copy.redirect) return [copy.redirect];
  if(intent==="contact" && copy.contact) {
    if(/(lo |se lo )?puedes (enviar|mandar|pasar) tu|lo pots enviar tu|can you (send|forward)|(?:ya|has|he).{0,18}(envi|mand|lleg|recibi)|le (ha )?lleg|lo ha recibido|li ha arribat|ja (li|ho)|already|did you|have you|did he get|has he received|s.ha enviat|已经|送信済/.test(q)) return [copy.review,"",true];
    if(copy.materials && /foto|photo|archiv|arxiu|adjunt|material|referenc|fichier|files?\b|images?|attach|素材|文件|写真|資料/.test(q)) return [copy.materials,"",true];
    if(/llamame|me llame|truca|call me|callback|回电|折り返し/.test(q)) return [copy.callback,"",true];
    if(!/\b(?:e-?)?mail|correo|correu|邮箱|メール/.test(q) && /telefon|numero|phone|movil|whatsapp|电话|電話/.test(q)) return [copy.phone,"",true];
    return [copy.contact,"",true];
  }
  if(intent==="both" && copy.both) return [copy.both,"",true];
  if(intent==="timing" && copy.timing) return [copy.timing,"",true];
  if(intent==="quote" && copy.price) return [copy.price,"",true];
}

function safeScope(text){
  if(!isSafeReply(text)) return false;
  const q=clean(text).replace(/\b[23]d\b/g,"");
  return /lluc/i.test(text) && !/\b(?:te lo garantizo|cuesta|costara|cobra|cobraria|saldria por|te lo entrega|puede entregarlo|puede tenerlo|esta libre|llega seguro|llegamos|prometido|will deliver|can deliver|will cost|charges|booked|guarantee|pot lliurar|ho tindras|et costara)\b/.test(q) &&
    !/\d|\b(?:mil|miles|cien|cientos|hundred|thousand|hundreds|mille|garantizado|garantit|guaranteed|confirmed|confirmado|confirmat|reservad[ao]|disponible|available|seguro que|sin problema|sin duda|por supuesto)\b|cientos\b|cents\b|\b(?:euros?|dollars?|dolares|libras|pounds?|pesos?|yen|yuan)\b|[円元万千百]/u.test(q);
}

export function presentAnswer(data,copy,q) {
  const {intent,link}=data;
  // Drop only trailing, unsolicited offers after a complete answer.
  const reply=typeof data.reply==="string" ? data.reply.replace(/([.!?;])\s+(?:si quieres|si quiere|si vols|if you want|if you’d like|if you'd like),?\s+[^.!?]*[.!?]?$/i,(_,p)=>p===";"?".":p).trim() : data.reply;
  // Keep the tailored production explanation, but never display proposed rates
  // or commitments. Fall back to the reviewed localized text if in doubt.
  if(["timing","quote","both"].includes(intent) && safeScope(reply)) return [reply,"",true];
  const fixed=businessAnswer(intent,copy,q);
  if(fixed) return fixed;
  if(!isSafeReply(reply)) return null;
  return [reply,relevantLink(link,q,reply),["contact","timing","quote","both"].includes(intent)];
}
