const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const small=matchMedia('(max-width:800px)');
const idle=(f,timeout=1500)=>window.requestIdleCallback?requestIdleCallback(f,{timeout}):setTimeout(f,30),later=f=>document.readyState==='complete'?idle(f):addEventListener('load',()=>idle(f),{once:true}),rest=()=>new Promise(r=>idle(r,60)); // 한가할 때, 다 열린 뒤 한가할 때, 한 박자 쉬기
const store=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem('wakja-'+k));v===null?localStorage.removeItem('wakja-'+k):localStorage.setItem('wakja-'+k,JSON.stringify(v))}catch{return null}};
const esc=s=>s.replace(/[<>&"]/g,c=>`&#${c.charCodeAt(0)};`),won=n=>n.toLocaleString('ko-KR')+'원';
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

/* 찢은 종이: 네 변을 걸으며 큰 굴곡과 잔 보풀을 더한다 */
function torn(x,y,w,h,seed,rough=9,step=11){const R=rng(seed),P=[],side=(ax,ay,bx,by)=>{const L=Math.hypot(bx-ax,by-ay),n=Math.max(2,Math.round(L/step)),nx=-(by-ay)/L,ny=(bx-ax)/L,p=R()*9,q=R()*9;for(let i=0;i<n;i++){const t=i/n,o=Math.sin(t*L/70+p)*rough*.7+Math.sin(t*L/23+q)*rough*.35+(R()-.5)*rough;P.push([ax+(bx-ax)*t+nx*o,ay+(by-ay)*t+ny*o])}};
side(x,y,x+w,y);side(x+w,y,x+w,y+h);side(x+w,y+h,x,y+h);side(x,y+h,x,y);return'M'+P.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')+'Z'}
const scrap=(x,y,w,h,fill,seed,rot=0,over='')=>{const d=torn(x,y,w,h,seed);return`<g transform="rotate(${rot} ${x+w/2} ${y+h/2})"><path d="${torn(x-5,y-4,w+11,h+10,seed+50,10,8)}" fill="#000" opacity=".22" transform="translate(4 7)"/><path d="${torn(x-5,y-4,w+11,h+10,seed+50,10,8)}" fill="#fffdf6"/><path d="${d}" fill="${fill}"/>${over?`<path d="${d}" fill="${over}"/>`:''}</g>`};

/* 자모 조각: 화면 포스터, 저장용 포스터, 바닥글이 같은 모양을 쓴다. [이름, 모양, 색, 무늬, 상자폭, 상자높이] */
const J={
o:['이응','M132 14L262 4L368 62L396 176L372 300L276 378L140 384L36 318L6 196L34 84ZM146 118L112 196L150 272L226 286L292 236L296 160L240 106Z','#f1331b','url(#dotR)',400,390],
wo:['오','M172 6L268 2L272 92L436 86L440 184L6 192L4 98L176 94Z','#15110f','',444,196],
wa:['아','M8 10L118 4L116 210L224 204L228 304L118 308L122 556L4 560Z','#1c38d8','url(#strB)',232,564],
g:['기역 받침','M6 14L596 4L590 236L474 240L472 112L8 120Z','#ff4d9d','url(#dotP)',600,244],
j:['지읒','M22 10L396 2L400 116L272 120L280 250L416 690L294 726L214 436L122 734L2 700L146 250L152 122L18 128Z','#15110f','',420,738],
a:['아','M10 6L128 2L124 300L232 292L234 410L126 414L132 792L6 798Z','#00874f','url(#chkG)',238,802]};
/* 조각마다 [가운데 x, y, 폭, 높이, 각도, 층] 데스크톱 1440×848, 모바일 390×792 */
const S=[
['o',[226,232,410,376,-3,2],[102,92,174,156,-3,2]],
['wo',[236,506,440,176,1.5,3],[104,206,188,76,1.5,3]],
['wa',[592,290,232,540,1,3],[258,130,102,228,1,3]],
['g',[366,694,640,232,-1.5,4],[176,276,296,82,-1.5,4]],
['j',[938,452,430,700,1.5,3],[128,440,198,258,1.5,3]],
['a',[1300,424,236,800,-1,4],[312,444,108,292,-1,4]],
['tiger',[222,226,262,0,-6,6],[101,90,118,0,-6,6],'호랑이 탈',556,663],
['trumpet',[770,196,372,0,4,5],[314,72,140,0,4,5],'나팔 든 손',760,756],
['dancer',[952,650,390,0,-4,7],[132,504,162,0,-4,7],'분홍 치마 춤꾼',745,760],
['skate',[1136,560,228,0,9,6],[244,492,90,0,9,6],'롤러스케이트 신은 다리',438,760],
['melon',[1240,132,330,0,12,6],[320,332,126,0,12,6],'수박 조각',760,528],
['drum',[470,560,240,0,-12,7],[206,216,108,0,-12,7],'장구',716,562]];
const BW=()=>small.matches?[390,792]:[1440,848];
const box=(k)=>`viewBox="-9 -9 ${J[k][4]+18} ${J[k][5]+18}"`;
const jamo=(k)=>`<path d="${J[k][1]}" fill="#fffdf6" stroke="#fffdf6" stroke-width="18" stroke-linejoin="round" fill-rule="evenodd"/><path d="${J[k][1]}" fill="${J[k][2]}" fill-rule="evenodd"/>${J[k][3]?`<path d="${J[k][1]}" fill="${J[k][3]}" fill-rule="evenodd"/>`:''}`;
$('#pieces').innerHTML=S.map(([k,,,nm,w,h],i)=>{const L=!!J[k];return`<button type="button" class="pc ${L?'lt':'ph'}" data-k="${k}" style="--i:${i}${L?'':`;--ar:${w}/${h}`}" aria-label="${L?`글자 조각 ${J[k][0]}`:nm}">${L?`<svg ${box(k)} preserveAspectRatio="none" aria-hidden="true">${jamo(k)}</svg>`:`<img src="img/${k}.webp" width="${w}" height="${h}" alt="" draggable="false">`}<i class="knob" aria-hidden="true"></i></button>`}).join('');
const pcs=$$('.pc');let pos,top=20;
const home=()=>S.map(s=>[...s[small.matches?2:1]]);
const key=()=>small.matches?'board-m':'board-d';
const put=(i)=>{const e=pcs[i],was=e.at||={},[x,y,w,h,r,z]=pos[i],[W,H]=BW(),now={'--x':x/W,'--y':y/H,'--w':w/W,'--h':(h||w*S[i][5]/S[i][4])/H,'--r':r+'deg','z-index':z};for(const k in now)if(was[k]!==now[k])e.style.setProperty(k,was[k]=now[k]);seat(i)}; // 바뀐 값만 쓴다
const load=()=>{const v=store(key()),[W,H]=BW(),h=home();pos=Array.isArray(v)&&v.length===S.length&&v.every(p=>Array.isArray(p)&&p.length===6&&p.every(Number.isFinite)&&p[0]>=0&&p[0]<=W&&p[1]>=0&&p[1]<=H)?v.map((p,i)=>[p[0],p[1],h[i][2],h[i][3],p[4],p[5]]):h;top=Math.max(20,...pos.map(p=>p[5]));pcs.forEach((_,i)=>put(i))};
const keep=()=>store(key(),pos);load();small.addEventListener('change',()=>{load();ground()});
const pick=e=>{pcs.forEach((p,i)=>{p.classList.toggle('on',p===e);seat(i)})};addEventListener('resize',()=>pcs.forEach((_,i)=>seat(i)));
// 회전 손잡이는 포스터 안에 온전히 보이고 안내판에 덮이지 않는 모서리로 옮긴다. 끄는 동안에는 자리를 바꾸지 않는다
function seat(i){const e=pcs[i];if(!e.classList.contains('on')||e.classList.contains('up'))return;const B=board.getBoundingClientRect(),[W,H]=BW(),[x,y,,,r]=pos[i],cx=x/W*B.width,cy=y/H*B.height,hw=e.offsetWidth/2,hh=e.offsetHeight/2,c=Math.cos(r*Math.PI/180),s=Math.sin(r*Math.PI/180),G=25;
 const no=$$('.info,.go,.tools',board).map(o=>{const q=o.getBoundingClientRect();return[q.left-B.left-G,q.top-B.top-G,q.right-B.left+G,q.bottom-B.top+G]}),free=([a,b])=>!no.some(q=>a>q[0]&&a<q[2]&&b>q[1]&&b<q[3]);
 const P=[[1,-1],[-1,-1],[1,1],[-1,1],[0,-1],[1,0],[-1,0],[0,1]].map(([a,b])=>[cx+a*hw*c-b*hh*s,cy+a*hw*s+b*hh*c]),Q=P.map(([a,b])=>[lim(a,G,B.width-G),lim(b,G,B.height-G)]),far=p=>Math.hypot(p[0]-cx,p[1]-cy);
 // 네 귀퉁이가 모두 안내판 밑이면 조각에서 가장 가까운 빈자리를 찾는다
 const near=()=>{for(let d=44;d<B.height;d+=12)for(let t=0;t<24;t++){const p=[cx+d*Math.cos(t*Math.PI/12),cy+d*Math.sin(t*Math.PI/12)];if(p[0]>=G&&p[0]<=B.width-G&&p[1]>=G&&p[1]<=B.height-G&&free(p))return p}};
 const [a,b]=P.find((p,j)=>p[0]===Q[j][0]&&p[1]===Q[j][1]&&free(p))||Q.filter(free).sort((p,q)=>far(q)-far(p))[0]||near()||Q[0],dx=a-cx,dy=b-cy,k=$('.knob',e).style;k.left=hw+dx*c+dy*s-22+'px';k.top=hh-dx*s+dy*c-22+'px'}
const lim=(v,a,b)=>Math.min(b,Math.max(a,v));
// 사진 조각은 투명한 모서리를 눌렀을 때 아래 조각이 잡히게 한다
const alpha={};later(()=>$$('.ph').forEach(e=>img(e.dataset.k).then(im=>im&&idle(()=>{const c=document.createElement('canvas');c.width=90;c.height=Math.round(90*im.height/im.width);const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,c.width,c.height);alpha[e.dataset.k]=[g.getImageData(0,0,c.width,c.height).data,c.width,c.height]}))));
const solid=(el,x,y)=>{const b=el.closest('.pc'),m=alpha[b.dataset.k];if(!m||el.tagName!=='IMG')return true;const q=b.getBoundingClientRect(),r=-pos[pcs.indexOf(b)][4]*Math.PI/180,dx=x-q.x-q.width/2,dy=y-q.y-q.height/2,u=(dx*Math.cos(r)-dy*Math.sin(r))/b.offsetWidth+.5,v=(dx*Math.sin(r)+dy*Math.cos(r))/b.offsetHeight+.5;return u>=0&&v>=0&&u<1&&v<1&&m[0][((v*m[2]|0)*m[1]+(u*m[1]|0))*4+3]>90};
const board=$('#board');
board.addEventListener('pointerdown',ev=>{if(ev.button)return;if(ev.target.closest('a,.tools,.info'))return;
 const knob=ev.target.closest('.knob'),hit=knob||document.elementsFromPoint(ev.clientX,ev.clientY).find(e=>e.closest('.pc')&&!e.classList.contains('knob')&&solid(e,ev.clientX,ev.clientY));
 if(!hit)return pick(null);const e=hit.closest('.pc'),i=pcs.indexOf(e),was=e.classList.contains('on');
 // 손가락은 한 번 눌러 고른 뒤에 끈다. 그래야 포스터 위에서도 페이지가 내려간다.
 if(ev.pointerType==='touch'&&!was){const up=u=>{if(Math.hypot(u.clientX-ev.clientX,u.clientY-ev.clientY)<9){pick(e);pos[i][5]=++top;put(i)}};addEventListener('pointerup',up,{once:true});addEventListener('pointercancel',()=>removeEventListener('pointerup',up),{once:true});return}
 ev.preventDefault();e.focus({preventScroll:true});pick(e);pos[i][5]=++top;put(i);e.classList.add('up');const B=board.getBoundingClientRect(),[W,H]=BW(),p0=[...pos[i]],cx=B.x+p0[0]/W*B.width,cy=B.y+p0[1]/H*B.height,a0=Math.atan2(ev.clientY-cy,ev.clientX-cx);
 const mv=m=>{if(m.pointerId!==ev.pointerId)return;if(knob)pos[i][4]=p0[4]+(Math.atan2(m.clientY-cy,m.clientX-cx)-a0)*180/Math.PI;else{pos[i][0]=lim(p0[0]+(m.clientX-ev.clientX)/B.width*W,0,W);pos[i][1]=lim(p0[1]+(m.clientY-ev.clientY)/B.height*H,0,H)}put(i)};
 const end=u=>{if(u.pointerId!==ev.pointerId)return;removeEventListener('pointermove',mv);removeEventListener('pointerup',end);removeEventListener('pointercancel',end);e.classList.remove('up');seat(i);keep()};
 addEventListener('pointermove',mv);addEventListener('pointerup',end);addEventListener('pointercancel',end)});
board.addEventListener('keydown',ev=>{const e=ev.target.closest('.pc');if(!e)return;const i=pcs.indexOf(e),d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[ev.key],[W,H]=BW(),n=e.getAttribute('aria-label');
 if(d){ev.preventDefault();const s=W/60;pos[i][0]=lim(pos[i][0]+d[0]*s,0,W);pos[i][1]=lim(pos[i][1]+d[1]*s,0,H)}else if(ev.code==='KeyR'&&!ev.metaKey&&!ev.ctrlKey){pos[i][4]+=ev.shiftKey?-10:10;$('#say').textContent=`${n} ${Math.round(pos[i][4])}도`}else if(ev.key==='Escape'){pick(null);return}else return;if(!e.classList.contains('on'))pos[i][5]=++top;pick(e);put(i);keep()});
const glide=()=>{board.classList.add('glide');setTimeout(()=>board.classList.remove('glide'),700)};
$('#mess').onclick=()=>{glide();pick(null);const[W,H]=BW();pos.forEach((p,i)=>{p[0]=W*(.1+Math.random()*.8);p[1]=H*(.1+Math.random()*.66);p[4]=(Math.random()-.5)*(J[S[i][0]]?70:110);put(i)});keep();$('#say').textContent='조각을 흩어 놓았습니다'};
$('#tidy').onclick=()=>{glide();pick(null);pos=home();top=20;pcs.forEach((_,i)=>put(i));store(key(),null);$('#say').textContent='조각이 제자리로 돌아왔습니다'};

/* 첫 화면 바탕: 햇살 무늬 위에 찢은 종이를 겹친다 */
const rays=(cx,cy,n,R,c)=>Array.from({length:n},(_,i)=>{const a=(i+.27)/n*Math.PI*2,b=a+Math.PI/n;return`<path fill="${c}" d="M${cx} ${cy}L${(cx+R*Math.cos(a)).toFixed()} ${(cy+R*Math.sin(a)).toFixed()}L${(cx+R*Math.cos(b)).toFixed()} ${(cy+R*Math.sin(b)).toFixed()}Z"/>`}).join('');
const dots=(x,y,w,h,g,c,dir)=>{let o='';for(let j=0;j*g*.5<h;j++)for(let i=0;i*g<w;i++){const X=x+i*g+(j%2?g/2:0),Y=y+j*g*.5,t=dir==='x'?1-(X-x)/w:dir==='u'?(Y-y)/h:1-(Y-y)/h,r=g*.4*Math.sqrt(Math.max(0,t));if(r>.8)o+=`M${(X-r).toFixed(1)} ${Y.toFixed(1)}a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(2*r).toFixed(1)} 0a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(-2*r).toFixed(1)} 0`}return`<path fill="${c}" d="${o}"/>`};
const lines=(x,y,w,h,seed)=>{const R=rng(seed);let o='';for(let c=0;c<3;c++)for(let j=0;j*9<h;j++)o+=`M${x+c*w/3} ${y+j*9}h${(w/3-12)*(j%6===5?.3+R()*.5:1)}`;return`<path d="${o}" stroke="#15110f" stroke-width="3.4" opacity=".55"/>`};
function ground(){const[W,H]=BW(),m=small.matches,g=$('#ground');g.setAttribute('viewBox',`0 0 ${W} ${H}`);
g.innerHTML=`<path fill="#ffcf0a" d="M0 0h${W}v${H}H0z"/>${m?rays(200,330,18,900,'#ffe04f'):rays(720,430,22,1200,'#ffe04f')}`+(m?
 scrap(-30,-30,190,250,'#7fd2ff',3,-3)+dots(0,0,160,120,13,'#1c38d8')+scrap(236,-30,190,210,'#ff4d9d',9,4)+scrap(-30,330,130,300,'#00a35f',21,-3,'url(#chkG)')+scrap(210,330,220,330,'#7fd2ff',14,3)+dots(230,470,170,190,13,'#f1331b','u')+scrap(-20,650,440,190,'#f1331b',33,-1):
 scrap(-50,-60,520,420,'#7fd2ff',3,-4)+dots(-10,0,440,250,22,'#1c38d8')+scrap(420,-50,250,300,'#fffdf6',5,3)+lines(440,10,215,230,4)+scrap(640,-70,470,330,'#ff4d9d',9,3)+scrap(-60,560,400,380,'#00a35f',21,-5,'url(#chkG)')+scrap(1020,-40,520,420,'#f1331b',14,5)+dots(1050,60,420,300,22,'#ffcf0a','x')+scrap(1060,520,450,420,'#7fd2ff',18,-4)+dots(1090,560,360,300,22,'#ff4d9d','u')+scrap(640,640,420,300,'#ffa3cd',27,2)+scrap(520,560,190,130,'#fffdf6',40,-7)+lines(535,575,165,100,8))}
ground();

/* 구역이 바뀌는 자리는 찢은 종이로 덮는다 */
$$('.lineup,.mine,.map,.ticket,.paper,footer').forEach((s,i)=>{const e=(sd,y,r)=>torn(-20,y,1480,200,sd,r,15);s.insertAdjacentHTML('afterbegin',`<svg class="tear" viewBox="0 0 1440 44" preserveAspectRatio="none" aria-hidden="true"><path d="${e(70+i,10,11)}" fill="#15110f" opacity=".2"/><path d="${e(70+i,14,11)}" fill="#fffdf6"/><path d="${e(90+i,27,9)}" fill="var(--bg)"/></svg>`)});

/* 오려 붙인 제목 */
$$('.ransom').forEach(h=>{const t=h.textContent,R=rng(11),C=[['#15110f','#ffcf0a'],['#f1331b','#fffdf6'],['#fffdf6','#1c38d8'],['#1c38d8','#ffcf0a'],['#ffcf0a','#15110f'],['#00663f','#ffb9d8'],['#fffdf6','#c81408']];let i=0;h.innerHTML=`<span class="vh">${t}</span><span aria-hidden="true">${t.split(' ').map(w=>`<span class="w">${[...w].map(c=>{const[b,f]=C[i++%C.length],p=()=>(R()*9).toFixed(1);return`<i style="background:${b};color:${f};rotate:${((R()-.5)*13).toFixed(1)}deg;translate:0 ${((R()-.5)*.16).toFixed(2)}em;font-size:${(.86+R()*.32).toFixed(2)}em;clip-path:polygon(${p()}% ${p()}%,${100-p()}% ${p()}%,${100-p()}% ${100-p()}%,${p()}% ${100-p()}%)">${c}</i>`}).join('')}</span>`).join(' ')}</span>`});

/* 공연 24개. [날, 무대, 시작, 끝, 제목, 누가, 사진] */
const ST=['제본소 마당','셔터 앞','인쇄소 옥상','지하 활판실'],DAY=['15일 토','16일 일'];
const A=[
[0,0,'13:00','13:50','북부터 깨우기','두들패 길놀이','drum'],[0,0,'16:00','17:10','호랑이 장가가는 날','극단 빨래집게 탈놀이','tiger'],[0,0,'19:30','21:00','나팔 셋, 아코디언 하나','삼거리 브라스','trumpet'],
[0,1,'14:00','15:00','셔터 열두 장에 그리기','누구나 참여, 물감 제공',''],[0,1,'17:00','18:20','골목 롤러장','롤러화 무료 대여','skate'],[0,1,'20:30','21:40','셔터 디스코','디제이 형광펜','dancer'],
[0,2,'13:30','14:20','빨랫줄 인형극','극단 빨래집게',''],[0,2,'15:00','15:50','수박 빨리 먹기 예선','선착순 서른 명','melon'],[0,2,'18:30','19:40','해 질 때 기타 둘','오후반',''],
[0,3,'14:30','15:50','납활자로 이름 찍기','한 번에 여덟 명',''],[0,3,'16:40','17:40','인쇄기 합주','기름때 사중주',''],[0,3,'20:00','21:00','귀신 목소리 낭독회','불 끄고 듣습니다',''],
[1,0,'13:00','14:00','꽹과리, 배워서 바로 치기','두들패','drum'],[1,0,'15:30','16:40','할머니 합창단과 전자피아노','골목 합창단',''],[1,0,'20:00','21:30','다 같이 강강술래','손만 잡으면 됩니다','dancer'],
[1,1,'13:40','14:50','종이 호랑이 탈 만들기','풀과 가위 제공','tiger'],[1,1,'16:20','17:10','줄넘기 춤 싸움','심판은 관객',''],[1,1,'18:30','19:20','작업복 패션쇼','골목 사장님 아홉 분','skate'],
[1,2,'14:20','15:10','만담, 사장님과 알바','만담패 야근수당',''],[1,2,'16:00','17:00','수박 빨리 먹기 결선','씨 뱉기 포함','melon'],[1,2,'20:20','21:30','옥상 무성영화','피아노는 현장에서',''],
[1,3,'15:00','16:10','망점 포스터 찍기','두 가지 색으로',''],[1,3,'17:20','18:30','나팔 혼자 한 시간','삼거리 브라스 막내','trumpet'],[1,3,'19:00','20:10','밤의 판소리','호랑이 대목만','']].map((a,id)=>({id,day:a[0],st:a[1],from:a[2],to:a[3],t:a[4],by:a[5],img:a[6],a:min(a[2]),b:min(a[3])}));
function min(s){const[h,m]=s.split(':');return h*60+ +m}
let picks=[...new Set([store('picks')].flat())].filter(i=>Number.isInteger(i)&&A[i]),day=0,ask=null;
const mine=()=>picks.map(i=>A[i]).sort((x,y)=>x.day-y.day||x.a-y.a);
const over=(x,y)=>x.id!==y.id&&x.day===y.day?Math.max(0,Math.min(x.b,y.b)-Math.max(x.a,y.a)):0;
const clash=x=>mine().filter(y=>over(x,y));

function table(){const HR=[13,14,15,16,17,18,19,20,21];
$('#table').innerHTML=`<div class="hours" aria-hidden="true">${HR.map(h=>`<span style="--t:${(h-13)*60}">${h}시</span>`).join('')}</div>`+ST.map((s,k)=>`<div class="col" style="--c:${k}"><h3>${s}</h3><ul>${A.filter(a=>a.day===day&&a.st===k).map(a=>{const R=rng(a.id+5),j=()=>(R()*2.4).toFixed(1),z=(y,f)=>Array.from({length:13},(_,i)=>{const q=f?12-i:i;return`${(q/12*100).toFixed(1)}% calc(${y} ${f?'-':'+'} ${(R()*5).toFixed(1)}px)`}).join(',');return`<li style="--t:${a.a-780};--d:${a.b-a.a};--o:${a.a};--tilt:${((R()-.5)*2.4).toFixed(2)}deg"><button type="button" class="fly s${a.id%8}" data-id="${a.id}" aria-pressed="${picks.includes(a.id)}"><span class="rim" style="clip-path:polygon(${z('0%',0)},${100-j()}% 50%,${z('100%',1)},${j()}% 50%)"><span class="pap" style="clip-path:polygon(${z('0%',0)},${100-j()}% 50%,${z('100%',1)},${j()}% 50%)">${a.img?`<img src="img/${a.img}.webp" alt="" loading="lazy" width="120" height="120">`:''}<span class="tm">${a.from}<small> - ${a.to}</small></span><strong>${a.t}</strong><span class="by"><span class="sg">${s}, </span>${a.by}</span></span></span><span class="stamp" aria-hidden="true">붙임</span></button></li>`}).join('')}</ul></div>`).join('')}
$$('[name=day]').forEach(r=>r.onchange=()=>{day=+r.value;ask=null;table();dock()});
$('#table').onclick=e=>{const b=e.target.closest('.fly');if(!b)return;const a=A[b.dataset.id];ask=null;if(picks.includes(a.id))picks=picks.filter(i=>i!==a.id);else{const c=clash(a);if(c.length)ask={a,c};else picks.push(a.id)}sync();if(ask)$('#dock button').focus({preventScroll:true})};
function dock(){const d=$('#dock'),n=picks.length;d.hidden=!n&&!ask;d.classList.toggle('warn',!!ask);if(ask){const{a,c}=ask;d.innerHTML=`<p role="alert"><b>${c.length>1?`${c.length}개와 겹칩니다.`:`${over(a,c[0])}분 겹칩니다.`}</b> ${c.map(x=>`${x.t} <i>${x.from} - ${x.to}</i>`).join(', ')}</p><span><button type="button" data-do="swap">이걸로 바꾸기</button><button type="button" data-do="both">${c.length>1?'모두':'둘 다'} 붙이기</button><button type="button" data-do="no">안 붙이기</button></span>`}
else if(n){const m=mine(),k=m.filter(x=>clash(x).length).length;d.innerHTML=`<p role="status"><b>${n}개 붙였습니다.</b> ${k?`${k}개는 시간이 겹칩니다.`:`${DAY[m[0].day]} ${m[0].from}, ${m[0].t}부터 시작`}</p><a href="#mine">내 일정표 보기</a>`}}
$('#dock').onclick=e=>{const k=e.target.dataset?.do;if(!k)return;const{a,c}=ask;if(k==='swap')picks=picks.filter(i=>!c.some(x=>x.id===i));if(k!=='no')picks.push(a.id);ask=null;sync();$(`[data-id="${a.id}"]`)?.focus({preventScroll:true})};
function sync(){store('picks',picks);if(ask&&!(ask.c=clash(ask.a)).length)ask=null;$$('.fly').forEach(b=>b.setAttribute('aria-pressed',picks.includes(+b.dataset.id)));$('#cnt').textContent=picks.length||'';dock();list();draw();hint()}

/* 내 일정표 */
const INK=[['노랑','#ffcf0a','#ffe04f','#f1331b','#7fd2ff'],['분홍','#ff8dbf','#ffa9cf','#1c38d8','#ffcf0a'],['하늘','#7fd2ff','#9fdfff','#f1331b','#ffcf0a'],['초록','#00a35f','#0fb36e','#ff4d9d','#ffcf0a']];
let opt=Object.assign({ink:0,who:'',seed:1},store('opt'));if(!Number.isInteger(opt.ink)||!INK[opt.ink])opt.ink=0;opt.who=typeof opt.who==='string'?opt.who.slice(0,8):'';if(!Number.isSafeInteger(opt.seed))opt.seed=1;
$('#inks').innerHTML=INK.map((k,i)=>`<label><input type="radio" name="ink" value="${i}" ${i===opt.ink?'checked':''}><span style="background:linear-gradient(115deg,${k[1]} 58%,${k[3]} 58% 80%,${k[4]} 80%)"></span>${k[0]}</label>`).join('');
$('#who').value=opt.who;$('#who').oninput=e=>{opt.who=e.target.value;store('opt',opt);draw()};$$('[name=ink]').forEach(r=>r.onchange=()=>{opt.ink=+r.value;store('opt',opt);draw()});
$('#again').onclick=()=>{opt.seed++;store('opt',opt);draw();$('#pmsg').textContent='포스터 배경 조각을 새로 배치했습니다.'};
function list(){const m=mine();$('#picks').innerHTML=m.length?[0,1].filter(d=>m.some(x=>x.day===d)).map(d=>`<h3>${DAY[d]}</h3><ul>${m.filter(x=>x.day===d).map(x=>`<li><span>${x.from}</span><span><b>${x.t}</b><small>${ST[x.st]}${clash(x).length?`, <em>겹침: ${clash(x)[0].t}${clash(x).length>1?` 외 ${clash(x).length-1}개`:''}</em>`:''}</small></span><button type="button" data-rm="${x.id}" aria-label="${x.t} 떼기">떼기</button></li>`).join('')}</ul>`).join(''):`<p class="none">아직 붙인 공연이 없습니다. <a href="#lineup">전단 벽에서 골라 오세요.</a><button type="button" data-luck>안 겹치게 여섯 개 채우기</button></p>`}
$('#picks').onclick=e=>{if('luck' in (e.target.dataset||{})){for(const a of [...A].sort(()=>Math.random()-.5))if(picks.length<6&&!clash(a).length&&mine().filter(x=>x.day===a.day).length<3)picks.push(a.id);sync();$('#pmsg').textContent='겹치지 않게 여섯 개를 골라 붙였습니다. 바꾸고 싶은 공연은 떼고 다시 고르세요.';$('#picks button').focus({preventScroll:true});return}const i=e.target.dataset?.rm;if(i===undefined)return;picks=picks.filter(p=>p!==+i);sync();($('#picks button')||$('#picks a')).focus({preventScroll:true})};

/* 포스터는 손을 놓은 뒤 한가할 때 그린다. 사진은 화면 밖에서 미리 풀어 두고(ImageBitmap), 이름이나 공연이 바뀌어도 그대로인 바탕은 따로 그려 두었다가 얹는다 */
const IM={},img=n=>IM[n]??=fetch(`img/${n}.webp`,{cache:'force-cache'}).then(r=>r.blob()).then(b=>createImageBitmap(b)).catch(()=>null);
let rips=new Map,old=rips;const rip=(...a)=>{const k=a.join();let p=rips.get(k)||old.get(k);if(!p)p=new Path2D(torn(...a));rips.set(k,p);return p}; // 찢은 종이 모양은 바로 앞 그림에서 쓴 것까지 다시 쓴다
const sh=(c,on,b=14,y=8)=>{c.shadowColor=on?'rgb(0 0 0/.36)':'transparent';c.shadowBlur=on?b:0;c.shadowOffsetX=on?3:0;c.shadowOffsetY=on?y:0};
const paper=(c,x,y,w,h,f,s,r=0,ro=9)=>{c.save();c.translate(x+w/2,y+h/2);c.rotate(r*Math.PI/180);c.translate(-w/2,-h/2);sh(c,1);c.fillStyle='#fffdf6';c.fill(rip(-6,-5,w+12,h+11,s+50,ro+1,8));sh(c,0);c.fillStyle=f;c.fill(rip(0,0,w,h,s,ro,11));c.restore()};
let bk,bkey;
function base(K,ims,q){const W=1200,H=1680,R=()=>q.shift(),sd=opt.seed*13;if(!bk){bk=document.createElement('canvas');bk.width=W;bk.height=H}const c=bk.getContext('2d');c.fillStyle=K[1];c.fillRect(0,0,W,H);
c.fillStyle=K[2];for(let i=0;i<20;i++){const a=i/20*Math.PI*2+R()*.02,b=a+Math.PI/20;c.beginPath();c.moveTo(600,420);c.lineTo(600+2200*Math.cos(a),420+2200*Math.sin(a));c.lineTo(600+2200*Math.cos(b),420+2200*Math.sin(b));c.fill()}
paper(c,-60,-60,620,480,K[4],sd,-5+R()*4);paper(c,760,-70,520,420,K[3],sd+1,3+R()*4);paper(c,-40,1230,560,520,K[3],sd+2,-4+R()*3);paper(c,700,1180,580,560,K[4],sd+3,3+R()*4);
c.fillStyle='#15110f';c.beginPath();for(let j=0;j<16;j++)for(let i=0;i<30;i++){const r=9*Math.sqrt(1-j/16)*(1-i/34),x=14+i*21+(j%2)*10,y=16+j*19;c.moveTo(x+r,y);c.arc(x,y,r,0,7)}c.fill();
// 왁자
const sx=1130/1440,sy=.62;for(const [k,[x,y,w,h,r]] of S.slice(0,6)){c.save();c.translate(35+x*sx,40+y*sy);c.rotate((r+(R()-.5)*3)*Math.PI/180);c.scale(w*sx/J[k][4],h*sy/J[k][5]);c.translate(-J[k][4]/2,-J[k][5]/2);const p=new Path2D(J[k][1]);sh(c,1);c.lineWidth=20;c.lineJoin='round';c.strokeStyle=c.fillStyle='#fffdf6';c.stroke(p);sh(c,0);c.fill(p,'evenodd');c.fillStyle=J[k][2];c.fill(p,'evenodd');c.restore()}
const paste=(im,x,y,w,r)=>{if(!im)return;c.save();c.translate(x,y);c.rotate(r*Math.PI/180);sh(c,1,18,10);const h=w*im.height/im.width;c.drawImage(im,-w/2,-h/2,w,h);c.restore()};
const J2=()=>(R()-.5)*16;paste(ims[0],212,180,212,-6+J2());paste(ims[1],600,150,270,J2());paste(ims[2],770,470,270,-4+J2());paste(ims[3],1010,500,210,10+J2())}
let turn=0,drawn;const draw=()=>drawn=poster(++turn);
/* 화면에 보이는 포스터. 기운 캔버스가 하나라도 보이면 스크롤하는 동안 합성기가 화면 전체를 장마다 다시 그린다.
   그래서 화면 해상도로 미리 돌려 그려 두고, 놓을 때는 기운 틀 안에서 거꾸로 돌려 반듯하게 놓는다 */
let bw=0,bh=0,px=1;const face=()=>{if(!bw)return;const f=$('#face'),t=1.4*Math.PI/180,s=Math.sin(t),k=Math.cos(t),w=bw+2*Math.ceil((bw*k+bh*s-bw)/2+1),h=bh+2*Math.ceil((bh*k+bw*s-bh)/2+1),q=px/(devicePixelRatio||1),W=Math.round(w*px),H=Math.round(h*px),g=f.getContext('2d');
if(f.width!==W||f.height!==H){f.width=W;f.height=H;f.style.cssText=`width:${w*q}px;height:${h*q}px;left:${(bw-w)/2*q}px;top:${(bh-h)/2*q}px`}else{g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H)}g.translate(W/2,H/2);g.rotate(-t);g.scale(px,px);g.drawImage($('#poster'),-bw/2,-bh/2,bw,bh)};
{const o=new ResizeObserver(([e])=>{const b=e.devicePixelContentBoxSize?.[0],d=devicePixelRatio||1,{width:w,height:h}=e.contentRect;bw=b?b.inlineSize:Math.round(w*d);bh=b?b.blockSize:Math.round(h*d);px=Math.abs(bw-w*d)<2?1:d;face()}),p=$('#poster');try{o.observe(p,{box:'device-pixel-content-box'})}catch{o.observe(p)}} // 화면 배율만 바뀌어도 다시 그린다
async function poster(my){const cv=$('#poster'),m=mine(),ink=opt.ink,K=INK[ink],who=opt.who.trim();
const text='왁자의내일정표을지로인쇄골목월토요일겹침여기에붙습니다전단을골라'+who+m.map(x=>x.t+ST[x.st]).join('')+'0123456789:.-, ';
const want=[...new Set(m.map(x=>x.img).filter(Boolean))],fill=['tiger','trumpet','dancer','drum'].filter(k=>!want.includes(k)),cut=[...want,...fill].slice(0,4);
const [ims,gr,cr]=await Promise.all([Promise.all(cut.map(img)),img('grain'),img('crumple'),document.fonts.load('40px "Gasoek One"',text),document.fonts.load('900 30px "Gothic A1"',text),document.fonts.load('700 30px "Gothic A1"',text),document.fonts.load('500 30px "Gothic A1"',text)]);if(my===turn)await rest();if(my!==turn)return;
const W=1200,H=1680,c=cv.getContext('2d'),R=rng(opt.seed*97+3),q=Array.from({length:34},R),sd=opt.seed*13,key=[ink,opt.seed,cut].join();old=rips;rips=new Map;
if(bkey!==key){base(K,ims,q);bkey=key;await rest();if(my!==turn)return}c.setTransform(1,0,0,1,0,0);c.fillStyle=K[1];c.fillRect(0,0,W,H);c.drawImage(bk,0,0);
// 날짜와 공연
const ds=[0,1].filter(d=>m.some(x=>x.day===d)),top=670,room=850;
// 폭에 들어갈 때까지 1px 씩 줄인다. 글자 폭은 크기에 비례하니 들어갈 만한 크기 가까이로 건너뛰어 시작한다
const ft=(t,f,mx,sz,min=16)=>{const w=z=>{c.font=`${f===G?'':'900 '}${z}px ${f}`;return c.measureText(t).width},a=w(sz);if(a<=mx)return;sz-=Math.min(Math.ceil(sz-min)-1,Math.max(1,Math.floor(sz*(1-mx/a))-1));while(w(sz)>mx&&--sz>min);};
const G='"Gasoek One"',Q='"Gothic A1"',P='"Gothic A1"',SK=[['#fffdf6','#15110f','#c81408'],['#15110f','#ffcf0a','#fffdf6'],['#f1331b','#fffdf6','#fffdf6'],['#1c38d8','#fffdf6','#ffcf0a'],['#ffcf0a','#15110f','#15110f'],['#00663f','#ffb9d8','#fffdf6']];
c.textBaseline='middle';
if(!ds.length){paper(c,110,760,980,330,'#fffdf6',sd+8,-2);c.save();c.translate(600,925);c.rotate(-.035);c.textAlign='center';c.fillStyle='#15110f';c.font=`92px ${G}`;c.fillText('여기에 붙습니다',0,-34);c.font=`700 36px ${P}`;c.fillText('전단을 골라 오세요',0,62);c.restore();c.textAlign='left'}
ds.forEach((d,q)=>{const n=m.filter(x=>x.day===d),two=ds.length===2,w=two?540:1060,x0=two?46+q*566:70,hh=Math.min(two?204:222,(room-120)/n.length);
paper(c,x0,top,two?250:320,96,d?'#f1331b':'#1c38d8',sd+20+q,-3+q*4,5);c.save();c.translate(x0+(two?125:160),top+50);c.rotate((-3+q*4)*Math.PI/180);c.textAlign='center';c.fillStyle='#fffdf6';c.font=`900 58px ${Q}`;c.fillText(DAY[d],0,2);c.restore();c.textAlign='left';
n.forEach((x,i)=>{const s=SK[(x.id*5+q)%6],y=top+118+i*hh,h=hh-14,r=(R()-.5)*(h<72?1:2.2),dx=(R()-.5)*22;paper(c,x0+dx,y,w,h,s[0],sd+30+x.id,r,4);c.save();c.translate(x0+dx+w/2,y+h/2);c.rotate(r*Math.PI/180);c.translate(-w/2,0);const tw=two?128:190;c.fillStyle=s[2];ft(x.from,Q,tw-18,Math.min(two?48:70,h*.62));c.fillText(x.from,22,2);c.fillStyle=s[1];const one=h<72,wh=ST[x.st];ft(x.t,Q,w-tw-50-(one?130:0),Math.min(two?48:70,h*(one?.55:.42)));c.fillText(x.t,tw+22,one?2:-h*.16);c.font=`700 ${Math.min(26,h*.34)}px ${P}`;if(one){c.textAlign='right';c.fillText(wh,w-20,clash(x).length?h*.24:2);c.textAlign='left'}else c.fillText(`${wh}, ${x.to}까지`,tw+22,h*.25);if(clash(x).length){c.fillStyle='#fffdf6';c.strokeStyle='#c81408';const big=h>=140,z=one?h*.4:h>=100?30:22,bx=big?30:w-20-z*1.23,by=big?8-h/2:one?-h*.2:h*.25;c.lineWidth=big?5:2.5;c.beginPath();big?c.arc(bx,by,33,0,7):c.rect(bx-z*1.23,by-z/2,z*2.46,z);c.fill();c.stroke();c.fillStyle='#c81408';c.textAlign='center';c.font=`900 ${big?24:z*.82}px ${Q}`;c.fillText('겹침',bx,by+(big?2:1))}c.restore();c.textAlign='left'})});
// 이름과 장소
const nm=who?`${who}의 일정표`:'내 일정표';c.font=`900 54px ${Q}`;const nw=Math.min(640,c.measureText(nm).width+70);paper(c,44,1550,nw,88,'#15110f',sd+60,-2,4);c.save();c.translate(80,1594);c.rotate(-.035);c.fillStyle='#ffcf0a';ft(nm,Q,nw-64,54);c.fillText(nm,0,2);c.restore();
paper(c,W-470,1562,430,76,'#fffdf6',sd+61,1.4,4);c.save();c.translate(W-255,1600);c.rotate(.024);c.textAlign='center';c.fillStyle='#15110f';c.font=`700 30px ${P}`;c.fillText('5.15 - 5.16 을지로 인쇄골목',0,1);c.restore();c.textAlign='left';
// 종이 결은 무늬(createPattern)로 채우지 않는다. 사진으로 만든 무늬를 쓰면 크롬이 캔버스를 그래픽 칩에서 내려 그림마다 화면이 멈춘다
if(cr){c.globalCompositeOperation='soft-light';c.globalAlpha=.5;c.drawImage(cr,150,0,700,900,0,0,W,H);c.globalAlpha=1;c.globalCompositeOperation='source-over'}if(gr){c.globalAlpha=.42;for(let y=0;y<H;y+=gr.height)for(let x=0;x<W;x+=gr.width)c.drawImage(gr,x,y);c.globalAlpha=1}
cv.setAttribute('aria-label',m.length?`내 일정표 포스터. ${m.map(x=>`${DAY[x.day]} ${x.from} ${x.t}`).join(', ')}`:'아직 비어 있는 일정표 포스터');cv.dataset.n=m.length;cv.dataset.v=my;face()}
// PNG 로 굽는 일은 워커가 한다. 화면은 멈추지 않고, toBlob 처럼 화면이 바쁘다고 밀리지도 않는다. 워커를 못 쓰는 곳에서는 바로 바꾼다
let wk;const png=async cv=>{try{wk??=new Worker(URL.createObjectURL(new Blob(['onmessage=async({data:b})=>{try{const c=new OffscreenCanvas(b.width,b.height);c.getContext("bitmaprenderer").transferFromImageBitmap(b);postMessage(await c.convertToBlob({type:"image/png"}))}catch{postMessage(0)}}'],{type:'text/javascript'})));
const b=await createImageBitmap(cv);return await new Promise((r,j)=>{wk.onmessage=e=>e.data?r(e.data):j();wk.onerror=j;wk.postMessage(b,[b])})}catch{wk=null;return new Blob([Uint8Array.from(atob(cv.toDataURL('image/png').split(',')[1]),x=>x.charCodeAt(0))],{type:'image/png'})}};
let busy;$('#png').onclick=async()=>{const p=$('#pmsg');if(!picks.length){p.textContent='아직 붙인 공연이 없습니다. 전단을 하나 이상 붙인 뒤에 저장해 주세요.';return}if(busy)return;busy=true;
try{await drawn.catch(()=>0);const a=document.createElement('a');a.href=URL.createObjectURL(await png($('#poster')));a.download='wakja-poster.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3e3);p.textContent='내 일정표 포스터를 이미지로 저장했습니다.'}finally{busy=false}};
new IntersectionObserver(([e])=>$('.hero').classList.toggle('away',!e.isIntersecting)).observe($('.hero'));

/* 골목 지도: 덩어리를 찍고 남은 자리가 골목이다 */
const B=[['M40 40L250 28L262 170L52 186Z','win'],['M290 26L470 20L476 120L298 134Z','hat'],['M508 18L700 24L694 150L512 138Z','pt'],['M738 26L960 40L952 176L732 156Z','win'],['M44 226L186 214L200 400L58 412Z','pt'],['M390 168L560 172L552 262L396 268Z','hat2'],['M600 180L696 186L690 330L592 322Z','win'],['M744 194L950 214L944 330L738 318Z','hat'],['M60 452L204 440L214 600L70 612Z','hat2'],['M254 470L420 462L424 560L260 572Z','win'],['M604 368L700 372L704 500L612 498Z','hat'],['M66 652L220 640L230 820L74 832Z','hat'],['M270 612L426 602L430 700L276 708Z','pt'],['M274 746L520 738L522 830L278 834Z','win'],['M566 726L716 718L722 822L570 828Z','pt'],['M760 700L950 690L946 820L764 826Z','hat2']];
const X=[['M238 214L356 206L360 420L244 428Z',[300,315]],['M462 306L556 300L566 660L472 668Z',[514,484]],['M744 366L944 372L938 520L740 512Z',[842,442]],['M612 548L700 540L938 562L932 652L614 672Z',[770,606]]];
$('#alley').innerHTML=`<g class="ink">${B.map(b=>`<path d="${b[0]}" fill="url(#${b[1]})" stroke="#17246e" stroke-width="4"/>`).join('')}</g><g>${X.map((x,i)=>`<path class="red" data-s="${i}" d="${x[0]}" transform="translate(5 4)"/><path d="${x[0]}" fill="none" stroke="#17246e" stroke-width="5"/>`).join('')}</g><path d="M4 640C120 632 236 640 242 590S236 446 330 446S440 440 440 300S580 288 580 344S580 530 590 700" fill="none" stroke="#fffdf6" stroke-width="13" stroke-linecap="round"/><path d="M4 640C120 632 236 640 242 590S236 446 330 446S440 440 440 300S580 288 580 344S580 530 590 700" fill="none" stroke="#c81408" stroke-width="6" stroke-dasharray="3 17" stroke-linecap="round"/>`;
const SI=[['마당','옛 제본소 안마당입니다. 의자 120개를 놓고 가장 큰 공연을 올리며, 비를 가리는 천막이 있습니다.','입구 천막 바로 앞'],['셔터','주말에 셔터를 내린 가게 열두 곳 앞이 그대로 무대입니다. 의자 없이 서서 보고, 앞쪽에서 자유롭게 춤출 수 있습니다.','입구 천막에서 1분'],['옥상','인쇄소 건물 4층 옥상입니다. 한 번에 예순 명까지 올라갈 수 있고, 해는 저녁 7시 반쯤 집니다.','입구 천막에서 2분, 계단 또는 화물 승강기'],['지하','지금도 쓰는 활판 인쇄기 옆에 마흔 자리를 놓습니다. 공연이 시작되면 문을 닫으니 늦지 않게 오세요.','입구 천막에서 3분, 계단 열네 칸']];
$('#pins').innerHTML=X.map((x,i)=>`<button type="button" data-s="${i}" style="left:${x[1][0]/10}%;top:${x[1][1]/8.6}%" aria-pressed="false">${SI[i][0]}</button>`).join('')+'<span class="st" style="left:10%;top:74.2%">3가역 9번</span><span class="st" style="left:35%;top:51.8%">천막</span>';
function stage(k){$$('#pins button').forEach((b,i)=>b.setAttribute('aria-pressed',i===k));$$('#alley .red').forEach((b,i)=>b.classList.toggle('on',i===k));$('#stage').innerHTML=`<h3>${ST[k]}</h3><p class="far">${SI[k][2]}</p><p>${SI[k][1]}</p><div class="two">${[0,1].map(d=>`<div><h4>${DAY[d]}</h4><ul>${A.filter(a=>a.day===d&&a.st===k).map(a=>`<li><b>${a.from}</b> ${a.t}</li>`).join('')}</ul></div>`).join('')}</div>`}
$('#pins').onclick=e=>{const b=e.target.closest('button');if(b)stage(+b.dataset.s)};stage(0);

/* 표 */
let n=1;const KD=['토요일 하루표','일요일 하루표','이틀표'],PR=[20000,20000,32000],kd=()=>+$('[name=k]:checked').value;
function sum(){$('#n').value=n;const w=PR[kd()]*n;$('#won').innerHTML=`${w.toLocaleString('ko-KR')}<small>원</small>`;$('#won').style.setProperty('--em',w<1e5?4.2:4.9);$('#what').textContent=`${KD[kd()]} ${n}장`;hint()}
function hint(){const d=[...new Set(mine().map(x=>x.day))],k=kd(),o=d.length===1&&k!==d[0];$('#tip').textContent=o?`일정표에는 ${DAY[d[0]]}요일 공연만 있습니다. ${k===2?'하루표로도 충분합니다.':`${DAY[k].slice(-1)}요일 하루표로는 볼 수 없습니다.`}`:d.length===2&&k!==2?`일정표에 ${DAY[1-k]}요일 공연도 있습니다. 모두 보려면 이틀표가 필요합니다.`:''}
$$('.step button').forEach(b=>b.onclick=()=>{const v=n+ +b.dataset.d;$('#err').textContent=v>8?'한 번에 여덟 장까지 끊을 수 있습니다.':v<1?'한 장 이상 골라 주세요.':'';n=lim(v,1,8);sum()});$$('[name=k]').forEach(r=>r.onchange=sum);
function done(o,f){$('#done').innerHTML=o?`<div class="tk"><div><span>왁자 입장권</span><strong>${esc(o.name)}</strong><span>${KD[o.k]} ${o.n}장, ${won(PR[o.k]*o.n)}</span></div><p>${o.k===2?'5월 15일과 16일':o.k?'5월 16일':'5월 15일'}, 입구 천막에서 이름을 말하고 손목띠를 받으세요.</p><button type="button">예매 취소</button></div>`:'';if(o)$('#done button').onclick=()=>{store('ticket',null);done(null);$('#name').focus()};if(f)$('#done').focus()}
$('#form').onsubmit=e=>{e.preventDefault();const name=$('#name').value.trim();$('#err').textContent=name?'':'표에 적을 이름을 써 주세요. 별명도 됩니다.';$('#name').setAttribute('aria-invalid',!name);if(!name)return $('#name').focus();const o={name,n,k:kd()};store('ticket',o);done(o,true)};
{const o=store('ticket');if(o&&typeof o.name==='string'&&o.name.trim()&&o.name.length<=12&&[0,1,2].includes(o.k)&&Number.isInteger(o.n)&&o.n>=1&&o.n<=8)done(o)}

const word=(one)=>S.slice(0,6).map(([k,[x,y,w,h,r]])=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${w/J[k][4]} ${h/J[k][5]}) translate(${-J[k][4]/2} ${-J[k][5]/2})"><path d="${J[k][1]}" fill="${one||k==='wo'||k==='j'?'#ffcf0a':J[k][2]}" fill-rule="evenodd"/>${J[k][3]&&!one?`<path d="${J[k][1]}" fill="${J[k][3]}" fill-rule="evenodd"/>`:''}</g>`).join('');
$('#foot').innerHTML=word();$('.mark').innerHTML=`<svg viewBox="0 20 1440 820" aria-hidden="true">${word(1)}</svg>`;
table();sum();sync();
