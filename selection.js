// Editorial order for the Dazz Creative portfolio.
const selection = [
  {"id": "pisa-campaign", "themes": ["Sport", "Fashion"], "styles": ["Editorial"], "lead": "01 - Under the arch"},
  {"id": "wild-in-flow", "themes": ["Food & drink", "Lifestyle"], "styles": ["Brand film"], "lead": "01 - Beach kiosk"},
  {"id": "player-config", "themes": ["Sport", "Gaming"], "styles": ["Animation"], "lead": "Player Config"},
  {"id": "avatar-italian", "themes": ["People", "Lifestyle"], "styles": ["POV", "Direct to camera"], "lead": "Vídeo"},
  {"id": "product-studies", "themes": ["Food & drink"], "styles": ["Still life", "Studio"], "lead": "Lata"},
  {"id": "real-estate", "themes": ["Architecture"], "styles": ["Cinematic"], "lead": "villa-arrival-film"},
  {"id": "bicifocus", "themes": ["Sport", "Mobility"], "styles": ["POV", "Brand film"], "lead": "Sequence 02 (1)"},
  {"id": "studio-studies", "themes": ["Fashion", "Sport"], "styles": ["Studio", "Lookbook"], "lead": "Foto 01"},
  {"id": "roadtrip", "themes": ["Lifestyle", "Food & drink"], "styles": ["Editorial"], "lead": "Foto 01"},
  {"id": "avatar-fighter", "themes": ["Sport", "People"], "styles": ["Direct to camera"], "lead": "Vídeo"},
  {"id": "desert-spot", "themes": ["Mobility", "Lifestyle"], "styles": ["Cinematic", "Brand film"], "lead": "Vídeo 01"},
  {"id": "agobio", "themes": ["Lifestyle", "People"], "styles": ["Comedy"], "lead": "Agobio en la ofi"},
  {"id": "desert", "themes": ["Sport", "Fashion"], "styles": ["Editorial"], "lead": "Foto 04"},
  {"id": "avatar-runner", "themes": ["Sport", "People"], "styles": ["Direct to camera"], "lead": "Vídeo"},
  {"id": "visual-studies", "themes": ["Fashion", "Product design"], "styles": ["Graphic", "Lookbook"], "lead": "Visual study 01"},
  {"id": "villa-033", "themes": ["Architecture"], "styles": ["Cinematic"], "lead": "Villa-033-diurna-musica-original-comparativa + 3D-720p"},
  {"id": "mountain-films", "themes": ["Sport", "Lifestyle"], "styles": ["POV", "Brand film"], "lead": "Mountain - Alpine chess"},
  {"id": "city-cafe", "themes": ["Lifestyle", "Fashion"], "styles": ["Editorial"], "lead": "Foto 01"},
  {"id": "architectural-studies", "themes": ["Architecture"], "styles": ["Cinematic"], "lead": "Architectural interior 01"},
  {"id": "avatar-creative", "themes": ["People", "Food & drink"], "styles": ["Direct to camera"], "lead": "Vídeo"},
  {"id": "the-next-human", "themes": ["Mobility", "Technology"], "styles": ["Cinematic"], "lead": "Vídeo 01"},
  {"id": "avatar-traveller", "themes": ["People", "Lifestyle"], "styles": ["Direct to camera"], "lead": "Vídeo"},
  {"id": "avatar-athlete", "themes": ["Sport", "People"], "styles": ["Direct to camera"], "lead": "Vídeo"},
  {"id": "lifestyle-studies", "themes": ["Lifestyle", "Fashion"], "styles": ["Editorial"], "lead": "Lifestyle editorial 01"},
  {"id": "motion-studies", "themes": ["Technology", "People"], "styles": ["Animation", "Cinematic"], "lead": "Character animation 01 - Vídeo"},
  {"id": "corner-store", "themes": ["Lifestyle", "Food & drink"], "styles": ["POV"], "lead": "Corner Store"},
  {"id": "fairway", "themes": ["Sport", "Lifestyle"], "styles": ["POV"], "lead": "Fairway"},
  {"id": "campaign-still", "themes": ["Food & drink", "Lifestyle"], "styles": ["Editorial"], "lead": "Foto 01"},
  {"id": "ixian-assets", "themes": ["Technology", "People"], "styles": ["Digital character"], "lead": "about-poster"},
  {"id": "campaign-imagery", "themes": ["Fashion"], "styles": ["Studio", "Lookbook"], "lead": "Campaign 01"},
  {"id": "character-editorial", "themes": ["People", "Sport"], "styles": ["Editorial"], "lead": "Portada"},
  {"id": "distribution", "themes": ["People", "Food & drink"], "styles": ["Direct to camera", "Brand film"], "lead": "Vídeo"}
];

// Shared by the scrolling scenes on Home and the Wild in Flow project.
const wildScenes = [
  ["gasolinera","Gasolinera","01b8bcf5dfd6786be572","opening/gasolinera",29/53],
  ["treadmill","Treadmill","wild-treadmill","opening/wild-treadmill",3/4],
  ["boxing","Boxing","wild-boxing","opening/wild-boxing"],
  ["vending-machine","Vending Machine","wild-vending","opening/wild-vending"],
  ["track-run","Track Run","wild-track-run","opening/wild-track-run",3/4],
  ["corner-store","Corner Store","wild-corner-store","opening/wild-corner-store"],
  ["beach-kiosk","Beach Kiosk","3fae1a70c12450e3b69b","cover-wild-in-flow"],
  ["coastal-run","Coastal Run","wild-coastal-run","opening/wild-coastal-run"]
].map(([slug,title,file,poster,ratio=9/16])=>({
  slug,title,poster,ratio,src:"assets/media/"+file+".mp4"
}));

// Home and the project pages use the same cuts, covers and gallery selections.
function buildPortfolio() {
  const editorial = new Map(selection.map(entry => [entry.id, entry]));
  const projects = new Map(catalog.projects.map(project => [project.id, project]));
  const cover = (project) => project.cover || "assets/cover-" + project.id + ".jpg";

  function leadAsset(project) {
    return project.media.find(asset => asset.label === editorial.get(project.id)?.lead) || project.media[0];
  }

  const media = (id,label) => projects.get(id).media.find(item=>item.label===label);
  const photos = id => projects.get(id).media.filter(item=>item.type==="image");
  function entry(slug,title,category,poster,assets,focus) {
    return {slug,title,category,poster,assets,focus,film:assets.find(asset=>asset.type==="video")};
  }
  function film(slug,title,asset,poster) {
    return entry(slug,title,"Film","assets/"+poster+".jpg",[asset]);
  }
  function series(slug,title,scenes,category="Film · "+scenes.length+" scenes") {
    return {...entry(slug,title,category,scenes[0].poster,scenes.map(scene=>scene.film)),scenes};
  }
  const mac=projects.get("macarrisme-catala");
  const pisa=photos("pisa-campaign");
  const sport=photos("orbit-stills");
  const [trackside,tracksuit,seoul,grocery,coffee,cafe]=sport;
  const [runner,trail,desertPortrait,lowAngle]=photos("desert");
  const [chocolate,windowPortrait,driver,roadside,drive]=projects.get("roadtrip").media;
  const lifestyle=entry("lifestyle-product-shoot","Lifestyle Product Shoot","Film & stills","assets/cover-desert.jpg",[
    trail,desertPortrait,lowAngle,coffee,
    chocolate,roadside,windowPortrait,driver,drive,
    trackside,runner,tracksuit,seoul,grocery,cafe,
    ...photos("campaign-still")
  ]);
  const avatars=catalog.projects.filter(p=>p.category==="Avatars")
    .sort((a,b)=>Number(b.id==="avatar-creative")-Number(a.id==="avatar-creative"))
    .map(p=>entry(p.id,p.title,"Avatar",cover(p),[leadAsset(p)]));
  for(const [id,title,file=id] of [
    ["host","Host"],
    ["wild-day-01","Wild 01"],
    ["wild-day-02","Wild 02"],
    ["wild-day-03","Wild 03"],
    ["charito-03","Carla","carla-17-post"],
    ["charito-04","Charito 04","carla-18-post"]
  ]) {
    const path="assets/avatars/"+file;
    avatars.push(entry("avatar-"+id,title,"Avatar",path+".jpg",[{type:"video",src:path+".mp4"}]));
  }

  const hotelCover="assets/guadalpin/seafront.webp";
  const hotelFilm={type:"video",src:"assets/guadalpin/hotel.mp4",label:"Hotel Guadalpín",ratio:16/9};
  const hotelStills=[
    ["pool","Sun loungers and parasols seen from above"],
    ["pavilion","The curved bar beside the pool"],
    ["terrace","Sunlight through the timber pergola"],
    ["suite","A suite overlooking the gardens"],
    ["bedside","Bedside lamp and scalloped headboard"],
    ["dining","The restaurant at dusk"],
    ["bar","The marble bar at night"],
    ["dusk","Reflections in the pool after dark"]
  ].map(([name,label])=>({type:"image",src:"assets/guadalpin/"+name+".webp",label,ratio:3/2}));
  const villaStills=[
    ["alpine-house",861/1152,"Red house on a snowy mountainside"],
    ["alpine-lounge",861/1152,"Circular fireplace beneath a red spiral staircase"],
    ["alpine-bedroom",861/1152,"Bedroom overlooking the snow-covered forest"],
    ["alpine-garage",861/1152,"Garage beneath a red metal façade"],
    ["alpine-pool",861/1152,"Indoor pool overlooking the ski slopes"],
    ["fuji-house",894/1120,"Lakeside house at the foot of Mount Fuji"],
    ["fuji-carport",4/5,"Two classic cars under a timber roof"],
    ["fuji-lounge",1248/831,"Lakeside living room with a suspended fireplace"],
    ["fuji-dining",4/5,"Dining table facing Mount Fuji"],
    ["fuji-tea",3/2,"Tatami room with a low table set for tea"],
    ["fuji-bath",3/2,"Stone bath overlooking the lake"],
    ["fuji-lake",895/1120,"Snow on the rooftops above the lake"]
  ].map(([file,ratio,label])=>({type:"image",src:"assets/architecture/"+file+".webp",label,ratio}));
  const villa=projects.get("villa-033");
  const architecture=entry("architecture","Architecture","Film & stills",hotelCover,[
    hotelFilm,
    {type:"image",src:hotelCover,label:"The hotel façade seen from the sea",ratio:16/9,wide:true},
    ...hotelStills,
    {...leadAsset(villa),ratio:9/8,poster:"assets/opening/villa-comparison.jpg",description:"Blender and final footage side by side"},
    {...villa.media[1],ratio:9/16,poster:"assets/opening/real-estate.jpg",description:"Finished villa walkthrough"},
    ...villaStills
  ]);
  // Project order in the full index.
  const collection=[
    film("wild-technologic","Wild Technologic",{type:"video",src:"assets/media/wild-technologic.mp4"},"opening/wild-technologic"),
    entry("pisa","Pisa Sporting Club","Film & campaign",pisa[2].src,
      [media("pisa-campaign","Pisa - De la plaza al mar"),...pisa],.35),
    lifestyle,
    {...series("the-next-human","The Next Human",[
      film("next-human-film","The Next Human",leadAsset(projects.get("the-next-human")),"cover-the-next-human"),
      film("next-human-01","Wild chocolate in the desert",{type:"video",src:"assets/media/next-human-01.mp4"},"opening/next-human-01"),
      film("next-human-02","Desert encounter",{type:"video",src:"assets/media/next-human-02.mp4"},"opening/next-human-02")
    ],"Film"),scrollGallery:true,summary:projects.get("the-next-human").description},
    film("bicifocus","BICIFOCUS",leadAsset(projects.get("bicifocus")),"opening/bicifocus"),
    film("podcast","Podcast",media("wild-in-flow","03 - Podcast"),"opening/podcast"),
    {...series("mountain-films","Mountain Films",[
      film("alpine-chess","Alpine Chess",leadAsset(projects.get("mountain-films")),"opening/mountain-chess"),
      film("downhill","Downhill POV",media("mountain-films","Vídeo 01"),"cover-mountain-films")
    ],"Film"),scrollGallery:true},
    film("roadstar","Roadstar",leadAsset(projects.get("roadstar")),"cover-roadstar"),
    entry("stills","City Café","Stills","assets/cover-city-cafe.jpg",
      [media("product-studies","Hielo"),media("product-studies","Foto 01"),...projects.get("city-cafe").media,cafe]),
    architecture,
    {...series("avatar","Avatars",avatars,avatars.length+" avatars"),scrollGallery:true},
    {...series("wild-in-flow","Wild in Flow",wildScenes.map(({slug,title,src,poster,ratio})=>
      film(slug,title,{type:"video",src,ratio},poster)
    )),scrollGallery:true},
    entry("macarrisme","Macarrisme Català","Lettering",cover(mac),[{...mac.media[0],src:cover(mac)},mac.media[1]],.43),
    entry("player-config","Player Config","Animation","assets/cover-player-config.jpg",projects.get("player-config").media),
    film("sequence-01","GTA WILD",leadAsset(projects.get("sequence-01")),"cover-sequence-01")
  ];
  return {projects,collection,lifestyle};
}
