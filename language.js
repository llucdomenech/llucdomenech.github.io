"use strict";

// Keep the media, scroll choreography and chat alive when the language changes.
const site = (() => {
  const key="llukis-language";
  const valid=value=>value==="es" || value==="en";
  function saved(){
    try { return localStorage.getItem(key); } catch { return null; }
  }
  function remember(value){
    try { localStorage.setItem(key,value); } catch {}
  }
  const requested=new URL(location.href).searchParams.get("lang");
  const preference=saved();
  let lang=valid(requested)?requested:valid(preference)?preference:/^es\b/i.test(navigator.language)?"es":"en";
  if(valid(requested)) remember(lang);
  document.documentElement.lang=lang;

  const labels={
    "Wild — Christmas":"Wild — Navidad",
    AI:"IA",Home:"Inicio",Films:"Vídeos",Animation:"Animación",Sessions:"Sesiones",Architecture:"Arquitectura",
    Avatars:"Avatares",Process:"Proceso",About:"Sobre mí",Talk:"Hablemos",Project:"Proyecto",
    Menu:"Menú","Main navigation":"Menú principal",Language:"Idioma",Collections:"Categorías",
    "Lluc Domenech home":"Lluc Domenech, inicio","Llukis — View projects":"Llukis — Ver proyectos",
    "Featured projects":"Proyectos destacados","View projects":"Ver proyectos","Back to Home":"Volver al inicio",
    "Close ×":"Cerrar ×","Resume motion":"Reanudar animaciones","Pause motion":"Pausar animaciones",
    "Enable sound":"Activar sonido",Mute:"Silenciar",Sound:"Sonido",Scenes:"Escenas",
    "Back to start ↑":"Volver al inicio ↑","Next film ↓":"Siguiente vídeo ↓",
    "Final cut":"Montaje final","In the film":"En el vídeo","Final mix":"Mezcla final",
    "Voices & ambience":"Voces y ambiente","Graphic effects":"Sonido de los gráficos",
    "Brand close":"Cierre de marca",Take:"Toma",Graphics:"Gráficos",
    "Original dialogue":"Diálogo original","10 dialogue cuts":"10 cortes de voz","Voice guides":"Guías de voz",
    "Generated take ↘":"Toma generada ↘","Play a track ↓":"Elige una pista ↓",
    "Off-camera question":"Pregunta en off","Carla’s reply":"Respuesta de Carla",
    "Production breakdown":"Cómo se hizo","Production stages":"Etapas de producción",
    "Watch film ↗":"Ver vídeo ↗","Scroll ↓":"Sigue bajando ↓","Full view":"Vista ampliada",
    "Enable JavaScript to view the interactive process.":"Activa JavaScript para explorar el proceso paso a paso.",
    "Creative direction":"Dirección creativa","Digital production":"Producción digital",
    "Ask about my work":"Pregunta por mis proyectos",
    "Lluc’s assistant":"Asistente de Lluc","Minimize chat":"Minimizar chat",Conversation:"Conversación",
    "Message Lluc’s assistant":"Escribe al asistente de Lluc","Send message":"Enviar mensaje",
    "City Café film":"Vídeo de City Café","Wild in Flow — Short scenes":"Wild in Flow — Escenas breves",
    "Hotel and villa photography":"Fotografía de hoteles y villas","Villa films":"Vídeos de villas",
    "Wild — Mountain Films":"Wild — Vídeos de montaña","Mountain Films":"Vídeos de montaña",
    "Character Study":"Estudio de personaje","Lifestyle Product Shoot":"Producto y estilo de vida",
    "Film & stills":"Vídeo y fotografía","Film & campaign":"Vídeo y campaña",Film:"Vídeo",Stills:"Fotografía",
    Creative:"Creativo",Athlete:"Atleta",Fighter:"Luchadora",Italian:"Italiano",Runner:"Corredor",Traveller:"Viajero",Host:"Presentador",
    "Wild chocolate in the desert":"Chocolate Wild en el desierto","Desert encounter":"Encuentro en el desierto",
    "Gas station":"Gasolinera",Treadmill:"Cinta de correr",Boxing:"Boxeo","Vending Machine":"Máquina expendedora",
    "Track Run":"Carrera en pista","Corner Store":"Tienda de barrio","Beach Kiosk":"Quiosco de playa","Coastal Run":"Carrera junto al mar",
    "Process · Wild Snowboard":"Proceso · Wild Snowboard","BICIFOCUS · Product":"BICIFOCUS · Producto",
    "Process · BICIFOCUS":"Proceso · BICIFOCUS","Process · La hora roja":"Proceso · La hora roja",
    "Carla · Voice":"Carla · Voz","Carla · Cuts":"Carla · Cortes","Carla · Clips":"Carla · Tomas","Carla · Edit":"Carla · Montaje",
    "Man leaning through the car window":"Un chico se asoma por la ventanilla del coche",
    "Woman holding a piece of Wild chocolate":"Una chica enseña una onza de chocolate Wild",
    "Roadside stop beside the 4×4":"Parada en el camino junto al todoterreno",
    "Wild chocolate in the glove compartment":"Chocolate Wild en la guantera",
    "Pisa shirts beside a red car in Tuscany":"Camisetas del Pisa junto a un coche rojo en la Toscana",
    "Pisa shirt in the piazza":"Camiseta del Pisa en la plaza","Aperitivo in Pisa":"Aperitivo en Pisa",
    "Pisa kit under the arch by the tower":"Equipación del Pisa bajo el arco, junto a la torre",
    "Woman in sunglasses holding a coffee cup":"Una mujer con gafas de sol sostiene un vaso de café",
    "Wild coffee pouches in a cooler":"Sobres de café Wild en una nevera portátil",
    "Cyclist preparing an iced coffee":"Ciclista preparando un café con hielo",
    "Cyclist at the café table":"Ciclista en la mesa de la cafetería",
    "Wild drinks on ice":"Bebidas Wild entre cubitos de hielo",
    "Woman seated beside two iced coffees":"Una mujer sentada junto a dos cafés con hielo",
    "The hotel façade seen from the sea":"La fachada del hotel vista desde el mar",
    "Sun loungers and parasols seen from above":"Vista aérea de las tumbonas y sombrillas",
    "The curved bar beside the pool":"La barra curva junto a la piscina",
    "Sunlight through the timber pergola":"La luz se filtra por la pérgola de madera",
    "A suite overlooking the gardens":"Suite con vistas al jardín",
    "Bedside lamp and scalloped headboard":"Lámpara de noche y cabecero ondulado",
    "The restaurant at dusk":"El restaurante al atardecer","The marble bar at night":"La barra de mármol de noche",
    "Reflections in the pool after dark":"Reflejos nocturnos en la piscina",
    "Blender and final footage side by side":"Comparativa del modelo de Blender y el vídeo final",
    "Finished villa walkthrough":"Recorrido por la villa terminada","Forest villa fly-through":"Vuelo por la villa del bosque",
    "Forest villa detail":"Detalle de la villa del bosque",
    "Red house on a snowy mountainside":"Casa roja en una ladera nevada",
    "Circular fireplace beneath a red spiral staircase":"Chimenea circular bajo una escalera de caracol roja",
    "Bedroom overlooking the snow-covered forest":"Dormitorio con vistas al bosque nevado",
    "Garage beneath a red metal façade":"Garaje bajo una fachada de metal rojo",
    "Indoor pool overlooking the ski slopes":"Piscina cubierta con vistas a las pistas de esquí",
    "Lakeside house at the foot of Mount Fuji":"Casa junto al lago a los pies del monte Fuji",
    "Two classic cars under a timber roof":"Dos coches clásicos bajo una cubierta de madera",
    "Lakeside living room with a suspended fireplace":"Salón junto al lago con chimenea suspendida",
    "Dining table facing Mount Fuji":"Comedor con vistas al monte Fuji",
    "Tatami room with a low table set for tea":"Sala de tatami con la mesa preparada para el té",
    "Stone bath overlooking the lake":"Baño de piedra con vistas al lago",
    "Snow on the rooftops above the lake":"Tejados nevados sobre el lago",
    "Lluc Domenech — Sports, automotive, fashion and animation reel":"Lluc Domenech — Selección de deporte, motor, moda y animación",
    "Under the arch":"Bajo el arco","Tuscan road":"Carretera de la Toscana",Piazza:"Plaza","Tower portrait":"Retrato junto a la torre",
    Balcony:"Balcón","Architectural study":"Estudio de arquitectura","Architectural interior":"Interior",
    Trackside:"A pie de pista","White tracksuit":"Chándal blanco","Seoul runner":"Corredor en Seúl",
    "Grocery aisle":"Pasillo del supermercado","Desert coffee":"Café en el desierto","Cafe stop":"Pausa para un café",
    "Villa interior":"Interior de la villa","Villa setting":"Entorno de la villa","Villa terrace":"Terraza de la villa",
    "Villa exterior":"Exterior de la villa",Photo:"Foto",Cover:"Portada",Ice:"Hielo"
  };
  // Asset names are lookup keys for the player. Localise only their display labels.
  const aliases={Gasolinera:"Gas station",Foto:"Photo",Portada:"Cover",Hielo:"Ice",
    "villa-arrival-poster":"Villa exterior","villa-interior":"Villa interior","villa-setting":"Villa setting","villa-terrace":"Villa terrace"};
  function translate(value,code=lang){
    if(!value) return "";
    const base=Object.hasOwn(aliases,value)?aliases[value]:value;
    if(code==="es" && Object.hasOwn(labels,base)) return labels[base];
    const numbered=base.match(/^(\d+ - )?(.+?)( · \d+| \d+)?$/);
    if(numbered && (numbered[1]||numbered[3])) return (numbered[1]||"")+translate(numbered[2],code)+(numbered[3]||"");
    return base;
  }
  const choose=(en,es)=>lang==="es"?es:en;
  const bindings=new WeakMap();
  function bind(node,prop,read){
    if(!bindings.has(node)){
      bindings.set(node,new Map());
      node.setAttribute("data-localized","");
    }
    const render=()=>{
      const value=read();
      if(prop==="text") node.textContent=value;
      else if(prop==="prose") setProse(node,value);
      else node.setAttribute(prop,value);
    };
    bindings.get(node).set(prop,render);
    render();
  }
  const getter=(en,es)=>typeof en==="function"?en:()=>es===undefined?translate(en):choose(en,es);
  const text=(node,en,es)=>bind(node,"text",getter(en,es));
  const attr=(node,name,en,es)=>bind(node,name,getter(en,es));
  const prose=(node,en,es)=>bind(node,"prose",getter(en,es));
  const listeners=[];
  function change(code){
    if(!valid(code) || code===lang) return;
    lang=code;
    document.documentElement.lang=lang;
    for(const node of document.querySelectorAll("[data-localized]")) bindings.get(node)?.forEach(render=>render());
    listeners.forEach(render=>render());
  }
  function select(code){
    remember(code);
    const url=new URL(location.href);
    url.searchParams.set("lang",code);
    try { history.replaceState(history.state,"",url); } catch { /* Local file previews can restrict URL changes. */ }
    change(code);
  }
  window.addEventListener("pageshow",event=>{
    if(event.persisted && valid(saved()) && saved()!==lang) select(saved());
  });
  return {get lang(){return lang;},choose,translate,text,attr,prose,select,
    onChange(render){listeners.push(render);render();}};
})();
