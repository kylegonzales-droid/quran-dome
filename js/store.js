// What is remembered: chapters, days, learned letters and words, settings. Saved privately in the account, with a copy on this device.
{
const QD=window.QD, KEY='quran-dome-1';
const SET={pool:'short',fresh:true,ar:true,say:true,en:true,size:1,fx:true,calm:false,first:true};
const S={ch:{},days:{},learn:{},last:null,set:{...SET},at:{}}; // at: when each document was last changed
const subs=new Set(); let state='loading', col=null, dirty=new Set(), busy=new Set(), timer=0, ready=false, had={}, touched=new Set(); // had: what this device knew at the start
const tell=k=>subs.forEach(f=>f(k));
const local=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const month=d=>'days-'+d.slice(0,7);
const doc=id=>{ // the content of one saved document
  if(id==='main')return{last:S.last,set:S.set,at:S.at.main??0};
  if(id==='learn')return{k:S.learn,at:S.at.learn??0};
  if(id.startsWith('days-'))return{d:Object.fromEntries(Object.entries(S.days).filter(([d])=>month(d)===id)),at:S.at[id]??0};
  return{...S.ch[+id.slice(1)],at:S.at[id]??0}};
function take(id,x){ // a document from the account; the newer side wins, days and learned things keep the higher count
  const mine=S.at[id]??0, theirs=x.at??0;
  if(id==='main'){if(theirs>=mine){S.last=x.last??null;S.set={...SET,...x.set}}}
  else if(id==='learn')for(const[k,v]of Object.entries(x.k??{}))S.learn[k]=theirs>=mine?v:Math.max(v,S.learn[k]??0);
  else if(id.startsWith('days-'))for(const[d,v]of Object.entries(x.d??{})){const o=S.days[d]??{};S.days[d]=theirs>=mine?{...v}:{v:Math.max(o.v??0,v.v??0),c:Math.max(o.c??0,v.c??0),q:Math.max(o.q??0,v.q??0)}}
  else if(/^c\d+$/.test(id)&&theirs>=mine)S.ch[+id.slice(1)]={v:x.v??'',n:x.n??0,f:x.f??null,l:x.l??null};
  if(theirs>=mine)S.at[id]=theirs}
function blend(id,x){ // something was changed here before the account had answered: keep both, never lose older progress
  const more=(a,b)=>had[id]?Math.max(a??0,b??0):(a??0)+(b??0);
  if(id==='main'){const s={...SET,...x.set};for(const k of touched)s[k]=S.set[k];const a=x.set?.tales;if(a&&touched.has('tales'))for(const k in a)s.tales={...s.tales,[k]:Math.max(a[k],s.tales[k]??0)};S.set=s;S.last??=x.last??null}
  else if(id==='learn')for(const[k,v]of Object.entries(x.k??{}))S.learn[k]=Math.max(v,S.learn[k]??0);
  else if(id.startsWith('days-'))for(const[d,v]of Object.entries(x.d??{})){const o=S.days[d]??{};S.days[d]={v:more(o.v,v.v),c:more(o.c,v.c),q:more(o.q,v.q)}}
  else if(/^c\d+$/.test(id)){const o=S.ch[+id.slice(1)],a=o.v,b=x.v??'';S.ch[+id.slice(1)]={v:Array.from({length:Math.max(a.length,b.length)},(_,i)=>a[i]==='1'||b[i]==='1'?'1':'0').join(''),n:more(o.n,x.n),f:[o.f,x.f].filter(Boolean).sort()[0]??null,l:[o.l,x.l].filter(Boolean).sort().at(-1)??null}}}
function change(id){S.at[id]=Date.now();dirty.add(id);local();clearTimeout(timer);timer=setTimeout(flush,700);tell(id)}
async function flush(){
  if(!col||!ready)return;
  for(const id of [...dirty]){if(busy.has(id))continue;dirty.delete(id);busy.add(id);
    col.doc(id).set(JSON.parse(JSON.stringify(doc(id)))).then(()=>{if(state!=='account'){state='account';tell('state')}},e=>{dirty.add(id);state='trouble';tell('state');console.warn('not saved',id,e?.code??e);setTimeout(flush,8000)}).finally(()=>{busy.delete(id);if(dirty.has(id)&&state==='account')flush()})}}
async function start(){
  try{const x=JSON.parse(localStorage.getItem(KEY)??'null');if(x)for(const k of['ch','days','learn','last','at'])if(x[k])S[k]=x[k];if(x?.set)S.set={...SET,...x.set};had={...S.at}}catch{}
  tell('all');
  const limit=setTimeout(()=>{if(state==='loading'){state='device';tell('state')}},10000);
  try{
    const db=await window.claude?.use?.('db'), user=db&&await window.claude.use('user'), id=user&&await user.id();
    if(!db||!id){state='device';tell('state');return}
    col=db.collection('data/users/'+id);
    col.onSnapshot(q=>{
      if(q.metadata?.fromCache&&!ready)return; // wait for the real answer before saving anything
      const seen=new Set();q.docs.forEach(d=>{seen.add(d.id);if(!ready&&dirty.has(d.id))blend(d.id,d.data());else if(!dirty.has(d.id)&&!busy.has(d.id))take(d.id,d.data())});
      if(!ready){ready=true;clearTimeout(limit);state='account';
        for(const id of ['main','learn',...new Set(Object.keys(S.days).map(month)),...Object.keys(S.ch).map(c=>'c'+c)])if((S.at[id]??0)>0&&!seen.has(id))dirty.add(id); // made on this device before
        q.docs.forEach(d=>{if((S.at[d.id]??0)>(d.data().at??0))dirty.add(d.id)});flush()}
      local();tell('all')},
      e=>{state='device';console.warn('saving in the account is off',e?.code??e);tell('state')});
  }catch(e){state='device';console.warn(e);tell('state')}finally{if(state!=='loading')clearTimeout(limit)}}
const chapter=c=>S.ch[c]??{v:'',n:0,f:null,l:null};
const today=()=>S.days[QD.day()]??={v:0,c:0,q:0};
const api={
  start,on:f=>{subs.add(f);return()=>subs.delete(f)},get set(){return S.set},get last(){return S.last},get days(){return S.days},get state(){return state},
  put(o){Object.assign(S.set,o);if(!ready)Object.keys(o).forEach(k=>touched.add(k));change('main')},
  go(c,v){if(S.last?.c===c&&S.last?.v===v)return;S.last={c,v};change('main')},
  gold:c=>chapter(c).n>0, times:c=>chapter(c).n, when:c=>chapter(c).l,
  bits(c){const n=QD.row(c).n,b=chapter(c).v;return Array.from({length:n},(_,i)=>b[i]==='1')},
  count:c=>{let k=0;for(const x of chapter(c).v)if(x==='1')k++;return k},
  mark(c,v,on=true){const b=api.bits(c);if(b[v-1]===on)return false;b[v-1]=on;S.ch[c]={...chapter(c),v:b.map(x=>x?'1':'0').join('')};const t=today();t.v=Math.max(0,(t.v??0)+(on?1:-1));change('c'+c);change(month(QD.day()));return true},
  finish(c){const o=chapter(c),d=QD.day();S.ch[c]={v:'',n:o.n+1,f:o.f??d,l:d};today().c=(today().c??0)+1;change('c'+c);change(month(d));return o.n===0},
  unfinish(c,bits){const o=chapter(c),n=Math.max(0,o.n-1);S.ch[c]={v:bits,n,f:n?o.f:null,l:n?o.l:null};const t=today();t.c=Math.max(0,(t.c??0)-1);change('c'+c);change(month(QD.day()))},
  restart(c){S.ch[c]={...chapter(c),v:''};change('c'+c)},
  level:k=>S.learn[k]??0,
  learn(k,ok){S.learn[k]=ok?Math.min(5,(S.learn[k]??0)+1):Math.max(0,(S.learn[k]??0)-1);const t=today();t.q=(t.q??0)+1;change('learn');change(month(QD.day()));return S.learn[k]},
  known:p=>Object.entries(S.learn).filter(([k,v])=>k.startsWith(p)&&v>=3).length,
  golds:()=>Object.keys(S.ch).map(Number).filter(c=>S.ch[c].n>0),
  begun:()=>Object.keys(S.ch).map(Number).filter(c=>api.count(c)>0),
  verses:()=>Object.values(S.days).reduce((a,d)=>a+(d.v??0),0),
  active:d=>{const x=S.days[d];return!!x&&((x.v??0)>0||(x.c??0)>0||(x.q??0)>0)},
  streak(){const d=new Date();let n=0;if(!api.active(QD.day(d)))d.setDate(d.getDate()-1);while(api.active(QD.day(d))){n++;d.setDate(d.getDate()-1)}return n},
  clear(){for(const c of Object.keys(S.ch)){S.ch[c]={v:'',n:0,f:null,l:null};change('c'+c)}const M=new Set(Object.keys(S.days).map(month));for(const d of Object.keys(S.days))delete S.days[d];M.forEach(change);for(const k of Object.keys(S.learn))delete S.learn[k];change('learn');S.last=null;delete S.set.picked;delete S.set.seen;delete S.set.tales;delete S.set.tale;change('main');tell('all')},
  snapshot:()=>JSON.parse(JSON.stringify(S))
};
addEventListener('pagehide',()=>{local();flush()});addEventListener('online',flush);document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});
QD.store=api;
}
