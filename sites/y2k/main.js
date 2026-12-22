const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],root=document.documentElement;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const store={get(k,d){try{return JSON.parse(localStorage.getItem('chroma-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('chroma-'+k,JSON.stringify(v))}catch{}},del(k){try{localStorage.removeItem('chroma-'+k)}catch{}}};
const mmss=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`,won=n=>n.toLocaleString('ko-KR')+'원';

/* ───── 소리: 네 곡을 WebAudio로 그 자리에서 연주한다 ───── */
const hz=m=>440*2**((m-69)/12);
// 울림과 잡음은 한 번 만들어 모든 곡이 나눠 쓴다
const air=c=>{const n=c.sampleRate,ir=c.createBuffer(2,n*2.2,n),hs=c.createBuffer(1,n,n),h=hs.getChannelData(0);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)**3}for(let i=0;i<h.length;i++)h[i]=Math.random()*2-1;return[ir,hs]};
class Synth{
 constructor(c){this.c=c;this.kicks=[];const g=(v,to)=>{const n=c.createGain();n.gain.value=v;n.connect(to);return n},[ir,noise]=S.air??=air(c);
  this.bus=c.createGain();this.lp=c.createBiquadFilter();this.lp.type='lowpass';this.bus.connect(this.lp);
  this.duck=g(1,this.bus);
  const rv=c.createConvolver();rv.buffer=ir;this.wet=g(.3,this.duck);rv.connect(this.wet);this.rev=g(1,rv);
  const dl=c.createDelay(1),fb=c.createGain();fb.gain.value=.38;dl.connect(fb).connect(dl);dl.connect(g(.5,this.duck));dl.connect(this.rev);this.dly=g(1,dl);this.dl=dl;this.noise=noise}
 // 곡에 맞춰 소리 길에 잇는다
 plug(out,night,sp){this.lp.frequency.value=night?2600:19000;this.wet.gain.value=night?.55:.3;this.dl.delayTime.value=sp*3;this.lp.connect(out);return this}
 env(t,a,d,v,to){const g=this.c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);g.connect(to);return g}
 osc(type,f,t,len,to,det=0){const o=this.c.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.detune.value=det;o.connect(to);o.start(t);o.stop(t+len);return o}
 hiss(t,len,v,type,f,q=1,to=this.bus){const s=this.c.createBufferSource(),b=this.c.createBiquadFilter();s.buffer=this.noise;b.type=type;b.frequency.value=f;b.Q.value=q;s.connect(b).connect(this.env(t,.001,len,v,to));s.start(t,Math.random()*.5,len+.05)}
 kick(t,v=.9){const o=this.osc('sine',150,t,.4,this.env(t,.002,.34,v,this.bus));o.frequency.exponentialRampToValueAtTime(44,t+.11);this.hiss(t,.012,.25,'highpass',3000);this.kicks.push(t);this.duck.gain.setValueAtTime(.42,t);this.duck.gain.linearRampToValueAtTime(1,t+.2)}
 clap(t,v=.4){for(const x of[0,.011,.023])this.hiss(t+x,.11,v*.7,'bandpass',1700,1.1);this.hiss(t,.2,v*.3,'bandpass',1900,.8,this.rev)}
 hat(t,v=.16,open){this.hiss(t,open?.2:.045,v,'highpass',8200)}
 note(type,m,t,len,v,{cut=6000,end=600,q=1,voices=1,spread=9,a=.004,send=0,delay=0,to=this.duck}={}){const f=this.c.createBiquadFilter();f.type='lowpass';f.Q.value=q;f.frequency.setValueAtTime(cut,t);f.frequency.exponentialRampToValueAtTime(Math.max(60,end),t+a+len);
  const g=this.env(t,a,len,v/Math.sqrt(voices),to);f.connect(g);if(send){const s=this.c.createGain();s.gain.value=send;g.connect(s).connect(this.rev)}if(delay){const s=this.c.createGain();s.gain.value=delay;g.connect(s).connect(this.dly)}
  for(let i=0;i<voices;i++)this.osc(type,hz(m),t,a+len+.05,f,(i-(voices-1)/2)*spread)}
 pad(ch,t,len,v,cut=1800){for(const m of ch){const f=this.c.createBiquadFilter(),g=this.c.createGain();f.type='lowpass';f.frequency.value=cut;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+len*.3);g.gain.setValueAtTime(v,t+len*.75);g.gain.linearRampToValueAtTime(.0001,t+len*1.1);f.connect(g);g.connect(this.duck);const s=this.c.createGain();s.gain.value=.6;g.connect(s).connect(this.rev);for(const d of[-9,0,8])this.osc('sawtooth',hz(m),t,len*1.12,f,d)}}
 bell(m,t,v,len=1.1){const mod=this.c.createOscillator(),mg=this.c.createGain(),g=this.env(t,.002,len,v,this.duck);mod.frequency.value=hz(m)*3.5;mg.gain.setValueAtTime(hz(m)*2.4,t);mg.gain.exponentialRampToValueAtTime(1,t+len*.5);const o=this.osc('sine',hz(m),t,len+.05,g);mod.connect(mg).connect(o.frequency);mod.start(t);mod.stop(t+len+.05);const s=this.c.createGain();s.gain.value=.5;g.connect(s);s.connect(this.rev);s.connect(this.dly)}
}
const every=(s,...a)=>a.includes(s);
const RECS=[
 {title:'녹는 날개',who:'유리비',bpm:136,key:'올림바단조',bars:40,c:'#b7badb',k:'#15131f',alt:'날개 끝이 녹아 흘러내리는 크롬 나비',date:'2026년 3월',
  note:'겨울 온실에서 녹음한 유리창 소리를 잘게 썰어 아르페지오 밑에 깔았습니다. 후렴에서 톱니파 다섯 줄이 한꺼번에 열립니다.',
  play(e,s,t,b,n,sp){const C=[[54,57,61],[50,54,57],[57,61,64],[52,56,59]][b%4],full=b>=8&&(b<24||b>=28),x=[0,1,2,1,2,0,1,2,2,1,0,2,1,2,0,1][s],o=[12,12,12,24,12,24,12,24,24,12,24,12,24,12,24,24][s];
   if(s===0)e.pad(C,t,sp*16,n?.05:.032,full?2600:1300);e.note('sawtooth',C[x]+o,t,.17,full?.15:.11,{cut:900+3800*Math.min(1,b/10),end:500,q:4,voices:3,spread:14,delay:.45,send:.25});
   if(b>=4&&s%4===2)e.note('sawtooth',C[0]-12,t,.16,.34,{cut:700,end:140,q:3});if(n){if(s===0)e.note('sine',C[0]-12,t,sp*14,.35,{a:.05,cut:400,end:200});return}
   if(b>=4&&b<24||b>=28){if(s%4===0)e.kick(t);if(s%4===2)e.hat(t,.17,1);if(s%2)e.hat(t,.06)}if(full&&s%8===4)e.clap(t,.34);
   if(full){const L=[73,-1,-1,71,-1,-1,69,-1,71,-1,69,-1,66,-1,-1,-1],L2=[74,-1,-1,73,-1,-1,69,-1,66,-1,69,-1,71,-1,73,-1],m=(b%2?L2:L)[s];if(m>0)e.note('sawtooth',m,t,.34,.17,{cut:5200,end:1500,voices:5,spread:11,send:.4,delay:.3})}}},
 {title:'라임 별',who:'펄스모노',bpm:131,key:'다단조',bars:40,c:'#a9cf3f',k:'#15131f',alt:'연두색 바탕 위로 별처럼 뻗은 액체 크롬',date:'2026년 6월',
  note:'엇박으로 흔들리는 투스텝입니다. 오르간은 한 음씩 끊어 짚었고, 베이스는 진동판 떨림이 눈에 보일 만큼 낮췄습니다.',
  play(e,s,t,b,n,sp){const C=[[60,63,67,70],[56,60,63,67],[53,56,60,63],[55,59,62,65]][b%4];if(s%2)t+=sp*.28;const full=b>=6&&(b<22||b>=26);
   if(every(s,0,3,6,11,14)&&(b>1||s<8))e.note('square',C[s%4]+(s>8?12:0),t,.16,.07,{cut:2600,end:700,q:2,delay:.4,send:.3});if(every(s,3,10)&&b>=2)C.forEach(m=>{e.note('triangle',m,t,.22,.13,{cut:3400,end:900,send:.35});e.note('sine',m+12,t,.16,.07,{})});
   const B={0:0,3:0,7:12,10:7,13:10};if(b>=4&&s in B)e.note('sine',C[0]-24+B[s],t,.26,.6,{cut:900,end:200}),e.note('sawtooth',C[0]-24+B[s],t,.2,.12,{cut:500,end:120,q:5});if(n){if(s===0)e.pad(C.slice(0,3),t,sp*16,.045,1100);return}
   if(b>=2){if(every(s,0,10))e.kick(t);if(b%4===3&&s===7)e.kick(t,.6);if(every(s,4,12))e.clap(t,.46);if(s%2===0)e.hat(t,s%4===2?.17:.08,s===14);else e.hat(t,.06)}
   if(full){const m=[79,-1,75,-1,-1,72,-1,-1,74,-1,75,-1,-1,70,-1,-1][s];if(m>0&&b%4!==3)e.bell(m,t,.12,.5)}}},
 {title:'물풍선 심장',who:'솜사탕전화',bpm:94,key:'다장조',bars:28,c:'#dfe3e5',k:'#15131f',alt:'파란 유리 하트에 크롬 방울이 달라붙은 모습',date:'2026년 9월',
  note:'휴대폰 벨소리처럼 들리게 만든 느린 곡입니다. 종소리는 사인파 두 개만으로 만들고, 물방울 소리는 필터를 손으로 돌려 냈습니다.',
  play(e,s,t,b,n,sp){const C=[[53,57,60,64],[52,55,59,62],[57,60,64,67],[50,53,57,60]][b%4],full=b>=4&&(b<16||b>=18);if(s===0)e.pad(C,t,sp*16,.028,1500);
   const A=[76,-1,79,-1,84,-1,83,79,-1,76,-1,-1,72,-1,74,-1],B=[74,-1,76,-1,79,-1,-1,74,-1,71,-1,72,-1,-1,-1,-1],m=(b%2?B:A)[s];if(m>0)e.bell(m,t,.17,1.2);
   if(every(s,2,5,13)&&b%2){const o=e.osc('sine',500,t,.12,e.env(t,.004,.1,.1,e.rev));o.frequency.exponentialRampToValueAtTime(1700,t+.08)}
   if(every(s,0,7,10)&&b>=2)e.note('sine',C[0]-12,t,.42,.55,{cut:500,end:150});if(n)return;if(b>=2){if(every(s,0,7,10))e.kick(t,.8);if(every(s,4,12))e.clap(t,.42);if(s%2===0)e.hat(t,.1)}if(full&&every(s,13,15)&&b%2)e.hat(t,.09);
   if(full&&every(s,0,6,12))C.slice(1).forEach(x=>e.note('square',x+12,t,.18,.035,{cut:1900,end:600,send:.4}))}},
 {title:'네 겹 매듭',who:'매듭반',bpm:141,key:'마단조',bars:44,c:'#0a1258',k:'#ffffff',alt:'남색 바탕 위에 네 번 꼬인 크롬 매듭',date:'2026년 11월',
  note:'베이스 한 줄이 처음부터 끝까지 이어집니다. 여덟 마디마다 필터가 조금씩 더 열려서, 같은 음이 점점 다른 소리로 들립니다.',
  play(e,s,t,b,n,sp){const R=[40,40,52,40,43,40,50,52,40,40,55,40,46,45,43,38],full=b>=8&&(b<28||b>=32),open=.5-.5*Math.cos(b/44*Math.PI*5);if(b!==31||s<8)e.note('sawtooth',R[s]+(b%8===7&&s>11?12:0),t,every(s,2,7,10)?.24:.11,n?.2:.27,{cut:300+3600*open+(s%3===0?900:0),end:130,q:13,delay:.18,send:.1});
   if(s===0&&b%2===0)e.pad(b%8<4?[52,55,59]:[48,52,55],t,sp*32,n?.045:.018,n?1500:900);if(n){if(s===4)e.bell([76,79,83,74][b%4],t,.09,2);return}
   if(b>=4&&(b<28||b>=32)&&s%4===0)e.kick(t,1);if(b>=2){if(s%4===2)e.hat(t,.18,1);e.hat(t,.05)}if(full&&s%8===4)e.clap(t,.42);if(full&&every(s,3,6,11)&&b%4>1)[64,67,71].forEach(m=>e.note('sawtooth',m,t,.13,.07,{cut:4200,end:900,voices:3,delay:.4,send:.3}))}},
];
const ver=(i,v)=>{const r=RECS[i],bpm=r.bpm*(v?.8:1),sp=15/bpm;return{sp,steps:r.bars*16,len:r.bars*16*sp,bpm:Math.round(bpm)}};

const S={rec:0,ver:0,on:false,live:false,turn:0,pos:0,t0:0,next:0,ctx:null,wait:null,air:null,spare:null,syn:null,timer:0},idle=window.requestIdleCallback||(f=>setTimeout(f,60));
let vol=store.get('vol',75);if(!(typeof vol==='number'&&vol>=0&&vol<=100))vol=75;
// 스피커를 여는 동안 화면이 0.3초 서지 않도록, 되는 브라우저에서는 스피커 없이 먼저 만들고 스피커는 뒤에서 붙인다
function boot(plain){if(S.ctx)return;const C=window.AudioContext||webkitAudioContext,late=!plain&&'setSinkId'in C.prototype,c=S.ctx=late?new C({sinkId:{type:'none'}}):new C();S.wait=late?c.setSinkId('').catch(()=>{S.ctx=S.air=S.spare=null;c.close();boot(true)}):null;
 S.gain=c.createGain();S.gain.gain.value=.85*(vol/100)**1.6;const k=c.createDynamicsCompressor();k.threshold.value=-10;k.ratio.value=5;S.an=c.createAnalyser();S.an.fftSize=1024;S.an.smoothingTimeConstant=.72;k.connect(S.an);S.an.connect(S.gain).connect(c.destination);S.out=k;S.wave=new Float32Array(1024);S.freq=new Uint8Array(512);spare()}
// 다음 곡의 소리 길은 한가할 때 미리 만들어, 넘기는 순간에 화면이 걸리지 않게 한다
function spare(){idle(()=>{S.air??=air(S.ctx);idle(()=>{S.spare??=new Synth(S.ctx)})})}
const V=()=>ver(S.rec,S.ver),now=()=>S.live?Math.min(V().len,Math.max(0,S.pos+S.ctx.currentTime-S.t0)):S.pos;
function kill(){S.turn++;S.live=false;clearInterval(S.timer);const y=S.syn;if(y){y.bus.gain.setTargetAtTime(0,S.ctx.currentTime,.015);setTimeout(()=>y.bus.disconnect(),150);S.syn=null}}
function tick(){const{sp,steps,len}=V(),c=S.ctx,ahead=document.hidden?1.4:.14;while(S.next<steps){const at=S.t0+S.next*sp-S.pos;if(at>c.currentTime+ahead)break;if(at>c.currentTime-.02)RECS[S.rec].play(S.syn,S.next%16,Math.max(at,c.currentTime),S.next>>4,!!S.ver,sp);S.next++}if(now()>=len-.01)step(1)}
async function start(at=S.pos){boot();kill();const id=S.turn;S.pos=at>=V().len-.5?0:at;S.on=true;
 if(S.wait||S.ctx.state!=='running'){paint();wake();await S.wait;S.wait=null;if(S.ctx.state!=='running')await S.ctx.resume();if(id!==S.turn)return}
 S.syn=(S.spare||new Synth(S.ctx)).plug(S.out,S.ver,V().sp);S.spare=null;spare();S.t0=S.ctx.currentTime+.05;S.next=Math.ceil(S.pos/V().sp-1e-6);S.live=true;S.timer=setInterval(tick,30);tick();paint();wake()}
function pause(){S.pos=now();S.on=false;kill();paint()}
const toggle=()=>S.on?pause():start();
function seek(t,on=S.on){const L=V().len;t=Math.min(L-.05,Math.max(0,t));if(!on){S.pos=t;paint()}else if(t>=L-.5)step(1,true);else start(t)} // 재생 중 끝까지 넘기면 다음 곡
function choose(i,v=0,play=S.on){kill();S.on=false;S.rec=(i+4)%4;S.ver=v;S.pos=0;if(play)start(0);else paint();theme();wake()}
function step(d,play){const k=(S.rec*2+S.ver+d+8)%8;choose(k>>1,k&1,play)}

/* ───── 플레이어, 음반 꽂이, 돌리는 음반 ───── */
const icon='<svg viewBox="0 0 24 24" aria-hidden="true"><path class="i-play" d="M7 4.500v15l13-7.500z"/><path class="i-stop" d="M6 5h4.500v14H6zM13.500 5H18v14h-4.500z"/></svg>',VN=['원곡','밤 버전'];
$('#rack').innerHTML=RECS.map((r,i)=>`<article class="case" data-i="${i}" style="--c:${r.c};--k:${r.k}"><img src="img/${'abcd'[i]}.webp" width="1024" height="1024" alt="${r.alt}" loading="lazy"><button type="button" class="spine" aria-expanded="false" aria-label="${r.title}, ${r.who} 펼치기"><span>${r.title}</span></button><div class="info"><h3>${r.title}</h3><p class="who">${r.who}, ${r.date}</p><p>${r.note}</p><ul>${VN.map((n,v)=>`<li><button type="button" data-v="${v}" aria-label="${r.title} ${n} 재생"><i>${icon}</i>${n}<b>${mmss(ver(i,v).len)}</b></button></li>`).join('')}</ul></div></article>`).join('');
$$('.spine').forEach((b,i)=>b.onclick=()=>{choose(i,0);$(`.case[data-i="${i}"] .info button`).focus({preventScroll:true})});
$$('.info button').forEach(b=>b.onclick=()=>{const i=+b.closest('.case').dataset.i,v=+b.dataset.v;S.rec===i&&S.ver===v?toggle():choose(i,v,true)});
function theme(){root.dataset.rec=S.rec;M.theme(S.rec)}
function paint(){const r=RECS[S.rec],st=S.on?'play':'stop',L=V().len;$('#player').dataset.state=$('#dock').dataset.state=$('#cplay').dataset.state=st;for(const b of[$('#play'),$('#dplay'),$('#cplay')])b.setAttribute('aria-label',S.on?'일시정지':'재생');
 $('#ptitle').textContent=r.title;$('#partist').textContent=`${r.who}, ${VN[S.ver]}`;$('#plen').textContent=mmss(L);$('#dname').textContent=r.title;
 $$('.case').forEach((c,i)=>{c.classList.toggle('open',i===S.rec);c.querySelector('.spine').setAttribute('aria-expanded',i===S.rec);c.querySelectorAll('.info button').forEach((b,v)=>b.dataset.state=i===S.rec&&v===S.ver&&S.on?'play':'stop')});
 if($('#dt').textContent!==r.title){$('#dt').textContent=r.title;$('#dnote').textContent=r.note;$('#ringtxt').textContent=`CHROMA   ${r.title}   ${r.who}   ${r.date}   서울 문래동   `}
 $('#dmeta').innerHTML=`<dt>연주</dt><dd>${r.who}</dd><dt>빠르기</dt><dd>1분에 ${V().bpm}박</dd><dt>조</dt><dd>${r.key}</dd><dt>발매</dt><dd>${r.date}</dd>`;$(`[name=ver][value="${S.ver}"]`).checked=true;clock();dock()}
const say=(q,s)=>{const e=$(q);if(e.textContent!==s)e.textContent=s},tell=(q,k,v)=>{const e=$(q);if(e.getAttribute(k)!==String(v))e.setAttribute(k,v)};
function clock(){const t=now(),L=V().len,at=`${mmss(t)} / ${mmss(L)}`,all=`${mmss(t)}, 전체 ${mmss(L)}`,v=String(Math.round(t/L*1000));say('#pnow',mmss(t));say('#dtime',at);say('#ctime',at);if(!seeking&&$('#seek').value!==v)$('#seek').value=v;tell('#seek','aria-valuetext',all);
 tell('#cd','aria-valuenow',Math.round(t/L*100));tell('#cd','aria-valuetext',all);if(!still||spinning)turn(t)}
// 음반의 인쇄면은 6초에 한 바퀴. 재생 중에는 브라우저의 합성기가 혼자 돌리고, 소리와 어긋날 때만 맞춘다
const print=$('.print'),spun=print.animate({transform:['rotate(0deg)','rotate(360deg)']},{duration:6000,iterations:Infinity});spun.cancel();
function turn(t){if(S.live&&!still){if(spun.playState==='idle'){spun.play();spun.currentTime=t*1000}else if(Math.abs(spun.currentTime-t*1000)>60)spun.currentTime=t*1000}else{print.style.transform=`rotate(${t*60}deg)`;spun.cancel()}}
let seeking=false,spinning=false;
$('#play').onclick=$('#dplay').onclick=$('#cplay').onclick=toggle;$('#next').onclick=()=>step(1);$('#prev').onclick=()=>step(-1);
$('#seek').oninput=e=>{seeking=true;$('#pnow').textContent=mmss(e.target.value/1000*V().len)};$('#seek').onchange=e=>{seeking=false;seek(e.target.value/1000*V().len)};
$('#vol').value=vol;$('#vol').oninput=e=>{vol=+e.target.value;store.set('vol',vol);if(S.ctx)S.gain.gain.setTargetAtTime(.85*(vol/100)**1.6,S.ctx.currentTime,.02)};
$$('[name=ver]').forEach(r=>r.onchange=()=>choose(S.rec,+r.value));
{ // 음반 돌리기: 한 바퀴가 6초. 돌리지 않고 눌렀다 떼면 재생하거나 멈춘다
 // 손가락은 첫 움직임으로 가른다. 둘레를 따라가면 돌리기, 중심을 지나는 세로 쓸기는 페이지 스크롤에 맡긴다
 const cd=$('#cd');let last=0,t=0,was=false,from=null,mode='';const mid=()=>{const b=cd.getBoundingClientRect();return[b.left+b.width/2,b.top+b.height/2,b.width]},ang=e=>{const[x,y]=mid();return Math.atan2(e.clientY-y,e.clientX-x)};
 const sweep=(dx,dy)=>{const[x,y,w]=mid(),rx=from[0]-x,ry=from[1]-y;return Math.abs(dy)>Math.abs(dx)&&(Math.hypot(rx,ry)<w*.11||Math.abs(rx*dx+ry*dy)>Math.abs(rx*dy-ry*dx))};
 cd.onpointerdown=e=>{if(e.button||!e.isPrimary)return;cd.setPointerCapture(e.pointerId);mode='tap';from=[e.clientX,e.clientY];last=ang(e)};
 cd.onpointermove=e=>{if(!e.isPrimary)return;const a=ang(e);
  if(mode&&mode!=='turn'){const dx=e.clientX-from[0],dy=e.clientY-from[1];if(mode==='tap'&&e.pointerType==='touch'&&(dx||dy))mode=sweep(dx,dy)?'sweep':'turn?';if(Math.hypot(dx,dy)>8){if(mode==='sweep')mode='';else begin()}}
  if(spinning){let d=a-last;d=Math.atan2(Math.sin(d),Math.cos(d));last=a;t=Math.min(V().len-.1,Math.max(0,t+d/(2*Math.PI)*6));S.pos=t;clock()}if(!still)$('.foil').style.transform=`rotate(${a*22}deg)`};
 const begin=()=>{mode='turn';spinning=true;t=now();was=S.on;if(was)pause()};
 cd.addEventListener('touchmove',e=>{if((mode==='turn'||mode==='turn?')&&e.cancelable)e.preventDefault()},{passive:false});
 cd.onpointerup=cd.onpointercancel=e=>{if(!mode||!e.isPrimary)return;const m=mode;mode='';if(m==='turn'){spinning=false;was?seek(t,true):paint()}else if(e.type==='pointerup')toggle()};
 cd.onkeydown=e=>{const d={ArrowRight:5,ArrowUp:5,ArrowLeft:-5,ArrowDown:-5}[e.key];if(e.key==='Home')seek(0);else if(e.key==='End')seek(V().len);else if(d)seek(now()+d);else if(e.key===' '||e.key==='Enter')toggle();else return;e.preventDefault()}}
let fit;{ // 창 옮기기
 const p=$('#player'),h=$('.hero');let o=store.get('win',null),s=null,at={x:0,y:0};if(!Number.isFinite(o?.x)||!Number.isFinite(o?.y))o={x:0,y:0};
 // 창이 갈 수 있는 범위. 끄는 동안에는 바뀌지 않으므로 잡을 때와 크기가 바뀔 때만 잰다
 const room=()=>{const a=h.getBoundingClientRect(),b=p.getBoundingClientRect(),l=Math.min(b.left,$('#play').getBoundingClientRect().left-8);return[a.left-l+6+at.x,a.right-b.right-6+at.x,a.top-b.top+60+at.y,a.bottom-b.bottom-6+at.y]};
 const put=(x,y,[l,r,t,b]=room())=>{o={x:Math.min(r,Math.max(l,x)),y:Math.min(b,Math.max(t,y))};if(o.x===at.x&&o.y===at.y)return;at=o;p.style.translate=`${o.x}px ${o.y}px`};
 const g=$('#grip');g.onpointerdown=e=>{if(e.button||!e.isPrimary)return;g.setPointerCapture(e.pointerId);s={x:e.clientX-o.x,y:e.clientY-o.y,room:room()}};g.onpointermove=e=>s&&e.isPrimary&&put(e.clientX-s.x,e.clientY-s.y,s.room);g.onpointerup=g.onpointercancel=e=>{if(!s||!e.isPrimary)return;s=null;store.set('win',o)};
 g.onkeydown=e=>{const d={ArrowLeft:[-24,0],ArrowRight:[24,0],ArrowUp:[0,-24],ArrowDown:[0,24]}[e.key];if(d){e.preventDefault();put(o.x+d[0],o.y+d[1]);store.set('win',o)}};fit=()=>{if(s)s.room=room();if(o.x||o.y)put(o.x,o.y)};addEventListener('resize',fit); // 글꼴이 늦게 와 창이 커져도 화면 안에 맞춘다
 $('#fold').onclick=()=>{const f=p.toggleAttribute('data-fold');$('#fold').textContent=f?'펼치기':'접기';$('#fold').setAttribute('aria-expanded',!f);fit()}}
let heroIn=true;const dock=()=>{$('#dock').hidden=heroIn||!(S.on||S.pos>0)};

/* ───── 액체 금속 ───── */
// 글자는 굵기가 변하는 획으로 짠다. 같은 획으로 거리장(WebGL)과 대체용 SVG를 함께 만든다.
const arc=(x,y,rx,ry,a,b,n=56)=>Array.from({length:n+1},(_,i)=>{const t=(a+(b-a)*i/n)*Math.PI/180;return[x+rx*Math.cos(t),y+ry*Math.sin(t)]});
const spl=(P,n=22)=>{const o=[];for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)];for(let k=0;k<n;k++){const t=k/n;o.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t**3)))}}o.push(P.at(-1));return o};
const GL={
 C:[[arc(.54,.5,.5,.5,38,322),.55,1.2,.3]],
 H:[[spl([[.1,1.06],[.08,.5],[.1,-.04]]),.6,1.05,.75],[spl([[.9,1.04],[.92,.5],[.9,-.16]]),.75,1.05,.3],[spl([[-.02,.47],[.5,.54],[1,.5]]),.7,.8,.7]],
 R:[[spl([[.1,1],[.09,.5],[.1,-.04]]),.8,1.05,.7],[[...spl([[.1,.98],[.5,1]],4),...arc(.5,.74,.42,.26,90,-90,36),...spl([[.5,.48],[.12,.47]],4)],.8,1,.8],[spl([[.5,.47],[.78,.2],[1.04,-.26]]),.8,1.05,.18]],
 O:[[arc(.5,.5,.48,.5,90,450,84),1.12,.98,1.12]],
 M:[[spl([[.06,-.1],[.07,.5],[.12,1]]),.3,1.02,.85],[spl([[.12,1],[.3,.62],[.5,.3]]),.85,.85,.9],[spl([[.5,.3],[.7,.62],[.88,1]]),.9,.85,.85],[spl([[.88,1],[.93,.5],[.94,-.04]]),.85,1.02,.7]],
 A:[[spl([[.02,-.05],[.26,.5],[.5,1.03]]),.65,1,.9],[spl([[.5,1.03],[.74,.5],[.98,-.05]]),.9,1.02,.65],[spl([[.12,.26],[.5,.3],[1,.3]]),.6,.8,.5]]};
const taper=([P,a,m,b],w,X,Y,W,H)=>P.map(([x,y],i)=>{const t=i/(P.length-1),r=a*(1-t)**2+(4*m-a-b)*t*(1-t)+b*t*t;return[X+x*W,Y+y*H,r*w]});
function wordStrokes(as){const out=[],rows=as<.8?['CHR','OMA']:['CHROMA'],n=rows[0].length,wide=2*as*(as<.8?.86:.9),gap=as<.8?.24:.27,W=wide/(n+gap*(n-1)),H=as<.8?.34:Math.min(.82,W*2.1),r=Math.min(W*.165,H*.13);
 rows.forEach((s,j)=>[...s].forEach((c,i)=>GL[c].forEach(k=>out.push(taper(k,r,-wide/2+i*W*(1+gap),as<.8?(j?.05:.47):-.11,W,H)))));return out}
function starStrokes(as){const m=as<.8,cx=m?.03:as*.02,cy=m?.43:.45,R=m?.19:.5,o=[];for(let i=0;i<4;i++){const a=(i*90+14)*Math.PI/180,l=R*(i%2?1.05:.82);o.push(taper([spl([[0,0],[Math.cos(a)*l*.5,Math.sin(a)*l*.5],[Math.cos(a)*l,Math.sin(a)*l]],60),1.25,.6,.04],m?.034:.085,cx,cy,1,1))}
 o.push(taper([arc(0,0,1,1,-28,250,110),.1,1.15,.1],m?.022:.06,cx,cy,m?as*.86:.96,m?.13:.4));return o}
function svgWord(){const w=innerWidth,h=$('.hero').clientHeight,s=h/2,P=p=>`${(p[0]*s+w/2).toFixed(1)} ${(h/2-p[1]*s).toFixed(1)}`;const ps=wordStrokes(w/h).map(q=>{const L=[],R=[];q.forEach(([x,y,r],i)=>{const a=q[Math.max(0,i-1)],b=q[Math.min(q.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;L.push([x-dy/l*r,y+dx/l*r]);R.unshift([x+dy/l*r,y-dx/l*r])});return`<path d="M${[...L,...R].map(P).join('L')}z"/>`+[q[0],q.at(-1)].map(e=>`<circle cx="${P(e).split(' ')[0]}" cy="${P(e).split(' ')[1]}" r="${(e[2]*s).toFixed(1)}"/>`).join('')});
 const y0=h/2-.75*s,y1=h/2+.35*s;$('.word').setAttribute('viewBox',`0 0 ${w} ${h}`);$('.word').innerHTML=`<defs><linearGradient id="wg" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${y0}" y2="${y1}">${$('#cg').innerHTML}</linearGradient></defs><g fill="url(#wg)">${ps.join('')}</g>`}

const FIELD=`#version 300 es
precision highp float;uniform highp sampler2D D;uniform int N;uniform vec2 E,Z;uniform float J;out vec4 o;
void main(){vec2 p=(gl_FragCoord.xy/Z*2.-1.)*E;vec2 acc=vec2(9.,0.),cur=vec2(9.,0.);float id=0.;
for(int i=0;i<=N;i++){vec4 a=i<N?texelFetch(D,ivec2(0,i),0):vec4(-1),b=i<N?texelFetch(D,ivec2(1,i),0):vec4(0);
if(a.w!=id){float k=J,x=acc.x-acc.y,y=cur.x-cur.y,h=clamp(.5+.5*(x-y)/k,0.,1.);acc=mix(acc,cur,h);acc.x-=k*h*(1.-h);cur=vec2(9.,0.);id=a.w;}
if(i==N)break;vec2 v=b.xy-a.xy;float t=clamp(dot(p-a.xy,v)/max(dot(v,v),1e-7),0.,1.);float d=length(p-a.xy-v*t),r=mix(a.z,b.z,t);if(d-r<cur.x-cur.y)cur=vec2(d,r);}
acc.x=max(acc.x,0.);o=vec4(sqrt(acc.x*acc.x+7e-5),acc.y,0,1);}`;
// 금속은 나눠 그린다. ① 본: 표면의 기울기, 그늘, 테두리까지의 거리(큰 화면에서는 작게 뜬다) ② 바탕: 빛 번짐과 그림자 ③ 방: 금속에 비칠 방을 방향별로 한 장 ④ 마감: 화면 픽셀마다 본을 매끄럽게 읽고 방에서 색을 집어 온다
// 글자 테두리는 ④에서 픽셀마다 거리를 다시 재므로 큰 화면에서도 또렷하다. ①과 ④는 금속이 걸치는 칸에서만 돌고, 칸마다 가까운 방울의 번호(I)를 받는다. U 는 한 장에 한 번 채우는 값 묶음
const COMMON=`#version 300 es
precision highp float;uniform highp sampler2D S;uniform vec4 U[16];uniform vec2 Z;
#define M U[12].xyz
#define T U[12].w
#define A1 U[13].xyz
#define K U[13].w
#define A2 U[14].xyz
#define W U[14].w
#define E U[15].xy
#define A U[15].zw
#define FAT (1.+K*.22)
#define JOIN (E.x<1.?.05:.13)
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
vec2 bend(vec2 p){vec2 v=p-M.xy;p-=v*M.z*exp(-dot(v,v)*(E.x<1.?45.:14.));
p+=W*vec2(sin(p.y*4.3+T*.9)+.5*sin(p.y*9.1-T*1.3),sin(p.x*3.7-T*.8)+.5*sin(p.x*8.3+T*1.1));return p;}
float grain(){return(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/110.;}
`,NEAR=`flat in uvec3 I;vec4 ball(uint j){return U[((j<8u?I.y:I.z)>>(4u*(j&7u)))&15u];}
float balls(vec3 p,float d){for(uint j=0u;j<I.x;j++){vec4 b=ball(j);d=smin(d,length(p-b.xyz)-b.w,JOIN);}return d;}
`;
const FULL='#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3:-1,gl_VertexID==2?3:-1);gl_Position=vec4(p,0,1);}',CELL='#version 300 es\nlayout(location=0)in uvec4 t;uniform vec2 R;flat out uvec3 I;out vec2 P;void main(){I=t.yzw;P=(vec2(t.x&255u,t.x>>8&255u)+vec2(gl_VertexID&1,gl_VertexID>>1)*vec2(t.x>>16,1))/R;gl_Position=vec4(P*2.-1.,0,1);}';
const FORM=COMMON+NEAR+`uniform highp sampler2D N,L;layout(location=0)out vec4 o;layout(location=1)out vec4 o1;
// 네 점(정사면체 꼭짓점)의 방향 부호와 간격. 간격은 반사 무늬를 정하므로 바꾸지 않는다
const vec4 X=vec4(1,-1,-1,1),Y=vec4(-1,-1,1,1),Q=vec4(-1,1,-1,1);const mat4x3 XYQ=mat4x3(1,-1,-1,-1,-1,1,-1,1,-1,1,1,1);const float e=.0055;
vec2 warp(vec2 p,out mat2 J){vec2 v=p-M.xy;float a=E.x<1.?45.:14.,f=M.z*exp(-dot(v,v)*a);p-=v*f;mat2 j=mat2(1.-f)+2.*a*f*outerProduct(v,v);
vec4 s=vec4(p.y*4.3+T*.9,p.y*9.1-T*1.3,p.x*3.7-T*.8,p.x*8.3+T*1.1),c=cos(s);s=sin(s);J=mat2(1.,W*(3.7*c.z+4.15*c.w),W*(4.3*c.x+4.55*c.y),1.)*j;return p+W*vec2(s.x+.5*s.y,s.z+.5*s.w);}
vec2 at(vec2 p){return texture(S,p/E*.5+.5).rg;}
float tube(vec2 t,float z){return sqrt(t.x*t.x+z*z+1e-6)-t.y*FAT;}
// 네 점에서 획 표면까지의 거리를 한꺼번에
vec4 four(float pz,vec2 q,vec2 t,mat2 J){q=q/E*.5+.5;vec4 h=texture(N,q),c=texture(L,q)*e*e,z=pz+e*Q;c.yw*=FAT;h.xy=h.xy*J;h.zw=h.zw*J*FAT;
return sqrt(t.x*t.x+z*z+1e-6+2.*(e*(h.x*X+h.y*Y)+c.x+c.z*Q))-e*(h.z*X+h.w*Y)-c.y-c.w*Q-t.y*FAT;}
void main(){vec2 u=(gl_FragCoord.xy/Z*2.-1.)*A,d=u*-.25;float h=2./Z.y,k=JOIN,lu=length(u),reach=k+.028*lu+.02;mat2 J;vec2 v=warp(u,J),f=at(v);
float D=f.x-f.y*FAT,far=D;uint few=0u;vec4 b;for(uint j=0u;j<I.x;j++){vec4 a=ball(j);float c=length(u-a.xy)-a.w;D=smin(D,c,k);if(c<reach){few++;b=a;}}
if(D>.028*lu+5.*h){o=vec4(0,0,1,D);o1=vec4(0);return;}
vec3 rd=normalize(vec3(u,-4)),p,n;float nv,c,x,z=0.,zb=0.;vec2 m;bool hit;
if(few==0u){
// 획만 있는 곳: 시선을 따라 거리와 굵기가 곧게 변한다고 보고 만나는 깊이를 바로 푼다
vec4 s;for(int i=0;i<2;i++){if(i==1){zb=z;v=warp(u+d*z,J);f=at(v);}s=texture(N,v/E*.5+.5);s.xy=s.xy*J;s.zw=s.zw*J*FAT;vec2 g=vec2(sqrt(f.x*f.x+1e-6),f.y*FAT+.0009);
float a=dot(s.xy,d)/g.x,b=dot(s.zw,d),t=g.x-a*z,r=g.y-b*z,aa=1.+a*a,w=aa-b*b,y=a*t-b*r,D=y*y-w*(t*t-r*r),l=abs(t)/sqrt(aa);
x=b*l/sqrt(aa*w)-a*t/aa;c=l*sqrt(w/aa)-r+b*a*t/aa;nv=aa;hit=D>0.;z=hit?(sqrt(D)-y)/w:x;}
// x: 시선이 표면에 가장 가까운 깊이, c: 그때의 거리(안쪽은 음수), h: 1/곡률
m=v-u-d*zb+(J*d-d)*(x-zb);p=vec3(u+d*z,z);float r=f.y*FAT+.0009;n=vec3((s.xy+dot(s.xy,d)*d*(z-zb))/r-s.zw,z/r);h=r*(1.+lu*lu*.0625)*dot(n,n)/nv;
v+=J*(d*(z-zb));n=normalize(XYQ*four(z,v,at(v),J));z=x;x=h;nv=-dot(n,rd);
}else if(few==1u&&far>reach){
// 외딴 방울: 공 하나
vec3 a=vec3(u,0)-b.xyz;float r=b.w+.0009,w=1.+dot(d,d),y=dot(a.xy,d)+a.z,l=dot(a,a),D=y*y-w*(l-r*r);z=-y/w;c=sqrt(max(l-y*y/w,0.))-r;hit=D>0.;x=hit?z+sqrt(D)/w:z;p=vec3(u+d*x,x);a=p-b.xyz;
n=normalize(XYQ*sqrt(dot(a,a)+3.*e*e+2.*e*(a.x*X+a.y*Y+a.z*Q)));nv=-dot(n,rd);m=v-u+(J*d-d)*z;x=r;
}else{
// 방울이 섞이는 곳: 시선을 조금씩 따라간다. 휘는 정도는 곧게 어림하고, 닿은 자리에서 다시 재어 바로잡는다
float md=9.,mz=0.;hit=false;z=.32;for(int i=0;i<25;i++){float s=balls(vec3(u+d*z,z),tube(at(v+J*(d*z)),z));if(s<md){md=s;mz=z;}if(s<.0009){hit=true;break;}z+=s*.82*rd.z;if(z<-.2)break;}
z=zb=mz;v=warp(u+d*z,J);f=at(v);if(hit)for(int i=0;i<2;i++){z+=(balls(vec3(u+d*z,z),tube(f,z))-.0004)*.82*rd.z;f=at(v+J*(d*(z-zb)));}
p=vec3(u+d*z,z);vec2 q=v+J*(d*(z-zb));float r=f.y*FAT,s=tube(f,z);vec4 D=four(z,q,f,J);
for(uint j=0u;j<I.x;j++){vec4 b=ball(j);vec3 v=p-b.xyz;float l=dot(v,v),a=sqrt(l)-b.w,y=max(k-abs(s-a),0.)/k;r=mix(r,b.w,s<a?y*.5:1.-y*.5);s=min(s,a)-y*y*k*.25;
vec4 g=sqrt(l+3.*e*e+2.*e*(v.x*X+v.y*Y+v.z*Q))-b.w,w=max(k-abs(D-g),0.)/k;D=min(D,g)-w*w*k*.25;}
n=XYQ*D/(4.*e);float g=length(n);n/=g;nv=-dot(n,rd);r=max(r+s,.002);float t=max(nv*g*r,.3*r);vec3 w=p+rd*t;t=clamp(2.*(balls(w,tube(at(v+J*(w.xy-u-d*zb)),w.z))-s+nv*g*t)/(t*t),.15/r,6./r);
w=p+rd*nv*g*(nv<.5?min(1./t,1.6*r):r);m=bend(w.xy);c=balls(w,tube(at(m),w.z))-.0009;m-=w.xy;x=g*g/t;z=w.z;}
// 시선에 수직인 기울기만 적는다. 길이가 1이면 테두리, 1을 넘으면 바깥
vec3 g=n+nv*rd;if(!hit)g=normalize(g)*(1.+clamp(c/x,0.,.5));else if(nv<0.)g*=2./length(g)-1.;
p+=n*.09;o=vec4(g.xy,clamp(balls(p,tube(at(bend(p.xy)),p.z))/.09,0.,1.),c);o1=vec4(x,z,m);}`;
// 글자 거리장을 읽기 쉬운 세 장으로 굽는다: 값, 기울기, 굽은 정도. 기울기를 따로 두어야 16비트 반올림이 반사에 줄무늬로 나타나지 않는다
const BAKE=`#version 300 es
precision highp float;uniform highp sampler2D F;uniform vec2 E;layout(location=0)out vec4 o;layout(location=1)out vec4 o1;layout(location=2)out vec4 o2;
vec2 soft(vec2 c){vec2 b=floor(c),f=c-b,f2=f*f,f3=f2*f,w[4];w[0]=(1.-3.*f+3.*f2-f3)/6.;w[1]=(4.-6.*f2+3.*f3)/6.;w[3]=f3/6.;w[2]=1.-w[0]-w[1]-w[3];vec2 a=vec2(0);ivec2 z=textureSize(F,0)-1;
for(int j=0;j<4;j++)for(int i=0;i<4;i++)a+=w[i].x*w[j].y*texelFetch(F,clamp(ivec2(b)+ivec2(i-1,j-1),ivec2(0),z),0).rg;a.x*=a.x*.5;return a;}
void main(){vec2 c=gl_FragCoord.xy-.5,e=.0055*vec2(textureSize(F,0))/(2.*E),x=vec2(1,-1),a=soft(c+e),b=soft(c+e*x),d=soft(c-e*x),f=soft(c-e),gx=(a+b-d-f)/.022,gy=(a-b+d-f)/.022;
o=vec4(texelFetch(F,ivec2(c),0).rg,0,1);o1=vec4(gx.x,gy.x,gx.y,gy.y);o2=vec4((a+b+d+f)*.25-vec2(.5*o.x*o.x,o.y),(a+f-b-d)*.25)/3.025e-5;}`;
const BACK=COMMON+`out vec4 o;
void main(){vec2 u=(gl_FragCoord.xy/Z*2.-1.)*A;
float g=smoothstep(-1.1,1.1,u.y*.8+u.x*.35+.18*sin(u.x*1.7+T*.12)+.12*sin(u.y*2.6-T*.1));vec3 bg=mix(A2,A1,g);
bg=mix(bg,A1*1.08,.5*exp(-dot(u-vec2(-.5,.55),u-vec2(-.5,.55))*1.3));
vec2 su=u+vec2(-.05,.13);vec2 st=texture(S,bend(su)/E*.5+.5).rg;float sd=st.x-st.y;for(int i=0;i<12;i++)sd=smin(sd,length(su-U[i].xy)-U[i].w,.12);
o=vec4(bg*mix(vec3(1),A2*.55+.12,.55*smoothstep(.16,-.09,sd)),1);}`;
// 왼쪽 절반은 보는 이 쪽, 오른쪽 절반은 그 반대쪽 방향. 방향을 같은 넓이로 펴서 두 절반이 만나는 곳에 금이 가지 않는다. 넷째 값은 작은 조명의 번쩍임
const ROOM=COMMON+`out vec4 o;void main(){vec2 p=gl_FragCoord.xy/Z,q=(vec2(fract(p.x*2.),p.y)*2.-1.)*1.02;float l=dot(q,q);if(l>1.1){o=vec4(0);return;}vec3 r=vec3(q*sqrt(2.-l),(1.-l)*(p.x<.5?1.:-1.));
float y=r.y+.07*sin(r.x*4.6+T*.25)+.04*sin(r.x*10.-r.z*5.+T*.2);
vec3 sky=mix(vec3(.66,.68,.86),vec3(1.02),smoothstep(.02,.42,y));sky=mix(sky,A2*.75+.06,smoothstep(.55,.95,y)*.75);
vec3 g=mix(vec3(.035,.03,.075),vec3(.52,.53,.68),smoothstep(-.04,-.5,y));g=mix(g,A1*1.04,smoothstep(-.5,-.92,y));
vec3 c=mix(g,sky,smoothstep(-.035,.03,y));
c=mix(c,vec3(.05,.045,.1),.85*smoothstep(.07,.03,abs(r.x-.58-.1*r.y))*smoothstep(-.3,.2,r.y));
c+=1.1*smoothstep(.13,.07,abs(r.x+.46+.15*r.y))*smoothstep(-.1,.3,r.y)*smoothstep(.95,.7,r.y);o=vec4(c,pow(max(dot(r,vec3(-.41036467,.72953719,.54715289)),0.),160.)*1.6);}`;
const FLAT=COMMON+`in vec2 P;uniform highp sampler2D C;out vec4 o;void main(){o=vec4(texture(C,P).rgb+grain(),1);}`;
const FINISH=COMMON+NEAR+`in vec2 P;uniform highp sampler2D G,G1,C,L,V,O;uniform vec2 Y;uniform float H;out vec4 o;
// 본을 3차 곡선으로 매끄럽게 읽는다(네 번 읽기). 읽는 자리의 치우침은 2차식으로 맞춘 값(오차 0.004칸)
vec4 soft(){vec2 p=P*Y-.5,f=fract(p);p-=f;vec2 g=.8333333+f*(-.5+f*(-.5+f*.3333333)),a=(p+.3035766+f*(.4262455-.2322349*f))/Y,b=(p+1.5024129+f*(.2322349*f-.0382244))/Y;
return mix(mix(texture(G,b),texture(G,vec2(a.x,b.y)),g.x),mix(texture(G,vec2(b.x,a.y)),texture(G,a),g.x),g.y);}
void main(){if(texture(G,P).w>H){o=vec4(texture(C,P).rgb+grain(),1);return;}
vec2 u=(P*2.-1.)*A;vec4 g=Y==Z?texture(G,P):soft();vec3 v=vec3(g.xy,dot(g.xy,u)*.25);float s=dot(v,v);
if(g.w>-H){
// 테두리 둘레: 거리를 픽셀마다 다시 재고, 테두리에서 안쪽으로 굽어 드는 모양을 식으로 맞춘다
vec4 m=texture(G1,P);vec3 p=vec3(u*(1.-m.y*.25),m.y);vec2 q=(p.xy+m.zw)/E*.5+.5,t=texture(S,q).rg;t.y*=FAT;float a=sqrt(t.x*t.x+p.z*p.z+1e-6)-t.y,d=balls(p,a),l=sqrt(s),n;
bool only=d==a;d-=.0009;if(d>0.){o=vec4(texture(C,P).rgb+grain(),1);return;}
if(only){float y=1./(t.y+.0009),z=max(0.,-d*y*(2.+d*y)),e=.0055*y,c=sqrt(z),w=max(0.,m.x*y-z);vec2 j=texture(L,q).ba;float b=j.x-j.y*FAT/y,h=c+e*(b-v.x*v.y/max(s,1e-4)*w);w*=max(0.,1.-4.*e*b*c+z*e*e);n=h>0.?sqrt(w/(w+h*h)):2.;}
else n=max(0.,1.+d/m.x);
n=mix(n,max(0.,l+(d-g.w)/m.x*smoothstep(H,.5*H,-g.w)),smoothstep(.1*H,.4*H,-d));v*=n/max(l,1e-4);s=n*n;}
float nv=sqrt(max(0.,1.-s)),i=inversesqrt(16.+dot(u,u))*(1.-2.*nv*nv);vec3 r=vec3(u*i,-4.*i)+2.*nv*v;
// e: 그 방향에 보이는 방과 조명의 번쩍임, f: 무지갯빛 막의 색과 진하기
vec2 q=r.xy*inversesqrt(1.+abs(r.z));vec4 e=texture(V,vec2(q.x*.2451+(r.z<0.?.75:.25),q.y*.4902+.5)),f=texture(O,vec2(nv,nv*1.35+r.x*.45+u.x*.216+u.y*.295))*(.5+.3*K);
vec3 c=e.rgb*(1.-.55*f.a+1.15*f.rgb)+.07*f.rgb;float w=1.-nv;w*=w;c=c*(.45+.55*g.z)+w*w*.3*A1+e.a;
if(nv<.2)c=mix(texture(C,P).rgb,c,smoothstep(0.,.2,nv));o=vec4(c+grain(),1);}`;
const COL=[['#e6e7f5','#a5a8cf'],['#def680','#8fb823'],['#f3f7fa','#9fc7e6'],['#2a40bb','#050a3a']].map(p=>p.map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255)));
const M={ok:false,cv:$('#metal'),host:null,q:1,t:3,kick:0,bass:0,warp:.011,m:[9,9,0],target:null,cols:COL[0].map(c=>[...c]),goal:COL[0],balls:[],u:new Float32Array(64),fields:{},sent:[],last:0,cnt:0,slow:0,late:0,calm:0,hold:6,was:0,from:1,skip:0,gap:20,
 theme(i){this.goal=COL[i];if(still){this.cols=COL[i].map(c=>[...c]);this.draw()}},
 // 그림 장치를 열고 셰이더 번역을 맡긴다. 처음 온 기기에서는 번역에 0.3초쯤 걸리므로, 글꼴 목록을 기다리는 동안 뒤에서 하게 한다
 load(){const g=this.g=this.cv.getContext('webgl2',{antialias:false,alpha:false,depth:false,powerPreference:'high-performance'});if(!g)return;this.fine=g.getExtension('EXT_color_buffer_float');if(!this.fine&&!g.getExtension('EXT_color_buffer_half_float'))return;this.par=g.getExtension('KHR_parallel_shader_compile');this.due=performance.now()+80;
  // 프로그램을 먼저 모두 맡기고 나중에 묻는다. 그래야 나란히 번역된다
  this.P=[[FULL,FIELD],[FULL,BAKE],[CELL,FORM],[FULL,BACK],[FULL,ROOM],[CELL,FLAT],[CELL,FINISH]].map(two=>{const p=g.createProgram(),hs=two.map((s,i)=>{const h=g.createShader(i?g.FRAGMENT_SHADER:g.VERTEX_SHADER);g.shaderSource(h,s);g.compileShader(h);g.attachShader(p,h);return h});g.linkProgram(p);return{p,hs}});g.flush();
  this.cv.addEventListener('webglcontextlost',e=>{e.preventDefault();this.ok=false;this.P=null;svgWord();root.classList.remove('gl');root.classList.add('nogl')});const f=()=>this.warm()||setTimeout(f,8);setTimeout(f,8)},
 // 번역이 끝났으면 그릴 준비를 마친다. 그려도 되면 참. 아직이면 기다리지 않고 거짓을 준다
 warm(){const g=this.g,e=this.par;if(!this.P)return true;
  if(!this.hot){if(e&&!this.P.every(o=>g.getProgramParameter(o.p,e.COMPLETION_STATUS_KHR)))return false;if(!this.init(this.P)){this.P=null;return true}this.hot=true;
   // 번역이 오래 걸린 기기는 첫 그리기 준비도 오래 걸린다. 그동안 화면이 서지 않게, 장치가 다 했다는 신호를 따로 받는다
   if(performance.now()>this.due){this.gate=g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE,0);g.flush()}}
  return!this.gate||g.getSyncParameter(this.gate,g.SYNC_STATUS)===g.SIGNALED},
 init(P){const g=this.g;for(const o of P){if(!g.getProgramParameter(o.p,g.LINK_STATUS)){console.warn(o.hs.map(h=>g.getShaderInfoLog(h)).join('')||g.getProgramInfoLog(o.p));return false}o.u={};for(let i=0,n=g.getProgramParameter(o.p,g.ACTIVE_UNIFORMS);i<n;i++){const a=g.getActiveUniform(o.p,i).name.replace('[0]','');o.u[a]=g.getUniformLocation(o.p,a)}
   // 그림마다 읽는 자리를 정해 두면 그릴 때 다시 묶을 일이 없다
   g.useProgram(o.p);['S','N','L','G','G1','C','D','F','V','O'].forEach((k,i)=>{if(o.u[k])g.uniform1i(o.u[k],i)})}
  [this.pField,this.pBake,this.pForm,this.pBack,this.pRoom,this.pFlat,this.pFin]=P;this.form=[this.tex(3),this.tex(4)];this.back=this.tex(5);this.data=this.tex(6,g.NEAREST);this.raw=this.tex(7,g.NEAREST);this.wall=this.tex(8);this.oil=this.tex(9);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.REPEAT);
  // 무지갯빛 막: 가로는 정면을 보는 정도, 세로는 물결의 위상. 색 셋과 진하기
  {const n=64,d=new Float32Array(n*n*4),ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};for(let j=0,k=0;j<n;j++)for(let i=0;i<n;i++){const x=(i+.5)/n,w=ss(.12,.4,x)*ss(1,.62,x);for(const p of[0,.33,.67])d[k++]=w*(.5+.5*Math.cos(2*Math.PI*((j+.5)/n+p)));d[k++]=w}this.room(9,n,n,'RGBA16F',d)}
  this.fb=[0,1,2,3,4].map(()=>g.createFramebuffer());
  // 여러 장에 한꺼번에 그리지 못하는 기기에서는 대체 그림을 쓴다
  this.room(3,1,1,'RG16F');this.room(4,1,1);this.room(5,1,1);this.into(1,...this.form,this.back);if(g.checkFramebufferStatus(g.FRAMEBUFFER)!==g.FRAMEBUFFER_COMPLETE)return false;
  [this.all,this.some,this.rest]=[0,1,2].map(()=>g.createVertexArray());this.list=new Uint32Array(8*255*32);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,this.list.byteLength,g.DYNAMIC_DRAW);[this.some,this.rest].forEach((v,i)=>{g.bindVertexArray(v);g.enableVertexAttribArray(0);g.vertexAttribIPointer(0,4,g.UNSIGNED_INT,0,i*16*255*32);g.vertexAttribDivisor(0,1)});g.clearColor(0,0,1,9);
  // 장치는 셰이더로 처음 그릴 때 한 번 더 준비한다. 프로그램마다 크기 없는 그림을 하나씩 그려 그 준비를 미리 끝낸다
  const dot=(o,v=this.all)=>{g.useProgram(o.p);g.bindVertexArray(v);g.drawArraysInstanced(v===this.all?g.TRIANGLES:g.TRIANGLE_STRIP,0,v===this.all?3:4,1)};g.viewport(0,0,1,1);dot(this.pBake);this.room(7,1,1,this.fine?'RG32F':'RG16F');this.into(0,this.raw);dot(this.pField);
  this.room(3,1,1);this.into(2,...this.form);dot(this.pForm,this.some);this.into(3,this.back);dot(this.pBack);this.room(8,1,1);this.into(4,this.wall);dot(this.pRoom);g.bindFramebuffer(g.FRAMEBUFFER,null);dot(this.pFlat,this.rest);dot(this.pFin,this.some);return true},
 tex(at,f=this.g.LINEAR){const g=this.g,t=g.createTexture();g.activeTexture(g.TEXTURE0+at);g.bindTexture(g.TEXTURE_2D,t);for(const[k,v]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,f],[g.TEXTURE_MAG_FILTER,f]])g.texParameteri(g.TEXTURE_2D,k,v);return t},
 // at 자리에 묶인 그림의 크기를 정한다
 room(at,w,h,f='RGBA16F',d=null){const g=this.g;g.activeTexture(g.TEXTURE0+at);g.texImage2D(g.TEXTURE_2D,0,g[f],w,h,0,f[2]==='B'?g.RGBA:g.RG,d||f.endsWith('32F')?g.FLOAT:g.HALF_FLOAT,d)},
 into(i,...ts){const g=this.g;g.bindFramebuffer(g.FRAMEBUFFER,this.fb[i]);ts.forEach((t,k)=>g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0+k,g.TEXTURE_2D,t,0));g.drawBuffers(ts.map((_,k)=>g.COLOR_ATTACHMENT0+k));},
 mount(h){if(this.host===h)return;this.host=h;if(this.cv.parentNode!==h)h.prepend(this.cv);this.cv.setAttribute('aria-label',h.id==='top'?'CHROMA 글자 모양으로 흐르는 액체 금속. 화살표 키로 방울을 옮기고 스페이스 키로 흩뜨립니다.':'별과 고리 모양으로 흐르는 액체 금속. 화살표 키로 방울을 옮기고 스페이스 키로 흩뜨립니다.');this.size(true)},
 // 그림판 크기를 바꾸면 내용이 지워지므로 곧바로 한 장을 그려 둔다
 size(force){if(!this.ok||!this.host)return;const g=this.g,b=this.cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,1.75)*this.q,w=Math.round(b.width*d),h=Math.round(b.height*d);if(!w||!h)return;const fresh=force||this.cv.width!==w||this.cv.height!==h;if(this.cv.width!==w||this.cv.height!==h){this.cv.width=w;this.cv.height=h}
  // 본은 작은 화면에서는 제 크기 그대로, 큰 화면에서는 약 65만 점(5K 에서 가로세로 4분의 1). 바탕은 흐린 그림이라 160줄이면 같다
  const gh=w*h<14e5?h:Math.round(Math.sqrt(65e4*h/w)),gw=Math.round(gh*w/h),bw=Math.round(160*w/h),rh=Math.min(400,Math.max(200,Math.round(h*.18)));if(this.gw!==gw||this.gh!==gh||this.bw!==bw||this.rh!==rh){Object.assign(this,{gw,gh,bw,rh});this.room(3,gw,gh);this.room(4,gw,gh);this.room(5,bw,160);this.room(8,rh*2,rh);this.into(2,...this.form);this.into(3,this.back);this.into(4,this.wall)}
  for(const[o,x,y]of[[this.pForm,gw,gh],[this.pBack,bw,160],[this.pRoom,rh*2,rh],[this.pFin,w,h]]){g.useProgram(o.p);g.uniform2f(o.u.Z,x,y)}g.uniform1f(this.pFin.u.H,5/gh);g.uniform2f(this.pFin.u.Y,gw,gh);
  // 아래쪽 안내 띠에 덮이는 줄은 그리지 않는다
  const f=this.host.querySelector('footer');this.cut=f?Math.max(0,Math.floor(f.offsetHeight*h/b.height)-2):0;
  const as=b.width/b.height;if(force||Math.abs(as-(this.as||0))>.002){this.as=as;this.field();this.place()}if(fresh)this.draw()},
 // 글자 거리장은 자리마다 한 번만 굽고, 화면 비율이 그대로면 다시 쓴다
 field(id=this.host.id,as=this.as){const g=this.g,hero=id==='top',o=this.fields[id]??={t:[0,1,2].map(i=>this.tex(i))};o.t.forEach((t,i)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t)});if(o.as!==undefined&&Math.abs(o.as-as)<=.002)return;o.as=as;
  const st=hero?wordStrokes(as):starStrokes(as),seg=[],J=!hero?(as<.8?.05:.13):as<.8?.026:.055;st.forEach((q,i)=>{for(let k=0;k<q.length-1;k++)seg.push(...q[k],i,...q[k+1],i)});const n=seg.length/8,E=[as*1.2,1.2],w=1024,h=Math.min(2048,Math.round(w*E[1]/E[0]));
  this.room(6,2,n,'RGBA32F',new Float32Array(seg));this.room(7,w,h,this.fine?'RG32F':'RG16F');['RG16F','RGBA16F','RGBA16F'].forEach((f,i)=>this.room(i,w,h,f));g.bindVertexArray(this.all);
  g.viewport(0,0,w,h);this.into(0,this.raw);g.useProgram(this.pField.p);const u=this.pField.u;g.uniform1i(u.N,n);g.uniform2f(u.E,...E);g.uniform2f(u.Z,w,h);g.uniform1f(u.J,J);g.drawArrays(g.TRIANGLES,0,3);
  this.into(1,...o.t);g.useProgram(this.pBake.p);g.uniform2f(this.pBake.u.E,...E);g.drawArrays(g.TRIANGLES,0,3);
  // 칸마다 글자까지의 거리(셰이더와 같은 식을 칸 한가운데에서). 획은 네 점마다 짚어도 오차가 여유보다 작다
  const gy=32,gx=Math.min(255,Math.max(8,Math.round(as*gy))),N=gx*gy,far=new Float32Array(N).fill(9),cur=new Float32Array(N),len=new Float32Array(N),sx=2*as/gx,sy=2/gy,R=.5,cell=(v,s,z,n)=>Math.min(n-1,Math.max(0,Math.floor((v+z)/s)));
  for(let c=0;c<N;c++){const x=-as+(c%gx+.5)*sx,y=-1+(Math.floor(c/gx)+.5)*sy;len[c]=Math.sqrt(x*x+y*y)}
  for(const q of st){cur.fill(9);const last=q.length-1;for(let k=0;k<last;k+=4){const a=q[k],b=q[Math.min(last,k+4)],ax=a[0],ay=a[1],ar=a[2],vx=b[0]-ax,vy=b[1]-ay,vr=b[2]-ar,l=Math.max(vx*vx+vy*vy,1e-7),i0=cell(Math.min(ax,b[0])-R,sx,as,gx),i1=cell(Math.max(ax,b[0])+R,sx,as,gx),j1=cell(Math.max(ay,b[1])+R,sy,1,gy);
    for(let j=cell(Math.min(ay,b[1])-R,sy,1,gy);j<=j1;j++)for(let i=i0,c=j*gx+i0;i<=i1;i++,c++){const x=-as+(i+.5)*sx-ax,y=-1+(j+.5)*sy-ay,t=Math.min(1,Math.max(0,(x*vx+y*vy)/l)),X=x-vx*t,Y=y-vy*t,d=Math.sqrt(X*X+Y*Y)-ar-vr*t;if(d<cur[c])cur[c]=d}}
   for(let c=0;c<N;c++){const h=Math.min(1,Math.max(0,.5+.5*(far[c]-cur[c])/J));far[c]+=(cur[c]-far[c])*h-J*h*(1-h)}}
  Object.assign(o,{gx,gy,far,len,n:new Uint32Array(N),a:new Uint32Array(N),b:new Uint32Array(N),ball:new Float32Array(N)})},
 // 이번 장에 금속이 걸칠 수 있는 칸을 고르고, 칸마다 가까운 방울의 번호를 적는다
 pick(){const{far,len,n,a,b,ball,gx,gy}=this.fields[this.host.id],as=this.as,L=this.list,sx=2*as/gx,sy=2/gy,hd=Math.hypot(sx,sy)/2,k=1+this.kick*.2,[mx,my,mz]=this.m,rim=hd*1.2+10/this.gh,lim=rim+2.4*this.warp+.03*this.kick+.01;let c=0,z=0;n.fill(0);a.fill(0);b.fill(0);ball.fill(9);
  this.balls.forEach((o,i)=>{const r=o.r*k,q=r+.33+hd+.028*(Math.hypot(o.x,o.y)+.6),i0=Math.max(0,Math.floor((o.x-q+as)/sx)),i1=Math.min(gx-1,Math.floor((o.x+q+as)/sx)),j1=Math.min(gy-1,Math.floor((o.y+q+1)/sy));for(let j=Math.max(0,Math.floor((o.y-q+1)/sy));j<=j1;j++)for(let x=i0;x<=i1;x++){const dx=-as+(x+.5)*sx-o.x,dy=-1+(j+.5)*sy-o.y,d=Math.sqrt(dx*dx+dy*dy);if(d>q)continue;c=j*gx+x;if(n[c]<8)a[c]|=i<<4*n[c];else b[c]|=i<<4*n[c]-32;n[c]++;if(d-r<ball[c])ball[c]=d-r}});
  // 이웃한 칸은 한 줄로 묶는다. 금속이 없는 칸은 목록의 뒤쪽 절반에 모은다
  let y=4*255*32,p=-1,o=-1;for(let j=c=0;j<gy;j++,p=o=-1)for(let i=0;i<gx;i++,c++){let e=.028*len[c],on=ball[c]<=rim+e+.055;if(!on){e+=lim+(n[c]?.055:0);if(mz>.001){const x=-as+(i+.5)*sx-mx,y=-1+(j+.5)*sy-my;if(x*x+y*y<.64)e+=.115*mz}on=far[c]<=e}
   if(!on){p=-1;if(o<0){o=y;L[y++]=i|j<<8;y+=3}L[o]+=65536}else{o=-1;if(p<0||L[p+1]!==n[c]||L[p+2]!==a[c]||L[p+3]!==b[c]){p=z;L[z++]=i|j<<8;L[z++]=n[c];L[z++]=a[c];L[z++]=b[c]}L[p]+=65536}}
  this.n=z/4;this.r=(y-4*255*32)/4},
 place(){const as=this.as,hero=this.host.id==='top',H=as<.8?(hero?[[.47,.9,.0],[-.45,.43,.045],[.02,1.05,.02],[.1,-.05,.018],[-.38,-.04,.022],[.44,.43,.022],[-.2,.42,.03],[.26,-.05,.018]]:[[as,.93,.07],[-as*.95,.3,.035],[as*.8,.62,.02],[-as,-.1,.03],[as*.3,.6,.012],[-as*.4,.36,.018],[as*.5,.34,.014],[-as*.6,.57,.016]])
   :(hero?[[as*.3,1.07,.16],[-as*1.01,-.42,.12],[-as*.645,.8,.032],[as*.2,-.36,.07],[as*.06,-.5,.03],[-as*.2,-.34,.045],[as*.62,.84,.035],[-as*.72,-.3,.035]]:[[as*.93,.84,.16],[-as*.92,.8,.09],[-as*.42,.55,.05],[as*.36,-.24,.09],[as*.44,.42,.04],[-as*.62,.3,.08],[as*.3,-.5,.035],[-as*.5,.12,.03]]);
  this.balls=H.map((b,i)=>({h:b,x:b[0],y:b[1],z:(i%3-1)*.06,vx:0,vy:0,r:b[2]}));for(let i=0;i<4;i++)this.balls.push({f:i+1,x:0,y:-2,z:.05,vx:0,vy:0,r:[.085,.055,.04,.028][i]*(as<.8?(hero?.6:.35):1)})},
 to(e){const b=this.cv.getBoundingClientRect();return[(e.clientX-b.left-b.width/2)/b.height*2,-(e.clientY-b.top-b.height/2)/b.height*2]},
 splash(x=0,y=.25,p=1){this.burst=1;for(const b of this.balls){const dx=b.x-x,dy=b.y-y,l=Math.hypot(dx,dy)+.15;b.vx+=dx/l*p*(2+Math.random()*2.4);b.vy+=dy/l*p*(2+Math.random()*2.4)}this.warp=.05;if(still){this.step(.05);this.draw()}else wake()},
 step(dt){this.t+=dt;const k=1-Math.exp(-dt*3);this.cols.forEach((c,i)=>c.forEach((v,j)=>c[j]+=(this.goal[i][j]-v)*k));this.warp+=((.009+this.bass*.018)-this.warp)*(1-Math.exp(-dt*2.2));
  const tg=this.target,m=this.m;if(tg){const sp=Math.hypot(tg[0]-m[0],tg[1]-m[1]);if(m[0]>8){m[0]=tg[0];m[1]=tg[1];this.balls.forEach(b=>{if(b.f){b.x=tg[0];b.y=tg[1]-.1}})}const a=1-Math.exp(-dt*11);m[0]+=(tg[0]-m[0])*a;m[1]+=(tg[1]-m[1])*a;m[2]+=(Math.min(.6,.3+sp*3)-m[2])*(1-Math.exp(-dt*5))}else m[2]*=Math.exp(-dt*3);
  this.balls.forEach((b,i)=>{let gx,gy,s=9,d=2.6;if(b.f){if(tg){const an=this.t*(1.2-b.f*.15)+b.f*2.1,o=b.f===1?0:.07*b.f;gx=tg[0]+Math.cos(an)*o;gy=tg[1]+Math.sin(an)*o;s=150/b.f;d=13/Math.sqrt(b.f)}else{gx=b.x;gy=-1.6;s=2}}
   else{gx=b.h[0]+.07*Math.sin(this.t*.35+i*2.3);gy=b.h[1]+.06*Math.sin(this.t*.43+i*1.7);if(tg&&i>1){const dx=tg[0]-b.x,dy=tg[1]-b.y,q=Math.exp(-(dx*dx+dy*dy)*7);gx+=dx*q*1.3;gy+=dy*q*1.3}}
   const h=Math.min(dt,.033);b.vx+=((gx-b.x)*s-b.vx*d)*h;b.vy+=((gy-b.y)*s-b.vy*d)*h;b.x+=b.vx*h;b.y+=b.vy*h;
   if((!b.f||tg)&&this.as<.8&&this.host.id==='top'&&b.y<-.05){b.y=-.05;b.vy=Math.abs(b.vy)*.4}})}, // 모바일: 소개 글 뒤로 내려가지 않게
 beat(){for(const b of this.balls)if(!b.f){const l=Math.hypot(b.x,b.y-.2)+.2;b.vx+=b.x/l*.28;b.vy+=(b.y-.2)/l*.28}},
 // 그림을 준비하고(ready) 화면에 내는(show) 일을 나눈다. 돌아가는 동안에는 지난 장에 준비한 것을 먼저 내고 다음 장을 준비한다.
 // 한 장 안에서 준비를 먼저 하면 브라우저가 화면만 한 그림판을 한 번 더 지우고 읽어, 그것만으로 그래픽 시간이 크게 는다
 draw(){this.ready(true);this.show()},
 ready(all){if(!this.ok||!this.host||!this.balls.length)return;const g=this.g,u=this.u,k=1+this.kick*.2,f=this.fields[this.host.id];
  this.balls.forEach((b,i)=>{i*=4;u[i]=b.x;u[i+1]=b.y;u[i+2]=b.z;u[i+3]=b.r*k});u.set(this.m,48);u[51]=this.t;u.set(this.cols[0],52);u[55]=this.kick;u.set(this.cols[1],56);u[59]=this.warp;u[60]=this.as*1.2;u[61]=1.2;u[62]=this.cv.width/this.cv.height;u[63]=1;
  this.pick();const into=(i,w,h,o)=>{g.bindFramebuffer(g.FRAMEBUFFER,this.fb[i]);g.viewport(0,0,w,h);g.useProgram(o.p);g.uniform4fv(o.u.U,u)};g.bufferSubData(g.ARRAY_BUFFER,0,this.list,0,this.n*4);g.bufferSubData(g.ARRAY_BUFFER,16*255*32,this.list,4*255*32,this.r*4);g.bindVertexArray(this.some);
  into(2,this.gw,this.gh,this.pForm);g.uniform2f(this.pForm.u.R,f.gx,f.gy);g.clear(g.COLOR_BUFFER_BIT);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,this.n);
  // 방과 바탕은 아주 천천히 변하므로 번갈아 한 장씩 새로 그린다. 방울이 빨리 움직일 때는 그림자가 늦지 않게 바탕을 매번 그린다
  const odd=this.odd=!this.odd;g.bindVertexArray(this.all);if(all||odd||this.kick>.01||this.balls.some(b=>b.vx*b.vx+b.vy*b.vy>.02)){into(3,this.bw,160,this.pBack);g.drawArrays(g.TRIANGLES,0,3)}if(all||!odd){into(4,this.rh*2,this.rh,this.pRoom);g.drawArrays(g.TRIANGLES,0,3)}
  g.useProgram(this.pFin.p);g.uniform4fv(this.pFin.u.U,u);g.uniform2f(this.pFin.u.R,f.gx,f.gy);g.useProgram(this.pFlat.p);g.uniform2f(this.pFlat.u.R,f.gx,f.gy)},
 show(){if(!this.ok||!this.n)return;const g=this.g,W=this.cv.width,H=this.cv.height;g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,W,H);if(this.cut){g.enable(g.SCISSOR_TEST);g.scissor(0,this.cut,W,H-this.cut)}
  g.useProgram(this.pFlat.p);g.bindVertexArray(this.rest);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,this.r);g.useProgram(this.pFin.p);g.bindVertexArray(this.some);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,this.n);g.disable(g.SCISSOR_TEST)},
 // 한 장 나아간다. 그래픽 장치가 두 장 넘게 밀려 있으면 쌓지 않고 건너뛴다
 frame(ts){const g=this.g,q=this.sent;while(q.length&&g.getSyncParameter(q[0],g.SYNC_STATUS)===g.SIGNALED)g.deleteSync(q.shift());const late=q.length>0;if(q.length>1){if(ts-this.last<250)return;while(q.length)g.deleteSync(q.pop())}
  const raw=this.last?ts-this.last:16.7;this.last=ts;this.show();this.step(Math.min(.05,raw/1000));this.ready();q.push(g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE,0));
  // 40장마다 돌아본다. 장치가 밀려 초당 40장도 못 낼 때만 화질을 낮추고, 낮춰도 빨라지지 않으면 다른 앱 탓이니 되돌려 한참 둔다. 여유가 이어지면 다시 올린다
  if(raw>250)return;this.slow+=raw;this.late+=late;if(++this.cnt<40)return;const ms=this.slow/40,n=this.late,v=this.q;this.cnt=this.slow=this.late=0;this.calm=n?0:this.calm+1;
  if(this.was){if(ms>this.was*.85){this.q=this.from;this.skip=this.gap*=2}this.was=0}else if(this.skip)this.skip--;else if(ms>24&&n>30&&v>.5){this.was=ms;this.from=v;this.q=Math.max(.5,v*.67);this.hold*=2}else if(v<1&&this.calm>this.hold){this.q=Math.min(1,v/.67);this.calm=0}
  if(v!==this.q)this.size()}};
M.load();
{const c=M.cv,far=()=>{M.target=null};addEventListener('pointermove',e=>{if(!M.host||still||e.target.closest?.('.win,.intro,.top'))return;const p=M.to(e);M.target=Math.abs(p[1])<1.05?p:null;},{passive:true});root.addEventListener('pointerleave',far);
 c.addEventListener('pointerdown',e=>{if(e.button)return;const p=M.to(e);if(!still)M.target=p;M.splash(p[0],p[1],.7)});c.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')setTimeout(far,900)});c.addEventListener('blur',far);
 c.addEventListener('keydown',e=>{if(!M.host)return;const d={ArrowLeft:[-.14,0],ArrowRight:[.14,0],ArrowUp:[0,.14],ArrowDown:[0,-.14]}[e.key];if(d){const t=M.target||[0,.2];M.target=[Math.max(-M.as,Math.min(M.as,t[0]+d[0])),Math.max(-.95,Math.min(.95,t[1]+d[1]))];if(still){for(let i=0;i<40;i++)M.step(.03);M.draw()}}else if(e.key===' '||e.key==='Enter')M.splash(...(M.target||[0,.2]));else return;e.preventDefault()})}
$('#splash').onclick=()=>M.splash(0,.22,1.2);
let rs=0;addEventListener('resize',()=>{cancelAnimationFrame(rs);rs=requestAnimationFrame(()=>{if(root.classList.contains('nogl'))svgWord();M.size();wake()})});

/* ───── 한 박자로 도는 루프: 보일 때만 그린다 ───── */
let vis=null,raf=0,lastTick=0,kickAt=-9,lastClock=0;
// heroIn 은 맞닿기만 해도 참(떠 있는 재생 막대가 쓴다), vis 는 한 줄이라도 정말 보일 때만
const io=new IntersectionObserver(es=>{for(const e of es){if(e.target.id==='top')heroIn=e.isIntersecting;e.target.vis=e.intersectionRatio>0}vis=$('#top').vis?$('#top'):$('#news').vis?$('#news'):null;if(vis&&M.ok){M.mount(vis);if(still)M.draw()}dock();wake()},{threshold:[0,1e-6]});
// 금속이 어디에도 보이지 않을 때 다음 자리로 미리 옮겨 한 장 그려 둔다. 보이기 시작한 뒤에 옮기면 그 순간 화면이 걸린다
const soon=new IntersectionObserver(es=>{if(!vis&&M.ok)for(const e of es)if(e.isIntersecting)M.mount(e.target)},{rootMargin:'70% 0px'});
// 크롬은 마우스가 들어온 뒤 배치가 처음 바뀔 때 창 서버에 이어지느라 20-40ms 를 한 번 쓴다. 스크롤하거나 재생을 누른 순간에 걸리지 않게, 마우스가 처음 쉴 때 글자 하나를 그대로 다시 써서 미리 치른다
{let t=0;const rest=e=>{if(e.pointerType!=='mouse')return;clearTimeout(t);t=setTimeout(()=>{removeEventListener('pointermove',rest);const q=$('#plen');q.textContent=q.textContent},90)};addEventListener('pointermove',rest)}
function wake(){if(!raf&&(S.on||vis&&!still)){lastTick=M.last=0;raf=requestAnimationFrame(loop)}}
function loop(ts){raf=0;const n=lastTick?Math.min(3,(ts-lastTick)/16.7):1;lastTick=ts; // n: 60분의 1초를 1로 본 지난 시간
 if(S.on){const t=S.ctx.currentTime;S.an.getFloatTimeDomainData(S.wave);let r=0;for(const v of S.wave)r+=v*v;r=Math.sqrt(r/1024);$('#player').dataset.level=r.toFixed(4);S.an.getByteFrequencyData(S.freq);let lo=0;for(let i=1;i<5;i++)lo+=S.freq[i];M.bass+=(lo/1020-M.bass)*(1-.75**n);const ks=S.syn?.kicks||[];while(ks.length&&ks[0]<=t){kickAt=ks.shift();if(!still)M.beat()}M.kick=still?0:Math.exp(-(t-kickAt)*7.5)*(t>=kickAt?1:0);if(ts-lastClock>50){lastClock=ts;if(!spinning)clock();spectrum()}}
 else{M.kick*=.9**n;M.bass*=.94**n;tell('#player','data-level','0')}
 if(vis&&M.ok&&!still)M.frame(ts);
 if(!S.on)spectrum(true);if(!raf&&(S.on||vis&&!still))raf=requestAnimationFrame(loop)}
const sx=$('#spec').getContext('2d'),peak=new Float32Array(28);let specIdle=false;
function spectrum(idle){if(idle&&specIdle)return;specIdle=!!idle;const w=440,h=68;sx.clearRect(0,0,w,h);for(let i=0;i<28;i++){const a=Math.floor(1.5*1.19**i),b=Math.max(a+1,Math.floor(1.5*1.19**(i+1)));let v=0;if(!idle&&!still)for(let k=a;k<b;k++)v=Math.max(v,S.freq[Math.min(511,k)]/255);peak[i]=idle?0:Math.max(v,peak[i]-.022);const x=i*15.8,bh=Math.max(3,v*(h-8));sx.fillStyle='#aeb2e6';sx.fillRect(x,h-bh,11,bh);sx.fillStyle='#c6f135';if(peak[i]>.05)sx.fillRect(x,h-6-peak[i]*(h-8),11,3)}}

/* ───── 공연 ───── */
const GIGS=[['2027-01-16','서울 문래동','철문 스튜디오','녹는 날개 처음부터 끝까지','유리비, 펄스모노',33000],['2027-01-30','부산 영도','부두 창고 4동','밤 버전만 트는 밤','매듭반',28000],['2027-02-13','대구 북성로','공구상가 2층','솜사탕전화 첫 단독','솜사탕전화',30000,1],['2027-02-20','광주 양림동','언덕 극장','라임 별 라이브','펄스모노, 유리비',28000],['2027-03-06','서울 문래동','철문 스튜디오','넉 장 전부','네 팀 모두',44000]];
const date=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};let mine=store.get('seats',[]);mine=Array.isArray(mine)?[...new Set(mine)].filter(i=>Number.isInteger(i)&&GIGS[i]&&!GIGS[i][6]):[];
$('#gigs').innerHTML=GIGS.map((g,i)=>{const d=date(g[0]);return`<li class="gig" data-i="${i}" style="--o:${i/4}"><time datetime="${g[0]}">${d.getMonth()+1}.${d.getDate()} ${'일월화수목금토'[d.getDay()]}</time><div><h3>${g[3]}</h3><p>${g[1]} ${g[2]}, ${g[4]}</p></div><span class="won">${won(g[5])}</span>${g[6]?'<button type="button" disabled>매진</button>':'<button type="button"></button>'}</li>`}).join('');
function seats(){$$('.gig').forEach((li,i)=>{const on=mine.includes(i),b=li.querySelector('button');li.classList.toggle('on',on);if(b.disabled)return;b.textContent=on?'취소하기':'자리 맡기';b.setAttribute('aria-label',`${GIGS[i][3]} ${b.textContent}`)});
 $('#mine').innerHTML=mine.length?`<ul style="list-style:none;padding:0">${mine.map(i=>{const d=date(GIGS[i][0]);return`<li><span>${GIGS[i][3]}</span><span>${d.getMonth()+1}.${d.getDate()}</span></li>`}).join('')}</ul><p class="sum"><span>${mine.length}자리</span><span>${won(mine.reduce((a,i)=>a+GIGS[i][5],0))}</span></p>`:'<p>아직 맡은 자리가 없습니다. 자리를 맡아 두면 여기에 모이고, 입장료는 공연장 입구에서 냅니다.</p>'}
$$('.gig button:not(:disabled)').forEach(b=>b.onclick=()=>{const i=+b.closest('li').dataset.i;mine=mine.includes(i)?mine.filter(x=>x!==i):[...mine,i].sort();store.set('seats',mine);seats()});seats();

/* ───── 소식 ───── */
const MAIL=/^[\p{L}\p{N}_%+'-]+(\.[\p{L}\p{N}_%+'-]+)*@([\p{L}\p{N}]([\p{L}\p{N}-]*[\p{L}\p{N}])?\.)+(\p{L}{2,}|xn--[a-z\d-]*[a-z\d])$/iu,KINDS=$$('[name=k]').map(x=>x.value);
function signed(o,focus){$('#form').hidden=!!o;$('#signed').hidden=!o;if(!o)return;$('#signed').innerHTML='<strong></strong><p></p><button type="button" class="pill" style="display:inline-block">신청 취소</button>';$('#signed strong').textContent=o.mail;$('#signed p').textContent=`이 주소로 ${o.k.join(', ')} 소식을 보냅니다.`;$('#signed button').onclick=()=>{store.del('mail');signed(null);$('#mail').focus()};if(focus)$('#signed').focus()}
$('#form').onsubmit=e=>{e.preventDefault();const mail=$('#mail').value.trim(),k=$$('[name=k]:checked').map(x=>x.value),bad=!mail?'이메일을 입력해 주세요.':!MAIL.test(mail)?'이메일 주소를 다시 확인해 주세요. 예: you@example.com':'';$('#e1').textContent=bad;$('#mail').setAttribute('aria-invalid',!!bad);$('#e2').textContent=k.length?'':'받을 소식을 하나 이상 골라 주세요.';if(bad)return $('#mail').focus();if(!k.length)return $('[name=k]').focus();const o={mail,k};store.set('mail',o);signed(o,true);M.splash(M.as<.8?.05:-M.as*.3,.3,1.4)};
{const o=store.get('mail',null);const k=Array.isArray(o?.k)?o.k.filter(x=>KINDS.includes(x)):[];signed(typeof o?.mail==='string'&&MAIL.test(o.mail)&&k.length?{mail:o.mail,k}:null)}
paint();theme();spectrum(true);

/* ───── 시작: 모양(style.css 와 글꼴 목록)이 다 온 뒤 index.html 이 부른다. 크기를 재는 일은 모두 여기서 한다 ───── */
export function begin(){if(begin.on)return;begin.on=true;
 fit();new ResizeObserver(fit).observe($('#player'));
 const go=()=>{if(M.P){M.ok=true;M.mount(vis||$('#top'));root.classList.add('gl')}else{svgWord();root.classList.add('nogl')}
  idle(()=>{const b=$('#news').getBoundingClientRect();if(M.ok&&b.height){M.field('news',b.width/b.height);M.field()}})}; // 아래쪽 별 모양도 한가할 때 미리 굽는다
 // 와 본 기기는 번역이 금방 끝나므로 잠깐 기다려 첫 화면부터 금속을 보인다. 처음 온 기기에서는 글과 플레이어를 먼저 보이고 금속은 되는 대로 올린다
 while(!M.warm()&&performance.now()<M.due);const f=()=>M.warm()?go():requestAnimationFrame(f);f();
 io.observe($('#top'));io.observe($('#news'));soon.observe($('#top'));soon.observe($('#news'));new ResizeObserver(()=>M.size()).observe($('footer'))}
addEventListener('load',begin); // 부르는 줄이 막히거나 빠진 때에도 다 열리면 시작한다

