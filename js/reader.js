// Reciting: verse by verse, with the easy spelling, the reciter, and help for every word.
{
const QD=window.QD,{$,$$,esc,icon,leaf,say,plain,clamp,note,card,row}=QD;
const R={c:null,v:1,list:null,peek:false,slow:false,loop:false,turn:false,hide:0,help:true};
const NEW={ // sounds that English does not have, or does not use like this
  'ʿ':'Squeeze gently deep in the throat, with your voice on. Start with “aah” and tighten.','ḥ':'A strong, clean breath from the throat, as if you mist up a window.',q:'A k from far back in the throat, deep and short.',kh:'The rough sound at the end of Scottish “loch”.',gh:'A soft gargle, like the French r.','ṣ':'A heavy s: raise the back of the tongue so that it sounds dark.','ḍ':'A heavy d: press the side of the tongue against the upper back teeth.','ṭ':'A heavy t without a puff of air.','ẓ':'A heavy “th” as in “this”, with a full, dark voice.'};
const MARK={'ۚ':'You may stop here or go on.','ۖ':'You may stop here, going on is better.','ۗ':'You may go on here, stopping is better.','ۙ':'Do not stop here.','ۘ':'Stop here.','ۛ':'Stop at only one of the two places with this sign.','ۜ':'A very short pause without taking a breath.','۞':'A new section for daily reading starts here.','۩':'After this verse it is usual to bow down (sajdah).'};
const hint=(code)=>{const [k,x='']=code.split(':'),[a,b]=x.split('>');switch(k){
  case'x4':return['aaa','Hold the long vowel for 4 to 5 counts.'];case'x6':return['aaaa','Hold the long vowel for 6 counts, the longest there is.'];
  case'sun':return[b??x,`The l of “al” is not spoken here. It turns into ${x}, so ${x} is held.`];
  case'hum':return[`${a} → ${b}`,`The written ${a} melts into ${b}. Hum it through the nose for 2 counts.`];
  case'into':return[`${a} → ${b}`,`The written ${a} disappears into the ${b} that follows.`];
  case'nm':return['n → m','Before b the written n becomes m. Hum it for 2 counts.'];case'hide':return['n','Hum this n through the nose for 2 counts. The tongue does not touch the gums.'];
  case'mb':return['m','Hum the m softly for 2 counts before the b.'];case'nn':return['nn','Hold this n and hum it for 2 counts.'];case'mm':return['mm','Hold this m and hum it for 2 counts.'];
  case'echo':return[x,`Let the ${x} bounce: give it a tiny echo, but no real vowel.`];
  case'stop':return[`(${x})`,x==='n'||x.length>1?`At the end of a verse the ending “${x==='n'?'an':x}” is not read in full.`:`Written with a final “${x}”. At the end of a verse it is not spoken.`];
  case'names':return['A','These are single letters. You say their names, and hold the long ones for 6 counts.'];}return null};
const words=(x,spans,key)=>x.w.map((w,i)=>{const t=key?say(w[1]):arabic(w[0]);return spans?`<span class="w" data-i="${i}">${t}</span>`:t}).join(' ');
const arabic=t=>esc(t).replace(/ ([\u06d6-\u06dc])/g,'<span class="stopsign">$1</span>').replace(/(۞|۩) ?/g,'<span class="stopsign">$1</span> ');
const tool=(id,ic,t,on)=>`<button class="chip" data-tool="${id}" aria-pressed="${!!on}">${icon(ic)}${t}</button>`;
const HIDE=['Hide words','Hide more','Hide all','Show all'];
function verse(x,bits){
  const st=QD.store.set,on=x.v===R.v,done=bits[x.v-1],h=on&&R.hide?` hide${R.hide}`:'';
  return `<article class="v${on?' now':''}${h}" id="v${x.v}" data-v="${x.v}"><div class="no">${done?`<button data-undo="${x.v}" aria-label="Verse ${x.v} is recited. Take back">${leaf(2,true)}</button>`:x.v}</div><div class="body">
   ${st.ar?`<p class="ar" lang="ar">${words(x,on,0)}</p>`:''}${st.say?`<p class="say">${words(x,on,1)}</p>`:''}${st.en?`<p class="en">${esc(x.e)}</p>`:''}
   ${on?`<div class="tools">${QD.play.has(R.c)&&x.t?tool('slow','slow','Slow',R.slow)+tool('loop','loop','Repeat',R.loop)+tool('turn','turn','Your turn',R.turn):''}${tool('hide',R.hide===3?'eye':'hide',HIDE[R.hide],false)}</div>${x.p?`<p class="small soft" style="margin-top:10px">After this verse it is usual to bow down (sajdah).</p>`:''}`:''}</div></article>`}
const shown=()=>{const s=QD.store.set;return[R.c,s.ar,s.say,s.en,s.size,QD.store.times(R.c),QD.store.bits(R.c).map(Number).join('')].join()}; // everything the page depends on
function draw(){
  R.shown=shown();
  const c=R.c,i=row(c),bits=QD.store.bits(c),has=QD.play.has(c),L=R.list.filter(x=>x.v),zero=R.list.find(x=>x.v===0),st=QD.store.set,times=QD.store.times(c);
  $('#s-read').innerHTML=`<div class="head"><div class="row apart" style="align-items:flex-start"><div><h2>${esc(i.name)}</h2><p class="soft">${esc(i.en)}, ${QD.many(i.n,'verse')}, ${i.where}</p></div><b class="num" style="font-size:34px;color:var(--turq)">${c}</b></div>
    <div class="tools">${has?`<button class="chip" id="all">${icon('ear')}<span>Play all</span></button>`:''}<a class="chip" style="text-decoration:none" href="https://quran.com/${c}">${icon('link')}${has?'Quran.com':'Listen on Quran.com'}</a>${times?`<span class="chip">${leaf(2,times>1?String(times):true).replace('class="leaf"','class="leaf" style="width:18px;height:27px"')}${times>1?`recited ${times} times`:'gold'}</span>`:''}</div></div>
   ${zero?`<div class="open" data-open><button class="w0" aria-label="Play the opening line"${zero.t&&has?'':' disabled'}>${st.ar?`<p class="ar" lang="ar">${words(zero,true,0)}</p>`:''}<p class="say">${words(zero,true,1)}</p></button>${st.en?`<p class="small soft">${esc(zero.e)}</p>`:''}</div>`:''}
   ${L.map(x=>verse(x,bits)).join('')}
   <p class="lesson soft small">Arabic text: Tanzil Project. English: Saheeh International.${has?' Reciter: Aaqib Azeez.':''}</p>`;
  const k=$('#v'+R.v);if(k&&!$('.legend'))k.insertAdjacentHTML('beforebegin','');legend();bar()}
const legend=()=>{$('.legend')?.remove();if(!QD.store.set.say)return;$('#v'+R.v)?.insertAdjacentHTML('afterend','<p class="legend"><span><b class="L">aa</b> hold it</span><span><b class="D">ʿ ḥ ḍ q</b> new sound</span><span>tap a word for help</span></p>')};
function redo(...vs){R.shown=shown();const bits=QD.store.bits(R.c);for(const v of new Set(vs)){const x=R.list.find(x=>x.v===v),e=$('#v'+v);if(x&&e)e.outerHTML=verse(x,bits)}legend();bar()}
function bar(){
  const c=R.c,b=QD.store.bits(c),n=b.length,k=b.filter(Boolean).length,has=QD.play.has(c),x=R.list.find(x=>x.v===R.v),p=QD.play.now&&!QD.play.now.w&&QD.play.now.c===c;
  $('#bar').innerHTML=`<div class="steps${n>40?' long':''}" role="progressbar" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${k}" aria-label="Verses recited">${n>40?`<i style="width:${k/n*100}%"></i>`:b.map((g,i)=>`<i class="${g?'g':''}${i+1===R.v?' at':''}"></i>`).join('')}</div>
   <div class="row">${has&&x?.t?`<button class="btn two sq" id="listen" aria-label="${p?'Stop':'Listen'}" aria-pressed="${!!p}">${icon(p?'pause':'ear',27)}<span>${p?'Stop':'Listen'}</span></button>`:''}<button class="btn two sq" id="record" aria-label="Record yourself">${icon('mic',26)}<span>Record</span></button><button class="btn" id="done">${icon(b[R.v-1]?'next':'ok')}<span>${b[R.v-1]?'Next verse':'I recited it'}</span></button></div>`;
  $('#place').innerHTML=`<b>${esc(row(c).name)}</b><span>${R.v} of ${n}</span>`}
let handAt=0; // the reader's own scrolling always wins
const scroll=(v,jump)=>{ // verses far away get their real height only when they come near, so the place is corrected until it stays
  const s=$('#s-read'),t0=Date.now(),to=()=>{const e=$('#v'+v);return e?(v===1?0:Math.max(0,Math.min(e.offsetTop-Math.min(QD.wide()?90:56,s.clientHeight*.1),s.scrollHeight-s.clientHeight))):null},y=to();if(y===null)return;
  const far=jump||QD.calm()||Math.abs(y-s.scrollTop)>s.clientHeight*2.5;s.scrollTo({top:y,behavior:far?'instant':'smooth'});let calmFor=0;
  const fix=()=>{const y=to();if(R.v!==v||y===null||handAt>=t0||Date.now()-t0>3000)return;if(Math.abs(s.scrollTop-y)>3){calmFor=0;s.scrollTo({top:y,behavior:'instant'})}else calmFor++;if(calmFor<14)requestAnimationFrame(fix)};
  if(far)requestAnimationFrame(fix);else setTimeout(fix,650)};
function goto(v,{jump=false,keep=false}={}){v=clamp(v,1,row(R.c).n);if(!keep)QD.play.stop();const was=R.v;R.v=v;R.hide=keep?R.hide:0;redo(was,v);scroll(v,jump);QD.store.go(R.c,v);QD.hash('chapter-'+R.c)}
async function open(c,v){
  if(QD.play.playing)QD.play.stop();R.c=c;R.list=null;R.hide=0;QD.app.go('read');const i=row(c);$('#place').innerHTML=`<b>${esc(i.name)}</b><span>${QD.many(i.n,'verse')}</span>`;$('#bar').innerHTML='';
  $('#s-read').innerHTML=`<div class="head"><h2>${esc(i.name)}</h2><p class="soft">${esc(i.en)}</p></div>`;
  try{const L=await QD.text(c);if(R.c!==c)return;R.list=L}catch(e){console.warn(e);if(R.c!==c)return;$('#s-read').insertAdjacentHTML('beforeend','<div class="lesson"><p>This chapter could not be loaded. Are you online?</p><button class="btn" id="again" style="margin-top:14px">Try again</button></div>');$('#again').onclick=()=>open(c,v);return}
  const b=QD.store.bits(c),last=QD.store.last;R.v=clamp(v||(last?.c===c?last.v:0)||b.indexOf(false)+1||1,1,b.length);if(!v&&b[R.v-1]&&b.includes(false))R.v=b.indexOf(false)+1;
  draw();$('#s-read').scrollTop=0;if(R.v>1)scroll(R.v,true);QD.store.go(c,R.v);QD.hash('chapter-'+c);
  if(QD.play.has(c))setTimeout(()=>{if(R.c===c)QD.play.load(c).catch(()=>{})},900)}
// "I recited it"
function done(){
  if(!R.list)return;const st=QD.store,b=st.bits(R.c);
  if(!b[R.v-1]){st.mark(R.c,R.v,true);b[R.v-1]=true;QD.play.stop();QD.fx.drop();navigator.vibrate?.(12)}
  if(b.every(Boolean)){const bits=b.map(()=> '1').join(''),first=st.finish(R.c);redo(R.v);return QD.app.finished(R.c,first,bits)}
  let v=R.v+1;if(v>b.length||b[v-1]){const k=b.indexOf(false,R.v);v=(k<0?b.indexOf(false):k)+1;if(R.v===b.length)note(`Verse ${v} is still open.`)}goto(v)}
// the reciter
const mark=(i,v)=>{const e=$('#v'+v)??$('.open');$$('.w.on',$('#s-read')).forEach(w=>w.classList.remove('on'));if(i>=0)$$(`.w[data-i="${i}"]`,v===0?$('.open'):$('#v'+v)??document.createElement('i')).forEach(w=>w.classList.add('on'))};
const load=p=>{const b=$('#listen');if(b&&p<1&&!QD.play.now?.w)b.innerHTML=`<i class="ring" style="--p:${Math.round(p*100)}%"></i><span>Loading</span>`};
function listen(){
  const x=R.list?.find(x=>x.v===R.v);if(QD.play.playing)return QD.play.stop();if(!x?.t||!QD.play.has(R.c))return;
  QD.play.verse(R.c,x,{slow:R.slow,loop:R.loop,turn:R.turn,progress:load,word:mark,gap:ms=>{const b=$('#listen');if(ms&&b){b.innerHTML=icon('mic',26)+'<span>You</span>';note('Your turn',Math.min(ms,2500))}},end:()=>bar()})}
function all(){if(QD.play.now?.all)return QD.play.stop();const zero=R.list.find(x=>x.v===0),from=R.v===1&&zero?.t?0:R.v;
  QD.play.all(R.c,R.list,from,{slow:R.slow,progress:p=>{const b=$('#all span');if(b)b.textContent=p<1?`Loading ${Math.round(p*100)}%`:'Stop'},word:mark,verse:v=>{if(v>0&&v!==R.v)goto(v,{keep:true})},end:()=>{const b=$('#all span');if(b)b.textContent='Play all';bar()}});bar()}
// help for one word
function word(i,v=R.v){
  const x=R.list.find(x=>x.v===v);if(!x)return;i=QD.mod(i,x.w.length);const w=x.w[i],first=i===0,ar=w[0].replace(/ ?[\u06d6-\u06dc]/g,'').replace(/[۞۩] ?/g,''),marks=[...w[0].matchAll(/[\u06d6-\u06dc۞۩]/g)].map(m=>m[0]);
  const beads=w[1].split('|').map((b,j)=>`<span class="bead${/\[(aaa|eee|ooo)/.test(b)?' xl':/\[/.test(b)?' long':''}" data-len="${/\[(aaa|eee|ooo)/.test(b)?4:/\[/.test(b)?2:/\(/.test(b)?1.8:1}">${say(b)}</span>`).join('');
  const H=[],seen=new Set();for(const m of w[1].matchAll(/\{(.+?)\}/g)){const k=m[1].toLowerCase();if(!seen.has(k)&&NEW[k]){seen.add(k);H.push([`<b class="D">${k}</b>`,NEW[k]])}}
  if(/\[(aa|ee|oo)\]/.test(w[1])&&!/x4|x6/.test(w[2]))H.push([`<b class="L">${w[1].match(/\[(aa|ee|oo)\]/)[1]}</b>`,'Hold the vowel for 2 counts.']);
  for(const n of w[2].split(' ').filter(Boolean)){const h=hint(n);if(h)H.push([`<b>${esc(h[0])}</b>`,h[1]])}
  for(const m of new Set(marks))if(MARK[m])H.push([`<span class="ar stopsign" style="font-size:22px;line-height:1.3">${m}</span>`,MARK[m]]);
  const can=QD.play.has(R.c)&&x.t;
  const c=card(`<p class="ar wordbig" lang="ar">${esc(ar)}</p><div class="beads">${beads}</div><p class="mean">${w[3]?esc(w[3]):'<span class="soft">No meaning for this word yet. The English below the verse says it.</span>'}</p>
    ${H.length?`<ul class="hints">${H.map(([k,t])=>`<li><span class="key">${k}</span><span>${t}</span></li>`).join('')}</ul>`:'<p class="soft" style="text-align:center;margin:14px 0">Just say it as it is written.</p>'}
    <div class="row" style="margin-top:16px"><button class="btn two sq" data-step="-1" aria-label="Word before">${icon('back')}</button>${can?`<button class="btn grow" data-hear="0">${icon('ear')}Hear it</button><button class="btn two" data-hear="1">Slow</button>`:'<span class="grow soft small" style="text-align:center">Listen on Quran.com for this chapter.</span>'}<button class="btn two sq" data-step="1" aria-label="Next word">${icon('next')}</button></div>`,{label:'Help for '+plain(w[1]),onclose:()=>{if(QD.play.now?.w!==undefined)QD.play.stop()}});
  mark(i,v);
  const hear=slow=>QD.play.word(R.c,x,i,{slow,start:ms=>{const B=$$('.bead',c),s=B.reduce((a,b)=>a+ +b.dataset.len,0);let t=0;B.forEach(b=>{const d=+b.dataset.len/s*ms;setTimeout(()=>b.classList.add('on'),t);setTimeout(()=>b.classList.remove('on'),t+d);t+=d})}});
  c.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.step)word(i+ +b.dataset.step,v);if(b.dataset.hear)hear(b.dataset.hear==='1')}}
function toolbox(k){
  if(k==='hide'){R.hide=(R.hide+1)%4;redo(R.v);QD.fx.tap();return}
  R[k]=!R[k];if(k==='loop'&&R.loop)R.turn=false;if(k==='turn'&&R.turn)R.loop=false;const playing=QD.play.playing;redo(R.v);if(playing){QD.play.stop();listen()}else if(R[k]&&(k==='turn'||k==='loop'))listen()}
function wire(){
  for(const e of['touchmove','wheel'])$('#s-read').addEventListener(e,()=>{handAt=Date.now()},{passive:true});
  $('#s-read').addEventListener('click',e=>{
    const t=e.target.closest('[data-tool]');if(t)return toolbox(t.dataset.tool);
    if(e.target.closest('#all'))return all();if(e.target.closest('a'))return;
    const o=e.target.closest('.open');if(o){const z=R.list.find(x=>x.v===0);if(QD.play.playing)QD.play.stop();else if(z?.t&&QD.play.has(R.c))QD.play.verse(R.c,z,{slow:R.slow,word:mark,end:()=>bar()});return}
    const u=e.target.closest('[data-undo]');if(u){const v=+u.dataset.undo;QD.store.mark(R.c,v,false);redo(v);note(`Verse ${v} is open again.`);return}
    const v=e.target.closest('.v');if(!v||!R.list)return;const n=+v.dataset.v;if(n!==R.v){QD.fx.tap();return goto(n)}
    const w=e.target.closest('.w');if(!w)return;const h=v.className.match(/hide(\d)/)?.[1];if(h&&!w.classList.contains('peek')&&(h>1||(w.parentElement.className==='say'&&+w.dataset.i%2===1))&&(h==='3'||w.parentElement.className==='say')){$$(`.w[data-i="${w.dataset.i}"]`,v).forEach(x=>x.classList.add('peek'));return}
    QD.fx.tap();word(+w.dataset.i)});
  $('#bar').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='done')done();if(b.id==='listen')listen();if(b.id==='record')QD.speak.open(R.c,R.list?.find(x=>x.v===R.v))});
  QD.play.on(()=>{if(QD.app.screen==='read'&&R.list)bar()})}
QD.reader={R,open,done,listen,wire,goto,word,all,toolbox,redraw:()=>{if(R.list&&QD.app.screen==='read'&&R.shown!==shown()){R.v=clamp(R.v,1,row(R.c).n);draw();scroll(R.v,true)}}, // only when something really changed
  NEW,MARK,arabic};
}
