// 소리 전부를 여기서 합성한다. ctx 가 AudioContext 든 OfflineAudioContext 든 같은 회로다.
const freq=n=>55*2**(n/12);
function build(ctx){
 const G=(v=1)=>{const g=ctx.createGain();g.gain.value=v;return g},F=(type,f,q=.7)=>{const b=ctx.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;return b};
 const nb=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),nd=nb.getChannelData(0);let seed=7;for(let i=0;i<nd.length;i++){seed=seed*16807%2147483647;nd[i]=seed/1073741823.5-1}
 const noise=(t,d,off=0)=>{const s=ctx.createBufferSource();s.buffer=nb;s.start(t,off%1.5,d);return s};
 // 트랙 → 필터 두 단 → 테이프 포화 → 와우 → 메아리 → 압축 → 음량
 const sum=G(),lp1=F('lowpass',18e3),lp2=F('lowpass',18e3),sat=ctx.createWaveShaper(),wow=ctx.createDelay(1),fade=G(),dl=ctx.createDelay(1.5),dr=ctx.createDelay(1.5),fb=G(.42),ef=F('lowpass',2600),send=G(0),comp=ctx.createDynamicsCompressor(),out=G(.46),hiss=G(0);
 sat.oversample='2x';wow.delayTime.value=.012;comp.threshold.value=-9;comp.ratio.value=5;comp.attack.value=.004;comp.release.value=.12;
 sum.connect(lp1).connect(lp2).connect(sat).connect(wow).connect(fade).connect(comp).connect(out);
 const pl=ctx.createStereoPanner(),pr=ctx.createStereoPanner();pl.pan.value=-.75;pr.pan.value=.75;
 fade.connect(send).connect(dl);dl.connect(pl).connect(comp);dl.connect(dr);dr.connect(pr).connect(comp);dr.connect(ef).connect(fb).connect(dl);
 const l1=ctx.createOscillator(),l2=ctx.createOscillator(),d1=G(0),d2=G(0);l1.frequency.value=.7;l2.frequency.value=6.3;l1.connect(d1).connect(wow.delayTime);l2.connect(d2).connect(wow.delayTime);l1.start();l2.start();
 const hs=ctx.createBufferSource();hs.buffer=nb;hs.loop=true;const hf=F('highpass',1800);hs.connect(hf).connect(hiss).connect(comp);hs.start();
 const trk=[0,-.1,.28,0].map(p=>{const g=G(),s=ctx.createStereoPanner();s.pan.value=p;g.connect(s).connect(sum);return g});
 let tape=0;const now=()=>ctx.currentTime,to=(p,v)=>p.setTargetAtTime(v,now(),.02);
 const set={
  bpm:v=>{const d=Math.min(1.4,45/v);to(dl.delayTime,d);to(dr.delayTime,d)},swing(){},
  cut:v=>{const f=90*2**(v/100*7.6);to(lp1.frequency,f);to(lp2.frequency,f)},
  res:v=>to(lp1.Q,.7+v/100*15),
  tape:v=>{tape=v/100;const k=1+tape*7,c=new Float32Array(1025);for(let i=0;i<1025;i++){const x=i/512-1;c[i]=Math.tanh(k*x)/Math.tanh(k)*(1-tape*.38)}sat.curve=c;to(d1.gain,tape*.0011);to(d2.gain,tape*.00007)},
  echo:v=>to(send.gain,v/100*.75),vol:v=>to(out.gain,(v/100)**2*.72)};
 const env=(p,t,a,d,v)=>{p.setValueAtTime(.0001,t);p.linearRampToValueAtTime(v,t+a);p.exponentialRampToValueAtTime(.0001,t+a+d)};
 const osc=(type,t,d)=>{const o=ctx.createOscillator();o.type=type;o.start(t);o.stop(t+d);return o};
 const voice=[
  (t,v,g)=>{const o=osc('sine',t,.6),a=G(0),c=noise(t,.02),ca=G(.35*v);o.frequency.setValueAtTime(168,t);o.frequency.exponentialRampToValueAtTime(47,t+.09);env(a.gain,t,.002,.34+.14*v,1.05*v);o.connect(a).connect(g);c.connect(F('lowpass',3200)).connect(ca).connect(g)},
  (t,v,g)=>{const n=noise(t,.3,t*3),h=F('highpass',1100),na=G(0);env(na.gain,t,.001,.17+.07*v,.62*v);n.connect(h).connect(na).connect(g);for(const f of[186,332]){const o=osc('triangle',t,.2),a=G(0);o.frequency.setValueAtTime(f*1.25,t);o.frequency.exponentialRampToValueAtTime(f,t+.03);env(a.gain,t,.001,.11,.42*v);o.connect(a).connect(g)}},
  (t,v,g)=>{const d=v>.9?.24:.045,b=F('bandpass',9800,.8),h=F('highpass',7200),a=G(0);env(a.gain,t,.001,d,.34*v);for(const r of[2,3,4.16,5.43,6.79,8.21]){const o=osc('square',t,d+.05);o.frequency.value=41*r*4.3;o.connect(b)}noise(t,d+.02,t*7).connect(b);b.connect(h).connect(a).connect(g)},
  (t,v,g,n,len)=>{const f=freq(n),l=F('lowpass',300,6),a=G(0),s=osc('sawtooth',t,len+.1),q=osc('square',t,len+.1),qg=G(.5),u=osc('sine',t,len+.1),ug=G(.7);s.frequency.value=f*1.003;q.frequency.value=f*.997;u.frequency.value=f;l.frequency.setValueAtTime(Math.min(5200,f*5+1700*v),t);l.frequency.exponentialRampToValueAtTime(f*2.2,t+len*.8);a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(.42*v,t+.004);a.gain.setTargetAtTime(.0001,t+len*.7,.03);s.connect(l);q.connect(qg).connect(l);u.connect(ug).connect(l);l.connect(a).connect(g)}];
 return{out,trk,set,
  hit(k,t,strong,n=0,len=.18){voice[k](t,strong?1:.66,trk[k],n,len)},
  run(on){const t=now();hiss.gain.setTargetAtTime(on?.0016+tape*.011:0,t,.05);fade.gain.cancelScheduledValues(t);wow.delayTime.cancelScheduledValues(t);
   if(on){wow.delayTime.setValueAtTime(.012,t);fade.gain.setValueAtTime(1,t)}
   else{const c=Float32Array.from({length:32},(_,i)=>.012+.26*(i/31)**2);wow.delayTime.setValueCurveAtTime(c,t,.52);fade.gain.setValueAtTime(1,t);fade.gain.linearRampToValueAtTime(0,t+.5);wow.delayTime.setValueAtTime(.012,t+.56);fade.gain.setValueAtTime(1,t+.6)}}};
}
function wav([L,R],sr){const n=L.length,b=new DataView(new ArrayBuffer(44+n*4)),s=(o,t)=>[...t].forEach((c,i)=>b.setUint8(o+i,c.charCodeAt(0)));
 s(0,'RIFF');b.setUint32(4,36+n*4,true);s(8,'WAVEfmt ');b.setUint32(16,16,true);b.setUint16(20,1,true);b.setUint16(22,2,true);b.setUint32(24,sr,true);b.setUint32(28,sr*4,true);b.setUint16(32,4,true);b.setUint16(34,16,true);s(36,'data');b.setUint32(40,n*4,true);
 for(let i=0;i<n;i++){b.setInt16(44+i*4,Math.max(-1,Math.min(1,L[i]))*32767,true);b.setInt16(46+i*4,Math.max(-1,Math.min(1,R[i]))*32767,true)}return new Blob([b],{type:'audio/wav'})}
// ---- 화면
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,tall=matchMedia('(max-width:1249px)');
const NOTE=['라','라#','시','도','도#','레','레#','미','파','파#','솔','솔#'],name=n=>NOTE[n%12],oct=n=>1+(n/12|0);
const T=[['킥','kick','A'],['스네어','snare','S'],['하이햇','hat','D'],['베이스','bass','F']];
const K=[['bpm','빠르기',60,180,'BPM',112],['swing','스윙',0,100,'%',0],['cut','필터',0,100,'%',100],['res','공명',0,100,'%',10],['tape','테이프',0,100,'%',30],['echo','메아리',0,100,'%',0],['vol','음량',0,100,'%',80]];
const row=s=>[...s.replace(/ /g,'')].map(Number);
const P=[
 {n:'새벽 택시',c:'#e2472b',i:'#fff',s:['2000 0010 2001 0000','0000 2000 0100 2001','1011 1021 1011 1120','2001 0010 1001 1010'],b:[0,0,0,0,0,0,12,0,3,0,0,3,5,0,7,0],k:[112,14,88,16,34,18,80]},
 {n:'비 오는 골목',c:'#2f7fc4',i:'#fff',s:['2000 0001 0020 0000','0000 2000 0001 2000','1010 1010 1011 1010','2000 0010 0100 1000'],b:[5,0,0,0,0,0,5,0,0,12,0,0,8,0,0,0],k:[76,52,58,22,68,38,82]},
 {n:'고무공',c:'#f2b61f',i:'#1b1b14',s:['2000 2000 2000 2001','0000 2000 0000 2010','0020 0020 0020 0121','0010 0011 0010 0110'],b:[0,0,0,0,0,0,0,12,0,0,3,0,0,10,7,0],k:[126,0,82,34,28,24,78]},
 {n:'옥상 빨래',c:'#3c9a63',i:'#fff',s:['2001 0010 0120 0010','0000 2001 0100 2000','1111 1211 1111 1121','2010 0100 2001 0101'],b:[7,0,7,0,0,10,0,0,12,0,0,10,0,7,0,5],k:[98,30,92,10,22,12,80]},
 {n:'마지막 버스',c:'#dfe4e2',i:'#17191a',s:['2000 0000 0010 0100','0000 0000 2000 0000','1010 1111 1010 1021','2000 0000 1000 1100'],b:[0,0,0,0,0,0,0,0,8,0,0,0,7,3,0,0],k:[142,0,70,42,56,46,80]}];
const orig=p=>({s:p.s.map(row),b:[...p.b],k:[...p.k]});
const BLANK={n:'받은 테이프',c:'#8a6fb8',i:'#fff'};
let tapes=P.map(p=>({n:p.n,c:p.c,i:p.i,...orig(p)})),cur=0,strong=false,sel=0;
const KEY='tape4';
const good=o=>o&&o.s?.length===4&&o.s.every(r=>Array.isArray(r)&&r.length===16&&r.every(x=>x===0||x===1||x===2))&&o.b?.length===16&&o.b.every(x=>Number.isInteger(x)&&x>=0&&x<=24)&&o.k?.length===7&&o.k.every((v,i)=>Number.isInteger(v)&&v>=K[i][2]&&v<=K[i][3]);
try{const o=JSON.parse(localStorage.getItem(KEY));if(o?.t){o.t.slice(0,6).forEach((t,i)=>{if(good(t))tapes[i]={...(P[i]||BLANK),...t,n:(P[i]||BLANK).n}});cur=clamp(o.c|0,0,tapes.length-1)}}catch{}
let saveT;const keep=()=>{clearTimeout(saveT);saveT=setTimeout(()=>{try{localStorage.setItem(KEY,JSON.stringify({c:cur,t:tapes.map(({s,b,k})=>({s,b,k}))}))}catch{}},120);if(location.hash.startsWith('#p='))history.replaceState(null,'',location.pathname+location.search)};
// 주소로 나누기: 트랙은 3진수, 음과 손잡이는 36진수
const enc=t=>'p='+[...t.s.map(r=>parseInt(r.join(''),3).toString(36)),t.b.map(n=>n.toString(36)).join(''),t.k.map(v=>v.toString(36).padStart(2,'0')).join('')].join('.');
const dec=h=>{const m=/^#p=([0-9a-z]{1,6})\.([0-9a-z]{1,6})\.([0-9a-z]{1,6})\.([0-9a-z]{1,6})\.([0-9a-o]{16})\.([0-9a-z]{14})$/.exec(h);if(!m)return null;const t={s:m.slice(1,5).map(x=>[...parseInt(x,36).toString(3).padStart(16,'0')].map(Number)),b:[...m[5]].map(x=>parseInt(x,36)),k:m[6].match(/../g).map(x=>parseInt(x,36))};return good(t)?t:null};
let first='카세트를 바꾸거나 재생을 누르세요';
// 내가 복사하려고 띄운 주소(state.own)는 저장된 카세트와 같으면 다시 담지 않는다
function fromHash(){if(!location.hash.startsWith('#p=')||history.state?.own&&'#'+enc(tapes[cur])===location.hash)return;const t=dec(location.hash);if(t){const old=tapes[5]&&enc(tapes[5])!==enc(t);tapes[5]={...BLANK,...t};cur=5;first=old?'앞서 받은 테이프를 새 리듬으로 바꿨습니다':'받은 리듬을 테이프에 담았습니다'}else first='주소가 잘려 리듬을 읽지 못했습니다'}
fromHash();const S=()=>tapes[cur];

// 카세트 한 개를 그린다. 데크에서는 아래 그림, 릴 둘, 위 그림을 따로 겹쳐 릴은 층째로 돌리고 .pack 은 반지름만 가끔 바꾼다. 한 그림이면 릴이 도는 동안 매 장 전부 다시 칠한다.
const HX=[128,302],HY=140;
const hub=(x,i)=>`<g class="hub" data-x="${x}"><circle cx="${x}" cy="${HY}" r="27" fill="url(#hb)"/><circle cx="${x}" cy="${HY}" r="18.5" fill="#191c1b"/>${[0,60,120,180,240,300].map(a=>`<rect x="${x-2.6}" y="${HY-19}" width="5.2" height="8.5" fill="#e9ecea" transform="rotate(${a+i*17} ${x} ${HY})"/>`).join('')}</g>`;
const VB='<svg viewBox="0 0 430 272" aria-hidden="true">',R=28;
const cas=(t,live)=>`${VB}<rect x="1" y="1" width="428" height="270" rx="13" fill="${t.c}" fill-opacity="${live?.5:.62}"/>
<g>${HX.map((x,i)=>`<circle class="pack" cx="${x}" cy="${HY}" r="${i?48:92}" fill="url(#pk)"/>`).join('')}<path d="M36 236L22 262H408L394 236" fill="none" stroke="#3a2219" stroke-width="3"/><path class="run" d="M40 150L24 246M390 150L406 246" stroke="#3a2219" stroke-width="2.4"/></g>
${live?'</svg>'+HX.map((x,i)=>`<svg class="reel" viewBox="${x-R} ${HY-R} ${2*R} ${2*R}" style="left:${(x-R)/4.3}%;top:${(HY-R)/2.72}%" aria-hidden="true">${hub(x,i)}</svg>`).join('')+VB:HX.map(hub).join('')}
<rect x="1" y="1" width="428" height="270" rx="13" fill="${t.c}" fill-opacity="${live?.16:.22}"/><rect x="1" y="1" width="428" height="270" rx="13" fill="url(#gl)"/>
<path d="M84 271L98 224H332L346 271Z" fill="${t.c}" fill-opacity=".55" stroke="#fff" stroke-opacity=".4"/><path d="M98 224H332" stroke="#fff" stroke-opacity=".75" stroke-width="2"/>
<rect x="24" y="17" width="382" height="66" rx="5" fill="#000" opacity=".22" transform="translate(2 3)"/><rect x="24" y="17" width="382" height="66" rx="5" fill="url(#lb)"/><path d="M24 70H406V78Q406 83 401 83H29Q24 83 24 78Z" fill="${t.c}"/><path d="M40 60H390" stroke="#9fb0b8" stroke-width="1"/>
<text x="46" y="56" font-family="'Nanum Pen Script',cursive" font-size="46" fill="#1a2430">${t.n}</text>
<g fill="url(#st)" stroke="#000" stroke-opacity=".35">${[[15,15],[415,15],[15,257],[415,257],[215,248]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6"/>`).join('')}</g><g stroke="#2b2f2d" stroke-width="1.6">${[[15,15],[415,15],[15,257],[415,257],[215,248]].map(([x,y],i)=>`<path d="M${x-3.4} ${y}h6.8M${x} ${y-3.4}v6.8" transform="rotate(${i*31} ${x} ${y})"/>`).join('')}</g>
<g fill="#10201c">${[[122,250],[308,250],[160,254],[270,254]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6.5"/>`).join('')}</g>
<rect x="2" y="2" width="426" height="268" rx="12" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.6"/></svg>`;
const POS=[[8,2,-3],[0,1,2.4],[14,0,-1.4],[2,1,3.2],[12,0,-2.2],[4,0,1.6]];
function shelf(){$('#shelf').style.setProperty('--n',tapes.length);$('#shelf').innerHTML=tapes.map((t,i)=>`<button type="button" class="tape" data-i="${i}" aria-pressed="${i===cur}" aria-label="${t.n} 카세트 넣기" style="--x:${POS[i][0]}px;--r:${POS[i][2]}deg">${i===cur?`<span class="gap">${t.n}<br>지금 들어 있음</span>`:cas(t)}</button>`).join('')}
let packs=[],hubs=[],pr=['',''];function deck(){$('#slot').innerHTML=cas(S(),true);packs=$$('#slot .pack');hubs=$$('#slot .reel');pr=['',''];reel(0)}

// 표시창
const lcd=$('#ldots').getContext('2d');let holdT=0;
const base=()=>{$('#lname').textContent=S().n;say('빠르기',S().k[0])};
const say=(k,v)=>{$('#lkey').textContent=k;$('#lval').textContent=v;$('#lval').classList.toggle('long',String(v).length>5)};const msg=t=>{$('#lmsg').textContent=t};
const show=(k,v)=>{say(k,v);clearTimeout(holdT);holdT=setTimeout(()=>{holdT=0;base()},1400)};
let RC=[];const recipes=()=>$$('#recipes button').forEach(b=>{const[t,s]=RC[b.dataset.r],l=S().s[t].join('')===s?'넣었습니다':T[t][0]+'에 넣기';if(b.textContent!==l)b.textContent=l});
function dots(){recipes();lcd.clearRect(0,0,352,56);S().s.forEach((r,y)=>r.forEach((v,x)=>{lcd.fillStyle=v?'#141c12':'rgba(20,28,18,.13)';const X=x*21+(x>>2)*5,h=v===1?7:11;lcd.fillRect(X,y*14+11-h,17,h)}));if(step>=0){lcd.fillStyle='rgba(20,28,18,.3)';lcd.fillRect(step*21+(step>>2)*5-2,0,21,56)}}

// 손잡이
const ticks=(n,big)=>{let s='';for(let i=0;i<=n;i++){const a=(-135+270*i/n)*Math.PI/180,m=i%5===0,r=45,q=m?50:48.4;s+=`M${50+Math.sin(a)*r} ${50-Math.cos(a)*r}L${50+Math.sin(a)*q} ${50-Math.cos(a)*q}`}return`<svg class="tk" viewBox="0 0 100 100" aria-hidden="true"><path d="${s}"/></svg>`};
$('#knobs').innerHTML=K.map(([id,l,a,b],i)=>`<div class="kn k-${id}"><b class="rd" aria-hidden="true"></b><div class="knob" role="slider" tabindex="0" data-k="${i}" aria-label="${l}" aria-valuemin="${a}" aria-valuemax="${b}">${ticks(i?10:20)}<i class="sh"></i><i class="rot"></i><i class="cap"></i><i class="pt"></i></div><span aria-hidden="true">${l}</span></div>`).join('');
let E=null,ctx=null;
function knob(i,v,quiet){const[id,l,a,b,u]=K[i];v=clamp(Math.round(v),a,b);S().k[i]=v;paintKnob(i);E?.set[id](v);if(!quiet){show(l,i?v+u:v);keep()}}
function paintKnob(i){const[,,a,b,u]=K[i],v=S().k[i],e=$(`[data-k="${i}"]`);e.style.setProperty('--a',(-135+270*(v-a)/(b-a))+'deg');e.setAttribute('aria-valuenow',v);e.setAttribute('aria-valuetext',v+' '+u);e.previousElementSibling.textContent=i?v+u:v}
$$('.knob').forEach((e,i)=>{const[,,a,b]=K[i],R=b-a;let y=0,x=0,v0=0;
 e.onpointerdown=v=>{v.preventDefault();e.focus({preventScroll:true});e.setPointerCapture(v.pointerId);y=v.clientY;x=v.clientX;v0=S().k[i];e.classList.add('held')};
 e.onpointermove=v=>{if(e.hasPointerCapture(v.pointerId))knob(i,v0+((y-v.clientY)+(v.clientX-x)*.6)/190*R)};
 e.onpointerup=e.onpointercancel=()=>e.classList.remove('held');
 e.addEventListener('wheel',v=>{if(document.activeElement!==e)return;v.preventDefault();knob(i,S().k[i]-Math.sign(v.deltaY||v.deltaX)*Math.max(1,R/60))},{passive:false});
 e.ondblclick=()=>knob(i,P[cur]?P[cur].k[i]:K[i][5]);
 e.onkeydown=v=>{const d={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1,PageUp:10,PageDown:-10}[v.key];if(d){v.preventDefault();v.stopPropagation();knob(i,S().k[i]+d)}else if(v.key==='Home'||v.key==='End'){v.preventDefault();knob(i,v.key==='Home'?a:b)}}});

// 칸
$('#steps').innerHTML=`<div class="strip" aria-hidden="true"><span></span>${Array.from({length:16},(_,i)=>`<i data-c="${i}"${i%4?'':` data-n="${i+1}"`}></i>`).join('')}</div>`+T.map(([l,c,k],t)=>`<div class="row ${c}" data-t="${t}"><div class="hd"><button type="button" class="pad" data-t="${t}" aria-label="${l} 소리 내기">${l}</button><button type="button" class="mute" role="switch" aria-checked="true" aria-label="${l} 트랙 소리" data-t="${t}"><i></i></button></div><div class="cells" role="group" aria-label="${l} 열여섯 칸">${Array.from({length:16},(_,i)=>`<button type="button" class="st" data-t="${t}" data-i="${i}" tabindex="${i?-1:0}"><b></b></button>`).join('')}</div></div>`).join('');
$('#tabs').innerHTML=T.map(([l,c],t)=>`<button type="button" class="${c}" data-t="${t}" aria-pressed="${!t}">${l}<i></i></button>`).join('');
const cell=(t,i)=>$(`.st[data-t="${t}"][data-i="${i}"]`),on=[true,true,true,true];
function paint(t,i){const v=S().s[t][i],e=cell(t,i);e.classList.toggle('on',v>0);e.classList.toggle('hi',v>1);e.setAttribute('aria-pressed',v>0);e.setAttribute('aria-label',`${T[t][0]} ${i+1}칸${v>1?', 강세':''}${t===3?', 음 '+name(S().b[i])+' '+oct(S().b[i]):''}`);if(t===3)e.firstChild.innerHTML=v?`<span>${name(S().b[i])}<small>${oct(S().b[i])}</small></span>`:''}
function all(){for(let t=0;t<4;t++)for(let i=0;i<16;i++)paint(t,i);K.forEach((k,i)=>{paintKnob(i);E?.set[k[0]](S().k[i])});base();dots()}
function put(t,i,v){if(S().s[t][i]===v)return;S().s[t][i]=v;paint(t,i);dots();keep();if(v&&!playing){wake().then(()=>E.hit(t,ctx.currentTime+.01,v>1,S().b[i],.2)).then(kick)}}
function pitch(i,n){const off=!S().s[3][i];n=clamp(n,0,24);if(n===S().b[i]&&!off)return;S().b[i]=n;if(off)S().s[3][i]=nv();paint(3,i);if(off)dots();keep();show('베이스 '+(i+1)+'칸',name(n)+' '+oct(n));if(!playing)wake().then(()=>{E.hit(3,ctx.currentTime+.01,false,n,.16);kick()})}
let drag=null;const nv=()=>strong?2:1;
const next=(t,i)=>{const v=S().s[t][i];return!v?nv():strong&&v===1?2:0};
$('#steps').addEventListener('pointerdown',e=>{const c=e.target.closest('.st');if(!c||e.button)return;const t=+c.dataset.t,i=+c.dataset.i,was=S().s[t][i];rove(t,i);drag={t,i,was,y:e.clientY,v:next(t,i),n0:S().b[i],moved:false,late:t===3&&was>0};c.classList.add('down');if(!drag.late)put(t,i,drag.v);if(t===3){c.setPointerCapture(e.pointerId);msg('베이스 칸은 위아래로 끌면 음이 바뀝니다')}else if(e.target.hasPointerCapture?.(e.pointerId))e.target.releasePointerCapture(e.pointerId)});
addEventListener('pointermove',e=>{if(!drag)return;const{t,i}=drag;if(t===3){const d=Math.round((drag.y-e.clientY)/9);if(d||drag.moved){drag.moved=true;pitch(i,drag.n0+d)}return}
 const c=document.elementFromPoint(e.clientX,e.clientY)?.closest?.('.st');if(c&&+c.dataset.t===t&&+c.dataset.i!==drag.last&&+c.dataset.i!==i){drag.last=+c.dataset.i;put(t,drag.last,drag.v)}});
const up=e=>{if(!drag)return;$$('.st.down').forEach(c=>c.classList.remove('down'));if(e.type==='pointercancel')put(drag.t,drag.i,drag.was);else if(drag.late&&!drag.moved)put(drag.t,drag.i,drag.v);drag=null};addEventListener('pointerup',up);addEventListener('pointercancel',up);
$('#steps').addEventListener('click',e=>{const c=e.target.closest('.st');if(c&&e.detail===0)put(+c.dataset.t,+c.dataset.i,next(+c.dataset.t,+c.dataset.i));
 const p=e.target.closest('.pad');if(p)tap(+p.dataset.t);const m=e.target.closest('.mute');if(m)mute(+m.dataset.t)});
function rove(t,i){$$(`.st[data-t="${t}"]`).forEach((c,j)=>c.tabIndex=j===i?0:-1)}
$('#steps').addEventListener('keydown',e=>{const c=e.target.closest('.st');if(!c)return;let t=+c.dataset.t,i=+c.dataset.i;const w=tall.matches?4:0;
 if(t===3&&/^[+=\-_]$/.test(e.key)){e.preventDefault();return pitch(i,S().b[i]+(/[+=]/.test(e.key)?1:-1))}
 if(e.key==='ArrowRight')i=(i+1)%16;else if(e.key==='ArrowLeft')i=(i+15)%16;else if(e.key==='ArrowUp')w?i=(i+12)%16:t=(t+3)%4;else if(e.key==='ArrowDown')w?i=(i+4)%16:t=(t+1)%4;else return;e.preventDefault();rove(t,i);cell(t,i).focus()});
function mute(t){on[t]=!on[t];const m=$(`.mute[data-t="${t}"]`);m.setAttribute('aria-checked',on[t]);m.closest('.row').classList.toggle('off',!on[t]);E?.trk[t].gain.setTargetAtTime(on[t]?1:0,ctx.currentTime,.008);msg(T[t][0]+(on[t]?' 트랙을 켰습니다':' 트랙을 껐습니다'))}
async function tap(t){const p=$(`.pad[data-t="${t}"]`);p.classList.add('hit');setTimeout(()=>p.classList.remove('hit'),110);await wake();E.hit(t,ctx.currentTime+.004,true,S().b[0],.28);kick()}
function view(t){sel=t;$$('#tabs button').forEach((b,i)=>b.setAttribute('aria-pressed',i===t));$$('.row').forEach((r,i)=>r.classList.toggle('sel',i===t))}
$('#tabs').onclick=e=>{const b=e.target.closest('button');if(b)view(+b.dataset.t)};view(0);

// 소리 켜기, 재생, 녹음
let playing=false,step=-1,nextT=0,n=0,timer,queue=[],an=[],node=null,taping=false,take=null,chunks=[],frames=0,waking=null,lastTake=null,takeId=0,tail=0,saveNext=false;
const wake=()=>waking??=(async()=>{ctx=new(window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});E=build(ctx);K.forEach((k,i)=>E.set[k[0]](S().k[i]));on.forEach((v,t)=>E.trk[t].gain.value=v?1:0);
 const sp=ctx.createChannelSplitter(2);E.out.connect(ctx.destination);E.out.connect(sp);an=[0,1].map(i=>{const a=ctx.createAnalyser();a.fftSize=32768;sp.connect(a,i);return a});
 try{const u=URL.createObjectURL(new Blob([`registerProcessor('take',class extends AudioWorkletProcessor{constructor(){super();this.on=0;this.port.onmessage=e=>{const id=this.on;this.on=e.data;if(!e.data&&id)this.port.postMessage([id])}}process([i]){if(this.on&&i[0])this.port.postMessage([this.on,i[0].slice(),(i[1]||i[0]).slice()]);return true}})`],{type:'text/javascript'}));
 await ctx.audioWorklet.addModule(u);URL.revokeObjectURL(u);node=new AudioWorkletNode(ctx,'take',{outputChannelCount:[2]});E.out.connect(node);node.connect(ctx.destination);
 node.port.onmessage=({data:[id,...lr]})=>{if(id!==takeId)return;if(!lr.length)return seal();chunks.push(lr);frames+=lr[0].length;if(frames>ctx.sampleRate*300&&taping)record()}}catch{node=null}
 })().then(()=>ctx.resume()).catch(()=>msg('이 브라우저에서는 소리를 낼 수 없습니다'));
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ctx?.state==='suspended')ctx.resume()});
function tick(){const ahead=document.hidden?1.4:.13;while(nextT<ctx.currentTime+ahead){const d=60/S().k[0]/4,i=n%16,t=nextT+(i%2?d*.62*S().k[1]/100:0);S().s.forEach((r,k)=>{if(r[i])E.hit(k,Math.max(t,ctx.currentTime),r[i]>1,S().b[i],d*(r[(i+1)%16]&&k===3?.98:1.35))});queue.push([t,i]);nextT+=d;n++}}
async function play(v=!playing){if(v===playing)return;playing=v;$('#play').setAttribute('aria-pressed',v);$('#machine').classList.toggle('playing',v);await wake();if(playing!==v)return;
 if(v){seal();n=0;nextT=ctx.currentTime+.06;queue=[];E.run(true);clearInterval(timer);timer=setInterval(tick,25);tick();msg('재생 중입니다')}
 else{clearInterval(timer);queue=[];E.run(false);step=-1;head();if(taping)record();else msg('멈췄습니다')}kick()}
// 정지 뒤 테이프가 늘어지는 소리까지 담는 동안 tail 이 켜져 있다. 그사이 새 녹음이나 재생이 시작되면 앞 녹음을 그 자리에서 마무리한다.
function seal(){if(!tail)return;clearTimeout(tail);tail=0;takeId++;node.port.postMessage(0);finish()}
async function record(){await wake();if(!node)return msg('이 브라우저에서는 녹음할 수 없습니다');taping=!taping;$('#rec').setAttribute('aria-pressed',taping);$('#recled').classList.toggle('on',taping);
 if(taping){seal();chunks=[];frames=0;clearTimeout(holdT);holdT=0;node.port.postMessage(++takeId);if(!playing)await play(true);msg('녹음 중입니다');kick()}else{show('녹음',(frames/ctx.sampleRate).toFixed(1)+'초');tail=setTimeout(()=>node.port.postMessage(0),playing?0:420)}}
function finish(){const J=c=>{const o=new Float32Array(frames);let p=0;for(const x of chunks){o.set(x[c],p);p+=x[c].length}return o};const go=saveNext;saveNext=false;if(!frames)return msg('녹음된 소리가 없습니다. 다시 녹음하세요');lastTake={ch:[J(0),J(1)],sr:ctx.sampleRate,n:S().n};chunks=[];msg(`${(frames/ctx.sampleRate).toFixed(1)}초 녹음했습니다. WAV 저장을 누르세요`);$('#save').classList.add('ready');if(go)save()}
$('#play').onclick=()=>play();$('#stop').onclick=()=>playing?play(false):msg('이미 멈춰 있습니다');$('#rec').onclick=record;
$('#rew').onclick=()=>{spd=still?0:-16;pos=0;if(playing){n=0;nextT=ctx.currentTime+.08;queue=[]}msg('첫 칸으로 돌아갔습니다');kick()};
$('#acc').onclick=()=>{strong=!strong;$('#acc').setAttribute('aria-pressed',strong);msg(strong?'새로 켜는 칸이 세게 울립니다':'보통 세기로 칸을 입력합니다')};
$('#clr').onclick=()=>{S().s.forEach(r=>r.fill(0));all();keep();msg('칸을 모두 비웠습니다')};
$('#orig').onclick=()=>{if(!P[cur])return msg('받은 테이프는 원래 리듬이 없습니다');Object.assign(S(),orig(P[cur]));all();keep();msg('원래 리듬으로 되돌렸습니다')};
$('#share').onclick=async()=>{clearTimeout(saveT);keep();history.replaceState({own:true},'','#'+enc(S()));try{await navigator.clipboard.writeText(location.href);msg('주소를 복사했습니다. 붙여 넣어 보내세요')}catch{msg('주소창의 주소를 복사해 보내세요')}};
function save(){if(taping)return msg('녹음을 먼저 끝내세요');if(tail){saveNext=true;return msg('녹음을 마무리하고 저장합니다')}if(!lastTake)return msg('저장할 녹음이 없습니다. 녹음을 먼저 누르세요');const a=document.createElement('a');a.href=URL.createObjectURL(wav(lastTake.ch,lastTake.sr));a.download=`TAPE-4 ${lastTake.n}.wav`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4e3);msg('WAV 파일로 저장했습니다')}
$('#save').onclick=save;
addEventListener('hashchange',()=>{if(!location.hash.startsWith('#p='))return;fromHash();shelf();deck();all();msg(first)});

// 카세트 갈아 끼우기
function clunk(){if(!ctx)return;const t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();o.type='triangle';o.frequency.setValueAtTime(210,t);o.frequency.exponentialRampToValueAtTime(60,t+.05);g.gain.setValueAtTime(.35,t);g.gain.exponentialRampToValueAtTime(.001,t+.07);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+.08)}
let flying=false;async function load(i){if(flying||!tapes[i])return;if(i===cur)return msg(S().n+' 카세트가 이미 들어 있습니다');
 const b=$(`.tape[data-i="${i}"]`),from=b.firstElementChild.getBoundingClientRect(),foc=document.activeElement===b;
 const go=()=>{cur=i;shelf();deck();all();keep();clunk();msg(playing?'재생 중입니다':S().n+' 카세트를 넣었습니다');if(foc)$(`.tape[data-i="${i}"]`).focus({preventScroll:true})};
 const to=$('#slot').getBoundingClientRect();if(still||to.bottom<0||from.width<10)return go();
 flying=true;const f=document.createElement('div');f.className='fly';f.innerHTML=cas(tapes[i]);f.style.cssText=`left:${from.left}px;top:${from.top+scrollY}px;width:${b.offsetWidth*(+getComputedStyle($('#bench')).zoom||1)}px`;document.body.append(f);b.firstElementChild.style.opacity=0;const w=f.offsetWidth,s=to.width/w;
 try{await f.animate([{transform:`rotate(${POS[i][2]}deg)`},{transform:`translate(${(to.left-from.left)*.55}px,${(to.top-from.top)*.6-50}px) scale(${1+(s-1)*.75}) rotate(${-POS[i][2]*2}deg)`,offset:.55},{transform:`translate(${to.left-from.left}px,${to.top-from.top}px) scale(${s})`}],{duration:480,easing:'cubic-bezier(.45,.05,.25,1)'}).finished}catch{}
 go();f.remove();flying=false;$('#deck').classList.add('shut');setTimeout(()=>$('#deck').classList.remove('shut'),260)}
$('#shelf').onclick=e=>{const b=e.target.closest('.tape');if(b)load(+b.dataset.i)};

// 바늘, 릴, 불빛
$('#meters').innerHTML=['왼쪽','오른쪽'].map(l=>{const M=[-20,-10,-7,-5,-3,-1,0,1,2,3],A=d=>(-46+92*10**(d/20)/10**.15)*Math.PI/180,p=(a,r)=>`${100+Math.sin(a)*r} ${128-Math.cos(a)*r}`;
 return`<div class="vu"><svg viewBox="0 0 200 124" aria-hidden="true"><path d="M${p(A(-40),88)}A88 88 0 0 1 ${p(A(0),88)}" fill="none" stroke="#1c1d1a" stroke-width="1.6"/><path d="M${p(A(0),88)}A88 88 0 0 1 ${p(A(3),88)}" fill="none" stroke="#c4210f" stroke-width="6"/>${M.map(d=>`<path d="M${p(A(d),88)}L${p(A(d),97)}" stroke="${d>0?'#c4210f':'#1c1d1a'}" stroke-width="1.8"/>`).join('')}${[-20,-10,-5,0,3].map(d=>`<text x="${100+Math.sin(A(d))*108}" y="${132-Math.cos(A(d))*108}" fill="${d>0?'#b01c0c':'#1c1d1a'}">${d>0?'+'+d:Math.abs(d)}</text>`).join('')}<text x="100" y="82" class="u">VU</text></svg><i class="nd"></i><i class="hood"></i></div>`}).join('');
const nd=$$('.nd'),vu=[0,0],vv=[0,0],buf=new Float32Array(32768);let raf=0,last=0,hear=0,spd=0,pos=0;const ang=[0,40];
function reel(dt){const turn=(pos%240)/240,a=Math.sqrt(92**2-(92**2-48**2)*turn),b=Math.sqrt(48**2+(92**2-48**2)*turn);[a,b].forEach((r,i)=>{const nr=r.toFixed(1);if(pr[i]!==nr){pr[i]=nr;packs[i]?.setAttribute('r',nr)}ang[i]-=spd*dt*(92/r)*150;if(hubs[i])hubs[i].style.transform=`rotate(${(ang[i]%360).toFixed(2)}deg)`})}
function head(){$$('.st.now,.strip .now').forEach(e=>e.classList.remove('now'));if(step>=0){$(`.strip [data-c="${step}"]`).classList.add('now');for(let t=0;t<4;t++)cell(t,step).classList.add('now')}dots();$$('#tabs button').forEach((b,t)=>b.classList.toggle('beat',step>=0&&S().s[t][step]>0&&on[t]))}
// 낸 소리가 바늘까지 오는 데 시간이 걸리고 메아리 사이는 비어 있다. hear(오디오 시계)까지는 조용해도 화면 갱신을 멈추지 않는다.
function kick(){if(ctx)hear=Math.max(hear,ctx.currentTime+.3);if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}}
function frame(t){raf=0;const gap=Math.min(.6,Math.max(0,t-last)/1e3),dt=Math.min(.05,gap),m=Math.ceil(gap/.017)||1,h=gap/m;last=t;
 if(playing&&queue.length){let h=-1;while(queue.length&&queue[0][0]<=ctx.currentTime)h=queue.shift()[1];if(h>=0&&h!==step){step=h;head()}}
 const goal=playing&&!still?1:0;spd+=(goal-spd)*Math.min(1,dt*(spd<0?3.2:7));if(Math.abs(spd)<.004&&!goal)spd=0;if(playing)pos+=dt;reel(dt);
 // 화면이 드물게 그려져도 지난 갱신 뒤에 난 소리를 잘게 나눠 바늘에 모두 먹인다
 let busy=playing||spd!==0;an.forEach((a,i)=>{a.getFloatTimeDomainData(buf);let x=0;
  for(let k=m-1;k>=0;k--){const z=buf.length-Math.round(k*h*ctx.sampleRate);let s=0;for(let j=Math.max(0,z-2048);j<z;j++)s+=buf[j]*buf[j];x=Math.min(1.08,Math.sqrt(s/2048)*2.7);vv[i]+=((x-vu[i])*210-vv[i]*24)*h;vu[i]=clamp(vu[i]+vv[i]*h,0,1.06);if(x>.002)hear=ctx.currentTime+.3+(S().k[5]?45/S().k[0]:0)}
  nd[i].style.transform=`rotate(${-46+92*vu[i]}deg)`;if(vu[i]>.002||x>.002)busy=true});if(ctx?.state==='running'&&ctx.currentTime<hear)busy=true;
 if(taping&&!holdT)say('녹음',(frames/ctx.sampleRate).toFixed(1)+'초');
 if(busy)raf=requestAnimationFrame(frame);else nd.forEach(e=>e.style.transform='rotate(-46deg)')}

// 조명, 키보드, 크기
function lamp(){const v=$('#lamp').getAttribute('aria-pressed')!=='true';$('#lamp').setAttribute('aria-pressed',v);document.documentElement.classList.toggle('dark',!v);msg(v?'조명을 켰습니다':'조명을 껐습니다')}
$('#lamp').onclick=lamp;
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey||e.repeat)return;const c=e.code;const d={KeyA:0,KeyS:1,KeyD:2,KeyF:3}[c];if(d!==undefined)tap(d);else if(c==='KeyP')play();else if(c==='KeyR')record();else if(c==='KeyL')lamp();else if(/^Digit[1-6]$/.test(c))load(+c[5]-1)});
const fit=()=>{const w=document.documentElement.clientWidth;$('#bench').style.setProperty('--z',tall.matches?1:clamp(Math.min(w/1440,innerHeight/900),.87,1.6))};fit();addEventListener('resize',fit);

// 설명서
const PIN=[['카세트',250,205,'#deck','다른 카세트를 누르면 바로 갈아 끼웁니다. 바꾼 리듬은 카세트마다 따로 저장됩니다.'],['바늘',668,122,'#meters','좌우로 나가는 소리의 크기를 보여 줍니다. 붉은 눈금에 자주 닿으면 음량을 줄이세요.'],['표시창',982,122,'#lcd','들어 있는 카세트와 빠르기를 보여 주고, 조절 중인 값과 동작 상태를 알려 줍니다.'],['손잡이',766,262,'#knobs','위아래로 끌어 돌립니다. 한 번 누른 뒤에는 마우스 휠로도 돌아갑니다. 두 번 누르면 원래 값으로 돌아갑니다.'],['테이프 단추',250,392,'#trans','녹음을 누르면 재생이 함께 시작되고 정지를 누르면 끝납니다.'],['패턴 단추',800,392,'.func','강세를 켠 뒤 칸을 누르면 소리가 더 세게 나고, 하이햇은 길게 열립니다.'],['소리 단추와 스위치',118,572,'.row.sel .hd','트랙 이름을 누르면 소리를 바로 들어 볼 수 있고, 옆 스위치로 트랙을 켜거나 끕니다.'],['칸',640,572,'#steps','누르면 켜지고 다시 누르면 꺼집니다. 옆으로 끌면 여러 칸을 이어서 켜거나 끄고, 베이스는 위아래로 끌어 음높이를 바꿉니다.']];
{const svg=$('#mapsvg'),r=(x,y,w,h,q=4,c='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" ${c}/>`,o=(x,y,q)=>`<circle cx="${x}" cy="${y}" r="${q}"/>`;let s='<g class="tint">'+r(38,82,452,300,10)+r(518,82,364,136,8)+r(898,82,196,136,8)+r(38,472,1056,230,10)+o(562,290,40)+'</g>'+r(3,3,1114,716,22)+r(10,10,1100,702,17)+r(32,76,452,300,10)+r(46,92,424,268,12)+o(172,232,27)+o(346,232,27)+o(172,232,86)+o(346,232,52)+r(70,108,376,60,4)+r(512,76,364,136,8)+r(524,88,164,112,4)+r(700,88,164,112,4)+'<path d="M606 190L560 116M782 190L736 116"/>'+r(892,76,196,136,8);
 s+=o(556,284,40)+[640,724,808,892,976,1052].map((x,i)=>o(x,290,28)+`<path d="M${x} 290v-26" transform="rotate(${[-130,110,-90,-40,-100,80][i]} ${x} 290)" stroke-width="4"/>`).join('')+'<path d="M556 284v-36" stroke-width="5"/><text x="40" y="58">TAPE-4</text>'+[['처음',85],['재생',199],['정지',313],['녹음',427],['강세',567],['지우기',683],['처음대로',799],['주소 복사',915],['WAV 저장',1031]].map(([t,x])=>`<text class="s" x="${x}" y="427">${t}</text>`).join('');for(let i=0;i<4;i++)s+=r(32+i*114,392,106,56,5);for(let i=0;i<5;i++)s+=r(512+i*116,392,110,56,5);s+=r(32,466,1056,230,10);
 for(let y=0;y<4;y++){s+=r(46,494+y*49,86,42,5)+r(142,494+y*49,42,42,5);for(let x=0;x<16;x++){const f=P[0].s[y].replace(/ /g,'')[x]>0;s+=r(204+x*53+(x>>2)*7,494+y*49,46,42,5,f?'class="f"':'')}}
 
 // 세로형 기계는 지금 화면의 단추 자리를 재서 그대로 옮겨 그린다
 const place=()=>{let W=1120,H=722,at=PIN.map(p=>[p[1],p[2]]),d=s;
  if(tall.matches){const M=$('#machine').getBoundingClientRect(),q=(e,g=0)=>{const b=e.getBoundingClientRect();return[b.x-M.x+g,b.y-M.y+g,b.width-2*g,b.height-2*g]},mid=([x,y,w,h])=>[x+w/2,y+h/2],box=(l,k=5,g=0,c)=>$$(l).map(e=>r(...q(e,g),k,c)).join(''),dial=$$('.knob').map((e,i)=>{const[x,y]=mid(q(e)),R=q(e)[2]*.37;return o(x,y,R)+`<path d="M${x} ${y-R*.35}V${y-R}" stroke-width="6" transform="rotate(${[-20,-90,100,-95,-45,-80,80][i]} ${x} ${y})"/>`}).join('');
   W=M.width;H=M.height;at=PIN.map(p=>mid(q($(p[3]==='#steps'?'.row.sel .cells':p[3]))));
   d='<g class="tint" transform="translate(5 6)">'+box('#deck,#meters,#lcd,#steps',10)+o(...mid(q($('.k-bpm .knob'))),53)+'</g>'+r(2,2,W-4,H-4,20)+box('#deck,#meters,#lcd,#steps',10)+box('.well',7)+['100','246'].map((x,i)=>{const[a,b,w,h]=q($('.well')),X=a+w*(i?.7:.3),Y=b+h*.52;return o(X,Y,18)+o(X,Y,i?34:56)}).join('')+box('.vu',4)+$$('.vu').map(e=>{const[x,y,w,h]=q(e);return`<path d="M${x+w/2} ${y+h}L${x+w*.3} ${y+h*.25}"/>`}).join('')+box('.trans button,.func button,.tabs button,.row.sel .pad,.row.sel .mute')+$$('.row.sel .st').map((e,i)=>r(...q(e,2),6,P[0].s[0].replace(/ /g,'')[i]>0?'class="f"':'')).join('')+box('.rd',4)+dial+'<text x="20" y="46">TAPE-4</text>'}
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.innerHTML=d;$$('#pins button').forEach((b,i)=>{b.style.left=at[i][0]/W*100+'%';b.style.top=at[i][1]/H*100+'%'})};
 const jump=i=>{const e=$(PIN[i][3]);e.scrollIntoView({behavior:still?'auto':'smooth',block:'center'});e.classList.remove('flash');void e.offsetWidth;e.classList.add('flash');setTimeout(()=>e.classList.remove('flash'),2600)};
 $('#pins').innerHTML=PIN.map((p,i)=>`<button type="button" data-p="${i}" aria-label="리듬 머신에서 ${p[0]} 위치 보기"><span>${i+1}</span></button>`).join('');
 $('#parts').innerHTML=PIN.map((p,i)=>`<li><button type="button" data-p="${i}">${p[0]}</button><p>${p[4]}</p></li>`).join('');
 $('#manual').addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(b)jump(+b.dataset.p)});place();addEventListener('resize',place);document.fonts?.ready.then(place)}
RC=[[0,'2000200020002000','네 칸마다 정박 킥','발로 바닥을 구르듯 중심을 잡아 줍니다.'],[1,'0000200000002000','둘째·넷째 박 스네어','손뼉을 치듯 뒷박을 또렷하게 받쳐 줍니다.'],[2,'0010001000100010','박 사이 엇박 하이햇','킥과 스네어 사이 빈틈을 경쾌하게 채웁니다.'],[3,'1001001010010010','세 칸 간격 베이스','정박과 살짝 어긋나며 탄력 있게 굴러갑니다.']];
$('#recipes').innerHTML=RC.map(([t,s,l,d],i)=>`<div class="rc"><div class="dt" aria-hidden="true">${[...s].map(x=>`<i class="${+x?'f':''}"></i>`).join('')}</div><p><b>${l}</b> ${d}</p><button type="button" data-r="${i}">${T[t][0]}에 넣기</button></div>`).join('');
$('#recipes').onclick=e=>{const b=e.target.closest('[data-r]');if(!b)return;const[t,s]=RC[b.dataset.r];S().s[t]=row(s);all();keep();view(t);msg(T[t][0]+' 리듬을 넣었습니다');if(!playing)play(true)};
shelf();deck();all();msg(first);
