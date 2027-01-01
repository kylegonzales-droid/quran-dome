// Your own voice: record a verse, see and hear it next to the reciter, and let the browser check which words it understood.
{
const QD=window.QD,{$,$$,esc,icon,say,card,note}=QD, FLAG='quran-dome-voice';
let stream=null,rec=null,mine=null,sr=null,cur=null,raf=0,limit=0;
const strip=t=>t.replace(/[\u064b-\u065f\u0670\u06d6-\u06ed\u0640]/g,'');
const bones=t=>{const a=strip(t).replace(/ة/g,'ه'),b=a.replace(/[اأإآٱءؤئويى]/g,'');return b.length>1?b:a.replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي')};
const lev=(a,b)=>{const d=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){let p=d[0];d[0]=i;for(let j=1;j<=b.length;j++){const t=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,p+(a[i-1]===b[j-1]?0:1));p=t}}return d[b.length]};
const like=(a,b)=>1-lev(a,b)/Math.max(a.length,b.length,1);
function match(want,heard){ // which of the wanted words were understood, in order
  const A=want.map(bones),B=heard.map(bones),n=A.length,m=B.length,S=Array.from({length:n+1},()=>new Float64Array(m+1)),H=Array.from({length:n+1},()=>new Int8Array(m+1));
  for(let i=1;i<=n;i++)for(let j=1;j<=m;j++){const s=like(A[i-1],B[j-1]),x=S[i-1][j-1]+(s>=.55?s:0);S[i][j]=Math.max(x,S[i-1][j],S[i][j-1]);H[i][j]=S[i][j]===x?1:S[i][j]===S[i-1][j]?2:3}
  const ok=Array(n).fill(false);let i=n,j=m;while(i&&j){if(H[i][j]===1){ok[i-1]=like(A[i-1],B[j-1])>=.55;i--;j--}else if(H[i][j]===2)i--;else j--}return ok}
const paint=(cv,d,color)=>{const k=Math.min(devicePixelRatio||1,2),w=cv.clientWidth*k,h=cv.clientHeight*k,g=cv.getContext('2d');cv.width=w;cv.height=h;const n=Math.floor(w/(4*k)),m=new Float32Array(n);let top=.02;for(let i=0;i<n;i++){let s=0;const a=Math.floor(i/n*d.length),b=Math.floor((i+1)/n*d.length);for(let q=a;q<b;q+=2)s+=d[q]*d[q];m[i]=Math.sqrt(s/Math.max(1,(b-a)/2));top=Math.max(top,m[i])}g.fillStyle=color;for(let i=0;i<n;i++){const y=Math.max(2*k,m[i]/top*h*.86);g.beginPath();g.roundRect?.(i*4*k+k*.5,(h-y)/2,2.6*k,y,1.3*k);g.fill()}};
const color=v=>getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const off=()=>{cancelAnimationFrame(raf);clearTimeout(limit);stream?.getTracks().forEach(t=>t.stop());stream=null;QD.setRecording(false)};
function close(){try{rec?.state==='recording'&&rec.stop()}catch{}rec=null;try{sr?.abort()}catch{}sr=null;off();QD.play.stop();cur=null;mine=null}
function blocked(e){
  try{localStorage.removeItem(FLAG)}catch{}
  const el=$('#voicehelp');if(!el)return;const none=e?.name==='NotFoundError';
  el.innerHTML=none?'<p>No microphone was found on this device.</p>':'<p><b>The microphone is not open here.</b></p><p style="margin-top:6px">If you were just asked and said yes, press the button once more. '+(QD.web?'Or allow the microphone for this page in the settings of your browser.':'Inside the Claude app a page cannot use the microphone: open claude.ai in Safari or Chrome, go to Artifacts and choose Quran dome. Your progress is there too.')+'</p>';el.hidden=false}
async function open(c,verse){
  if(!verse)return;QD.play.stop();mine=null;cur={c,verse};const has=QD.play.has(c)&&verse.t,SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  card(`<h3 style="font-size:24px;padding-right:50px">Your voice</h3><p class="soft small">${esc(QD.row(c).name)}, verse ${verse.v||'0'}</p>
   <p class="ar" lang="ar" style="font-size:27px;line-height:2;margin-top:6px" id="vtext">${verse.w.map((w,i)=>`<span class="w" data-i="${i}">${esc(w[0])}</span>`).join(' ')}</p><p style="font-size:20px;line-height:1.5" id="vsay">${verse.w.map((w,i)=>`<span class="w" data-i="${i}">${say(w[1])}</span>`).join(' ')}</p>
   ${has?`<div class="row" style="margin-top:14px"><button class="btn two sq" data-v="him" aria-label="Play the reciter">${icon('ear')}</button><div class="grow"><p class="small soft">Reciter</p><canvas class="wave" id="whim"></canvas></div></div>`:''}
   <div class="row" style="margin-top:12px"><button class="btn two sq" data-v="me" aria-label="Play your recording" disabled>${icon('ear')}</button><div class="grow"><p class="small soft" id="mlab">You</p><canvas class="wave" id="wme"></canvas></div></div>
   <div id="voicehelp" hidden style="background:var(--mist);border-radius:18px;padding:14px 16px;margin-top:14px;font-size:16px"></div>
   <div class="row" style="margin-top:16px"><button class="btn grow" data-v="rec">${icon('mic')}<span>Record</span></button>${has?`<button class="btn two" data-v="both" disabled>Play both</button>`:''}</div>
   ${SR?`<button class="btn two" data-v="check" style="width:100%;margin-top:10px">Check my words</button><p class="small soft" style="margin-top:8px" id="vnote">The check shows which words the browser understood. It is not a teacher: a word it misses can still be right.</p>`:''}`,{label:'Record yourself',onclose:close});
  $('#card').onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;({him,me,both,rec:record,check})[b.dataset.v]?.()};
  if(has)QD.play.samples(c,verse.t[0],verse.t[1]).then(x=>{const w=$('#whim');if(w&&x&&cur?.verse===verse)paint(w,x.d,color('--turq'))}).catch(()=>{})}
const light=(i)=>{$$('#card .w.on').forEach(w=>w.classList.remove('on'));if(i>=0)$$(`#card .w[data-i="${i}"]`).forEach(w=>w.classList.add('on'))};
const him=end=>{if(QD.play.playing&&!end)return QD.play.stop();return QD.play.verse(cur.c,cur.verse,{word:light,end:typeof end==='function'?end:undefined})};
const me=()=>{if(QD.play.playing)return QD.play.stop();if(mine)QD.play.blob(mine)};
const both=()=>him(ok=>{if(ok&&mine)setTimeout(()=>mine&&QD.play.blob(mine),350)});
const button=on=>{const b=$('[data-v=rec]');if(b){b.innerHTML=on?`${icon('stop')}<span>Stop</span>`:`${icon('mic')}<span>${mine?'Record again':'Record'}</span>`;b.style.background=on?'var(--coral)':'';b.setAttribute('aria-pressed',on)}};
async function record(){
  if(rec?.state==='recording')return rec.stop();if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)return blocked();
  QD.play.stop();QD.ctx();const my=cur;try{localStorage.setItem(FLAG,JSON.stringify({c:my.c,v:my.verse.v,at:Date.now()}))}catch{}
  try{stream=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){console.warn('microphone',e?.name);return blocked(e)}
  try{localStorage.removeItem(FLAG)}catch{}
  if(cur!==my){off();return}
  $('#voicehelp').hidden=true;QD.setRecording(true);const type=['audio/webm;codecs=opus','audio/mp4','audio/webm'].find(t=>MediaRecorder.isTypeSupported?.(t)),L=[];
  try{rec=new MediaRecorder(stream,type?{mimeType:type}:undefined)}catch(e){off();return blocked(e)}
  const A=QD.ctx(),src=A.createMediaStreamSource(stream),an=A.createAnalyser(),b=new Float32Array(1024);an.fftSize=1024;src.connect(an);const cv=$('#wme'),M=[],t0=Date.now();
  const live=()=>{if(!rec||rec.state!=='recording'||!cv.isConnected)return;an.getFloatTimeDomainData(b);let s=0;for(const x of b)s+=x*x;M.push(Math.sqrt(s/b.length));const k=Math.min(devicePixelRatio||1,2),w=cv.width=cv.clientWidth*k,h=cv.height=cv.clientHeight*k,g=cv.getContext('2d'),n=Math.floor(w/(4*k)),V=M.slice(-n),top=Math.max(.06,...V);g.fillStyle=color('--coral');V.forEach((m,i)=>{const y=Math.max(2*k,m/top*h*.86);g.fillRect(i*4*k,(h-y)/2,2.6*k,y)});$('#mlab').textContent=`Recording, ${QD.many(Math.floor((Date.now()-t0)/1000),'second')}`;raf=requestAnimationFrame(live)};
  rec.ondataavailable=e=>{if(e.data.size)L.push(e.data)};
  rec.onstop=async()=>{off();src.disconnect();button(false);if(cur!==my||!L.length)return;mine=new Blob(L,{type:rec?.mimeType||type||'audio/mp4'});button(false);$$('[data-v=me],[data-v=both]').forEach(x=>x.disabled=false);$('#mlab').textContent='You';
    try{const buf=await A.decodeAudioData(await mine.arrayBuffer());let d=buf.getChannelData(0),i=0,j=d.length-1;while(i<j&&Math.abs(d[i])<.012)i++;while(j>i&&Math.abs(d[j])<.012)j--;if(j-i>2000)d=d.slice(i,j);if($('#wme'))paint($('#wme'),d,color('--cob'))}catch(e){console.warn('picture of the recording',e)}};
  rec.start();button(true);live();limit=setTimeout(()=>rec?.state==='recording'&&rec.stop(),90000)}
function check(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition,b=$('[data-v=check]');if(sr){sr.stop();return}
  if(rec?.state==='recording')rec.stop();QD.play.stop();QD.setRecording(true);const my=cur;let text='',shown=false;
  try{localStorage.setItem(FLAG,JSON.stringify({c:my.c,v:my.verse.v,at:Date.now()}))}catch{}
  sr=new SR();sr.lang='ar-SA';sr.interimResults=true;sr.continuous=true;sr.maxAlternatives=1;
  const show=last=>{const ok=match(my.verse.w.map(w=>w[0]),text.split(/\s+/).filter(Boolean)),n=ok.filter(Boolean).length;$$('#card .w').forEach(w=>w.classList.toggle('ok',ok[+w.dataset.i]));const v=$('#vnote');if(v)v.textContent=last?(text?`${n} of ${ok.length} words were understood. A word it misses can still be right.`:'Nothing was understood. Try again, a little louder.'):`Listening: ${n} of ${ok.length} words.`;if(last&&text&&n===ok.length)QD.fx.right();return n===ok.length};
  sr.onstart=()=>{try{localStorage.removeItem(FLAG)}catch{}b.innerHTML=icon('stop')+'Stop the check';$('#vnote').textContent='Recite the verse now.'};
  sr.onresult=e=>{text=[...e.results].map(r=>r[0].transcript).join(' ');if(show(false)&&!shown){shown=true;setTimeout(()=>sr?.stop(),500)}};
  sr.onerror=e=>{console.warn('speech check',e.error);if(e.error==='not-allowed'||e.error==='service-not-allowed')blocked(e);else if(e.error!=='no-speech'&&e.error!=='aborted')note('The word check does not work in this browser.')};
  sr.onend=()=>{sr=null;QD.setRecording(false);if(b.isConnected){b.textContent='Check my words';if(cur===my&&$('#voicehelp').hidden)show(true)}};
  try{sr.start()}catch(e){sr=null;QD.setRecording(false);blocked(e)}}
// the browser reloads the page after the microphone was allowed: come back to the same verse
const back=()=>{try{const x=JSON.parse(localStorage.getItem(FLAG)??'null');localStorage.removeItem(FLAG);return x&&Date.now()-x.at<120000?x:null}catch{return null}};
QD.speak={open,back,match,close};
}
