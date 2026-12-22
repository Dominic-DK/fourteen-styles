const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
// 동심원: 고리마다 다른 각도로 잘린 호. 대시 테셀레이션 대신 닫힌 도넛 호 경로로 그려 포인터와 스크롤에 가볍게 반응한다.
const R=[[570,64,.62,'#111',20],[486,40,.5,'#a8130c',150],[424,96,.66,'#111',250],[306,34,.46,'#a8130c',80],[250,66,.6,'#111',310],[164,22,.75,'#a8130c',200],[122,122,1,'#111',0]];
const arc=(r,w,f)=>{const i=r-w,t=2*Math.PI*f,x=Math.cos(t),y=Math.sin(t),g=f>.5?1:0;return`M${600+r} 600A${r} ${r} 0 ${g} 1 ${(600+r*x).toFixed(2)} ${(600+r*y).toFixed(2)}L${(600+i*x).toFixed(2)} ${(600+i*y).toFixed(2)}A${i} ${i} 0 ${g} 0 ${600+i} 600Z`};
$('#rings').innerHTML=R.map(([r,w,f,c,a])=>f>=1?`<circle cx="600" cy="600" r="${r}" fill="${c}"/>`:`<g data-a="${a}" style="transform:rotate(${a}deg)"><path d="${arc(r,w,f)}" fill="${c}"/></g>`).join('');
const gs=$$('#rings g');let px=0,last=NaN;const turn=()=>{const v=px*90+scrollY*.14;if(v===last)return;last=v;gs.forEach((g,i)=>g.style.transform=`rotate(${+g.dataset.a+v*(i%2?-1:1)*(1+i*.18)}deg)`)};
if(!still){let q=0;const go=()=>{if(!q)q=requestAnimationFrame(()=>{q=0;turn()})};$('.hero').addEventListener('pointermove',e=>{px=e.clientX/innerWidth-.5;go()},{passive:true});addEventListener('scroll',()=>scrollY<innerHeight&&go(),{passive:true})}

$('#grid').onchange=e=>document.documentElement.classList.toggle('grid-on',e.target.checked);

const P=[['1월 8일부터 4월 25일','전시','격자와 그 바깥','12,000원'],['1월 16일 토요일 14:00','강연','빈칸은 누가 정하는가','8,000원'],['1월 23일 토요일 13:00','워크숍','한글 활자로 포스터 한 장','35,000원'],['2월 6일부터 3월 14일','전시','시간표의 역사','무료'],['2월 20일 토요일 15:00','강연','공항 표지판을 읽는 법','8,000원'],['3월 6일 토요일 13:00','워크숍','손으로 짜는 12단 격자','35,000원'],['4월 3일 토요일 14:00','강연','세로쓰기와 가로쓰기 사이','8,000원']];
const draw=k=>{const v=P.filter(p=>!k||p[1]===k);$('#list').innerHTML=v.map(p=>`<li><a href="#visit" data-i="${P.indexOf(p)}"><span class="d">${p[0]}</span><span class="k">${p[1]}</span><h3>${p[2]}</h3><span class="p">${p[3]}</span></a></li>`).join('');$('#count').textContent=`${v.length}개 프로그램`};
$$('[name=k]').forEach(r=>r.onchange=()=>draw(r.value));draw('');

const esc=s=>s.replace(/[<>&"]/g,c=>`&#${c.charCodeAt(0)};`);
// 화면에 안 보이는 글자(제로폭 공백 따위)를 걷어 낸다. 이모지를 잇는 글자는 남긴다
const seen=s=>/[^\s\p{DI}]/u.test(s),clean=s=>{const t=s.replace(/(?![\u200d\ufe0f\u{e0020}-\u{e007f}])\p{DI}/gu,'').trim();return seen(t)?t:''};
// 글자마다 폭이 달라 실제 글꼴로 잰다. r: 1em 기준 오른쪽 끝, b: 기준선 아래로 내려온 깊이, u: 위로 올라간 높이
const cx=document.createElement('canvas').getContext('2d'),seg=new Intl.Segmenter('ko'),FF='"Inter Tight","Noto Sans KR",sans-serif',sz=new Map;
const size=s=>{let v=sz.get(s);if(!v){cx.font=`700 200px ${FF}`;const m=cx.measureText(s);sz.set(s,v={r:Math.max(m.width,m.actualBoundingBoxRight)/200-([...seg.segment(s)].length-1)*.05,b:m.actualBoundingBoxDescent/200,u:m.actualBoundingBoxAscent/200})}return v};
function poster(){const n=+$('#cols').value,a=+$('#ang').value,t=clean($('#txt').value)||'Raster',[bg,fg,ac]=$('[name=c]:checked').value.split(',');$('#oc').value=n;$('#oa').value=a+'°';$('#poster').setAttribute('aria-label',`포스터 미리보기: ${t}, ${n}열, ${a}도`);
const m=36,W=600-2*m,g=10,c=(W-g*(n-1))/n;let b='';for(let i=0;i<n;i++){const h=120+((i*137+n*53)%360),y=((i*211+n*31)%220)-60;b+=`<rect x="${m+i*(c+g)}" y="${y}" width="${c}" height="${h}" fill="${i%3===1?ac:fg}"/>`}
const words=t.split(/\s+/).filter(seen),L=[];for(const w of words){if(L.length&&(L.at(-1)+' '+w).length<=5)L[L.length-1]+=' '+w;else L.push(w)}
// 줄 간격은 0.95em. 윗줄 아래 획과 아랫줄 위 획이 0.1em 안으로 다가설 때만 그만큼 벌린다
const Z=L.map(size),lead=Math.max(.95,...Z.slice(1).map((z,i)=>Z[i].b+z.u+.1)),fs=Math.min(W/Math.max(.2,Math.max(...Z.map(z=>z.r))-.04),300/Math.max(L.length,(L.length-1)*lead+1)),base=Math.min(806-fs*.08,812-Z.at(-1).b*fs);
$('#poster').innerHTML=`<rect width="600" height="848" fill="${bg}"/><g transform="rotate(${a} 300 300)">${b}</g><rect y="${base-((L.length-1)*lead+Math.max(.87,Z[0].u))*fs-22}" width="600" height="600" fill="${bg}"/><g fill="${fg}" style="font-feature-settings:normal" font-family="Inter Tight,Noto Sans KR,sans-serif" font-weight="700" font-size="${fs}" letter-spacing="${-fs*.05}">${L.map((s,i)=>`<text x="${m-fs*.04}" y="${base-(L.length-1-i)*fs*lead}">${esc(s)}</text>`).join('')}</g>`}
// 글꼴 조각은 새 글자가 나올 때 내려받으므로, 문장이 바뀔 때만 다 받은 뒤 다시 잰다
let loaded='';const setPoster=()=>{poster();const t=$('#txt').value||'Raster';if(t===loaded)return;loaded=t;Promise.all(['Inter Tight','Noto Sans KR'].map(f=>document.fonts.load(`700 20px "${f}"`,t))).then(()=>{sz.clear();poster()},()=>{})};
$('#lab').addEventListener('input',setPoster);setPoster();
// 저장 파일에는 쓴 글자가 든 글꼴 조각을 함께 담는다. 페이지가 이미 받은 조각을 다시 읽을 뿐, 문장을 밖으로 보내지 않는다
async function fonts(t){const css=await(await fetch($('link[href*="css2"]').href,{signal:AbortSignal.timeout(4e3)})).text();let left=[...new Set(t)].map(c=>c.codePointAt(0)),out=[];
for(const f of ['Inter Tight','Noto Sans KR']){const got=new Set;for(const [,b] of css.matchAll(/@font-face\s*{([^}]+)}/g)){if(!b.includes(`'${f}'`)||!/font-weight:\s*700/.test(b))continue;
const rs=[...(b.match(/unicode-range:([^;]+)/)?.[1]??'').matchAll(/U\+([0-9a-f]+)(?:-([0-9a-f]+))?/gi)].map(r=>[parseInt(r[1],16),parseInt(r[2]??r[1],16)]),hit=left.filter(c=>rs.some(([x,y])=>c>=x&&c<=y));if(!hit.length)continue;hit.forEach(c=>got.add(c));
const blob=await(await fetch(b.match(/url\(([^)]+)\)/)[1],{signal:AbortSignal.timeout(4e3)})).blob(),url=await new Promise((ok,no)=>{const r=new FileReader;r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(blob)});out.push(`@font-face{font-family:'${f}';font-weight:700;font-display:swap;src:url(${url}) format('woff2')}`)}left=left.filter(c=>!got.has(c))}return out.reverse().join('')}
$('#save').onclick=async()=>{const s=$('#poster').cloneNode(true);s.setAttribute('xmlns','http://www.w3.org/2000/svg');const live=$$('#poster text');s.querySelectorAll('text').forEach((x,i)=>{x.setAttribute('textLength',live[i].getComputedTextLength());x.setAttribute('lengthAdjust','spacing')});try{const e=document.createElementNS('http://www.w3.org/2000/svg','style');e.textContent=await fonts(live.map(x=>x.textContent).join(''));s.prepend(e)}catch{}const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([s.outerHTML],{type:'image/svg+xml'}));a.download='raster-poster.svg';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2e3)};

// 예약: 전시는 여는 날부터 닫는 날까지 한 주씩(월요일 휴관), 강연과 워크숍은 정해진 하루
const w='일월화수목금토',KEY='raster-ticket',won=x=>x?x.toLocaleString('ko-KR')+'원':'무료';let prog=0,D=[],n=2,done=null,open,end,from,date;const add=(d,k)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+k);
const val=k=>$(`[name=${k}]:checked`)?.value,md=d=>`${d.getMonth()+1}월 ${d.getDate()}일`;
const day=(d,i,on)=>{const off=P[prog][1]==='전시'&&d.getDay()===1;return`<label><input type="radio" name="d" value="${i}" ${off?'disabled':''} ${on?'checked':''}><span>${w[d.getDay()]}<b>${d.getMonth()+1}.${d.getDate()}</b>${off?'휴관':'&nbsp;'}</span></label>`};
function pick(i){prog=i;const [when,kind]=P[i],[,m,d]=when.match(/(\d+)월 (\d+)일/),t=when.match(/\d\d:\d\d/)?.[0],z=when.match(/부터 (\d+)월 (\d+)일/);
open=new Date(2027,m-1,+d);end=z?new Date(2027,z[1]-1,+z[2]):open;date=z?add(open,add(open,1).getDay()===1?2:1):open;
$('#wk').hidden=!z;$('#months').innerHTML=Array.from({length:end.getMonth()-open.getMonth()+1},(_,k)=>open.getMonth()+k).map(x=>`<button type="button" data-m="${x}">${x+1}월</button>`).join('');week(open);
$('#times').innerHTML=(t?[t]:['10:00','11:30','13:00','14:30','16:00','17:30']).map((x,k)=>`<label><input type="radio" name="t" value="${x}" ${t||k===2?'checked':''}><span><b>${x}</b></span></label>`).join('');$('#prog').value=i;sum()}
function week(d){const one=open===end,last=one?open:add(end,-6);from=d<open?open:d>last?last:d;D=one?[open]:Array.from({length:7},(_,k)=>add(from,k));
$('#days').innerHTML=D.map((x,k)=>day(x,k,+x===+date)).join('');$$('#months button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.m===from.getMonth()));
$('#wk [data-w="-7"]').setAttribute('aria-disabled',from<=open);$('#wk [data-w="7"]').setAttribute('aria-disabled',from>=last)}
$('#wk').onclick=e=>{const b=e.target.closest('button');if(!b)return;week(b.dataset.w?add(from,+b.dataset.w):new Date(2027,+b.dataset.m,1));$('#week').textContent=`${md(D[0])}부터 ${md(D.at(-1))}까지, 선택한 날짜는 ${md(date)}`};
const now=()=>({title:P[prog][2],when:`${md(date)} ${val('t')}`,name:clean($('#name').value),n,cost:n*(parseInt(P[prog][3].replace(',',''))||0)});
const sum=()=>{const o=now();$('#week').textContent='';$('#n').value=n;$('#picked').textContent=`${md(date)} ${w[date.getDay()]}요일`;$('#sum').textContent=`${o.when}, ${n}명, ${won(o.cost)}`;$$('.step button').forEach(b=>b.setAttribute('aria-disabled',n===(b.dataset.d<0?1:8)));
const edited=done&&JSON.stringify(o)!==JSON.stringify(done);$('#go').textContent=edited?'예약 바꾸기':'예약하기';if(done)$('#ticket .note').hidden=!edited;else ticket(o,false)};
function ticket(o,ok){const h=[...o.title].reduce((a,c)=>a+c.charCodeAt(0),0);$('#ticket').innerHTML=`<div class="tk ${ok?'ok':''}"><svg viewBox="0 0 300 210" aria-hidden="true"><rect width="300" height="210" fill="${ok?'#e5231b':'#ececec'}"/>${[118,92,66,40].map((r,i)=>`<circle cx="190" cy="105" r="${r}" fill="none" stroke="${i%2?(ok?'#a8130c':'#bbb'):'#111'}" stroke-width="${i%2?10:18}" stroke-dasharray="${r*(1.6+o.n*.5)} 999" transform="rotate(${(h*(i+2)*7+o.when.length*i*30)%360} 190 105)"/>`).join('')}</svg><div><h3>${esc(o.title)}</h3><p>${esc(o.when)}<br>${o.name?esc(o.name)+'님, ':''}${o.n}명, ${won(o.cost)}</p>${ok?'<p><strong>예약했습니다.</strong> 입구에서 이름을 말씀해 주세요.</p><p class="note" hidden>변경한 내용은 예약 바꾸기를 눌러야 반영됩니다.</p><button type="button">예약 취소</button>':'<p>이름을 입력하고 예약하면 이곳에 입장권이 발급됩니다.</p>'}</div></div>`;
if(ok)$('#ticket button').onclick=()=>{localStorage.removeItem(KEY);done=null;sum();$('#name').focus()}}
$('#prog').innerHTML=P.map((p,i)=>`<option value="${i}">${p[2]}</option>`).join('');$('#prog').onchange=e=>pick(+e.target.value);
$('#list').addEventListener('click',e=>{const a=e.target.closest('a');if(a)pick(+a.dataset.i)});
$$('.step button').forEach(b=>b.onclick=()=>{n=Math.min(8,Math.max(1,n+ +b.dataset.d));sum()});$('#form').addEventListener('change',e=>{if(e.target.name==='d')date=D[+e.target.value];sum()});$('#name').addEventListener('input',()=>{$('#err').textContent='';sum()});pick(0);
$('#form').onsubmit=e=>{e.preventDefault();const o=now();$('#err').textContent=o.name?'':'입장권에 적을 이름을 입력해 주세요.';$('#name').setAttribute('aria-invalid',!o.name);if(!o.name)return $('#name').focus();try{localStorage.setItem(KEY,JSON.stringify(o))}catch{}done=o;ticket(o,true);sum();$('#ticket').focus()};
// 저장된 예약은 프로그램 표와 맞는 값만 되살려 폼과 입장권을 같게 둔다. 맞지 않으면 버린다.
function restore(o){const i=P.findIndex(p=>p[2]===o?.title),m=/^(\d+)월 (\d+)일 (\d\d:\d\d)$/.exec(o?.when);if(i<0||!m||typeof o.name!=='string'||!clean(o.name)||!(Number.isInteger(o.n)&&o.n>0&&o.n<9))return false;
pick(i);const d=new Date(2027,m[1]-1,+m[2]),t=$$('[name=t]').find(x=>x.value===m[3]);if(!t||md(d)!==`${+m[1]}월 ${+m[2]}일`||d<open||d>end||(P[i][1]==='전시'&&d.getDay()===1))return pick(0),false;
date=d;n=o.n;t.checked=true;$('#name').value=clean(o.name).slice(0,60).replace(/[\ud800-\udbff]$/,'');week(add(open,Math.floor(Math.round((d-open)/864e5)/7)*7));done=now();ticket(done,true);sum();return true}
try{const s=localStorage.getItem(KEY);if(s!==null){let ok=false;try{ok=restore(JSON.parse(s))}catch{}if(ok)localStorage.setItem(KEY,JSON.stringify(done));else localStorage.removeItem(KEY)}}catch{}
