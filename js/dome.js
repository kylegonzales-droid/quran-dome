// The dome: 6 rings of 19 tiles = 114 chapters. The outer ring holds the long first chapters, the inner ring the short last ones.
{
const QD=window.QD,{mod,clamp,calm,wide}=QD;
const N=19,RINGS=6,HALF=Math.PI/N,B=HALF*1.35,R=10,S0=Math.log(Math.tan(78*Math.PI/360)),TAU=Math.PI*2,STEP=TAU/N,FRONT=-Math.PI/2;
const ringOf=c=>Math.floor((c-1)/N),spotOf=c=>{const k=ringOf(c),i=(c-1)%N;return{k,phi:(i+(k%2)/2)*2*HALF,s:S0-k*B}},depth=k=>1-.09*k;
let canvas,cb={},W=1,H=1,Hv=1,theta=.4,vel=0,chosen=null,hang=null,T3=null,mode='dome',ready=false;
const tweens=new Set();let raf=0,last=0,awake=0,drag=null,slowFrames=0,quality=1,job=0;
const ease={out:p=>1-Math.pow(1-p,3),io:p=>p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2,back:p=>1+2.2*Math.pow(p-1,3)+1.2*Math.pow(p-1,2)};
const tween=(ms,f,e=ease.io)=>new Promise(done=>{const t={p:0,ms:Math.max(1,ms),f:p=>f(e(p)),done};tweens.add(t);t.f(0);wake()});
const wake=(ms=0)=>{awake=Math.max(awake,performance.now()+ms);if(!raf&&!document.hidden){last=performance.now();raf=requestAnimationFrame(frame)}};
let tickAt=0;
const turnTo=x=>{const was=Math.floor(theta/STEP),v=Math.abs(x-theta);theta=x;const now=Math.floor(theta/STEP);if(was!==now&&mode==='dome'&&ready){tickAt=now;QD.fx.tick(clamp(v*2.6,.1,1),((now*.618)%1)*1.2-.6)}};
function frame(t){raf=0;const dt=Math.min(.05,(t-last)/1000);if(t-last>30&&tweens.size)slowFrames++;last=t;
  for(const w of [...tweens]){w.p=Math.min(1,w.p+dt*1000/w.ms);w.f(w.p);if(w.p>=1){tweens.delete(w);w.done()}}
  if(!drag&&Math.abs(vel)>.02){turnTo(theta+vel*dt);vel*=Math.pow(.12,dt)}else if(!drag)vel=0;
  if(slowFrames>24&&quality>.55){quality*=.8;slowFrames=0;size()}
  const busy=tweens.size||drag||vel||t<awake;draw(t,!busy);if(busy&&!document.hidden)raf=requestAnimationFrame(frame)}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)wake()});

/* ---- the pattern pictures ---- */
const pic=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const star=(g,x,y,r,n=8,q=.72)=>{g.beginPath();for(let i=0;i<n*2;i++){const a=i*Math.PI/n-Math.PI/2,k=i%2?r*q:r;g[i?'lineTo':'moveTo'](x+k*Math.cos(a),y+k*Math.sin(a))}g.closePath()};
function net(g,w,h){g.fillStyle='#0b8f9b';g.fillRect(0,0,w,h);const line=(c,l)=>{g.strokeStyle=c;g.lineWidth=l;g.beginPath();for(const[a,b,c2,d]of[[0,.5,.5,0],[.5,0,1,.5],[1,.5,.5,1],[.5,1,0,.5]]){g.moveTo(a*w,b*h);g.lineTo(c2*w,d*h)}g.stroke()};
  line('#063f63',w*.075);line('#f4fbf7',w*.034);line('#0b8f9b',w*.012);
  for(const[x,y]of[[0,.5],[1,.5],[.5,0],[.5,1]]){star(g,x*w,y*h,w*.115);g.fillStyle='#063f63';g.fill();star(g,x*w,y*h,w*.088);g.fillStyle='#ffd34d';g.fill();star(g,x*w,y*h,w*.045);g.fillStyle='#f4fbf7';g.fill()}
  for(let i=0;i<60;i++){const x=(i*.618)%1,y=(i*.377+.13)%1;g.fillStyle=i%3?'#7fd6d2':'#f4fbf7';g.beginPath();g.arc(x*w,y*h,w*.011,0,TAU);g.fill()}}
function oculus(g,w){g.fillStyle='#07304f';g.fillRect(0,0,w,w);g.translate(w/2,w/2);const petals=(r1,r2,wd,c,off)=>{g.fillStyle=c;for(let i=0;i<19;i++){g.save();g.rotate((i+off)/19*TAU-Math.PI/2);g.beginPath();g.moveTo(r1*w,0);g.quadraticCurveTo((r1+r2)/2*w,wd*w,r2*w,0);g.quadraticCurveTo((r1+r2)/2*w,-wd*w,r1*w,0);g.fill();g.restore()}};
  petals(.27,.5,.1,'#0b8f9b',0);petals(.29,.485,.075,'#0a5f86',0);petals(.31,.465,.045,'#ffc73a',0);petals(.27,.4,.05,'#dff1ee',.5);petals(.285,.385,.028,'#0b8f9b',.5);
  const s=g.createRadialGradient(0,0,0,0,0,w*.27);s.addColorStop(0,'#fffdf6');s.addColorStop(.72,'#fff6e0');s.addColorStop(1,'#ffdc85');g.beginPath();g.arc(0,0,w*.27,0,TAU);g.fillStyle=s;g.fill();g.lineWidth=w*.02;g.strokeStyle='#ffc73a';g.stroke();g.lineWidth=w*.006;g.strokeStyle='#07304f';g.beginPath();g.arc(0,0,w*.281,0,TAU);g.stroke()}
function windows(g,w,h){g.fillStyle='#0b8f9b';g.fillRect(0,0,w,h);g.fillStyle='#063f63';g.fillRect(0,0,w,h*.06);g.fillRect(0,h*.92,w,h*.08);const arch=(k,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(w*(.5-k),h);g.lineTo(w*(.5-k),h*.42);g.quadraticCurveTo(w*(.5-k),h*.24,w*.5,h*(.24-.25*k));g.quadraticCurveTo(w*(.5+k),h*.24,w*(.5+k),h*.42);g.lineTo(w*(.5+k),h);g.fill()};
  arch(.42,'#f4fbf7');arch(.37,'#063f63');const s=g.createLinearGradient(0,h*.2,0,h);s.addColorStop(0,'#fffdf2');s.addColorStop(1,'#ffdf8f');arch(.31,s);g.strokeStyle='#0a6f7d';g.lineWidth=7;for(let i=1;i<4;i++){g.beginPath();g.moveTo(w*(.19+i*.155),h*.2);g.lineTo(w*(.19+i*.155),h);g.stroke()}for(let y=.42;y<1;y+=.14){g.beginPath();g.moveTo(w*.19,h*y);g.lineTo(w*.81,h*y);g.stroke()}}
const soft=(a,b)=>pic(256,256,(g,w)=>{const s=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);s.addColorStop(0,a);s.addColorStop(.35,b);s.addColorStop(1,'rgba(255,220,130,0)');g.fillStyle=s;g.fillRect(0,0,w,w)});
function face(g,w,h,c,gold){const {ar}=QD.row(c);g.translate(w/2,h/2);g.strokeStyle=gold?'rgba(120,64,0,.8)':'rgba(255,216,110,.95)';g.lineWidth=9;star(g,0,-18,296,8,.82);g.stroke();g.strokeStyle=gold?'rgba(255,255,255,.55)':'rgba(255,255,255,.4)';g.lineWidth=4;star(g,0,-18,262,8,.82);g.stroke();
  g.fillStyle=gold?'#4a2800':'#fff';g.textAlign='center';g.textBaseline='middle';let f=176;do{g.font=`600 ${f}px "Reem Kufi",sans-serif`;f-=6}while(g.measureText(ar).width>430&&f>60);g.fillText(ar,0,-46);g.font='600 92px "Reem Kufi",sans-serif';g.fillStyle=gold?'#7a4200':'#ffd86e';g.fillText(String(c),0,128)}

/* ---- in 3D ---- */
function make3D(){
  const THREE=window.THREE;if(!THREE)return null;let gl;try{gl=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})}catch{return null}
  gl.toneMapping=THREE.ACESFilmicToneMapping;gl.toneMappingExposure=.95;
  const V3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),tex=(c,col=true)=>{const t=new THREE.CanvasTexture(c);if(col)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
  const pt=(phi,s,r)=>{const t=2*Math.atan(Math.exp(s));return V3(r*Math.sin(t)*Math.cos(phi),r*Math.cos(t),r*Math.sin(t)*Math.sin(phi))};
  const M=48,outline=Array.from({length:M},(_,i)=>{const a=i/M*TAU,t=(1-Math.cos(a))/2,w=.74*HALF*Math.pow(Math.max(Math.sin(Math.PI*t),0),.86);return[Math.sin(a)>=0?w:-w,.93*B*(2*t-1)]});
  const shell=(loops,place)=>{const p=[],ix=[];loops.forEach(([k,d])=>outline.forEach(([u,v])=>{const q=place(u*k,v*k,d);p.push(q.x,q.y,q.z)}));for(let j=0;j<loops.length-1;j++)for(let i=0;i<M;i++){const a=j*M+i,b=j*M+(i+1)%M,c=a+M,d=b+M;ix.push(a,b,c,b,d,c)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g};
  const RIM=[[1,0],[.985,.13],[.94,.2],[.885,.2],[.845,.1]],BODY=[[.85,.07],[.82,.13],[.7,.21],[.5,.27],[.26,.3],[.001,.31]];
  const scene=new THREE.Scene(),D=new THREE.Group();scene.add(D);scene.background=new THREE.Color('#06485a');
  { // what the glaze mirrors: the bright opening, a ring of windows, a pale floor
    const s=new THREE.Scene();s.background=new THREE.Color('#0a6f7d');const add=(g,c,p,k)=>{const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k),side:2}));m.position.set(...p);m.lookAt(0,0,0);s.add(m)};
    add(new THREE.CircleGeometry(2.6,32),'#fff6d8',[0,9,0],6);for(let i=0;i<19;i++){const a=i/19*TAU;add(new THREE.PlaneGeometry(1,2.4),'#ffe9b0',[9*Math.cos(a),-1.5,9*Math.sin(a)],4)}add(new THREE.CircleGeometry(9,32),'#f3f7f2',[0,-9,0],.8);
    const p=new THREE.PMREMGenerator(gl);scene.environment=p.fromScene(s,.03).texture;p.dispose()}
  { // the wall behind the tiles
    const cell=tex(pic(320,432,net));cell.wrapS=cell.wrapT=THREE.RepeatWrapping;const A=N*6,Z=36,p=[],uv=[],ix=[],top=S0-RINGS*B,bot=S0+B;for(let j=0;j<=Z;j++)for(let i=0;i<=A;i++){const phi=i/A*TAU,s=bot+(top-bot)*j/Z,q=pt(phi,s,R);p.push(q.x,q.y,q.z);uv.push(phi/(2*HALF)+.5,(S0-s)/(2*B)+.5)}
    for(let j=0;j<Z;j++)for(let i=0;i<A;i++){const a=j*(A+1)+i,b=a+1,c=a+A+1,d=c+1;ix.push(a,b,c,b,d,c)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
    D.add(new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:cell,roughness:.42,side:2,envMapIntensity:.5})))}
  const glaze=new THREE.MeshPhysicalMaterial({color:'#0c3da6',roughness:.34,clearcoat:1,clearcoatRoughness:.08,side:2,envMapIntensity:.72}),gold=new THREE.MeshStandardMaterial({color:'#ffb31f',metalness:.95,roughness:.27,side:2,envMapIntensity:1.35,emissive:'#8a4300',emissiveIntensity:.5}),white=new THREE.MeshPhysicalMaterial({color:'#e3f0ee',roughness:.45,clearcoat:.6,clearcoatRoughness:.2,side:2,envMapIntensity:.5}),slot=new THREE.MeshBasicMaterial({color:'#ffe9a6',side:2});
  const rings=Array.from({length:RINGS},(_,k)=>{const place=(u,v,d)=>pt(u,S0-k*B-v,R-d*depth(k)),rim=shell(RIM,place),body=shell(BODY,place),I=(g,m)=>{const x=new THREE.InstancedMesh(g,m,N);x.frustumCulled=false;x.count=0;D.add(x);return x};return{white:I(rim,white),goldRim:I(rim,gold),blue:I(body,glaze),gold:I(body,gold),slot:I(body,slot)}});
  // the numbers: all 114 on one picture, one piece of geometry
  const CX=14,CY=9,CW=144,CHh=216,atlas=pic(CX*CW,CY*CHh,()=>{}),atlasT=tex(atlas),lab=new THREE.BufferGeometry(),col=new Float32Array(114*16);
  function numbers(){const g=atlas.getContext('2d');g.clearRect(0,0,atlas.width,atlas.height);for(let c=1;c<=114;c++){g.save();g.translate(((c-1)%CX+.5)*CW,(Math.floor((c-1)/CX)+.5)*CHh);g.scale(.75,.75);g.strokeStyle='rgba(255,255,255,.72)';g.lineWidth=5;star(g,0,0,72);g.stroke();for(const d of[-1,1]){g.beginPath();g.moveTo(0,d*84);g.lineTo(0,d*108);g.stroke();g.fillStyle=g.strokeStyle;g.beginPath();g.arc(0,d*116,6,0,TAU);g.fill()}g.fillStyle='#fff';g.font='600 62px "Reem Kufi",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(c,0,6);g.restore()}atlasT.needsUpdate=true}
  { const p=[],uv=[],ix=[],up=V3(0,1,0);for(let c=1;c<=114;c++){const s=spotOf(c),o=pt(s.phi,s.s,R-.4*depth(s.k)),t=2*Math.atan(Math.exp(s.s)),w=R*Math.sin(t)*HALF*.51,h=w*1.5,n=o.clone().normalize().negate(),y=up.clone().addScaledVector(n,-up.dot(n)).normalize(),x=V3().crossVectors(y,n),i=(c-1)*4,u=((c-1)%CX)/CX,v=1-Math.floor((c-1)/CX)/CY;for(const[a,b]of[[-1,1],[1,1],[1,-1],[-1,-1]]){const q=o.clone().addScaledVector(x,a*w).addScaledVector(y,b*h);p.push(q.x,q.y,q.z);uv.push(u+(a>0?1/CX:0),v-(b>0?0:1/CY))}ix.push(i,i+2,i+1,i,i+3,i+2)}
    lab.setAttribute('position',new THREE.Float32BufferAttribute(p,3));lab.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));lab.setAttribute('color',new THREE.BufferAttribute(col,4));lab.setIndex(ix);const m=new THREE.Mesh(lab,new THREE.MeshBasicMaterial({map:atlasT,vertexColors:true,transparent:true,depthWrite:false,toneMapped:false,side:2}));m.frustumCulled=false;m.renderOrder=2;D.add(m)}
  { const t0=2*Math.atan(Math.exp(S0-RINGS*B)),r0=R*Math.sin(t0),y0=R*Math.cos(t0),m=new THREE.Mesh(new THREE.CircleGeometry(r0*1.03,80),new THREE.MeshBasicMaterial({map:tex(pic(1024,1024,oculus)),side:2,toneMapped:false}));m.rotation.x=Math.PI/2;m.position.y=y0+.02;D.add(m);
    const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:tex(soft('rgba(255,248,220,.9)','rgba(255,238,180,.32)')),blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false,transparent:true,opacity:.3}));glow.position.y=y0-.05;glow.scale.setScalar(r0*2.2);glow.renderOrder=1;D.add(glow)}
  { const wt=tex(pic(256,512,windows));wt.wrapS=THREE.RepeatWrapping;wt.repeat.x=38;const t=2*Math.atan(Math.exp(S0+B)),r=R*Math.sin(t),y=R*Math.cos(t),c=new THREE.Mesh(new THREE.CylinderGeometry(r,r,3.6,114,1,true),new THREE.MeshStandardMaterial({map:wt,side:2,roughness:.5,emissive:'#ffffff',emissiveMap:wt,emissiveIntensity:.35}));c.position.y=y-1.8;D.add(c);}
  scene.add(new THREE.HemisphereLight('#fff6df','#2aa5ad',.5));const lamp=new THREE.PointLight('#fff1cc',30,40,1.25);lamp.position.set(0,6.4,0);scene.add(lamp);const sun=new THREE.DirectionalLight('#ffffff',.6);sun.position.set(5,2,6);scene.add(sun);
  // the tile that comes down
  const F=new THREE.Group(),flat=(u,v,d)=>V3(u*9,v*9,d*1.5),tileM=new THREE.MeshPhysicalMaterial({color:'#0a9aa6',roughness:.3,clearcoat:1,clearcoatRoughness:.1,side:2,envMapIntensity:1.1}),faceC=pic(700,1160,()=>{}),faceT=tex(faceC),plate=new THREE.Mesh(new THREE.PlaneGeometry(1.75,2.9),new THREE.MeshBasicMaterial({map:faceT,transparent:true,depthWrite:false,toneMapped:false}));plate.position.z=.5;plate.renderOrder=4;F.add(new THREE.Mesh(shell(RIM,flat),gold),new THREE.Mesh(shell(BODY,flat),tileM),plate);F.visible=false;scene.add(F);
  const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:tex(soft('rgba(255,240,180,.95)','rgba(255,214,110,.5)')),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:0}));halo.visible=false;scene.add(halo);const flash=halo.clone();flash.material=halo.material.clone();flash.material.depthTest=false;flash.renderOrder=5;scene.add(flash);
  const fl=new THREE.PointLight('#fff4d8',0,14,1.4);scene.add(fl);
  const cam=new THREE.PerspectiveCamera(60,1,.05,80),teal=new THREE.Color('#0a9aa6'),goldC=new THREE.Color('#ffb31f');
  const eye={p:V3(0,-4,7),l:V3(0,5,-3.6),fov:62,at:V3(0,.1,-7),size:.96},aim=()=>{cam.position.copy(eye.p);cam.up.set(0,1,0);cam.lookAt(eye.l);cam.updateMatrixWorld()};
  const slotPose=c=>{const s=spotOf(c),o=pt(s.phi-theta,s.s,R-.12*depth(s.k)),t=2*Math.atan(Math.exp(s.s)),n=o.clone().normalize().negate(),y=V3(0,1,0).addScaledVector(n,-n.y).normalize(),x=V3().crossVectors(y,n),m=new THREE.Matrix4().makeBasis(x,y,n);return{p:o,q:new THREE.Quaternion().setFromRotationMatrix(m),s:R*Math.sin(t)/9}};
  const hangPose=(sway=0)=>{const q=cam.quaternion.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-.1+.03*Math.sin(sway*1.3),.26+.12*Math.sin(sway*.9),.02*Math.sin(sway*1.1))));return{p:cam.localToWorld(eye.at.clone().add(V3(0,.06*Math.sin(sway*1.5),0))),q,s:eye.size}};
  let sway=0;
  const it={
    fonts:numbers,
    paint(){const st=QD.store;rings.forEach(r=>{for(const k in r)r[k].count=0});const m=new THREE.Matrix4();for(let c=1;c<=114;c++){const s=spotOf(c),r=rings[s.k],on=st.gold(c)&&c!==it.hold,out=c===chosen,half=!on&&st.count(c)>0,put=x=>x.setMatrixAt(x.count++,m);m.makeRotationY(-s.phi);put(on||out||half?r.goldRim:r.white);put(out?r.slot:on?r.gold:r.blue);
        for(let j=0;j<4;j++){const o=(c-1)*16+j*4,v=on?[.36,.18,0,1]:[1,1,1,1];if(out)v[3]=0;col.set(v,o)}}
      rings.forEach(r=>{for(const k in r)r[k].instanceMatrix.needsUpdate=true});lab.attributes.color.needsUpdate=true},
    face(c,g){const x=faceC.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,700,1160);face(x,700,1160,c,g);faceT.needsUpdate=true;tileM.color.copy(g?goldC:teal);tileM.metalness=g?.9:0;tileM.roughness=g?.28:.3},
    size(){const d=Math.min(window.devicePixelRatio||1,2)*quality;gl.setPixelRatio(d);gl.setSize(W,H,false);cam.aspect=W/Hv;cam.setViewOffset(W,Hv,0,0,W,H)},
    draw(t){D.rotation.y=theta;cam.fov=eye.fov;aim();cam.updateProjectionMatrix();if(hang&&!hang.fly){sway+=.016;const h=hangPose(calm()?0:sway);F.position.copy(h.p);F.quaternion.copy(h.q);F.scale.setScalar(h.s)}F.visible=!!hang&&hang.show!==false;halo.visible=F.visible&&halo.material.opacity>.01;if(halo.visible){halo.position.copy(F.position).addScaledVector(cam.getWorldDirection(V3()),1.1);halo.scale.setScalar(6.2*F.scale.x)}fl.intensity=F.visible?12*halo.material.opacity:0;fl.position.copy(cam.localToWorld(eye.at.clone().add(V3(-1.6,2.2,2.4))));gl.render(scene,cam)},
    look(o,ms){const a={p:eye.p.clone(),l:eye.l.clone(),fov:eye.fov,at:eye.at.clone(),size:eye.size},go=p=>{eye.p.lerpVectors(a.p,V3(...o.cam),p);eye.l.lerpVectors(a.l,V3(...o.look),p);eye.fov=a.fov+(o.fov-a.fov)*p;eye.at.lerpVectors(a.at,V3(...o.at),p);eye.size=a.size+(o.size-a.size)*p};if(!ms){go(1);return Promise.resolve()}return tween(ms,go)},
    fly(c,down,ms,turns=1){hang.fly=true;const s0=slotPose(c);return tween(ms,p=>{aim();const a=slotPose(c),b=hangPose(sway),q=down?p:1-p,arc=Math.sin(Math.PI*q);F.position.lerpVectors(a.p,b.p,q);F.position.y-=arc*.9;F.quaternion.slerpQuaternions(a.q,b.q,q).multiply(new THREE.Quaternion().setFromAxisAngle(V3(0,1,0),turns*TAU*(down?q-1:1-q)));F.scale.setScalar(a.s+(b.s-a.s)*q);halo.material.opacity=.8*q},ease.io).then(()=>{if(hang)hang.fly=false})},
    halo(x){halo.material.opacity=x},
    toGold(ms){return tween(ms,p=>{tileM.color.copy(teal).lerp(goldC,p);tileM.metalness=.9*p})},
    burst(c){const s=slotPose(c);flash.position.copy(s.p);flash.visible=true;return tween(900,p=>{flash.scale.setScalar(1.5+p*7*s.s);flash.material.opacity=.95*(1-p)},ease.out).then(()=>{flash.visible=false})},
    hit(x,y){aim();const o=cam.position.clone(),d=V3(x/W*2-1,1-y/H*2,.5).unproject(cam).sub(o).normalize();if(hang){const f=F.position.clone().sub(o),k=f.dot(d);if(k>0&&f.addScaledVector(d,-k).length()<1.35*F.scale.x)return'tile'}
      const b=o.dot(d),k=-b+Math.sqrt(Math.max(0,b*b-(o.lengthSq()-R*R))),q=o.addScaledVector(d,k),t=Math.acos(clamp(q.y/R,-1,1)),s=Math.log(Math.tan(t/2)),r=Math.round((S0-s)/B);if(r<0||r>=RINGS)return null;const phi=Math.atan2(q.z,q.x)+theta;return r*N+mod(Math.round(phi/STEP-(r%2)/2),N)+1},
    perPx(){return 2*Math.tan(eye.fov*Math.PI/360)*15/Hv/9.4},
    ok:()=>!gl.getContext().isContextLost()
  };
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault()});canvas.addEventListener('webglcontextrestored',()=>{it.paint();wake()});
  numbers();return it}

/* ---- without 3D: the same dome, drawn flat from below ---- */
function make2D(){
  const g=canvas.getContext('2d');if(!g)return null;let k=1,s=1,burst=null;const shape=(r,w,h)=>{g.beginPath();g.moveTo(r-h,0);g.quadraticCurveTo(r,w*1.9,r+h,0);g.quadraticCurveTo(r,-w*1.9,r-h,0);g.closePath()};
  const it={fonts(){},paint(){},face(c,gold){it.g=gold},size(){k=Math.min(window.devicePixelRatio||1,2);canvas.width=W*k;canvas.height=H*k},halo(){},hit(x,y){const cx=W/2,cy=Hv*.52,r=Math.hypot(x-cx,y-cy)/s;if(hang&&Math.abs(x-cx)<s*.32&&Math.abs(y-cy)<s*.45)return'tile';const j=Math.round((.93-r)/.135);if(j<0||j>5)return null;return j*N+mod(Math.round((Math.atan2(y-cy,x-cx)+theta)/STEP-(j%2)/2),N)+1},perPx:()=>.006,look:()=>Promise.resolve(),ok:()=>true,
    draw(){g.setTransform(k,0,0,k,0,0);g.fillStyle='#06485a';g.fillRect(0,0,W,H);s=Math.max(W,Hv)*.56;g.translate(W/2,Hv*.52);g.fillStyle='#0b8f9b';g.beginPath();g.arc(0,0,s*1.03,0,TAU);g.fill();const st=QD.store;for(let c=1;c<=114;c++){const p=spotOf(c),r=s*(.93-p.k*.135),on=st.gold(c)&&c!==it.hold;g.save();g.rotate(p.phi-theta);shape(r,r*HALF*.68,s*.075);g.fillStyle=c===chosen?'#ffe9a6':on?'#ffb31f':'#0c3da6';g.fill();g.lineWidth=2;g.strokeStyle=on||st.count(c)?'#ffd86e':'#e3f0ee';g.stroke();g.translate(r,0);g.rotate(Math.PI/2);g.fillStyle=on?'#4a2800':'#fff';g.font=`600 ${Math.round(s*.034)}px "Reem Kufi",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(c,0,0);g.restore()}
      if(hang&&hang.show!==false){const q=hang.z??1;g.save();g.scale(q*s/1180,q*s/1180);g.beginPath();g.moveTo(0,-560);g.quadraticCurveTo(560,0,0,560);g.quadraticCurveTo(-560,0,0,-560);g.fillStyle=it.g?'#ffb31f':'#0a9aa6';g.shadowColor='rgba(255,220,130,.9)';g.shadowBlur=60;g.fill();g.shadowBlur=0;g.lineWidth=24;g.strokeStyle='#ffd34d';g.stroke();g.scale(.86,.86);face(g,0,0,hang.c,it.g);g.restore()}},
    fly(c,down,ms){return tween(ms,p=>{hang.z=down?p:1-p},ease.io)},toGold(){it.g=true;wake();return Promise.resolve()},burst:()=>Promise.resolve()};return it}

/* ---- what the rest of the page uses ---- */
const VIEWS={ // seen from where, looking where; "at" is where the tile hangs in front of the eye
  tall:{dome:{cam:[0,-4,7],look:[0,4.6,-3.6],fov:62,at:[0,-.35,-7.2],size:.9},read:{cam:[0,-2.5,4],look:[0,6.5,-6],fov:24,at:[0,9,-7],size:.9},me:{cam:[0,-3.5,1.5],look:[0,8,-1.2],fov:74,at:[0,9,-7],size:.9}},
  wide:{dome:{cam:[0,-3.8,5.4],look:[0,7,-2.4],fov:66,at:[.2,-.55,-6.4],size:.92},read:{cam:[0,-3.8,5.4],look:[0,7,-2.4],fov:66,at:[.2,-.55,-6.4],size:.92},me:{cam:[0,-3.5,1.5],look:[0,8,-1.2],fov:78,at:[0,9,-7],size:.92}}};
VIEWS.tall.list=VIEWS.tall.learn=VIEWS.tall.read;VIEWS.wide.list=VIEWS.wide.learn=VIEWS.wide.dome;
let now3=null;
const size=()=>{if(!T3)return;const r=canvas.parentElement.getBoundingClientRect();W=Math.max(1,r.width);H=Math.max(1,r.height);Hv=clamp(cb.visible?.()??H,40,H);T3.size();wake()};
const draw=(t,still)=>{if(T3&&T3.ok())T3.draw(t,still)};
const near=(x,to,dir)=>{let d=mod(to-x,TAU);if(dir<0)d-=TAU;return d};
async function drop(c){hang={c,show:true};chosen=c;T3.face(c,false);T3.paint();if(calm()){hang.fly=false;hang.z=1;T3.halo(.8);wake();QD.fx.tok()}else{await T3.fly(c,true,950);QD.fx.tok();wake(9000)}}
async function lift(){if(!hang)return;const h=hang;if(!calm())await T3.fly(h.c,false,420,0);if(hang===h){hang=null;chosen=null;T3.halo(0);T3.paint();wake()}}
const dome={
  get chosen(){return chosen},get busy(){return tweens.size>0},
  start(el,o){canvas=el;cb=o;T3=make3D()??(()=>{const c=canvas.cloneNode();canvas.replaceWith(c);canvas=c;return make2D()})();if(!T3)return;size();T3.look(VIEWS[wide()?'wide':'tall'].dome,0);T3.paint();new ResizeObserver(()=>{size();dome.view(mode,0)}).observe(canvas.parentElement);
    Promise.race([document.fonts?.load?.('600 60px "Reem Kufi"','123 الضحى')??0,QD.wait(4000)]).then(()=>{T3.fonts();if(hang)T3.face(hang.c,QD.store.gold(hang.c)&&hang.gold);wake()}).catch(()=>{});
    const xy=e=>{const r=canvas.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
    canvas.addEventListener('pointerdown',e=>{if(e.button)return;const[x,y]=xy(e);drag={id:e.pointerId,x,y,x0:x,y0:y,t0:e.timeStamp,moved:false,L:[[e.timeStamp,x]]};vel=0;try{canvas.setPointerCapture(e.pointerId)}catch{}wake()});
    canvas.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const[x,y]=xy(e);if(Math.hypot(x-drag.x0,y-drag.y0)>9)drag.moved=true;if(drag.moved&&!dome.locked)turnTo(theta-(x-drag.x)*T3.perPx());drag.x=x;drag.y=y;drag.L.push([e.timeStamp,x]);while(drag.L.length>2&&e.timeStamp-drag.L[0][0]>90)drag.L.shift();wake()});
    const up=e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;if(!d.moved){if(e.type==='pointerup'&&!dome.locked){const h=T3.hit(d.x,d.y);if(h==='tile')cb.open?.(hang.c);else if(h&&mode!=='read')cb.tap?.(h)}return}
      const a=d.L[0],b=d.L.at(-1),v=b[0]>a[0]?-(b[1]-a[1])*T3.perPx()/((b[0]-a[0])/1000):0;if(e.timeStamp-b[0]>120||dome.locked)return;if(Math.abs(v)>1.5&&mode!=='read'){QD.fx.whoosh(clamp(Math.abs(v)/12,.1,1));cb.flick?.(clamp(v,-16,16))}else{vel=v;wake()}};
    canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);
    ready=true;if(!calm()){const a=theta;ready=false;tween(1900,p=>{theta=a-2.4*(1-p)},ease.out).then(()=>{ready=true})}wake()},
  size,wake,
  paint(){T3?.paint();wake()},
  view(m,ms=650){const o=VIEWS[wide()?'wide':'tall'][m]??VIEWS.tall.dome,same=now3===o;mode=m;now3=o;if(!T3||(same&&ms))return;T3.look(o,calm()?0:ms);wake()},
  // spins, and stops with chapter c in front; v = how fast it was flicked
  async spin(c,v=-11){if(!T3)return;const my=++job;dome.locked=true;vel=0;tweens.forEach(t=>{if(t.spin)tweens.delete(t)});try{await lift();const to=spotOf(c).phi-FRONT;
      if(calm()){theta=to;T3.paint();wake()}
      else{const dir=Math.sign(v)||-1,sp=clamp(Math.abs(v),6.5,15);let A=Math.abs(near(theta,to,dir)),want=sp*3.5/3.2;while(A<want-Math.PI)A+=TAU;const from=theta;await tween(3200*A/sp,p=>turnTo(from+dir*A*p),p=>1-Math.pow(1-p,3.2));theta=to}
      if(my!==job)return false;await drop(c);return my===job}finally{if(my===job)dome.locked=false}},
  async show(c){if(!T3)return;if(hang?.c===c&&!hang.fly)return true;const my=++job;dome.locked=true;try{await lift();const to=spotOf(c).phi-FRONT;let d=near(theta,to,1);if(d>Math.PI)d-=TAU;const from=theta;if(calm())theta=to;else await tween(350+Math.abs(d)*260,p=>turnTo(from+d*p));if(my!==job)return false;await drop(c);return my===job}finally{if(my===job)dome.locked=false}},
  still(c){if(!T3)return;job++;theta=spotOf(c).phi-FRONT;hang={c,show:true,z:1};chosen=c;T3.face(c,false);T3.halo(.8);T3.paint();wake()}, // without any movement, for coming back
  async gild(c){if(!T3)return;const my=++job;dome.locked=true;try{T3.hold=c;const to=spotOf(c).phi-FRONT;let d=near(theta,to,1);if(d>Math.PI)d-=TAU;if(hang?.c!==c||calm()){theta=to;hang={c,show:true,z:1};chosen=c;T3.face(c,false);T3.halo(.8);T3.paint()}else{const from=theta;await tween(300,p=>{theta=from+d*p})}wake(400);
      if(calm()){T3.hold=null;hang=null;chosen=null;T3.paint();wake();QD.fx.gold();return}
      await QD.wait(520);await T3.toGold(620);T3.face(c,true);if(my!==job)return;await QD.wait(260);await T3.fly(c,false,1150,2);T3.hold=null;hang=null;chosen=null;T3.halo(0);T3.paint();QD.fx.gold();T3.burst(c);wake(1600)}finally{T3.hold=null;if(my===job)dome.locked=false}},
  drop:c=>drop(c),lift
};
QD.dome=dome;QD.ringOf=ringOf;
}
