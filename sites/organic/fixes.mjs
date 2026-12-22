const text=(p,s)=>p.textContent(s),name=i=>(i+2)%12+1+'월';
const month=(p,i,ms=9000)=>p.waitForFunction(t=>document.querySelector('#mon').textContent===t,name(i),{timeout:ms}).then(()=>true,()=>false);
const toCal=async p=>{await p.waitForTimeout(3200);await p.evaluate(()=>document.querySelector('#bloom').scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(300)};
const calState=p=>p.evaluate(()=>({now:document.querySelector('#now').textContent,on:[...document.querySelectorAll('.mrow [aria-pressed=true]')].map(b=>b.textContent.trim()).join()}));
export default {
// 첫 화면 호 아래의 글자를 누르면 그 달(모바일은 그 계절의 가운데 달)로 간다
P49:async({open,expect})=>{
 for(const [vp,o] of [['desktop',{}],['desktop',{viewport:{width:1024,height:768}}],['mobile',{}]]){
  const{page}=await open(vp,o),w=page.viewportSize().width;await page.waitForTimeout(3200);
  const L=await page.$$eval('#hill text',t=>t.map(e=>{const r=e.getBoundingClientRect();return{i:+e.dataset.i,s:e.textContent,x:r.x+r.width/2,y:r.y+r.height/2,w:r.width,h:r.height}}));
  expect(L.length===(w<861?4:12),`${w}px 다이얼 글자 수 ${L.length}`);
  // 멀리 건너뛰며 누른다. 지금 달과 같은 글자는 다른 달로 옮긴 뒤 누르게 된다
  const now=parseInt(await text(page,'#mon')),half=L.length/2,seq=L.flatMap((_,k)=>k<half?[L[k],L[k+half]]:[]);if(name(seq[0].i)===now+'월')seq.push(seq.shift());
  for(const[k,l]of seq.entries()){const dx=[0,-.3,.3][k%3]*l.w,dy=[0,.25,-.25][k%3]*l.h;await page.mouse.click(l.x+dx,l.y+dy);await page.waitForTimeout(1100);const m=await text(page,'#mon');expect(m===name(l.i),`${w}px '${l.s}' 글자를 누르면 ${name(l.i)}: ${m}`)}
 }},
// 해를 넘기는 복수초가 2월 칸에도 그려지고 안내에도 나온다
P50:async({open,expect})=>{
 for(const vp of['desktop','mobile']){const{page}=await open(vp);await toCal(page);const v=vp==='mobile';
  const g=await page.evaluate(v=>{const R=e=>{const r=e.getBoundingClientRect();return v?[r.top,r.bottom]:[r.left,r.right]},S=R(document.querySelector('#bloom svg')),cell=i=>R(document.querySelector(`.mrow [data-m="${i}"]`)),cut=(a,b)=>Math.max(0,Math.min(a[1],b[1])-Math.max(a[0],b[0]));
   const lf=[...document.querySelectorAll('.leaf[data-n="복수초"] .lf')].map(R),len=Math.max(...lf.map(r=>r[1]-r[0])),f=cell(11);return{feb:Math.max(...lf.map(r=>cut(r,f)))/(f[1]-f[0]),seen:lf.reduce((a,r)=>a+cut(r,S),0)/len}},v);
  expect(g.feb>.9,`${vp} 2월 칸을 채운 복수초 잎: ${g.feb.toFixed(2)}`);expect(g.seen>.97,`${vp} 잎이 나뉘어도 잃는 부분이 없음: ${g.seen.toFixed(2)}`);
  const lab=await page.evaluate(()=>{const box=e=>{const r=document.createRange();r.selectNodeContents(e);return[...r.getClientRects()]},S=document.querySelector('#bloom svg').getBoundingClientRect(),hit=(a,b)=>a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1,h=[...box(document.querySelector('.calhead h2')),...box(document.querySelector('#now'))],t=[...document.querySelectorAll('.leaf[data-n="복수초"] text')].map(e=>e.getBoundingClientRect());return{n:t.length,out:t.filter(r=>r.left<S.left-1||r.right>S.right+1||r.top<S.top-1||r.bottom>S.bottom+1).length,over:t.filter(r=>h.some(b=>hit(r,b))).length}});
  expect(lab.n>0&&!lab.out&&!lab.over,`${vp} 복수초 이름이 잘리거나 제목과 겹치지 않음: ${JSON.stringify(lab)}`);
  for(const i of[11,0]){await page.click(`.mrow [data-m="${i}"]`);await page.waitForFunction(i=>document.querySelector('.mrow [data-m="'+i+'"]').ariaPressed==='true',i,{timeout:9000});await page.waitForTimeout(300);const s=await text(page,'#now');expect(s.startsWith(name(i))&&s.includes('복수초'),`${vp} ${name(i)} 안내에 복수초: ${s}`);expect(await page.locator('.leaf.on[data-n="복수초"]').count()===1,`${vp} ${name(i)}에 복수초 잎이 켜짐`)}
 }},
// 달력에서 달을 누르면 달력이 바로 그 달이 되고, 중간 달과 중간 계절을 거치지 않는다
P51:async({open,expect})=>{
 for(const vp of['desktop','mobile']){const{page}=await open(vp);await toCal(page);await page.click('.mrow [data-m="9"]');await month(page,9);await page.waitForTimeout(900);
  for(const i of[0,9,4]){
   const r=await page.evaluate(i=>new Promise(res=>{const root=document.documentElement,seen=new Set,sea=new Set,col=[],b=document.querySelector(`.mrow [data-m="${i}"]`);b.click();const t0=performance.now();let first=null;const rgb=()=>getComputedStyle(root).getPropertyValue('--deep').match(/\d+/g).map(Number);const f=()=>{const t=performance.now()-t0;seen.add(document.querySelector('#now').textContent.split('에는')[0]);sea.add(root.dataset.season);if(first===null&&b.ariaPressed==='true')first=t;col.push([t,rgb()]);t<3600?requestAnimationFrame(f):res({seen:[...seen],sea:[...sea],first,col})};f()}),i);
   expect(r.first!==null&&r.first<100,`${vp} ${name(i)} 버튼이 바로 켜짐: ${r.first===null?'안 켜짐':Math.round(r.first)+'ms'}`);
   expect(r.seen.join()===name(i),`${vp} ${name(i)} 안내가 중간 달을 거치지 않음: ${r.seen.join()}`);
   expect(r.sea.length===1,`${vp} ${name(i)} 계절이 한 번에 바뀜: ${r.sea.join()}`);
   const a=r.col[0][1],z=r.col.at(-1)[1],d=(p,q)=>Math.hypot(...p.map((x,k)=>x-q[k])),tot=d(a,z),off=Math.max(...r.col.map(([,c])=>d(a,c)+d(c,z)-tot)),end=r.col.find(([,c])=>d(c,z)<1)[0];
   expect(off<4,`${vp} ${name(i)} 색이 다른 계절 색으로 돌아가지 않음: ${off.toFixed(1)}`);expect(end<900,`${vp} ${name(i)} 색이 1초 안에 자리 잡음: ${Math.round(end)}ms`);
  }
  expect((await calState(page)).on==='7월'&&await text(page,'#mon')==='7월',`${vp} 첫 화면도 같은 달`);
 }},
// WebGL 이 도중에 끊기면 정지 사진이 대신 보이고, 돌아오면 다시 그린다
'nice-gl':async({open,expect})=>{const{page}=await open('desktop');await page.waitForTimeout(3200);
 const st=()=>page.evaluate(async()=>{const s=document.querySelector('#still'),g=document.querySelector('#gl');if(s.src)await s.decode().catch(()=>{});return{w:s.src?s.naturalWidth:0,src:s.getAttribute('src'),gl:+getComputedStyle(g).opacity,season:document.documentElement.dataset.season}});
 await page.evaluate(()=>{const g=document.querySelector('#gl').getContext('webgl2');window.lose=g.getExtension('WEBGL_lose_context');window.lose.loseContext()});await page.waitForTimeout(500);let s=await st();
 expect(s.w>0&&s.src.includes(s.season)&&s.gl===0,'끊기면 이번 계절 사진이 보임: '+JSON.stringify(s));
 await page.locator('#month').focus();const back=s.season==='winter'||s.season==='autumn';for(let i=0;i<6;i++)await page.keyboard.press(back?'ArrowLeft':'ArrowRight');await page.waitForTimeout(3200);const s2=await st();expect(s2.season!==s.season&&s2.src.includes(s2.season)&&s2.gl===0,'끊긴 채 달을 바꿔도 사진이 따라옴: '+JSON.stringify(s2));
 await page.evaluate(()=>window.lose.restoreContext());await page.waitForTimeout(1500);s=await st();expect(s.gl===1,'돌아오면 캔버스가 다시 보임: '+JSON.stringify(s));
 const lit=await page.evaluate(()=>new Promise(r=>{document.querySelector('#month').dispatchEvent(new Event('input'));requestAnimationFrame(()=>requestAnimationFrame(()=>{const c=document.createElement('canvas');c.width=c.height=8;const x=c.getContext('2d');dispatchEvent(new Event('scroll'));requestAnimationFrame(()=>{x.drawImage(document.querySelector('#gl'),0,0,8,8);r(x.getImageData(0,0,8,8).data.reduce((a,b,i)=>i%4<3?a+b:a,0))})}))}));expect(lit>2000,'캔버스에 그림이 있음: '+lit)},
// 저장된 값이 깨져 있어도 화면 전체가 뜬다
'nice-store':async({open,expect})=>{
 for(const v of[{'supgyeol-walk':'12345'},{'supgyeol-walk':'{"a":1}'},{'supgyeol-walk':'["없는곳",3]'},{'supgyeol-visit':'{}'},{'supgyeol-visit':'7'},{'supgyeol-visit':'{"d":1e300,"t":"13:00","a":1,"c":0,"won":9000,"name":"가","walk":[],"code":"S1"}'},{'supgyeol-visit':'{"d":1790000000000,"t":"13:00","name":5,"walk":"x"}'},{'supgyeol-water':'{"camellia":"x","magnolia":"x","monstera":{},"fern":"x","maple":"x"}'}]){
  const{page,errs}=await open('desktop'),tag=JSON.stringify(v).slice(0,70);await page.evaluate(v=>{localStorage.clear();for(const k in v)localStorage.setItem(k,v[k])},v);await page.reload();await page.waitForTimeout(500);
  const r=await page.evaluate(()=>({walk:document.querySelector('#walk').textContent,pins:document.querySelectorAll('.pin').length,days:document.querySelectorAll('#days input').length,mrow:document.querySelectorAll('.mrow button').length,tk:document.querySelector('#ticket').textContent,wet:document.querySelector('.wet').textContent}));
  expect(!errs.length&&r.walk&&r.pins===5&&r.days>27&&r.mrow===12&&r.tk===''&&!/NaN|undefined/.test(r.wet+r.walk),`${tag}: ${errs[0]||JSON.stringify(r)}`)}},
// 고른 식물이 화면 밖으로 잘리거나 글을 덮지 않는다
P79:async({open,expect})=>{
 for(const[w,h]of[[390,844],[320,640],[900,800]]){const m=w<861,{page}=await open(m?'mobile':'desktop',{viewport:{width:w,height:h}});
  for(let i=0;i<6;i++){await page.evaluate(i=>document.querySelectorAll('.pl')[i].click(),i);await page.waitForTimeout(1100);
   const r=await page.evaluate(i=>{const b=document.querySelectorAll('.pl')[i],q=[...b.querySelectorAll('svg path')].map(e=>e.getBoundingClientRect()),g=document.createRange();g.selectNodeContents(document.querySelector('#care'));const t=[...g.getClientRects()].filter(x=>x.width<600);return{n:b.textContent.trim(),l:Math.min(...q.map(x=>x.left)),r:Math.max(...q.map(x=>x.right)),h:Math.max(...q.map(x=>x.bottom))-Math.min(...q.map(x=>x.top)),over:q.filter(a=>t.some(c=>a.left<c.right&&c.left<a.right&&a.top<c.bottom&&c.top<a.bottom)).length}},i);
   if(m)expect(r.l>=0&&r.r<=w,`${w}px ${r.n} 잎이 화면 안: ${Math.round(r.l)}..${Math.round(r.r)}`);else if(i===1)expect(!r.over,`${w}px ${r.n} 잎이 글을 덮지 않음: ${r.over}개`);
   expect(r.h>(m?w*.55:300),`${w}px ${r.n} 그림이 너무 작지 않음: ${Math.round(r.h)}`)}
 }
 const{page}=await open('mobile');await page.clock.setFixedTime(new Date(2027,4,10,9));await page.reload();await page.waitForTimeout(600);
 const s=await page.evaluate(()=>{const q=[...document.querySelectorAll('#see path')].map(e=>e.getBoundingClientRect()),g=document.createRange();g.selectNodeContents(document.querySelector('#mnote'));return{k:document.querySelector('#see').dataset.k,l:Math.min(...q.map(x=>x.left)),r:Math.max(...q.map(x=>x.right)),t:Math.min(...[...g.getClientRects()].map(x=>x.left))}});
 expect(s.k==='fern'&&s.l>=0&&s.r<=s.t,'5월 예약의 관중 그림도 화면 안이고 글을 덮지 않음: '+JSON.stringify(s))},
// 모바일에서 핀을 누르면 그 자리에서 구역 사진과 넣기 버튼이 보이고, 바로 이을 수 있다
P80:async({open,expect})=>{
 for(const[w,h]of[[390,844],[320,640]]){const{page}=await open('mobile',{viewport:{width:w,height:h}});await page.evaluate(()=>document.querySelector('.plan').scrollIntoView({block:'start',behavior:'instant'}));await page.waitForTimeout(400);
  const see=()=>page.evaluate(()=>{const I=s=>{const r=document.querySelector(s).getBoundingClientRect();return r.width>40&&r.top>=0&&r.bottom<=innerHeight+1},p=document.querySelector('.pin[aria-pressed=true]').getBoundingClientRect(),e=document.elementFromPoint(p.x+p.width/2,p.y+p.height/2);return{img:I('#zimg'),name:I('#ztext h3'),add:I('#zadd'),pin:!!e?.closest('.pin[aria-pressed=true]'),h3:document.querySelector('#ztext h3').textContent}});
  for(const n of['꽃나무 길','양치 골짜기','야자 홀','단풍 뜰','동백 방']){await page.locator('.pin',{hasText:n}).tap();await page.waitForTimeout(300);const r=await see();expect(r.h3===n&&r.img&&r.name&&r.add&&r.pin,`${w}px ${n}: 사진, 이름, 버튼, 핀이 한 화면: ${JSON.stringify(r)}`)}
  await page.locator('.pin',{hasText:'꽃나무 길'}).tap();const d0=await page.getAttribute('.route','d'),y0=await page.evaluate(()=>scrollY);await page.locator('#zadd').tap();await page.waitForTimeout(300);
  expect(await page.getAttribute('.route','d')!==d0&&(await text(page,'#zadd')).includes('빼기'),`${w}px 넣으면 지도의 길이 바뀜`);expect(Math.abs(await page.evaluate(()=>scrollY)-y0)<4,`${w}px 스크롤 없이 바로 누름`)}},
// 예약 옆 그림은 꽃까지 처음부터 같은 색이다
P81:async({open,expect})=>{
 for(const vp of['desktop','mobile']){const{page}=await open(vp);await page.clock.setFixedTime(new Date(2026,11,10,9));await page.reload();await page.waitForTimeout(600);
  const op=()=>page.evaluate(()=>{const S=document.querySelector('#see svg'),o=q=>[...S.querySelectorAll(q)].map(e=>{const c=getComputedStyle(e);return c.opacity*c.fillOpacity});return{on:S.classList.contains('on'),n:o('g .f').length,flower:Math.min(...o('g .f')),leaf:Math.min(...o(':scope>.f'))}});
  const a=await op();expect(!a.on&&a.n>50&&a.flower===1&&a.leaf===1,`${vp} 그려지기 전에도 꽃에 색이 있음: ${JSON.stringify(a)}`);
  await page.evaluate(()=>document.querySelector('#see').scrollIntoView({block:'center',behavior:'instant'}));let low=1,on=false;for(let i=0;i<20;i++){const b=await op();low=Math.min(low,b.flower);on||=b.on;await page.waitForTimeout(80)}
  expect(on&&low>.98,`${vp} 그려지는 동안에도 꽃 색이 빠지지 않음: ${low}`)}},
// 보고 있는 달과 예약되는 날짜가 늘 같다
'2R1':async({open,expect})=>{const{page}=await open('desktop'),st=()=>page.evaluate(()=>({m:document.querySelector('#mname').textContent.split(' ')[1],sum:document.querySelector('#sum').textContent,on:[...document.querySelectorAll('#days input:checked')].map(e=>e.value).join()}));
 const ok=s=>s.on!==''&&s.sum.startsWith(`${s.m} ${s.on}일`);await page.locator('#days label:has(input:enabled)').last().click();const a=await st();expect(ok(a),'처음 달: '+JSON.stringify(a));
 for(let i=0;i<2;i++){await page.click('#next');const s=await st();expect(ok(s)&&s.m!==a.m,'다음 달로 넘기면 그 달 날짜: '+JSON.stringify(s))}
 const b=await st();await page.fill('#name','윤서');await page.click('.go');expect((await text(page,'#ticket')).startsWith(`${b.m} ${b.on}일`)||(await text(page,'.tk strong')).startsWith(`${b.m} ${b.on}일`),'보던 달로 예약됨: '+await text(page,'#ticket'));
 while(await page.locator('#prev').isEnabled()){await page.click('#prev');const s=await st();expect(ok(s),'되돌아가도 맞음: '+JSON.stringify(s))}const c=await st();expect(c.sum.slice(0,8)===a.sum.slice(0,8),'처음 고른 날짜를 기억함: '+c.sum);
 await page.clock.setFixedTime(new Date(2027,0,31,9));await page.reload();await page.waitForTimeout(400);const s=await st();expect(ok(s)&&s.m==='2월'&&!await page.locator('#prev').isEnabled(),'남은 날이 없는 이번 달로는 돌아가지 않음: '+JSON.stringify(s))},
// 모바일에서도 주 메뉴로 옮겨 다닌다
'2R2':async({open,expect})=>{for(const w of[390,320]){const{page}=await open('mobile',{viewport:{width:w,height:w>350?844:640}});for(const[n,id]of[['식물 도감','plants'],['개화 달력','calendar'],['온실 지도','map'],['방문 예약','visit']]){
  await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));const a=page.locator('.top nav a',{hasText:n}),r=await a.isVisible()&&await a.boundingBox();expect(r&&r.height>=43&&r.x>=0&&r.x+r.width<=w,`${w}px ${n} 메뉴가 보이고 누를 만함: ${JSON.stringify(r)}`);if(!r)continue;await a.tap();await page.waitForTimeout(1500);const y=await page.evaluate(id=>document.getElementById(id).getBoundingClientRect().top,id);expect(Math.abs(y)<120,`${w}px ${n}으로 감: ${Math.round(y)}`)}}},
// 예약으로 나올 수 없는 값은 입장권으로 그리지 않는다
'2R3':async({open,expect})=>{const g={d:+new Date(2027,0,5),t:'13:00',a:2,c:1,won:23000,name:'윤서',walk:['야자 홀'],code:'S15-1234'},X='<img src=x onerror=1>';
 for(const[v,see]of[[{},true],[{name:'<b>가</b>'},true],[{a:-5,won:-55000}],[{a:0,c:2,won:10000}],[{a:1.5}],[{won:1}],[{t:'<b>13:00</b>'}],[{t:'12:34'}],[{walk:[X]}],[{walk:[3]}],[{code:X}],[{name:'  '}],[{name:'가'.repeat(500)}]]){const{page,errs}=await open('desktop');await page.evaluate(o=>localStorage.setItem('supgyeol-visit',JSON.stringify(o)),{...g,...v});await page.reload();await page.waitForTimeout(300);
  const r=await page.evaluate(()=>({t:document.querySelector('#ticket').textContent,h:document.querySelectorAll('#ticket img,#ticket b').length,days:document.querySelectorAll('#days input').length}));expect(!errs.length&&!r.h&&r.days>27&&(see?r.t.includes('23,000원'):r.t===''),`${JSON.stringify(v).slice(0,60)}: ${errs[0]||r.t.slice(0,60)}`)}},
// 어느 달이든 다이얼 글자가 큰 제목에 닿지 않고, 맞춰 둔 두 구도는 그대로다
'2R4':async({open,expect})=>{for(const[w,h,keep]of[[320,640],[360,640],[390,844,557],[768,1024],[861,800],[1024,768],[1280,720],[1366,768],[1440,900,589]]){const{page}=await open(w<861?'mobile':'desktop',{viewport:{width:w,height:h},reducedMotion:'reduce'});await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(300);
 const r=await page.evaluate(async()=>{const out=[],M=document.querySelector('#month'),h1=document.querySelector('h1'),fs=parseFloat(getComputedStyle(h1).fontSize);let low=0;for(let i=0;i<12;i++){M.value=i;M.dispatchEvent(new Event('input'));await new Promise(r=>requestAnimationFrame(r));const g=document.createRange();g.selectNodeContents(h1);const x=g.getBoundingClientRect(),top=h1.getBoundingClientRect().top+fs*.06;for(const t of document.querySelectorAll('#hill text')){const b=t.getBoundingClientRect();if(b.left<x.right&&b.right>x.left&&b.bottom>top)out.push(`${i+1}번째 달 ${t.textContent} ${Math.round(b.bottom-top)}px`)}low=Math.max(low,document.querySelector('.act').getBoundingClientRect().bottom)}M.value=0;M.dispatchEvent(new Event('input'));return{out,low,top:Math.round([...document.querySelectorAll('#hill text')].find(t=>+t.dataset.i===(innerWidth<861?4:5)).getBoundingClientRect().bottom),nav:document.querySelector('.top').getBoundingClientRect().bottom,rail:document.querySelector('.rail').getBoundingClientRect().top}});
 expect(!r.out.length,`${w}x${h} 겹침 ${r.out.length}곳: ${r.out.slice(0,3).join(', ')}`);expect(r.low<=h&&r.rail>r.nav+80,`${w}x${h} 버튼과 언덕이 화면 안: ${JSON.stringify([r.low,r.nav,r.rail])}`);if(keep)expect(Math.abs(r.top-keep)<=2,`${w}x${h} 구도 유지: ${r.top}`)}},
// 어떤 식물을 골라도 이름끼리 겹치지 않고, 고른 그림이 잘리거나 어느 그림도 글을 덮지 않는다
'2R5':async({open,expect})=>{for(const[w,h]of[[320,640],[360,640],[768,1024],[861,800],[900,800],[1024,768],[1101,800],[1279,800],[1280,720],[1280,1024],[1440,900]]){const{page}=await open(w<861?'mobile':'desktop',{viewport:{width:w,height:h},reducedMotion:'reduce'});await page.evaluate(()=>document.fonts.ready);
 for(let i=0;i<6;i++){const r=await page.evaluate(async i=>{const P=[...document.querySelectorAll('.pl')];P[i].click();await new Promise(r=>requestAnimationFrame(r));const box=n=>{const g=document.createRange();g.selectNodeContents(n);return g.getBoundingClientRect()},N=P.map(p=>box(p.querySelector('span'))),hit=[];N.forEach((a,j)=>N.slice(j+1).forEach((b,k)=>{if(a.left<b.right+3&&b.left<a.right+3&&a.top<b.bottom&&b.top<a.bottom)hit.push(P[j].textContent.trim()+'/'+P[j+k+1].textContent.trim())}));
   const q=[...P[i].querySelectorAll('svg path')].map(e=>e.getBoundingClientRect()),T=[],W=document.createTreeWalker(document.querySelector('#care'),NodeFilter.SHOW_TEXT);while(W.nextNode())if(W.currentNode.data.trim())T.push(box(W.currentNode));const all=[...document.querySelectorAll('.pl svg path')].map(e=>e.getBoundingClientRect());
   return{n:P[i].textContent.trim(),hit,l:Math.min(...N.map(x=>x.left)),r:Math.max(...N.map(x=>x.right)),pl:Math.round(Math.min(...q.map(x=>x.left))),pr:Math.round(Math.max(...q.map(x=>x.right))),over:T.filter(t=>all.some(a=>a.left<t.right&&t.left<a.right&&a.top<t.bottom&&t.top<a.bottom)).length}},i);
  expect(!r.hit.length&&r.l>=0&&r.r<=w,`${w}px ${r.n}: 이름 겹침 ${r.hit.join(', ')}`);expect(r.pl>=0&&r.pr<=w,`${w}px ${r.n} 그림이 화면 안: ${r.pl}..${r.pr}`);expect(!r.over,`${w}px ${r.n}: 그림이 덮은 글 ${r.over}곳`)}}},
// 띄어쓰기 없는 가장 긴 이름도 입장권 안에 다 들어온다
'3R1':async({open,expect})=>{for(const[w,h]of[[320,640],[390,844],[900,800],[1440,900]])for(const n of['가나다라마바사아자차카타파하가나다라마바','W'.repeat(20)]){const{page}=await open(w<861?'mobile':'desktop',{viewport:{width:w,height:h},reducedMotion:'reduce'});await page.fill('#name',n);await page.click('.go');await page.waitForSelector('.tk');
 const r=await page.evaluate(()=>{const k=document.querySelector('.tk').getBoundingClientRect(),d=document.querySelector('.tk>div'),pad=parseFloat(getComputedStyle(d).paddingRight),c=document.querySelector('.tk .code').getBoundingClientRect(),g=document.createRange();g.selectNodeContents(d.querySelector('p'));const q=[...g.getClientRects()],side=c.top<d.getBoundingClientRect().bottom-2;return{r:Math.round(Math.max(...q.map(x=>x.right))),lim:Math.round(Math.min(k.right,d.getBoundingClientRect().right,side?c.left:1e9)-pad),code:c.right<=k.right+1&&c.bottom<=k.bottom+1,t:d.textContent}});
 expect(r.r<=r.lim+1&&r.code&&r.t.includes(n+'님,'),`${w}px ${n.slice(0,3)} 이름이 입장권 안: ${r.r} / ${r.lim}`)}},
// 오류 안내는 원인이 풀리면 바로 사라지고, 안 풀렸으면 지금 값에 맞게 남는다
'3R2':async({open,expect})=>{for(const vp of['desktop','mobile']){const{page}=await open(vp);await page.clock.setFixedTime(new Date(2026,11,22,9));await page.reload();await page.waitForTimeout(500);
 const st=()=>page.evaluate(()=>({e:document.querySelector('#err').textContent,a:document.querySelector('#name').getAttribute('aria-invalid')==='true'})),go=()=>page.click('.go'),ad=(k,d,n)=>page.evaluate(([k,d,n])=>{for(let i=0;i<n;i++)document.querySelector(`.step button[data-k="${k}"][data-d="${d}"]`).click()},[k,d,n]),is=async(ok,m)=>{const s=await st();expect(ok(s),`${vp} ${m}: ${JSON.stringify(s)}`)};
 const none=s=>s.e===''&&!s.a,noName=s=>s.e.includes('이름')&&s.a;
 await go();await is(noName,'이름 없이 누르면 안내');await page.fill('#name',' ');await is(noName,'빈칸만으로는 안 풀림');await page.locator('#days label:has(input:enabled)').nth(1).click();await is(noName,'날짜를 바꿔도 이름 안내는 남음');await page.locator('#name').pressSequentially('홍');await is(none,'이름을 적으면 사라짐');
 await page.fill('#name','');await is(none,'누르기 전에는 새 오류를 띄우지 않음');await page.fill('#name','홍길동');
 await ad('a',-1,2);await go();await is(s=>s.e.includes('한 명 이상')&&!s.a,'0명이면 안내');await ad('a',1,1);await is(none,'인원을 넣으면 사라짐');
 await ad('a',-1,1);await ad('c',1,1);await go();await is(s=>s.e.includes('어른과'),'어린이만이면 안내');await ad('a',1,1);await is(none,'어른을 넣으면 사라짐');
 // 자리가 18명보다 적은 시각과 더 적은 시각을 찾는다
 await ad('a',1,9);await ad('c',1,9);const pick=await page.evaluate(()=>{for(const d of[...document.querySelectorAll('#days input:enabled')].map(e=>e.value)){document.querySelector(`#days input[value="${d}"]`).click();const L=[...document.querySelectorAll('#slots label')].map(l=>({t:l.querySelector('input').value,n:parseInt(l.querySelector('small').textContent)||0})).filter(x=>x.n>0),lo=L.filter(x=>x.n<18&&x.n>2),hi=L.find(x=>x.n>=18);if(lo.length>1&&hi)return{a:lo[0],b:lo[1],hi}}});
 const T=t=>page.evaluate(t=>document.querySelector(`#slots input[value="${t}"]`).click(),t);await T(pick.a.t);await go();await is(s=>s.e.includes(`${pick.a.n}자리`),'자리보다 많으면 안내');
 await T(pick.b.t);await is(s=>s.e.includes(pick.b.t)&&s.e.includes(`${pick.b.n}자리`),'여전히 많으면 새 시각의 자리로 바뀜');await T(pick.hi.t);await is(none,'자리가 넉넉한 시각으로 바꾸면 사라짐');
 await T(pick.a.t);await go();await ad('c',-1,9);await ad('a',-1,8);await is(none,'인원을 줄이면 사라짐');
 await page.fill('#name','');await go();await page.click('#next');await is(noName,'달을 넘겨도 이름 안내와 표시가 함께 남음');await page.fill('#name','홍길동');await go();expect((await text(page,'#ticket')).includes('홍길동님'),`${vp} 고친 뒤 예약됨`);await is(none,'예약 뒤 안내 없음')}}
};
