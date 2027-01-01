// Talks: videos of Nouman Ali Khan about the prophets, from the official channel of his institute Bayyinah. They play inside this page, in YouTube's own player, unchanged.
// Only in the version on a website: a page in Claude may not show the player of another site. The list is talkslist.js.
{
const QD=window.QD,{$,$$,esc,icon,leaf,many,note,clamp}=QD,st=QD.store,T=QD.TALKS;
const NAME='Nouman Ali Khan',HOME='https://www.youtube.com/@bayyinah';
const of=id=>T[id]??[], mins=s=>s<90?'1 min':s<3600?`${Math.round(s/60)} min`:`${Math.floor(s/3600)} h ${Math.round(s%3600/60)} min`;
const at=v=>st.set.talks?.[v]??0; // how far someone has watched, in seconds; -1: to the end
const keep=(v,s)=>{if(at(v)===-1&&s!==-1&&s<30||at(v)===s)return;st.put({talks:{...st.set.talks,[v]:s}})};
let P=null; // the page that is open: {id, n, from, player, t}

/* ---- the ways in: a wall of windows on the page with all stories, and a button at the beginning of a story ---- */
const cover=id=>{const m=QD.tales.any(id),L=QD.tales.list().filter(t=>t.g===m.g);return QD.cover(m.g,L.indexOf(L.find(t=>t.i===id)))};
const seen=L=>{const k=L.filter(x=>at(x[0])===-1).length;return k===L.length?`${leaf(2,true)}<span class="vh">watched to the end</span>`:k||L.some(x=>at(x[0])>0)?`<i style="width:${Math.max(6,k/L.length*100)}%"></i>`:''};
const wall=(q,flat)=>{ // q: what someone looks for
  const L=Object.keys(T).filter(id=>{const m=QD.tales.any(id);return m&&(!q||flat([m.n,m.en,m.ar,NAME,'talk talks video youtube bayyinah',...T[id].flatMap(x=>[x[1],x[2],x[3]])].join(' ')).includes(q))});if(!L.length)return'';
  return`<section class="gr tk"><h2>Talks</h2><p>${NAME} about the prophets. The videos play right here.</p><div class="arches all see">${L.map(id=>`<button data-talks="${id}" aria-label="Talks about ${esc(QD.tales.any(id).n)}"><span class="win">${cover(id)}<span class="st">${seen(T[id])}</span></span><b>${esc(QD.tales.any(id).n)}</b><span>${many(T[id].length,'talk')}</span></button>`).join('')}</div></section>`};
const door=id=>of(id).length?`<button class="btn two watch talks" data-talks="${id}">${icon('talk')}<span>${many(of(id).length,'talk')} by ${NAME}</span></button>`:'';

/* ---- YouTube's own way to talk to its player: tells how far a video is, when it ends, and when it cannot be played. Without it the player still works ---- */
let api=null;const yt=()=>api??=new Promise(done=>{if(window.YT?.Player)return done(window.YT);const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';window.onYouTubeIframeAPIReady=()=>done(window.YT);s.onerror=()=>{api=null;done(null)};document.head.append(s);setTimeout(()=>done(window.YT?.Player?window.YT:null),9000)});
const time=()=>{try{return Math.floor(P?.player?.getCurrentTime?.()??0)}catch{return 0}};
const save=()=>{if(!P?.playing&&!P?.was)return;const[v,,,,all]=of(P.id)[P.n],s=time();if(s>20&&at(v)!==-1)keep(v,s>all-20?-1:s);marks()};
const src=(v,s)=>`https://www.youtube-nocookie.com/embed/${v}?${new URLSearchParams({autoplay:1,playsinline:1,rel:0,enablejsapi:1,hl:'en',...(s>20?{start:Math.max(0,s-3)}:{}),origin:location.origin})}`;

/* ---- the page ---- */
const line=(x,i)=>`<button class="line" data-n="${i}"${i===P.n?' aria-current="true"':''}><b class="num">${i+1}</b><span class="grow"><b>${esc(x[1])}</b><span class="soft small">${esc(x[2])}</span></span><span class="tm">${mark(x)}</span></button>`;
const mark=x=>{const s=at(x[0]);return`<span class="soft small">${mins(x[4])}</span>`+(s===-1?leaf(2,true)+'<span class="vh">watched to the end</span>':s?`<span class="mini"><i style="width:${clamp(s/x[4]*100,6,96)}%"></i></span><span class="vh">begun</span>`:'')};
const marks=()=>{const e=$('#tube');if(e&&P)$$('.tall [data-n]',e).forEach(b=>{$('.tm',b).innerHTML=mark(of(P.id)[b.dataset.n]);if(+b.dataset.n===P.n)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')})};
function say(){ // the words to the video that is open
  const L=of(P.id),x=L[P.n],m=QD.tales.any(P.id),next=L[P.n+1];
  $('#tube .tnow').innerHTML=`<h2>${esc(x[1])}</h2><p class="who"><b>${NAME}</b><br>${esc(x[2])}, ${mins(x[4])}</p>${x[3]?`<p class="re">${esc(x[3])}</p>`:''}<p class="tbad" role="status" hidden></p><div class="tdo">${next?`<button class="btn sun" data-n="${P.n+1}">${icon('next')}<span>Next talk</span></button>`:''}<button class="btn glass" data-film="${m.i}" data-part="0">${icon('play')}<span>Our film</span></button><button class="btn glass" data-t="read">${icon('learn')}<span>Read the story</span></button></div>`}
async function run(n){ // puts the player for one video into the page
  save();const p=P,L=of(p.id);p.n=clamp(n,0,L.length-1);p.playing=p.was=false;p.player=null;const v=L[p.n][0],s=at(v),tok=p.tok={},box=$('#tube .tv');say();marks();$('#tube .tl').scrollTop=0;
  box.innerHTML='<div class="dots" role="status" aria-label="The video is loading"><i></i><i></i><i></i></div>';const f=document.createElement('iframe');f.id='yt'+Date.now();f.title=`${L[p.n][1]}, video on YouTube`;f.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';f.src=src(v,s);box.append(f);
  const Y=await yt();if(P!==p||p.tok!==tok||!Y||!f.isConnected)return;
  p.player=new Y.Player(f,{events:{onStateChange:e=>{if(P!==p||p.tok!==tok)return;const k=e.data;p.playing=k===1||k===3;if(k===1)p.was=true;if(k===2)save();if(k===0){keep(v,-1);marks();const b=$('#tube .tdo .sun');if(b){b.classList.add('ready');note('This talk is over. The next one is ready.')}}},
    onError:e=>{if(P!==p||p.tok!==tok)return;console.warn('talk',v,e.data);bad(v,e.data)}}})}
function bad(v,code){const e=$('#tube .tbad');if(!e)return;e.hidden=false;e.innerHTML=`${code===100?'YouTube does not have this video any more.':'YouTube does not play this video here.'} <a href="https://www.youtube.com/watch?v=${v}" target="_blank" rel="noopener">Try it on YouTube</a>`}
function open(id,n){
  const L=of(id);if(!L.length)return;QD.play.stop();QD.closeCard();if(QD.film.on)QD.film.close();if(P)shut(true);
  n??=(()=>{const i=L.findIndex(x=>at(x[0])>0);if(i>=0)return i;const k=L.findIndex(x=>at(x[0])!==-1);return k<0?0:k})(); // a talk that was begun, else the first one that is new
  const m=QD.tales.any(id),e=document.createElement('div');P={id,n,from:document.activeElement};e.id='tube';e.tabIndex=-1;e.setAttribute('role','dialog');e.setAttribute('aria-modal','true');e.setAttribute('aria-label',`Talks about ${m.n}`);
  e.innerHTML=`<header><button class="fb" data-t="close" aria-label="Close the talks">${icon('close')}</button><b>${esc(m.n)}</b><span class="soft">${many(L.length,'talk')}</span></header><div class="tv"></div><div class="tl"><section class="tnow"></section><h3>${L.length>1?`All talks about ${esc(m.n)}`:'This talk'}</h3><div class="tall">${L.map(line).join('')}</div>
   <p class="small soft tnote">These videos come from the <a href="${HOME}" target="_blank" rel="noopener">official channel of Bayyinah</a>, the institute of ${NAME}, and play in YouTube’s own player. YouTube may show advertising and learns which video you watch. What he says is his own explanation. It was not checked for this app.</p></div>`;
  document.body.append(e);$('#app').inert=true;e.focus({preventScroll:true});e.onclick=click;clearInterval(open.t);open.t=setInterval(()=>{if(P?.playing)save()},10000);run(n)}
function click(e){
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;QD.fx.tap();if(d.t==='close')return close();if(d.n!==undefined){run(+d.n);return}
  if(d.film){const id=d.film;close();QD.film.open(id,0);return}if(d.t==='read'){const m=QD.tales.any(P.id);close();QD.app.push();QD.tales.open(m.i,0)}}
function shut(again){save();clearInterval(open.t);const p=P;P=null;$('#tube')?.remove();if(!again)$('#app').inert=false;return p}
function close(){if(!P)return;const p=shut();p.from?.isConnected&&p.from.focus?.({preventScroll:true});const w=$('#walls .tk');if(w&&QD.app.screen==='stories')$$('[data-talks]',w).forEach(b=>$('.st',b).innerHTML=seen(T[b.dataset.talks]))}
document.addEventListener('click',e=>{const b=e.target.closest('[data-talks]');if(b){QD.fx.tap();open(b.dataset.talks)}});
addEventListener('keydown',e=>{if(!P)return;if(e.key==='Escape'){e.preventDefault();close()}if(e.key!=='Tab'&&!e.target.closest?.('#tube button,#tube a'))e.stopImmediatePropagation()},true);
addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
QD.talks={wall,door,open,close,of,all:T,get now(){return P&&{id:P.id,n:P.n,v:of(P.id)[P.n][0],playing:!!P.playing,api:!!P.player,t:time()}}};
}
