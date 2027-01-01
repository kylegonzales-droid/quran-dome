// Stories: the 25 prophets and the other stories in the Quran, told in its own verses, step by step, each step with a picture.
// The titles and the short lines are ours; verses, notes and hadith come unchanged from the files in tales/.
{
const QD=window.QD,{$,$$,esc,icon,leaf,say,card,closeCard,row,clamp,many}=QD,st=QD.store,K=QD.today.kit;
const files=new Map(),get=f=>{if(!files.has(f)){const p=fetch(`tales/${f}.json`).then(r=>{if(!r.ok)throw Error(f+' '+r.status);return r.json()});p.catch(()=>files.delete(f));files.set(f,p)}return files.get(f)};
let T=null,X=null; // T: the list of these stories, X: the list with the stories from the hadith
const story=async m=>(await get('s'+m.f))[m.i]; // several stories share one file
const index=async()=>{if(!T||!X){const[a,b]=await Promise.all([get('index'),K.index()]);T=a;X=b}return T};
const every=()=>[...T.tales,...X.stories.map(s=>({i:'h'+s.i,g:'h',n:s.t,en:'',ar:'',s:'',c:s.cover,k:s.c.length,w:T.hadith?.[s.i]??[[],[],'an authentic hadith']}))]; // a phone may still keep an older list without these words
const item=id=>T.tales.find(t=>t.i===id), any=id=>every().find(t=>t.i===id); // any: also the stories from the hadith, their id is h and the number
let now=null,ticket=0,drawn='',find=''; // now: {m: its line in the list, o: the story, n: the step that is open}

/* ---- how far someone has read: the furthest step of every story ---- */
const far=id=>st.set.tales?.[id]??0, done=t=>far(t.i)>=t.k;
function reached(id,n,k,place){ // true when the story has just been read to the end for the first time
  const o={},f=far(id),t=st.set.tale;if(n>f)o.tales={...st.set.tales,[id]:n};if(place&&(t?.[0]!==id||t[1]!==n-1))o.tale=[id,n-1];
  if(Object.keys(o).length)st.put(o);return n>f&&n>=k}
const onward=()=>{ // where to go on: in the story that was read last, or the next one that is not finished
  const L=T.tales,t=st.set.tale,m=t&&item(t[0]);if(!m)return{m:L[0],n:0,word:'Begin with'};if(t[1]<m.k-1)return{m,n:t[1],word:'Go on with'};
  for(let i=L.indexOf(m),k=1;k<L.length;k++){const x=L[(i+k)%L.length];if(!done(x))return{m:x,n:Math.max(0,far(x.i)-1),word:'Next:'}}return null};
const counts=async()=>{await index();const L=every();return{read:L.filter(done).length,all:L.length}};

/* ---- the page with all stories ---- */
const flat=t=>String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f\u0670]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/['’‘`´]/g,'').replace(/[^a-z0-9\u0600-\u06ff]+/g,' ').trim();
const GROUPS=[['p','The prophets','The 25 named in the Quran.'],['q','More from the Quran','People, towns, gardens and a cave.'],['h','From the hadith','Sahih al-Bukhari and Sahih Muslim, word for word.']];
const mark=t=>{const f=far(t.i);return f>=t.k?`${leaf(2,true)}<span class="vh">read to the end</span>`:f?`<i style="width:${f/t.k*100}%"></i>`:''};
const see=()=>st.set.film?.see!==false; // a tap on a window starts the film; or it opens the story to read
const here=t=>done(t)?0:Math.max(0,far(t.i)-1);
const arch=t=>`<button data-${see()?`film="${t.i}" data-part="${here(t)}"`:t.g==='h'?`story="${t.i.slice(1)}"`:`tale="${t.i}"`} data-id="${t.i}" aria-label="${see()?'Watch: ':''}${esc(t.n)}"><span class="win">${QD.cover(t.g,every().filter(x=>x.g===t.g).findIndex(x=>x.i===t.i))}<span class="st">${mark(t)}</span></span><b>${esc(t.n)}</b>${t.en?`<span>${esc(t.en)}</span>`:''}</button>`;
function walls(){
  const q=flat(find),L=every().filter(t=>!q||flat([t.n,t.en,t.ar,t.s,...t.w.flat()].join(' ')).includes(q));
  $('#walls').innerHTML=(QD.talks?.wall(q,flat)??'')+GROUPS.map(([g,t,s])=>{const G=L.filter(x=>x.g===g);return G.length?`<section class="gr"><h2>${t}</h2><p>${s}</p><div class="arches all${see()?' see':''}">${G.map(arch).join('')}</div></section>`:''}).join('')||`<p class="lesson">No story fits “${esc(find.trim())}”.</p>`}
const modes=()=>[['1','play','Watch'],['','learn','Read']].map(([k,i,t])=>`<button data-see="${k}" aria-pressed="${see()===!!k}">${icon(i)}${t}</button>`).join('');
const mode=v=>{st.put({film:{...st.set.film,see:v}});$('#s-stories .mode').innerHTML=modes();walls();K.dock()};
async function list(){
  const P=$('#s-stories .paper');
  try{await index()}catch(e){console.warn(e);P.innerHTML=K.failed('The stories','stories');delete P.dataset.ok;return}
  if(!P.dataset.ok){const e=T.open[3],k=e.indexOf('. ')+1;P.dataset.ok=1;
    P.innerHTML=`<div class="day lead"><p class="core c3">${esc(e.slice(0,k).trim())}</p><p class="soft small">From Yusuf 12:111</p><div class="seg mode" role="group" aria-label="What a tap on a story does">${modes()}</div><label class="find">${icon('find')}<input id="qs" type="search" placeholder="Find a story" autocomplete="off" value="${esc(find)}" aria-label="Find a story"></label></div><div id="walls"></div>
      <div class="foot">${passage({c:12,a:111,b:111,l:[T.open]})}<button class="btn two" data-do="told">${icon('shield')}How the stories are told</button><p class="small soft">Verses: Tanzil Project and Saheeh International. Hadith: HadeethEnc.com. All unchanged.</p></div>`;walls()}
  else $$('#walls [data-id]').forEach(b=>{const t=every().find(t=>t.i===b.dataset.id);$('.st',b).innerHTML=mark(t);if(b.dataset.film)b.dataset.part=here(t)});
  K.dock();const o=onward();let pic=o?.m.c??'arkwaves';if(o?.n)try{pic=(await story(o.m)).p[o.n].k}catch{}if(QD.app.screen==='stories')K.paint('#s-stories',pic,T)}

/* ---- one story ---- */
async function open(id,n){ // without n it goes on where someone stopped
  const S=$('#s-tale');if(now?.m.i===id&&(n===undefined||n===now.n)&&drawn){QD.app.go('tale');return} // back from a chapter: everything is still there
  const my=++ticket;now=null;drawn='';$$('.scene img',S).forEach(i=>i.remove());delete $('.scene',S).dataset.pic;$('.plate',S).innerHTML='';$('.paper',S).innerHTML='';QD.app.go('tale');$('#dock').innerHTML='';S.scrollTop=0;
  try{await index();const m=item(id);if(my!==ticket||QD.app.screen!=='tale')return;if(!m)return QD.app.go('stories');
    $('.plate',S).innerHTML=`<b>${esc(m.n)}</b>`;QD.hash('tale-'+id);const o=await story(m);if(my!==ticket)return;
    now={m,o,n:clamp(n??(done(m)?0:far(id)-1),0,m.k-1)};if(QD.app.screen==='tale')draw()}
  catch(e){console.warn(e);if(my===ticket)$('.paper',S).innerHTML=K.failed('The story','tale:'+id)}}
const head=m=>`<header class="hd"><div class="row"><h1>${esc(m.n)}</h1><p class="nm" lang="ar" dir="rtl">${esc(m.ar)}</p></div><p>${esc(m.s)}</p>${m.en?`<p class="soft small">In the English text: ${esc(m.en)}</p>`:''}</header>`;
const watch=m=>`<button class="btn sun watch" data-film="${m.i}" data-part="0">${icon('play')}<span>Watch the story</span></button>`;
const plate=()=>{const{m,n}=now;$('#s-tale .plate').innerHTML=m.k>1?`<button data-do="parts" aria-label="${esc(m.n)}, part ${n+1} of ${m.k}. Show all parts"><b>${esc(m.n)}</b><span>${n+1} of ${m.k}</span>${icon('list')}</button>`:`<b>${esc(m.n)}</b>`};
const ref=q=>`${q.c}:${q.a}${q.b!==q.a?`-${q.b}`:''}`;
function passage(q){ // whole verses; the English first, the Arabic one tap away
  const c=row(q.c),can=QD.play.has(q.c),s=st.set,r=ref(q);if(can)K.warm(q.c);
  const copy=q.l.map(l=>`${l[1]}\n${QD.plain(l[2])}\n${l[3]}`).join('\n\n')+`\n\nQuran ${r} (${c.name}). English: Saheeh International`;
  return`<section class="vs"><h3>In the Quran <span>${esc(c.name)} ${r}</span></h3>${q.l.map(([v,,,e])=>`<p class="en"><sup>${v}</sup>${esc(e)}</p>`).join('')}
   ${K.fold(s.ar&&s.say?'Arabic and spelling':s.ar?'Arabic':'Easy spelling',q.l.map(([v,a,b])=>`<div class="ln"><b class="vn">${v}</b>${s.ar?`<p class="ar" lang="ar" dir="rtl">${QD.reader.arabic(a)}</p>`:''}${s.say?`<p class="say">${say(b)}</p>`:''}</div>`).join('')+K.tools('q'+r,copy))}
   <div class="tools">${can?`<button class="chip" data-hear="${q.c}:${q.a}:${q.b}">${icon('ear')}<span>Listen</span></button>`:''}<button class="chip" data-verse="${q.c}:${q.a}">${icon('turn')}In the chapter</button><a class="chip" href="https://quran.com/${q.c}:${q.a}/tafsirs/en-tafisr-ibn-kathir">${icon('link')}Commentary</a></div></section>`}
function said([id,t]){ // a hadith to this step, always whole; a very long one waits in a fold
  const h=now.o.h[id],long=h.e.length>1500,ar=K.arab(h);
  return`<section class="hs"><h3>${esc(t)}</h3>${long?h.m?`<p class="hen"><span class="core c3">${esc(h.e.slice(...h.m))}</span></p>`:'':K.english(h)}${K.source(h)}${long?K.fold('The whole hadith, word for word',K.english(h)+ar):ar?K.fold('Arabic',ar):''}${K.meaning(h)}${K.tools('h'+id,K.plainHadith(h),K.page(h))}</section>`}
const notes=L=>K.fold(L.length>1?'Notes of the translators':'Note of the translators',L.map(([w,c,v,x,here])=>`<p class="hx"><b>${here?'':'On another verse, '}${c}:${v}</b> ${esc(x)} <span class="soft small">${K.NOTE[w]}</span></p>`).join(''));
const door=([k,a,t])=>k==='l'?`<a class="btn two" href="${esc(a)}">${icon('link')}<span>${esc(t)}</span></a>`:`<button class="btn two" data-${k==='h'?'story':'tale'}="${esc(a)}">${icon('arch')}<span>${esc(t)}</span></button>`;
const after=m=>T.tales[T.tales.indexOf(m)+1];
function draw(turn){
  const{m,o,n}=now,p=o.p[n],S=$('#s-tale'),way=QD.app.way(),key=[m.i,n,K.look(),way].join(),last=n===m.k-1;
  if(drawn!==key){const same=drawn.startsWith(`${m.i},${n},`),y=same?S.scrollTop:0,x=after(m);
    $('.paper',S).innerHTML=`<article class="day tl${turn?' turn':''}">${n?'':head(m)+watch(m)+(QD.talks?.door(m.i)??'')}<h2>${esc(p.t)}</h2><p class="re">${esc(p.x)}</p>${p.q.map(passage).join('')}${(p.h??[]).map(said).join('')}${p.n?notes(p.n):''}${(p.r??[]).map(r=>`<p class="rem small soft"><b>Remark.</b> ${esc(r)}</p>`).join('')}${p.d?`<div class="doors">${p.d.map(door).join('')}</div>`:''}${n?'':'<p class="own small soft">The titles and the short lines are ours. The verses and the hadith stand here word for word.</p>'}${last?`<div class="fin">${leaf(2,true)}<p><b>${m.g==='p'?'The story of ':''}${esc(m.n)}</b><br><span class="soft">Read to the end.${x?` Next: ${esc(x.n)}.`:''}</span></p></div>`:''}${way}</article>`;
    drawn=key;S.scrollTo({top:y,behavior:'instant'});if(reached(m.i,n+1,m.k,true)&&!same)QD.fx.drop()}
  plate();K.paint('#s-tale',p.k,T);K.ahead(o.p[n+1]?.k);K.dock()}
function step(k){
  if(!now)return;const n=now.n+k;if(n<0)return QD.app.leave();
  if(n>=now.m.k){const x=after(now.m);if(!x)return QD.app.go('stories');QD.fx.whoosh(.2);return open(x.i,done(x)?0:undefined)}
  now.n=n;QD.fx.tap();K.hush();draw(true)}
function parts(){ // the list of the steps, to jump
  const{m,o,n}=now,f=far(m.i),c=card(`<h3 style="font-size:26px;padding-right:50px">${esc(m.n)}</h3><div class="parts">${o.p.map((p,i)=>`<button class="line" data-part="${i}"${i===n?' aria-current="step"':''}><b class="num">${i+1}</b><span class="grow">${esc(p.t)}</span>${i<f?leaf(2,true):''}</button>`).join('')}</div>`,{label:'The parts of this story'});
  c.onclick=e=>{const b=e.target.closest('[data-part]');if(!b)return;const i=+b.dataset.part;QD.fx.tap();closeCard(true);if(now&&i!==now.n){now.n=i;K.hush();draw(true)}};$('[aria-current]',c)?.scrollIntoView({block:'center'})}
const told=()=>card(`<h3 style="font-size:26px;padding-right:50px">How the stories are told</h3><div class="proof">
  <h4>In the words of the Quran</h4><p>Every story is told with the verses themselves, whole and in full: Arabic from the <a href="https://tanzil.net">Tanzil Project</a>, English by Saheeh International. Each hadith stands in Sahih al-Bukhari or Sahih Muslim and comes unchanged from <a href="https://hadeethenc.com/en/home">HadeethEnc.com</a>.</p>
  <h4>The films</h4><p>“Watch” plays a story right here in the app. The pictures move like a paper theatre, Aaqib Azeez recites the verses in Arabic, and the English stands below, word for word. If your device has a voice, it reads our short lines aloud. The films have no music.</p>
  <h4>What is ours</h4><p>Claude, an AI, wrote the titles and the short lines, and chose the verses. Each line was compared with its verses, with the notes of two translations and with a short Arabic commentary, Al-Muyassar. A program checks that every verse, note and hadith is the same as in its source.</p>
  <h4>What is left out</h4><p>Legends, and names or details that neither the Quran nor an authentic hadith gives. Where scholars understand something differently and we know of it, our line stays neutral or a note says so.</p>
  <h4>The order</h4><p>The 25 prophets are those whom the Quran names, <a href="https://quran.com/4:164/tafsirs/en-tafisr-ibn-kathir">as Ibn Kathir lists them</a>. Their order follows his book Stories of the Prophets. Often the Quran gives no date. Then the order here is only for reading.</p>
  <h4>What no scholar has checked</h4><p>The choice and our lines were not checked by a scholar. They help you to read. They are not a commentary. “Commentary” under the verses leads to the one by Ibn Kathir. Or ask a scholar you trust.</p>
  <h4>The pictures</h4><p>They were made for this app and show places, light and things. They never show a prophet, an angel, any person or animal, or Paradise. They do not claim that it looked like this.</p>
  <h4>Notes</h4><p>Saheeh International 1.1.2 and Rowwad Translation Center 1.0.22, both from <a href="https://quranenc.com">QuranEnc.com</a>, unchanged.</p></div>`,{label:'How the stories are told'});

/* ---- for the page "How was your day?": a story that fits a feeling, or the one that someone asks for ---- */
const has=(t,w)=>` ${t} `.includes(` ${flat(w)} `), FILL=/\b(the|a|an|of|about|please|prophets?|nabi|hazrat|hadhrat|sayyidina|story|stories|quranic|quran|tell|me|show|read|give|us|i|want|would|like|to|hear|know|more|who|was|is|were|what|happened|pbuh|saw|as|peace|be|upon|him|in|his|full|find|search)\b/g;
const OWN=/\b(my|mine|our)\b(?! (dear |beloved )?prophet)|\b(made me|i (felt|feel|was|cried|had|got)|(im|i am)(?! looking for)|ive)\b/; // whoever talks like this tells about their own life
const TELL=/\b(tell me (about|more)|who (was|is|were)|what happened to|(want|like|love|need|can|could|please|lets|let me|how)( \w+){0,2} (read|hear|know|learn)( more)? about)\b/, NEWS=/\b(today|yesterday|tonight|this (morning|evening|week)|last (night|week))\b/, CALLED='(prophets?|nabi|hazrat|hadhrat|sayyidina|story of|stories of|(story|stories|me|us|more|read|hear|know|learn|something|anything) about|who was|who is|who were|happened to)( the)?( prophet| story of| nabi)?';
const ASKS=/^((please|hey|hi|ok|salam|so|now|can you|could you|will you|would you) )*((tell|read|show|give|find)( me| us)?|(i )?(want|would like|id like)( to (hear|read|see|know))?|((im|i am) )?looking for|(do you )?know|(is|are) there) ((?!to\b)\w+ ){0,5}?stor(y|ies)\b|^((?!(to|my|i|im|we|he|she|it|they|today|yesterday|this|that|was|is|had|heard|told)\b)\w+ ){0,4}stor(y|ies)( (of|about|with|from|where|when|on|for|in|please)\b.*)?$/;
const DOUBLE=new Set('job lot hood hud adam john mary david daud saul jacob joseph'.split(' ')); // these can be something else, or a friend
async function wants(text){ // {ids, clear}: the stories that were named; clear: someone asks for a story and does not tell about their day
  await index();const lean=s=>s.replace(FILL,' ').replace(/\s+/g,' ').trim(),t=flat(text),rest=lean(t),only=w=>rest!==''&&(rest===flat(w)||rest===lean(flat(w)));if(!t)return null;const A=every(),L=A.filter(x=>x.w[0].some(w=>{const f=flat(w);return only(w)||new RegExp(`(^| )${CALLED} ${f}( |$)`).test(t)||!OWN.test(t)&&!DOUBLE.has(f)&&has(t,w)&&/\b(stor(y|ies)|prophet)\b/.test(t)})).map(x=>x.i);
  if(L.length){const N=new Set(L.flatMap(i=>any(i).w[0]).flatMap(w=>flat(w).split(' '))),more=rest.split(' ').filter(w=>w&&!N.has(w)).length;return{ids:L.slice(0,4),clear:!OWN.test(t)&&(more<5&&TELL.test(t)&&!NEWS.test(t)||ASKS.test(t))||A.some(x=>x.w[0].some(only))}} // more: how many other words there are
  if(!ASKS.test(t)||/\b(tell|telling|told|show|share with|give) you\b/.test(t)||OWN.test(t))return null;
  const one=s=>s.replace(/\b(\w{3,}?)(es|s)\b/g,'$1'),u=one(t),many={},hits=A.map(x=>[x.i,x.w[1].map(w=>[one(flat(w)),1+2*w.match(/!*$/)[0].length]).filter(([w])=>` ${u} `.includes(` ${w} `))]);hits.forEach(([,L])=>L.forEach(([w])=>many[w]=(many[w]??0)+1)); // counts most: a word that only one story has, several words in a row, and what a story is above all about (!)
  const S=hits.map(([i,L])=>[i,L.reduce((a,[w,k])=>a+k*w.split(' ').length/many[w],0)]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]),best=S.filter(x=>x[1]>S[0][1]*.59).slice(0,3).map(x=>x[0]);
  return{ids:best,clear:true,none:!best.length&&/\b(about|of|with|where|when)\b/.test(t)&&rest!==''}}
const turnOf={}; // which of the fitting steps comes next
async function fit(t){ // [story, step, picture, title, line] for this answer; it stays the same when the page is drawn again
  t.fits??=[];if(t.fits[t.at])return t.fits[t.at];await index();
  if(t.named&&!t.at){const m=any(t.named);return t.fits[0]=[m.i,null,m.c,m.n,m.s]}
  const L=(await get('feel'))[t.mood];if(!L)return null;const seen=t.fits.map(f=>f&&f[0]+f[1]);turnOf[t.mood]??=Math.floor(Math.random()*L.length);
  for(let k=0;k<L.length;k++){const f=L[(turnOf[t.mood]+k)%L.length];if(!seen.includes(f[0]+f[1])){turnOf[t.mood]+=k+1;return t.fits[t.at]=f}}return t.fits[t.at]=L[0]}
const offer=([id,n,pic,title,line],h='A story')=>{const m=any(id),part=m.g==='h'?` data-story="${id.slice(1)}"`:` data-tale="${id}"${n===null?'':` data-part="${n}"`}`;if(m.g==='h')line=`In ${m.w[2]}, word for word.`;
  return`<section class="pick pt"><h3>${h}</h3><button class="look"${part} aria-label="${esc(title)}"><img src="pics/${pic}.webp" alt="${esc(T.alt[pic]??'')}" loading="lazy" style="object-position:50% ${T.foc[pic]??50}%"></button><p class="ti">${esc(title)}</p><p class="re">${esc(line)}</p><button class="btn sun" data-film="${id}" data-part="${n??0}">${icon('play')}<span>Watch${n===null?'':' from here'}</span></button><button class="btn two"${part}>${icon('arch')}<span>${n===null?`${many(m.k,'part')}, read it`:`From the story of ${esc(m.n)}`}</span></button></section>`};
const several=async ids=>{await index();const L=ids.length?ids:[...T.tales].sort(()=>Math.random()-.5).slice(0,3).map(x=>x.i);return L.map(id=>{const m=any(id);return offer([id,null,m.c,m.n,m.s],{p:'A prophet',q:'From the Quran',h:'From the hadith'}[m.g])}).join('')+`<div class="day more1"><button class="btn two" data-go="stories" style="width:100%">${icon('arch')}All stories</button></div>`};

/* ---- the bar at the bottom ---- */
function dock(){
  if(QD.app.screen==='stories'){const o=T&&onward();if(!o)return'';const w=`<span class="one">${o.word} ${esc(o.m.n)}${o.word==='Go on with'?`, part ${o.n+1}`:''}</span>`,film=`data-film="${o.m.i}" data-part="${o.n}"`,text=`data-tale="${o.m.i}" data-part="${o.n}"`;
    return see()?`<div class="row"><button class="btn sun grow" ${film}>${icon('play')}${w}</button><button class="btn two sq" ${text} aria-label="Read it">${icon('learn')}</button></div>`:`<div class="row"><button class="btn grow" ${text}>${w}</button><button class="btn sun sq" ${film} aria-label="Watch it as a film">${icon('play')}</button></div>`}
  if(!now)return'';const{m,n}=now,N=m.k;
  return`${N>1?`<div class="steps" role="progressbar" aria-valuemin="1" aria-valuemax="${N}" aria-valuenow="${n+1}" aria-label="Part of the story">${Array.from({length:N},(_,i)=>`<i class="${i<=n?'g':''}"></i>`).join('')}</div>`:''}<div class="row"><button class="btn two sq" data-do="prev" aria-label="Back">${icon('back')}</button><button class="btn grow" data-do="next">${n<N-1?`Next${icon('next')}`:after(m)?'Next story':'All stories'}</button><button class="btn sun sq" data-film="${m.i}" data-part="${n}" aria-label="Watch it as a film">${icon('play')}</button></div>`}

QD.tales={
  screens:['stories','tale'],story,list:every,watch,mode,open,step,parts,told,reached,counts,wants,fit,offer,several,dock,index,item,any,
  get at(){return now&&[now.m.i,now.n]},get now(){return now},
  show(s){K.hush();if(s==='stories')list();else if(now){QD.hash('tale-'+now.m.i);draw()}K.dock()},
  redraw(){if(QD.app.screen==='tale'&&now)draw()},
  forget(){now=null;drawn='';find='';const P=$('#s-stories .paper');P.innerHTML='';delete P.dataset.ok},
  save:()=>now&&[now.m.i,now.n],
  wire(){
    $('#s-stories').innerHTML=K.top('','<b>Stories</b>')+'<div class="paper"></div>';
    $('#s-tale').innerHTML=K.top(`<button class="round" data-do="leave" aria-label="Back">${icon('back')}</button>`,'')+'<div class="paper"></div>';
    $('#s-stories').addEventListener('input',e=>{if(e.target.id==='qs'){find=e.target.value;walls()}});
    let x0=null;const s=$('#s-tale');s.addEventListener('touchstart',e=>{const t=e.touches[0];x0=e.touches.length===1?[t.clientX,t.clientY]:null},{passive:true});
    s.addEventListener('touchend',e=>{if(!x0)return;const t=e.changedTouches[0],dx=t.clientX-x0[0],dy=t.clientY-x0[1];x0=null;if(Math.abs(dx)>64&&Math.abs(dx)>2.2*Math.abs(dy)&&now){if(dx<0&&now.n<now.m.k-1)step(1);if(dx>0&&now.n>0)step(-1)}},{passive:true})}
};
}
