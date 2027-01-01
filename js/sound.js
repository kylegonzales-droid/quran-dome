// Two things: the small sound effects (made here, nothing is loaded) and the reciter.
{
const QD=window.QD;
let ac=null,dry=null,wet=null,hiss=null,recording=false;
function ctx(){
  if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;ac=new A();
    const lim=ac.createDynamicsCompressor();lim.threshold.value=-9;lim.ratio.value=8;lim.release.value=.12;const all=ac.createGain();all.gain.value=2.1;lim.connect(all);all.connect(ac.destination);dry=ac.createGain();dry.connect(lim);
    // the room: a short soft echo as under a stone dome
    const n=Math.floor(ac.sampleRate*1.5),b=ac.createBuffer(2,n,ac.sampleRate);for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);let y=0;for(let i=0;i<n;i++){const t=i/ac.sampleRate,k=Math.exp(-t*4.6)*Math.min(1,t/.012);y+=(Math.random()*2-1-y)*(.55-.28*t);d[i]=y*k}}
    const c=ac.createConvolver();c.buffer=b;wet=ac.createGain();wet.gain.value=.5;wet.connect(c);c.connect(lim);
    const h=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),d=h.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;hiss=h}
  if(ac.state!=='running')ac.resume().catch(()=>{});return ac}
const may=()=>QD.store.set.fx&&!recording&&!play.playing&&!document.hidden&&ctx();
function bus(pan=0,echo=.3){const g=ac.createGain(),p=ac.createStereoPanner?.();if(p){p.pan.value=Math.max(-1,Math.min(1,pan));g.connect(p);p.connect(dry);const e=ac.createGain();e.gain.value=echo;p.connect(e);e.connect(wet)}else g.connect(dry);return g}
const ring=(to,t,f,vol,len,f2)=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+len*.55);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.0015);g.gain.exponentialRampToValueAtTime(vol*.0008,t+len);o.connect(g);g.connect(to);o.start(t);o.stop(t+len+.02)};
const puff=(to,t,f,q,vol,len,f2,rise=.001)=>{const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=hiss;b.type='bandpass';b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+len);b.Q.value=q;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+rise);g.gain.exponentialRampToValueAtTime(vol*.001,t+len);s.connect(b);b.connect(g);g.connect(to);s.start(t,Math.random()*.6);s.stop(t+len+.02)};
const R=(a,b)=>a+Math.random()*(b-a);
let lastTick=-1;
const fx={
  wake:ctx,
  tick(force=.5,pan=0){if(!may())return;const t=ac.currentTime;if(t-lastTick<.022)return;lastTick=t;const b=bus(pan,.22),k=R(.94,1.07),v=.2+.36*force;puff(b,t,3600*k,1.4,v*1.5,.018);ring(b,t,2130*k,v*.5,.05);ring(b,t,3390*k,v*.32,.034);ring(b,t,5270*k,v*.16,.022)}, // two glazed tiles touching
  tok(){if(!may())return;const t=ac.currentTime,b=bus(0,.7);ring(b,t,188,.68,.24,118);ring(b,t,642,.24,.13);ring(b,t,1375,.14,.09);puff(b,t,1500,.8,.42,.03);puff(b,t+.012,420,.9,.28,.09)}, // a tile set down
  whoosh(force=.5){if(!may())return;const b=bus(0,.35);puff(b,ac.currentTime,260,.7,.28+.34*force,.5+.35*force,980,.12)},
  drop(){if(!may())return;const t=ac.currentTime,b=bus(R(-.25,.25),.85),k=R(.92,1.12);ring(b,t,430*k,.42,.13,1080*k);ring(b,t+.085,620*k,.15,.09,1350*k)}, // water in a basin
  gold(){if(!may())return;const t=ac.currentTime;fx.tok();for(let i=0;i<22;i++){const b=bus(R(-.8,.8),.9),f=R(2300,7400),d=.05+Math.pow(i/22,.8)*1.05;ring(b,t+d,f,R(.022,.066),R(.35,1));ring(b,t+d,f*R(2.3,2.8),.013,.2)}puff(bus(0,.8),t+.05,5200,.5,.05,1.1,7600,.35)}, // light running over gold leaf
  right(){if(!may())return;const t=ac.currentTime,b=bus(0,.4);for(const[d,f]of[[0,610],[.085,830]]){ring(b,t+d,f,.16,.085);ring(b,t+d,f*2.76,.05,.04);puff(b,t+d,f*2,1.2,.09,.015)}}, // two taps on wood
  wrong(){if(!may())return;const t=ac.currentTime,b=bus(0,.25);ring(b,t,172,.5,.17,120);ring(b,t,344,.12,.12,250);puff(b,t,300,1,.28,.07)},
  tap(){if(!may())return;const b=bus(0,.1);puff(b,ac.currentTime,2400,1.1,.44,.016);ring(b,ac.currentTime,1240,.2,.03)},
  piece(){if(!may())return;const t=ac.currentTime,b=bus(R(-.2,.2),.3),k=R(.95,1.06);ring(b,t,900*k,.34,.08);ring(b,t,2480*k,.14,.045);puff(b,t,2600,1.2,.34,.016)}
};
for(const e of['pointerdown','pointerup','touchend','click','keydown'])addEventListener(e,()=>{if(QD.store?.set.fx)ctx()},{passive:true,capture:true}); // a browser opens the sound only at a real touch

/* ---- the reciter ---- */
const files=new Map(), bits=new Map(), el=new Audio(); el.preload='auto'; el.setAttribute('playsinline','');
let url='',now=null,raf=0,ticket=0,gapT=0,held=false,wake=null,ranged=null; const subs=new Set(), tell=()=>subs.forEach(f=>f(now));
const DELAY=1105/24; // ms by which an MP3 decoder is late
const has=c=>!!QD.AUDIO[c], name=c=>String(c).padStart(3,'0'), parts=c=>QD.AUDIO[c]?.[3]; // parts: a long chapter lies in several files, each [first verse, first frame, bytes, id, begin]
// With an id the file lies in the media store of the artifact (one version of an artifact holds 256 MB at most): a small film with a still picture, and the recording begins in it at byte "begin". On a website it is an ordinary file.
const where=(c,k)=>{const p=parts(c)?.[k],id=name(c)+(p?'-'+(k+1):'');return p?.[3]&&!QD.web?{id,url:'/_blob/'+p[3],off:p[4],size:p[2]}:{id,url:`audio/${id}.mp3`,off:0,size:p?p[2]:QD.AUDIO[c][2]}};
async function read(r,size,f){ // the bytes of an answer, and how much of it has come
  const all=+r.headers.get('content-length')||size;if(!r.body?.getReader)return new Uint8Array(await r.arrayBuffer());
  const rd=r.body.getReader(),L=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;L.push(value);n+=value.length;f.p=Math.min(1,n/all);f.subs.forEach(s=>s(f.p))}const u=new Uint8Array(n);let o=0;for(const x of L){u.set(x,o);o+=x.length}return u}
function keep(id,make){const f={subs:new Set(),p:0};f.data=make(f);f.data.catch(()=>files.delete(id));files.set(id,f);if(files.size>4)for(const k of files.keys())if(k!==id){files.delete(k);break}return f}
const ask=async(s,o)=>{const r=await fetch(s.url,o);if(!r.ok)throw Error('sound '+r.status);return r};
const whole=async(r,s,f)=>{const u=(await read(r,s.off+s.size,f)).subarray(s.off,s.off+s.size);if(u.length!==s.size||u[0]!==255)throw Error('sound '+s.id+' is not whole');return u}; // every frame of an MP3 begins with 255
function load(s,progress){ // one whole file, once
  const f=files.get(s.id)??keep(s.id,async f=>whole(await ask(s),s,f));if(progress){f.subs.add(progress);progress(f.p)}return f.data}
async function grab(c,a,b,progress){ // the sound from a to b (ms in the chapter): {u: its bytes, f: the number of the first frame}
  const B=QD.AUDIO[c][1]*3,P=parts(c);if(!P)return{u:await load(where(c),progress),f:0};
  const i=Math.max(0,Math.floor((a+DELAY)/24)-1),j=Math.ceil((b+DELAY)/24)+1;let k=0;while(k+1<P.length&&P[k+1][1]<=i+1)k++;
  const[,f,size]=P[k],s=where(c,k),id=s.id,x=Math.max(0,i-f),y=Math.min(size/B,j-f),key=`${id}:${x}-${y}`;
  if(!files.has(id)&&ranged!==false&&(y-x)*B<size*.8){ // only the part that is needed; a server that cannot do that sends the whole file, and that is fine too
    let q=bits.get(key);if(!q){q=(async()=>{const r=await ask(s,{headers:{Range:`bytes=${s.off+x*B}-${s.off+y*B-1}`}});if(r.status!==206){ranged=false;keep(id,f=>whole(r,s,f)).subs.add(progress??(()=>{}));return null}const u=await read(r,(y-x)*B,{subs:new Set(progress?[progress]:[])});if(u.length!==(y-x)*B||u[0]!==255){ranged=false;return null}ranged=true;return u})();
      q.then(u=>{if(!u)bits.delete(key)},()=>bits.delete(key));bits.set(key,q);if(bits.size>16)bits.delete(bits.keys().next().value)}
    const u=await q;if(u)return{u,f:f+x}}
  return{u:await load(s,progress),f}}
const cut=(c,g,a,b)=>{const B=QD.AUDIO[c][1]*3,n=g.u.length/B,i=Math.max(0,Math.floor((a+DELAY)/24)-1-g.f),j=Math.min(n,Math.ceil((b+DELAY)/24)+1-g.f);return{bytes:g.u.subarray(i*B,j*B),at:(i+g.f)*24-DELAY,frames:j-i}}; // every frame is 24 ms and stands alone
const SILENT='data:audio/wav;base64,UklGRnQAAABXQVZFZm10IBAAAAABAAEAgD4AAAB9AAACABAAZGF0YVAAAAA'+'A'.repeat(107)+'=';
let unlocked=false;const unlock=()=>{if(unlocked)return;unlocked=true;try{el.src=SILENT;el.play().catch(()=>{unlocked=false})}catch{}};
function put(blob){const old=url;url=URL.createObjectURL(blob);el.src=url;if(old)setTimeout(()=>URL.revokeObjectURL(old),500)}
const free=()=>{held=false;const w=wake;wake=null;w?.()};
function stop(){ticket++;cancelAnimationFrame(raf);clearTimeout(gapT);el.onended=el.onerror=null;if(!el.paused)el.pause();const was=now;now=null;free();if(was){was.word?.(-1,was.v);was.end?.(false);tell()}}
function done(word,v){const f=now;now=null;ticket++;cancelAnimationFrame(raf);word?.(-1,v);f?.end?.(true);tell()}
async function run(job,make){ // job:{c,v,word,verse,end,progress}
  stop();unlock();const my=ticket;now={...job,loading:true};tell();
  try{await make(my,p=>{if(ticket===my)job.progress?.(p)});return ticket===my}
  catch(e){if(ticket===my){console.warn(e);job.fail?.(e);stop();if(!job.quiet)QD.note(e?.name==='NotAllowedError'?'Press Listen once more to start the sound.':/^sound 40[134]$/.test(e?.message)?'This recording is not open to you here. The chapters from 49 on still play.':'The recitation could not be loaded. Are you online?')}return false}}
async function begin(blob,rate,my,follow,ended){put(blob);el.defaultPlaybackRate=el.playbackRate=rate;el.preservesPitch=true;el.webkitPreservesPitch=true;el.onended=()=>{if(ticket===my)ended()};if(held)await new Promise(r=>wake=r);if(ticket!==my)return;await el.play();el.playbackRate=rate;if(ticket!==my)return;if(held)el.pause();now.loading=false;tell();cancelAnimationFrame(raf);const go=()=>{if(ticket!==my)return;follow(el.currentTime*1000);raf=requestAnimationFrame(go)};go()}
const wordAt=(t,ms)=>{let k=-1;for(let i=2;i<t.length;i+=2)if(ms>=t[i]-30)k=(i-2)/2;return k};
const play={
  get playing(){return!!now},get now(){return now},get held(){return held},get silent(){return el.paused},on:f=>subs.add(f),has,stop,unlock,
  load:(c,p)=>parts(c)?Promise.resolve():load(where(c),p), // a long chapter is loaded verse by verse
  pause(){if(!now||held)return;held=true;el.pause();tell()},
  resume(){if(!held)return;const w=wake;free();if(!w&&now&&!now.loading)el.play().catch(e=>{console.warn(e);stop()});tell()},
  verse(c,verse,{slow=false,loop=false,turn=false,word,end,progress,gap}={}){ // one verse; loop: again and again; turn: silence of the same length after it, for you
    const t=verse.t;let last=-2;return run({c,v:verse.v,word,end,progress},async(my,p)=>{const g=await grab(c,t[0],t[1],p);if(ticket!==my)return;const x=cut(c,g,t[0],t[1]),blob=new Blob([x.bytes],{type:'audio/mpeg'});
      const once=()=>begin(blob,slow?.75:1,my,ms=>{const k=wordAt(t,x.at+ms);if(k!==last){last=k;word?.(k,verse.v)}},()=>{word?.(-1,verse.v);last=-2;
        if(turn){const len=(t[1]-t[0])*(slow?1.45:1.15)+700;cancelAnimationFrame(raf);gap?.(len);gapT=setTimeout(()=>{if(ticket===my){gap?.(0);once().catch(()=>stop())}},len)}
        else if(loop)gapT=setTimeout(()=>{if(ticket===my)once().catch(()=>stop())},450);
        else done()});
      await once()})},
  list(c,L,{word,verse,end,progress,tick,slow,quiet,fail,all=false}={}){ // several verses in one piece; a long chapter goes on from file to file. tick: the time in the chapter, in every picture
    L=L.filter(x=>x.t);if(!L.length)return;const P=parts(c),R=[];let lv=-1,lw=-2;
    for(const x of L){let k=0;if(P)while(k+1<P.length&&x.v>=P[k+1][0])k++;if(R.at(-1)?.k===k)R.at(-1).L.push(x);else R.push({k,L:[x]})}
    return run({c,v:L[0].v,all,word,end,progress,quiet,fail},async(my,p)=>{const one=async n=>{now.loading=true;const Z=R[n].L,a=Z[0].t[0],b=Z.at(-1).t[1],g=await grab(c,a,b,p);if(ticket!==my)return;const x=cut(c,g,a,b),N=R[n+1]?.L;
        await begin(new Blob([x.bytes],{type:'audio/mpeg'}),slow?.75:1,my,ms=>{const p=x.at+ms;let i=0;while(i+1<Z.length&&p>=Z[i+1].t[0]-120)i++;const V=Z[i];if(V.v!==lv){if(lv>=0)word?.(-1,lv);lv=V.v;lw=-2;now.v=lv;verse?.(lv)}const k=wordAt(V.t,p);if(k!==lw){lw=k;word?.(k,V.v)}tick?.(p,V)},()=>N?one(n+1).catch(e=>{console.warn(e);if(ticket===my)stop()}):done(word,lv));
        if(N)grab(c,N[0].t[0],N.at(-1).t[1]).catch(()=>{})};await one(0)})},
  warm(c,L){L=L.filter(x=>x.t);if(L.length&&has(c))grab(c,L[0].t[0],L.at(-1).t[1]).catch(()=>{})}, // gets a piece ready before it is needed
  all:(c,L,from,o={})=>play.list(c,L.filter(x=>x.v>=from),{...o,all:true}), // from one verse to the end of the chapter
  async samples(c,a,b){ // the exact piece as numbers, for single words and for drawing
    const x=cut(c,await grab(c,a,b),a,b),A=ctx();if(!A)return null;const buf=await A.decodeAudioData(x.bytes.slice().buffer),r=buf.sampleRate,d=buf.getChannelData(0);
    const lost=Math.max(0,Math.min(1105,x.frames*576-Math.round(buf.duration*24000))),at=x.at+lost/24,i=Math.max(0,Math.round((a-at)/1000*r)),j=Math.min(d.length,Math.round((b-at)/1000*r));return{d:d.slice(i,j),r}},
  word(c,verse,i,{slow=false,end,start,progress}={}){const t=verse.t,a=t[2+i*2]-12,b=t[3+i*2]+18;
    return run({c,v:verse.v,w:i,end,progress},async(my,p)=>{await grab(c,a,b,p);const{d,r}=await play.samples(c,a,b);if(ticket!==my)return;fade(d,r);await begin(wav(d,r),slow?.7:1,my,()=>{},()=>done());start?.((b-a)/(slow?.7:1))})},
  blob(b,{end}={}){stop();unlock();const my=ticket;now={own:true,end};tell();return begin(b,1,my,()=>{},()=>done()).catch(e=>{console.warn(e);stop()})},
  get time(){return el.currentTime},get length(){return el.duration}
};
const fade=(d,r)=>{const a=Math.round(r*.01),z=Math.round(r*.03);for(let i=0;i<a&&i<d.length;i++)d[i]*=i/a;for(let i=0;i<z&&i<d.length;i++)d[d.length-1-i]*=i/z};
function wav(d,r){const b=new DataView(new ArrayBuffer(44+d.length*2)),s=(o,t)=>[...t].forEach((c,i)=>b.setUint8(o+i,c.charCodeAt(0)));s(0,'RIFF');b.setUint32(4,36+d.length*2,true);s(8,'WAVEfmt ');b.setUint32(16,16,true);b.setUint16(20,1,true);b.setUint16(22,1,true);b.setUint32(24,r,true);b.setUint32(28,r*2,true);b.setUint16(32,2,true);b.setUint16(34,16,true);s(36,'data');b.setUint32(40,d.length*2,true);for(let i=0;i<d.length;i++)b.setInt16(44+i*2,Math.max(-1,Math.min(1,d[i]))*32767,true);return new Blob([b.buffer],{type:'audio/wav'})}
QD.fx=fx;QD.play=play;QD.ctx=ctx;QD.setRecording=x=>{recording=x;if(x)stop()};
}
