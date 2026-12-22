const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* 여는 동안: 글꼴 조각이 묶음으로 올 때마다 화면 밖 구역까지 다시 짜느라 판이 멈춘다. 그래서 화면 밖 구역은 접어 두고(html.hold) 조각을 먼저 다 받은 뒤, 위에서부터 한 장에 4ms 어치씩 편다. 그 전에 누르거나 글쇠를 치면 한꺼번에 편다 */
const root=document.documentElement,later=root.classList.contains('hold')?$$('.days,.plan,.close,footer'):[];
function spread(all){const t=performance.now();while(later.length&&(all===true||performance.now()-t<4)){const e=later.shift();e.classList.add('on');if(e.id==='days')mini();e.offsetHeight}if(later.length)requestAnimationFrame(spread);else root.classList.remove('hold')}
const esc=s=>String(s).replace(/[<>&"]/g,c=>`&#${c.charCodeAt(0)};`),nf=n=>n.toLocaleString('ko-KR'),clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const C={tom:'#ff5a3a',lime:'#c9f03a',sky:'#77c5ff',pale:'#c4e4fb',blue:'#3d9ff8',ink:'#14181c',sun:'#ffcb2e',green:'#0a6148',white:'#fff'};

/* ── 타일 목록: 이름, 색, 허용 크기(가로×세로), 작은 그림 ── */
const T={
 N:['지금',C.sky,'32 22 42','<circle cx="54" cy="44" r="25" fill="#ffcb2e"/><path d="M-700 70C-400 40-250 92-110 82S10 48 60 64 110 60 160 56V130H-700Z" fill="#0a6148"/>'],
 F:['집중',C.tom,'22 32 21','<circle cx="50" cy="54" r="40" fill="#e23b1d"/><path d="M50 54V14A40 40 0 0 1 84.6 74Z" fill="#14181c"/><path d="M50 53C42 44 43 32 52 21C58 34 58 45 50 53Z" fill="#0a6148" transform="rotate(0 50 54)"/><path d="M50 53C42 44 43 32 52 21C58 34 58 45 50 53Z" fill="#0a6148" transform="rotate(60 50 54)"/><path d="M50 53C42 44 43 32 52 21C58 34 58 45 50 53Z" fill="#0a6148" transform="rotate(120 50 54)"/><path d="M50 53C42 44 43 32 52 21C58 34 58 45 50 53Z" fill="#0a6148" transform="rotate(180 50 54)"/><path d="M50 53C42 44 43 32 52 21C58 34 58 45 50 53Z" fill="#0a6148" transform="rotate(240 50 54)"/><path d="M50 53C42 44 43 32 52 21C58 34 58 45 50 53Z" fill="#0a6148" transform="rotate(300 50 54)"/><circle cx="50" cy="54" r="5" fill="#c9f03a"/>'],
 W:['물',C.white,'12 11 22','<path d="M22 12h56l-7 76a6 6 0 0 1-6 6H35a6 6 0 0 1-6-6z" fill="#b7ccda"/><path d="M26 46q12-8 24 0t24 0l-4 41a5 5 0 0 1-5 5H35a5 5 0 0 1-5-5z" fill="#3d9ff8"/>'],
 T:['할 일',C.white,'22 21','<rect x="14" y="14" width="72" height="72" rx="22" fill="#14181c"/><path d="M32 51l13 13 24-28" fill="none" stroke="#c9f03a" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>'],
 M:['기분',C.lime,'21 11 22','<circle cx="29" cy="38" r="17" fill="#fff"/><circle cx="71" cy="38" r="17" fill="#fff"/><circle cx="33" cy="40" r="8" fill="#14181c"/><circle cx="75" cy="40" r="8" fill="#14181c"/><path d="M24 68q26 26 52 0" fill="none" stroke="#14181c" stroke-width="8" stroke-linecap="round"/>'],
 D:['남은 날',C.tom,'11 21 22','<rect x="14" y="18" width="72" height="70" rx="14" fill="#fff"/><path d="M14 40V32a14 14 0 0 1 14-14h44a14 14 0 0 1 14 14v8z" fill="#14181c"/><path d="M36 10v16M64 10v16" stroke="#14181c" stroke-width="8" stroke-linecap="round"/><path d="M38 66l9 9 17-19" fill="none" stroke="#ff5a3a" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>'],
 S:['소리',C.ink,'22 21','<rect x="8" y="34" width="17" height="54" rx="8.5" fill="#77c5ff"/><rect x="31" y="12" width="17" height="76" rx="8.5" fill="#c9f03a"/><rect x="54" y="48" width="17" height="40" rx="8.5" fill="#fff"/><rect x="77" y="26" width="17" height="62" rx="8.5" fill="#ff5a3a"/>'],
 L:['나갈 시간',C.sun,'21 11 22 32','<rect x="22" y="8" width="58" height="86" rx="4" fill="#77c5ff"/><circle cx="66" cy="36" r="9" fill="#fff"/><path d="M22 8l34 8v86l-34-8z" fill="#14181c"/><circle cx="49" cy="58" r="4" fill="#ffcb2e"/>'],
 O:['달',C.ink,'11 22 21','<circle cx="50" cy="50" r="36" fill="#2b333b"/><path d="M50 14a36 36 0 0 1 0 72a20 36 0 0 0 0-72z" fill="#f3f0dc"/>'],
 K:['걸음',C.pale,'31 21 41','<path d="M34-300h22l-2 362H34z" fill="#14181c"/><path d="M32 58h24q4 16 22 19 12 2 12 13H32z" fill="#ff5a3a"/><path d="M32 86h58v8H32z" fill="#fff"/>'],
 B:['숨',C.sky,'11 22 21','<circle cx="50" cy="50" r="44" fill="#a5d9ff"/><circle cx="50" cy="50" r="31" fill="#d8efff"/><circle cx="50" cy="50" r="17" fill="#14181c"/>'],
 E:['한 줄',C.lime,'21 11 31','<path d="M10 74C18 48 28 48 32 66S46 82 54 66 70 62 74 72 84 78 92 70" fill="none" stroke="#14181c" stroke-width="7" stroke-linecap="round"/><path d="M60 40l22-28 12 10-22 28-15 5z" fill="#fff"/>']};
const IDS=Object.keys(T),SZ=Object.fromEntries(IDS.map(k=>[k,T[k][2].split(' ').map(s=>[+s[0],+s[1]])]));
const glyph=(k,cls='')=>`<svg class="gl ${cls}" viewBox="0 0 100 100" aria-hidden="true">${T[k][3]}</svg>`;

/* ── 배치표: 글자 하나가 칸 하나 ── */
const MAPS={
 base:{8:'NNNFFWTT NNNFFWTT MMDSSLLO KKKSSBEE',4:'NNFF NNFF WTTD WTTO MMSS BLSS KKEE',2:'NN NN MM FF FF WB WO TT TT LD SS SS KK EE'},
 work:{8:'LLLNNTTW LLLNNTTW KKKKFFMO SSEEFFBD',4:'LLLW LLLW NNTT NNTT KKKK FFMO FFBD SSEE',2:'LL LL NN NN WM WO KK TT TT FF FF SS BD EE'},
 exam:{8:'FFFDDTTW FFFDDTTW NNSSLMMO NNEEBKKK',4:'FFFW FFFW DDTT DDTT NNSS NNMM KKKO LBEE',2:'FF FF DD DD TT TT WB WO NN NN SS MM KK LE'},
 rest:{8:'NNNNMMSS NNNNMMLO WKKKBBEE WTTDBBFF',4:'NNNN NNNN MMBB MMBB WOSS WLKK TTFF DDEE',2:'NN NN MM MM BB BB SS WO WL KK TT FF DE'}};
const parse=m=>{const L={};m.split(' ').forEach((row,r)=>[...row].forEach((k,c)=>{const t=L[k]??={c,r,w:1,h:1};t.w=Math.max(t.w,c-t.c+1);t.h=Math.max(t.h,r-t.r+1)}));return L};
const rowsOf=L=>Math.max(...Object.values(L).map(t=>t.r+t.h));

/* 빈칸 없이 다시 채우기: 고정한 타일을 먼저 놓고, 나머지는 원래 자리와 크기에서 가장 덜 움직이는 답을 찾는다.
   판은 비트 두 개(칸 0-31, 32-)로 다룬다. 왼쪽 위 빈칸부터 채우므로 남은 타일은 그 뒤에만 놓인다. 거기서 드는 가장 싼 값의 합(low)에 이번 선택이 더하는 값을 얹어, 찾은 답을 넘으면 그 가지는 버린다.
   hunt 는 정한 시간만 찾고 멈췄다가 이어서 찾는다(끌 때 화면을 막지 않게). 아직이면 undefined, 답이 없으면 null */
const areas={};
// 남은 타일로 그 넓이를 꼭 채울 수 있는지(타일 모임 4096가지 × 넓이)
const areaOf=c=>{if(areas[c])return areas[c];const t=areas[c]=new Uint8Array(4096*64);t[0]=1;for(let m=1;m<4096;m++){const k=31-Math.clz32(m),p=(m&~(1<<k))*64;for(const a of new Set(SZ[IDS[k]].filter(s=>s[0]<=c).map(s=>s[0]*s[1])))for(let i=a;i<64;i++)t[m*64+i]|=t[p+i-a]}return t};
function search(prev,pin,at,cols,rows){
 const N=cols*rows,M=N+1,K=IDS.length,P=IDS.indexOf(pin);if(at.c<0||at.r<0||at.c+at.w>cols||at.r+at.h>rows)return()=>null;
 const mask=(c,r,w,h)=>{let a=0,b=0;for(let y=r;y<r+h;y++)for(let x=c;x<c+w;x++){const i=y*cols+x;i<32?a|=1<<i:b|=1<<(i-32)}return[a,b]};
 const [pa,pb]=mask(at.c,at.r,at.w,at.h),all=[],low=new Int32Array(K*M).fill(1e6),area=areaOf(cols);
 for(let k=0;k<K;k++){if(k===P)continue;const p=prev[IDS[k]];for(const[w,h]of SZ[IDS[k]]){const z=p.w!==w||p.h!==h?22+Math.abs(p.w*p.h-w*h)*8:0;
  for(let r=0;r+h<=rows;r++)for(let c=0;c+w<=cols;c++){const[a,b]=mask(c,r,w,h);if(a&pa||b&pb)continue;const m=Math.abs(p.c-c)*10+Math.abs(p.r-r)*12,v=m+z+(m?6:0),i=r*cols+c;all.push({i,v,k,a,b,n:w*h,c,r,w,h});low[k*M+i]=Math.min(low[k*M+i],v)}}
  for(let i=N-1;i>=0;i--)low[k*M+i]=Math.min(low[k*M+i],low[k*M+i+1])}
 for(const q of all)q.e=q.v-low[q.k*M+q.i];all.sort((x,y)=>x.i-y.i||x.e-y.e||x.v-y.v||x.k-y.k);
 const n=all.length,F=new Int32Array(M+1),[qe,qk,qa,qb,qn,qv]=['e','k','a','b','n','v'].map(j=>Int32Array.from(all,q=>q[j]));for(let i=0,j=0;i<=N+1;i++){while(j<n&&all[j].i<i)j++;F[i]=j}
 const D=K+1,[A,B,I,Lf,Ar,V,W,J,pick]=Array.from({length:9},()=>new Int32Array(D));let d=0,best=null,bc=1e6,t=0;
 const tt=new Int32Array(1<<15);// 본 적 있는 판(채운 칸, 남은 타일)과 그때까지의 값. 자리가 겹치면 덮어쓴다
 // 남은 타일이 칸 i 뒤에서 적어도 드는 값
 const rest=(l,i)=>{let s=0;while(l){const k=31-Math.clz32(l);s+=low[k*M+i];l^=1<<k}return s};
 const next=(a,b,i)=>{while(i<N&&(i<32?a>>>i&1:b>>>(i-32)&1))i++;return i};
 A[0]=pa;B[0]=pb;Lf[0]=((1<<K)-1)&~(1<<P);Ar[0]=N-at.w*at.h;I[0]=next(pa,pb,0);J[0]=F[I[0]];W[0]=rest(Lf[0],I[0]);
 return end=>{
  while(d>=0){if(!(++t&1023)&&performance.now()>end)return;
   const a=A[d],b=B[d],left=Lf[d],w=W[d],e=F[I[d]+1];let j=J[d];while(j<e&&w+qe[j]<bc&&(!(left>>>qk[j]&1)||a&qa[j]||b&qb[j]))j++;
   if(j>=e||w+qe[j]>=bc){d--;continue}J[d]=j+1;pick[d]=j;const na=a|qa[j],nb=b|qb[j],nl=left^1<<qk[j],nr=Ar[d]-qn[j],nv=V[d]+qv[j];
   if(!nl){if(!nr&&nv<bc){best=pick.slice(0,d+1);bc=nv}continue}
   if(!area[nl*64+nr])continue;const i=next(na,nb,I[d]+1),nw=nv+rest(nl,i);if(nw>=bc)continue;
   const h=((Math.imul(na,0x9e3779b1)^Math.imul(nl,0x85ebca6b)^Math.imul(nb,0xc2b2ae35))>>>19)*4;if(tt[h]===na&&tt[h+1]===nb&&tt[h+2]===nl&&tt[h+3]<=nv+1)continue;tt[h]=na;tt[h+1]=nb;tt[h+2]=nl;tt[h+3]=nv+1;
   d++;A[d]=na;B[d]=nb;I[d]=i;Lf[d]=nl;Ar[d]=nr;V[d]=nv;W[d]=nw;J[d]=F[i]}
  if(!best)return null;const out={[pin]:at};for(const j of best){const{k,c,r,w,h}=all[j];out[IDS[k]]={c,r,w,h}}return out}}
const hunt=(prev,pin,at,cols)=>{const R=rowsOf(prev),rows=[...new Set(cols===8?[R,5,4]:[R,R+1,R-1,R+2])];let s=null;
 return ms=>{const end=performance.now()+ms;for(;;){if(!s){if(!rows.length)return null;s=search(prev,pin,at,cols,rows.shift())}const r=s(end);if(r!==null)return r;s=null}}};
const refit=(...a)=>hunt(...a)(1/0);
// 여러 자리를 차례로 찾아 처음 되는 것을 쓴다
const firstOf=L=>{let h=null;return ms=>{for(;;){if(!h){if(!L.length)return null;h=L.shift()()}const r=h(ms);if(r!==null)return r;h=null}}};

/* ── 저장 ── */
const KEY='haru-1',dk=(d=new Date)=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,0)}-${String(d.getDate()).padStart(2,0)}`,plus=n=>{const d=new Date;d.setDate(d.getDate()+n);return d};
const PLAN={base:{7:'W',8:'K',9:'F',10:'F',11:'F',12:'K',14:'F',15:'F',16:'B',18:'K',20:'S',21:'S',22:'E'},
 work:{6:'W',7:'K',9:'F',10:'F',12:'K',13:'W',14:'F',15:'F',16:'F',18:'K',19:'S',21:'M',22:'E'},
 exam:{6:'W',7:'B',8:'F',9:'F',10:'F',11:'F',12:'K',13:'F',14:'F',15:'F',16:'W',17:'F',18:'F',20:'B',21:'S',22:'E'},
 rest:{9:'W',10:'S',11:'S',12:'S',14:'K',15:'K',16:'K',17:'M',19:'W',20:'S',21:'S',23:'E'}};
const fresh=()=>({date:dk(),demo:true,water:3,mood:3,steps:4000,focus:50,min:25,end:0,rest:0,note:'우산 챙기기. 비 온대요.',leave:'18:30',dname:'기말시험',ddate:dk(plus(12)),snd:[.62,.88,.3,.5],h24:true,
 todo:[['세탁소에 코트 맡기기',1],['2장 요약해서 보내기',0],['엄마한테 전화',0],['우유, 달걀, 대파',0],['화분 물 주기',0]],plan:{...PLAN.base},lay:{},week:{},folded:null});
/* 저장된 값은 칸마다 살펴 멀쩡한 것만 쓴다 */
const isObj=o=>!!o&&typeof o==='object'&&!Array.isArray(o),isDate=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&!isNaN(new Date(s+'T00:00')),isNum=(v,a,b)=>Number.isFinite(v)&&v>=a&&v<=b,isTodo=a=>Array.isArray(a),cleanTodo=a=>a.filter(t=>Array.isArray(t)&&typeof t[0]==='string').map(t=>[t[0],t[1]?1:0]);
const isDay=o=>isObj(o)&&isNum(o.water,0,12)&&isNum(o.steps,0,30000)&&isNum(o.focus,0,1e5)&&Number.isInteger(o.mood)&&isNum(o.mood,0,4);
const isLay=(o,c)=>isObj(o)&&IDS.every(k=>isObj(o[k])&&Number.isInteger(o[k].c)&&Number.isInteger(o[k].r)&&o[k].c>=0&&o[k].r>=0&&o[k].c+o[k].w<=c&&SZ[k].some(s=>s[0]===o[k].w&&s[1]===o[k].h))&&IDS.reduce((n,k)=>n+o[k].w*o[k].h,0)===c*rowsOf(o)&&!IDS.some((a,i)=>IDS.some((b,j)=>j>i&&o[a].c<o[b].c+o[b].w&&o[b].c<o[a].c+o[a].w&&o[a].r<o[b].r+o[b].h&&o[b].r<o[a].r+o[a].h));
const OK={date:isDate,demo:v=>typeof v==='boolean',h24:v=>typeof v==='boolean',water:v=>isNum(v,0,12),mood:v=>Number.isInteger(v)&&isNum(v,0,4),steps:v=>isNum(v,0,30000),focus:v=>isNum(v,0,1e5),min:v=>isNum(v,1,60),end:v=>isNum(v,0,Date.now()+36e5),rest:v=>isNum(v,0,3600),note:v=>typeof v==='string',dname:v=>typeof v==='string',leave:v=>/^([01]\d|2[0-3]):[0-5]\d$/.test(v),ddate:v=>v===''||isDate(v),snd:v=>Array.isArray(v)&&v.length===4&&v.every(x=>isNum(x,0,1)),todo:isTodo,plan:isObj,lay:isObj,week:isObj,folded:v=>isDay(v)&&isTodo(v.todo)};
const oneLine=t=>t.replace(/\s*[\r\n]+\s*/g,' ');
const keep=(o,f)=>Object.fromEntries(Object.entries(o).filter(([k,v])=>f(v,k)));
let S=fresh();try{const o=JSON.parse(localStorage.getItem(KEY));if(isObj(o)){for(const k in OK)if(k in o&&OK[k](o[k]))S[k]=o[k];S.todo=cleanTodo(S.todo);if(S.folded)S.folded.todo=cleanTodo(S.folded.todo);S.note=oneLine(S.note).slice(0,60);S.dname=S.dname.slice(0,8);S.plan=keep(S.plan,(v,h)=>/^([6-9]|1\d|2[0-3])$/.test(h)&&IDS.includes(v));S.week=keep(S.week,(v,d)=>isDate(d)&&isDay(v));S.lay=keep(S.lay,(v,c)=>['8','4','2'].includes(c)&&isLay(v,+c))}}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const day=()=>({water:S.water,focus:S.focus,steps:S.steps,mood:S.mood,done:S.todo.filter(t=>t[1]).length,all:S.todo.length});
/* 접은 뒤 적은 것은 접기 전 기록에 더한다 */
const unfold=()=>{const f=S.folded,done=f.todo.flatMap((t,i)=>t[1]?[[i,t]]:[]);S.water=clamp(S.water+f.water,0,12);S.steps=clamp(S.steps+f.steps,0,30000);S.focus+=f.focus;if(!f.felt&&S.mood===2)S.mood=f.mood;for(const[i,t]of done)S.todo.splice(i,0,t);S.folded=null};
/* 견본에 손을 댔으면 그날부터 내 기록이다 */
const touched=()=>{const f=fresh();return['water','steps','focus','mood'].some(k=>S[k]!==f[k])||JSON.stringify(S.todo)!==JSON.stringify(f.todo)};
const roll=()=>{if(S.date===dk())return;if(S.end&&S.end<=Date.now()){S.focus+=S.min;S.end=S.rest=0}/* 닫아 둔 사이 끝난 집중은 켠 날의 기록이다 */
 const mine=!S.demo||!!S.folded||touched();if(S.folded)unfold();if(mine)S.week[S.date]=day();S.date=dk();if(mine){S.demo=false;S.water=S.steps=S.focus=0;S.todo=S.todo.filter(t=>!t[1])}save()};roll();
let sayT;const say=t=>{$('#say').textContent=t};
function toast(t,undo){const el=$('#toast');el.innerHTML=`<span>${esc(t)}</span>${undo?'<button type="button">되돌리기</button>':''}`;el.classList.add('on');if(undo)$('button',el).onclick=()=>{undo();el.classList.remove('on')};clearTimeout(sayT);sayT=setTimeout(()=>{el.classList.remove('on');el.innerHTML=''},undo?7000:3600)}

/* ── 타일 속 ── */
const ticks=(n,r1,r2,big)=>Array.from({length:n},(_,i)=>{const a=i/n*2*Math.PI,s=Math.sin(a),c=-Math.cos(a),r=i%5?r1:r1-big;return`<path d="M${120+s*r} ${120+c*r}L${120+s*r2} ${120+c*r2}"/>`}).join('');
const SND=['비','파도','선풍기','장작'],SC=[C.sky,C.lime,C.white,C.tom];
const BODY={
N:`<div class="orb"></div><svg class="cl" viewBox="0 0 200 60" aria-hidden="true"><path d="M20 46a15 15 0 0 1 4-29 24 24 0 0 1 45-5 18 18 0 0 1 30 13 11 11 0 0 1-2 21z" fill="#fff"/><path d="M128 56a9 9 0 0 1 2-18 14 14 0 0 1 26-3 11 11 0 0 1 19 8 7 7 0 0 1-1 13z" fill="#fff"/></svg><svg class="hill" viewBox="0 0 520 220" preserveAspectRatio="none" aria-hidden="true"><path d="M0 74Q140-22 300 48T520 20V220H0Z" fill="#12805f"/><path d="M0 104Q90 36 230 72T520 58V220H0Z" fill="#0a6148"/></svg><svg class="town" viewBox="0 0 150 90" aria-hidden="true"><path d="M8 90V44l24-20 24 20v46z" fill="#fff"/><path d="M2 48l30-26 30 26" fill="none" stroke="#ff5a3a" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path class="win" d="M24 54h16v16H24z"/><path d="M70 90V30h34v60z" fill="#14181c"/><path class="win" d="M77 38h8v9h-8zM90 38h8v9h-8zM77 54h8v9h-8zM90 54h8v9h-8zM77 70h8v9h-8zM90 70h8v9h-8z"/><path d="M128 90V62" stroke="#14181c" stroke-width="5"/><circle cx="128" cy="50" r="19" fill="#c9f03a"/></svg><h1>오늘을 한 판에</h1><button class="time" type="button" aria-label="12시간제와 24시간제 바꾸기"></button><p class="next"></p>`,
F:`<svg class="dial" viewBox="0 0 240 240" aria-hidden="true"><path d="M120 8c30-6 54 8 72 26 24 14 40 44 40 82 4 32-10 60-34 82-18 24-46 36-78 34-32 4-62-8-80-34C16 178 4 150 8 118 6 82 20 50 46 34 66 14 90 4 120 8z" fill="#e23b1d"/><g stroke="#14181c" stroke-width="2.6" stroke-linecap="round">${ticks(60,99,104,6)}</g><path class="wedge" fill="#14181c"/><g class="calyx"><path d="M120 116C104 100 106 74 124 50C136 76 136 100 120 116Z" fill="#0a6148" transform="rotate(0 120 120)"/><path d="M120 116C104 100 106 74 124 50C136 76 136 100 120 116Z" fill="#0a6148" transform="rotate(60 120 120)"/><path d="M120 116C104 100 106 74 124 50C136 76 136 100 120 116Z" fill="#0a6148" transform="rotate(120 120 120)"/><path d="M120 116C104 100 106 74 124 50C136 76 136 100 120 116Z" fill="#0a6148" transform="rotate(180 120 120)"/><path d="M120 116C104 100 106 74 124 50C136 76 136 100 120 116Z" fill="#0a6148" transform="rotate(240 120 120)"/><path d="M120 116C104 100 106 74 124 50C136 76 136 100 120 116Z" fill="#0a6148" transform="rotate(300 120 120)"/><path d="M120 116V44" stroke="#c9f03a" stroke-width="8" stroke-linecap="round"/><circle cx="120" cy="120" r="10" fill="#c9f03a"/></g></svg><input class="mins vh" type="range" min="1" max="60" aria-label="집중할 시간(분)"><div class="fr"><p class="left" role="timer"></p><p class="ftot"></p></div><button class="play" type="button"></button>`,
W:`<svg class="wv" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="w2" fill="#a9d6ff"/><path class="w1" fill="#3d9ff8"/></svg><div class="marks" aria-hidden="true">${[3,4,5,6,7,8].map(k=>`<i style="top:${94-k*8.75}%"></i>`).join("")}</div><p class="cup"><b></b><span>8잔 중</span></p><div class="pm"><button type="button" data-d="-1" aria-label="물 한 잔 빼기"><i class="mi"></i></button><button type="button" data-d="1" aria-label="물 한 잔 마시기"><i class="mi pl"></i></button></div>`,
T:`<h2></h2><ul></ul><p class="terr" role="alert"></p><form novalidate><input aria-label="할 일 적기" maxlength="24" placeholder="할 일 적기" autocomplete="off"><button type="submit" aria-label="할 일 추가"><i class="mi pl"></i></button></form>`,
M:`<svg class="face" viewBox="0 0 220 120" aria-hidden="true"><g class="eyes"><circle cx="58" cy="44" r="36" fill="#fff"/><circle cx="162" cy="44" r="36" fill="#fff"/><g class="pu"><circle cx="58" cy="44" r="17" fill="#14181c"/><circle cx="162" cy="44" r="17" fill="#14181c"/><circle cx="64" cy="38" r="5" fill="#fff"/><circle cx="168" cy="38" r="5" fill="#fff"/></g><path class="lid" fill="#c9f03a"/></g><path class="mouth" fill="none" stroke="#14181c" stroke-width="11" stroke-linecap="round"/></svg><label><span class="mw"></span><input type="range" min="0" max="4" step="1" aria-label="기분"></label>`,
D:`<input class="dn" aria-label="무슨 날" placeholder="무슨 날" maxlength="8"><p class="dd"></p><div class="dots" aria-hidden="true"></div><input class="di" type="date" max="9999-12-31" aria-label="날짜">`,
S:`<div class="mix">${SND.map((n,i)=>`<label style="--c:${SC[i]}"><span class="pill"><i></i><input type="range" min="0" max="100" aria-label="${n} 크기" data-i="${i}"></span><span>${n}</span></label>`).join('')}</div><button class="play" type="button" aria-label="소리 켜기"></button>`,
L:`<svg class="door" viewBox="0 0 120 170" aria-hidden="true"><rect x="8" y="4" width="104" height="166" rx="6" fill="#fff"/><rect x="18" y="14" width="84" height="156" fill="#77c5ff"/><circle cx="78" cy="52" r="15" fill="#fff"/><path d="M18 128q30-26 84-8v50H18z" fill="#0a6148"/><path class="leaf" fill="#14181c"/><circle class="knob" r="5" fill="#ffcb2e"/></svg><p class="lv"></p><label class="lt"><span>나갈 시간</span><input type="time" aria-label="나갈 시간"></label>`,
O:`<button class="moon" type="button"><svg viewBox="-50 -50 100 100" aria-hidden="true"><circle r="44" fill="#2b333b"/><path class="lit" fill="#f3f0dc"/><g fill="#14181c" opacity=".13"><circle cx="-14" cy="-16" r="9"/><circle cx="16" cy="-4" r="6"/><circle cx="-4" cy="18" r="11"/><circle cx="22" cy="20" r="5"/><circle cx="8" cy="-28" r="4"/></g></svg></button><p class="mn"></p>`,
K:`<p class="st"><b></b><span>걸음</span></p><svg class="legs" viewBox="0 0 220 200" aria-hidden="true"><g class="lg a"><path d="M92-60h32l-3 210H94z" fill="#39434c"/><path d="M90 146h34q5 20 30 24 16 3 16 16H90z" fill="#e23b1d"/><path d="M90 180h80v9H90z" fill="#fff"/></g><g class="lg b"><path d="M92-60h32l-3 210H94z" fill="#14181c"/><path d="M90 146h34q5 20 30 24 16 3 16 16H90z" fill="#ff5a3a"/><path d="M90 180h80v9H90z" fill="#fff"/><path d="M118 152l10-4M124 160l10-4" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g></svg><div class="road" aria-hidden="true"><i></i></div><div class="kb"><button type="button" data-d="-1000" aria-label="1,000걸음 빼기"><i class="mi"></i></button><button type="button" data-d="1000">1,000 더하기</button></div>`,
B:`<div class="rings" aria-hidden="true"><i></i><i></i><i></i></div><button class="br" type="button"><span>숨 고르기</span></button>`,
E:`<textarea aria-label="내일의 나에게 한 줄" maxlength="60" placeholder="내일의 나에게 한 줄"></textarea><svg class="scr" viewBox="0 0 200 40" aria-hidden="true"><path d="M4 26C12 4 22 4 26 18S40 34 48 16 64 6 70 20 88 32 96 16 112 8 118 20 136 30 146 18 168 12 196 22" fill="none" stroke="#14181c" stroke-width="6" stroke-linecap="round"/></svg><svg class="pen" viewBox="0 0 60 60" aria-hidden="true"><path d="M10 50l4-16L42 6l12 12-28 28z" fill="#fff"/><path d="M10 50l4-16 12 12z" fill="#14181c"/></svg>`};
const board=$('#board'),tile={};
let cols=0,L=null,m={};
const colsNow=()=>innerWidth>=1080?8:innerWidth>=700?4:2;
const layFor=c=>S.lay[c]&&IDS.every(k=>S.lay[c][k])?structuredClone(S.lay[c]):parse(MAPS.base[c]);
cols=colsNow();L=layFor(cols);
for(const k of [...IDS].sort((a,b)=>L[a].r-L[b].r||L[a].c-L[b].c)){const el=document.createElement('section');el.className='tile t-'+k;el.dataset.id=k;el.setAttribute('aria-label',T[k][0]);el.style.setProperty('--bg',T[k][1]);
 el.innerHTML=`<div class="in">${BODY[k]}</div><button type="button" class="grab" aria-label="${T[k][0]} 옮기기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v20M2 12h20M8.500 5.500L12 2l3.500 3.500M8.500 18.500L12 22l3.500-3.500M5.500 8.500L2 12l3.500 3.500M18.500 8.500L22 12l-3.500 3.500" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button type="button" class="size" aria-label="${T[k][0]} 크기 바꾸기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 9v4a8 8 0 0 1-8 8H9" fill="none" stroke="currentColor" stroke-width="3.500" stroke-linecap="round"/></svg></button>`;
 board.append(el);tile[k]=el}
function metrics(){const W=board.clientWidth,g=innerWidth<700?10:12,R=rowsOf(L);const h=cols===8?Math.max(150,(innerHeight-board.offsetTop-g-3*g)/4):cols===4?184:168;m={g,w:(W-g*(cols-1))/cols,h};board.style.height=R*h+(R-1)*g+'px'}
const box=t=>({x:t.c*(m.w+m.g),y:t.r*(m.h+m.g),w:t.w*m.w+(t.w-1)*m.g,h:t.h*m.h+(t.h-1)*m.g});
function put(el,t,b=box(t)){el.style.transform=`translate(${b.x}px,${b.y}px)`;el.style.width=b.w+'px';el.style.height=b.h+'px';el.dataset.s=`${t.w}${t.h}`}
let fb={x:0,y:0,b:0};
function syncFace(){const b=box(L.M),ot=board.offsetTop,ol=board.offsetLeft,s11=L.M.w===1&&L.M.h===1;fb={x:ol+b.x+b.w/2,y:ot+b.y+12+(b.h-(s11?92:72))/3,b:ot+b.y+b.h}}
function paint(skip){metrics();for(const k of IDS){tile[k].classList.toggle('one',SZ[k].filter(s=>s[0]<=cols).length<2);if(k!==skip)put(tile[k],L[k])}syncFace()}
const commit=()=>{S.lay[cols]=structuredClone(L);save()};
paint();requestAnimationFrame(()=>requestAnimationFrame(()=>board.classList.add('go')));
let rz;addEventListener('resize',()=>{cancelAnimationFrame(rz);rz=requestAnimationFrame(()=>{const c=colsNow();if(c!==cols){cols=c;L=layFor(c)}paint();mini();drawPlan()})});

/* 옮기기와 크기 */
let editing=false;
function setEdit(v){editing=v;document.documentElement.classList.toggle('editing',v);$('#edit').setAttribute('aria-pressed',v);$('#edit').textContent=v?'배치 끝내기':'배치 바꾸기';$('#bar').hidden=!v;$('#toast').classList.remove('on');$$('.in',board).forEach(e=>e.inert=v)}
$('#edit').onclick=()=>{setEdit(!editing);if(editing)say('배치 바꾸기를 켰어요. 손잡이에서 화살표 키로 옮기고, Shift와 화살표 키로 크기를 바꿀 수 있어요.')};
$('#done').onclick=()=>{setEdit(false);$('#edit').focus()};
$('#reset').onclick=()=>{const old=structuredClone(L);L=parse(MAPS.base[cols]);paint();commit();toast('처음 배치로 돌렸어요.',()=>{L=old;paint();commit()})};
addEventListener('keydown',e=>{if(e.key==='Escape'&&editing){setEdit(false);$('#edit').focus()}});
const where=k=>`${T[k][0]}, ${L[k].r+1}줄 ${L[k].c+1}칸, 가로 ${L[k].w} 세로 ${L[k].h}`;
function tryPut(k,at){const n=refit(L,k,at,cols);if(!n)return false;L=n;paint();commit();say(where(k));return true}
function resize(k,s){const t=L[k],[w,h]=s;for(const[c,r]of[[t.c,t.r],[t.c+t.w-w,t.r],[t.c,t.r+t.h-h],[t.c+t.w-w,t.r+t.h-h]]){if(tryPut(k,{c:clamp(c,0,cols-w),r:Math.max(0,r),w,h}))return true}return false}
const nope=()=>{toast('그 자리로는 판이 채워지지 않아요.')};
function cycle(k){const s=SZ[k].filter(s=>s[0]<=cols),i=s.findIndex(s=>s[0]===L[k].w&&s[1]===L[k].h);for(let j=1;j<s.length;j++)if(resize(k,s[(i+j)%s.length]))return;nope()}
for(const k of IDS){const el=tile[k];
 $('.grab',el).onkeydown=e=>{const v={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!v)return;e.preventDefault();const t=L[k];
  if(e.shiftKey){const dir=v[0]+v[1],ax=v[0]?0:1,cur=[t.w,t.h],s=SZ[k].filter(s=>s[0]<=cols&&(s[ax]-cur[ax])*dir>0).sort((a,b)=>Math.abs(a[1-ax]-cur[1-ax])-Math.abs(b[1-ax]-cur[1-ax])||Math.abs(a[ax]-cur[ax])-Math.abs(b[ax]-cur[ax]));if(!s.some(z=>resize(k,z)))say('이 방향으로는 더 바꿀 수 없어요.');return}
  const c=t.c+v[0],r=t.r+v[1];if(c<0||r<0||c+t.w>cols||r+t.h>rowsOf(L)||!tryPut(k,{...t,c,r}))say('더 갈 수 없어요.')};
 let sizeDrag=false;$('.size',el).onclick=()=>{if(sizeDrag){sizeDrag=false;return}cycle(k)};
 el.addEventListener('pointerdown',e=>{if(e.button)return;const sz=e.target.closest('.size'),gr=e.target.closest('.grab');if(!sz&&!gr&&(e.pointerType==='touch'||!editing&&(e.pointerType!=='mouse'||e.target.closest('button,input,textarea,label,a,li,.dial'))))return;
  const start=structuredClone(L),t0=start[k],b0=box(t0),R=rowsOf(start),sx=e.pageX,sy=e.pageY;let on=false,key='',last=e,raf=0,job=null;sizeDrag=false;
  // 새 배치는 한 장에 4ms 만 찾고, 못 찾았으면 다음 장에 이어 찾는다. 놓을 때(end)는 끝까지 찾는다
  const found=end=>{const n=job(end?1/0:4);if(n===undefined){raf||=requestAnimationFrame(step);return}job=null;return n};
  const step=end=>{end=end===true;raf=0;const dx=last.clientX+scrollX-sx,dy=last.clientY+scrollY-sy;
   if(sz){const w=b0.w+dx,h=b0.h+dy,s=SZ[k].filter(s=>s[0]<=cols).sort((a,b)=>{const f=s=>{const q=box({c:0,r:0,w:s[0],h:s[1]});return Math.hypot(q.w-w,q.h-h)};return f(a)-f(b)})[0],id=s.join();if(id!==key){key=id;const c1=Math.min(t0.c,cols-s[0]),at=(c,r)=>()=>hunt(start,k,{c,r,w:s[0],h:s[1]},cols);job=s[0]===t0.w&&s[1]===t0.h?()=>null:firstOf([at(t0.c,t0.r),at(c1,t0.r),at(c1,Math.max(0,Math.min(t0.r,R-s[1])))])}
    if(job){const n=found(end);if(n!==undefined){L=n||structuredClone(start);paint(k);el.dataset.s=`${L[k].w}${L[k].h}`}}
    put(el,L[k],{x:box(L[k]).x,y:box(L[k]).y,w:Math.max(m.w*.8,w),h:Math.max(m.h*.8,h)});return}
   const x=b0.x+dx,y=b0.y+dy;el.style.transform=`translate(${x}px,${y}px) rotate(${clamp(dx/60,-3,3)}deg) scale(1.03)`;
   const c=clamp(Math.round(x/(m.w+m.g)),0,cols-t0.w),r=clamp(Math.round(y/(m.h+m.g)),0,R-t0.h),id=c+','+r;if(id!==key){key=id;job=hunt(start,k,{...t0,c,r},cols)}if(job){const n=found(end);if(n){L=n;paint(k);el.dataset.s=`${t0.w}${t0.h}`}}
   const ed=last.clientY<70?-9:last.clientY>innerHeight-70?9:0;if(ed&&last.pointerType!=='mouse'){scrollBy({top:ed,behavior:'instant'});raf||=requestAnimationFrame(step)}};
  const mv=ev=>{last=ev;if(!on){if(Math.hypot(ev.pageX-sx,ev.pageY-sy)<6)return;on=true;if(sz)sizeDrag=true;el.classList.add('drag');board.classList.add('moving');try{el.setPointerCapture(e.pointerId)}catch{}getSelection()?.removeAllRanges()}raf||=requestAnimationFrame(step)};
  const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);cancelAnimationFrame(raf);if(!on)return;if(last)step(true);cancelAnimationFrame(raf);el.classList.remove('drag');board.classList.remove('moving');paint();commit();say(where(k));setTimeout(()=>sizeDrag=false,50)};
  addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up)})}

/* 지금 */
const hhmm=(d,h24=S.h24)=>{let h=d.getHours();if(!h24)h=h%12||12;return`${h}:${String(d.getMinutes()).padStart(2,0)}`};
function now(){const d=new Date,h=d.getHours()+d.getMinutes()/60,el=tile.N,sk=h<5||h>=20?'night':h<7?'dawn':h<17?'day':'dusk';el.dataset.sky=sk;$('.time',el).innerHTML=`${S.h24?'':`<small>${h<12?'오전':'오후'}</small>`}${hhmm(d)}`;
 const t=clamp((h-5)/15,0,1);el.style.setProperty('--x',sk==='night'?'80%':12+t*74+'%');el.style.setProperty('--y',sk==='night'?'24%':50-Math.sin(t*Math.PI)*13+'%');
 const nx=Object.keys(S.plan).map(Number).filter(x=>x>h).sort((a,b)=>a-b)[0];$('.next',el).textContent=nx?`다음은 ${nx}시, ${T[S.plan[nx]][0]}`:Object.keys(S.plan).length?'오늘 시간표는 다 지났어요':'시간표가 비어 있어요';
 $('#date').textContent=d.toLocaleDateString('ko-KR',{month:'long',day:'numeric',weekday:'long'})}
$('.time',tile.N).onclick=()=>{S.h24=!S.h24;save();now()};

/* 집중 */
let AC;const ac=()=>{AC??=new AudioContext;AC.resume();return AC};
const chime=()=>{try{const a=ac();[523,659,784].forEach((f,i)=>{const o=a.createOscillator(),g=a.createGain(),t=a.currentTime+i*.18;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+1.4);o.connect(g).connect(a.destination);o.start(t);o.stop(t+1.5)})}catch{}};
const ICON={play:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.500v13a1 1 0 0 0 1.500.9l10.500-6.500a1 1 0 0 0 0-1.800L9.500 4.600A1 1 0 0 0 8 5.500z" fill="currentColor"/></svg>',pause:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.500 6v12M15.500 6v12" stroke="currentColor" stroke-width="4.500" stroke-linecap="round"/></svg>'};
const fEl=tile.F,secs=()=>S.end?Math.max(0,(S.end-Date.now())/1e3):S.rest||S.min*60;
let ftick;function focus(){const run=!!S.end,s=secs();if(run&&s<=0){S.end=0;S.rest=0;S.focus+=S.min;save();chime();toast(`${S.min}분 집중했어요. 잠깐 일어나 볼까요?`);drawDay();return focus()}
 const v=Math.ceil(s),a=s/3600*360,A=a*Math.PI/180;$('.left',fEl).textContent=`${Math.floor(v/60)}:${String(v%60).padStart(2,0)}`;$('.ftot',fEl).textContent=`오늘 ${S.focus}분 집중`;
 $('.wedge',fEl).setAttribute('d',a>=359.9?'M120 28a92 92 0 1 1-.1 0z':`M120 120V28A92 92 0 ${a>180?1:0} 1 ${120+92*Math.sin(A)} ${120-92*Math.cos(A)}Z`);$('.calyx',fEl).style.transform=`rotate(${a}deg)`;$('.mins',fEl).value=S.min;$('.mins',fEl).setAttribute('aria-valuetext',`${S.min}분`);
 const p=$('.play',fEl);if(p.dataset.r!==String(run)){p.dataset.r=run;p.innerHTML=run?ICON.pause:ICON.play;p.setAttribute('aria-label',run?'집중 멈추기':'집중 시작')}
 document.title=run?`${$('.left',fEl).textContent} 집중 중`:'하루, 오늘을 한 판에';clearTimeout(ftick);if(run)ftick=setTimeout(focus,(s-v+1)*1e3+1)/* 초가 바뀌는 순간에 깨운다 */}
$('.play',fEl).onclick=()=>{if(S.end){S.rest=secs();S.end=0}else{ac();S.end=Date.now()+secs()*1e3;S.rest=0}save();focus()};
const setMin=v=>{S.min=clamp(v,1,60);S.rest=0;S.end=0;save();focus()};
$('.mins',fEl).oninput=e=>setMin(+e.target.value);
{const d=$('.dial',fEl);let on=false;const at=e=>{const r=d.getBoundingClientRect();let a=Math.atan2(e.clientX-r.x-r.width/2,-(e.clientY-r.y-r.height/2))/(2*Math.PI);if(a<0)a+=1;const v=Math.round(a*60)||60;setMin(e.type==='pointerdown'||Math.abs(v-S.min)<40?v:S.min)};d.onpointerdown=e=>{if(editing||S.end)return;on=true;d.setPointerCapture(e.pointerId);at(e)};d.onpointermove=e=>on&&at(e);d.onpointerup=d.onpointercancel=()=>on=false}

/* 물: 스프링 수면 */
const wE=tile.W,NP=22,hy=new Float32Array(NP),vy=new Float32Array(NP);let lvl=S.water/8,wr=0;
function wdraw(){const y=100-(6+lvl*70),p=(o,q)=>{let s=`M0 100V${y+hy[0]*q+o}`;for(let i=1;i<NP;i++){const x=i/(NP-1)*100,px=(i-1)/(NP-1)*100;s+=`Q${px} ${y+hy[i-1]*q+o} ${(x+px)/2} ${y+(hy[i]+hy[i-1])/2*q+o}`}return s+`L100 ${y+hy[NP-1]*q+o}V100Z`};$('.w1',wE).setAttribute('d',p(0,1));$('.w2',wE).setAttribute('d',p(-2.6,-.8))}
function wstep(){let e=0;for(let k=0;k<2;k++)for(let i=0;i<NP;i++){const a=(hy[Math.max(0,i-1)]+hy[Math.min(NP-1,i+1)]-2*hy[i])*.24-hy[i]*.014;vy[i]=(vy[i]+a)*.978}for(let i=0;i<NP;i++){hy[i]=clamp(hy[i]+vy[i],-14,14);e+=Math.abs(vy[i])+Math.abs(hy[i])*.08}const tl=S.water/8;lvl+=(tl-lvl)*.11;wdraw();wr=e>.16||Math.abs(tl-lvl)>.002?requestAnimationFrame(wstep):0}
const wkick=(i,f)=>{if(still){lvl=S.water/8;wdraw();return}for(let j=-2;j<3;j++)if(vy[i+j]!==undefined)vy[i+j]+=f*(1-Math.abs(j)*.3);wr||=requestAnimationFrame(wstep)};
function water(d=0,i=NP>>1){const o=S.water;S.water=clamp(S.water+d,0,12);$('.cup b',wE).textContent=S.water;$('.cup span',wE).textContent=S.water>=8?'다 채웠어요':'8잔 중';if(d){save();drawDay();if(o===7&&S.water===8)toast('물 여덟 잔을 다 마셨어요.');wkick(i,d*4.500)}else if(!wr){lvl=S.water/8;wdraw()}}
for(let i=0;i<NP;i++)hy[i]=Math.sin(i*.55)*1.800;
$$('.pm button',wE).forEach(b=>b.onclick=()=>water(+b.dataset.d,b.dataset.d>0?15:5));
{let wf=0,wx=0,wk=0;wE.addEventListener('pointermove',e=>{if(still||editing)return;wx=e.pageX;wk=clamp(e.movementY*.05+Math.abs(e.movementX)*.03,-.6,.6);wf||=requestAnimationFrame(()=>{wf=0;const b=box(L.W);wkick(clamp(Math.round((wx-board.offsetLeft-b.x)/b.w*(NP-1)),2,NP-3),wk)})},{passive:true})}

/* 할 일 */
const tE=tile.T,terr=t=>{$('.terr',tE).textContent=t;$('form input',tE).setAttribute('aria-invalid',!!t)};function todo(){const n=S.todo.filter(t=>!t[1]).length;$('h2',tE).innerHTML=S.todo.length?(n?`<b>${n}</b>개 남았어요`:'다 끝냈어요'):'오늘 할 일';$('ul',tE).innerHTML=!S.todo.length?`<li class="none">${glyph('T')}<p>오늘 할 일을 아래에 적어 보세요.</p></li>`:S.todo.map((t,i)=>`<li><label><input type="checkbox" data-i="${i}" ${t[1]?'checked':''}><i><svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="M6 12.500l4 4 8-9"/></svg></i><span>${esc(t[0])}</span></label><button type="button" data-i="${i}" aria-label="${esc(t[0])} 지우기"><i class="mi x"></i></button></li>`).join('')}
$('ul',tE).addEventListener('change',e=>{const i=+e.target.dataset.i;S.todo[i][1]=e.target.checked?1:0;save();todo();$(`input[data-i="${i}"]`,tE)?.focus({preventScroll:true});drawDay()});
$('ul',tE).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i,o=S.todo[i];S.todo.splice(i,1);terr('');save();todo();drawDay();$('form input',tE).focus({preventScroll:true});toast(`'${o[0]}' 지웠어요.`,()=>{S.todo.splice(i,0,o);save();todo();drawDay()})});
$('form',tE).onsubmit=e=>{e.preventDefault();const f=$('form input',tE),v=f.value.trim(),er=v?(S.todo.length>=9?'아홉 개까지만 적을 수 있어요.':''):'할 일을 먼저 적어 주세요.';terr(er);if(er){f.focus();return}S.todo.push([v,0]);f.value='';save();todo();drawDay();$('ul',tE).scrollTop=1e4};
$('form input',tE).oninput=()=>terr('');

/* 기분 */
const MW=['지쳤어요','그저 그래요','괜찮아요','좋아요','신나요'],MP=[[92,-20],[92,-9],[92,3],[86,20],[82,34]],LID=[34,22,10,0,0];
const mE=tile.M;function mood(){const v=S.mood,[y,q]=MP[v];$('.mouth',mE).setAttribute('d',`M${74-v*2} ${y}Q110 ${y+q} ${146+v*2} ${y}`);$('.mouth',mE).style.d=`path("M${74-v*2} ${y}Q110 ${y+q} ${146+v*2} ${y}")`;$('.lid',mE).setAttribute('d',`M18 4H202V${4+LID[v]}H18Z`);$('.mw',mE).textContent=MW[v];const r=$('input',mE);r.value=v;r.setAttribute('aria-valuetext',MW[v]);r.style.setProperty('--p',v/4)}
$('input',mE).oninput=e=>{S.mood=+e.target.value;if(S.folded)S.folded.felt=true;save();mood();drawDay()};
if(!still){let mr=0,mx=0,my=0;addEventListener('pointermove',e=>{if(scrollY>fb.b)return;mx=e.pageX;my=e.pageY;mr||=requestAnimationFrame(()=>{mr=0;const x=mx-fb.x,y=my-fb.y,d=Math.hypot(x,y)||1,k=Math.min(15,d/14);$('.pu',mE).style.transform=`translate(${x/d*k}px,${y/d*k}px)`})},{passive:true})}

/* 남은 날 */
const dE=tile.D,dleft=()=>Math.round((new Date(S.ddate+'T00:00')-new Date(dk()+'T00:00'))/864e5);function dday(){$('.dn',dE).value=S.dname;$('.di',dE).value=S.ddate;if(!S.ddate){$('.dd',dE).innerHTML='<span>날짜를<br>골라 주세요</span>';$('.dots',dE).innerHTML='';return}const n=dleft();$('.dd',dE).style.setProperty('--n',n?String(Math.abs(n)).length:3);$('.dd',dE).innerHTML=n>0?`<b>${n}</b><span>일 남음</span>`:n===0?'<b>오늘</b>':`<b>${-n}</b><span>일 지남</span>`;$('.dots',dE).style.setProperty('--dc',n<=18?6:12);$('.dots',dE).innerHTML='<i></i>'.repeat(clamp(n,0,35))}
$('.dn',dE).oninput=e=>{S.dname=e.target.value;save()};$('.di',dE).onchange=e=>{if(!e.target.value){toast('날짜를 골라 주세요.');return dday()}if(!isDate(e.target.value)){toast('날짜는 9999년까지 고를 수 있어요.');return dday()}S.ddate=e.target.value;save();dday();mini();if(S.ddate<dk())toast('이미 지난 날짜예요.')};

/* 소리: 잡음에서 만든 비, 파도, 선풍기, 장작 */
const sE=tile.S;let G=null,playing=false,an,ab;
function sound(){const a=ac(),sr=a.sampleRate,mk=(sec,f)=>{const b=a.createBuffer(1,sr*sec,sr),d=b.getChannelData(0);f(d);return b},loop=(b,...n)=>{const s=a.createBufferSource();s.buffer=b;s.loop=true;let x=s;for(const k of n){x.connect(k);x=k}s.start();return x},fl=(t,f,q=.7)=>{const b=a.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;return b};
 const noise=mk(5,d=>{for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}),drops=mk(6,d=>{for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*.25;for(let k=0;k<520;k++){const p=Math.random()*(d.length-900)|0,f=.12+Math.random()*.25,g=.3+Math.random()*.6;for(let i=0;i<900;i++)d[p+i]+=Math.sin(i*f)*Math.exp(-i/140)*g}}),fire=mk(7,d=>{let l=0;for(let i=0;i<d.length;i++){l+=((Math.random()*2-1)-l)*.02;d[i]=l*1.4}for(let k=0;k<90;k++){const p=Math.random()*(d.length-1500)|0,g=.3+Math.random()*.9;for(let i=0;i<1500;i++)d[p+i]+=(Math.random()*2-1)*Math.exp(-i/(60+g*90))*g}});
 an=a.createAnalyser();an.fftSize=256;ab=new Uint8Array(128);const master=a.createGain();master.gain.value=0;master.connect(an).connect(a.destination);
 const sw=a.createGain();sw.gain.value=.55;const lfo=a.createOscillator(),lg=a.createGain();lfo.frequency.value=.11;lg.gain.value=.42;lfo.connect(lg).connect(sw.gain);lfo.start();
 const src=[loop(drops,fl('highpass',900),fl('lowpass',7000)),loop(noise,fl('lowpass',620),sw),loop(noise,fl('bandpass',240,.9)),loop(fire,fl('highpass',120))],lv=[.32,.9,.9,.5];G={master,ch:src.map((s,i)=>{const g=a.createGain();g.gain.value=0;s.connect(g).connect(master);g.k=lv[i];return g})}}
function mix(){$$('.pill',sE).forEach((p,i)=>{p.style.setProperty('--v',S.snd[i]);const r=$('input',p);r.value=Math.round(S.snd[i]*100)});if(G)G.ch.forEach((g,i)=>g.gain.setTargetAtTime(S.snd[i]**1.6*g.k,AC.currentTime,.08));const p=$('.play',sE);p.innerHTML=playing?ICON.pause:ICON.play;p.setAttribute('aria-label',playing?'소리 끄기':'소리 켜기');sE.classList.toggle('on',playing)}
function setSound(v){playing=v;if(v&&!G)sound();if(v)ac();if(G)G.master.gain.setTargetAtTime(v?.5:0,AC.currentTime,.12);mix();if(v&&!still)meter()}
function meter(){if(!playing){$$('.pill',sE).forEach(p=>p.style.setProperty('--b',0));return}an.getByteFrequencyData(ab);[[30,60],[1,5],[2,8],[8,26]].forEach(([a,b],i)=>{let s=0;for(let j=a;j<b;j++)s+=ab[j];$$('.pill',sE)[i].style.setProperty('--b',(s/(b-a)/255*S.snd[i]).toFixed(3))});requestAnimationFrame(meter)}
$('.play',sE).onclick=()=>setSound(!playing);
$$('.pill input',sE).forEach(r=>r.oninput=()=>{S.snd[+r.dataset.i]=r.value/100;save();mix()});

/* 나갈 시간 */
const lE=tile.L;function leave(){$('input',lE).value=S.leave;const[h,mi]=S.leave.split(':').map(Number),d=new Date,t=new Date(d);t.setHours(h,mi,0,0);if(t<=d)t.setDate(t.getDate()+1);const n=Math.ceil((t-d)/6e4),H=n/60|0,M=n%60;$('.lv',lE).innerHTML=n>=60?`<span><b>${H}</b>시간${M?'':'\u00a0뒤'}</span>${M?` <span><b>${M}</b>분\u00a0뒤</span>`:''}`:`<span><b>${n}</b>분\u00a0뒤</span>`;
 const f=.16+.84*clamp(1-(n-5)/600,0,1),w=84*(1-f*.72),k=16*f;$('.leaf',lE).setAttribute('d',`M18 14L${18+w} ${14+k*.6}V${170+k}L18 170Z`);const kn=$('.knob',lE);kn.setAttribute('cx',18+w-10);kn.setAttribute('cy',98)}
$('input',lE).onchange=e=>{if(!e.target.value){toast('시간을 골라 주세요.');return leave()}S.leave=e.target.value;save();leave()};

/* 달: 삭망 주기로 계산 */
const oE=tile.O;let mo=0;function moon(){const d=plus(mo),age=(((d-Date.UTC(2000,0,6,18,14))/864e5)%29.530588+29.530588)%29.530588,p=age/29.530588,q=p>.5?1-p:p,rx=Math.abs(Math.cos(2*Math.PI*q))*44;const l=$('.lit',oE);l.setAttribute('d',`M0-44A44 44 0 0 1 0 44A${rx} 44 0 0 ${q<.25?0:1} 0-44Z`);l.setAttribute('transform',p>.5?'scale(-1 1)':'');
 const n=age<1.5||age>28?'그믐':age<6?'초승달':age<9?'상현달':age<13.3?'차는 달':age<16.3?'보름달':age<20.6?'기우는 달':age<23.7?'하현달':'그믐달';$('.mn',oE).innerHTML=`<b>${n}</b><span>${mo?`${mo}일 뒤, ${d.getMonth()+1}.${d.getDate()}`:'오늘 밤'}</span>`;$('.moon',oE).setAttribute('aria-label',`${n}. 하루 뒤 달 보기`)}
$('.moon',oE).onclick=()=>{mo=(mo+1)%30;moon();say($('.mn',oE).textContent)};

/* 걸음 */
const kE=tile.K;function steps(d=0){S.steps=clamp(S.steps+d,0,30000);$('.st b',kE).textContent=nf(S.steps);kE.classList.toggle('far',S.steps>9999);kE.style.setProperty('--p',clamp(S.steps/8000,0,1));if(!d)return;save();drawDay();if(d>0&&S.steps===8000)toast('8,000걸음을 채웠어요.');if(still)return;$$('.lg',kE).forEach((g,i)=>{const d=i?-1:1;g.animate([13,0,-13,0,13,0,-13,0,13].map((v,j)=>({transform:`translateY(${(j%4===(i?1:3))?-12:0}px) rotate(${v*d}deg)`})),{duration:1500,easing:'linear'})});$('.road',kE).animate([{backgroundPositionX:'0px'},{backgroundPositionX:'-280px'}],{duration:1500,easing:'cubic-bezier(.3,0,.4,1)'})}
$$('.kb button',kE).forEach(b=>b.onclick=()=>steps(+b.dataset.d));

/* 숨: 4초, 4초, 6초를 세 번 */
const bE=tile.B;let bt=[],bon=false;function breath(){bt.forEach(clearTimeout);bt=[];bon=!bon;const sp=$('.br span',bE),rg=$('.rings',bE),end=()=>{bon=false;sp.textContent='숨 고르기';bE.style.setProperty('--z',.8);bE.style.setProperty('--zt','.8s')};if(!bon)return end();let t=0;for(let r=0;r<3;r++)for(const[w,s,z]of[['들이쉬기',4,1.15],['멈추기',4,1.15],['내쉬기',6,.5]]){for(let i=0;i<s;i++)bt.push(setTimeout(()=>{sp.innerHTML=`${w}<b>${s-i}</b>`;if(!i){bE.style.setProperty('--zt',s+'s');bE.style.setProperty('--z',z);say(w)}},(t+i)*1e3));t+=s}bt.push(setTimeout(()=>{end();toast('천천히 세 번 숨을 골랐어요.')},t*1e3))}
$('.br',bE).onclick=breath;
$('textarea',tile.E).oninput=e=>{const t=e.target;if(/[\r\n]/.test(t.value)){const at=oneLine(t.value.slice(0,t.selectionStart)).length;t.value=oneLine(t.value);t.setSelectionRange(at,at)}S.note=t.value;save();fit()};
$('textarea',tile.E).onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)e.preventDefault()};
/* 한 줄: 넘치면 글자를 줄이고, 그래도 모자라면 그림을 치운다 */
function fit(){const t=$('textarea',tile.E),full=()=>t.scrollHeight>t.clientHeight;t.style.fontSize='';tile.E.classList.remove('long');if(!full())return;const top=parseFloat(getComputedStyle(t).fontSize);for(const[long,min]of[[false,17],[true,14]]){tile.E.classList.toggle('long',long);for(let s=top;s>=min;s--){t.style.fontSize=s+'px';if(!full())return}}}
new ResizeObserver(fit).observe($('textarea',tile.E));

/* ── 어떤 날 ── */
const DAYS={work:{t:'출근',min:25,leave:'07:50',snd:[0,0,.6,0],why:'나갈 시간을 가장 크게 두었어요. 7시 50분 출발에 맞춰 걸음과 할 일을 가까이 놓았어요.',x:{L:'7시 50분에 나가기',F:'25분씩',S:'선풍기 소리',K:'역까지 걷기'}},
 exam:{t:'시험',min:50,leave:'08:20',snd:[.7,0,.3,0],why:'집중 타이머를 가장 크게 두었어요. 50분씩 집중하고 남은 날을 바로 옆에서 확인해요.',x:{F:'50분씩',D:'며칠 남았는지',S:'빗소리',N:'지금 몇 시'}},
 rest:{t:'주말',min:15,leave:'14:00',snd:[0,.8,0,.7],why:'지금과 기분 타일을 넓게 펼쳤어요. 집중은 15분으로 줄이고 숨 고르기를 크게 두었어요.',x:{N:'하늘 보기',M:'오늘 어땠는지',B:'숨 세 번',S:'파도와 장작',L:'2시에 나가기'}}};
const mb=$('#mini'),mt={};for(const k of IDS){const e=document.createElement('div');e.className='mt';e.style.setProperty('--bg',T[k][1]);if(T[k][1]===C.ink)e.classList.add('dk');e.dataset.k=k;e.innerHTML=`${glyph(k)}<b></b><i></i>`;mb.append(e);mt[k]=e}
let dayK='work';function mini(){const c=cols,L2=parse(MAPS[dayK][c]),R=rowsOf(L2),g=innerWidth<700?6:10,shut=later[0]?.id==='days',W=shut?0:mb.clientWidth,w=(W-g*(c-1))/c,h=c===8?clamp(innerHeight*.128,96,128):c===4?84:50;if(!shut)mb.style.height=R*h+(R-1)*g+'px';for(const k of IDS){const t=L2[k],e=mt[k];if(!shut){e.style.transform=`translate(${t.c*(w+g)}px,${t.r*(h+g)}px)`;e.style.width=t.w*w+(t.w-1)*g+'px';e.style.height=t.h*h+(t.h-1)*g+'px'}e.dataset.s=`${t.w}${t.h}`;const b=$('b',e),x=DAYS[dayK].x[k]&&t.w>1?DAYS[dayK].x[k]:T[k][0];b.textContent=k==='D'&&t.w>1&&S.ddate&&dleft()<0?'며칠 지났는지':x;$('i',e).textContent={F:DAYS[dayK].min,L:DAYS[dayK].leave.replace(/^0/,''),D:S.ddate?Math.abs(dleft()):'',T:S.todo.filter(t=>!t[1]).length||''}[k]??'';e.style.setProperty('--n',$('i',e).textContent.length||1)}$('#why').textContent=DAYS[dayK].why}
$$('[name=day]').forEach(r=>r.onchange=()=>{dayK=r.value;mini()});
$('#apply').onclick=()=>{const d=DAYS[dayK],old=structuredClone({lay:S.lay,plan:S.plan,min:S.min,leave:S.leave,snd:S.snd,rest:S.rest,end:S.end});for(const c of[8,4,2])S.lay[c]=parse(MAPS[dayK][c]);Object.assign(S,{plan:{...PLAN[dayK]},min:d.min,leave:d.leave,snd:[...d.snd],rest:0,end:0});const re=()=>{L=layFor(cols);save();paint();all()};
 scrollTo({top:0,behavior:still?'instant':'smooth'});setTimeout(re,still?0:520);toast(`${d.t} 판으로 바꿨어요.`,()=>{Object.assign(S,old);re()})};

/* ── 시간마다 타일 하나 ── */
const PK=['W','F','K','B','S','M','E'],H0=6,H1=24;let pick='W';
$('#chips').insertAdjacentHTML('beforeend',PK.map(k=>`<label><input type="radio" name="pk" value="${k}" ${k===pick?'checked':''}><span style="--bg:${T[k][1]}" class="${T[k][1]===C.ink?'dk':''}">${glyph(k)}${T[k][0]}</span></label>`).join(''));
$$('[name=pk]').forEach(r=>r.onchange=()=>pick=r.value);
const strip=$('#strip');strip.innerHTML=`<div class="blocks" aria-hidden="true"></div><div class="hours">${Array.from({length:H1-H0},(_,i)=>`<button type="button" data-h="${i+H0}"><span>${i+H0}</span></button>`).join('')}</div>`;
function drawPlan(pop){const B=[],nowH=new Date().getHours();for(let h=H0;h<H1;h++){const k=S.plan[h],l=B.at(-1);if(k&&l&&l.k===k&&l.h+l.n===h)l.n++;else B.push({k,h,n:1})}
 $('.blocks',strip).innerHTML=B.map(b=>`<div class="${b.k?'bk'+(T[b.k][1]===C.ink?' dk':''):'em'}${pop!=null&&pop>=b.h&&pop<b.h+b.n?' pop':''}" data-k="${b.k||''}" style="--a:${b.h-H0+1};--n:${b.n};--bg:${b.k?T[b.k][1]:''}" data-n="${b.n}">${b.k?glyph(b.k)+`<b>${T[b.k][0]}</b>`:''}</div>`).join('');
 $$('.hours button',strip).forEach(b=>{const h=+b.dataset.h,k=S.plan[h];b.setAttribute('aria-label',`${h}시, ${k?T[k][0]:'비어 있음'}`);b.classList.toggle('now',h===nowH)});
 const n={};Object.values(S.plan).forEach(k=>n[k]=(n[k]||0)+1);const u=Object.entries(n).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k,v])=>`${T[k][0]} ${v}시간`);$('#psum').textContent=u.length?`${u.join(', ')}. 타일을 골라 시간을 누르면 채워지고, 다시 누르면 비워져요.`:'비어 있어요. 아래 타일을 골라 시간을 눌러 채워 보세요.';now()}
$('.hours',strip).onclick=e=>{const b=e.target.closest('button');if(!b)return;const h=+b.dataset.h;if(S.plan[h]===pick)delete S.plan[h];else S.plan[h]=pick;save();drawPlan(h);say(b.getAttribute('aria-label'))};

/* ── 접기 ── */
const pill=(k,t)=>`<span class="v" style="--bg:${T[k][1]}">${glyph(k)}${t}</span>`,MD=['지쳤어요','그저 그랬어요','괜찮았어요','좋았어요','신났어요'];
const mb4=d=>`<span class="q" style="--w:${.7+clamp(d.water/8,0,1.2)};--f:${.7+clamp(d.focus/120,0,1.4)};--s:${.7+clamp(d.steps/8000,0,1.2)};--m:${.7+d.mood/4}"><i></i><i></i><i></i><i></i></span>`;
function drawDay(){const d=day(),f=S.folded,sh=$('#sheet');sh.classList.toggle('shut',!!f);
 sh.innerHTML=f?'<p>오늘 판을 접었어요.<br>남은 할 일은 내일 판으로 이어져요.</p>':`<p>오늘은 물 ${pill('W',d.water+'잔')} 마시고 ${pill('F',d.focus+'분')} 집중했어요. ${pill('K',nf(d.steps)+'걸음')} 걷고, 할 일 ${pill('T',d.done+'개')} 끝냈어요. 기분은 ${pill('M',MD[d.mood])}</p>`;
 $('#fold').textContent=f?'다시 펼치기':'오늘 접기';const lf=S.todo.filter(t=>!t[1]).length;$('#fnote').textContent=f?'다시 펼치면 접어 둔 기록과 그사이에 적은 내용이 합쳐져요.':lf?`남은 할 일 ${lf}개는 내일 판으로 넘어가요.`:'오늘 할 일을 모두 끝냈어요.';
 const t=new Date,mon=(t.getDay()+6)%7;$('#week').innerHTML=Array.from({length:7},(_,i)=>{const x=plus(i-mon),k=dk(x),r=S.week[k]||(i===mon&&!f?d:null),w='월화수목금토일'[i];return`<li class="${i===mon?'td':''}${S.week[k]?' ok':''}"><span class="sq">${r?mb4(r):`<em>${x.getDate()}</em>`}</span><span>${i===mon?'오늘':w}</span><span class="vh">${S.week[k]?`물 ${r.water}잔, 집중 ${r.focus}분`:i===mon?'':'기록 없음'}</span></li>`}).join('');mini()}
$('#fold').onclick=async()=>{if(S.folded){const old=structuredClone(S);unfold();delete S.week[dk()];let cut=0;for(let i=S.todo.length-1;i>=0&&S.todo.length>9;i--)if(S.todo[i][1]){S.todo.splice(i,1);cut++}/* 아홉 개를 넘으면 끝낸 일부터 뺀다 */
 save();all();if(cut)toast(`할 일은 아홉 개까지라 끝낸 일 ${cut}개는 빼고 펼쳤어요.`,()=>{S=old;save();all()});return}
 if(S.end){S.rest=secs();S.end=0;save();focus()}
 const go=()=>{const snap={water:S.water,steps:S.steps,focus:S.focus,mood:S.mood,todo:structuredClone(S.todo)};S.week[dk()]=day();S.folded=snap;S.water=S.steps=S.focus=0;S.mood=2;S.todo=S.todo.filter(t=>!t[1]);save();all()};
 const sh=$('#sheet');if(still||!sh.animate)return go();const btn=$('#fold');btn.disabled=true;
 try{const r=sh.getBoundingClientRect(),st=$('.stage'),W=r.width,H=r.height,o={duration:520,easing:'cubic-bezier(.6,0,.3,1)',fill:'forwards'},f=document.createElement('div');f.className='folder';f.style.cssText=`width:${W}px;height:${H}px`;const cl=c=>{const x=sh.cloneNode(true);x.removeAttribute('id');x.style.cssText=`width:${W}px;height:${H}px;clip-path:${c};position:absolute;inset:0`;return x};
  const A=cl('inset(0 0 50% 0 round 40px 40px 0 0)'),B=document.createElement('div');B.className='flap';B.append(cl('inset(50% 0 0 0 round 0 0 40px 40px)'));B.insertAdjacentHTML('beforeend','<i></i>');f.append(A,B);st.append(f);sh.style.visibility='hidden';
  await B.animate([{transform:'rotateX(0)'},{transform:'rotateX(180deg)'}],o).finished;f.innerHTML='<b class="hl"></b><b class="hr"></b>';await $('.hr',f).animate([{transform:'rotateY(0)'},{transform:'rotateY(-180deg)'}],o).finished;
  const s=$('#week .td .sq').getBoundingClientRect(),q=f.getBoundingClientRect();f.innerHTML='<b class="hl"></b>';await f.animate([{transform:'none'},{transform:`translate(${s.x-q.x}px,${s.y-q.y}px) scale(${s.width/(W/2)},${s.height/(H/2)})`}],{...o,duration:640}).finished;f.remove()}finally{$$('.folder').forEach(x=>x.remove());sh.style.visibility='';btn.disabled=false;go()}};
$('#clear').onclick=()=>{const old=structuredClone(S);Object.assign(S,{demo:false,water:0,steps:0,focus:0,mood:2,note:'',dname:'',ddate:'',end:0,rest:0,todo:[],plan:{},folded:null,week:{}});save();all();toast('예시를 비웠어요. 내 하루로 채워 보세요.',()=>{S=old;save();all()})};

function all(){now();focus();water();todo();mood();dday();mix();leave();moon();steps();$('textarea',tile.E).value=S.note;fit();$('#clear').hidden=!S.demo;drawPlan();drawDay()}
wdraw();all();mini();
setInterval(()=>{if(S.date!==dk()){roll();all()}else{now();leave()}},5000);
document.fonts?.ready.then(()=>{paint();fit()});
if(later.length){const text=[...new Set(later.map(e=>e.textContent).join(''))].join('');let going=false;const start=()=>{if(!going)requestAnimationFrame(spread);going=true};
 Promise.race([document.fonts.load('16px "Asta Sans"',text).catch(()=>{}),new Promise(r=>setTimeout(r,2500))]).then(start);
 for(const k of['pointerdown','keydown','click','hashchange'])addEventListener(k,()=>spread(true),{capture:true,once:true});for(const k of['wheel','touchstart','scroll'])addEventListener(k,start,{passive:true,once:true})}
