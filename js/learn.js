// Learning Arabic: letters, reading signs and the most frequent words. Four small games. Three right answers turn a tile to gold.
{
const QD=window.QD,{$,$$,esc,icon,leaf,say,plain,shuffle,note,card}=QD;
const ORDER='alif lam mim nun ba ra ta sin ha ya waw dal hamza kaf ayn hha qaf fa sad shin jim kha tta dal dhal dad zay tha ghayn zza'.split(' ').filter((x,i,a)=>a.indexOf(x)===i);
const SHAPE='M20 1C34 13 38 22 38 30S34 47 20 59C6 47 2 38 2 30S6 13 20 1Z', ENDS='اأدذرزوء';
let D=null,game=null;
const load=async()=>D??=await fetch('learn.json').then(r=>{if(!r.ok)throw Error('learn '+r.status);return r.json()});
const V=e=>({v:e[4],t:[0,0,e[5],e[6]]}); // an example [Arabic, spelling, meaning, chapter, verse, from, to] as something the reciter can play
const hear=(e,o={})=>QD.play.has(e[3])&&QD.play.word(e[3],V(e),0,o);
const tile=(id,g,s,cls='')=>{const l=QD.store.level(id),gold=l>=3;return`<button class="t ${cls}${gold?' gold':''}" data-id="${id}"><span class="f"><svg class="shape" viewBox="0 0 40 60" aria-hidden="true"><path d="${SHAPE}" fill="${gold?'#ffb81f':'#0c3da6'}" stroke="${gold?'#d58f00':'#cfe6e6'}" stroke-width="1.300"/>${!gold&&l?`<path d="${SHAPE}" fill="none" stroke="#ffc73a" stroke-width="1.800" pathLength="3" stroke-dasharray="${l} 3"/>`:''}</svg><span class="g">${esc(g)}</span></span><span class="s">${esc(s)}</span></button>`};
const GAMES=[['letters','star','Which letter?','See the letter, choose its sound.'],['listen','ear','Listen','Hear a word, find how it is spelled.'],['mean','learn','What does it mean?','The most frequent words of the Quran.'],['build','build','Build the verse','Put the words of a short verse in order.']];
async function show(){
  const s=$('#s-learn');if(game){s.innerHTML='';ask();return}
  if(!D)s.innerHTML='<div class="pad"><h2 style="font-size:32px">Learn Arabic</h2></div>';
  try{await load()}catch(e){console.warn(e);s.innerHTML='<div class="pad"><h2 style="font-size:32px">Learn Arabic</h2><p style="margin:12px 0">The lessons could not be loaded. Are you online?</p><button class="btn" id="again">Try again</button></div>';$('#again').onclick=show;return}
  if(QD.app.screen!=='learn')return;const st=QD.store,top=s.scrollTop;
  s.innerHTML=`<div class="pad"><h2 style="font-size:32px">Learn Arabic</h2><p class="soft" style="margin-top:4px">${st.known('l-')} of ${D.letters.length} letters and ${st.known('w-')} of ${D.words.length} words are gold.</p>
   <div class="play">${GAMES.map(([k,i,t,d])=>`<button data-game="${k}">${icon(i)}<b>${t}</b><span class="soft small">${d}</span></button>`).join('')}</div>
   <h3 style="font-size:24px;margin-top:22px">Letters</h3><p class="soft small">Arabic is read from right to left. Tap a letter to hear it in words.</p><div class="tiles" dir="rtl">${D.letters.map(l=>tile('l-'+l.k,l.ch,l.s)).join('')}</div>
   <h3 style="font-size:24px;margin-top:20px">Reading signs</h3><p class="soft small">The small marks around the letters.</p><div class="tiles">${D.signs.map(l=>tile('s-'+l.k,l.ch==='ة'||l.ch==='ٱ'?l.ch:'ـ'+l.ch,l.name,'word')).join('')}</div>
   <h3 style="font-size:24px;margin-top:20px">Words</h3><p class="soft small">These ${D.words.length} words make up almost a third of the whole Quran.</p><div class="tiles" style="grid-template-columns:repeat(auto-fill,minmax(98px,1fr))">${D.words.map(w=>tile('w-'+w.k,clean(w.ex[0]),plain(w.ex[1]),'word')).join('')}</div></div>`;s.scrollTop=top}
const clean=t=>t.replace(/ ?[\u06d6-\u06dc]/g,'').replace(/[۞۩] ?/g,'');
const forms=ch=>ENDS.includes(ch)?(ch==='ء'?'':`<div class="forms"><div><span class="ar">${ch}</span>alone, start</div><div><span class="ar">ـ${ch}</span>after a letter</div></div>`):`<div class="forms"><div><span class="ar">${ch}ـ</span>start</div><div><span class="ar">ـ${ch}ـ</span>middle</div><div><span class="ar">ـ${ch}</span>end</div></div>`;
const example=(e,i)=>`<button class="ex" data-ex="${i}"><span class="ar" lang="ar">${esc(clean(e[0]))}</span><span class="grow"><span class="say">${say(e[1])}</span><br><span class="soft small">${esc(e[2])}</span></span>${icon('ear')}</button>`;
function info(id){
  const k=id.slice(2),l=id[0]==='l'?D.letters.find(x=>x.k===k):id[0]==='s'?D.signs.find(x=>x.k===k):D.words.find(x=>x.k===k),lv=QD.store.level(id);let E;
  const gold=`<p class="small soft" style="text-align:center;margin-top:12px">${lv>=3?'Gold: you know this one.':`${3-lv} more right ${lv===2?'answer':'answers'} in the games to turn it to gold.`}</p>`;
  if(id[0]==='w'){E=[l.ex];card(`<p class="ar wordbig" lang="ar">${esc(clean(l.ex[0]))}</p><div class="beads">${l.ex[1].split('|').map(b=>`<span class="bead${/\[/.test(b)?' long':''}">${say(b)}</span>`).join('')}</div><p class="mean">${esc(l.m)}</p><p class="soft small" style="text-align:center;margin:8px 0 14px">${l.n.toLocaleString('en')} times in the Quran, with its short forms.</p><div class="row"><button class="btn grow" data-ex="0">${icon('ear')}Hear it</button><button class="btn two" data-slow="0">Slow</button></div>${gold}`,{label:l.m})}
  else{E=l.ex;card(`<p class="ar wordbig" lang="ar">${id[0]==='l'?l.ch:l.ch==='ة'||l.ch==='ٱ'?l.ch:'ـ'+l.ch}</p><p class="mean"><b>${esc(l.name)}</b>${id[0]==='l'?`, written here as <b class="${/[ʿḥḍṣṭẓ]|^(q|kh|gh)$/.test(l.s)?'D':'L'}">${esc(l.s)}</b>`:''}</p><p style="text-align:center;margin:8px auto 4px;max-width:34ch">${esc(l.how)}</p>${id[0]==='l'?forms(l.ch):''}${E.map(example).join('')}${id[0]==='l'?gold:''}`,{label:l.name})}
  $('#card').onclick=e=>{const b=e.target.closest('[data-ex],[data-slow]');if(!b)return;const slow=b.dataset.slow!==undefined;hear(E[+(b.dataset.ex??b.dataset.slow)],{slow})}}

/* ---- the games ---- */
const pick=(L,n,id)=>{const st=QD.store,open=L.filter(x=>st.level(id(x))<3),k=Math.min(L.length,Math.max(8,L.length-open.length+7)),near=L.slice(0,k);return shuffle(near.map(x=>[st.level(id(x))+Math.random()*2.6,x])).sort((a,b)=>a[0]-b[0]).slice(0,n).map(x=>x[1])};
const others=(L,x,n,key)=>{const s=new Set([key(x)]),R=[];for(const y of shuffle([...L]))if(!s.has(key(y))){s.add(key(y));R.push(y);if(R.length===n)break}return R};
async function start(kind){
  await load();const L=ORDER.map(k=>D.letters.find(l=>l.k===k)).filter(Boolean);let Q=[];
  if(kind==='letters')Q=pick(L,8,x=>'l-'+x.k).map((x,i)=>{const o=shuffle([x,...others(L,x,3,y=>y.s)]);return i%2?{id:'l-'+x.k,big:`<p class="ar" lang="ar">${x.ch}</p>`,ask:'Which sound is this letter?',opts:o.map(y=>({t:esc(y.s),ok:y===x})),after:x.ex[0],tip:x.how}:{id:'l-'+x.k,big:`<p class="say"><b>${esc(x.s)}</b></p>`,ask:`Which letter is “${esc(x.name)}”?`,opts:o.map(y=>({t:y.ch,ar:1,ok:y===x})),after:x.ex[0],tip:x.how}});
  if(kind==='listen')Q=pick(D.words,8,x=>'w-'+x.k).map((x,i)=>{const o=shuffle([x,...others(D.words,x,3,y=>plain(y.ex[1]).toLowerCase())]);return{id:'w-'+x.k,play:x.ex,big:`<button class="btn two" data-play style="min-height:92px;padding:0 34px;border-radius:30px">${icon('ear',44)}</button>`,ask:'What do you hear?',opts:o.map(y=>({t:i%2?esc(clean(y.ex[0])):say(y.ex[1]),ar:i%2,ok:y===x})),tip:`${plain(x.ex[1])}: ${x.m}`}});
  if(kind==='mean')Q=pick(D.words,8,x=>'w-'+x.k).map(x=>({id:'w-'+x.k,play:x.ex,quiet:true,big:`<p class="ar" lang="ar">${esc(clean(x.ex[0]))}</p><p class="say">${say(x.ex[1])}</p><button class="chip" data-play>${icon('ear')}Hear it</button>`,ask:'What does it mean?',opts:shuffle([x,...others(D.words,x,3,y=>y.m)]).map(y=>({t:esc(y.m),ok:y===x})),tip:''}));
  if(kind==='build'){const C=shuffle([1,...Array.from({length:22},(_,i)=>93+i)]),st=QD.store;C.sort((a,b)=>(st.gold(b)||st.count(b)>0)-(st.gold(a)||st.count(a)>0));const T=[];for(const c of C.slice(0,6)){const x=(await QD.text(c)).filter(v=>v.v&&v.w.length>=3&&v.w.length<=6);for(const v of shuffle(x).slice(0,2))T.push([c,v])}Q=shuffle(T).slice(0,5).map(([c,v])=>({id:`v-${c}-${v.v}`,build:v,c}))}
  if(!Q.length)return;game={kind,Q,i:0,right:0,n:Q.length};QD.app.go('learn')}
function ask(){
  const s=$('#s-learn'),q=game.Q[game.i];s.scrollTop=0;if(!q)return end();
  const head=`<div class="row"><button class="btn two sq" id="quit" aria-label="Leave the game" style="min-height:48px;width:52px">${icon('close')}</button><div class="steps grow" style="margin:0">${game.Q.map((x,i)=>`<i class="${x.r===true?'g':''}${i===game.i?' at':''}"${x.r===false?' style="background:var(--coral)"':''}></i>`).join('')}</div></div>`;
  if(q.build)return build(s,q,head);
  s.innerHTML=`<div class="q">${head}<div class="ask">${q.big}<p class="soft">${q.ask}</p></div><div class="opts">${q.opts.map((o,i)=>`<button data-o="${i}" class="${o.ar?'ar':''}"${o.ar?' lang="ar"':''}>${o.t}</button>`).join('')}</div><p class="tip" style="min-height:3em;text-align:center"></p></div>`;
  if(q.play&&!q.quiet)setTimeout(()=>{if(game?.Q[game.i]===q)hear(q.play)},350)}
function answer(b){
  const q=game.Q[game.i];if(!q||q.r!==undefined)return;const o=q.opts[+b.dataset.o],ok=!!o.ok;q.r=ok;b.classList.add(ok?'yes':'no');if(!ok)$$('.opts button',$('#s-learn'))[q.opts.findIndex(x=>x.ok)].classList.add('yes');
  QD.play.stop();ok?QD.fx.right():QD.fx.wrong();if(ok)game.right++;const was=QD.store.level(q.id),lv=QD.store.learn(q.id,ok);
  const tip=$('.tip',$('#s-learn'));tip.textContent=lv===3&&was<3?'Gold! You know this one now.':q.tip??'';if(lv===3&&was<3)setTimeout(()=>QD.fx.gold(),250);
  const e=q.after??q.play;if(e)setTimeout(()=>{if(game?.Q[game.i]===q)hear(e)},lv===3&&was<3?1300:420);
  if(!ok&&!q.again){game.Q.push({...q,r:undefined,again:true,opts:shuffle([...q.opts])})}
  setTimeout(()=>{if(game?.Q[game.i]===q)tip.insertAdjacentHTML('afterend',`<button class="btn" id="on">${game.i+1<game.Q.length?'Next':'Finish'}</button>`),$('#on')?.scrollIntoView({block:'nearest'})},260)}
function build(s,q,head){
  const v=q.build,W=v.w.map((w,i)=>[i,clean(w[0])]),mix=shuffle([...W]);if(mix.every((x,i)=>x[0]===i))mix.push(mix.shift());let at=0,slips=0;const has=QD.play.has(q.c)&&v.t;
  s.innerHTML=`<div class="q">${head}<div class="ask"><p style="font-size:20px">${esc(v.e)}</p><p class="soft">${esc(QD.row(q.c).name)}, verse ${v.v}. Tap the words in order.</p>${has?`<button class="chip" data-play>${icon('ear')}Hear it</button>`:''}</div><div class="build" id="to"></div><p class="say" id="said" style="text-align:center;min-height:1.6em;font-size:21px"></p><div class="build" style="box-shadow:none" id="from">${mix.map(([i,t])=>`<button class="piece" data-w="${i}" lang="ar">${esc(t)}</button>`).join('')}</div><p class="tip" style="text-align:center;min-height:1.5em"></p></div>`;
  $('#from').onclick=e=>{const b=e.target.closest('.piece');if(!b||b.classList.contains('used'))return;if(v.w[+b.dataset.w][0]!==v.w[at][0]){slips++;b.classList.remove('bad');void b.offsetWidth;b.classList.add('bad');QD.fx.wrong();return}
    const c=b.cloneNode(true);c.disabled=true;$('#to').append(c);b.classList.add('used');b.disabled=true;at++;QD.fx.piece();$('#said').innerHTML=v.w.slice(0,at).map(w=>say(w[1])).join(' ');
    if(at===W.length){q.r=slips<2;if(q.r)game.right++;QD.store.learn(q.id,q.r);QD.fx.right();$('.tip',s).textContent=slips?`${QD.many(slips,'slip')}`:'Perfect order.';if(has)setTimeout(()=>{if(game?.Q[game.i]===q)QD.play.verse(q.c,v)},500);$('.tip',s).insertAdjacentHTML('afterend',`<button class="btn" id="on">${game.i+1<game.Q.length?'Next':'Finish'}</button>`);$('#on').scrollIntoView({block:'nearest'})}}}
function end(){
  const g=game;game=null;const s=$('#s-learn'),k=g.Q.filter((q,i)=>i<g.n&&q.r).length;s.innerHTML=`<div class="q" style="justify-content:center;text-align:center;align-items:center"><div style="width:96px">${leaf(2,k===g.n?true:k+'/'+g.n).replace('class="leaf"','class="leaf" style="width:96px;height:144px"')}</div><h2 style="font-size:36px">${k===g.n?'All right!':`${k} of ${g.n} right`}</h2><p class="soft">${k===g.n?'Every answer was right the first time.':'The ones you missed will come back soon.'}</p><div class="row" style="margin-top:10px"><button class="btn" data-game="${g.kind}">Once more</button><button class="btn two" id="quit">Back</button></div></div>`;if(k===g.n)QD.fx.gold()}
const quit=()=>{game=null;QD.play.stop();show()};
function wire(){$('#s-learn').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.game){QD.fx.tap();return start(b.dataset.game).catch(x=>{console.warn(x);note('The game could not be loaded. Are you online?')})}if(b.id==='quit')return quit();if(b.dataset.id){QD.fx.tap();return info(b.dataset.id)}
    if(b.dataset.play!==undefined){const q=game?.Q[game.i];if(q?.build)QD.play.verse(q.c,q.build);else if(q)hear(q.play);return}if(b.dataset.o)return answer(b);if(b.id==='on'){QD.play.stop();game.i++;ask()}});
  $('#card').addEventListener('keydown',()=>{})}
QD.learn={show,wire,quit,start,get game(){return game},counts:async()=>{await load();return{letters:D.letters.length,words:D.words.length}}};
}
