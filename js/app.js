// Puts everything together: pages, choosing a chapter, the list, progress, settings.
{
const QD=window.QD,{$,$$,esc,icon,leaf,say,many,note,card,closeCard,row,wide,calm}=QD,st=QD.store;
const POOLS={short:['Short',c=>row(c).n<=20],medium:['Medium',c=>row(c).n>20&&row(c).n<=60],long:['Long',c=>row(c).n>60],all:['All 114',()=>true]};
const RING=['Outer ring','Fifth ring','Fourth ring','Third ring','Second ring','Inner ring'];
let screen='dome',face='start',cur=null,recent=[],find='',filter='all',undo=null;
const app=QD.app={get screen(){return screen},get chapter(){return cur},settings:()=>settings()};
const PICS=[...QD.today.screens,...QD.tales.screens]; // these pages have a picture in place of the dome
const tab=s=>s==='read'?'dome':s==='talk'?'today':s==='story'||s==='tale'?'stories':s; // which of the six tabs a page belongs to

/* ---- moving between the pages ---- */
const lift=()=>{const s=$('#sheet');if(wide()){s.style.removeProperty('height');return}if(screen==='dome'){const h=$('#s-dome .pad')?.offsetHeight||300;s.style.height=Math.min(h,innerHeight*.62)+'px';$('#app').style.setProperty('--sheet',Math.min(h,innerHeight*.62)+58+'px')}else s.style.removeProperty('height')};
const visible=()=>{if(wide())return $('#stage').clientHeight;const s=$('#sheet');if(screen==='dome')return innerHeight-58-(parseFloat(s.style.height)||300)+26;if(screen==='me')return 262;if(screen==='read')return 110;return 160};
function go(to){
  if(to!=='read'&&QD.play.playing)QD.play.stop();closeCard(true);const was=screen;screen=to;$('#app').dataset.screen=to;
  $$('#tabs button,#top nav button').forEach(b=>{if(b.dataset.go===tab(to))b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
  if(to==='dome')dome();if(to==='list')list();if(to==='learn')QD.learn.show();if(to==='me')me();
  lift();behind();if(PICS.includes(to))(QD.tales.screens.includes(to)?QD.tales:QD.today).show(to);else{QD.dome.size();QD.dome.view(to,was===to||PICS.includes(was)?0:600);$('#app').classList.remove('docked');$('#dock').hidden=true}$('#hint').classList.toggle('on',to==='dome'&&face==='start');if(to!=='read'&&to!==was)QD.hash(to==='dome'?'':to)}
app.go=go;
// the way back: from which page a story or a chapter was opened
let trail=[];const WORD={tale:'Back to the story',story:'Back to the story',stories:'Back to the stories',talk:'Back to your answer',today:'Back to today'};
app.push=()=>{const s=screen,t=QD.today.tale;if(!PICS.includes(s)){trail=[];return}trail.push(s==='tale'&&QD.tales.at?[s,...QD.tales.at]:s==='story'&&t?[s,t.s.i,t.n]:[s]);trail=trail.slice(-9)};
app.leave=()=>{const p=trail.pop();if(!p)return go('stories');if(p[0]==='tale')return QD.tales.open(p[1],p[2]);if(p[0]==='story')return QD.today.open(p[1],p[2]);go(p[0])};
app.way=()=>{ // a button at the end of a story, when it was opened from an answer, from today or from another story
  const p=trail.at(-1);if(!p||p[0]==='stories')return'';const m=p[0]==='tale'&&QD.tales.item(p[1]);return`<button class="btn two way" data-do="leave">${icon('back')}<span>${m?'Back to '+esc(m.n):WORD[p[0]]}</span></button>`};
const behind=()=>{const w=screen==='read'&&WORD[trail.at(-1)?.[0]];$('#back').setAttribute('aria-label',w||'Back to the dome');$('#stagebtns').innerHTML=(w?`<button class="btn" id="leave">${icon('back')}${w}</button>`:'')+`<button class="btn sun" id="spin2">${icon('spin')}Spin the dome</button>`};

/* ---- choosing a chapter ---- */
const pool=()=>{const all=Array.from({length:114},(_,i)=>i+1).filter(POOLS[st.set.pool][1]);const fresh=st.set.fresh?all.filter(c=>!st.gold(c)):all;return fresh.length?fresh:all};
const choose=()=>{let P=pool();const Q=P.filter(c=>!recent.includes(c));if(Q.length)P=Q;const c=P[Math.floor(Math.random()*P.length)];recent=[...recent,c].slice(-Math.min(12,Math.floor(pool().length*.6)));return c};
async function spin(v){
  if(QD.dome.locked)return;const c=choose();cur=c;face='spin';undo=null;if(screen!=='dome')go('dome');else dome();$('#hint').classList.remove('on');if(v===undefined)QD.fx.whoosh(.8);
  const ok=await QD.dome.spin(c,v??-(9+Math.random()*5));if(ok===false||cur!==c)return;land(c)}
function land(c){cur=c;face='land';if(st.set.first)st.put({first:false});if(screen==='dome')dome();navigator.vibrate?.(18);QD.text(c).then(()=>{if(cur===c&&screen==='dome'&&wide())dome()}).catch(()=>{});const l=$('#live');if(l)l.textContent=`${row(c).name}, chapter ${c}`}
async function tap(c){if(QD.dome.locked)return;if(c===cur&&face==='land')return QD.reader.open(c);undo=null;cur=c;face='spin';if(screen!=='dome')go('dome');else dome();$('#hint').classList.remove('on');QD.fx.tap();if(await QD.dome.show(c)&&cur===c)land(c)}
app.finished=async(c,first,bits)=>{ // all verses are recited: the tile flies up and turns to gold
  trail=[];cur=c;face='gild';undo={c,bits,first};await QD.wait(500);go('dome');await QD.dome.gild(c);if(cur!==c)return;face='gold';if(screen==='dome'){dome();lift();QD.dome.size()}};
const pools=()=>`<div class="seg" role="group" aria-label="Which chapters">${Object.entries(POOLS).map(([k,[t]])=>`<button data-pool="${k}" aria-pressed="${st.set.pool===k}">${t}</button>`).join('')}</div>`;
const fresh=()=>`<button class="row apart" id="fresh" role="switch" aria-checked="${st.set.fresh}" style="width:100%;min-height:46px;margin-top:6px;text-align:start"><span>Only new ones <span class="soft small">(${many(pool().length,'chapter')})</span></span><i class="switch"></i></button>`;
const onward=()=>{const l=st.last;if(!l||st.gold(l.c)&&!st.count(l.c))return'';if(!st.count(l.c)&&!l.v)return'';if(l.c===cur&&face==='land')return'';return`<button class="btn two" data-open="${l.c}" style="width:100%;margin-top:10px;white-space:normal;line-height:1.2"><span>Go on with <span style="white-space:nowrap">${esc(row(l.c).name)}</span>, verse ${l.v}</span></button>`};
function dome(){
  const s=$('#s-dome'),c=cur&&row(cur);let h='';
  if(face==='start'||!c)h=`<h2>${st.golds().length?'Welcome back':'Spin for a chapter'}</h2><p class="soft" style="margin-top:5px">${st.golds().length?`${st.golds().length} of 114 tiles are gold. Which one is next?`:'Every tile is a chapter. Recite the one that comes down and it turns to gold.'}</p><div class="big"><button class="btn" id="spin">${icon('spin')}Spin</button>${st.gold(1)?'':`<button class="btn two" data-open="1"><span>Start with <span style="white-space:nowrap">${esc(row(1).name)}</span></span></button>`}</div>${pools()}${fresh()}${onward()}`;
  else if(face==='gild')h=`<div class="row apart" style="align-items:flex-start"><div><h2>${esc(c.name)}</h2><p class="soft">All ${many(c.n,'verse')} recited</p></div><b class="num">${c.c}</b></div>`;
  else if(face==='gold')h=`<h2>${esc(c.name)} is gold</h2><p class="soft" style="margin-top:4px">${undo?.first?`${st.golds().length} of 114 chapters done.`:`Recited ${st.times(cur)} times.`} ${st.streak()>1?`${st.streak()} days in a row.`:''}</p><div class="big"><button class="btn" id="spin">${icon('spin')}Spin again</button><button class="btn two" data-open="${cur}">Once more</button></div>${pools()}<div class="line2">${undo?`<button class="chip" id="undo">${icon('undo')}Take it back</button>`:'<span></span>'}<button class="chip" data-go="me">${icon('me')}Progress</button></div>`;
  else{const k=st.count(cur);h=`<div class="row apart" style="align-items:flex-start"><div><h2>${esc(c.name)}</h2><p class="soft">${esc(c.en)}, ${many(c.n,'verse')}</p></div><b class="num">${c.c}</b></div><div class="big"><button class="btn" data-open="${cur}"${face==='spin'?' disabled':''}>${k?`Go on, ${k} of ${c.n}`:'Recite it'}</button><button class="btn two" id="spin"${face==='spin'?' disabled':''}>${icon('spin')}Spin again</button></div>${pools()}${fresh()}${wide()?'':onward()}`;
    if(face==='spin')h=`<h2>${calm()?'One moment':'Round it goes'}</h2><p class="soft" style="margin-top:4px">${esc(POOLS[st.set.pool][0])}${st.set.pool==='all'?' chapters':' chapters'}${st.set.fresh?', only new ones':''}</p><div class="big"><button class="btn" disabled>Recite it</button><button class="btn two" disabled>${icon('spin')}Spin again</button></div>${pools()}${fresh()}`}
  if(wide()){h+=face==='land'?preview():onward()+week(true)}
  s.innerHTML=`<div class="pad">${h}</div>`;
  behind();if(screen==='dome')lift()}
let previewing=0;
function preview(){const c=cur,id='pv'+c;QD.text(c).then(L=>{const e=$('#'+id);if(!e||e.dataset.ok)return;e.dataset.ok=1;e.innerHTML=L.filter(x=>x.v).slice(0,4).map(x=>`<div style="padding:12px 0;border-top:1px solid var(--line)">${st.set.ar?`<p class="ar" lang="ar" style="font-size:25px;line-height:2">${esc(x.w.map(w=>w[0]).join(' '))}</p>`:''}<p style="font-size:20px">${x.w.map(w=>say(w[1])).join(' ')}</p><p class="soft small">${esc(x.e)}</p></div>`).join('')}).catch(()=>{});return`<div id="${id}" style="margin-top:20px"></div>`}

/* ---- all chapters ---- */
const flat=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9\u0600-\u06ff ]/g,'').replace(/(.)\1/g,'$1');
function list(){
  $('#s-list').innerHTML=`<div class="sticky"><label class="find">${icon('find')}<input id="q" type="search" placeholder="Name, meaning or number" autocomplete="off" value="${esc(find)}" aria-label="Find a chapter"></label><div class="chips">${[['all','All'],['sound','With sound'],['new','New'],['begun','Begun'],['gold','Gold']].filter(([k])=>k!=='sound'||Array.from({length:114},(_,i)=>i+1).some(c=>!QD.play.has(c))).map(([k,t])=>`<button class="chip" data-filter="${k}" aria-pressed="${filter===k}">${t}</button>`).join('')}</div></div><div id="rows"></div>`;rows();$('#q').oninput=e=>{find=e.target.value;rows()}}
function rows(){
  const q=flat(find.trim()),num=/^\d+$/.test(find.trim())?+find:0;const L=Array.from({length:114},(_,i)=>row(i+1)).filter(x=>(filter==='all'||filter==='sound'&&QD.play.has(x.c)||filter==='new'&&!st.gold(x.c)&&!st.count(x.c)||filter==='begun'&&st.count(x.c)>0||filter==='gold'&&st.gold(x.c))&&(!q||(num?String(x.c).startsWith(String(num)):(flat(x.name)+' '+flat(x.en)+' '+x.ar).includes(q))));
  $('#rows').innerHTML=L.map(x=>{const k=st.count(x.c),g=st.gold(x.c);return`<button class="ch" data-open="${x.c}">${leaf(g?2:1,String(x.c),!g&&k?k/x.n:0)}<span class="grow"><b>${esc(x.name)}</b><span class="soft small">${esc(x.en)}, ${many(x.n,'verse')}${QD.play.has(x.c)?'':', text only'}</span>${k?`<span class="mini"><i style="width:${k/x.n*100}%;display:block"></i></span>`:''}</span><span class="ar2" lang="ar">${esc(x.ar)}</span></button>`}).join('')||`<p class="lesson soft">${find?`No chapter fits “${esc(find)}”.`:filter==='gold'?'No golden chapter yet. The first one is a short spin away.':'Nothing here yet.'}</p>`}

/* ---- progress ---- */
const week=(small)=>{const d=new Date(),L=[];for(let i=6;i>=0;i--){const x=new Date(d);x.setDate(d.getDate()-i);L.push([QD.day(x),x])}const n=st.streak();return`<div${small?' style="margin-top:26px"':''}><div class="week">${L.map(([k,x],i)=>`<div class="${i===6?'today':''}">${leaf(st.active(k)?2:0,st.active(k)?true:'')}${i===6?'Today':x.toLocaleDateString('en',{weekday:'short'})}</div>`).join('')}</div><p><b>${n?`${many(n,'day')} in a row`:'No day in a row yet'}</b> <span class="soft small">${st.active(QD.day())?'':'Recite one verse to light up today.'}</span></p></div>`};
async function me(){
  const s=$('#s-me'),g=st.golds(),r=Array(6).fill(0);g.forEach(c=>r[QD.ringOf(c)]++);const top=s.scrollTop,x=st.days[QD.day()]??{};
  s.innerHTML=`<div class="pad"><div class="row apart" style="align-items:flex-end"><div><div class="huge">${g.length}<span>of 114</span></div><p class="soft">chapters turned to gold</p></div><div style="text-align:right"><div class="huge">${st.verses().toLocaleString('en')}</div><p class="soft">verses recited</p></div></div>${week()}
   ${x.v||x.q?`<p class="soft small" style="margin-top:4px">Today: ${many(x.v??0,'verse')}${x.q?`, ${many(x.q,'game answer')}`:''}.</p>`:''}${onward()}
   <div class="rings">${[5,4,3,2,1,0].map(k=>`<div><span class="lab">${RING[k]}<br><span class="soft small">${k*19+1} to ${k*19+19}</span></span><span class="track"><i style="width:${r[k]/19*100}%"></i></span><b class="num">${r[k]} of 19</b></div>`).join('')}</div>
   <div id="learned" class="row" style="gap:10px;flex-wrap:wrap"></div><div id="told" class="row" style="margin-top:10px"></div></div>`;s.scrollTop=top;
  try{const n=await QD.learn.counts(),e=$('#learned');if(e)e.innerHTML=`<button class="btn two grow" data-go="learn" style="white-space:normal;line-height:1.25">${st.known('l-')} of ${n.letters} letters, ${st.known('w-')} of ${n.words} words</button>`}catch{}
  try{const n=await QD.tales.counts(),e=$('#told');if(e)e.innerHTML=`<button class="btn two grow" data-go="stories">${n.read} of ${n.all} stories</button>`}catch{}}

/* ---- settings ---- */
const SAVED={account:'Your progress is saved in your Claude account, only for you. It is the same on your phone and computer.',device:QD.web?'Your progress is saved on this device.':'Your progress is saved on this device only. The account storage could not be reached.',loading:'Looking for your saved progress.',trouble:'Saving in the account does not work right now. It is kept on this device and sent later.'};
function settings(){
  const o=st.set,sw=(k,t,d='')=>`<button class="line" role="switch" aria-checked="${!!o[k]}" data-set="${k}"><span class="grow">${t}${d?`<br><span class="soft small">${d}</span>`:''}</span><i class="switch"></i></button>`;
  const c=card(`<h3 style="font-size:26px;margin-bottom:6px">Settings</h3>${sw('ar','Arabic text')}${sw('say','Easy spelling')}${sw('en','English meaning')}
   <div class="line"><span class="grow">Text size</span><div class="seg" style="width:210px">${[[.88,'Small'],[1,'Normal'],[1.2,'Large']].map(([v,t])=>`<button data-size="${v}" aria-pressed="${o.size===v}">${t}</button>`).join('')}</div></div>
   ${sw('fx','Sound effects','They are quiet while the reciter speaks.'+(/iPhone|iPad/.test(navigator.userAgent)?' The silent switch of the phone turns them off too.':''))}${sw('calm','Calm movement',matchMedia('(prefers-reduced-motion: reduce)').matches?'Your device asks for less movement, so nothing spins now.':'No spinning, the tile simply appears.')}
   <p class="small" style="margin-top:16px" id="saved">${SAVED[st.state]}</p>
   ${matchMedia('(hover:hover)').matches?'<p class="small soft" style="margin-top:12px">Keys: Enter recited, Space listen, arrows change the verse, R record, H hide words, Esc back.</p>':''}
   <h4 style="margin:18px 0 4px;font-size:17px">Where it comes from</h4><p class="small soft">Arabic text: <a href="https://tanzil.net">Tanzil Quran Text</a> (Uthmani, version 1.1), Copyright (C) 2007-2026 Tanzil Project, unchanged. English: Saheeh International. Recitation: <a href="https://commons.wikimedia.org/wiki/Category:Recitations_of_the_Qur%27an_by_Aaqib_Azeez">Aaqib Azeez</a>, a volunteer who gives the recordings free to everyone (CC0), not one of the famous reciters; those are on <a href="https://quran.com">Quran.com</a>. The easy spelling follows the Arabic by fixed rules. Word meanings and tips are simple help for learning, not a scholarly translation. For correct recitation, a teacher is best.</p>
   <p class="small soft" style="margin-top:10px">Hadith, their translation and explanation: <a href="https://hadeethenc.com/en/home">HadeethEnc.com</a>, English version 1.25.0, unchanged, only from Sahih al-Bukhari and Sahih Muslim. Notes on verses: <a href="https://quranenc.com">QuranEnc.com</a>. Titles and short lines of the stories: ours. Pictures: made for this app, without living beings.</p>
   <div class="row" style="flex-wrap:wrap;margin-top:12px"><button class="chip" id="proof">How this was checked</button><button class="chip" id="told2">How the stories are told</button></div>
   <button class="chip" id="wipe" style="margin-top:16px;color:var(--coral)">Clear my progress</button>`,{label:'Settings'});
  c.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.set){const k=b.dataset.set;if(['ar','say'].includes(k)&&o[k]&&!o[k==='ar'?'say':'ar']){note('Keep at least one of the two texts.');return}st.put({[k]:!o[k]});b.setAttribute('aria-checked',!!st.set[k]);apply();QD.fx.tap()}
    if(b.dataset.size){st.put({size:+b.dataset.size});$$('[data-size]',c).forEach(x=>x.setAttribute('aria-pressed',x===b));apply()}
    if(b.id==='proof'){QD.fx.tap();return QD.today.checked()}if(b.id==='told2'){QD.fx.tap();return QD.tales.told()}
    if(b.id==='wipe'){if(b.dataset.sure){st.clear();QD.today.forget();QD.tales.forget();trail=[];closeCard();cur=null;face='start';note('Everything is new again.');go('dome');QD.dome.paint()}else{b.dataset.sure=1;b.textContent='Really clear everything? Tap again'}}}}
function apply(){document.documentElement.style.setProperty('--size',st.set.size);mute();$('#app').classList.toggle('calm',!!st.set.calm);QD.reader.redraw();QD.today.redraw();QD.tales.redraw()}
const mute=()=>{$('#mute').innerHTML=icon(st.set.fx?'ear':'quiet');$('#mute').setAttribute('aria-pressed',st.set.fx);$('#mute').setAttribute('aria-label',st.set.fx?'Sound effects are on':'Sound effects are off')};

/* ---- start ---- */
const page=h=>{const s=h.match(/^story-(\d+)$/)?.[1];if(s){if(screen!=='story'||QD.today.tale?.s.i!==s)QD.today.open(s);return}const t=h.match(/^tale-([a-z]+)$/)?.[1];if(t){if(screen!=='tale'||QD.tales.at?.[0]!==t)QD.tales.open(t);return}const to=['today','talk','stories','list','learn','me'].includes(h)?h:'dome';if(to!==screen)go(to)};
function wire(){
  $('#back').innerHTML=icon('back');$('#gear').innerHTML=icon('gear');$$('#tabs button').forEach((b,i)=>{b.innerHTML=icon(['dome','today','arch','list','learn','me'][i])+['Dome','Today','Stories','Chapters','Learn','Progress'][i]});
  const bar=document.createElement('div');bar.id='bar';$('#sheet').append(bar);const live=document.createElement('p');live.id='live';live.setAttribute('aria-live','polite');live.style.cssText='position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)';document.body.append(live);
  $('#app').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
    if(d.go){QD.fx.tap();if(QD.learn.game&&d.go==='learn')return QD.learn.quit();trail=[];return go(d.go)}if(d.open){QD.fx.tap();const c=+d.open;app.push();if(screen==='dome'&&face!=='land')cur=c;return QD.reader.open(c)}
    if(b.id==='spin'||b.id==='spin2')return spin();if(b.id==='back'||b.id==='leave'){QD.fx.tap();back();return}if(b.id==='gear'){QD.fx.tap();return settings()}
    if(b.id==='mute'){st.put({fx:!st.set.fx});mute();QD.fx.tap();note(st.set.fx?'Sound effects are on.':'Sound effects are off.',1500);return}
    if(d.pool){st.put({pool:d.pool});QD.fx.tap();dome();return}if(b.id==='fresh'){st.put({fresh:!st.set.fresh});QD.fx.tap();dome();return}
    if(d.filter){filter=d.filter;QD.fx.tap();list();return}
    if(b.id==='undo'&&undo){st.unfinish(undo.c,undo.bits);undo=null;QD.dome.paint();const c=cur;note('Taken back. The last verse is open again.');st.mark(c,row(c).n,false);QD.reader.open(c,row(c).n)}});
  $('#veil').onclick=()=>closeCard();
  addEventListener('keydown',e=>{const t=e.target;if(e.key==='Escape'){if(!closeCard()){if(screen==='read')back();else if(screen==='talk')go('today');else if(screen==='story'||screen==='tale')app.leave();else if(QD.learn.game)QD.learn.quit()}return}if(/INPUT|TEXTAREA/.test(t.tagName)||e.metaKey||e.ctrlKey||e.altKey)return;const onB=t.closest?.('button,a');
    if(!$('#card').hidden)return;const k=e.key;
    if(screen==='read'){const R=QD.reader.R;if(!R.list)return;if(k==='Enter'&&!onB)QD.reader.done();else if(k===' '&&!onB)QD.reader.listen();else if(k==='ArrowDown'||k==='ArrowRight')QD.reader.goto(R.v+1);else if(k==='ArrowUp'||k==='ArrowLeft')QD.reader.goto(R.v-1);else if(k==='h'||k==='H')QD.reader.toolbox('hide');else if(k==='r'||k==='R')QD.speak.open(R.c,R.list.find(x=>x.v===R.v));else return;e.preventDefault()}
    else if((screen==='story'||screen==='tale')&&(k==='ArrowRight'||k==='ArrowLeft')){e.preventDefault();(screen==='tale'?QD.tales:QD.today).step(k==='ArrowRight'?1:-1)}
    else if(screen==='dome'&&!onB){if(k===' '||k==='Enter'){e.preventDefault();if(k==='Enter'&&face==='land')QD.reader.open(cur);else spin()}}
    else if(screen==='learn'&&/^[1-4]$/.test(k))$$('.opts button')[+k-1]?.click()});
  addEventListener('hashchange',()=>{const h=location.hash.slice(1),c=+h.match(/^chapter-(\d{1,3})$/)?.[1];if(c>=1&&c<=114){if(screen!=='read'||QD.reader.R.c!==c)QD.reader.open(c)}else page(h)});
  let rs;addEventListener('resize',()=>{clearTimeout(rs);rs=setTimeout(()=>{if(screen==='dome')dome();lift();QD.dome.size()},120)});
  $('#sheet').addEventListener('transitionend',()=>QD.dome.size());
  QD.reader.wire();QD.learn.wire();QD.today.wire();QD.tales.wire();
  let was='';st.on(k=>{if(k==='all'||/^c\d|^main/.test(k))QD.dome.paint();if(k==='state'){const e=$('#saved');if(e)e.textContent=SAVED[st.state]}if(k==='all'){apply();const now=JSON.stringify([st.golds(),st.last,st.set]);if(now!==was){was=now;if(screen==='dome'&&face!=='spin'&&face!=='gild')dome();if(screen==='me')me();if(screen==='list'&&document.activeElement?.id!=='q')rows()}}if(screen==='me'&&k!=='all')me()})}
function back(){const c=QD.reader.R.c;QD.play.stop();if(trail.length)return app.leave();if(c&&c!==cur||face!=='land'){cur=c;face='land';if(!st.gold(c)||st.count(c))QD.dome.still(c);else{face='land';QD.dome.still(c)}}go('dome')}
function start(saved){
  saved??={};trail=saved.trail??[];
  const l=saved.last??st.last;wire();mute();document.documentElement.style.setProperty('--size',st.set.size);
  const voice=QD.speak.back(),m=location.hash.match(/^#chapter-(\d{1,3})$/),c=voice?.c??saved.c??(m&&+m[1]>=1&&+m[1]<=114?+m[1]:null);
  dome();lift();QD.dome.start($('#sky'),{visible,tap,flick:v=>spin(v),open:c=>QD.reader.open(c)});
  if(c){cur=c;face='land';QD.dome.still(c);QD.reader.open(c,voice?.v??saved.v).then(()=>{if(voice){QD.speak.open(c,QD.reader.R.list?.find(x=>x.v===QD.reader.R.v));note('Press Record now.')}})}
  else{QD.today.restore(saved.today);const h=location.hash.slice(1)||saved.screen||'',s=saved.today?.tale,t=saved.tale;if(QD.today.waited())go('talk');else if(s&&h.startsWith('story'))QD.today.open(s[0],s[1]);else if(t&&h.startsWith('tale'))QD.tales.open(t[0],t[1]);else{go('dome');page(h)}}
  $('#hint').textContent=matchMedia('(hover:hover)').matches?'Drag and let go':'Flick the dome';
  if(!window.THREE)console.warn('3D could not be loaded, the flat dome is used');
  document.fonts?.ready.then(()=>{if(screen==='dome')lift(),QD.dome.size()});st.start()}
window.claude?.hot?.snapshot?.(()=>({today:QD.today.save(),tale:QD.tales.save(),trail,screen,c:screen==='read'?QD.reader.R.c:null,v:QD.reader.R.v}));
if(window.claude?.hot?.ready)window.claude.hot.ready(start);else start(window.claude?.hot?.data??{});
}
