// The paper theatre behind the films. Every picture is made of sheets of paper; a small map says which sheet each point belongs to.
// Near sheets move more than far ones, and a new scene stands up sheet by sheet like a page in a pop-up book.
{
const QD=window.QD,MAX=12;
const VS=`#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
// One scene, from the nearest sheet to the farthest; the first that covers the point is seen. Where nothing covers it, the sheet behind goes on, in the shadow of the one in front.
// V: for each sheet its size and place (moved by the camera). The answer is color times cover, and the cover; e says whether an edge is near. "soft" is the same with smooth edges.
const scene=(X,P,M,V,N,B,L)=>`vec4 ${X}(vec2 f,int low,float w,inout float e){vec2 u=(f-${B}.xy)/${B}.zw,z=vec2(0.);float g=0.;bool has=false;
  for(int i=${N}-1;i>=low;i--){vec2 q=u*${V}[i].x+${V}[i].yz;if(q.y>1.1||q.y<-.06||T<1.&&q.y<tear(q.x,float(i)))continue;
    vec2 k=clamp(q,vec2(.001),vec2(.999)),m=textureLod(${M},k,0.).rg;int j=int(m.r*15.+.5);e=max(e,m.g);
    if(j==i)return vec4(textureLod(${P},k,${L}).rgb,1.);if(j<i){z=k;g=distance(q,u*${V}[j].x+${V}[j].yz);has=true;}}
  return has?vec4(textureLod(${P},z,${L}).rgb*mix(vec3(1.),SH,smoothstep(.001,.02,g)),1.)*w:vec4(0.);}
vec4 soft${X}(vec2 f,int low,float w){vec2 u=(f-${B}.xy)/${B}.zw,z=vec2(0.);float g=0.,left=1.;bool has=false;vec3 c=vec3(0.);ivec2 S=textureSize(${M},0);
  for(int i=${N}-1;i>=low;i--){vec2 q=u*${V}[i].x+${V}[i].yz;if(q.y>1.1||q.y<-.06||T<1.&&q.y<tear(q.x,float(i)))continue;
    vec2 k=clamp(q,vec2(.001),vec2(.999)),t=k*vec2(S)-.5,r=fract(t);ivec2 a=ivec2(floor(t)),b=min(a+1,S-1);a=max(a,ivec2(0));
    ivec4 j=ivec4(vec4(texelFetch(${M},a,0).r,texelFetch(${M},ivec2(b.x,a.y),0).r,texelFetch(${M},ivec2(a.x,b.y),0).r,texelFetch(${M},b,0).r)*15.+.5);
    vec4 h=vec4((1.-r.x)*(1.-r.y),r.x*(1.-r.y),(1.-r.x)*r.y,r.x*r.y);float o=smoothstep(.3,.7,dot(h,vec4(equal(j,ivec4(i)))));
    if(o>0.){c+=left*o*textureLod(${P},k,${L}).rgb;left*=1.-o;if(left<.02)return vec4(c,1.);}
    int n=r.y<.5?(r.x<.5?j.x:j.y):(r.x<.5?j.z:j.w);if(n<i||n==i&&o<1.){z=k;g=distance(q,u*${V}[n].x+${V}[n].yz);has=true;}}
  if(has){c+=left*w*textureLod(${P},z,${L}).rgb*mix(vec3(1.),SH,smoothstep(.001,.02,g));left*=1.-w;}return vec4(c,1.-left);}`;
const FS=`#version 300 es
precision highp float;precision highp int;precision mediump sampler2D;
uniform vec4 BA,BB;uniform sampler2D PA,PB,MA,MB;uniform vec3 VA[${MAX}],VB[${MAX}];uniform int NA,NB,Q;
uniform vec3 SA,SB,LB,RB;uniform vec2 R;uniform float T,H,W,time,lodA,lodB;out vec4 o;
vec3 SH;
float tear(float x,float d){return .006+.007*sin(x*31.+d*4.)+.004*sin(x*83.+d*2.)+.003*sin(x*197.);}
${scene('A','PA','MA','VA','NA','BA','lodA')}
${scene('B','PB','MB','VB','NB','BB','lodB')}
void main(){vec2 f=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);vec3 sh=mix(SA,SB,smoothstep(.1,.8,T));SH=mix(vec3(.6),normalize(sh+.08)*1.05,.3);
  if(f.y>H+1.){o=vec4(sh,1.);return;}
  vec2 ub=(f-BB.xy)/BB.zw,ua=(f-BA.xy)/BA.zw;vec3 far=SB*.5+textureLod(PB,clamp(ub,0.,1.),5.5).rgb*.42,c;float e=0.;vec4 b;
  if(T<1.){float s=smoothstep(.05,.62,T),wa=1.-smoothstep(0.,.2,T),wb=smoothstep(.72,1.,T);vec3 fa=SA*.5+textureLod(PA,clamp(ua,0.,1.),5.5).rgb*.42;vec4 n=B(f,1,0.,e),a=vec4(0.);b=n;
    if(n.a<1.){if(s<1.)a=A(f,0,wa,e);if(s>0.)b=B(f,0,wb,e);}
    if(Q>0&&e>.5){n=softB(f,1,0.);if(n.a<.99){if(s<1.)a=softA(f,0,wa);if(s>0.)b=softB(f,0,wb);}}
    c=n.rgb+(1.-n.a)*mix(a.rgb+(1.-a.a)*fa,b.rgb+(1.-b.a)*far,s);}
  else{b=B(f,0,1.,e);if(Q>0&&e>.5)b=softB(f,0,1.);c=b.rgb+(1.-b.a)*far;}
  vec2 l=(ub-LB.xy)*vec2(BB.z/BB.w,1.);c+=RB*LB.z*exp(-dot(l,l)*9.)*(.085+.05*sin(time*.7))*smoothstep(.5,1.,T);
  float y=f.y/H,s=W>.5?smoothstep(.36,1.02,y)*.93:smoothstep(.66,.995,y);vec2 v=f/vec2(R.x,H)-.5;c*=1.-.3*dot(v,v);c=mix(c,sh,s);
  c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))+time)*43758.5453)-.5)/255.;o=vec4(c,1.);}`;
// marks in the map which points lie at the edge of a sheet: only these are smoothed
const FE=`#version 300 es
precision highp float;uniform sampler2D M;out vec4 o;int at(ivec2 p){return int(texelFetch(M,clamp(p,ivec2(0),textureSize(M,0)-1),0).r*15.+.5);}
void main(){ivec2 p=ivec2(gl_FragCoord.xy);int m=at(p);float e=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++)if(at(p+ivec2(x,y))!=m)e=1.;o=vec4(float(m)/15.,e,0.,1.);}`;
// specks of dust in the light, or sparks above a fire
const VP=`#version 300 es
in vec4 a;uniform float time,H,px,kind;uniform vec2 R;uniform vec4 BB;uniform vec3 LB;out float v;
void main(){vec2 p;float r;if(kind<.5){p=fract(a.xy+vec2(sin(time*.09+a.z*6.28)*.05,-time*.0055*(.3+a.w)));p*=vec2(R.x,H);r=(1.1+2.6*a.w*a.w)*px;}
  else{float t=fract(a.x+time*(.05+.08*a.w));vec2 l=LB.xy*BB.zw+BB.xy;p=l+vec2((a.y-.5)*.34*BB.z*(.35+t)+sin(time*1.3+a.z*20.)*8.*px,(.16-t*.62)*BB.w);r=(1.2+2.*a.w)*px*(1.-.6*t);}
  vec2 d=((p-BB.xy)/BB.zw-LB.xy)*vec2(BB.z/BB.w,1.);v=(kind<.5?.10+.62*exp(-dot(d,d)*6.):.85*(1.-fract(a.x+time*(.05+.08*a.w))))*(.55+.45*sin(time*(.6+a.z)+a.y*40.));v*=1.-smoothstep(.55,.95,p.y/H);
  gl_PointSize=r*3.;gl_Position=vec4(p.x/R.x*2.-1.,1.-p.y/R.y*2.,0.,1.);}`;
const FP=`#version 300 es
precision mediump float;in float v;uniform vec3 col;uniform float on;out vec4 o;void main(){vec2 q=gl_PointCoord-.5;float a=exp(-dot(q,q)*22.)*v*on;o=vec4(col*a,a);}`;
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const maps=new Map(),sheets=n=>{if(!maps.has(n)){const p=fetch(`pics/planes${n}.json`).then(r=>{if(!r.ok)throw Error('sheets '+r.status);return r.json()});p.catch(()=>maps.delete(n));maps.set(n,p)}return maps.get(n)};
const image=async(src,raw)=>{const i=new Image();i.src=src;await i.decode();return i};

QD.theatre=canvas=>{
  const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:false});if(!gl)return null;
  const make=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}gl.bindAttribLocation(p,0,v===VS?'p':'a');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const U={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const k=gl.getActiveUniform(p,i).name.replace('[0]','');U[k]=gl.getUniformLocation(p,k)}return{p,U}};
  let A,D,E;try{A=make(VS,FS);D=make(VP,FP);E=make(VS,FE)}catch(e){console.warn(e);return null}
  const quad=gl.createVertexArray();gl.bindVertexArray(quad);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const N=64,dots=gl.createVertexArray();gl.bindVertexArray(dots);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,Float32Array.from({length:N*4},()=>Math.random()),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);
  const tex=(im,map)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,map?gl.NONE:gl.BROWSER_DEFAULT_WEBGL);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
    if(map)gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,gl.RED,gl.UNSIGNED_BYTE,im);else{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D)}
    const p=(k,v)=>gl.texParameteri(gl.TEXTURE_2D,k,v);p(gl.TEXTURE_MIN_FILTER,map?gl.NEAREST:gl.LINEAR_MIPMAP_LINEAR);p(gl.TEXTURE_MAG_FILTER,map?gl.NEAREST:gl.LINEAR);p(gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);p(gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t};
  const map=im=>{const t=tex(im,true),w=im.naturalWidth,h=im.naturalHeight,r=gl.createTexture(),b=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,r);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RG8,w,h);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER,b);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,r,0);gl.viewport(0,0,w,h);gl.disable(gl.BLEND);gl.useProgram(E.p);gl.bindVertexArray(quad);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(E.U.M,0);gl.drawArrays(gl.TRIANGLES,0,3);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(b);gl.deleteTexture(t);return r};
  const have=new Map(); // pictures that are ready, a few at a time
  const load=(name,file,foc=50,fire=false)=>{if(have.has(name))return have.get(name);const p=(async()=>{const[im,all]=await Promise.all([image(`pics/${name}.webp`),sheets(file)]),m=all[name];if(!m)throw Error('no sheets for '+name);const mp=await image('data:image/png;base64,'+m.p);if(gl.isContextLost())throw Error('lost');
      const d=new Float32Array(MAX);m.d.forEach((v,i)=>d[i]=v);let h=0;for(const c of name)h=(h*31+c.charCodeAt(0))>>>0;return{name,P:tex(im),M:map(mp),pw:im.naturalWidth,d,n:m.d.length,s:hex(m.s).map(v=>v*.92),l:[m.l[0],m.l[1],1],r:hex(m.r),foc,fire,ph:h%628/100,side:h&1?1:-1,t0:-1}})();
    p.catch(()=>have.delete(name));have.set(name,p);return p};
  const free=async keep=>{for(const[k,p]of have)if(have.size>4&&!keep.includes(k)){have.delete(k);p.then(x=>{gl.deleteTexture(x.P);gl.deleteTexture(x.M)}).catch(()=>{})}};
  let cur=null,old=null,start=0,clock=0,last=0,raf=0,on=true,dead=false,ratio=Math.min(devicePixelRatio||1,2),slow=0,frames=0,two=true,wideView=false,winH=0,since=0;
  const DUR=1.9;
  function size(h,wide){wideView=wide;winH=h;const w=canvas.clientWidth,H=canvas.clientHeight,W=Math.round(w*ratio),Z=Math.round(H*ratio);if(canvas.width!==W||canvas.height!==Z){canvas.width=W;canvas.height=Z}if(!raf&&!dead)draw(performance.now(),true)}
  const box=s=>{const W=canvas.width,H=Math.min(canvas.height,winH*ratio),k=Math.max(W/1290,H/1440),w=1290*k,h=1440*k;return[(W-w)/2,(H-h)*s.foc/100,w,h]};
  const cam=s=>{const t=clock-s.t0,a=Math.min(1,t/3);return[s.side*.052*Math.sin(t*.17+.4)*a,.016*Math.sin(t*.13+s.ph)*a,.035+.125*(1-Math.exp(-t/34))]};
  const V=[new Float32Array(MAX*3),new Float32Array(MAX*3)],ease=t=>1-(1-QD.clamp(t,0,1))**3;
  function place(s,T,leaves){ // where each sheet stands now: moved by the camera; while the scene changes the old sheets sink and the new ones rise
    const[x,y,z]=cam(s),o=V[leaves?0:1];for(let i=0;i<s.n;i++){const d=s.d[i],k=1/(1+z*(.28+.72*d)),up=leaves?T<1?QD.clamp(T*1.3-(1-d)*.3,0,1)**1.7*(.12+.6*d):0:(1-ease(T*1.6-.6*d))*1.16;o[i*3]=k;o[i*3+1]=.5-(.5+x*(d-.32))*k;o[i*3+2]=.5-(.5+y*(d-.32))*k-up}return o}
  function draw(now,once){
    raf=0;if(dead||!cur)return;const dt=Math.min(.1,Math.max(0,(now-last)/1000));last=now;if(on&&!once)clock+=dt;
    if(on&&!once&&frames++>20){slow=slow*.95+dt*.05;if(slow>.024&&frames>90){frames=0;slow=0;if(two)two=false;else if(ratio>1.05){ratio=Math.max(1,ratio*.8);const w=canvas.clientWidth,h=canvas.clientHeight;canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)}}}
    const T=old?Math.min(1,(clock-start)/DUR):1;if(T>=1&&old)old=null;const a=old??cur,b=cur,U=A.U,W=canvas.width,H=canvas.height,h=Math.min(H,winH*ratio);
    gl.viewport(0,0,W,H);gl.disable(gl.BLEND);gl.useProgram(A.p);gl.bindVertexArray(quad);
    [[a.P,'PA'],[b.P,'PB'],[a.M,'MA'],[b.M,'MB']].forEach(([t,k],i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(U[k],i)});
    gl.uniform4fv(U.BA,box(a));gl.uniform4fv(U.BB,box(b));gl.uniform1i(U.NA,a.n);gl.uniform1i(U.NB,b.n);gl.uniform1i(U.Q,two?1:0);const lod=s=>Math.max(0,Math.log2(s.pw/box(s)[2])-.25);gl.uniform1f(U.lodA,lod(a));gl.uniform1f(U.lodB,lod(b));
    gl.uniform3fv(U.VA,place(a,T,true));gl.uniform3fv(U.VB,place(b,T,false));gl.uniform3fv(U.SA,a.s);gl.uniform3fv(U.SB,b.s);gl.uniform3fv(U.LB,b.l);gl.uniform3fv(U.RB,b.r);
    gl.uniform2f(U.R,W,H);gl.uniform1f(U.T,T);gl.uniform1f(U.H,h);gl.uniform1f(U.W,wideView?1:0);gl.uniform1f(U.time,clock);gl.drawArrays(gl.TRIANGLES,0,3);
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.useProgram(D.p);gl.bindVertexArray(dots);const V=D.U;gl.uniform1f(V.time,clock);gl.uniform1f(V.H,h);gl.uniform1f(V.px,ratio);gl.uniform1f(V.kind,b.fire?1:0);gl.uniform2f(V.R,W,H);gl.uniform4fv(V.BB,box(b));gl.uniform3fv(V.LB,b.l);gl.uniform3fv(V.col,b.fire?[1,.62,.22]:b.r);gl.uniform1f(V.on,.8*T);gl.drawArrays(gl.POINTS,0,N);
    if(on&&!once)raf=requestAnimationFrame(draw)}
  const wake=()=>{if(!raf&&on&&cur&&!dead){last=performance.now();raf=requestAnimationFrame(draw)}};
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();dead=true;cancelAnimationFrame(raf);api.lost?.()});
  const api={size,load,lost:null,get dead(){return dead},get now(){return cur?.name},get quality(){return[two,ratio]},
    async show(name,file,foc,fire){const s=await load(name,file,foc,fire);if(dead)return false;if(cur===s)return true;s.t0=clock;old=cur;cur=s;start=clock;free([s.name,old?.name]);if(on)wake();else draw(performance.now(),true);return true},
    run(v){on=v;if(v)wake();else{cancelAnimationFrame(raf);raf=0}},
    settle(skip=0){clock+=skip;start=clock-DUR;if(!raf)draw(performance.now(),true)},
    end(){dead=true;cancelAnimationFrame(raf);for(const p of have.values())p.then(x=>{gl.deleteTexture(x.P);gl.deleteTexture(x.M)}).catch(()=>{});have.clear();cur=old=null}};
  return api};
QD.theatre.sheets=sheets;
}
