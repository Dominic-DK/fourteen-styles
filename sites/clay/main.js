const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,small=matchMedia('(max-width:800px),(max-aspect-ratio:1/1)');
const rnd=n=>Math.floor(Math.random()*n),pick=a=>a[rnd(a.length)],mix=a=>{a=[...a];for(let i=a.length;i>1;){const j=rnd(i--);[a[i],a[j]]=[a[j],a[i]]}return a};
const CNT=['영','하나','둘','셋','넷','다섯','여섯','일곱','여덟','아홉','열'],OF=['영','한','두','세','네','다섯','여섯','일곱','여덟','아홉','열'];
const HUE=['#fff0e2','#f4736b','#f9b045','#6fb2ec','#7ccb86','#f590b6','#ab90e8','#ffd95c','#5fcdc6','#f58f63','#f4a3d0'];
const idle=f=>window.requestIdleCallback?requestIdleCallback(f,{timeout:1200}):setTimeout(f,60),later=f=>document.readyState==='complete'?idle(f):addEventListener('load',()=>idle(f),{once:true}); // 한가할 때, 다 열린 뒤 한가할 때
const load=(k,d)=>{try{return{...d,...JSON.parse(localStorage.getItem(k))}}catch{return d}};
const S=load('mongle',{count:0,gather:0,order:0,pair:0,range:9,sound:true}),fix=()=>{for(const g of['count','gather','order','pair'])if(!Number.isSafeInteger(S[g])||S[g]<0)S[g]=0;if(S.range!==5)S.range=9;S.sound=S.sound!==false},save=()=>{try{localStorage.setItem('mongle',JSON.stringify(S))}catch{}};

fix();
/* 소리: 모두 WebAudio 로 만든다. 수는 기기에 한국어 목소리가 있으면 읽어 준다. */
let ac;const wake=()=>{if(!S.sound)return;ac??=new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()};addEventListener('pointerdown',wake,true);addEventListener('keydown',wake,true);
// 소리 장치를 처음 여는 데 0.1초 넘게 걸려 첫 손길에 화면이 멈췄다. 장치 목록을 한 번 물어 뒤에서 미리 깨운다(허락 창은 뜨지 않고 목록은 쓰지 않는다)
later(()=>navigator.mediaDevices?.enumerateDevices?.().catch(()=>{}));
function tone(f,t=0,d=.18,{to=f,type='sine',v=.22}={}){if(!ac||!S.sound)return;const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(to,n+d*.7);g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(v,n+.008);g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g).connect(ac.destination);o.start(n);o.stop(n+d+.02)}
const SC=[262,294,330,392,440,523,587,659,784,880,1047],snd={squish:()=>tone(210,0,.14,{to:95,v:.2}),plop:n=>{tone(420,0,.12,{to:130,v:.2});tone(SC[n]||523,.06,.34,{v:.16});tone((SC[n]||523)*3.98,.06,.09,{v:.04})},no:()=>{tone(200,0,.16,{to:150,type:'triangle'});tone(160,.13,.2,{to:110,type:'triangle'})},yes:()=>[523,659,784,1047].forEach((f,i)=>{tone(f,i*.09,.45,{v:.15});tone(f*4,i*.09,.08,{v:.03})}),flip:()=>tone(300,0,.09,{to:520,v:.12})};
function speak(t){if(!S.sound||!ac||!window.speechSynthesis)return;const v=speechSynthesis.getVoices().find(v=>v.lang.startsWith('ko'));if(!v)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.voice=v;u.lang='ko-KR';u.pitch=1.25;u.rate=.92;speechSynthesis.speak(u)}
const sb=$('#snd'),paintSnd=()=>sb.setAttribute('aria-pressed',S.sound);sb.onclick=()=>{S.sound=!S.sound;save();paintSnd();if(S.sound){wake();snd.plop(5)}else window.speechSynthesis?.cancel()};paintSnd();

/* 말랑한 몸: 자리와 눌림을 용수철로 푼다 */
const bodies=new WeakMap(),live=new Set();let raf=0,last=0;
function body(el){let b=bodies.get(el);if(!b){b={el,x:0,y:0,tx:0,ty:0,vx:0,vy:0,q:0,vq:0,tq:0,r:0,tr:0,vr:0,s:1,ts:1,hop:null,go(){live.add(b);if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}},draw(){el.style.transform=`translate(${b.x.toFixed(1)}px,${b.y.toFixed(1)}px) rotate(${b.r.toFixed(2)}deg) scale(${(b.s*(1+b.q*.55)).toFixed(3)},${(b.s*(1-b.q)).toFixed(3)})`},put(x,y){if(b.hop){const{cb}=b.hop;b.hop=null;b.s=b.ts;b.r=0;b.go();cb?.()}b.x=b.tx=x;b.y=b.ty=y;b.vx=b.vy=0;b.draw()},poke(v=5){if(!still){b.vq+=v;b.go()}}};bodies.set(el,b)}return b}
function tick(n){const dt=Math.min(.032,(n-last)/1000||.016);last=n;for(const b of live){const sub=2,h=dt/sub;
 if(b.hop){const p=b.hop;p.t+=dt/p.d;const t=Math.min(1,p.t),e=t*(.6+.4*t);b.x=p.x+(p.tx-p.x)*e;b.y=p.y+(p.ty-p.y)*e-p.h*4*t*(1-t);b.r=p.spin*Math.sin(t*Math.PI);b.s=p.s+(b.ts-p.s)*t;b.q=-.1*Math.sin(t*Math.PI);if(t>=1){b.hop=null;b.tx=b.x=p.tx;b.ty=b.y=p.ty;b.vx=b.vy=0;b.s=b.ts;b.r=0;b.vq=5.5;p.cb?.()}}
 else for(let i=0;i<sub;i++){b.vx+=((b.tx-b.x)*260-b.vx*24)*h;b.vy+=((b.ty-b.y)*260-b.vy*24)*h;b.x+=b.vx*h;b.y+=b.vy*h;b.vq+=((b.tq-b.q)*420-b.vq*11)*h;b.q=Math.max(-.3,Math.min(.42,b.q+b.vq*h));b.vr+=((b.tr-b.r)*180-b.vr*14)*h;b.r+=b.vr*h;b.s+=(b.ts-b.s)*Math.min(1,h*16)}
 b.draw();if(!b.hop&&!b.held&&Math.abs(b.tx-b.x)+Math.abs(b.ty-b.y)<.2&&Math.abs(b.q-b.tq)<.002&&Math.abs(b.vq)<.02&&Math.abs(b.r-b.tr)<.03&&Math.abs(b.s-b.ts)<.003){b.x=b.tx;b.y=b.ty;b.q=b.tq;b.r=b.tr;b.s=b.ts;b.vx=b.vy=b.vq=b.vr=0;b.draw();live.delete(b)}}
 raf=live.size?requestAnimationFrame(tick):0}
function hop(b,x,y,o={},cb){b.ts=o.s??b.ts;if(still){b.x=b.tx=x;b.y=b.ty=y;b.s=b.ts;b.draw();cb?.();return}b.hop={t:0,d:o.d||.42,x:b.x,y:b.y,tx:x,ty:y,h:o.h??90,s:b.s,spin:o.spin??12,cb};b.tx=x;b.ty=y;b.go()}
addEventListener('pointerdown',e=>{const el=e.target.closest('[data-soft]');if(!el)return;const b=body(el);b.tq=.2;b.go();if(!el.matches('.clay'))snd.squish();const up=()=>{b.tq=0;b.go();removeEventListener('pointerup',up);removeEventListener('pointercancel',up)};addEventListener('pointerup',up);addEventListener('pointercancel',up)});
$$('.animal,.sign button').forEach(el=>el.addEventListener('click',e=>{if(!e.detail){snd.squish();body(el).poke(6)}}));

function crumbs(sec,x,y,n=18){if(still)return;for(let i=0;i<n;i++){const d=document.createElement('i'),z=10+rnd(20);d.className='crumb';d.style.cssText=`width:${z}px;height:${z*.9}px;--c:${HUE[1+rnd(9)]}`;sec.append(d);const a=-Math.PI*Math.random(),v=130+rnd(260),dx=Math.cos(a)*v,dy=Math.sin(a)*v;d.animate([0,.25,.5,.75,1].map(t=>({transform:`translate(${x+dx*t*1.5}px,${y+dy*t*1.7+620*t*t}px) rotate(${t*400}deg)`,opacity:t>.9?0:1})),{duration:950+rnd(350),easing:'linear'}).onfinish=()=>d.remove()}}
function say(sec,t,v){$('.say',sec).textContent=t;if(v!==false)speak(v||t)}
function star(g,sec,el){S[g]++;save();snd.yes();const r=el.getBoundingClientRect(),o=sec.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height*.3;crumbs(sec,x-o.left,y-o.top,24);$('.next',sec).hidden=false;
 const f=new Image;f.src='img/star.webp';f.alt='';f.className='fly';if(still){paintStars();return}document.body.append(f);const t=$('.stars img').getBoundingClientRect();f.animate([{transform:`translate(${x-45}px,${y-45}px) scale(0) rotate(-90deg)`},{transform:`translate(${x-45}px,${y-120}px) scale(1.7) rotate(10deg)`,offset:.35,easing:'cubic-bezier(.6,0,.8,.4)'},{transform:`translate(${t.left-26}px,${t.top-26}px) scale(.42) rotate(200deg)`}],{duration:1100,easing:'cubic-bezier(.2,.9,.3,1.2)'}).onfinish=()=>{f.remove();paintStars();$('.stars img').animate([{scale:1},{scale:1.5},{scale:1}],{duration:320})}}
function paintStars(){const G=['count','gather','order','pair'],n=G.reduce((a,g)=>a+S[g],0);$('#total').textContent=small.matches&&n>999?'999+':n;$('.stars').setAttribute('aria-label',`모은 별 ${n}개 보기`);$('#starsay').textContent=n?`모두 ${n}개 모았어. 동물을 누르면 그 놀이로 가.`:'아직 별이 없어. 동물을 누르면 그 놀이로 가.';
 for(const g of G){const li=$(`[data-g=${g}]`);$('b',li).textContent=S[g];const m=small.matches?2:3;if(S[g]>m){ // 탑이 다 차면 열 개짜리 별 더미로 바꿔 계속 쌓는다
   const u=small.matches?'6.6px':'var(--v)';$('.tower',li).innerHTML=Array.from({length:10},(_,i)=>{const r=i<4?0:i<7?1:i<9?2:3,c=i-[0,4,7,9][r]-(3-r)/2;return`<img src="img/star.webp" alt="" class="heap${i<S[g]?'':' dent'}" style="bottom:calc(${3.9*r-1}*${u});transform:translateX(${c*88}%) rotate(${[-7,9,-4,11,6,-9,8,-5,7,-3][i]}deg)">`}).join('');continue}
  $('.tower',li).innerHTML=Array.from({length:m},(_,i)=>`<img src="img/star.webp" alt="" class="${i<S[g]?'':'dent'}" style="bottom:calc(${(small.matches?40:5.7)*i-(small.matches?8:1.4)}*${small.matches?'1px':'var(--v)'});transform:translateX(${[0,9,-8,5][i]}%) rotate(${[-6,12,-14,8][i]}deg)">`).join('')}}

/* ---------- 1 세기 ---------- */
{const sec=$('#count'),box=$('.fruits',sec),num=$('.numeral',sec),btn=$('.done',sec),bowl=$('.bowl',sec),ani=$('.animal',sec);
const F={apple:['사과','야','가'],strawberry:['딸기','야','가'],tangerine:['귤','이야','이'],pear:['배','야','가'],blueberry:['블루베리','야','가'],banana:['바나나','야','가']};
const WHO=[['bear','곰','mint'],['rabbit','토끼','butter'],['chick','병아리','rose']];
const HOME=[[3,76.5],[7.5,87],[22.5,77],[27,87.5],[1.5,96.5],[17,86],[70.5,82],[31,97],[12.5,76],[12,97],[68.5,97],[21.5,96.5]],HM=[[3,74],[22,71.5],[41,75],[60,72],[79,74.5],[5,84.5],[24,82],[43,85.5],[62,82.5],[80,85],[81,64],[1,64]];
const SLOT=[[.42,.27],[.58,.28],[.28,.22],[.73,.22],[.5,.12],[.35,.08],[.66,.08],[.43,-.05],[.59,-.05],[.51,-.19],[.28,-.06],[.74,-.06]];
let goal=3,kind='apple',who=0,items=[],over=false;
const inBowl=()=>items.filter(f=>f.slot!=null);
const place=f=>{const W=sec.clientWidth,H=sec.clientHeight,z=f.el.offsetWidth;if(f.slot==null){const[a,b]=(small.matches?HM:HOME)[f.i];return[a/100*W,b/100*H-z*.75]}const r=bowl,s=SLOT[f.slot],w=r.offsetWidth;return[r.offsetLeft+s[0]*w-z/2,r.offsetTop+s[1]*r.offsetHeight-z*.12]};
const lay=()=>{const P=items.map(place);items.forEach((f,i)=>f.b.put(...P[i]))}; // 다 읽고 나서 옮긴다
function show(){const n=inBowl().length;num.setAttribute('aria-label',`그릇에 ${n}개`);$('img',num).src=`img/n${Math.min(9,n)}.webp`;body(num).poke(7);items.forEach(f=>f.el.setAttribute('aria-label',`${F[f.kind][0]} ${f.slot==null?'담기':'꺼내기'}`))}
function add(f){if(over)return home(f);if(f.kind!==kind){home(f);snd.no();const[a,b]=F[f.kind];body(ani).poke(-3);return say(sec,`이건 ${a}${b}. 나는 ${F[kind][0]}${F[kind][2]} 먹고 싶어.`)}
 const used=new Set(inBowl().map(x=>x.slot));f.slot=SLOT.findIndex((_,i)=>!used.has(i));const n=inBowl().length;f.el.classList.remove('in');hop(f.b,...place(f),{h:sec.clientHeight*.13,s:small.matches?.86:.8},()=>{if(f.slot!=null)f.el.classList.add('in');snd.plop(n);body(bowl).poke(2.5);body($('.front',sec)).poke(2.5);body(ani).poke(2)});show();say(sec,n===goal?`${CNT[n]}! 다 담았으면 '다 줬어'를 눌러 줘.`:`${CNT[n]}!`,CNT[n])}
function home(f){const was=f.slot!=null;f.slot=null;f.el.classList.remove('in');hop(f.b,...place(f),{h:sec.clientHeight*.08,s:1},()=>snd.squish());if(was){show();const n=inBowl().length;say(sec,n?`하나 꺼냈어. 그릇에 ${OF[n]} 개 남았어.`:'하나 꺼냈어. 그릇이 비었어.',false)}}
function drag(f){const el=f.el;let p=null;el.onpointerdown=e=>{if(e.button)return;el.setPointerCapture(e.pointerId);p={x:e.clientX,y:e.clientY,bx:f.b.x,by:f.b.y,m:false};f.b.hop=null;f.b.tq=.16;f.b.go();snd.squish()};
 el.onpointermove=e=>{if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;if(!p.m&&Math.hypot(dx,dy)<8)return;p.m=true;el.classList.add('held');el.classList.remove('in');f.b.tq=-.06;f.b.tx=p.bx+dx;f.b.ty=p.by+dy;f.b.tr=Math.max(-22,Math.min(22,f.b.vx*.02));if(still){f.b.x=f.b.tx;f.b.y=f.b.ty}f.b.go();body(ani).tr=(e.clientX/innerWidth-.5)*7;body(ani).go()};
 const end=()=>{if(!p)return;const m=p.m;p=null;f.b.tq=0;f.b.tr=0;f.b.go();body(ani).tr=0;body(ani).go();if(!m){if(f.slot!=null)el.classList.add('in');return}el.classList.remove('held');f.drop=performance.now();const r=bowl.getBoundingClientRect(),c=el.getBoundingClientRect(),x=c.left+c.width/2,y=c.top+c.height/2,hit=x>r.left-20&&x<r.right+20&&y>r.top-r.height*.9&&y<r.bottom;if(hit&&f.slot==null)add(f);else if(f.slot!=null&&(hit||over))hop(f.b,...place(f),{h:20},()=>el.classList.add('in'));else home(f)};
 el.onpointerup=end;el.onpointercancel=end;el.onclick=()=>{if(performance.now()-(f.drop||-999)<250)return;f.slot==null?add(f):over||home(f)}}
let veil;function fade(t){veil?.done();const o=getComputedStyle(sec).getPropertyValue('--wall');sec.dataset.tone=t;if(still)return;const v=veil=document.createElement('i');v.className='veil';v.dataset.tone=t;sec.style.setProperty('--wall',o);sec.prepend(v);v.done=()=>{veil=null;v.remove();sec.style.removeProperty('--wall')};v.animate({opacity:[0,1]},{duration:600,easing:'ease'}).onfinish=()=>v===veil&&v.done()}
function round(first){over=false;$('.next',sec).hidden=true;if(!first){who=(who+1)%3;const k=Object.keys(F).filter(k=>k!==kind);kind=pick(k);let g;do g=2+rnd(S.range-1);while(g===goal);goal=g}
 const[id,ko,toneName]=WHO[who];sec.dataset.who=id;if(sec.dataset.tone!==toneName)fade(toneName);sec.dataset.goal=goal;sec.dataset.kind=kind;const im=$('img',ani);im.src=`img/${id}.webp`;ani.setAttribute('aria-label',`${ko} 콕 누르기`);
 $('#ask').innerHTML=`<span>${F[kind][0]}</span> <span>${OF[goal]} 개만</span> <span>줄래?</span>`;$('.talk',sec).style.setProperty('--n',(F[kind][0]+OF[goal]).length+2);btn.textContent='다 줬어';
 const t=Math.min(9,goal+1+rnd(2)),o=pick(Object.keys(F).filter(k=>k!==kind)),ks=mix([...Array(t).fill(kind),...Array(Math.min(3,12-t)).fill(first?'tangerine':o)]);
 box.innerHTML='';items=ks.map((k,i)=>{const el=document.createElement('button');el.type='button';el.className='fruit';el.dataset.kind=k;el.innerHTML=`<img src="img/${k}.webp" width="360" height="360" alt="" decoding="async">`;box.append(el);const f={el,kind:k,i,slot:null,b:body(el)};drag(f);return f});lay();show();if(!first){items.forEach((f,i)=>{f.b.y-=300+i*30;f.b.go()});body(ani).poke(6);say(sec,`이번엔 ${ko} 그릇에 담아 줘.`,`${F[kind][0]} ${OF[goal]} 개만 줄래?`)}}
btn.onclick=()=>{if(over)return round();const n=inBowl().length,d=goal-n;if(d>0){snd.no();body(ani).poke(-3);say(sec,n?`아직 모자라. ${OF[d]} 개 더 줄래?`:`그릇이 비었어. ${F[kind][0]} ${OF[goal]} 개를 담아 줘.`)}else if(d<0){snd.no();body(ani).poke(4);say(sec,`너무 많아. ${OF[-d]} 개는 도로 꺼내 줘.`)}else{over=true;btn.textContent='또 할래';body(ani).poke(9);say(sec,`딱 ${OF[n]} 개! 고마워, 잘 먹을게.`);star('count',sec,num)}};
round(true);addEventListener('resize',lay);addEventListener('load',lay);window.addEventListener('range',()=>{who=2;round()})}

/* ---------- 2 모으기: 점토 ----------
   덩이 그림은 셰이더로 한 번만 굽고 움직임은 transform 이 맡는다. 가만히 둥실거리는 것은 합성기가 돌려 메인 스레드와 셰이더가 쉰다.
   두 덩이가 이어지는 동안만 그 둘레를 매 장 다시 그린다. */
{const sec=$('#gather'),box=$('.lumps',sec),cv=$('canvas',sec),cx=cv.getContext('2d'),goalEl=$('.goal',sec);let L=[],goal=5,sel=null,over=false,deal=0,W=1,H=1,U=1,vis=false,af=0,seed=0;const hot=new Set; // 움직이는 덩이. 나머지는 합성기가 둥실거리게 둔다
const FS=`#version 300 es
precision highp float;out vec4 O;uniform vec3 R;uniform int N;uniform vec4 P[6];uniform vec4 C[6];
vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
// 두 무늬 모두 (값, 기울기)를 한 번에 낸다. 여섯 번 재서 빼던 것과 같은 결이고 값은 한 번만 구한다
vec4 n3(vec3 p){vec3 i=floor(p),f=fract(p),u=f*f*(3.-2.*f),d=6.*f*(1.-f);
#define H(X,Y,Z) h3(i+vec3(X,Y,Z)).x
float a=H(0,0,0),b=H(1,0,0),c=H(0,1,0),e=H(1,1,0),g=H(0,0,1),h=H(1,0,1),k=H(0,1,1),l=H(1,1,1),k4=a-b-c+e,k5=a-c-g+k,k6=a-b-g+h,k7=b+c+g+l-a-e-h-k;
return vec4(a+(b-a)*u.x+(c-a)*u.y+(g-a)*u.z+k4*u.x*u.y+k5*u.y*u.z+k6*u.z*u.x+k7*u.x*u.y*u.z,d*vec3(b-a+k4*u.y+k6*u.z+k7*u.y*u.z,c-a+k5*u.z+k4*u.x+k7*u.z*u.x,g-a+k6*u.x+k5*u.y+k7*u.x*u.y));}
vec4 wor(vec3 p){vec3 i=floor(p),f=fract(p),s=vec3(0);float r=0.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 g=vec3(x,y,z),o=g+h3(i+g)-f;float e=exp(-9.*dot(o,o));r+=e;s+=o*e;}return vec4(-log(r)/9.,-2.*s/r);}
float smn(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float one(vec3 p,int i){vec3 q=p-vec3(P[i].xy,0);float s=P[i].w;q.x/=1.+s*.5;q.y/=1.-s;return(length(q)-P[i].z)*(1.-abs(s));}
float map(vec3 p){float d=9.;for(int i=0;i<N;i++)d=smn(d,one(p,i),.42);return d;}
vec3 nor(vec3 p){float d=9.,b=0.,w=0.;vec3 D=vec3(0),B=vec3(0),W=vec3(0);for(int i=0;i<N;i++){vec3 v=p-vec3(P[i].xy,0);float s=P[i].w,m=1.-abs(s);vec3 z=vec3(1.+s*.5,1.-s,1),q=v/z;float l=length(q),e=(l-P[i].z)*m;vec3 E=q/z/l*m;
 float h=max(.42-abs(d-e),0.)/.84;D=e<d?mix(E,D,h):mix(D,E,h);d=smn(d,e,.42);float k=exp(-max(e,0.)*14.);if(k>.02){vec4 t=wor(v*2.1+C[i].w);vec3 K=e>0.?-14.*k*E:vec3(0);b+=k*t.x;w+=k;B+=K*t.x+k*2.1*t.yzw;W+=K;}}
 w=max(w,.01);return normalize(D+.07*(B-b/w*W)/w-.084*n3(p*14.).yzw);}
void main(){vec2 u=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/R.z,su=u-vec2(.16,.34);float sd=9.;for(int i=0;i<N;i++)sd=smn(sd,length(su-P[i].xy)-P[i].z,.42);float sa=.34*smoothstep(.34,-.45,sd);O=vec4(vec3(.42,.13,.12)*sa,sa);
vec3 p=vec3(u,0);if(map(p)>.006)return; // z=0 에서 닿지 않으면 이 광선은 어디서도 닿지 않는다
p.z=2.4;bool hit=false;for(int i=0;i<40;i++){float d=map(p);if(d<.006){hit=true;break;}p.z-=d*.9;if(p.z<-1.8)break;}if(!hit)return;
vec3 n=nor(p),c=vec3(0);float w=0.;for(int i=0;i<N;i++){float k=exp(-one(p,i)*9.);c+=C[i].rgb*k;w+=k;}c/=w;
vec3 l=normalize(vec3(-.5,-.85,.75));float a=clamp((dot(n,l)+.35)/1.35,0.,1.);a=a*a*.35+a*.65;float sky=.5+.5*dot(n,normalize(vec3(-.2,-1.,.3)));vec3 sat=c*c/max(max(c.r,c.g),c.b);
vec3 q=c*a*vec3(1.05,1.,.94)+mix(sat,c,.55)*(.3+.26*sky);vec3 h=normalize(l+vec3(0,0,1));q+=pow(max(dot(n,h),0.),18.)*.13+pow(max(dot(n,h),0.),70.)*.05+pow(1.-max(n.z,0.),3.)*.1*(.4+c);q=q/(1.+.2*q);
O=mix(O,vec4(pow(clamp(q,0.,1.),vec3(1./2.2)),1),smoothstep(.0,.16,n.z));}`;
cv.hidden=true;const lin=h=>[1,3,5].map(i=>(parseInt(h.slice(i,i+2),16)/255)**2.2);
/* 굽는 곳은 화면에 없는 캔버스 하나다. 첫 화면이 뜬 뒤 한가할 때 열고, 셰이더가 준비될 때까지 화면을 붙잡지 않는다 */
const glc=document.createElement('canvas'),un={},dpr=()=>Math.min(devicePixelRatio||1,2);let gl,ok=false;
function prep(){if(gl!==undefined)return;gl=glc.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false});const flat=()=>{gl=null;ok=false;sec.classList.add('flat');stir()};if(!gl)return flat();glc.addEventListener('webglcontextlost',flat);
 const ex=gl.getExtension('KHR_parallel_shader_compile'),pr=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,'#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0,1);}'],[gl.FRAGMENT_SHADER,FS]]){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);gl.attachShader(pr,x)}gl.linkProgram(pr);
 const go=()=>{if(ex&&!gl.getProgramParameter(pr,ex.COMPLETION_STATUS_KHR))return setTimeout(go,16);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return flat();
  gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);for(const k of['R','N','P','C'])un[k]=gl.getUniformLocation(pr,k);ok=true;idle(coat);stir()};go()}
// 덩이들 [x, y, 반지름, 눌림, 수, 무늬 씨앗](U 단위)을 w×h 픽셀로 glc 왼쪽 아래에 그린다. s 는 1U 의 픽셀 수
function shade(A,w,h,s){if(glc.width<w||glc.height<h){glc.width=Math.max(glc.width,Math.ceil(w/128)*128);glc.height=Math.max(glc.height,Math.ceil(h/128)*128)}const P=new Float32Array(24),C=new Float32Array(24);A.forEach(([x,y,r,q,v,sd],i)=>{P.set([x,y,Math.max(.01,r),q],i*4);C.set([...lin(HUE[v]),sd],i*4)});
 gl.viewport(0,0,w,h);gl.uniform3f(un.R,w,h,s);gl.uniform1i(un.N,A.length);gl.uniform4fv(un.P,P);gl.uniform4fv(un.C,C);gl.drawArrays(gl.TRIANGLES,0,3)}
/* 덩이 껍질: 몸과 그림자를 담은 그림. 떼어 낸 껍질은 모아 두었다가 같은 수가 나오면 다시 입힌다 */
const pool={},give=c=>(pool[c.v]??=[]).push(c),take=v=>{const p=pool[v];while(p?.length){const c=p.pop();if(c.u===U)return c}};
function bake(v){const r=Math.cbrt(v),d=dpr(),n=Math.ceil((2*r+.72)*U*d),c=document.createElement('canvas');Object.assign(c,{v,u:U,sd:seed+=7.3,width:n,height:n,px:n/d});shade([[r+.2,r+.02,r,0,v,c.sd]],n,n,U*d);c.getContext('2d').drawImage(glc,0,glc.height-n,n,n,0,0,n,n);return c}
function wear(l,c){if(l.skin&&l.skin!==c){l.skin.remove();if(l.skin.u===U)give(l.skin)}l.skin=c;const s=c.style;s.left=-.2*U+'px';s.top=-.02*U+'px';s.width=s.height=c.px*U/c.u+'px';s.transformOrigin=`${l.R+.2*U}px ${l.R+.02*U}px`;s.visibility='';l.hid=false;if(c.parentNode!==l.el)l.el.prepend(c);if(Math.abs(l.R-l.r)>.15)heat(l)}
const bare=()=>ok&&L.find(l=>!l.gone&&l.skin?.u!==U),coat=()=>{const l=bare();if(l){wear(l,take(l.v)||bake(l.v));idle(coat)}}; // 한가할 때 하나씩
const rad=v=>U*Math.cbrt(v);
const base=()=>small.matches?Math.min(W*.115,H*.062):Math.min(H*.088,W*.054);
/* 덩이 자리: 서로, 글, 목표 수, 고래, 단추와 떨어지도록 밀어낸다. 셰이더는 틈이 0.21U 아래면 이어 그리므로 0.5U 를 띄운다. */
function walls(){const o=sec.getBoundingClientRect(),q=(s,l=0,t=0,r=0,b=0)=>{const c=$(s,sec),k=c.offsetParent===sec?{left:c.offsetLeft,top:c.offsetTop,width:c.offsetWidth,height:c.offsetHeight}:(({left,top,width,height})=>({left:left-o.left,top:top-o.top,width,height}))(c.getBoundingClientRect());return[k.left+k.width*l,k.top+k.height*t,k.left+k.width*(1-r),k.top+k.height*(1-b)]};
 const wh=q('.whale'),g=$('.goal',sec),gw=g.offsetWidth,gx=wh[0]+(wh[2]-wh[0])*.355,gb=wh[3]-(wh[3]-wh[1])*.95,t=$('.talk',sec),tx=t.offsetLeft,ty=t.offsetTop,hb=ty+$('h2',sec).offsetHeight,sh=parseFloat(getComputedStyle($('.say',sec)).fontSize)*1.45;
 return[...$$('h2 span',sec).map(e=>{const c=e.getBoundingClientRect();return[c.left-o.left,c.top-o.top,c.right-o.left,c.bottom-o.top]}),[tx,hb,tx+(small.matches?W:sh*13),hb+(small.matches?8+sh*2:18+sh+52)],[gx-gw/2,gb-g.offsetHeight,gx+gw/2,gb+(wh[3]-wh[1])*.2],[wh[0]+(wh[2]-wh[0])*.06,wh[1]+(wh[3]-wh[1])*.4,W,wh[3]],q('.done')]}
function relax(p,r,w,held=-1){const gap=U*.5,pad=U*.16,top=small.matches?84:96;let bad=0;for(let n=0;n<260;n++){bad=0;for(let i=0;i<p.length;i++){const a=p[i];
  if(i!==held){for(const[x0,y0,x1,y1]of w){const cx=Math.max(x0,Math.min(x1,a[0])),cy=Math.max(y0,Math.min(y1,a[1]));let dx=a[0]-cx,dy=a[1]-cy,d=Math.hypot(dx,dy),m=r[i]+pad-d;if(d<1){const e=[[a[0]-x0,-1,0],[x1-a[0],1,0],[a[1]-y0,0,-1],[y1-a[1],0,1]].sort((a,b)=>a[0]-b[0])[0];dx=e[1];dy=e[2];d=1;m=r[i]+pad+e[0]}if(m>0){a[0]+=dx/d*m;a[1]+=dy/d*m;bad=Math.max(bad,m)}}}
  for(let j=0;j<i;j++){const b=p[j];let dx=a[0]-b[0],dy=a[1]-b[1],d=Math.hypot(dx,dy);if(d<1){dx=1;dy=.3;d=1.04}const m=r[i]+r[j]+gap-d;if(m>0){const s=i===held?0:j===held?1:.5;a[0]+=dx/d*m*s;a[1]+=dy/d*m*s;b[0]-=dx/d*m*(1-s);b[1]-=dy/d*m*(1-s);bad=Math.max(bad,m)}}
  if(i!==held){const x=Math.max(r[i]+6,Math.min(W-r[i]-6,a[0])),y=Math.max(top+r[i],Math.min(H-r[i]-14,a[1]));bad=Math.max(bad,Math.abs(x-a[0]),Math.abs(y-a[1]));a[0]=x;a[1]=y}}
 if(bad<.6)break}return bad}
/* 네 자리의 짝을 바꿔 가며 맞춰 보고, 그래도 좁으면 덩이를 조금씩 줄인다. */
const PERM=(f=>f([0,1,2,3],f))((a,f)=>a.length<2?[a]:a.flatMap((x,i)=>f([...a.slice(0,i),...a.slice(i+1)],f).map(r=>[x,...r])));
function fit(at,vs=L.map(l=>l.v)){const w=walls(),B=base(),ps=at.length===4?PERM:[at.map((_,i)=>i)];let best,min=1e9;for(let s=1;s>.6;s-=.04){U=B*s;const r=vs.map(rad);for(const o of ps){const p=o.map(i=>[...at[i]]),bad=relax(p,r,w);if(bad<min){min=bad;best=[p,U]}if(bad<.6)break}if(min<.6)break}U=best[1];L.forEach((l,i)=>{l.hx=best[0][i][0]/W;l.hy=best[0][i][1]/H});return best[0]}
function settle(){const A=L.filter(l=>!l.gone),p=A.map(l=>[l.held?l.x:l.hx*W,l.held?l.y:l.hy*H]);relax(p,A.map(l=>l.R),walls(),A.findIndex(l=>l.held));A.forEach((l,i)=>{const[x,y]=p[i];if(!l.held&&Math.abs(x-l.hx*W)+Math.abs(y-l.hy*H)>.2){l.hx=x/W;l.hy=y/H;heat(l)}})}
function size(){const u=U;W=sec.clientWidth;H=sec.clientHeight;U=base();if(L.length)fit(L.map(l=>[l.hx*W,l.hy*H]));L.forEach(l=>{l.x=l.hx*W;l.y=l.hy*H;dress(l);if(!vis)l.r=l.R;heat(l)});if(U!==u)for(const v in pool)delete pool[v];idle(coat)}
function dress(l){l.R=rad(l.v);const e=l.el;e.style.transform=`translate(${l.x-l.R}px,${l.y-l.R}px)`;e.style.width=e.style.height=l.R*2+'px';e.style.fontSize=l.R*1.02+'px';e.style.setProperty('--c',HUE[l.v]);e.setAttribute('aria-label',`${l.v} 덩이`);e.dataset.v=l.v;l.num.textContent=l.v;if(l.skin)wear(l,l.skin)}
const HALF=900*Math.PI,bobY=l=>Math.sin(l.bob?(l.bob.currentTime/HALF-.5)*Math.PI:l.ph)*U*.09*l.am; // 둥실거림: 반 바퀴에 2.8초, 위아래 0.09U
function heat(l){if(l.bob){l.ph=(l.bob.currentTime/HALF-.5)*Math.PI;l.bob.cancel();l.bob=null}hot.add(l);stir()}
function make(v,hx,hy,r){const el=document.createElement('button'),num=document.createElement('span');el.type='button';el.className='lump';el.setAttribute('aria-pressed','false');el.append(num);box.append(el);const l={v,hx,hy,x:hx*W,y:hy*H,vx:0,vy:0,r:r??0,vr:0,q:0,vq:0,el,num,ph:Math.random()*6,am:0};dress(l);if(still||!vis){l.r=l.R;l.am=+!still}heat(l); // 안 보일 때 놓은 덩이는 다 자란 채로 기다린다
 let p=null;el.onpointerdown=e=>{if(over||e.button)return;el.setPointerCapture(e.pointerId);p={dx:l.x-e.clientX,dy:l.y-e.clientY,x:e.clientX,y:e.clientY,m:false};l.vq+=5;snd.squish();heat(l)};
 el.onpointermove=e=>{if(!p||l.gone)return;if(!p.m){if(Math.hypot(e.clientX-p.x,e.clientY-p.y)<8)return;p.dy+=bobY(l);l.am=0}p.m=true;l.held=true;l.x=Math.max(l.R,Math.min(W-l.R,e.clientX+p.dx));l.y=Math.max(l.R+70,Math.min(H-l.R,e.clientY+p.dy));l.hx=l.x/W;l.hy=l.y/H;const o=!over&&L.find(o=>o!==l&&!o.gone&&Math.hypot(o.x-l.x,o.y-l.y)<(o.R+l.R)*.8);if(o){p=null;l.held=false;l.drop=performance.now();join(l,o)}else heat(l)};
 el.onpointerup=el.onpointercancel=()=>{const m=p?.m;p=null;l.held=false;if(m){l.drop=performance.now();settle()}};
 el.onclick=()=>{if(over||performance.now()-(l.drop||-999)<250)return;if(!sel){sel=l;el.setAttribute('aria-pressed','true');say(sec,`${CNT[l.v]}${l.v===1?'를':'을'} 골랐어. 어디에 붙일까?`,CNT[l.v])}else if(sel===l){sel=null;el.setAttribute('aria-pressed','false');say(sec,'내려놨어. 다시 골라 봐.',false)}else{const s=sel;sel=null;s.el.setAttribute('aria-pressed','false');join(s,l,el)}};L.push(l);return l}
let want=0;const shed=l=>{hot.delete(l);l.el.remove();if(l.skin){l.skin.remove();give(l.skin);l.skin=null}};
function join(a,b,focus){if(a.gone||b.gone)return;if(sel){sel.el.setAttribute('aria-pressed','false');sel=null}const v=a.v+b.v;if(v>10){snd.no();a.vq+=5;heat(a);settle();return say(sec,'둘을 붙이면 열보다 커져. 다른 덩이를 붙여 봐.')}
 a.gone=b.gone=true;const nx=(a.x*a.v+b.x*b.v)/v,ny=(a.y*a.v+b.y*b.v)/v;for(const l of[a,b]){l.y+=bobY(l);l.am=0;heat(l);l.hx=nx/W;l.hy=ny/H;l.el.remove();if(l.skin)box.append(l.skin)}want=v; // 단추는 바로 치우고 껍질만 모여든다
 const d=deal,fin=()=>{if(d!==deal)return;L=L.filter(l=>l!==a&&l!==b);const n=make(v,nx/W,ny/H,Math.max(a.r,b.r));if(ok)wear(n,take(v)||bake(v));shed(a);shed(b);n.vq=6;if(focus)n.el.focus({preventScroll:true});snd.plop(v);settle();if(over)return;const pair=`${CNT[a.v]}에 ${CNT[b.v]}${b.v===1?'를':'을'} 붙여서`;if(v===goal){over=true;btn.textContent='또 할래';body($('.animal',sec)).poke(9);body(goalEl).poke(8);say(sec,`${pair} ${CNT[goal]}! 딱 맞아.`);star('gather',sec,n.el)}else if(v>goal){snd.no();say(sec,`${CNT[v]}, 조금 커졌어. 다시 떼어 볼까?`)}else say(sec,`${pair} ${CNT[v]}! 더 붙여 볼까?`)};still?fin():setTimeout(fin,260)}
const SP=()=>small.matches?[[.2,.37],[.2,.56],[.66,.36],[.2,.76]]:[[.1,.64],[.25,.72],[.45,.34],[.41,.64]];
let set=[2,3,1,4];const fill=()=>{L.forEach(shed);L=[];sel=null;deal++;fit(SP().map(([x,y])=>[x*W,y*H]),set).forEach((p,i)=>make(set[i],p[0]/W,p[1]/H));idle(coat)};
const btn=$('.done',sec);
function round(first){over=false;$('.next',sec).hidden=true;btn.textContent='다시 떼기';if(!first){let g;const lo=S.range===5?3:5,hi=S.range===5?5:9;do g=lo+rnd(hi-lo+1);while(g===goal);goal=g;const a=1+rnd(goal-1);const o=()=>1+rnd(Math.min(5,goal-1));set=mix([a,goal-a,o(),o()]);say(sec,`새 점토를 놓았어. 붙여서 ${CNT[goal]}을 만들어 봐.`,`점토를 붙여 ${CNT[goal]}을 만들어 봐`)}
 sec.dataset.goal=goal;goalEl.innerHTML=`<img src="img/n${goal}.webp" width="560" height="640" alt="">`;goalEl.setAttribute('aria-label',`만들 수 ${goal}`);$('#goalword').textContent=CNT[goal];body(goalEl).poke(6);fill()}
btn.onclick=()=>{if(over)return round();fill();snd.flip();say(sec,'다시 네 덩이로 떼어 놓았어.',false)};
/* 이어진 덩이들만 담는 그림. 덩이마다 따로 움직일 때는 숨는다 */
function blend(A){if(!A.length){if(!cv.hidden)cv.hidden=true;return}const d=dpr();let a=1e9,b=1e9,c=-1e9,e=-1e9;for(const l of A){const r=l.r*1.2;a=Math.min(a,l.x-r);b=Math.min(b,l.by-r);c=Math.max(c,l.x+r);e=Math.max(e,l.by+r)}
 a=Math.floor((a-.35*U)*d)/d;b=Math.floor((b-.15*U)*d)/d;const w=Math.ceil((c+.66*U-a)*d),h=Math.ceil((e+.84*U-b)*d);shade(A.map(l=>[(l.x-a)/U,(l.by-b)/U,l.r/U,l.q,l.v,l.skin.sd]),w,h,U*d);
 if(cv.width<w||cv.height<h){cv.width=Math.max(cv.width,Math.ceil(w/128)*128);cv.height=Math.max(cv.height,Math.ceil(h/128)*128);cv.style.width=cv.width/d+'px';cv.style.height=cv.height/d+'px'}else cx.clearRect(0,0,cv.width,cv.height);cx.drawImage(glc,0,glc.height-h,w,h,0,0,w,h);cv.style.transform=`translate(${a}px,${b}px)`;cv.hidden=false}
function pose(l,y){const t=`translate(${(l.x-l.R).toFixed(2)}px,${(y-l.R).toFixed(2)}px)`,k=l.r/l.R;if(l.gone){if(l.skin)l.skin.style.transform=`${t} scale(${(1+l.q*.5)*k},${(1-l.q)*k})`;return}l.el.style.transform=l.q?`${t} scale(${1+l.q*.5},${1-l.q})`:t;if(l.skin)l.skin.style.transform=k===1?'':`scale(${k})`}
let lt=0;function frame(n){af=0;const dt=Math.min(.032,(n-lt)/1000||.016),cool=[],near=new Set;lt=n;let busy=false;
 if(ok){if(want){give(take(want)||bake(want));want=0}for(const l of L){if(l.gone||l.skin?.u===U)continue;const c=take(l.v);if(c)wear(l,c);else if(!busy){wear(l,bake(l.v));busy=true}}} // 새로 굽는 것은 한 장에 하나씩
 for(const l of hot){const gx=l.hx*W,gy=l.hy*H;l.ph+=dt/.9;
  if(still){l.r=l.R;l.q=0;if(!l.held){l.x=gx;l.y=gy}}else{
   if(!l.held){const k=l.gone?420:120;l.vx+=((gx-l.x)*k-l.vx*16)*dt;l.vy+=((gy-l.y)*k-l.vy*16)*dt;l.x+=l.vx*dt;l.y+=l.vy*dt}
   if(l.skin||gl===null){l.vr+=((l.R-l.r)*220-l.vr*15)*dt;l.r+=l.vr*dt}l.vq+=(-l.q*380-l.vq*9)*dt;l.q=Math.max(-.3,Math.min(.35,l.q+l.vq*dt));l.am+=((l.held||l.gone?0:1)-l.am)*Math.min(1,dt*5)}
  if(l.held||l.gone||!still&&(Math.abs(gx-l.x)+Math.abs(gy-l.y)>.15||Math.abs(l.vx)+Math.abs(l.vy)>3||l.skin&&Math.abs(l.R-l.r)>.15||Math.abs(l.vr)>3||Math.abs(l.q)>.002||Math.abs(l.vq)>.04||l.am<.985))busy=true;else{l.x=gx;l.y=gy;if(l.skin)l.r=l.R;l.vx=l.vy=l.vr=l.vq=l.q=0;l.am=+!still;cool.push(l)}}
 for(const l of L)l.by=l.y+bobY(l);
 if(ok&&busy)for(const a of hot)for(const b of L)if(a!==b&&a.skin&&b.skin&&Math.hypot(a.x-b.x,a.by-b.by)<a.r+b.r+(a.held||b.held||a.gone||b.gone?.42:.3)*U){near.add(a);near.add(b)} // 셰이더가 이어 그리기 시작하는 거리
 for(const l of hot)pose(l,l.by);for(const l of L)if(l.skin&&l.hid!==near.has(l))l.skin.style.visibility=(l.hid=!l.hid)?'hidden':'';blend([...near].slice(0,6));
 for(const l of cool){hot.delete(l);if(!still)sway(l)}busy?stir():rest()}
/* 멎은 덩이는 위아래 둥실거림을 합성기에 넘긴다. 위상은 그대로 이어진다 */
function sway(l){const A=U*.09;pose(l,l.y);l.bob=l.el.animate([{translate:`0 ${-A}px`},{translate:`0 ${A}px`}],{duration:HALF,iterations:Infinity,direction:'alternate',easing:'cubic-bezier(.37,0,.63,1)'});l.bob.currentTime=((l.ph/Math.PI+.5)%2+2)%2*HALF;if(!vis)l.bob.pause()}
// 그림자가 아래 덩이 몸 위로 떨어지지 않게 그림자 방향으로 쌓는다
const rest=()=>[...L].sort((a,b)=>a.x*.16+a.y*.34-b.x*.16-b.y*.34).forEach((l,i)=>{l.el.style.zIndex=4+i});
function stir(){if(!af&&vis)af=requestAnimationFrame(frame)}
size();round(true);document.fonts?.ready.then(size);addEventListener('resize',size);small.addEventListener('change',()=>over||fill());window.addEventListener('range',()=>round());
later(prep);new IntersectionObserver(([e])=>{vis=e.isIntersecting;sec.classList.toggle('on',vis);if(vis)prep();for(const l of L)l.bob?.[vis?'play':'pause']();stir()},{rootMargin:'-1px'}).observe(sec)}

/* ---------- 3 차례로 ---------- */
{const sec=$('#order'),box=$('.steps',sec),ck=body($('.chick',sec)),btn=$('.done',sec);let up=true,want=1,el=[];
const D={4:[9.5,81,33,-7],1:[22.5,82,31,-5],7:[44,78,37,5],2:[59.5,81,31,8],9:[75.5,78,36,-6],5:[91,81,31,7],8:[51,44,30,6],3:[69,42,33,-7],6:[88.5,45,31,8]},M={3:[19,42,17,-8],8:[51,44,16,6],1:[82,42,17,8],6:[23,61,16,7],4:[53,63,17,-6],9:[84,61,16,6],2:[18,80,16.5,-6],7:[48,81,15.5,8],5:[82,80,17,-7]};
const at=n=>{const e=el[n],h=e.offsetHeight;return[e.offsetLeft-ck.el.offsetWidth/2,e.offsetTop-h/2+h*.17-ck.el.offsetHeight]};
let on=0,due=0,land=null;const award=()=>{clearTimeout(due);due=0;star('order',sec,el[on])},lay=()=>{for(let n=1;n<10;n++){const[x,y,z,r]=(small.matches?M:D)[n];el[n].style.cssText+=`;left:${x}%;top:${y}%;--sz:calc(${z}*var(--v));--r:${r}deg`}const c=ck.el;on?ck.put(...at(on)):ck.put(sec.clientWidth*(small.matches?.66:.33)-c.offsetWidth/2,sec.clientHeight*(small.matches?.99:.975)-c.offsetHeight)};
for(let n=1;n<10;n++){const b=document.createElement('button');b.type='button';b.className='step';b.dataset.n=n;b.setAttribute('aria-label',`숫자 ${n}`);b.innerHTML=`<img src="img/n${n}.webp" width="560" height="640" alt="" decoding="async">`;box.append(b);el[n]=b;b.onclick=()=>hit(n)}
function hit(n){const B=body(el[n]);if(!want){B.poke(6);snd.plop(n);return}if(n!==want){const done=up?n<want:n>want;B.poke(-4);snd.no();return say(sec,done?`${n}은 벌써 밟았어. ${want} 차례야.`.replace(/([2459])은/,'$1는'):`${n} 말고, ${want} 먼저 찾아 봐.`)}
 on=n;el[n].classList.add('hit');el[n].setAttribute('aria-label',`숫자 ${n}, 밟음`);const t=at(n);land?.();land=()=>{land=null;B.tq=.13;B.vq=7;B.go();snd.plop(n)};hop(ck,...t,{h:sec.clientHeight*.12,d:.46,spin:14},()=>land?.()); // 착지 전에 다음 숫자로 뛰면 앞 숫자를 먼저 눌러 둔다

 want=up?(n<9?n+1:0):(n>1?n-1:0);if(want)say(sec,`${CNT[n]}! 다음은 뭘까?`,CNT[n]);else{say(sec,up?'아홉까지 다 밟았어! 이번엔 거꾸로 가 볼까?':'하나까지 다 밟았어! 정말 잘했어.');btn.textContent=up?'거꾸로 콩콩':'처음부터 콩콩';btn.hidden=false;due=setTimeout(award,still?0:420)}}
btn.onclick=()=>{if(due)award();ck.hop=land=null;up=!up;want=up?1:9;on=0;btn.hidden=true;$('.next',sec).hidden=true;$('#ot').innerHTML=up?'<span>하나부터</span> <span>아홉까지 콩콩</span>':'<span>아홉부터</span> <span>하나까지 콩콩</span>';for(let n=1;n<10;n++){const B=body(el[n]);B.tq=0;B.go();el[n].classList.remove('hit');el[n].setAttribute('aria-label',`숫자 ${n}`)}lay();say(sec,`${want}부터 눌러 줘.`);el[want].focus({preventScroll:true})};
lay();addEventListener('resize',lay)}

/* ---------- 4 짝 ---------- */
{const sec=$('#pair'),box=$('.tiles',sec),sn=body($('.snail',sec)),btn=$('.done',sec),FR=[['apple','사과'],['pear','배'],['tangerine','귤'],['blueberry','블루베리'],['strawberry','딸기'],['banana','바나나']];let open=[],found=0,lock=false,due=0,T=[];const award=()=>{clearTimeout(due);due=0;star('pair',sec,sn.el)};
const walk=now=>{const W=sec.clientWidth,z=sn.el.offsetWidth,a=W-z-(small.matches?14:W*.04),b=$('.treat').offsetLeft+$('.treat').offsetWidth*.86,x=a+(b-a)*found/6;if(now||still)sn.put(x,0);else{sn.tx=x;sn.vq+=5;sn.go()}};
function deal(){open=[];found=0;lock=false;btn.hidden=true;$('.next',sec).hidden=true;const nums=mix([1,2,3,4,5,6,7,8,9]).slice(0,6),fr=mix(FR);const c=mix(nums.flatMap((v,i)=>[{v},{v,f:fr[i]}]));box.innerHTML='';T=c.map((o,i)=>{const b=document.createElement('button');b.type='button';b.className='tile';b.dataset.v=o.v;b.style.setProperty('--r',[-2,1.5,-1,2,-1.5,1][i%6]*(i>5?-1:1)+'deg');const w=o.v<2?70:o.v<5?42:29;b.innerHTML=`<span><i class="face"></i><i class="face f">${o.f?`<img class="bit" style="--b:${w}%" src="img/${o.f[0]}.webp" width="360" height="360" alt="">`.repeat(o.v):`<img class="num" src="img/n${o.v}.webp" width="560" height="640" alt="">`}</i></span>`;const t={b,...o,i};b.onclick=()=>flip(t);box.append(b);name(t);return t});walk(true)}
const name=t=>t.b.setAttribute('aria-label',t.up?(t.f?`${t.f[1]} ${t.v}개`:`숫자 ${t.v}`)+(t.ok?', 짝 찾음':''):`${t.i+1}번째 카드 뒤집기`),turn=(t,u)=>{t.up=u;t.b.classList.toggle('up',u);name(t);if(still)return;t.b.classList.add('turn');const a=t.spin=t.b.firstChild.animate({transform:u?['rotateY(0)','rotateY(180deg)']:['rotateY(180deg)','rotateY(0)']},{duration:500,easing:'cubic-bezier(.3,1.5,.5,1)',fill:'forwards'});a.onfinish=()=>{if(t.spin===a){t.b.classList.remove('turn');a.cancel()}}};
function flip(t){if(lock||t.up){if(t.ok)snd.squish();return}turn(t,true);snd.flip();open.push(t);if(open.length<2)return say(sec,`${CNT[t.v]}! 같은 수를 찾아 봐.`,CNT[t.v]);const[a,b]=open;open=[];
 if(a.v===b.v){found++;a.ok=b.ok=true;name(a);name(b);a.b.classList.add('ok');b.b.classList.add('ok');setTimeout(()=>{snd.plop(a.v);walk()},still?0:250);if(found===6){say(sec,'짝을 다 찾았어! 달팽이가 딸기에 닿았어.');btn.hidden=false;due=setTimeout(award,still?0:700)}else say(sec,`${CNT[a.v]}하고 ${CNT[a.v]}, 짝이야!`,'짝이야!')}
 else{lock=true;say(sec,`${CNT[a.v]}하고 ${CNT[b.v]}, 서로 달라.`);setTimeout(()=>{snd.no();turn(a,false);turn(b,false);lock=false},1100)}}
btn.onclick=()=>{if(due)award();deal();say(sec,'새로 섞었어. 다시 찾아 볼까?')};deal();addEventListener('resize',()=>walk(true));addEventListener('load',()=>walk(true))}

/* 곰은 보일 때만 숨쉰다(고래는 모으기에서 켠다) */
new IntersectionObserver(([e])=>e.target.classList.toggle('on',e.isIntersecting),{rootMargin:'-1px'}).observe($('#count'));

/* ---------- 별과 설정 ---------- */
{const m=$('#menu'),nav=$('.bar nav'),set=o=>{m.setAttribute('aria-expanded',o);nav.classList.toggle('open',o)};m.onclick=()=>set(m.getAttribute('aria-expanded')!=='true');nav.onclick=()=>set(false);addEventListener('pointerdown',e=>{if(!e.target.closest('.bar nav,#menu'))set(false)});addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){set(false);m.focus()}})}
paintStars();small.addEventListener('change',paintStars);
$$('[name=range]').forEach(r=>{r.checked=+r.value===S.range;r.onchange=()=>{S.range=+r.value;save();dispatchEvent(new Event('range'))}});
{const w=$('#wipe'),p=$('#wipesay');let t=0;w.onclick=()=>{if(!t){w.textContent='정말 비우기';p.textContent='한 번 더 누르면 모은 별이 모두 사라집니다.';t=setTimeout(()=>{t=0;w.textContent='별 비우기';p.textContent='모은 별은 지금 쓰는 브라우저에만 저장됩니다.'},5000)}else{clearTimeout(t);t=0;S.count=S.gather=S.order=S.pair=0;save();paintStars();w.textContent='별 비우기';p.textContent='별을 모두 비웠습니다.'}}}
