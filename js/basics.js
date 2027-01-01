// Small helpers shared by all parts. Everything hangs on one object, QD.
{
const QD=window.QD??={};
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const ICONS={
  spin:'<path d="M20 12a8 8 0 1 1-2.6-5.900M20 3v5h-5"/>',
  ear:'<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500ZM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>',
  quiet:'<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500ZM16 9.500l5 5M21 9.500l-5 5"/>',
  pause:'<path d="M8.500 6v12M15.500 6v12"/>',
  play:'<path d="M8 5.400v13.200a.8.8 0 0 0 1.200.700l10.600-6.600a.8.8 0 0 0 0-1.400L9.200 4.700A.8.8 0 0 0 8 5.400Z" fill="currentColor"/>',
  talk:'<path d="M6.500 4.500h11A2.500 2.500 0 0 1 20 7v6.500a2.500 2.500 0 0 1-2.500 2.500H11.500L7 20v-4h-.5A2.500 2.500 0 0 1 4 13.500V7a2.500 2.500 0 0 1 2.500-2.500ZM8.500 9.500v1.500M12 8v4.500M15.500 9.500v1.500"/>',
  mute:'<path d="M8.500 4.500h9A2.500 2.500 0 0 1 20 7v6.500c0 .7-.3 1.300-.7 1.800M16 16h-4.500L7 20v-4h-.5A2.500 2.500 0 0 1 4 13.500V7c0-.6.200-1.200.6-1.600M4 3.500l16 17"/>',
  back:'<path d="M15 5l-7 7 7 7"/>', next:'<path d="M9 5l7 7-7 7"/>',
  ok:'<path d="M5 12.500l5 5L19.500 7"/>', close:'<path d="M6 6l12 12M18 6L6 18"/>',
  loop:'<path d="M4 11V9a3 3 0 0 1 3-3h11M15 3l3 3-3 3M20 13v2a3 3 0 0 1-3 3H6M9 21l-3-3 3-3"/>',
  mic:'<path d="M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3ZM5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21"/>',
  stop:'<rect x="7" y="7" width="10" height="10" rx="2"/>',
  gear:'<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.600"/><circle cx="8" cy="17" r="2.600"/>',
  dome:'<path d="M3 19h18M5 19v-4a7 7 0 0 1 14 0v4M12 8V4M12 8c-2.500 2.500-3.500 6-3.500 11M12 8c2.500 2.500 3.500 6 3.500 11"/>',
  list:'<path d="M9 6h11M9 12h11M9 18h11M4.500 6h.01M4.500 12h.01M4.500 18h.01"/>',
  learn:'<path d="M12 7c-2-1.600-4.700-2-8-2v13c3.300 0 6 .400 8 2 2-1.600 4.700-2 8-2V5c-3.300 0-6 .400-8 2ZM12 7v13"/>',
  me:'<path d="M5 20v-6M12 20V5M19 20v-9"/>',
  eye:'<path d="M3 12s3.500-6 9-6 9 6 9 6-3.500 6-9 6-9-6-9-6Z"/><circle cx="12" cy="12" r="2.600"/>',
  hide:'<path d="M4 5l16 14M9.500 6.300A9 9 0 0 1 12 6c5.500 0 9 6 9 6a16 16 0 0 1-3 3.600M6.300 8.200A15.500 15.500 0 0 0 3 12s3.500 6 9 6c1.300 0 2.500-.300 3.500-.800"/>',
  slow:'<circle cx="12" cy="13" r="7.500"/><path d="M12 9v4l2.500 2M9.500 2.500h5"/>',
  turn:'<path d="M4 12h9M10 8l4 4-4 4M18 6v12"/>',
  find:'<circle cx="10.500" cy="10.500" r="6"/><path d="M15 15l5 5"/>',
  arch:'<path d="M5 20.500V11.500C5 7.800 8.700 6 12 3c3.300 3 7 4.800 7 8.500v9ZM5 16.500h14"/><circle cx="12" cy="12" r="1.900"/>',
  star:'<path d="M12 3.500l2.500 5.300 5.800.700-4.300 4 1.200 5.800L12 16.400l-5.200 2.900L8 13.500l-4.300-4 5.800-.700Z"/>',
  build:'<rect x="3.500" y="5" width="7" height="6" rx="1.500"/><rect x="13.500" y="5" width="7" height="6" rx="1.500"/><rect x="8.500" y="14" width="7" height="6" rx="1.500"/>',
  today:'<path d="M3 19h18M6.500 19a5.500 5.500 0 0 1 11 0M12 4.500V8M4.600 10.800l2 1.900M19.400 10.800l-2 1.900"/>',
  heart:'<path d="M12 20C6.500 16 4 13 4 9.600A4.200 4.200 0 0 1 12 7.500a4.200 4.200 0 0 1 8 2.100C20 13 17.500 16 12 20Z"/>',
  send:'<path d="M12 19.500V5M5.500 11.500L12 5l6.500 6.500"/>',
  copy:'<rect x="9" y="9" width="11" height="11" rx="2.600"/><path d="M15.500 9V6.600A2.600 2.600 0 0 0 12.900 4H6.600A2.600 2.600 0 0 0 4 6.600v6.300a2.600 2.600 0 0 0 2.600 2.600H9"/>',
  picture:'<rect x="3.500" y="5" width="17" height="14" rx="2.600"/><path d="M3.800 16.500L9 11.300l4 4 2.300-2.300 5 4.700M15.600 9.100h.01"/>',
  shield:'<path d="M12 3.500l7 2.600v5.300c0 4.400-2.900 7.600-7 9.100-4.100-1.500-7-4.700-7-9.100V6.100ZM8.800 11.900l2.300 2.300 4.200-4.400"/>',
  plus:'<path d="M12 5.500v13M5.500 12h13"/>',
  same:'<path d="M5 9h14M5 15h14"/>', undo:'<path d="M8 5L4 9l4 4M4 9h10a5.500 5.500 0 0 1 0 11h-3"/>', link:'<path d="M10 6H6v12h12v-4M13 5h6v6M19 5l-9 9"/>'
};
const icon=(n,s)=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"${s?` style="width:${s}px;height:${s}px"`:''}>${ICONS[n]}</svg>`;
const SHAPE='M20 1C34 13 38 22 38 30S34 47 20 59C6 47 2 38 2 30S6 13 20 1Z';
// a dome tile as a small picture: state 0 = empty, 1 = cobalt, 2 = gold; text or a tick inside
const leaf=(state,text='',part=0)=>`<svg class="leaf" viewBox="0 0 40 60" aria-hidden="true"><path d="${SHAPE}" fill="${['var(--line)','#0c3da6','#ffb81f'][state]}" stroke="${state===2?'#d58f00':state===1?'#dff1ee':'none'}" stroke-width="2"/>${part?`<clipPath id="lf${++leafId}"><rect x="0" y="${60-58*part}" width="40" height="60"/></clipPath><path d="${SHAPE}" fill="#ffb81f" clip-path="url(#lf${leafId})"/>`:''}${text===true?'<path d="M12 31l6 6 11-13" fill="none" stroke="#fff" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/>':text?`<text x="20" y="36" text-anchor="middle" font-family="'Reem Kufi',sans-serif" font-weight="600" font-size="16" fill="${state===2||part>.45?'#4a2800':state?'#fff':'var(--soft)'}">${esc(text)}</text>`:''}</svg>`; let leafId=0;
// the easy spelling: [aa] hold it, {q} new sound, (n) melts into the next letter, | a possible syllable border
const say=t=>esc(t).replace(/\|/g,'').replace(/\[(.+?)\]/g,'<span class="L">$1</span>').replace(/\{(.+?)\}/g,'<span class="D">$1</span>').replace(/\((.+?)\)/g,'<span class="M">$1</span>');
const plain=t=>t.replace(/[[\]{}()|]/g,'');
const mod=(a,n)=>((a%n)+n)%n, clamp=(x,a,b)=>Math.min(b,Math.max(a,x)), wait=ms=>new Promise(r=>setTimeout(r,ms));
const day=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; // the local date
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const many=(n,one,more)=>`${n} ${n===1?one:more??one+'s'}`;
const calm=()=>QD.store?.set.calm||matchMedia('(prefers-reduced-motion: reduce)').matches;
const wide=()=>matchMedia('(min-width:900px),(min-width:640px) and (max-height:520px)').matches;
let noteT;const note=(t,ms=3200)=>{const n=$('#note');n.textContent=t;n.classList.add('on');clearTimeout(noteT);noteT=setTimeout(()=>n.classList.remove('on'),ms)};
// one card at a time, over everything
let shut=null,from=null;
const card=(html,{label='Details',onclose=null}={})=>{closeCard(true);from=document.activeElement;const c=$('#card');c.innerHTML=`<button class="close" aria-label="Close">${icon('close')}</button><div class="in"><div class="grip"></div>${html}</div>`;c.setAttribute('aria-label',label);c.hidden=false;$('#veil').hidden=false;shut=onclose;c.querySelector('.close').onclick=()=>closeCard();c.tabIndex=-1;c.focus({preventScroll:true});return c};
const closeCard=(quiet)=>{const c=$('#card');if(c.hidden)return false;c.hidden=true;$('#veil').hidden=true;c.innerHTML='';const f=shut;shut=null;f?.();if(!quiet)from?.isConnected&&from.focus({preventScroll:true});return true};
// the address keeps the page or chapter that is open
const hash=h=>{try{history.replaceState(null,'',h?'#'+h:location.pathname+location.search)}catch{}};
// text of a chapter
const texts=new Map();
const text=async c=>{const f=QD.TEXT.filter(x=>x<=c).at(-1);if(!texts.has(f)){const p=fetch(`text/from-${String(f).padStart(3,'0')}.json`).then(r=>{if(!r.ok)throw Error('text '+r.status);return r.json()});p.catch(()=>texts.delete(f));texts.set(f,p);if(texts.size>5)texts.delete(texts.keys().next().value)}return(await texts.get(f))[c]}; // neighbors share a file
// the small picture in the window of a story: group p, q or h, and its place in the group. Each group is one sheet, 5 beside each other, each with 4 pixels of its own edge around it
const SHEET={p:25,q:21,h:19},cover=(g,n)=>{const R=Math.ceil(SHEET[g]/5),x=(n%5*338+4)/(5*338-330)*100,y=(Math.floor(n/5)*448+4)/(R*448-440)*100;return`<i class="cv" style="background-image:url(pics/covers-${g}.webp);background-size:${(5*338/3.3).toFixed(3)}% ${(R*448/4.4).toFixed(3)}%;background-position:${x.toFixed(3)}% ${y.toFixed(3)}%"></i>`};
const row=c=>{const [ar,name,en,n,where]=QD.CH[c-1];return{c,ar,name,en,n,where:where==='M'?'Makkah':'Madinah'}};
Object.assign(QD,{$,$$,esc,icon,leaf,say,plain,mod,clamp,wait,day,shuffle,many,calm,wide,note,card,closeCard,hash,text,cover,row});
}
