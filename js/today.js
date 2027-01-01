// The page "Today": one authentic hadith for every day, the answer to "How was your day?", and the illustrated stories from the hadith (the stories from the Quran are in tales.js).
{
const QD=window.QD,{$,$$,esc,icon,leaf,say,card,note,row,mod,many}=QD,st=QD.store,H=QD.heart;
const TOUCH=matchMedia('(hover:none)').matches;

/* ---- the texts, loaded piece by piece ---- */
const Q=()=>st.set, look=()=>[Q().ar,Q().say].join(); // the settings that change how a text is shown
const files=new Map(), get=f=>{if(!files.has(f)){const p=fetch(`today/${f}.json`).then(r=>{if(!r.ok)throw Error(f+' '+r.status);return r.json()});p.catch(()=>files.delete(f));files.set(f,p)}return files.get(f)};
const two=n=>String(n).padStart(2,'0'); let X=null; // X: the index, once it is there
const index=async()=>X??=await get('index');
const hadith=async id=>{const x=await index(),n=x.h.indexOf(String(id));if(n<0)throw Error('hadith '+id);return(await get('hadith-'+Math.floor(n/x.per))).find(h=>h.i===String(id))};
const heart=async()=>{const x=await get('heart');if(H.feelings!==x.f)H.load(x);return x};
const thing=async id=>{ // one verse, dua, chapter or hadith of the list, with the hadith that belongs to it
  await heart();const i=H.item(id);if(!i)throw Error('not in the list: '+id);const t=i[3]<0?{id,k:'h',h:id.slice(1)}:(await get('other-'+i[3])).find(t=>t.id===id);
  const o={...t};if(t.h)o.had=await hadith(t.h);return o};

/* ---- the picture in place of the dome ---- */
const top=(left,middle,right='')=>`<div class="scene"><div class="over">${left}<div class="plate">${middle}</div>${right}<button class="round" data-do="settings" aria-label="Settings">${icon('gear')}</button></div></div>`;
const since=new WeakMap();
function paint(where,name,list=X){ // the new picture comes softly over the old one; who taps on quickly does not wait for the pictures in between
  const e=$(`${where} .scene`);if(!e||!name||e.dataset.pic===name)return;e.dataset.pic=name;const t=performance.now(),quick=t-(since.get(e)??-1e4)<450;since.set(e,t);
  if(quick)setTimeout(()=>{if(e.dataset.pic===name)bring(e,name,list)},230);else bring(e,name,list)}
function bring(e,name,list){
  const im=new Image();im.alt=list?.alt[name]??'';im.draggable=false;im.style.objectPosition=`50% ${list?.foc[name]??50}%`;im.src=`pics/${name}.webp`;
  const on=()=>{if(e.dataset.pic!==name)return;const old=$$('img',e);e.insertBefore(im,$('.over',e));if(!old.length||QD.calm()||!im.animate){old.forEach(o=>o.remove());return}const a=im.animate([{opacity:0},{opacity:1}],{duration:850,easing:'ease'});a.onfinish=a.oncancel=()=>old.forEach(o=>o.remove())};
  im.decode?im.decode().then(on,()=>{if(im.complete&&!im.naturalWidth){if(e.dataset.pic===name){delete e.dataset.pic;$$('img',e).forEach(o=>o.remove())}}else on()}):im.onload=on}
const ahead=name=>{if(name)new Image().src=`pics/${name}.webp`};

/* ---- how a text is shown. Nothing in it is changed; what is repeated in every hadith only becomes quieter ---- */
const bless=t=>esc(t).replace(/\((?:may (?:allah|peace)|peace (?:be|and))[^()]*\)/gi,'<span class="bless">$&</span>');
function english(h){ // the core sentence, as the encyclopedia names it, stands out
  if(!h.m)return`<p class="hen">${bless(h.e)}</p>`;const[a,b]=h.m,n=b-a,k=n<75?1:n<135?2:n<235?3:4;
  return`<p class="hen">${a?`<span class="aside">${bless(h.e.slice(0,a))}</span>`:''}<span class="core c${k}">${bless(h.e.slice(a,b))}</span>${b<h.e.length?`<span class="aside">${bless(h.e.slice(b))}</span>`:''}</p>`}
const arab=h=>st.set.ar?`<p class="har" lang="ar" dir="rtl">${esc(h.a)}</p>`:'';
const BOOK={b:['Sahih al-Bukhari','bukhari'],m:['Sahih Muslim','muslim']};
const place=h=>h.s.map(([k,n])=>n===null?`also in ${BOOK[k][0]}`:`${BOOK[k][0]} ${n}`).join(', ');
const source=h=>`<div class="src"><span class="seal">${leaf(2,true)}Authentic</span>${h.s.map(([k,n])=>n===null?`<span class="soft small">also in ${BOOK[k][0]}</span>`:`<a class="chip" href="https://sunnah.com/${BOOK[k][1]}:${encodeURIComponent(n)}">${BOOK[k][0]} ${esc(n)}</a>`).join('')}</div>`;
const fold=(t,html)=>`<details class="fold"><summary>${icon('next')}<span>${t}</span></summary><div>${html}</div></details>`;
const meaning=h=>h.x?fold('What it means',`<p class="hx">${bless(h.x)}</p><p class="small soft">Explanation from the encyclopedia, in full.</p>`):'';
const enc=h=>`https://hadeethenc.com/en/browse/hadith/${encodeURIComponent(h.i)}`;
const texts=new Map(); // what the button "Copy" gives, by id
const tools=(id,text,more='')=>{texts.set(id,text);return`<div class="tools">${more}<button class="chip" data-copy="${esc(id)}">${icon('copy')}Copy</button></div>`};
const plainHadith=h=>`${h.e}\n\n${h.a}\n\n${place(h)}. Graded authentic. Text: HadeethEnc.com\n${enc(h)}`;
const page=h=>`<a class="chip" href="${enc(h)}">${icon('link')}HadeethEnc</a>`;

/* ---- today ---- */
const FIRST=Date.UTC(2026,11,31), dayNo=(d=new Date())=>Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-FIRST)/864e5);
let back=0,ticket=0,shownDay='';
const dateOf=()=>{const d=new Date();d.setDate(d.getDate()-back);return d};
const failed=(what,again)=>`<div class="lesson"><p>${what} could not be loaded. Are you online?</p><button class="btn" data-do="${again}" style="margin-top:14px">Try again</button></div>`;
async function today(){
  const my=++ticket,P=$('#s-today .paper'),d=dateOf();shownDay=QD.day();
  $('#s-today .plate').innerHTML=`<b>${back?back===1?'Yesterday':d.toLocaleDateString('en-GB',{weekday:innerWidth<360?'short':'long'}):'Today'}</b><span>${innerWidth<360&&back<2?'':d.toLocaleDateString('en-GB',{day:'numeric',month:innerWidth<400||back>1&&innerWidth<640?'short':'long'})}</span>`;$('#s-today [data-day="-1"]').disabled=!back;
  const key=[shownDay,back,look()].join();if(P.dataset.key===key&&$('.src',P))return; // it is there already: nobody loses the place where they were reading
  if(!$('.day',P))P.innerHTML='<div class="day"><h2>Hadith of the day</h2><div class="blank" aria-hidden="true"><i></i><i></i><i></i><i></i></div></div>';
  try{const x=await index();if(my!==ticket)return;const id=x.h[mod(dayNo()-back,x.days)];paint('#s-today',x.p[id]);const h=await hadith(id);if(my!==ticket)return;
    const S=x.stories.find(s=>s.i===id);
    P.innerHTML=`<article class="day"><h2>Hadith of the day</h2>${english(h)}${source(h)}${arab(h)}${meaning(h)}${tools('h'+id,plainHadith(h),(S?`<button class="chip" data-story="${S.i}">${icon('picture')}The story in pictures</button>`:'')+page(h))}</article>${shelf(x)}
      <div class="foot"><button class="btn two" data-do="checked">${icon('shield')}How this was checked</button><p class="small soft">Hadith, translation and explanation: HadeethEnc.com, English version 1.25.0.</p></div>`;P.dataset.key=key;
    if(!back&&st.set.seen!==QD.day()&&QD.app.screen==='today'){st.put({seen:QD.day()});dot()}
    const t=x.p[x.h[mod(dayNo()-back-1,x.days)]];setTimeout(()=>ahead(t),1500)}
  catch(e){console.warn(e);if(my===ticket){P.innerHTML=failed('The hadith','today');delete P.dataset.key}}}
const shelf=x=>`<div class="shelf"><h2>Stories</h2><p>From the hadith, word for word, with pictures.</p><div class="arches">${x.stories.map((s,n)=>`<button data-story="${s.i}">${QD.cover('h',n)}<b>${esc(s.t)}</b></button>`).join('')}</div><div class="foot"><button class="btn sun" data-go="stories">${icon('arch')}Stories of the prophets</button></div></div>`;
const dot=()=>$$('[data-go=today]').forEach(b=>b.classList.toggle('fresh',st.set.seen!==QD.day())); // a gold dot until the hadith of the day was opened

/* ---- the stories ---- */
let tale=null; // {s,h,n}: the story, its hadith, the piece that is open
async function open(id,n=0,quiet){
  const my=++ticket;tale=null;$$('#s-story .scene img').forEach(i=>i.remove());delete $('#s-story .scene').dataset.pic;QD.app.go('story');$('#s-story .paper').innerHTML='';$('#s-story .plate').innerHTML='';$('#dock').innerHTML='';$('#s-story').scrollTop=0;
  try{const x=await index(),s=x.stories.find(s=>s.i===String(id));if(my!==ticket||QD.app.screen!=='story')return;if(!s)return QD.app.go('stories');$('#s-story .plate').innerHTML=`<b>${esc(s.t)}</b>`;QD.hash('story-'+s.i);paint('#s-story',s.p[QD.clamp(n,0,s.p.length-1)]);const h=await hadith(s.i);if(my!==ticket)return;tale={s,h,n:QD.clamp(n,0,s.c.length-1)};piece(true)}
  catch(e){console.warn(e);if(my===ticket)$('#s-story .paper').innerHTML=failed('The story','story:'+id)}}
function piece(first){
  const{s,h,n}=tale,end=s.more?.[0]??h.e.length,a=s.c[n],b=s.c[n+1]??end,last=n===s.c.length-1,one=s.c.length===1,P=$('#s-story .paper');
  const text=one?english(h):`<p class="hen tale">${bless(h.e.slice(a,b).trim())}</p>`;
  const q=s.q&&`<button class="btn two" data-verse="${s.q[0]}:${s.q[1]}">${icon('turn')}<span>${esc(s.q[2])}</span></button>`;
  const whole=one?'':h.e.slice(0,end),x=n===0?`<h2>${esc(s.t)}</h2>${QD.tales.watch({i:'h'+s.i})}`:'';
  P.innerHTML=`<article class="day${first?'':' turn'}">${x}${text}${last?`<div class="end">${q||''}${source(h)}${one?arab(h):''}${meaning(h)}${whole?fold('The whole story in one piece',`<p class="hen">${bless(whole)}</p>${arab(h)}`):''}${s.more?fold(s.more[1],`<p class="hen">${bless(h.e.slice(end).trim())}</p>`):''}${tools('h'+h.i,plainHadith(h),page(h))}</div>`:''}${QD.app.way()}</article>`;
  $('#s-story').scrollTop=0;paint('#s-story',s.p[Math.min(n,s.p.length-1)]);ahead(s.p[n+1]);dock();if(QD.tales.reached('h'+s.i,n+1,s.c.length)&&!one)QD.fx.drop()}
function step(k){if(!tale)return;const n=tale.n+k;if(n<0)return QD.app.leave();if(n>=tale.s.c.length){const L=X.stories,i=L.indexOf(tale.s);QD.fx.whoosh(.2);return open(L[mod(i+1,L.length)].i)}tale.n=n;QD.fx.tap();piece()}

/* ---- "How was your day?" ---- */
const CHIPS=['anxious','sad','grateful','tired','angry','lonely','afraid','hurt','guilty','happy','sleep','ordinary'];
let seen=null; // the answer that is on the page now
let turn=null,job=null,all=false,draft='',thread=[]; // turn: {told,mood,say,by,sets,at,things}
const kindName={v:'A verse',d:'A dua to say',s:'A surah to recite',h:'A hadith'};
const claude=()=>st.set.claude!==false&&!nobody; let nobody=false; // nobody: this page cannot ask Claude here
const lately=()=>(st.set.picked??[]).slice(-40);
const remember=L=>st.put({picked:[...(st.set.picked??[]).filter(id=>!L.includes(id)),...L].slice(-60)});
const composer=again=>`<div class="tell"><label for="tell">${again?'Tell more, if you like':'How was your day?'}</label><textarea id="tell" rows="${again?2:3}" maxlength="1500" placeholder="${again?'What else is on your mind?':'For example: I have an exam tomorrow and I cannot sleep.'}">${esc(draft)}</textarea>
  <div class="row apart"><span class="soft small">${TOUCH?'To speak, use the microphone on your keyboard.':''}</span>${voice()?`<button type="button" class="round flat" data-do="voice" aria-label="Speak">${icon('mic')}</button>`:''}<button type="button" class="btn" data-do="send">${icon('send')}Send</button></div></div>`;
const chips=()=>{const L=all?H.feelings:CHIPS.map(H.feeling).filter(Boolean);return`<div class="feel" role="group" aria-label="Or choose what fits">${L.map(f=>`<button class="chip" data-feel="${f[0]}">${esc(f[1])}</button>`).join('')}${all?'':`<button class="chip more" data-do="all">${icon('plus')}More</button>`}</div>`};
const privacy=()=>nobody?'<p class="small soft">The choice is made on your device. What you write is not sent, and this page does not save it.</p>':`<button class="line" role="switch" aria-checked="${claude()}" data-do="claude"><span class="grow">Let Claude read it<br><span class="soft small">It understands more, and it only chooses. Off: the choice is made on your device. This page does not save what you write.</span></span><i class="switch"></i></button>`;
function past(){const L=(st.set.picked??[]).slice(-9).reverse().map(id=>[id,H.item(id)]).filter(x=>x[1]);if(!L.length)return'';
  return`<div class="past"><h3>Shown before</h3>${L.map(([id,i])=>`<button class="line" data-show="${esc(id)}"><span class="grow"><b>${esc(titleOf(id))}</b><br><span class="soft small one">${esc(i[2])}</span></span>${icon('next')}</button>`).join('')}</div>`}
const titleOf=id=>{const k=id[0],r=id.slice(1);if(k==='s')return`Surah ${row(+r).name}`;if(k==='d')return'Dua from a hadith';if(k==='h')return'Hadith';const[c,v]=r.split(':');return`${row(+c).name} ${c}:${v}`};
async function talk(){
  const P=$('#s-talk .paper');if(!P.innerHTML)P.innerHTML='<div class="day"><h2>How was your day?</h2></div>';
  try{await Promise.all([index(),heart()])}catch(e){console.warn(e);P.innerHTML=failed('The texts','talk');return}
  H.asker().then(s=>{if(!s&&!nobody){nobody=true;const e=$('#s-talk .priv');if(e)e.innerHTML=privacy()}});
  if(turn){if(seen&&seen.t===turn&&seen.at===turn.at&&seen.look===look()&&$('.pick',P))return dock();return answer()}hush();paint('#s-talk','twocups');
  P.innerHTML=`<div class="day ask1"><p class="soft">Tell me what happened or how you feel. You get a verse, a dua, a surah, a hadith and a story that fit.</p>${composer(false)}${chips()}<div class="priv">${privacy()}</div>${past()}</div>`;const l=$('.tell label',P);l.outerHTML='<h2><label for="tell">How was your day?</label></h2>';$('.ask1',P).prepend($('h2',P));dock()}
const stop=()=>{job?.ctl.abort();clearTimeout(job?.t);clearTimeout(job?.t2);job=null};
const tells=L=>{const h=L.filter(m=>m.g==='h').length;return L.length>1?`Here is what ${h?h<L.length?'the Quran and authentic hadith tell':'authentic hadith tell':'the Quran tells'}.`:`${L[0].n}, ${h?'word for word from an authentic hadith':'in the words of the Quran'}.`};
async function tell(text,feeling){ // what someone wrote, or the feeling that was tapped
  text=text.trim();stop();if(!text&&!feeling){note('Write a few words first, or tap a feeling.');$('#tell')?.focus();return}
  await heart();draft='';const told=feeling?H.feeling(feeling)[1]:text,S=feeling?{[feeling]:3}:H.feel(text),mood=H.best(S),avoid=lately();
  const d=feeling?null:H.danger(text);if(d)return care(told,d);
  const w=feeling?null:await QD.tales.wants(text).catch(()=>null);const tales=()=>{stop();turn={told,tales:w.ids,mood:'ordinary',say:w.ids.length?tells(w.ids.map(QD.tales.any)):w.none?'I found no story about that here. Maybe one of these?':'Here are three to choose from.'};answer(true)};if(w?.clear){const g=H.grave(text);if(g==='self')return care(told,g);if(!g)return tales()}const named=w?.ids[0]; // someone asks for a story, or names one while telling
  const here=(why='')=>{stop();const m=mood;if(!m&&named)return tales();if(!m){turn={told,none:true,why};return answer(true)}turn={told,named,mood:m,say:H.ruling(text)?'That is a question for a scholar. I can only look for something to read.':H.feeling(m)[3],by:'here',sets:[H.four(S,avoid),H.four(S,avoid)],at:0,why};answer(true)};
  if(feeling||!claude())return here();
  const my=job={ctl:new AbortController(),here};turn={told,wait:true,mood};answer(true);
  my.t=setTimeout(()=>{if(job===my)$('#s-talk [data-do=now]')?.removeAttribute('hidden')},5000);my.t2=setTimeout(()=>{if(job===my)here('Claude took too long, so this was chosen on your device.')},60000);
  try{const x=await H.ask(text,S,{before:thread.slice(-3),avoid,signal:my.ctl.signal,early:e=>{if(job!==my)return;if(e.danger)return;turn.say=e.say||(e.mood?H.feeling(e.mood)[3]:'');turn.mood=e.mood??mood;waiting()}});
    if(job!==my)return;stop();thread.push(text);if(x.danger)return care(told,'self');const m=x.mood??mood??'ordinary';turn={told,named,mood:m,say:x.say||H.feeling(m)[3],by:'claude',sets:x.sets,at:0};answer(true)}
  catch(e){if(job!==my)return;console.warn('Claude',e?.code??e);if(e?.code==='none'||e?.code==='capability_disabled'||e?.code==='sampling_disabled')nobody=true;
    here(e?.code==='not_granted'?'Claude was not allowed to read it, so this was chosen on your device.':e?.code==='none'?'':'Claude could not answer this time, so this was chosen on your device.')}}
const send=()=>{const t=$('#tell');if(!t)return;ears?.stop();t.blur();tell(t.value)}; // the keyboard goes away, so that the answer can be seen
const bubble=t=>`<p class="told">${esc(t)}</p>`;
function waiting(){const e=$('#s-talk .saying');if(e&&turn?.say){e.textContent=turn.say;e.classList.add('in');$('#s-talk .dots span').textContent='Looking for what fits'}if(turn?.mood)paint('#s-talk',H.feeling(turn.mood)[4][0])}
function answer(jump){
  const P=$('#s-talk .paper'),t=turn;if(QD.app.screen!=='talk')return;seen=null;hush();
  if(t.wait){P.innerHTML=`<div class="day">${bubble(t.told)}<h2 class="saying" aria-live="polite"></h2><div class="dots" role="status"><i></i><i></i><i></i><span>Reading what you wrote</span></div><div class="tools"><button class="chip" data-do="now" hidden>Show me something now</button><button class="chip" data-do="stop">Stop</button></div></div>`;waiting();dock();if(jump)$('#s-talk').scrollTo({top:0,behavior:'instant'});return}
  if(t.none){paint('#s-talk','twocups');P.innerHTML=`<div class="day">${bubble(t.told)}<h2 class="saying in" tabindex="-1">I could not tell how you feel from that.</h2><p class="soft">${esc(t.why||'')} Tap the word that fits best, or say it in other words.</p>${(all=true,chips())}${someone()}${composer(true)}<div class="priv">${privacy()}</div></div>`;dock();if(jump)$('#s-talk').scrollTo({top:0,behavior:'instant'});return}
  if(t.care)return caring(jump);
  if(t.tales){const my=++ticket;paint('#s-talk','twocups');P.innerHTML=`<div class="day head2">${bubble(t.told)}<h2 class="saying in" tabindex="-1">${esc(t.say)}</h2></div><div class="picks"></div>`;dock();if(jump)$('#s-talk').scrollTo({top:0,behavior:'instant'});
    QD.tales.several(t.tales).then(h=>{if(my!==ticket)return;$('.picks',P).innerHTML=h+`<div class="day more1">${composer(true)}<div class="priv">${privacy()}</div><button class="chip" data-do="fresh">${icon('undo')}Begin again</button></div>`;seen={t,at:t.at,look:look()}},e=>{console.warn(e);if(my===ticket)$('.picks',P).innerHTML=failed('The stories','talk')});return}
  const L=t.sets[t.at],my=++ticket,F=H.feeling(t.mood);if(jump)paint('#s-talk',F[4][Math.floor(Math.random()*F[4].length)]);
  P.innerHTML=`<div class="day head2">${bubble(t.told)}<h2 class="saying in" tabindex="-1">${esc(t.say)}</h2>${t.why?`<p class="small soft">${esc(t.why)}</p>`:''}${FIRSTAID.has(t.mood)?someone():''}</div><div class="picks"></div>`;dock();if(jump){$('#s-talk').scrollTo({top:0,behavior:'instant'});$('.saying',P).focus({preventScroll:true})}
  Promise.all([Promise.all(L.map(async p=>({...await thing(p.id),why:p.why}))),QD.tales.fit(t).catch(()=>null)]).then(([T,f])=>{if(my!==ticket)return;t.things=T;$('.picks',P).innerHTML=T.map(block).join('')+(f?QD.tales.offer(f):'')+`<div class="day more1">${HEAVY.has(t.mood)&&!FIRSTAID.has(t.mood)?someone():''}${composer(true)}<div class="priv">${privacy()}</div><button class="chip" data-do="fresh">${icon('undo')}Begin again</button></div>`;
    seen={t,at:t.at,look:look()};remember(T.map(x=>x.id));T.forEach(x=>{if((x.k==='v'||x.k==='q')&&QD.play.has(x.c))QD.text(x.c).then(L=>loaded.set(x.c,L)).catch(()=>{})});if(jump)QD.fx.drop()},
    e=>{console.warn(e);if(my===ticket)$('.picks',P).innerHTML=failed('The texts','talk')})}
const other=()=>{const t=turn;if(!t?.sets)return; // the next four: first those that came with the answer, then others from the device
  QD.fx.tap();t.at++;if(!t.sets[t.at]){const S={...H.feel(t.told)};S[t.mood]=(S[t.mood]??0)+3;t.sets.push(H.four(S,[...lately(),...t.sets.flat().map(p=>p.id)]))}answer(true)};

/* ---- one thing to read ---- */
const spelled=t=>`<p class="say">${say(t)}</p>`;
const lines=(L,quran)=>L.map(([v,a,s,e,times])=>`<div class="ln">${Q().ar?`<p class="${quran?'ar':'har'}" lang="ar" dir="rtl">${quran?QD.reader.arabic(a):esc(a)}</p>`:''}${s&&Q().say?spelled(s):''}<p class="en">${esc(e)}</p>${times?`<p class="times">${esc(times)}</p>`:''}</div>`).join('');
const NOTE={S:'Saheeh International',R:'Rowwad Translation Center'};
const refOf=t=>{const vs=t.l.map(l=>l[0]).filter(Boolean),a=t.v??vs[0],b=t.to??vs.at(-1);return`${t.c}:${a}${b&&b!==a?`-${b}`:''}`};
const loaded=new Map();
function block(t){
  const k=H.kind(t.id),why=t.why?`<p class="why">${esc(t.why)}</p>`:'',who=t.who?`<p class="who">${esc(t.who)}</p>`:'',head=`<h3>${kindName[k]}</h3>${why}`,h=t.had;
  if(k==='h'){const S=X.stories.find(s=>s.i===h.i);return`<section class="pick ph">${head}${english(h)}${source(h)}${arab(h)}${meaning(h)}${tools(t.id,plainHadith(h),(S?`<button class="chip" data-story="${S.i}">${icon('picture')}The story in pictures</button>`:'')+page(h))}</section>`}
  if(k==='s'){const c=row(t.c);return`<section class="pick ps"><div class="row name">${leaf(0,String(c.c))}<div class="grow"><h3>${kindName.s}</h3><b>${esc(c.name)}</b><span>${esc(c.en)}, ${many(c.n,'verse')}</span></div><span class="ar2" lang="ar">${esc(c.ar)}</span></div>${why}<p class="fact">${esc(t.line)}</p>${lines(t.l,true)}<p class="ref">${esc(c.name)} ${refOf(t)}</p><button class="btn sun" data-open="${c.c}">${QD.play.has(c.c)?icon('ear'):''}Recite it</button>${h?fold('A hadith about it',english(h)+source(h)+arab(h)):''}</section>`}
  const quran=!!t.c,c=quran&&row(t.c),ref=quran?`${t.cut?'From ':''}${esc(c.name)} ${refOf(t)}`:'';
  const notes=t.n?.length?fold(t.n.length>1?'Notes of the translators':'Note of the translators',t.n.map(([w,v,x])=>`<p class="hx">${t.n.length>1||t.l.length>1?`<b>${t.c}:${v}</b> `:''}${esc(x)} <span class="soft small">${NOTE[w]}</span></p>`).join('')):'';
  const copy=t.l.map(l=>`${l[1]}\n${QD.plain(l[2])}\n${l[3]}${l[4]?`\n${l[4]}`:''}`).join('\n\n')+`\n\n${quran?`Quran ${refOf(t)} (${c.name}). English: Saheeh International`:`${place(h)}. Text: HadeethEnc.com\n${enc(h)}`}`;
  const more=(quran&&t.k==='v'&&QD.play.has(t.c)&&!t.cut?`<button class="chip" data-hear="${t.c}:${t.l[0][0]}:${t.l.at(-1)[0]}">${icon('ear')}<span>Listen</span></button>`:'')+(quran?`<button class="chip" data-verse="${t.c}:${t.v}">${icon('turn')}In the chapter</button>`:page(h));
  return`<section class="pick ${k==='d'?'pd':'pv'}">${head}${who}${lines(t.l,quran)}${t.x?`<p class="small soft">${esc(t.x)}</p>`:''}${quran?`<p class="ref">${ref}</p>`:source(h)}${notes}${h?fold(quran?'A hadith about it':'The whole hadith',english(h)+(quran?source(h):'')+arab(h)+meaning(h)):''}${tools(t.id,copy,more)}</section>`}
async function show(id){try{const t=await thing(id);if(/[vq]/.test(t.k)&&QD.play.has(t.c))QD.text(t.c).then(L=>loaded.set(t.c,L)).catch(()=>{});const c=card(`<div class="lone">${block(t)}</div>`,{label:titleOf(id),onclose:hush});c.onclick=act}catch(e){console.warn(e);note('This could not be loaded. Are you online?')}}
let gap=null;const hush=()=>{clearTimeout(gap?.id);gap=null;QD.play.stop()}; // gap: the short silence between two verses of one piece
function hear(c,a,b){ // the reciter reads the verse; the text was loaded before, so that the touch still counts for the sound
  if(gap||QD.play.playing){hush();return heard()}const at=QD.app.screen,there=()=>QD.app.screen===at&&$(`[data-hear="${c}:${a}:${b}"]`);
  const run=L=>{const one=v=>{const x=L.find(x=>x.v===v);if(x?.t)QD.play.verse(c,x,{end:ok=>{if(ok&&v<b)gap={c,v,id:setTimeout(()=>{gap=null;if(!QD.play.playing&&there())one(v+1);else heard()},300)}}})};one(a)};const L=loaded.get(c);if(L)run(L);else QD.text(c).then(run).catch(()=>note('The recitation could not be loaded. Are you online?'))}
const heard=()=>$$('[data-hear] span').forEach(s=>{const[c,a,b]=s.parentElement.dataset.hear.split(':').map(Number),n=QD.play.now??gap;s.textContent=n&&n.c===c&&n.v>=a&&n.v<=b?n.loading?'Loading':'Stop':'Listen'});

/* ---- when someone is in danger: people first, then quiet words ---- */
const SAFE=['v2:186','v93:1-3','v94:5-6'];
const HELP={self:['I am very glad you said this. Please do not stay alone with it.',[['999','If you are in danger right now, call 999, or the emergency number of your country.'],['116 123','Samaritans, UK and Ireland. Free, any time, day or night.'],['0808 808 2008','Muslim Youth Helpline, UK. Free and confidential, every day from 4 to 10 in the evening.']]],
  other:['What is happening to you is not right, and it is not your fault.',[['999','If you are in danger right now, call 999, or the emergency number of your country.'],['0808 2000 247','National Domestic Abuse Helpline for women, UK. Free and in confidence, day and night.'],['0808 801 0327','Men’s Advice Line, UK, for men who are hurt at home. Freephone, Monday to Friday, 10 to 5.'],['116 123','Samaritans, for everyone, UK and Ireland. Free, any time, day or night.']]]};
// words alone never find everyone who needs a human being: so every answer to a heavy feeling, and every answer that understood nothing, names one
const HEAVY=new Set('sad grief anxious afraid lonely angry hurt guilty hopeless overwhelmed sick worth injustice temptation tired sleep'.split(' ')), FIRSTAID=new Set(['hopeless','worth']);
const someone=()=>`<p class="small soft someone">If it gets too heavy, talk to someone now: <a href="tel:116123">Samaritans 116 123</a> (UK and Ireland, free, any time) or <a href="https://findahelpline.com">findahelpline.com</a> for other countries.</p>`;
function care(told,kind){turn={told,care:kind,mood:'hopeless'};if(QD.app.screen!=='talk')QD.app.go('talk');else caring(true)}
async function caring(jump){
  const P=$('#s-talk .paper'),[line,L]=HELP[turn.care],my=++ticket;hush();paint('#s-talk','twolights');
  P.innerHTML=`<div class="day head2">${bubble(turn.told)}<h2 class="saying in" tabindex="-1">${line}</h2><div class="help">${L.map(([n,t])=>`<a href="tel:${n.replace(/ /g,'')}"><b>${n}</b><span>${t}</span></a>`).join('')}<a href="https://findahelpline.com"><b>findahelpline.com</b><span>Free helplines in more than 175 countries.</span></a></div><p>Is there someone near you, at home or a friend? Go to them now or call them, and tell them what you wrote here.</p></div><div class="picks"></div>`;dock();if(jump){$('#s-talk').scrollTo({top:0,behavior:'instant'});$('.saying',P).focus({preventScroll:true})}
  try{const T=await Promise.all(SAFE.map(thing));if(my!==ticket)return;$('.picks',P).innerHTML=`<div class="day more1"><h3>And read this slowly</h3></div>`+T.map(t=>block(t).replace('<h3>A verse</h3>','')).join('')+`<div class="day more1"><button class="chip" data-do="fresh">${icon('undo')}Begin again</button></div>`}catch(e){console.warn(e)}}

/* ---- speaking, where the browser can listen (not in the Claude apps) ---- */
let ears=null;const DEAF='quran-dome-deaf',DRAFT='quran-dome-draft';
const keep=(k,v)=>{try{v===null?sessionStorage.removeItem(k):sessionStorage.setItem(k,v)}catch{}}, kept=k=>{try{return sessionStorage.getItem(k)}catch{return null}};
const voice=()=>!TOUCH&&!kept(DEAF)&&(window.SpeechRecognition||window.webkitSpeechRecognition);
function listen(){
  if(ears){ears.stop();return}const SR=voice(),t=$('#tell'),b=$('[data-do=voice]');if(!SR||!t)return;const before=t.value.trim();ears=new SR();ears.lang=navigator.language||'en-GB';ears.interimResults=true;ears.continuous=true;
  keep(DRAFT,JSON.stringify({t:before,at:Date.now()})); // the browser may load the page again after the microphone was allowed
  ears.onstart=()=>{keep(DRAFT,null);b.innerHTML=icon('stop');b.classList.add('on');b.setAttribute('aria-label','Stop listening');note('I am listening.')};
  ears.onresult=e=>{t.value=draft=(before?before+' ':'')+[...e.results].map(r=>r[0].transcript).join(' ').replace(/\s+/g,' ').trim()};
  ears.onerror=e=>{if(e.error==='not-allowed'||e.error==='service-not-allowed'||e.error==='audio-capture'){keep(DEAF,'1');b.remove();note('The page cannot listen here. On Windows, press the Windows key and H to speak into the box.',6000);t.focus()}else if(e.error!=='no-speech'&&e.error!=='aborted')note('Speaking does not work right now. You can type instead.')};
  ears.onend=()=>{ears=null;if(b.isConnected){b.innerHTML=icon('mic');b.classList.remove('on');b.setAttribute('aria-label','Speak')}};
  try{ears.start()}catch{ears=null}}
const waited=()=>{try{const x=JSON.parse(kept(DRAFT)??'null');keep(DRAFT,null);return x&&Date.now()-x.at<120000?x.t:null}catch{return null}};

/* ---- how it was checked ---- */
const checked=()=>card(`<h3 style="font-size:26px;padding-right:50px">How this was checked</h3><div class="proof">
  <h4>Only the two Sahih collections</h4><p>Every hadith here stands in <b>Sahih al-Bukhari</b> or <b>Sahih Muslim</b>. ${X?.days===374?'Of the 374 hadith of the day, 373 are in al-Bukhari.':'Most of them are in al-Bukhari.'} Sunni scholars agree that these two are the most authentic books after the Quran, al-Bukhari first. Al-Nawawi wrote this in his commentary on Muslim, and <a href="https://islamweb.net/en/article/136176/the-two-most-authentic-books-of-hadeeth">IslamWeb explains it here</a>.</p>
  <h4>Word for word</h4><p>Arabic, English and explanation come from <a href="https://hadeethenc.com/en/home">HadeethEnc.com</a>, the Encyclopedia of Translated Prophetic Hadiths (English version 1.25.0). It allows sharing if nothing is changed, and nothing is. Each hadith here is graded authentic there. Where a story is long, the page shows it in pieces, but never leaves a word out. Some explanations go further, into law, other faiths or medicine. They need a teacher, so they are linked and not shown.</p>
  <h4>Compared once more</h4><p>A program compared the Arabic of each hadith with a second copy of both collections. The number you see is the place where the wording fits. Tap it to read it on Sunnah.com.</p>
  <h4>Verses and duas</h4><p>Verses: Arabic from the <a href="https://tanzil.net">Tanzil Project</a>, English by Saheeh International, both unchanged. The notes are by the translators, from <a href="https://quranenc.com">QuranEnc.com</a>. Every dua stands in the Quran, in al-Bukhari or in Muslim. The easy spelling is made from the Arabic by fixed rules.</p>
  <h4>The stories</h4><p>The prophets and the other stories of the Quran are told with its own verses. On the page Stories, “How the stories are told” says what is ours in them.</p>
  <h4>What no scholar has checked</h4><p>Claude, an AI, chose which texts and stories fit which feeling, and gave the stories their titles. It is for reading and comfort. It is not a fatwa. For a ruling or a hard question, ask a scholar you trust.</p>
  <h4>The pictures</h4><p>They were made for this app, like layers of cut paper. They show places, plants, light and things, never a person or an animal. In Sahih al-Bukhari 2225, Ibn ‘Abbas told a painter to keep to trees and to what has no soul.</p></div>`,{label:'How this was checked'});

/* ---- the bar at the bottom ---- */
function dock(){
  const e=$('#dock'),s=QD.app.screen;let h='';
  if(s==='today')h=`<button class="askbar" data-go="talk"><span>How was your day?</span><i>${icon('heart')}</i></button>`;
  if(s==='talk'&&turn&&!turn.wait&&!turn.none&&!turn.care&&!turn.tales)h=`<div class="row"><button class="btn two" data-do="other">${icon('loop')}Something else</button><button class="btn" data-do="more">${icon('heart')}Say more</button></div>`;
  if(s==='story'&&tale){const n=tale.n,N=tale.s.c.length;h=`${N>1?`<div class="steps" role="progressbar" aria-valuemin="1" aria-valuemax="${N}" aria-valuenow="${n+1}" aria-label="Part of the story">${tale.s.c.map((_,i)=>`<i class="${i<=n?'g':''}"></i>`).join('')}</div>`:''}<div class="row"><button class="btn two sq" data-do="prev" aria-label="Back">${icon('back')}</button><button class="btn grow" data-do="next">${n<N-1?`Next${icon('next')}`:'Next story'}</button><button class="btn sun sq" data-film="h${tale.s.i}" data-part="${n}" aria-label="Watch it as a film">${icon('play')}</button></div>`}
  if(s==='stories'||s==='tale')h=QD.tales.dock();
  e.innerHTML=h;e.hidden=!h;$('#app').classList.toggle('docked',!!h)}

function act(e){
  const b=e.target.closest('button,a');if(!b||b.disabled||b.tagName==='A')return;const d=b.dataset,inCard=!!b.closest('#card');
  if(d.copy){navigator.clipboard?.writeText(texts.get(d.copy)).then(()=>note('Copied.',1400),()=>note('Copying is not allowed here. Hold the text to copy it.'));return}
  if(d.hear){QD.fx.wake();return hear(...d.hear.split(':').map(Number))}
  if(d.see!==undefined){QD.fx.tap();return QD.tales.mode(!!d.see)}
  if(d.film){if(inCard)QD.closeCard(true);return QD.film.open(d.film,+(d.part??0))}
  if(d.verse){QD.fx.tap();const[c,v]=d.verse.split(':').map(Number);if(inCard)QD.closeCard(true);QD.app.push();return QD.reader.open(c,v)}
  if(d.story){QD.fx.tap();if(inCard)QD.closeCard(true);QD.app.push();return open(d.story)}
  if(d.tale){QD.fx.tap();if(inCard)QD.closeCard(true);QD.app.push();return QD.tales.open(d.tale,d.part===undefined?undefined:+d.part)}
  if(inCard&&d.open){QD.fx.tap();QD.closeCard(true);QD.app.push();return QD.reader.open(+d.open)}
  if(d.day){back=Math.max(0,Math.min(X?X.days-1:0,back+ +d.day));QD.fx.tap();$('#s-today').scrollTo({top:0,behavior:'instant'});return today()}
  if(d.feel){QD.fx.tap();return tell('',d.feel)}
  if(d.show){QD.fx.tap();return show(d.show)}
  const o=d.do;if(!o)return;if(o!=='voice')QD.fx.tap();
  if(o==='settings')QD.app.settings();else if(o==='checked')checked();else if(o==='today')today();else if(o==='talk')talk();else if(o.startsWith('story:'))open(o.slice(6));
  else if(o==='leave')QD.app.leave();else if(o==='told')QD.tales.told();else if(o==='parts')QD.tales.parts();else if(o==='stories')QD.tales.show('stories');else if(o.startsWith('tale:'))QD.tales.open(o.slice(5));
  else if(o==='next'||o==='prev')(QD.app.screen==='tale'?QD.tales:api).step(o==='next'?1:-1);else if(o==='send')send();else if(o==='other')other();else if(o==='voice')listen();else if(o==='now')job?.here();else if(o==='stop'){draft=turn?.told??'';stop();turn=null;talk()}
  else if(o==='fresh'){turn=null;thread=[];draft='';all=false;talk();$('#s-talk').scrollTo({top:0,behavior:'instant'})}
  else if(o==='all'){all=true;b.parentElement.outerHTML=chips()}
  else if(o==='claude'){st.put({claude:st.set.claude===false});b.setAttribute('aria-checked',claude())}
  else if(o==='more'){const t=$('#tell');if(!t)return;t.closest('.tell').scrollIntoView({block:'center',behavior:QD.calm()?'instant':'smooth'});t.focus({preventScroll:true})}}

let looks='';
const api={
  screens:['today','talk','story'],open,step,checked,
  kit:{hadith,look,top,paint,ahead,english,arab,source,fold,meaning,tools,plainHadith,page,failed,NOTE,index,dock,hush:()=>hush(),warm:c=>{if(!loaded.has(c))QD.text(c).then(L=>loaded.set(c,L)).catch(()=>{})}}, // what the page with the stories uses too
  show(s){hush();looks=look();if(s==='today'){back=shownDay===QD.day()?back:0;today()}if(s==='talk')talk();if(s==='story'&&tale)piece(true);dock()},
  redraw(){dot();const s=QD.app.screen;if(!api.screens.includes(s)||looks===look())return;looks=look();if(s==='today')today();if(s==='talk'&&turn&&!turn.wait)answer();if(s==='story'&&tale)piece(true)},
  get tale(){return tale},get turn(){return turn},get back(){return back},
  save:()=>({back,tale:tale&&[tale.s.i,tale.n],turn:turn&&!turn.wait?{...turn,things:undefined}:null,draft:$('#tell')?.value??draft,thread}),
  restore(x){if(!x)return;back=x.back??0;turn=x.turn??null;draft=x.draft??'';thread=x.thread??[]},
  forget(){stop();turn=null;thread=[];draft='';all=false;back=0},
  waited:()=>{const t=waited();if(t===null)return false;draft=t;return true},
  wire(){
    $('#s-today').innerHTML=top(`<button class="round" data-day="1" aria-label="The day before">${icon('back')}</button>`,'',`<button class="round" data-day="-1" aria-label="The day after" disabled>${icon('next')}</button>`)+'<div class="paper"></div>';
    $('#s-talk').innerHTML=top(`<button class="round" data-go="today" aria-label="Back to today">${icon('back')}</button>`,'<b>Your day</b>')+'<div class="paper"></div>';
    $('#s-story').innerHTML=top(`<button class="round" data-do="leave" aria-label="Back">${icon('back')}</button>`,'')+'<div class="paper"></div>';
    const d=document.createElement('div');d.id='dock';d.hidden=true;$('#sheet').append(d);$('#sheet').addEventListener('click',act);
    $('#s-talk').addEventListener('input',e=>{if(e.target.id==='tell')draft=e.target.value});
    $('#s-talk').addEventListener('keydown',e=>{if(e.target.id==='tell'&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&!TOUCH){e.preventDefault();send()}});
    let x0=null;const s=$('#s-story');s.addEventListener('touchstart',e=>{const t=e.touches[0];x0=e.touches.length===1?[t.clientX,t.clientY]:null},{passive:true});s.addEventListener('touchend',e=>{if(!x0)return;const t=e.changedTouches[0],dx=t.clientX-x0[0],dy=t.clientY-x0[1];x0=null;if(Math.abs(dx)>64&&Math.abs(dx)>2.2*Math.abs(dy)&&tale){if(dx<0&&tale.n<tale.s.c.length-1)step(1);if(dx>0&&tale.n>0)step(-1)}},{passive:true});
    QD.play.on(heard);dot();document.addEventListener('visibilitychange',()=>{if(!document.hidden){dot();if(QD.app.screen==='today'&&shownDay&&shownDay!==QD.day()){back=0;today()}}})}
};
QD.today=api;
}
