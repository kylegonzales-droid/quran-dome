// Films: the stories to watch, inside this page. The pictures move like a paper theatre (theatre.js), the reciter recites the verses with the English below,
// and a voice reads the lines that are ours. Without a voice there is time to read. No music, no people, nothing from another site.
{
const QD=window.QD,{$,$$,esc,icon,leaf,clamp,row,note,many,card}=QD,st=QD.store,K=QD.today.kit;
const OPT={len:'short',voice:true,en:false,ar:true,say:false,who:''};
const opt=()=>({...OPT,...st.set.film}), set=o=>st.put({film:{...st.set.film,...o}});
const files=new Map(),get=f=>{if(!files.has(f)){const p=fetch(f).then(r=>{if(!r.ok)throw Error(f+' '+r.status);return r.json()});p.catch(()=>files.delete(f));files.set(f,p)}return files.get(f)};
const FIRE=/fire|flame|goldmelt|chainmail|clay|burningtree/;

/* ---- the clock of the film: it stands still while the film is paused ---- */
let F=null; // the film that is open: {id,m,steps,n,beats,i,tok,paused,...}
let clock=0,waits=[],raf=0,last=0;
const sleep=ms=>new Promise(r=>waits.push({at:clock+ms,r}));
const release=()=>{const w=waits;waits=[];w.forEach(x=>x.r())}; // whoever waited looks whether it is still their turn
function tick(now){raf=requestAnimationFrame(tick);const dt=Math.min(100,now-last);last=now;if(!F||F.paused)return;clock+=dt;for(const w of waits.filter(w=>clock>=w.at)){waits.splice(waits.indexOf(w),1);w.r()}F.follow?.(clock);bar();
  if(QD.play.now&&!QD.play.now.loading&&QD.play.silent&&!QD.play.held){if((F.still=(F.still??0)+dt)>900){F.still=0;pause()}}else F.still=0} // something outside has stopped the sound, a call for example

/* ---- the voice: Claude's where this page may use it, else the one of the device ---- */
const synth=window.speechSynthesis;
let T=null,tts='wait',drawn=false,loud=false,resting=false,worked=false,ctl=null,held=null; // tts: wait, yes, no, or off (the viewer has turned it off: then no other voice speaks for it). drawn: the platform has its own sound button, loud: it is on
const ask=()=>ask.p??=(async()=>{try{T=await window.claude?.use?.('tts')??null}catch{T=null}tts=T?'yes':'no';T?.onSound?.(e=>{drawn=e.drawn;loud=e.on;F&&buttons()});if(F)slot();return T})();
const ODD=/albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|kathy|ralph|eddy|flo\b|grandma|grandpa|reed|rocko|sandy|shelley|espeak/i;
const LIKE=['ava','zoe','serena','daniel','evan','oliver','kate','samantha','karen','moira','sonia','ryan','google uk english male','google uk english female','aria','google us english','libby','george','hazel'];
const people=()=>{if(!synth)return[];const S=v=>{const n=v.name.toLowerCase(),k=LIKE.findIndex(w=>n.includes(w));return(/premium/.test(n)?60:0)+(/enhanced|natural|neural/.test(n)?45:0)+(/siri/.test(n)?30:0)+(/google/.test(n)?12:0)+(k<0?0:20-k)+(/en[-_]gb/i.test(v.lang)?3:0)+(v.default?2:0)};
  return synth.getVoices().filter(v=>/^en\b/i.test(v.lang)&&!ODD.test(v.name)).map(v=>[S(v),v]).sort((a,b)=>b[0]-a[0]).map(x=>x[1]).slice(0,8)};
const mine=()=>{const L=people();return L.find(v=>v.voiceURI===opt().who)??L[0]};
const source=()=>tts==='yes'?'claude':tts==='off'?null:synth&&people().length?'device':null; // who could speak here
const speaks=()=>opt().voice&&!resting&&(source()==='claude'?!drawn||loud:source()==='device');
const aloud=t=>t.replace(/ ?ﷺ/g,', peace be upon him,').replace(/[“”"\[\]]/g,'').replace(/[‘’`´]/g,"'").replace(/, peace be upon him,(?=[.,;:!?])/g,', peace be upon him').replace(/\s+/g,' ').trim();
const sentences=(t,max=230)=>{const L=[];for(const s of t.match(/[^.!?]+[.!?]*["')]*\s*/g)??[t]){if(L.length&&(L.at(-1)+s).length<90)L[L.length-1]+=s;else L.push(...cutText(s.trim(),max))}return L.map(s=>s.trim()).filter(Boolean)};
function device(lines,on){ // sentence by sentence: so a pause can begin again at the sentence
  const Q=lines.flatMap((t,l)=>sentences(t).map(s=>[s,l]));let i=0,cur=null,dog=0,over=false,end;const p=new Promise(r=>end=v=>{if(over)return;over=true;clearTimeout(dog);r(v)});
  const go=()=>{if(over)return;if(i>=Q.length)return end(true);const[s,l]=Q[i],u=new SpeechSynthesisUtterance(s),v=mine();if(v){u.voice=v;u.lang=v.lang}else u.lang='en-GB';u.rate=.94;let began=false;cur=u;QD.film.said=u; // the page keeps it, or some browsers lose it in the middle
    u.onstart=()=>{began=worked=true;on?.(l)};u.onend=()=>{if(cur!==u)return;clearTimeout(dog);i++;go()};u.onerror=e=>{if(cur!==u)return;console.warn('voice',e.error);end(false)};
    clearTimeout(dog);dog=setTimeout(()=>{if(cur===u&&!began){cur=null;synth.cancel();end(false)}else dog=setTimeout(()=>{if(cur===u){cur=null;synth.cancel();i++;go()}},s.length*110+6000)},4000);synth.speak(u)};
  const halt=()=>{cur=null;clearTimeout(dog);synth.cancel()};
  ctl={pause:halt,resume:()=>setTimeout(go,70),stop(){halt();end(false)}};if(F?.paused)halt();else go();return p}
async function claude(lines,on){
  const off=[],who=['buttery','airy','glassy','rounded'].includes(opt().who)?{voice:opt().who}:{};let dog;
  try{const slow=new Promise((_,no)=>dog=setTimeout(()=>{if(T.active?.()!==true||!off.began){T.stop().catch(()=>{});no({code:'slow'})}},15000));
    ctl={pause:()=>T.pause().catch(()=>{}),resume:()=>T.resume().catch(()=>{}),stop:()=>T.stop().catch(()=>{})};off.push(T.onLine(e=>{off.began=true;clearTimeout(dog);on?.(+e.id)}));
    const L=lines.map((text,i)=>({text,id:String(i),gapBeforeMs:i?260:0}));for(let i=0;i<L.length;i+=60)await Promise.race([T.speak(L.slice(i,i+60),{language:'en',rate:.97,...who}),slow]);return true}
  catch(e){const c=e?.code,w=e?.reason;if(c==='stopped'&&['viewer_stopped','interrupted','hidden','time_limit'].includes(w)){if(F&&!F.paused)pause();return'again'}if(c==='stopped')return false;
    console.warn('voice',c??e);if(c==='not_granted'){tts='off';F&&buttons()}else if(c!=='no_gesture'&&c!=='busy'){resting=true;if(F)note('The voice cannot speak right now. You have time to read.')}return false}
  finally{clearTimeout(dog);off.forEach(f=>f())}}
async function speak(lines,on){ // true when all was said
  lines=lines.map(aloud).filter(Boolean);const tok=F?.tok;if(!speaks()||!lines.length)return false;
  for(;;){const how=source(),ok=await(how==='claude'?claude(lines,on):device(lines,on));ctl=null;if(!F||F.tok!==tok)return false;if(ok==='again'){await go();if(!F||F.tok!==tok)return false;if(speaks())continue;return false}if(!ok&&how==='device'&&(!worked||++F.dumb>1))resting=true;return ok===true}}
const go=()=>new Promise(r=>{if(!F?.paused)return r();held=r}); // waits until the film goes on
const quiet=()=>{const c=ctl;ctl=null;c?.stop();if(!c&&synth?.speaking)synth.cancel()};
let opened=false;const unlock=()=>{QD.play.unlock();if(opened||!synth||tts==='yes')return;opened=true;try{synth.getVoices();const u=new SpeechSynthesisUtterance(' ');u.volume=0;synth.speak(u)}catch{}}; // a browser lets a voice begin only at a real touch

/* ---- cutting a text for the screen: never a word more or less ---- */
function cutText(t,max){ // into even parts; best at the end of a sentence, then at a semicolon, a comma, a space
  const n=Math.ceil(t.length/max),L=[];let a=0;if(n<2)return[t];
  for(let k=n;k>1;k--){const want=a+(t.length-a)/k,lo=Math.max(a+20,want-max*.42),hi=Math.min(t.length-12,a+max*1.12);let best=-1,bs=1e9;
    for(let i=Math.floor(lo);i<=hi;i++){if(t[i]!==' ')continue;const p=t.slice(Math.max(0,i-3),i),s=Math.abs(i-want)/max*2.4+(/[.!?][”"’')\]]*$/.test(p)?0:/[;:—][”"’')\]]*$/.test(p)?.35:/[,–-][”"’')\]]*$/.test(p)?.6:1.25);if(s<bs){bs=s;best=i}}
    if(best<0)break;L.push(t.slice(a,best));a=best+1}
  L.push(t.slice(a));return L}
const MARK=/[\u06D6-\u06DB]/;
function groups(x,max){ // the Arabic words of a verse in groups for the screen; best where the reciter rests or where a stop sign stands
  const n=x.w.length,g=Math.ceil(n/max),B=[0];if(g<2)return[[0,n]];
  for(let k=1;k<g;k++){const want=Math.round(k*n/g);let best=want,bs=-1e9;for(let i=Math.max(B.at(-1)+2,want-3);i<=Math.min(n-2,want+3);i++){const rest=x.t?Math.min(900,x.t[2+i*2]-x.t[1+i*2]):0,s=rest/260+(MARK.test(x.w[i-1][0])?1.6:0)-Math.abs(i-want)*.5;if(s>bs){bs=s;best=i}}B.push(best)}
  return B.map((a,i)=>[a,B[i+1]??n])}
const words=t=>t.split(/\s+/).length, time=t=>1500+words(t)*335; // how long someone reads

/* ---- what the film shows ---- */
const box=()=>$('#film .ftx');
function frame(html,cls=''){ // the new text comes softly, the old one goes
  const b=box();if(!b)return null;const e=document.createElement('div');e.className='fr '+cls;e.innerHTML=html;$$('.fr',b).forEach(o=>{if(QD.calm()||!o.animate){o.remove();return}o.classList.add('off');o.style.pointerEvents='none';const a=o.animate([{opacity:getComputedStyle(o).opacity},{opacity:0}],{duration:220,fill:'forwards'});a.onfinish=a.oncancel=()=>o.remove();setTimeout(()=>o.remove(),400)});
  b.append(e);fit(e);if(!QD.calm()&&e.animate)e.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:480,delay:120,fill:'backwards',easing:'ease-out'});return e}
function fit(e){if(!e)return;const b=box();e.style.setProperty('--k',1);for(let k=1;k>.6&&e.scrollHeight>b.clientHeight+2;){k-=.05;e.style.setProperty('--k',k)}}
const swap=(e,html)=>{if(!e)return;e.innerHTML=html;if(!QD.calm())e.animate?.([{opacity:0},{opacity:1}],{duration:320,easing:'ease-out'})};
const ref=(c,a,b)=>`${esc(row(c).name)} ${c}:${a}${b!==a?`-${b}`:''}`;

/* ---- the parts of a scene ---- */
async function line(b,tok){ // a title and a line of ours
  frame(`${b.kick?`<p class="kick">${b.kick}</p>`:''}${b.t?`<h2>${esc(b.t)}</h2>`:''}${b.x?`<p class="fl">${esc(b.x)}</p>`:''}`,'ln1');const t0=clock,all=[b.t,b.x].filter(Boolean).join('. ').replace(/([.!?])\. /g,'$1 ');F.follow=t=>F.part=clamp((t-t0)/b.ms,0,.98);
  await sleep(350);if(F?.tok!==tok)return;const ok=await speak([all]);if(F?.tok!==tok)return;await sleep(ok?500:Math.max(300,time(all)-(clock-t0)))}
async function verses(b,tok){ // the reciter, word by word, the English below in step with it
  const o=opt(),wide=F.wide,A=o.ar!==false,has=QD.play.has(b.c)&&b.L.every(x=>x.t)&&!F.mute;let V=null,G=null,E=null,g=-1,e=-1,w=-2;
  const f=frame(`<p class="kick">${b.name}</p>${A?'<p class="fa ar" lang="ar" dir="rtl"></p>':''}${o.say?'<p class="fs"></p>':''}<p class="fe"></p>`,'vs1'),kick=$('.kick',f);
  const parts=(L,from,to)=>{const n=L.reduce((a,s)=>a+s.length,0);let a=0;return L.map(s=>{const r=[from+(to-from)*a/n,s];a+=s.length;return r})};
  function show(x,at){ // at: the time in the chapter, or the time since the verse began
    if(x!==V){V=x;g=e=-1;w=-2;G=groups(x,wide?15:o.say?7:9);const to=x.t?x.t[1]:x.ms,from=x.t?x.t[0]:0;E=parts(cutText(x.e,wide?230:170),from,to);kick.innerHTML=ref(b.c,x.v,x.v)}
    let i=0;while(i+1<G.length&&at>=(x.t?x.t[2+G[i+1][0]*2]-160:x.ms*G[i+1][0]/x.w.length))i++;
    if(i!==g){g=i;const[a,z]=G[i],W=x.w.slice(a,z);if(A)swap($('.fa',f),W.map((q,j)=>`<span data-w="${a+j}">${esc(q[0])}</span>`).join(' '));if(o.say)swap($('.fs',f),W.map((q,j)=>`<span data-w="${a+j}">${QD.say(q[1])}</span>`).join(' '));w=-2;fit(f)}
    let j=0;while(j+1<E.length&&at>=E[j+1][0])j++;if(j!==e){e=j;swap($('.fe',f),(E.length>1&&j?'… ':'')+esc(E[j][1])+(j+1<E.length?' …':''));fit(f)}}
  const mark=k=>{if(k===w)return;w=k;$$('[data-w]',f).forEach(s=>{const n=+s.dataset.w;s.classList.toggle('on',n===k);s.classList.toggle('was',n<k)})};
  const read=async L=>{for(const x of L){x.ms=time(x.e);const t0=clock;f.classList.add('still');const base=b.L.filter(y=>y.v<x.v).reduce((a,y)=>a+(y.ms??time(y.e)),0);F.follow=t=>{show(x,t-t0);F.part=clamp((base+t-t0)/b.ms,0,.98)};show(x,0);await sleep(x.ms);if(F?.tok!==tok)return}};
  if(!has)await read(b.L);
  else{const from=b.L[0].t[0],to=b.L.at(-1).t[1];show(b.L[0],from);F.follow=null;
    let ok,why;do{why='';ok=await new Promise(done=>{let was=null;F.wait=setTimeout(()=>F?.tok===tok&&$('#film').classList.add('busy'),500);
      const p=QD.play.list(b.c,b.L,{quiet:true,tick:(ms,x)=>{if(F?.tok!==tok)return;if(!was){was=1;clearTimeout(F.wait);$('#film').classList.remove('busy')}show(x,ms);F.part=clamp((ms-from)/(to-from),0,.99)},word:k=>{if(F?.tok===tok)mark(k)},fail:e=>why=e?.name,end:done});if(!p)done(false);if(F.paused)QD.play.pause()});if(!ok&&why==='NotAllowedError'&&F?.tok===tok){pause();note('Tap the big button to go on.');await go()}}while(why==='NotAllowedError'&&F?.tok===tok);
    if(F)clearTimeout(F.wait);$('#film')?.classList.remove('busy');if(F?.tok!==tok)return;
    if(!ok){F.mute=true;note('The recitation could not be loaded. You can read the verses.');await read(b.L);if(F?.tok!==tok)return}}
  if(o.en&&speaks()){F.follow=null;if(A){$('.fa',f)?.classList.add('dim')}const L=b.L.flatMap(x=>cutText(x.e,wide?230:170).map((s,i,Q)=>[x,s,i,Q.length]));$('.fe',f).classList.add('big');
    const at=l=>{const[x,s,i,n]=L[l]??[];if(!x||F?.tok!==tok)return;if(x!==V&&A){V=x;G=groups(x,wide?15:9);swap($('.fa',f),x.w.slice(...G[0]).map(q=>`<span class="was">${esc(q[0])}</span>`).join(' '));kick.innerHTML=ref(b.c,x.v,x.v)}swap($('.fe',f),(i?'… ':'')+esc(s)+(i+1<n?' …':''));fit(f)};at(0);await speak(L.map(q=>q[1]),at);if(F?.tok!==tok)return}
  await sleep(550)}
async function hadith(b,tok){ // word for word, in pieces for the screen
  const L=cutText(b.x,F.wide?300:210),ms=L.map(time),f=frame(`<p class="kick">${esc(b.t)}</p><p class="fh"></p><p class="fsrc">${b.src}</p>`,'hs1'),show=i=>{swap($('.fh',f),(i?'… ':'')+esc(L[i])+(i+1<L.length?' …':''));fit(f)};show(0);const t0=clock;F.follow=t=>F.part=clamp((t-t0)/b.ms,0,.98);
  await sleep(300);if(F?.tok!==tok)return;let at=0;const ok=await speak(L,i=>{if(F?.tok===tok&&i!==at){at=i;show(i)}});if(F?.tok!==tok)return;if(ok)return sleep(700);
  for(let i=at;i<L.length;i++){if(i!==at)show(i);await sleep(ms[i]);if(F?.tok!==tok)return}}

/* ---- a story as a list of scenes ---- */
const PLACE=h=>h.s.map(([k,n])=>n===null?'':`${k==='b'?'Sahih al-Bukhari':'Sahih Muslim'} ${esc(n)}`).filter(Boolean).join(', ');
async function make(id){
  await QD.tales.index();const m=QD.tales.any(id);if(!m)throw Error('no story '+id);
  if(m.g==='h'){const x=await K.index(),s=x.stories.find(s=>'h'+s.i===id),h=await K.hadith(s.i),end=s.more?.[0]??h.e.length;
    return{id,m,file:7,foc:x.foc,own:null,h,s,steps:s.c.map((a,i)=>({k:s.p[Math.min(i,s.p.length-1)],B:[{k:'h',t:s.t,x:h.e.slice(a,s.c[i+1]??end).trim().replace(/\s+/g,' '),src:PLACE(h)}]}))}}
  const[o,x,all]=await Promise.all([QD.tales.story(m),QD.tales.index(),get('tales/film.json')]);
  return{id,m,file:m.f,foc:x.foc,own:all[id],o,steps:o.p.map((p,i)=>({k:p.k,p,i}))}}
async function beats(s){ // what happens in one scene, with the texts it needs
  const X=F.x;if(s.B)return s.B.map(b=>({...b,ms:cutText(b.x,210).reduce((a,t)=>a+time(t),0)}));
  const p=s.p,B=[{k:'l',t:p.t,x:p.x,ms:time(p.t+' '+p.x)}],own=X.own?.p[s.i],L=opt().len==='all'||!own?p.q.map(q=>[q.c,q.a,q.b]):own;
  for(const[c,a,b]of L){const T=(await QD.text(c)).filter(x=>x.v>=a&&x.v<=b);B.push({k:'v',c,a,b,L:T,name:ref(c,a,b),ms:QD.play.has(c)&&T.every(x=>x.t)?T.at(-1).t[1]-T[0].t[0]:T.reduce((n,x)=>n+time(x.e),0)})}
  for(const[id,t]of p.h??[]){const h=X.o.h[id],x=(h.e.length<=640?h.e:h.m?h.e.slice(...h.m):'').trim().replace(/\s+/g,' ');if(x)B.push({k:'h',t,x,src:PLACE(h),ms:cutText(x,210).reduce((a,t)=>a+time(t),0)})}
  return B}
const PLAY={l:line,v:verses,h:hadith};

/* ---- running ---- */
const picture=async(k,quick)=>{const X=F.x,tok=F;try{await F.stage.show(k,X.file,X.foc[k]??50,FIRE.test(k));if(quick&&F===tok)F.stage.settle?.()}catch(e){console.warn(e);if(F===tok&&!F.flat)flatten()}};
async function scenes(from,opening){
  const f=F,tok=f.tok=Symbol();release();quiet();QD.play.stop();f.follow=null;f.part=0;f.n=from;const X=f.x,N=X.steps.length;
  if(opening){await picture(X.steps[from].k);if(F?.tok!==tok)return;const m=X.m;f.beats=[];frame(`${m.ar?`<p class="nm" lang="ar" dir="rtl">${esc(m.ar)}</p>`:''}<h1>${esc(m.n)}</h1><p class="fl">${from?`Part ${from+1} of ${N}`:m.g==='h'?`Word for word from ${esc(m.w[2].replace(/^an? /,'an '))}`:m.g==='p'?'The story of a prophet, in the words of the Quran':'In the words of the Quran'}</p>`,'op1');
    const ok=await Promise.all([speak([m.g==='p'?`The story of ${m.n}`:m.n]),sleep(3000)]);if(F?.tok!==tok)return;await sleep(ok[0]?400:200);if(F?.tok!==tok)return}
  for(let n=from;n<N;n++){
    const s=X.steps[n];f.n=n;f.part=0;f.i=0;f.beats=null;f.follow=null;bar();buttons();if(!QD.play.playing)QD.fx.whoosh(.12);picture(s.k);const next=X.steps[n+1];
    let B;try{B=await beats(s)}catch(e){console.warn(e);if(F?.tok!==tok)return;note('The film could not go on. Are you online?');pause();await go();if(F?.tok!==tok)return;n--;continue}if(F?.tok!==tok)return;f.beats=B;
    if(next){f.stage.load?.(next.k,X.file,X.foc[next.k]??50,FIRE.test(next.k)).catch(()=>{});beats(next).then(L=>{for(const b of L)if(b.k==='v'&&F?.tok===tok)QD.play.warm(b.c,b.L)}).catch(()=>{})}
    for(let i=0;i<B.length;i++){f.i=i;f.part=0;f.follow=null;f.at=clock;await PLAY[B[i].k](B[i],tok);if(F?.tok!==tok)return}
    f.part=0;f.i=B.length;const first=QD.tales.reached(X.id,n+1,N,X.m.g!=='h');bar();if(first&&n===N-1)QD.fx.drop();await sleep(450);if(F?.tok!==tok)return}
  ending()}
function ending(){
  const X=F.x,m=X.m,L=QD.tales.list(),i=L.findIndex(t=>t.i===m.i),next=L[i+1]??L[0];F.over=true;F.follow=null;$('#film').classList.add('over');lock(false);
  frame(`<div class="fend">${leaf(2,true)}<div><h2>${esc(m.n)}</h2><p>Watched to the end.</p></div></div><div class="fgo"><button class="btn sun" data-film="${next.i}">${icon('play')}<span class="one">Next: ${esc(next.n)}</span></button>${more(X)&&opt().len!=='all'?`<button class="btn glass" data-f="all">With every verse</button>`:''}<button class="btn glass" data-f="again">${icon('undo')}Watch again</button><button class="btn glass" data-f="read">${icon('learn')}Read the story</button></div>`,'en1');bar();buttons();show(true)}
function bar(){ // the thin lines at the top, one for every scene
  const f=F;if(!f)return;const S=$$('#film .fseg b');if(f.over){S.forEach(b=>b.style.transform='scaleX(1)');return}
  let p=0;if(f.beats?.length){const all=f.beats.reduce((a,b)=>a+b.ms,0);p=(f.beats.slice(0,f.i).reduce((a,b)=>a+b.ms,0)+(f.beats[f.i]?.ms??0)*(f.part??0))/all}S.forEach((b,i)=>b.style.transform=`scaleX(${i<f.n?1:i===f.n?p.toFixed(4):0})`)}

/* ---- controls ---- */
function pause(){if(!F||F.paused||F.over)return;F.paused=true;QD.play.pause();ctl?.pause();F.stage.run(false);lock(false);buttons();show(true)}
function play(){if(!F||!F.paused)return;F.paused=false;last=performance.now();F.stage.run(true);if(QD.play.held)QD.play.resume();ctl?.resume();const h=held;held=null;h?.();lock(true);buttons();show()}
const toggle=()=>F?.over?again():F?.paused?play():pause();
function again(n=0){F.over=false;$('#film').classList.remove('over');F.paused=false;F.stage.run(true);held=null;lock(true);scenes(n,!n);buttons();show()}
function jump(k){if(!F?.x)return;const N=F.x.steps.length;let n=F.n+k;if(F.over)n=k<0?N-1:N;else if(k<0&&(F.i>0||clock-(F.at??clock)>4500))n=F.n;if(n>=N){release();F.tok=Symbol();quiet();QD.play.stop();F.n=N-1;return ending()}again(Math.max(0,n))}
let hideT=0;const show=(stay)=>{const e=$('#film');if(!e)return;e.classList.remove('idle');clearTimeout(hideT);if(!stay&&F&&!F.paused&&!F.over)hideT=setTimeout(()=>{if(F&&!F.paused&&!F.over&&F.wide)e.classList.add('idle')},3400)};
let wl=null;const lock=async v=>{try{if(v&&!wl)wl=await navigator.wakeLock?.request('screen')??null;else if(!v){const w=wl;wl=null;await w?.release()}}catch{wl=null}}; // the screen stays on while the film runs
function buttons(){const e=$('#film');if(!e||!F)return;const p=$('[data-f=play]',e),on=!F.paused&&!F.over;p.innerHTML=icon(F.over?'undo':on?'pause':'play',34);p.setAttribute('aria-label',F.over?'Watch again':on?'Pause':'Go on');e.classList.toggle('stopped',!on);
  const v=$('[data-f=voice]',e),s=source();v.hidden=drawn||!s;v.innerHTML=icon(opt().voice&&!resting?'talk':'mute');v.setAttribute('aria-label',opt().voice?'The voice is on':'The voice is off');v.setAttribute('aria-pressed',!!opt().voice);$('.slot',e).hidden=!drawn}
async function slot(){try{const e=$('#film .slot');if(!T?.soundButton||!e)return;e.hidden=false;drawn=!!await T.soundButton(e,{tone:'dark'});buttons()}catch{drawn=false;buttons()}}
function voice(v=!opt().voice){set({voice:v});resting=false;if(!v)quiet();buttons();note(v?source()==='claude'?'Claude’s voice reads the story lines.':'The voice of your device reads the story lines.':'No voice. You have time to read.',1800)}
const more=X=>!!X.own&&X.steps.some((s,i)=>s.p.q.reduce((n,q)=>n+q.l.length,0)>X.own.p[i].reduce((n,q)=>n+q[2]-q[1]+1,0)); // is there more than the short film shows
const mins=(m,k)=>m?` <span class="soft">${m[k]} min</span>`:'';
function options(){
  const was=!F.paused&&!F.over;pause();const X=F.x,o=opt(),M=X.own?.m,s=source(),sw=(k,t,d='')=>`<button class="line" role="switch" aria-checked="${!!opt()[k]}" data-o="${k}"><span class="grow">${t}${d?`<br><span class="soft small">${d}</span>`:''}</span><i class="switch"></i></button>`;
  const names=s==='claude'?[['','Yours'],['buttery','Buttery'],['airy','Airy'],['glassy','Glassy'],['rounded','Rounded']]:s==='device'?people().slice(0,6).map(v=>[v.voiceURI,v.name.replace(/^(microsoft|google) /i,'').replace(/ online \(natural\)| - english.*$/ig,'')]):[];
  const c=card(`<h3 style="font-size:26px;margin-bottom:10px;padding-right:50px">This film</h3>${more(X)?`<div class="seg" role="group" aria-label="Length"><button data-len="short" aria-pressed="${o.len!=='all'}">Short${mins(M,0)}</button><button data-len="all" aria-pressed="${o.len==='all'}">Every verse${mins(M,1)}</button></div>`:''}
   ${s?sw('voice','A voice reads the story lines',drawn?'Turn it on with the sound button of the film.':s==='claude'?'Claude’s voice':'The voice of your device')+sw('en','It also reads the English meaning','After each recitation. The film gets longer.'):`<p class="soft small" style="margin:14px 0">There is no voice for the story lines in this browser. You get time to read them.</p>`}
   ${names.length>1?`<div class="feel voices" role="group" aria-label="Which voice">${names.map(([k,n])=>`<button class="chip" data-who="${esc(k)}" aria-pressed="${s==='claude'?(names.some(x=>x[0]===o.who)?o.who:'')===k:mine()?.voiceURI===k}">${esc(n)}</button>`).join('')}</div>`:''}
   ${sw('ar','Arabic text')}${sw('say','Easy spelling')}
   <p class="small soft" style="margin-top:14px">Verses recited by Aaqib Azeez. No music, and no person is ever shown. The titles and story lines are ours, written by an AI. The verses and the hadith are word for word.</p><button class="btn" data-o="close" style="width:100%;margin-top:16px">${icon('play')}Go on</button>`,{label:'Options of the film',onclose:()=>{if(!F)return;if(changed)again(F.n);else if(was)play()}});let changed=false;
  c.onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;QD.fx.tap();if(d.o==='close')return QD.closeCard();if(d.o){set({[d.o]:!opt()[d.o]});b.setAttribute('aria-checked',!!opt()[d.o]);if(d.o==='voice'){resting=false;if(!opt().voice)quiet()}changed=true;buttons()}
    if(d.len){set({len:d.len});$$('[data-len]',c).forEach(x=>x.setAttribute('aria-pressed',x===b));changed=true}if(d.who!==undefined){set({who:d.who,voice:true});resting=false;$$('[data-who]',c).forEach(x=>x.setAttribute('aria-pressed',x===b));const v=$('[data-o=voice]',c);v?.setAttribute('aria-checked',true);changed=true;trial()}}}
function trial(){try{if(source()==='claude')T.speak('This is how the story lines sound.',{language:'en',...(opt().who?{voice:opt().who}:{})}).catch(()=>{});else{synth.cancel();const u=new SpeechSynthesisUtterance('This is how the story lines sound.'),v=mine();u.voice=v;u.lang=v.lang;u.rate=.94;setTimeout(()=>synth.speak(u),60)}}catch{}}

/* ---- opening and closing ---- */
function flatten(){ // no paper theatre here: the pictures as they are, one after the other
  F.stage?.end?.();const c=$('#film canvas');if(c)c.remove();const b=document.createElement('div');b.className='flat';$('#film').prepend(b);F.flat=true;let at=null;
  F.stage={size:(h,w)=>b.classList.toggle('full',w),run:v=>b.classList.toggle('still',!v),end(){},settle(){},load:async k=>{new Image().src=`pics/${k}.webp`},async show(k,_,foc){if(at===k)return;at=k;const im=new Image();im.alt='';im.src=`pics/${k}.webp`;im.style.objectPosition=`50% ${foc}%`;await im.decode().catch(()=>{});if(at!==k)return;const old=$$('img',b);b.append(im);if(QD.calm()||!im.animate){old.forEach(o=>o.remove());return}const a=im.animate([{opacity:0},{opacity:1}],{duration:900});a.onfinish=a.oncancel=()=>old.forEach(o=>o.remove())}};
  size();const s=F.x?.steps[F.n];if(s)F.stage.show(s.k,0,F.x.foc[s.k]??50)}
function size(){if(!F)return;const w=F.wide=innerWidth>innerHeight*1.02;$('#film').classList.toggle('wide',w);F.stage.size(w?innerHeight:Math.round(innerHeight*.63),w);fit($('#film .fr:not(.off)'));show()}
async function open(id,n){ // inside the tap, so that sound may begin
  unlock();ask();QD.play.stop();const again1=!!F;if(F){F.tok=Symbol();release();quiet()}else QD.fx.tap();
  if(!again1){const e=document.createElement('div');e.id='film';e.tabIndex=-1;e.setAttribute('role','dialog');e.setAttribute('aria-modal','true');e.innerHTML=`<canvas aria-hidden="true"></canvas><div class="fshade"></div><div class="ftop"><div class="fseg"></div><div class="row"><button class="fb" data-f="close" aria-label="Close the film">${icon('close')}</button><b class="ftt"></b><span class="slot" hidden></span><button class="fb" data-f="voice" hidden></button><button class="fb" data-f="options" aria-label="Options">${icon('gear')}</button></div></div><div class="ftx"></div><div class="dots fbusy" role="status"><i></i><i></i><i></i></div><div class="fctl"><button class="fb" data-f="prev" aria-label="Back">${icon('back',30)}</button><button class="fb main" data-f="play" aria-label="Pause">${icon('pause',34)}</button><button class="fb" data-f="next" aria-label="Next part">${icon('next',30)}</button></div>`;
    document.body.append(e);$('#app').inert=true;F={id,paused:false,n:0,from:document.activeElement};const c=$('canvas',e),th=QD.calm()?null:QD.theatre?.(c);if(th){F.stage=th;th.lost=()=>F&&!F.flat&&flatten()}else flatten();wireFilm(e);last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(tick)}
  const f=F,e=$('#film');Object.assign(f,{id,x:null,over:false,paused:false,mute:false,dumb:0});held=null;e.classList.remove('over');e.classList.add('busy');box().innerHTML='';size();buttons();lock(true);f.stage.run(true);
  try{const x=await make(id);if(F!==f||f.id!==id)return;f.x=x;e.classList.remove('busy');e.setAttribute('aria-label',`Film: ${x.m.n}`);$('.ftt',e).textContent=x.m.n;const N=x.steps.length;$('.fseg',e).innerHTML='<i><b></b></i>'.repeat(N);
    n=clamp(n??0,0,N-1);if(tts==='wait')await Promise.race([ask(),new Promise(r=>setTimeout(r,900))]);if(F!==f||f.id!==id)return;slot();buttons();e.focus({preventScroll:true});await scenes(n,true)}
  catch(err){console.warn(err);if(F===f&&!f.x){close();note('The film could not be loaded. Are you online?')}}}
function close(){
  const f=F;if(!f)return;F=null;f.tok=null;release();quiet();QD.play.stop();cancelAnimationFrame(raf);clearTimeout(hideT);clearTimeout(f.wait);lock(false);f.stage.end();T?.soundButton?.(null)?.catch?.(()=>{});$('#film').remove();$('#app').inert=false;f.from?.isConnected&&f.from.focus?.({preventScroll:true});
  const at=QD.tales.at;if(QD.app.screen==='tale'&&at&&at[0]===f.id&&f.x)QD.tales.open(f.id,f.n);else if(QD.app.screen==='stories')QD.tales.show('stories')} // the page below stands where the film stood
function wireFilm(e){
  let p=null;e.addEventListener('pointerdown',v=>{p=v.target.closest('button,a')?null:[v.clientX,v.clientY,performance.now(),v.pointerId]});
  e.addEventListener('pointerup',v=>{if(!p||p[3]!==v.pointerId)return;const dx=v.clientX-p[0],dy=v.clientY-p[1],q=p;p=null;if(Math.abs(dx)>56&&Math.abs(dx)>1.8*Math.abs(dy))return jump(dx<0?1:-1);if(Math.abs(dx)>12||Math.abs(dy)>12||performance.now()-q[2]>700||F?.over)return;if(F?.wide&&e.classList.contains('idle'))return show();toggle()});
  e.addEventListener('pointermove',v=>{if(v.pointerType==='mouse')show()},{passive:true});
  e.addEventListener('click',v=>{const b=v.target.closest('button');if(!b||!F)return;const d=b.dataset;show();if(d.film)return open(d.film,0);const o=d.f;if(o==='close')close();if(o==='play')toggle();if(o==='next')jump(1);if(o==='prev')jump(-1);if(o==='voice')voice();if(o==='options'&&F.x)options();if(o==='again')again();if(o==='all'){set({len:'all'});again()}
    if(o==='read'){const m=F.x.m;close();QD.app.push();m.g==='h'?QD.today.open(m.i.slice(1)):QD.tales.open(m.i,0)}})}
addEventListener('keydown',e=>{if(!F)return;const c=!$('#card').hidden,k=e.key;if(k==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(!QD.closeCard())close();return}if(c||e.metaKey||e.ctrlKey||e.altKey)return;const onB=e.target.closest?.('#film button');
  if(k===' '&&!onB||k==='k')toggle();else if(k==='ArrowRight')jump(1);else if(k==='ArrowLeft')jump(-1);else if(k==='m'&&source())voice();else{if(k!=='Tab'&&!onB)e.stopImmediatePropagation();return}e.preventDefault();e.stopImmediatePropagation();show()},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
let rz=0;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(size,90)});
const minutes=async id=>{try{const x=(await get('tales/film.json'))[id];return x?.m?.[opt().len==='all'?1:0]??null}catch{return null}};
setTimeout(()=>ask(),2500);synth?.addEventListener?.('voiceschanged',()=>F&&buttons());

QD.film={open,close,minutes,said:null,get on(){return F},get now(){return F&&{id:F.id,n:F.n,i:F.i,k:F.beats?.[F.i]?.k,part:F.part,paused:F.paused,over:!!F.over,mute:!!F.mute,flat:!!F.flat,clock}},get voice(){return{tts,source:source(),speaks:speaks(),resting,drawn,loud}},cutText,groups,sentences,aloud};
}
