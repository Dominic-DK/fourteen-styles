const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],root=document.documentElement;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,won=n=>n.toLocaleString('ko-KR')+'원',esc=s=>s.replace(/[<>&"]/g,c=>`&#${c.charCodeAt(0)};`);
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};

// 마감: [이름, 견본색, color 층, multiply 층]
const METAL=[['스틸','#b4b8ba'],['검정','#2a2c2e','#808080','#4b4d50'],['황동','#c3a05a','#b8995c','#e9d9b6']],LEATHER=[['갈색 가죽','#a8613a'],['검정 가죽','#2b2725','#808080','#5a5654'],['회색 가죽','#8a8c8d','#808080','#fff']];
const LAMPS=[
{id:'dome',name:'반달',price:420000,h:42,w:6,line:'우윳빛 유리 갓이 식탁 하나를 덮습니다.',alt:'우윳빛 유리 갓을 쓴 금속 탁상 조명',more:'입으로 불어 만든 유리 갓 안쪽을 곱게 갈아 눈부심을 줄였습니다. 마주 앉은 얼굴에 짙은 그늘이 지지 않습니다.',spec:[['크기','지름 33cm, 높이 42cm'],['무게','3.1kg'],['전원','6W, 전선 2m']],fin:METAL,wc:34.6,ar:'372/464',x:-33,g:[-24,30,34]},
{id:'pillar',name:'기둥',price:560000,h:61,w:9,line:'방 모서리에 세워 벽을 길게 밝힙니다.',alt:'세로 홈이 난 유리관을 금속 받침에 세운 기둥 조명',more:'골이 진 유리관이 빛을 세로로 나눕니다. 벽에서 한 뼘 떼어 세우면 결이 벽까지 이어집니다.',spec:[['크기','지름 9cm, 높이 61cm'],['무게','4.4kg'],['전원','9W, 전선 2.5m']],fin:METAL,wc:10.3,ar:'120/710',x:-6,g:[-30,34,46]},
{id:'disc',name:'해무리',price:380000,h:28,w:5,line:'벽에 기대면 판 뒤로 빛이 번집니다.',alt:'벽에 기댄 둥근 금속판 뒤로 빛이 번지는 조명',more:'광원을 금속판 뒤에 숨겼습니다. 텔레비전 옆이나 침대 머리맡처럼 불빛이 눈에 바로 닿지 않아야 하는 자리에 알맞습니다.',spec:[['크기','지름 28cm, 두께 3cm'],['무게','1.8kg'],['전원','5W, 전선 2m']],fin:[['알루미늄','#c3c7c9'],['검정','#2a2c2e','#808080','#4b4d50'],['구리','#b87955','#b86f45','#f0cdb8']],wc:28.8,ar:'380/382',x:18,g:[-14,27,27]},
{id:'drop',name:'물방울',price:240000,h:26,w:2,line:'손잡이를 잡고 어느 자리에나 옮겨 둡니다.',alt:'가죽 손잡이가 달린 물방울 모양 유리 휴대 조명',more:'한 번 충전하면 아홉 시간 동안 켜집니다. 콘센트가 먼 욕실 선반이나 베란다, 정전된 밤에 가까이 두고 씁니다.',spec:[['크기','지름 12cm, 높이 26cm'],['무게','0.9kg'],['전원','2W, USB-C 충전']],fin:LEATHER,wc:13.1,ar:'220/450',x:43.5,g:[-6,19,20]}];
const PARTS=[{id:'part-shade',name:'유리 갓',price:120000,y:0,h:167,d:1,u:78},{id:'part-stem',name:'소켓과 기둥',price:90000,y:167,h:229,d:0,u:140},{id:'part-base',name:'받침',price:70000,y:396,h:68,d:-1,u:136}];
const PATH={"dome": "M389 469Q416 467 442.5 469V476H389ZM394 627H438V647Q437 650 428 651Q424 654 424 660V868Q425 878 433 884H398Q407 878 407.5 868V660Q407 654 403 651Q395 650 394 647ZM316.5 884C316.5 870 360 860 416 860S515 870 515 884L515 891C513 898 508 900 507 902C500 912 465 920 416 920S332 912 325 902C320 899 316.5 896 316.5 890Z", "pillar": "M363.7 383Q364 373 416 372.6Q468 373 468.3 382V387Q464 379 416 378.6Q368 379 363.7 387ZM363.7 995Q372 1006 416 1006T468.3 994V1059Q460 1070.5 416 1070.5T364 1059Z", "disc": "M231.7 725.3A183.8 184.6 0 1 0 599.3 725.3A183.8 184.6 0 1 0 231.7 725.3Z", "drop": "M395,602C393.8 595 389.3 572.4 387.5 560C385.8 547.6 384.1 537.5 384.5 527.5C384.9 517.5 387 506.9 390 500C393 493.1 395.8 488.5 402.5 486C409.2 483.5 423.3 482.3 430 485C436.7 487.8 439.8 495.4 442.5 502.5C445.2 509.6 446 518.3 446 527.5C446 536.7 444.3 545.1 442.5 557.5C440.8 569.9 436.7 594.6 435.5 602L434 636Q430 644 424 643L417 638Q412 644 404 643Q397 641 396 634ZM416,504C417.7 506.2 420.3 517.3 421 525C421.7 532.7 420.7 543.3 420 550C419.3 556.7 418.5 565.5 417 565C415.5 564.5 412.4 553.3 411 547C409.6 540.8 408.7 533.3 408.7 527.5C408.7 521.7 409.8 515.9 411 512C412.2 508.1 414.3 501.8 416 504Z"};
const by=id=>LAMPS.find(l=>l.id===id),item=id=>by(id)||PARTS.find(p=>p.id===id);
const photo=(l,o={},f=Array.isArray(o.fin)?o.fin:[])=>`<span class="ph"><img src="img/${l.id}-off.webp" width="832" height="1248" alt="${o.alt??l.alt}" decoding="async" ${o.eager?'':'loading="lazy"'}>${o.fin?`<svg class="fsv fc" viewBox="0 0 832 1248" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="${f[2]||'none'}" fill-rule="${l.id==='drop'?'evenodd':'nonzero'}" d="${PATH[l.id]}"/></svg><svg class="fsv fm" viewBox="0 0 832 1248" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="${f[3]||'none'}" fill-rule="${l.id==='drop'?'evenodd':'nonzero'}" d="${PATH[l.id]}"/></svg>`:''}<i class="sh"></i><i class="lt"><img src="img/${l.id}-light.webp" width="832" height="1248" alt="" decoding="async" ${o.eager?'':'loading="lazy"'}></i></span>`;

// 스위치: 페이지 안의 모든 스위치가 같은 불을 켜고 끈다
let on=true;
function light(v){on=v;if(v&&!$('.lm[aria-pressed=true]'))$$('.lm').forEach(b=>lamp(b,true));root.classList.toggle('off',!v);$$('[data-switch]').forEach(b=>{b.setAttribute('aria-pressed',v);if(b.classList.contains('tx'))b.textContent=v?'불 끄기':'불 켜기'});$('#by').innerHTML=v?'나가실 때 <br>불은 꺼 주세요':'안녕히 <br>주무세요';watt()}
document.addEventListener('click',e=>{if(e.target.closest('[data-switch]'))light(!on)});

// 색온도
const STOP=[[2700,255,160,82],[3200,255,190,128],[3800,255,220,182],[4300,255,240,224],[5000,214,230,255]],MOOD=[[2800,'촛불 곁'],[3300,'저녁 식탁'],[3900,'늦은 오후'],[4500,'흐린 낮'],[5001,'한낮 창가']];let K=0;
function temp(k){const nk=Math.min(5000,Math.max(2700,Math.round(k/100)*100));if(nk===K)return;K=nk;const i=Math.max(1,STOP.findIndex(s=>s[0]>=K)),a=STOP[i-1],b=STOP[i],t=(K-a[0])/(b[0]-a[0]);root.style.setProperty('--k',`rgb(${[1,2,3].map(j=>Math.round(a[j]+(b[j]-a[j])*t)).join(' ')})`);
const m=MOOD.find(x=>K<x[0])[1],kn=$('#knob');kn.style.setProperty('--a',(K-2700)/2300*270-135+'deg');kn.setAttribute('aria-valuenow',K);kn.setAttribute('aria-valuetext',`${K}켈빈, ${m}`);$$('[data-k]').forEach(o=>o.textContent=K.toLocaleString('ko-KR')+'K');$('[data-mood]').textContent=m;$('#krange').value=K;save('ondo-k',K)}
$('.ticks').innerHTML=Array.from({length:24},(_,i)=>{const a=(i/23*270-135)*Math.PI/180,r=i%23?i%5===3?84:88:80;return`<path d="M${Math.sin(a)*r} ${-Math.cos(a)*r}L${Math.sin(a)*96} ${-Math.cos(a)*96}"/>`}).join('');
const kn=$('#knob'),kr=$('#krange'),fast=v=>v?root.style.setProperty('--kt','0s'):root.style.removeProperty('--kt');let last=0;const ang=e=>{const r=kn.getBoundingClientRect();return Math.atan2(e.clientX-r.left-r.width/2,-(e.clientY-r.top-r.height/2))*180/Math.PI};let raw=0;
kn.onpointerdown=e=>{kn.setPointerCapture(e.pointerId);fast(1);last=ang(e);raw=K};kn.onpointermove=e=>{if(!kn.hasPointerCapture(e.pointerId))return;const a=ang(e);let d=a-last;if(d>180)d-=360;if(d<-180)d+=360;last=a;raw=Math.min(5000,Math.max(2700,raw+d/270*2300));temp(raw)};kn.onpointerup=kn.onpointercancel=()=>fast(0);
kn.onkeydown=e=>{const s={ArrowRight:100,ArrowUp:100,ArrowLeft:-100,ArrowDown:-100,PageUp:500,PageDown:-500,Home:-9e3,End:9e3}[e.key];if(s){e.preventDefault();temp(K+s)}};kr.onpointerdown=()=>fast(1);kr.onpointerup=kr.onpointercancel=()=>fast(0);kr.oninput=e=>temp(+e.target.value);

// 조명 네 가지
$('#lamps').innerHTML=LAMPS.map(l=>`<a class="lamp l-${l.id}" href="#lamp-${l.id}">${photo(l)}<div class="tt"><h2>${l.name}</h2></div><div class="bd"><p>${l.line}</p><p class="won">${won(l.price)}</p></div></a>`).join('');

// 선반
$('.spills').innerHTML=LAMPS.map(l=>`<div class="spill" data-s="${l.id}" style="--l:1;--g:radial-gradient(ellipse calc(var(--cm)*${l.g[1]*1.9}) calc(var(--cm)*${l.g[2]*1.7}) at calc(50% + var(--cm)*${l.x}) calc(67.3% + var(--cm)*${l.g[0]}),#d8d8d8,#868686 24%,#3a3a3a 50%,#131313 76%,#000)"></div>`).join('');
$('#row').innerHTML=LAMPS.map(l=>`<button class="lm" type="button" data-l="${l.id}" aria-pressed="true" style="--wc:${l.wc};--ar:${l.ar};--off:url(img/cut-${l.id}-off.webp);--light:url(img/cut-${l.id}-light.webp)"><i class="o"></i><i class="li"></i><b>${l.name} <span>${l.h}cm</span></b></button>`).join('');
function watt(){const n=$$('.lm[aria-pressed=true]').map(b=>by(b.dataset.l).w);$('#watt').textContent=on&&n.length?`${n.length}개 켜짐, 모두 ${n.reduce((a,b)=>a+b)}W`:'모두 꺼짐'}
const lamp=(b,v)=>{b.setAttribute('aria-pressed',v);$(`[data-s=${b.dataset.l}]`).style.setProperty('--l',v?1:0)};
$$('.lm').forEach(b=>b.onclick=()=>{if(!on){$$('.lm').forEach(x=>lamp(x,x===b));light(true)}else{lamp(b,b.getAttribute('aria-pressed')!=='true');watt()}});

// 부품
$('#ex').innerHTML=PARTS.map(p=>`<li><div class="pc" style="--y:${p.y};--h:${p.h};--d:${p.d}"><i></i><i></i></div><div class="pt"><strong>${p.name}</strong><span>${won(p.price)}</span><button type="button" data-part="${p.id}" aria-label="${p.name} 담기">담기</button></div></li>`).join('');
$('#ex').onclick=e=>{const b=e.target.closest('[data-part]');if(b){openCart(add(b.dataset.part,'',1)?'같은 부품은 다섯 개까지 담을 수 있습니다.':'')}};
let sy=scrollY,lastE=-1;const shEl=$('#shelf'),exEl=$('#ex');
const scroll=()=>{const y=scrollY,ih=innerHeight,n=shEl.getBoundingClientRect(),r=still?null:exEl.getBoundingClientRect();if(Math.abs(y-sy)>4){root.classList.toggle('up',y<sy);sy=y}root.classList.toggle('scrolled',y>ih-72);root.classList.toggle('night',n.top<=73&&n.bottom>36);if(r){const e=Math.min(1,Math.max(0,(ih*.72-r.top)/(ih*.42)));if(e!==lastE){lastE=e;exEl.style.setProperty('--e',e)}}};addEventListener('scroll',scroll,{passive:true});scroll();
// 화면에 들어오면 켜진다
if(!still){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const lt=$('.lt',e.target);lt.style.transition='opacity 1.1s cubic-bezier(.3,0,.2,1)';e.target.style.removeProperty('--lit');lt.addEventListener('transitionend',()=>{lt.style.transition=''},{once:true});io.unobserve(e.target)}}),{threshold:.35});$$('.lamp .ph').forEach(p=>{p.style.setProperty('--lit',.12);io.observe(p)})}

// 상세
const D=$('#detail');let cur=null,q=1,inside=false;
const paint=()=>{const f=cur.fin[+$('#fin :checked').value];$('.fc path',D).style.fill=f[2]||'none';$('.fm path',D).style.fill=f[3]||'none'},qty=()=>{$('#q').textContent=q;$('#dprice').textContent=won(cur.price*q)};
function fill(l){cur=l;q=1;$('#dphoto').innerHTML=photo(l,{fin:1,eager:1});$('#dn').textContent=l.name;$('#dd').textContent=l.more;$('#ds').innerHTML=l.spec.map(s=>`<dt>${s[0]}</dt><dd>${s[1]}</dd>`).join('');$('#fin').innerHTML=l.fin.map((f,i)=>`<label><input type="radio" name="fin" value="${i}" ${i?'':'checked'}><i style="--c:${f[1]}"></i>${f[0]}</label>`).join('');$('#dmsg').textContent='';
const i=LAMPS.indexOf(l),p=LAMPS[(i+3)%4],n=LAMPS[(i+1)%4];$('#prev').href='#lamp-'+p.id;$('#prev').textContent=p.name;$('#next').href='#lamp-'+n.id;$('#next').textContent=n.name;paint();qty()}
const morph=(from,to,fn)=>{if(!document.startViewTransition||still)return fn();const a=from();if(a)a.style.viewTransitionName='lamp';document.startViewTransition(async()=>{if(a)a.style.viewTransitionName='';fn();const b=to();if(b){b.style.viewTransitionName='lamp';await Promise.all($$('img',b).map(i=>i.decode().catch(()=>{})))}}).finished.finally(()=>$$('.ph').forEach(p=>p.style.viewTransitionName=''))};
const card=()=>cur&&$(`.l-${cur.id} .ph`),big=()=>$('.ph',D);
function route(){const l=by(location.hash.replace('#lamp-',''));if(l){if(D.open)morph(big,big,()=>{fill(l);D.scrollTop=0});else{cur=l;morph(card,big,()=>{fill(l);D.showModal();$('#dclose').focus({preventScroll:true})})}}
else if(D.open)morph(big,card,()=>{D.close();$(`.l-${cur.id}`).focus({preventScroll:true})})}
addEventListener('hashchange',route);
const leave=()=>{history.pushState(null,'',location.pathname);route()};$('#dclose').onclick=leave;D.addEventListener('cancel',e=>{e.preventDefault();leave()});
$('#fin').onchange=()=>{paint();$('#dmsg').textContent=''};$$('[data-q]').forEach(b=>b.onclick=()=>{const n=q+ +b.dataset.q;$('#dmsg').textContent=n>5?'한 번에 다섯 개까지 주문할 수 있습니다.':'';q=Math.min(5,Math.max(1,n));qty()});
$('#dform').onsubmit=e=>{e.preventDefault();const f=cur.fin[+$('#fin :checked').value][0],full=add(cur.id,f,q);if(full)$('#dmsg').textContent='같은 마감은 다섯 개까지 담을 수 있습니다.';else openCart()};

// 장바구니
// 저장값은 믿지 않는다: 아는 상품과 마감만, 수량은 1에서 5 사이 정수로
const tidy=a=>{const r=[];for(const c of Array.isArray(a)?a:[]){const l=by(c?.id),f=c?.f,n=Number.isFinite(c?.n)?Math.min(5,Math.floor(c.n)):0;if(n<1||!item(c.id)||(l?!l.fin.some(x=>x[0]===f):f!==''))continue;const s=r.find(x=>x.id===c.id&&x.f===f);if(s)s.n=Math.min(5,s.n+n);else r.push({id:c.id,f,n})}return r};
const C=$('#cart');let cart=tidy(load('ondo-cart',[])),step='list',form=null,order={};
const keep=()=>{save('ondo-cart',cart);$('#cnt').textContent=cart.reduce((a,c)=>a+c.n,0)};
function add(id,f,n){const c=cart.find(c=>c.id===id&&c.f===f);if(c){if(c.n+n>5)return true;c.n+=n}else cart.push({id,f,n});step='list';keep()}
function drawCart(){const B=$('#cbody');form=$('#order')||form;$('#cnote').textContent='';if(step==='done'){const o=order;B.innerHTML=`<div class="empty" tabindex="-1"><p>${esc(o.name||'')} 님, <br>주문을 받았습니다</p><span id="ono">주문 번호 ${o.no}, ${won(o.sum||0)}</span><button class="solid" type="button" data-go>조명으로 돌아가기</button></div>`;return}
if(!cart.length){B.innerHTML='<div class="empty"><p>아직 비어 있습니다</p><button class="solid" type="button" data-go>조명 보기</button></div>';return}
const s=cart.reduce((a,c)=>a+item(c.id).price*c.n,0),ship=s>=300000?0:5000;
B.innerHTML=cart.map((c,i)=>{const t=item(c.id),l=by(c.id);return`<div class="ci">${l?photo(l,{alt:'',eager:1,fin:l.fin.find(x=>x[0]===c.f)}):`<span class="ph pp"><i class="sh"></i><span class="pc" style="--y:${t.y};--h:${t.h};--d:0;--u:${t.u}px"><i></i></span></span>`}<strong>${t.name}</strong><span>${won(t.price*c.n)}</span><span class="fi">${esc(c.f)||'반달 부품'}</span><div class="step" role="group" aria-label="${t.name} 수량"><button type="button" data-i="${i}" data-n="-1" aria-label="하나 줄이기" ${c.n<2?'disabled':''}>−</button><output>${c.n}</output><button type="button" data-i="${i}" data-n="1" aria-label="하나 늘리기" ${c.n>4?'disabled':''}>+</button></div><button class="tx rm" type="button" data-i="${i}" data-n="0" aria-label="${t.name} 빼기">빼기</button></div>`}).join('')+
`<div class="tot"><span>배송비</span><span>${ship?won(ship):'무료'}</span><span class="sum">합계</span><output class="sum" id="total">${won(s+ship)}</output>${step==='form'?`<form id="order" novalidate><label>받는 분<input name="name" autocomplete="name"></label><label>주소<input name="addr" autocomplete="street-address"></label><p class="err" role="alert"></p><button class="solid" type="submit">주문하기</button></form>`:'<button class="solid" type="button" data-order>배송지 입력</button>'}</div>`;C.dataset.sum=s+ship;if(form&&$('#order'))$('#order').replaceWith(form)}
function openCart(note=''){drawCart();if(!C.open)C.showModal();$('#cnote').textContent=note}
const shut=()=>{C.close();if(step!=='list')step='list'};$('#bag').onclick=()=>openCart();$('#cclose').onclick=shut;C.addEventListener('close',()=>{step='list'});C.onclick=e=>{if(e.target===C&&e.clientX<C.getBoundingClientRect().left)return shut();
const b=e.target.closest('button');if(!b)return;if('go'in b.dataset){shut();if(D.open)leave();$('#lamps').scrollIntoView()}else if('order'in b.dataset){step='form';drawCart();$('.err',C).textContent='';$$('#order input').forEach(i=>i.removeAttribute('aria-invalid'));$('#order input').focus()}
else if(b.dataset.i){const c=cart[b.dataset.i],n=+b.dataset.n;if(n)c.n=Math.min(5,Math.max(1,c.n+n));else cart.splice(b.dataset.i,1);keep();drawCart();($(`[data-i="${b.dataset.i}"][data-n="${n}"]:not(:disabled)`,C)||$('#cclose')).focus()}};
// 틀린 칸을 고치면 안내를 바로 거둔다
const CHECK={name:v=>v?'':'받는 분 이름을 적어 주세요.',addr:v=>v.length<6?'동과 번지까지 주소를 적어 주세요.':''};
C.addEventListener('input',e=>{const t=e.target;if(t.getAttribute('aria-invalid')==='true'&&!CHECK[t.name](t.value.trim())){t.setAttribute('aria-invalid',false);$('.err',C).textContent=''}});
C.addEventListener('submit',e=>{e.preventDefault();const f=e.target,nm=f.elements.name.value.trim(),bad=Object.keys(CHECK).map(k=>[k,CHECK[k](f.elements[k].value.trim())]).find(x=>x[1]);for(const k of['name','addr'])f.elements[k].setAttribute('aria-invalid',bad?.[0]===k);
if(bad){$('.err',f).textContent=bad[1];return f.elements[bad[0]].focus()}order={name:nm,no:String(Date.now()).slice(-6),sum:+C.dataset.sum};save('ondo-order',order);form=null;cart=[];keep();step='done';drawCart();$('.empty',C).focus()});

keep();const k0=load('ondo-k',3000);temp(Number.isFinite(k0)?k0:3000);light(true);route();
