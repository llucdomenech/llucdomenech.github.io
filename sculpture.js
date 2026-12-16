"use strict";

// The front caps retain the original artwork. Light the cut walls separately
// so the extrusion reads as metal even when the letters turn nearly edge-on.
const letteringFragment = `
  precision highp float;
  varying vec3 vNormal, vPoint, vLocal;
  varying float cap;
  uniform float phase, accent;
  uniform sampler2D artwork;
  uniform vec4 mapping;
  void main() {
    vec3 n=normalize(vNormal);
    vec3 eye=normalize(vec3(-vPoint.xy*.08,1.));
    vec3 r=reflect(-eye,n);
    vec3 tone=mix(vec3(.86,.92,1.),vec3(1.,.72,.34),accent);
    float band=r.y+.46*r.x+.12*sin(phase+vLocal.x*4.);
    float key=1.-smoothstep(.04,.32,abs(band-.46));
    float bounce=1.-smoothstep(.02,.18,abs(band+.67));
    vec3 metal=tone*(.08+.23*abs(r.x)+.64*key+.37*bounce);
    if(cap>.5) {
      vec2 uv=mapping.xy+vLocal.xy*mapping.zw;
      vec3 ink=texture2D(artwork,uv).rgb;
      float streak=abs(vLocal.x+.4*vLocal.y-1.6*sin(phase*.72)+r.x*.44);
      float glint=1.-smoothstep(.0,.13,streak);
      float luma=dot(ink,vec3(.3,.6,.1));
      metal=ink*(.87+.13*n.z)+tone*(.24*glint+.08*key)*(.35+luma);
    }
    gl_FragColor=vec4(metal,1.);
  }
`;

// Load just the model for this page, built by scripts/sculpt.py or lettering.mjs.
function createSculpture(schedule,asset,view=document.createElement("canvas")) {
  if(location.protocol==="file:") return null;
  const gl=view.getContext("webgl",{alpha:true,antialias:true,depth:true});
  if(!gl) return null;

  const vertex=`
    attribute vec3 position, normal;
    uniform vec3 angles;
    uniform vec2 shift, framing;
    varying vec3 vNormal, vPoint, vLocal;
    varying float cap;
    mat2 turn(float a) { return mat2(cos(a),sin(a),-sin(a),cos(a)); }
    vec3 rotate(vec3 p) {
      p.yz=turn(angles.x)*p.yz;
      p.xz=turn(angles.y)*p.xz;
      p.xy=turn(angles.z)*p.xy;
      return p;
    }
    void main() {
      cap=normal.z;
      vLocal=position;
      vNormal=rotate(normal);
      vPoint=rotate(position)+vec3(shift,0.);
      gl_Position=vec4(vPoint.xy*framing,-vPoint.z*.5,1.-vPoint.z*.078);
    }
  `;
  const fragment=`
    precision highp float;
    varying vec3 vNormal, vPoint, vLocal;
    uniform float phase, accent;
    float strip(float x,float middle,float size,float blur) {
      return 1.-smoothstep(size,size+blur,abs(x-middle));
    }
    void main() {
      // A subtly crowned face reflects the studio softboxes even head-on.
      vec3 n=normalize(vNormal);
      vec2 curve=vLocal.xy*vec2(.27,.40);
      curve.y+=.038*sin(vPoint.x*5.+phase+vLocal.y*3.);
      n=normalize(n+vec3(curve*abs(n.z),0.));
      vec3 eye=normalize(vec3(-vPoint.xy*.08,1.));
      vec3 r=reflect(-eye,n);
      float horizon=r.y+.14*r.x+.055*sin(4.*r.x+phase);
      float rim=pow(max(0.,1.-abs(dot(n,eye))),3.);
      vec3 metal=mix(vec3(.028,.033,.049),vec3(.33,.37,.45),smoothstep(.27,.82,horizon));
      metal+=vec3(.84,.88,.95)*strip(horizon,.54,.016,.15);
      metal+=vec3(.86,.85,.77)*strip(horizon,-.65,.12,.19);
      metal+=vec3(.49,.53,.57)*strip(horizon,-.32,.004,.064);
      metal+=vec3(.91,.97,1.)*strip(r.x-.31*r.y,-.78,.018,.105);
      metal+=vec3(.96,.95,.87)*strip(r.x+.27*r.y,.81,.02,.14);
      metal+=vec3(.13,.14,.16)*strip(horizon,-.10,.01,.15);
      metal+=vec3(.9,.91,.94)*rim;
      // Keep dark separation from the light paper along the silhouette.
      metal=metal/(.94+.28*metal);
      metal*=.58+.42*abs(n.z);
      // Broader studio reflections keep the small monogram legible on film.
      if(accent<0.) {
        float key=strip(horizon,.31,.095,.17)+.8*strip(horizon,-.42,.022,.13);
        metal+=vec3(.45,.48,.54)*key*abs(n.z);
        metal+=vec3(.62,.67,.76)*pow(1.-abs(n.z),2.);
        metal=vec3(.10,.12,.15)+.81*min(metal,vec3(1.05));
      } else {
        metal=mix(metal,metal*vec3(1.,.96,.41)+vec3(.19,.16,.01),accent);
      }
      gl_FragColor=vec4(metal,1.);
    }
  `;

  let state=null, model;
  function compile(type,source) {
    const shader=gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    return shader;
  }
  function prepare() {
    const program=gl.createProgram();
    gl.attachShader(program,compile(gl.VERTEX_SHADER,vertex));
    gl.attachShader(program,compile(gl.FRAGMENT_SHADER,asset==="lettering" ? letteringFragment : fragment));
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    const uniforms={};
    if(asset==="lettering") uniforms.mapping=gl.getUniformLocation(program,"mapping");
    for(const key of ["shift","framing","angles","phase","accent"]) uniforms[key]=gl.getUniformLocation(program,key);
    const position=gl.getAttribLocation(program,"position"), normal=gl.getAttribLocation(program,"normal");
    gl.enableVertexAttribArray(position);
    gl.enableVertexAttribArray(normal);

    const parts={};
    // Sculta's GLB layout is a single binary chunk of tightly packed
    // positions, normals and 16-bit indices. No runtime model dependencies.
    const bytes=new DataView(model);
    const length=bytes.getUint32(12,true);
    const scene=JSON.parse(new TextDecoder().decode(new Uint8Array(model,20,length)));
    function upload(index,target) {
      const field=scene.accessors[index], slice=scene.bufferViews[field.bufferView];
      const indexBuffer=target===gl.ELEMENT_ARRAY_BUFFER;
      if(field.componentType!==(indexBuffer?5123:5126) || slice.byteStride) throw Error("Unexpected Sculta mesh layout");
      const buffer=gl.createBuffer();
      gl.bindBuffer(target,buffer);
      gl.bufferData(target,new Uint8Array(model,28+length+slice.byteOffset,slice.byteLength),gl.STATIC_DRAW);
      return buffer;
    }
    for(const mesh of scene.meshes) {
      const {attributes,indices}=mesh.primitives[0];
      parts[mesh.name]={
        points:upload(attributes.POSITION,gl.ARRAY_BUFFER),
        normals:upload(attributes.NORMAL,gl.ARRAY_BUFFER),
        triangles:upload(indices,gl.ELEMENT_ARRAY_BUFFER),
        count:scene.accessors[indices].count
      };
    }
    state={parts,uniforms,position,normal};
    schedule();
  }
  function fallback(error) {
    state=null;
    console.warn("Using flat typography",error);
    schedule();
  }
  view.addEventListener("webglcontextlost",event=>{event.preventDefault();state=null;schedule();});
  view.addEventListener("webglcontextrestored",()=>{
    if(model) try { prepare(); } catch(error) { fallback(error); }
  });
  fetch("assets/"+asset+".glb").then(response=>{
    if(!response.ok) throw Error(response.statusText);
    return response.arrayBuffer();
  }).then(data=>{model=data;prepare();}).catch(fallback);

  function begin(w,h,sx,sy,t,tint) {
    if(view.width!==w || view.height!==h) {view.width=w;view.height=h;}
    gl.viewport(0,0,w,h);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    const u=state.uniforms;
    gl.uniform2f(u.framing,sx,sy);
    gl.uniform1f(u.phase,t);
    gl.uniform1f(u.accent,tint);
  }
  function draw(name,x,y,pitch,yaw,roll) {
    const {parts,uniforms,position,normal}=state;
    const mesh=parts[name];
    gl.uniform3f(uniforms.angles,pitch,yaw,roll);
    gl.uniform2f(uniforms.shift,x,y);
    gl.bindBuffer(gl.ARRAY_BUFFER,mesh.points);
    gl.vertexAttribPointer(position,3,gl.FLOAT,false,0,0);
    gl.bindBuffer(gl.ARRAY_BUFFER,mesh.normals);
    gl.vertexAttribPointer(normal,3,gl.FLOAT,false,0,0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,mesh.triangles);
    gl.drawElements(gl.TRIANGLES,mesh.count,gl.UNSIGNED_SHORT,0);
  }
  // The six contours share the original signature's pivot and proportions.
  const strokes=["cap","stem","cup","kick","tail","dot"];
  function signature(ctx,w,h,progress,bend,t,mx,my,turn=0) {
    if(!state || !w || !h) return false;
    begin(w,h,1.88*440/1212,1.88,t,0);
    const near=clamp(1-Math.abs(my-.75)*3.2);
    const wave=t+progress*4;
    // Keep the full width inside the frustum as the signature flips.
    const facing=1-Math.sin(Math.PI*turn)**2;
    const pitch=(-.09+.085*Math.sin(wave)+near*(my-.75)*1.8+.16*bend)*facing-turn*2*Math.PI;
    const yaw=.135+.08*Math.cos(wave*.74)+bend*.30+clamp(mx-.5,-.5,.5)*near*.55;
    const roll=.012*Math.sin(wave*.7)+bend*.02;
    for(const name of strokes) draw(name,0,0,pitch,yaw*facing,roll*facing);
    ctx.drawImage(view,0,0,w,h);
    return true;
  }
  function symbol(canvas,name,distance,speed) {
    if(!state) return false;
    const {ctx,width,height}=surface(canvas);
    if(!width || !height) return false;
    begin(width,height,1.83,1.83,distance*6,name==="flare"?.86:0);
    draw(name,0,0,.14+distance*1.35,.27+distance*1.47+speed*.24,distance*2.95);
    ctx.drawImage(view,0,0);
    return true;
  }
  let lastPose;
  function monogram(yaw,pitch,phase) {
    if(!state) return false;
    const scale=devicePixelRatio>1?4:2;
    const w=view.clientWidth*scale, h=view.clientHeight*scale;
    // Video callbacks and the main signature keep ticking even at rest.
    if(lastPose?.state===state && view.width===w && view.height===h &&
        Math.abs(lastPose.yaw-yaw)+Math.abs(lastPose.pitch-pitch)+Math.abs(lastPose.phase-phase)<.0005) return true;
    lastPose={state,yaw,pitch,phase};
    if(!w || !h) return false;
    begin(w,h,1.84*h/w,1.84,phase,-1);
    draw("initialL",0,0,pitch,yaw,0);
    draw("initialD",0,0,pitch,yaw,0);
    return true;
  }
  function lettering(canvas,image,name,pitch,yaw,roll,phase) {
    if(!state || !image.naturalWidth || !image.complete) return false;
    const mesh=state.parts[name];
    if(!mesh.texture) {
      mesh.texture=gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D,mesh.texture);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
    }
    gl.bindTexture(gl.TEXTURE_2D,mesh.texture);
    const {ctx,width,height}=surface(canvas,Math.min(2,Math.max(1.5,devicePixelRatio)));
    if(!width || !height) return false;
    const gold=name==="gold";
    const span=gold ? 660 : 710;
    const aspect=gold ? 1.7 : 1.48;
    const size=.89*Math.min(height/(1+aspect*Math.abs(roll)),width/aspect);
    begin(width,height,2*size/width,2*size/height,phase,gold?1:0);
    gl.uniform4f(state.uniforms.mapping,(gold?690:940)/image.naturalWidth,
      (gold?378:530)/image.naturalHeight,span/image.naturalWidth,-span/image.naturalHeight);
    draw(name,0,0,pitch,yaw,roll);
    ctx.drawImage(view,0,0);
    return true;
  }
  return {signature,symbol,monogram,lettering};
}

// Render directly into the small fixed canvas, keeping the large signature's
// drawing buffer at its own resolution. Settle to a still pose between gestures.
function createMonogram(link,schedule) {
  const renderer=createSculpture(schedule,"ld",link.querySelector("canvas"));
  if(!renderer) return ()=>{};
  let x=0,y=0,light=0,targetX=0,targetY=0;
  let over=false,focus=false;
  link.addEventListener("pointerenter",()=>{over=true;schedule();});
  link.addEventListener("pointerleave",()=>{over=false;schedule();});
  link.addEventListener("focus",()=>{focus=true;schedule();});
  link.addEventListener("blur",()=>{focus=false;schedule();});
  document.addEventListener("pointermove",e=>{
    if(e.pointerType!=="mouse") return;
    targetX=e.clientX/innerWidth-.5;
    targetY=e.clientY/innerHeight-.5;
    schedule();
  },{passive:true});
  return (dt,animate,progress)=>{
    const active=over||focus;
    const phase=progress*1.35;
    const yaw=animate?targetX*.28+Math.sin(phase)*.14+(active?.30:0):0;
    const pitch=animate?targetY*.22+Math.sin(phase*1.6)*.105+(active?.22:0):0;
    const shine=animate?Math.sin(phase)*2+(active?3:0):0;
    const ease=animate?1-Math.exp(-dt*.14):1;
    x=lerp(x,yaw,ease);
    y=lerp(y,pitch,ease);
    light=lerp(light,shine,ease);
    const ready=renderer.monogram(.09+x,-.08+y,light);
    link.classList.toggle("sculpted",ready);
    if(ready && Math.abs(yaw-x)+Math.abs(pitch-y)+Math.abs(shine-light)>.001) schedule();
  };
}
