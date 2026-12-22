const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,RED='#e8380d',INK='#141616',PAPER='#f7f8f8',FOG='#dde1e2';
const store={get(k){try{return JSON.parse(localStorage.getItem('sai:'+k))}catch{return null}},set(k,v){try{localStorage.setItem('sai:'+k,JSON.stringify(v))}catch{}}};
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t;
function fit(c){const r=Math.min(devicePixelRatio||1,1.75),w=c.clientWidth,h=c.clientHeight;if(c.width!==Math.round(w*r)||c.height!==Math.round(h*r)){c.width=Math.round(w*r);c.height=Math.round(h*r)}const x=c.getContext('2d');x.setTransform(r,0,0,r,0,0);return[x,w,h,r]}
/* 여는 동안: 글꼴 조각이 묶음으로 올 때마다 긴 글 전체를 다시 짜느라 표지가 멈춘다. 그래서 화면 밖 구역은 접어 두고(html.hold) 조각을 먼저 다 받은 뒤, 위에서부터 한 장에 4ms 어치씩 편다. 그 전에 누르거나 글쇠를 치면 한꺼번에 편다 */
const root=document.documentElement,later=root.classList.contains('hold')?$$('.map,.open,.ch,.pull,.tide,.night,.words,.end'):[];
function unfold(all){const t=performance.now();while(later.length&&(all===true||performance.now()-t<4)){const e=later.shift();e.classList.add('on');e.offsetHeight;if(e.id==='tide')poke()}if(later.length)requestAnimationFrame(unfold);else root.classList.remove('hold')}
// 보이는 동안만 도는 그림
function live(el,draw){let on=false,id=0;const loop=t=>{draw(t);if(on&&!still)id=requestAnimationFrame(loop)};new IntersectionObserver(([e])=>{on=e.isIntersecting;cancelAnimationFrame(id);if(on)id=requestAnimationFrame(loop)}).observe(el);return()=>{if(still||!on)draw(0)}}

/* 표지: 글자가 개흙에서 솟고, 스크롤하면 다시 가라앉는다 */
const mast=$('#mast'),mirror=$('#mirror'),glyphs=$$('#mast span');let born=null,ghost=null;
const fontReady=document.fonts.load('200px "Song Myung"','사이').catch(()=>{});
function makeGhost(){const m=mast.getBoundingClientRect(),c=document.createElement('canvas');c.width=Math.ceil(m.width);c.height=Math.ceil(m.height);const x=c.getContext('2d'),fs=parseFloat(getComputedStyle(mast).fontSize);x.font=`${fs}px "Song Myung"`;x.fillStyle=RED;x.textBaseline='alphabetic';
 const asc=x.measureText('사');const box=fs,top=m.height+fs*.075-box,base=top+(box-(asc.fontBoundingBoxAscent+asc.fontBoundingBoxDescent))/2+asc.fontBoundingBoxAscent;
 glyphs.forEach(g=>x.fillText(g.textContent,g.offsetLeft,base));ghost=c;ghost.k=m.width}
function cover(t){if(!ghost)return;const[x,w,h]=fit(mirror),H=ghost.height;if(born===null)born=t;const u=still?1:clamp((t-born)/1700,0,1),rise=1-Math.pow(1-u,4),d=H*clamp((1-rise)+Math.max(0,scrollY/innerHeight-.04)*1.15,0,1);
 mast.style.setProperty('--d',d+'px');x.clearRect(0,0,w,h);
 for(let y=0;y<h;y+=2){const q=y/h,src=H-d-y*1.55-2;if(src<0)break;const a=(1-q)**1.35*.95,s=Math.sin(y*.16-t*.0016)*(1.5+q*10)+Math.sin(y*.05+t*.0009)*q*12;
  if(Math.sin(y*.55+Math.sin(y*.09)*3+t*.0007)>.97-q*.7)continue;x.globalAlpha=a;x.drawImage(ghost,0,src,ghost.width,3.1,s,y,w,2.2)}x.globalAlpha=1}
fontReady.then(()=>{makeGhost();const poke=live($('.cover'),cover);addEventListener('resize',()=>{makeGhost();poke()});if(still)addEventListener('scroll',poke,{passive:true})});

/* 차례 */
const T=[['ch1','들어가는 길',40.5,19.8,'r','9vw'],['ch2','발이 배우는 것',45.4,37.6,'l','7vw'],['ch3','구멍의 주인들',48.6,54.7,'r','8vw'],['tide','여섯 시간의 기울기',49.8,72,'l','6vw'],['ch4','물이 돌아오는 소리',47.4,90.6,'l','5vw'],['words','갯벌 낱말',61.4,92.4,'r','4vw']];
$('#mapList').innerHTML=T.map(([id,n,x,y,s,l])=>`<li class="${s}" style="--x:${x}%;--y:${y}%;--l:${l}"><a href="#${id}">${n}</a></li>`).join('');
$('#tocList').innerHTML=T.map(([id,n])=>`<li><a href="#${id}">${n}</a></li>`).join('');
const gully=$('#gully'),gr=$('#gullyR'),mapItems=$$('#mapList li');gr.setAttribute('d',gully.getAttribute('d'));let L=0,nodeLen=null;
// getPointAtLength 는 부를 때마다 처음부터 재어 느리다. 곡선을 잘게 나눠 한 번만 훑는다
function ensureRiver(){if(nodeLen)return;const n=gully.getAttribute('d').match(/-?[\d.]+/g).map(Number),P=[[0,n[0],n[1]]];let x=n[0],y=n[1];
 for(let i=2;i<n.length;i+=6){const[a,b,c,d,e,f]=n.slice(i,i+6),p=x,q=y;for(let k=1;k<=48;k++){const t=k/48,u=1-t,X=u*u*u*p+3*u*u*t*a+3*u*t*t*c+t*t*t*e,Y=u*u*u*q+3*u*u*t*b+3*u*t*t*d+t*t*t*f;L+=Math.hypot(X-x,Y-y);P.push([L,X,Y]);x=X;y=Y}}
 nodeLen=T.map(([, ,x,y])=>P.reduce((a,p)=>{const k=(p[1]-x*12.48)**2+(p[2]-y*8.32)**2;return k<a[1]?[p[0],k]:a},[0,1e9])[0])}
const saved=store.get('read'),read=new Set(Array.isArray(saved)?saved.filter(id=>T.some(t=>t[0]===id)):[]);
// 물길은 읽은 꼭지의 구간만 붉다. run 은 붉은 길이와 빈 길이를 번갈아 담는다
function flow(){const on=T.map(([id])=>read.has(id)),any=on.some(Boolean);on.forEach((d,i)=>mapItems[i].classList.toggle('done',d));$('#tocNote').textContent=read.size?`여섯 꼭지 가운데 ${read.size}개를 읽었습니다.`:'아직 읽은 꼭지가 없습니다.';
 if(!any){gr.style.opacity=0;return}ensureRiver();const run=[0];let at=0;on.forEach((d,i)=>{const len=(i===T.length-1?L:nodeLen[i])-at;at+=len;if(d===(run.length%2===1))run[run.length-1]+=len;else run.push(len)});if(run.length%2)run.push(L+9);else run[run.length-1]+=L+9;gr.style.strokeDasharray=run.join(' ');gr.style.opacity=1}
flow();
const dlg=$('#toc');$('#openToc').onclick=()=>{$$('#tocList a').forEach((a,i)=>T[i][0]===cur?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));dlg.showModal()};$('#closeToc').onclick=()=>dlg.close();dlg.onclick=e=>{if(e.target===dlg||e.target.closest('#tocList a'))dlg.close()};

/* 읽은 자리 */
const paras=$$('#story .txt p');paras.forEach((p,i)=>p.id='p'+(i+1));
const parts=T.map(([id])=>$('#'+id)),story=$('#story'),bar=$('#bar'),gauge=$('#gauge'),sink=$('.sink');let cur='',place=store.get('place'),placed=place?.p||'',barOn=false,tick=0,saveT=0;
const old=paras.find(p=>p.id===place?.p);if(old&&old!==paras[0]){$('#go').href='#'+old.id;const ch=document.createElement('span');ch.textContent=old.closest('[data-ch]').dataset.ch;$('#go').replaceChildren('읽던 곳부터, ',ch)}
function savePlace(){const y=innerHeight*.42,r=story.getBoundingClientRect();if(r.top>=y||r.bottom<=y)return;let best=null,m=1e9;for(const p of paras){const k=Math.abs(p.getBoundingClientRect().top-120);if(k<m){m=k;best=p}}if(best&&best.id!==placed){placed=best.id;store.set('place',{p:best.id,c:best.closest('[data-ch]').dataset.ch})}}
function onScroll(){tick=0;const ih=innerHeight,sy=scrollY,y=ih*.42,vis=sy>ih*.06,r=story.getBoundingClientRect(),sb=!still&&!later.length&&sink.getBoundingClientRect();
 let c='';for(const p of parts)if(p.getBoundingClientRect().top<y)c=p.id;
 if(vis!==barOn){barOn=vis;bar.classList.toggle('on',vis)}gauge.style.setProperty('--p',clamp((y-r.top)/r.height,0,1));
 if(c!==cur){cur=c;$('#now').textContent=c?T.find(t=>t[0]===c)[1]:''}
 if(sb&&sb.bottom>0&&sb.top<ih)sink.style.setProperty('--s',clamp(1.6-(sb.top/ih)*1.6,0,1.6));
 clearTimeout(saveT);if(r.top<y&&r.bottom>y)saveT=setTimeout(savePlace,100)}
addEventListener('scroll',()=>{if(!tick)tick=requestAnimationFrame(onScroll)},{passive:true});
// 읽음: 꼭지를 열두 토막으로 나누고, 눈이 따라갈 만한 빠르기로 지나간 토막만 센다. 목차로 건너뛰는 동안은 세지 않는다
const CUT=12,had=store.get('seen'),seen=Object.fromEntries(T.map(([id])=>[id,Number.isInteger(had?.[id])?had[id]&(1<<CUT)-1:0]));let lastY=scrollY,checkedY=-1,hop=location.hash?2:0;
const leap=()=>{hop=2};document.addEventListener('click',e=>{if(e.target.closest('a[href^="#"]'))leap()});addEventListener('hashchange',leap);for(const e of['wheel','touchstart'])addEventListener(e,()=>{hop=0},{passive:true});
setInterval(()=>{const y=scrollY,d=Math.abs(y-lastY);lastY=y;if(document.hidden)return;if(hop){hop=d<1?hop-1:2;return}if(d>innerHeight*.6||dlg.open||y===checkedY)return;checkedY=y;
 let ch=false,moved=false;parts.forEach(({id},i)=>{if(read.has(id))return;const b=parts[i].getBoundingClientRect();if(b.bottom<0||b.top>innerHeight)return;let m=seen[id];for(let k=0;k<CUT;k++){const c=b.top+b.height*(k+.5)/CUT;if(c>56&&c<innerHeight)m|=1<<k}if(m===seen[id])return;seen[id]=m;moved=true;if(m.toString(2).replaceAll('0','').length>=CUT-1){read.add(id);ch=true}});
 if(moved)store.set('seen',seen);if(ch){store.set('read',[...read]);flow()}},200);

/* 글자 크기: 바꿔도 보던 것은 제자리에 둔다. 화면 40% 높이에 걸린 글자를 붙들고, 글이 없으면 가장 가까운 그림이나 제목을 붙든다 */
const S=[.9,1,1.15,1.3,1.5],N=['작게','보통','조금 크게','크게','아주 크게'];const sized=store.get('size');let si=Number.isInteger(sized)?clamp(sized,0,4):1;
const blocks=$$('.cover,.map,.open h2,.stand,#story h3,#story figure,.pull,.tide,.words,.end');let held=null;
function hold(){const y=innerHeight*.4;for(const p of paras)for(const r of p.getClientRects()){if(r.top>y||r.bottom<y)continue;const g=document.createRange(),px=r.left+r.width*.2,c=document.caretPositionFromPoint?.(px,y),o=c?null:document.caretRangeFromPoint?.(px,y),n=c?.offsetNode??o?.startContainer;if(n?.nodeType!==3||!p.contains(n))return p;const i=Math.min(c?.offset??o.startOffset,n.length-1);g.setStart(n,i);g.setEnd(n,i+1);return g}
 const far=e=>{const b=e.getBoundingClientRect();return Math.max(b.top-y,y-b.bottom,0)};return blocks.reduce((a,b)=>far(b)<far(a)?b:a)}
function size(k,say){const a=say&&(held&&Math.abs(held.y-scrollY)<2?held.a:hold()),t=a&&a.getBoundingClientRect().top;si=clamp(k,0,4);if(say||si!==1)document.documentElement.style.setProperty('--fs',S[si]);else document.documentElement.style.setProperty('--fs','1');$('[data-size="-1"]').disabled=si===0;$('[data-size="1"]').disabled=si===4;if(a){scrollBy({top:a.getBoundingClientRect().top-t,behavior:'instant'});held={a,y:scrollY}}if(say){store.set('size',si);$('#say').textContent=`글자 크기 ${N[si]}`}}
size(si);$$('[data-size]').forEach(b=>b.onclick=()=>size(si+ +b.dataset.size,true));

/* 옆주석: 넓은 화면은 여백의 주석을 짚고, 좁은 화면은 문단 아래에 편다 */
$$('.ref').forEach(b=>{const n=$('#n'+b.dataset.n);b.setAttribute('aria-expanded','false');b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();b.click()}};b.onclick=()=>{const p=b.closest('p'),open=b.getAttribute('aria-expanded')==='true';$$('.notes .hit').forEach(x=>x.classList.remove('hit'));$$('.ref').forEach(x=>{if(x!==b)x.setAttribute('aria-expanded','false')});$$('.inl').forEach(x=>x.remove());b.setAttribute('aria-expanded',!open);if(open)return;n.classList.add('hit');$('#say').textContent=n.textContent;const i=document.createElement('span');i.className='inl';i.innerHTML=n.innerHTML;p.after(i)}});

/* 물때 그림 */
const sea=$('#sea'),cv=$('#curve'),time=$('#time');
const M=[{a:1.5,p:11.6},{a:2.7,p:2.4},{a:3.9,p:5.7}],TT=12.42;let mul=2,now=560,shown=560,A=3.9,P=5.7,walk=.1;
const lev=(m,a=A,p=P)=>4.6+a*Math.cos(2*Math.PI*(m/60-p)/TT);
// bed 는 갯골을 메운 바닥이다. 썰매는 좁은 갯골을 건너질러 놓인다
const bed=x=>{if(x<.07)return 9.7;const s=clamp((x-.1)/.9,0,1);let g=7.5-6.75*s**.92+.1*Math.sin(x*46)*Math.min(1,s*6);if(x<.1){const k=(x-.07)/.03;g=mix(9.7,7.5,k*k*(3-2*k))}return g},ground=x=>x<.1?bed(x):bed(x)-2.7*Math.exp(-(((x-.47)/.02)**2))-1.5*Math.exp(-(((x-.76)/.014)**2));
const outer=Math.max(...Array.from({length:101},(_,i)=>ground(.5+i*.005))),reach=h=>{for(let x=.1;x<1;x+=.002)if(ground(x)<h-.25)return x;return 1};
const GX=[.17,.23,.35,.41,.56,.62,.68,.84,.9];
function burrow(x,px,gy,kind){x.beginPath();if(kind===0){x.moveTo(px-3,gy);x.lineTo(px-2,gy+26);x.moveTo(px+4,gy);x.lineTo(px+2,gy+26);x.stroke();x.beginPath();x.ellipse(px,gy+36,12,9,.5,0,7);for(const k of[.65,.35]){x.moveTo(px+12*k*.88,gy+36+12*k*.48);x.ellipse(px,gy+36,12*k,9*k,.5,0,7)}}
 else if(kind===1){x.moveTo(px-4,gy);x.bezierCurveTo(px-2,gy+24,px+14,gy+26,px+15,gy+42);x.moveTo(px+4,gy);x.bezierCurveTo(px+6,gy+18,px+26,gy+22,px+27,gy+42);x.moveTo(px+32,gy+50);x.ellipse(px+21,gy+50,11,7,0,0,7);for(const s of[-1,1])for(let i=0;i<3;i++){x.moveTo(px+21+s*9,gy+48+i*3);x.lineTo(px+21+s*(16+i),gy+46+i*6)}}
 else{x.moveTo(px,gy);x.bezierCurveTo(px-2,gy+66,px+26,gy+66,px+24,gy);x.moveTo(px+8,gy+46);x.bezierCurveTo(px+12,gy+40,px+14,gy+52,px+20,gy+42)}x.stroke()}
const ease=(v,to,k,e)=>Math.abs(to-v)<e?to:v+(to-v)*k; // 거의 다 왔으면 붙인다
let gw=0,gy=[],last=0,calm=false,curve='';
// 땅 모양은 너비가 바뀔 때만 셈한다. 시각과 물때, 사람이 모두 제자리면 물결만 1초에 4px 안쪽으로 움직이므로 30ms 넘게 지났을 때만 다시 그린다
function drawSea(t){if(t&&t-last<30&&calm&&shown===now&&A===M[mul].a&&P===M[mul].p)return;last=t;const[x,w,h]=fit(sea);if(gw!==w){gw=w;gy=Array.from({length:(w>>1)+1},(_,i)=>ground(i*2/w))}
 shown=still||playing?now:ease(shown,now,.14,.02);A=ease(A,M[mul].a,still?1:.1,1e-4);P=ease(P,M[mul].p,still?1:.1,1e-4);const m=shown,lv=lev(m),sc=h*.06,Y=v=>h*.8-v*sc;
 const sun=Math.sin((m/60-6)/12*Math.PI),day=clamp(sun*2.4+.45,0,1);const sky=`rgb(${mix(150,221,day)|0} ${mix(158,225,day)|0} ${mix(161,226,day)|0})`;if(sky!==skyNow){skyNow=sky;$('#tide').style.setProperty('--sky',sky)}x.fillStyle=sky;x.fillRect(0,0,w,h);
 // 해와 달
 const hr=m/60,k=hr>=6&&hr<=18?(hr-6)/12:((hr+6)%24)/12,ox=w*(.08+k*.84),oy=h*.36-Math.sin(k*Math.PI)*h*.26;x.beginPath();x.arc(ox,oy,h*.052,0,7);if(hr>=6&&hr<=18){x.lineWidth=2;x.strokeStyle=INK;x.stroke();for(let i=-5;i<6;i++){const yy=oy+i*h*.0095,r=Math.sqrt(Math.max(0,(h*.052)**2-(yy-oy)**2));x.beginPath();x.moveTo(ox-r,yy);x.lineTo(ox+r,yy);x.lineWidth=1;x.stroke()}}else{const R=h*.052,c=[0,.45,1][mul];x.fillStyle=PAPER;x.beginPath();x.arc(ox,oy,R,-Math.PI/2,Math.PI/2);x.ellipse(ox,oy,R*c,R,0,Math.PI/2,Math.PI*1.5);x.fill()}
 // 물: 동판처럼 가로줄로
 x.strokeStyle=INK;const wob=(px,i)=>Math.sin(px*.021+i*1.3+t*.0012)*1.9+Math.sin(px*.008-t*.0007+i)*1.8;
 let yy=Y(lv);x.beginPath();for(let px=0;px<=w;px+=4)x.lineTo(px,yy+wob(px,0));x.lineTo(w,h);x.lineTo(0,h);x.fillStyle=`rgb(${mix(190,247,day)|0} ${mix(197,248,day)|0} ${mix(199,248,day)|0})`;x.fill();
 for(let i=0;yy<h*.84;i++,yy+=4.2+i*.42){x.lineWidth=i?1.15:2.6;x.beginPath();let pen=false;for(let px=0;px<=w;px+=4){const g=Y(gy[px>>1]);if(yy-3.8>=g){pen=false;continue}const q=yy+wob(px,i);if(q<g&&!(i&&Math.sin(px*.013+i*2.1+t*.0004)>.93)){pen?x.lineTo(px,q):x.moveTo(px,q);pen=true}else pen=false}x.stroke()}
 // 땅
 x.beginPath();x.moveTo(0,h);for(let px=0;px<=w;px+=2)x.lineTo(px,Y(gy[px>>1]));x.lineTo(w,h);x.closePath();x.fillStyle=INK;x.fill();
 const few=w<700;x.strokeStyle='#dfe3e4';x.lineWidth=1.3;(few?[.22,.55,.84]:GX).forEach((g,i)=>{burrow(x,g*w,Y(ground(g))+1,i%3)});
 // 배
 const bx=few?.87:.29,bg=ground(bx),fl=lv>bg+.45,by=Y(fl?lv-.25:bg)+(fl?wob(bx*w,0):0);x.save();x.translate(bx*w,by);if(few)x.scale(.72,.72);x.rotate(fl?Math.sin(t*.0011)*.03:-.2);x.fillStyle=INK;x.strokeStyle=FOG;x.lineWidth=2;x.beginPath();x.moveTo(-40,-17);x.quadraticCurveTo(-32,1,-18,1);x.lineTo(20,1);x.quadraticCurveTo(38,-2,46,-22);x.quadraticCurveTo(10,-13,-40,-17);x.fill();x.stroke();x.fillRect(-20,-32,18,17);x.fillRect(4,-50,2.5,36);x.restore();
 // 사람: 물이 비운 만큼 나가고, 차오르면 방파제로 돌아온다
 const rr=reach(lv),goal=rr<.16?.045:.1+(rr-.1)*(few?.6:.74),dir=goal<walk-.0004?-1:1;walk=still||playing?goal:ease(walk,goal,.12,1e-5);calm=walk===goal;const gx=walk*w,gyy=Y(ground(walk));x.save();x.translate(gx,gyy);x.scale(dir*1.25,1.25);const st=still?.6:Math.sin(gx*.35)*.6;x.strokeStyle=INK;x.lineWidth=4;x.lineCap='round';x.beginPath();x.moveTo(0,-14);x.lineTo(5*st+2,0);x.moveTo(0,-14);x.lineTo(-5*st-2,0);x.stroke();x.fillStyle=RED;x.beginPath();x.moveTo(-5,-31);x.lineTo(5,-31);x.lineTo(7,-9);x.lineTo(-7,-9);x.fill();x.fillStyle=INK;x.beginPath();x.arc(1,-37,5,0,7);x.fill();x.fillRect(1,-38,9,2);const at=l=>(Y(bed(walk+dir*1.25*l/w))-gyy)/1.25;if(walk>.12&&walk-dir*52.5/w>.1){const f=at(-20),r=at(-42),m=Math.min((f+r)/2,at(-31)),n=Math.hypot(22,f-r),c=22/n,s=(f-r)/n,q=(u,v)=>[-31+u*c-v*s,m+u*s+v*c],box=(u0,u1,v0,v1)=>{x.beginPath();x.moveTo(...q(u0,v0));x.lineTo(...q(u1,v0));x.lineTo(...q(u1,v1));x.lineTo(...q(u0,v1));x.fill()};
  x.lineWidth=1;x.beginPath();x.moveTo(-4,-22);x.lineTo(...q(11,-4));x.stroke();box(-11,11,-5,0);box(-7,7,-10,-5)}x.restore();
 // 높이 눈금
 x.font='500 14px "Noto Serif KR"';x.fillStyle=day>.5?INK:'#0b0d0d';x.textAlign='right';const ty=clamp(few?Math.min(Y(lv)-12,by-46):Y(lv)-12,20,h*.7);x.fillText(`${lv.toFixed(1)}m`,w-20,ty);
 const cu=[m,A,P,cv.clientWidth,cv.clientHeight].join();if(cu!==curve){curve=cu;drawCurve(m)}}
function drawCurve(m){const[x,w,h]=fit(cv),X=v=>12+v/1440*(w-24),Y=v=>h*.68-(v/9)*h*.58;x.clearRect(0,0,w,h);x.fillStyle=INK;x.font='400 14px "Noto Serif KR"';x.textAlign='center';for(let i=0;i<=24;i+=1){const big=i%6===0;x.fillRect(X(i*60)-.5,h*.76,1,big?10:5);if(big){x.textAlign=i===0?'left':i===24?'right':'center';x.fillText(i+'시',X(i*60)+(i===0?-4:i===24?4:0),h-2)}}
 x.beginPath();for(let i=0;i<=1440;i+=8)x.lineTo(X(i),Y(lev(i)));x.lineWidth=2;x.strokeStyle=INK;x.stroke();x.beginPath();for(let i=0;i<m;i+=8)x.lineTo(X(i),Y(lev(i)));x.lineTo(X(m),Y(lev(m)));x.lineWidth=4;x.strokeStyle=RED;x.stroke();x.beginPath();x.arc(X(m),Y(lev(m)),11,0,7);x.fillStyle=RED;x.fill()}
// 자정은 하루의 처음(오전 0:00)과 끝(밤 12:00)을 갈라 적는다. 오후 12:00 은 정오뿐이다
const hm=v=>{v=Math.round(v);if(v===1440)return'밤 12:00';v=(v%1440+1440)%1440;const H=v/60|0;return`${H<12?'오전':'오후'} ${H>12?H-12:H}:${String(v%60).padStart(2,'0')}`};let playing=false,lastMsg='',skyNow='';
function report(){const{a,p}=M[mul],h=lev(now,a,p),ph=(((now/60-p)%TT)+TT)%TT,rising=ph>TT/2,toLow=Math.abs(ph-TT/2),toHigh=Math.min(ph,TT-ph),r=reach(h),d=Math.max(0,(r-.1)/.9*2.4);
 $('#clock').textContent=hm(now);$('#lvl').textContent=h.toFixed(1)+'m';$('#far').textContent=d<.05?'없음':d.toFixed(1)+'km';const left=((rising?TT:TT/2)-ph)*60;$('#nextL').textContent=rising?'다음 만조':'다음 간조';$('#next').textContent=hm(now+left);
 const gul=h>ground(.47)+.35&&h<outer-.25, // 갯골은 찼고 그 바깥 땅은 아직 물 위
  msg=toLow<.4?'물이 멎었다. 이제 돌아설 때다.':toHigh<.4?(d<.05?'땅이 보이지 않는다. 배만 떠 있다.':a>2?'물이 다 찼다. 방파제 앞에 좁은 땅만 남았다.':'만조인데도 갯벌이 다 잠기지 않는다. 조금에는 들고 나는 폭이 작다.'):rising?(gul?'갯골이 먼저 찼다. 앞은 아직 땅인데 돌아갈 길이 끊긴다.':h>ground(.47)+.35?'물이 방파제 쪽으로 올라온다.':'물이 돌아섰다. 먼 쪽부터 잠긴다.'):(d<.3?'아직 들어갈 때가 아니다. 말뚝 밑동이 잠겨 있다.':'물이 나가고 있다. 걸어 나갈 땅이 넓어진다.');
 if(msg!==lastMsg){lastMsg=msg;$('#msg').textContent=msg}time.value=now;time.setAttribute('aria-valuetext',`${hm(now)}, 물 높이 ${h.toFixed(1)}미터`);poke()}
const poke1=live($('#tide'),drawSea),poke=()=>{if(!later.some(e=>e.id==='tide'))poke1()}; // 곡선도 여기서 그리므로 구역 전체를 본다
time.oninput=()=>{stop();now=+time.value;report()};$$('[name=mul]').forEach(r=>r.onchange=()=>{mul=+r.value;report()});
sea.addEventListener('pointerdown',e=>{stop();const x0=e.clientX,n0=now;const mv=v=>{now=clamp(Math.round((n0+(v.clientX-x0)/sea.clientWidth*1440)/10)*10,0,1440);report()};const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up)};addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up)});
let pid=0;function stop(){playing=false;cancelAnimationFrame(pid);$('#play').textContent='하루 흘려보내기';$('#play').setAttribute('aria-pressed','false')}
$('#play').onclick=()=>{if(playing)return stop();if(now>=1440)now=0;playing=true;$('#play').textContent='멈추기';$('#play').setAttribute('aria-pressed','true');let last=performance.now();const go=t=>{if(!playing)return;now=Math.min(1440,now+(t-last)*.085);last=t;report();if(now>=1440)return stop();pid=requestAnimationFrame(go)};pid=requestAnimationFrame(go)};
addEventListener('resize',()=>poke());report();document.fonts.addEventListener('loadingdone',()=>{curve='';poke()});

/* 낱말 */
const W=[['개흙','갯바닥에 쌓인 거무스름하고 미끈한 흙. 말리면 회색 가루가 된다.'],['갯골','갯벌에 난 물길. 바다는 늘 이 길로 먼저 들어온다.'],['감탕','곤죽처럼 무른 깊은 진흙. 발을 디디면 무릎까지 빠진다.'],['든물','밀려 들어오는 물. 밀물과 같은 말이다.'],['날물','빠져나가는 물. 썰물과 같은 말이다.'],['사리','보름과 그믐 무렵, 물이 가장 많이 들고 나는 때.'],['조금','반달이 뜨는 무렵, 물이 가장 적게 들고 나는 때. 배가 쉬는 날이 많다.'],['그레','백합을 캐는 연장. 뒷걸음으로 끌다가 쇠날에 조개가 걸리면 손끝에 울림이 온다.'],['조새','굴을 따는 갈고리. 한쪽으로 껍데기를 쪼고 다른 쪽으로 살을 뗀다.'],['널배','긴 널빤지 하나로 만든 배. 한쪽 무릎을 올리고 다른 발로 개흙을 민다.'],['개막이','갯골에 그물을 둘러 두었다가 물이 빠질 때 남은 고기를 줍는 일.']];
$('#flow').innerHTML=W.map(([a,b],i)=>`<button type="button" aria-expanded="${i===2}" aria-controls="w${i}">${a}</button><span class="def" id="w${i}" ${i===2?'':'hidden'}>${b}</span> `).join('');
$('#flow').onclick=e=>{const b=e.target.closest('button');if(!b)return;const o=b.getAttribute('aria-expanded')==='true';$$('#flow button').forEach(x=>{x.setAttribute('aria-expanded','false');x.nextElementSibling.hidden=true});if(!o){b.setAttribute('aria-expanded','true');b.nextElementSibling.hidden=false}};
requestAnimationFrame(onScroll);

/* 끝: 제호가 밀물에 잠긴다 */
const dr=$('#drown');let stamp=null;
function drown(t){const[x,w,h,r]=fit(dr);if(!stamp||stamp.w!==w||stamp.h!==h){stamp=document.createElement('canvas');stamp.width=w*r;stamp.height=h*r;stamp.w=w;stamp.h=h;const s=stamp.getContext('2d');s.scale(r,r);const slim=w<700,fs=Math.min(w*(slim?.46:.54),h*1.02);s.font=`${fs}px "Song Myung"`;s.fillStyle=RED;s.textAlign='center';s.textBaseline='middle';s.fillText('사',w*(slim?.3:.27),h*.56);s.fillText('이',w*(slim?.71:.74),h*.56)}
 const b=dr.getBoundingClientRect(),p=still?1:clamp((innerHeight-b.top)/(b.height*1.05),0,1),lv=h*mix(1,.4,p);x.fillStyle=PAPER;x.fillRect(0,0,w,h);x.save();x.beginPath();x.rect(0,0,w,lv);x.clip();x.drawImage(stamp,0,0,w,h);x.restore();
 for(let y=lv;y<h;y+=3){const q=(y-lv)/h,s=Math.sin(y*.07-t*.0014)*(3+q*34)+Math.sin(y*.19+t*.002)*(2+q*9);x.drawImage(stamp,0,y*r,w*r,3*r,s,y,w,3.2)}
 x.strokeStyle=INK;for(let i=0,y=lv;y<h+20;i++,y+=Math.max(5,15-i*.34)){x.lineWidth=i?Math.min(7,.9+i*.17):3;x.beginPath();for(let px=0;px<=w+6;px+=6)x.lineTo(px,y+Math.sin(px*.011+i*.8+t*.001)*3.2+Math.sin(px*.027-t*.0013+i*1.7)*2);x.stroke()}}
fontReady.then(()=>{stamp=null;const p=live(dr,drown);addEventListener('resize',p)});

/* 접어 둔 구역의 글꼴: 글자마다 쓰는 글꼴로 나눠 필요한 조각만 부른다. 오래 걸리면 기다리지 않고 편다 */
if(later.length){const need={d:'',b:'',t:''},disp='h2,h3,.pull,.next,.clock,.drop,#mapList a,#flow button',bold='.notes b,dd';
 for(const e of later)for(let w=document.createTreeWalker(e,4),n;n=w.nextNode();){const p=n.parentElement;if(!p.closest('[hidden]'))need[p.closest(disp)?'d':p.closest(bold)?'b':'t']+=n.data}
 let going=false;const start=()=>{if(!going)requestAnimationFrame(unfold);going=true},load=(f,t)=>document.fonts.load(f,[...new Set(t)].join(''));Promise.race([Promise.allSettled([load('16px "Song Myung"',need.d),load('600 16px "Noto Serif KR"',need.b),load('16px "Noto Serif KR"',need.t)]),new Promise(r=>setTimeout(r,2500))]).then(start);
 for(const k of['pointerdown','keydown','click','hashchange'])addEventListener(k,()=>unfold(true),{capture:true,once:true});for(const k of['wheel','touchstart','scroll'])addEventListener(k,start,{passive:true,once:true})}
