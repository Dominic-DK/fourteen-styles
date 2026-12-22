import fs from 'node:fs';
const seed=async(page,o)=>{await page.evaluate(o=>{localStorage.clear();for(const k in o)localStorage.setItem('wakja-'+k,JSON.stringify(o[k]))},o);await page.reload();await page.waitForTimeout(400)};
const fly=(page,t)=>page.locator('.fly',{hasText:t}).click();
const dock=page=>page.locator('#dock').evaluate(d=>d.hidden?'':d.textContent);

export default {
/* 금액이 표 오른쪽 조각 안에 온전히 들어간다: 표 세 종류 × 1-8명 × 화면 폭 */
P56:async({open,expect})=>{for(const [vp,w,h] of [['desktop',1440,900],['desktop',1024,768],['desktop',820,900],['mobile',390,844],['mobile',360,740]]){
 const {page}=await open(vp,{viewport:{width:w,height:h}});await page.evaluate(()=>document.fonts.ready);
 for(const k of [0,1,2]){await page.locator('.kind label').nth(k).click();while(await page.textContent('#n')!=='1')await page.click('.step [data-d="-1"]');
  for(let n=1;n<=8;n++){if(n>1)await page.click('.step [data-d="1"]');
   const m=await page.evaluate(()=>{const q=document.querySelector('.stubR'),f=document.querySelector('#form'),s=getComputedStyle(q),r=document.createRange();const rot=getComputedStyle(f).rotate;f.style.rotate='none';r.selectNodeContents(document.querySelector('#won'));const a=r.getBoundingClientRect(),b=q.getBoundingClientRect();f.style.rotate='';return{t:r.toString(),over:Math.round(a.right-(b.right-parseFloat(s.paddingRight))),left:Math.round(a.left-b.left),fs:parseFloat(getComputedStyle(document.querySelector('#won')).fontSize)}});
   const won=((k===2?32000:20000)*n).toLocaleString('ko-KR')+'원';
   expect(m.t===won&&m.over<=0&&m.left>=0,`${w}px ${m.t} 이 표 여백을 ${m.over}px 넘음`);expect(m.fs>=40,`${w}px 금액 글자가 ${m.fs}px 로 작음`)}}}},

/* 저장한 PNG 에서 시각, 제목, 무대 글자가 겹침 표시에 가리지 않는다.
   글자를 그리기 직전과 직후의 픽셀로 글자 자리를 알아내고, 저장된 파일의 같은 자리와 견준다. 종이 질감 두 장만 막아 색이 그대로 남게 한다. */
P57:async({open,expect})=>{const {page,ctx}=await open('desktop',{acceptDownloads:true});
 await ctx.route(/(grain|crumple)\.webp/,r=>r.abort());
 await ctx.addInitScript(()=>{const P=CanvasRenderingContext2D.prototype,T=P.fillText,F=P.fillRect;let rec=[];window.__rec=()=>rec;
  P.fillRect=function(x,y,w,h){if(this.canvas.id==='poster'&&w===1200&&h===1680)rec=[];return F.apply(this,arguments)};
  P.fillText=function(t,x,y){if(this.canvas.id!=='poster')return T.apply(this,arguments);const g=()=>this.getImageData(0,0,1200,1680).data,a=g();T.apply(this,arguments);const b=g(),px=[];for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>150)px.push(i,b[i],b[i+1],b[i+2]);rec.push([t,px])}});
 const look=async(name,n)=>{await page.waitForFunction(n=>document.querySelector('#poster').dataset.n===String(n),n);await page.waitForTimeout(1200);
  const [dl]=await Promise.all([page.waitForEvent('download'),page.click('#png')]);const b64=fs.readFileSync(await dl.path()).toString('base64');
  const r=await page.evaluate(async b64=>{const im=new Image();im.src='data:image/png;base64,'+b64;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d');g.drawImage(im,0,0);const d=g.getImageData(0,0,c.width,c.height).data;
   return window.__rec().map(([t,p])=>{let bad=0;for(let i=0;i<p.length;i+=4)if(Math.abs(d[p[i]]-p[i+1])+Math.abs(d[p[i]+1]-p[i+2])+Math.abs(d[p[i]+2]-p[i+3])>90)bad++;return[t,p.length/4,bad]})},b64);
  const times=r.filter(x=>/^\d\d:\d\d$/.test(x[0])),marks=r.filter(x=>x[0]==='겹침');
  expect(times.length===n,`${name}: 시각 ${times.length}개`);expect(marks.length>0,`${name}: 겹침 표시가 없음`);
  const hid=r.filter(x=>x[1]<20||x[2]/x[1]>.02);expect(!hid.length,`${name}: 가려진 글자 ${hid.length}개 ${hid.slice(0,6).map(x=>`${x[0]} ${Math.round(x[2]/x[1]*100)}%`).join(', ')}`)};
 await seed(page,{});for(const b of await page.locator('.fly').all()){await b.click();if(await page.locator('[data-do=both]').count())await page.click('[data-do=both]')}
 await look('토요일 12개',12);
 const all=Array.from({length:24},(_,i)=>i);
 for(const [nm,ids] of [['일요일 12개',all.slice(12)],['이틀 24개',all],['토요일 8개',[0,3,4,6,7,9,10,1]],['토요일 6개',[0,3,6,7,9,10]],['토요일 5개',[0,3,6,7,9]],['토요일 3개',[0,6,9]],['토요일 4개, 일요일 7개',[0,3,6,9,12,13,15,16,18,19,21]]]){await seed(page,{picks:ids});await look(nm,ids.length)}},

/* 겹침 경고는 일정표에서 뗀 공연을 더는 말하지 않는다 */
P58:async({open,expect})=>{for(const vp of ['desktop','mobile']){const {page,errs}=await open(vp);const rm=t=>page.locator(`[data-rm][aria-label="${t} 떼기"]`).click();
 const start=async(more)=>{await seed(page,{});if(more)await fly(page,more);await fly(page,'셔터 열두 장에 그리기');await fly(page,'수박 빨리 먹기 예선');await fly(page,'납활자로 이름 찍기');const t=await dock(page);expect(t.includes('2개와 겹')&&t.includes('셔터 열두')&&t.includes('수박'),`${vp}: 처음 경고 "${t}"`)};
 await start();await rm('셔터 열두 장에 그리기');let t=await dock(page);expect(!t.includes('셔터 열두')&&t.includes('수박')&&t.includes('50분 겹'),`${vp}: 하나 떼면 남은 것만 "${t}"`);
 await rm('수박 빨리 먹기 예선');t=await dock(page);expect(!/겹|셔터 열두|수박/.test(t)&&!await page.locator('#dock.warn:visible').count(),`${vp}: 둘 다 떼면 경고가 닫힘 "${t}"`);
 await fly(page,'납활자로 이름 찍기');t=await dock(page);expect(t.includes('1개 붙였')&&(await page.textContent('#picks')).includes('납활자'),`${vp}: 다시 누르면 바로 붙음 "${t}"`);
 await start('셔터 디스코');await rm('셔터 열두 장에 그리기');await rm('수박 빨리 먹기 예선');t=await dock(page);expect(t.includes('1개 붙였')&&t.includes('셔터 디스코'),`${vp}: 겹치지 않는 공연이 남으면 보통 안내 "${t}"`);
 await start();await rm('셔터 열두 장에 그리기');await page.click('[data-do=swap]');t=await page.textContent('#picks');expect(t.includes('납활자')&&!t.includes('수박')&&!t.includes('셔터 열두'),`${vp}: 갱신된 경고에서 바꾸기 "${t}"`);
 await start('셔터 디스코');await rm('셔터 디스코');t=await dock(page);expect(t.includes('2개와 겹'),`${vp}: 상관없는 공연을 떼면 경고 유지 "${t}"`);
 expect(!errs.length,errs.join(' | '))}},

/* 고른 하루표와 일정표 요일이 어긋날 때 */
N1:async({open,expect})=>{const {page}=await open();const free=()=>page.locator('.free').innerText(),kind=i=>page.locator('.kind label').nth(i).click();
 for(const [id,me,other] of [[0,0,1],[12,1,0]]){await seed(page,{picks:[id]});const D=['토요일','일요일'];
  let t=await free();expect(t.includes('하루표로도')&&t.includes('초등학생'),`이틀표: "${t}"`);
  await kind(other);t=await free();expect(!t.includes('하루표로도')&&t.includes(D[me])&&t.includes(D[other])&&t.includes('초등학생'),`다른 요일 하루표: "${t}"`);
  await kind(me);t=await free();expect(!t.includes('일정표')&&t.includes('초등학생'),`맞는 하루표: "${t}"`)}
 await seed(page,{picks:[0,12]});let t=await free();expect(!t.includes('일정표')&&t.includes('초등학생'),`이틀 일정: "${t}"`)},

/* 붙임 도장이 자기 전단과 이웃 전단의 글자를 가리지 않는다: 공연 24개 전부 */
N2:async({open,expect})=>{for(const [vp,w] of [['desktop',1440],['desktop',1280],['desktop',1024],['mobile',390]]){const {page}=await open(vp,{viewport:{width:w,height:900}});await seed(page,{picks:Array.from({length:24},(_,i)=>i)});await page.evaluate(()=>document.fonts.ready);
 for(const d of [0,1]){await page.locator('.days label').nth(d).click();await page.waitForTimeout(400);
  const bad=await page.evaluate(()=>[...document.querySelectorAll('.fly')].flatMap(f=>{const s=f.querySelector('.stamp').getBoundingClientRect(),cx=s.x+s.width/2,cy=s.y+s.height/2,R=35;return[...document.querySelectorAll('.fly :is(.tm,strong,.by)')].flatMap(e=>{const r=document.createRange();r.selectNodeContents(e);return[...r.getClientRects()].map(q=>{const h=q.height*.12,x=Math.max(q.left,Math.min(cx,q.right)),y=Math.max(q.top+h,Math.min(cy,q.bottom-h));return R-Math.hypot(x-cx,y-cy)}).filter(o=>o>1).map(o=>`${e.textContent} ${Math.round(o)}px`)})}));
  expect(!bad.length,`${w}px ${d?'일':'토'}: 도장이 글자를 가림 ${bad.join(', ')}`)}}},

/* 저장값이 깨져 있어도 화면 전체가 움직인다 */
N3:async({open,expect})=>{for(const vp of ['desktop','mobile']){const {page,errs}=await open(vp);const b=vp==='desktop'?'board-d':'board-m',good=[1,2,3,4,5,6];
 for(const [nm,o] of [['null 조각',{[b]:Array(12).fill(null)}],['짧은 배열',{[b]:Array(12).fill([1])}],['글자 좌표',{[b]:[...Array(11).fill(good),['a',1,1,1,1,1]]}],['일정이 객체',{picks:{a:1}}],['일정에 없는 번호',{picks:[99,null,'x',1]}],['없는 종이',{opt:{ink:9,who:5}}],['깨진 표',{ticket:{name:3,k:7}}]]){
  errs.length=0;await seed(page,o);const r=await page.evaluate(()=>({f:document.querySelectorAll('.fly').length,s:document.querySelector('#stage').textContent.length,w:document.querySelector('#won').textContent,v:document.querySelector('#poster').dataset.v,x:document.querySelector('.pc').style.getPropertyValue('--x')}));
  expect(!errs.length&&r.f===12&&r.s>50&&r.w==='32,000원'&&r.v&&isFinite(parseFloat(r.x)),`${vp} ${nm}: ${errs.join(' | ')} ${JSON.stringify(r)}`)}}},

/* 포스터에 그려진 종이, 글자, 겹침 표시의 실제 자리(회전 포함)를 모아 서로 닿는지 잰다 */
P76:async({open,expect})=>{const {page,ctx}=await open();
 await ctx.addInitScript(()=>{const N=Path2D,P=CanvasRenderingContext2D.prototype,on=c=>c.canvas.id==='poster';let rec=[],sh=null;window.__rec=()=>rec;
  window.Path2D=class extends N{constructor(d){super(d);this.d=d}};
  const at=(c,p)=>{const m=c.getTransform();return p.map(([x,y])=>[m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f])},F=P.fill,T=P.fillText,R=P.fillRect,A=P.arc,B=P.rect;
  P.fillRect=function(x,y,w,h){if(on(this)&&w===1200&&h===1680&&this.globalAlpha===1)rec=[];return R.apply(this,arguments)};
  P.arc=function(x,y,r){sh=at(this,Array.from({length:16},(_,i)=>[x+r*Math.cos(i*Math.PI/8),y+r*Math.sin(i*Math.PI/8)]));return A.apply(this,arguments)};
  P.rect=function(x,y,w,h){sh=at(this,[[x,y],[x+w,y],[x+w,y+h],[x,y+h]]);return B.apply(this,arguments)};
  P.fill=function(p){if(on(this)&&p?.d&&!p.d.includes('ZM')&&p.d.includes('L')&&p.d.length>300){const n=p.d.match(/-?[\d.]+/g).map(Number),q=[];for(let i=0;i<n.length;i+=2)q.push([n[i],n[i+1]]);rec.push({k:'paper',q:at(this,q)})}return F.apply(this,arguments)};
  P.fillText=function(t,x,y){if(on(this)){const m=this.measureText(t),l=m.actualBoundingBoxLeft,r=m.actualBoundingBoxRight,a=m.actualBoundingBoxAscent,d=m.actualBoundingBoxDescent;if(t==='겹침')rec.push({k:'mark',q:sh});rec.push({k:t==='겹침'?'marktext':'text',t,q:at(this,[[x-l,y-a],[x+r,y-a],[x+r,y+d],[x-l,y+d]])})}return T.apply(this,arguments)}});
 // 볼록한 두 도형 사이의 틈. 음수면 겹친 깊이
 const gap=(a,b)=>{let g=-1e9;for(const s of [a,b])s.forEach((p,i)=>{const q=s[(i+1)%s.length],L=Math.hypot(q[0]-p[0],q[1]-p[1]);if(L<1e-6)return;const n=[(q[1]-p[1])/L,(p[0]-q[0])/L],pr=z=>z.map(v=>v[0]*n[0]+v[1]*n[1]),A=pr(a),B=pr(b);g=Math.max(g,Math.min(...B)-Math.max(...A),Math.min(...A)-Math.max(...B))});return g};
 const X=q=>[Math.min(...q.map(p=>p[0])),Math.max(...q.map(p=>p[0]))],Y=q=>[Math.min(...q.map(p=>p[1])),Math.max(...q.map(p=>p[1]))];
 const all=Array.from({length:24},(_,i)=>i),sat=all.slice(0,12),sun=all.slice(12);
 const cases=[['WWWWWWWW',sat],['대한민국만세만세',sat],['WWWWWWWW',[0]],['대한민국만세만세',all],['뷁뷁뷁뷁뷁뷁뷁뷁',sun]];for(const n of [2,3,4,5,6,7,8,9,10,11])cases.push(['',[0,6,3,9,7,1,10,4,8,2,11].slice(0,n)],['민수',[...[0,6,3,9,7,1,10,4,8,2,11].slice(0,n),12]]);cases.push(['',[...sat.slice(0,9),...sun]]);
 for(const [who,picks] of cases)for(const seedN of picks.length>=12?[1,2,3]:[1]){await seed(page,{picks,opt:{ink:0,who:'',seed:seedN}});if(who)await page.fill('#who',who);const nm=who?`${who}의 일정표`:'내 일정표',tag=`"${who}" ${picks.length}개 ${seedN}`;
  await page.waitForFunction(nm=>window.__rec().some(r=>r.t===nm)&&window.__rec().some(r=>r.t?.startsWith('5.15')),nm);
  const r=await page.evaluate(()=>window.__rec()),i=r.findIndex(x=>x.t===nm),j=r.findIndex(x=>x.t?.startsWith('5.15')),pn=r.slice(0,i).filter(x=>x.k==='paper').at(-2),pd=r.slice(i,j).filter(x=>x.k==='paper')[0];
  const d=X(pd.q)[0]-X(pn.q)[1];expect(d>=4,`${tag}: 이름 종이와 장소 종이 틈 ${Math.round(d)}px`);
  expect(X(r[i].q)[0]>=X(pn.q)[0]&&X(r[i].q)[1]<=X(pn.q)[1],`${tag}: 이름이 종이 밖으로 나감`);
  const marks=r.filter(x=>x.k==='mark'),texts=r.filter(x=>x.k==='text');
  if(picks.length>=5)expect(marks.length>0,`${tag}: 겹침 표시 없음`);
  const bad=marks.flatMap(m=>texts.map(t=>[t.t,gap(m.q,t.q)]).filter(x=>x[1]<2));expect(!bad.length,`${tag}: 겹침 표시가 글자에 닿음 ${bad.slice(0,4).map(b=>`${b[0]} ${b[1].toFixed(1)}`).join(', ')}`);
  const under=r.flatMap((t,k)=>{if(t.k!=='text')return[];const [x0,x1]=X(t.q),[y0,y1]=Y(t.q);return r.slice(k+1).filter(p=>p.k==='paper'&&p.q.some(v=>v[0]>x0&&v[0]<x1&&v[1]>y0+1&&v[1]<y1-1)&&Y(p.q)[0]>y0-30).slice(0,1).map(()=>t.t)});expect(!under.length,`${tag}: 다음 종이에 덮인 글자 ${under.slice(0,4)}`);
  // 납작한 표시는 자기 줄 안에만 있다
  const out=r.flatMap((m,k)=>{if(m.k!=='mark'||m.q.length!==4)return[];const p=r.slice(0,k).filter(x=>x.k==='paper').at(-2),cx=(m.q[0][0]+m.q[2][0])/2,near=p.q.filter(v=>Math.abs(v[0]-cx)<30),my=(Y(near)[0]+Y(near)[1])/2,t=Math.max(...near.filter(v=>v[1]<my).map(v=>v[1])),b=Math.min(...near.filter(v=>v[1]>my).map(v=>v[1]));return Y(m.q)[0]<t-1||Y(m.q)[1]>b+1?[`${Math.round(t-Y(m.q)[0])}/${Math.round(Y(m.q)[1]-b)}`]:[]});expect(!out.length,`${tag}: 겹침 표시가 자기 줄 밖으로 나감 ${out.slice(0,3)}`)}
 // 같은 원인: 표에 적는 이름도 가장 긴 값에서 넘치지 않는다
 for(const [vp,w] of [['desktop',1440],['mobile',390],['mobile',360]]){const {page}=await open(vp,{viewport:{width:w,height:844}});await page.fill('#name','WWWWWWWWWWWW');await page.click('#form [type=submit]');await page.waitForTimeout(600);const o=await page.evaluate(()=>{const r=document.createRange();r.selectNodeContents(document.querySelector('.tk strong'));return r.getBoundingClientRect().right-document.querySelector('.tk').getBoundingClientRect().right});expect(o<=0,`${w}px 표 이름이 ${Math.round(o)}px 넘침`)}},

/* 전단 24개 × 네 폭: 글자와 그림이 닿지 않고, 글자가 전단 안에 다 들어간다 */
P77:async({open,expect})=>{for(const [vp,w] of [['desktop',1440],['desktop',1024],['mobile',390],['mobile',360]]){const {page}=await open(vp,{viewport:{width:w,height:vp==='mobile'?844:900}});await page.evaluate(()=>document.fonts.ready);let seen=0;
 for(const d of [0,1]){await page.locator('.days label').nth(d).click();await page.evaluate(()=>Promise.all([...document.querySelectorAll('.pap img')].map(i=>{i.loading='eager';return i.decode().catch(()=>{})})));
  const r=await page.evaluate(()=>[...document.querySelectorAll('.fly')].map(f=>{f.style.rotate='0deg';f.style.transition='none';const p=f.querySelector('.pap'),im=p.querySelector('img'),P=p.getBoundingClientRect(),bad=[];let q=null;
   if(im&&getComputedStyle(im).display!=='none'){const W=im.offsetWidth,H=im.offsetHeight,k=Math.min(W/im.naturalWidth,H/im.naturalHeight),w=im.naturalWidth*k/2,h=im.naturalHeight*k/2,b=im.getBoundingClientRect(),cx=b.x+b.width/2,cy=b.y+b.height/2,a=parseFloat(getComputedStyle(im).rotate)*Math.PI/180||0;q={w,h,cx,cy,a}}
   for(const e of p.querySelectorAll('.tm,strong,.by')){const g=document.createRange();g.selectNodeContents(e);for(const c of g.getClientRects()){const m=c.height*.12;if(c.top+m<P.top||c.bottom-m>P.bottom||c.right>P.right)bad.push(`${e.textContent} 잘림`);
    if(q){let deep=0;for(let x=c.left;x<=c.right;x+=1)for(let y=c.top+m;y<=c.bottom-m;y+=3){const dx=x-q.cx,dy=y-q.cy,u=dx*Math.cos(q.a)+dy*Math.sin(q.a),v=-dx*Math.sin(q.a)+dy*Math.cos(q.a);if(Math.abs(u)<q.w&&Math.abs(v)<q.h)deep=Math.max(deep,c.right-x)}if(deep>0)bad.push(`${e.textContent} 그림과 ${Math.round(deep)}px`)}}}
   return{bad,img:q?Math.round(q.w*2):null}}));
  seen+=r.length;const bad=r.flatMap(x=>x.bad);expect(!bad.length,`${w}px ${d?'일':'토'}: ${bad.join(', ')}`);const tiny=r.filter(x=>x.img!==null&&x.img<44);expect(!tiny.length,`${w}px: 그림이 너무 작아짐 ${tiny.map(x=>x.img)}`)}
 expect(seen===24,`${w}px: 전단 ${seen}개`)}},

/* 어디에 놓인 조각이든 고르면 회전 손잡이 전체가 포스터 안에 보이고 실제로 돌아간다 */
P78:async({open,expect})=>{for(const [vp,w,h] of [['mobile',390,844],['mobile',360,740],['desktop',1440,900],['desktop',1024,768]]){const {page,errs}=await open(vp,{viewport:{width:w,height:h}});const m=vp==='mobile',W=m?390:1440,H=m?792:848;
 const state=k=>page.evaluate(k=>{const e=document.querySelector(`.pc[data-k="${k}"]`),n=e.querySelector('.knob'),b=n.getBoundingClientRect(),B=document.querySelector('#board').getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2;return{on:e.classList.contains('on')&&b.width>0,x,y,out:Math.round(Math.max(B.left+22-x,x+22-B.right,B.top+22-y,y+22-B.bottom)),hit:document.elementFromPoint(x,y)===n,by:(q=>q&&(q.id||q.className||q.tagName)+' '+(q.closest('.pc')?.dataset.k||'')+` ${Math.round(x)},${Math.round(y)} 스크롤 ${Math.round(scrollY)}`)(document.elementFromPoint(x,y)),r:parseFloat(e.style.getPropertyValue('--r')),cx:B.x+e.style.getPropertyValue('--x')*B.width,cy:B.y+e.style.getPropertyValue('--y')*B.height}},k);
 const check=async(k,tag,turn)=>{/* 조각이 붙는 등장 움직임과 부드러운 스크롤이 멎은 뒤에 잰다 */await page.waitForFunction(()=>!document.querySelector('#board').getAnimations({subtree:true}).some(a=>a.animationName==='slap'));await page.waitForFunction(()=>new Promise(r=>{const y=scrollY;setTimeout(()=>r(scrollY===y),120)}));const s=await state(k);expect(s.on&&s.out<=0&&s.hit,`${w}px ${tag} ${k}: 손잡이가 ${s.out}px 밖, 눌림 ${s.hit} (${s.by})`);if(turn&&s.out<=0){await page.mouse.move(s.x,s.y);await page.mouse.down();/* 조각 가운데를 축으로 20도 돌린다 */const c=Math.cos(.35),n=Math.sin(.35),dx=s.x-s.cx,dy=s.y-s.cy;await page.mouse.move(s.cx+dx*c-dy*n,s.cy+dx*n+dy*c,{steps:4});await page.mouse.up();const t=await state(k);expect(Math.abs(t.r-s.r)>3,`${w}px ${tag} ${k}: 손잡이로 돌지 않음`);expect(t.out<=0&&t.hit,`${w}px ${tag} ${k}: 돌린 뒤 손잡이 ${t.out}px 밖`)}};
 const keys=await page.locator('.pc').evaluateAll(a=>a.map(e=>e.dataset.k));
 const choose=async k=>{await page.locator(`.pc[data-k="${k}"]`).focus();await page.keyboard.press('ArrowLeft');await page.keyboard.press('ArrowRight')};
 if(m){const b=await page.locator('.pc[data-k=trumpet]').boundingBox();await page.touchscreen.tap(b.x+b.width*.55,b.y+b.height*.45);await check('trumpet','눌러 고른',true)}
 for(const k of keys){await seed(page,{});await choose(k);await check(k,'제자리',true)}
 const base=await page.evaluate(()=>[...document.querySelectorAll('.pc')].map(e=>['--x','--y','--w','--h','--r'].map(v=>parseFloat(e.style.getPropertyValue(v)))));
 for(const [n,x,y] of [['왼쪽 위',0,0],['오른쪽 위',W,0],['왼쪽 아래',0,H],['오른쪽 아래',W,H]]){await seed(page,{[m?'board-m':'board-d']:base.map((b,i)=>[x,y,b[2]*W,b[3]*H,b[4],i+2])});for(const k of keys){await choose(k);await check(k,n)}}expect(!errs.length,`${w}px ${errs.slice(0,3).join(' | ')}`)}},

/* 이틀 공연을 붙이고 하루표를 고르면 빠지는 날을 알려 준다 */
'2R1':async({open,expect})=>{const {page}=await open();const tip=()=>page.locator('#tip').innerText(),kind=i=>page.locator('.kind label').nth(i).click();await seed(page,{picks:[0,12]});
 for(const [i,miss] of [[0,'일요일'],[1,'토요일']]){await kind(i);const t=await tip();expect(t.includes(miss)&&t.includes('이틀'),`하루표 ${i}: "${t}"`)}await kind(2);expect(await tip()==='',`이틀표: "${await tip()}"`);
 await kind(0);await page.locator('[data-rm="12"]').click();expect(await tip()==='','일요일 공연을 떼면 안내가 사라짐')},

/* 모바일 머리줄에서 다섯 구역으로 바로 간다 */
'2R2':async({open,expect})=>{for(const w of [390,360]){const {page}=await open('mobile',{viewport:{width:w,height:844}});await seed(page,{picks:Array.from({length:24},(_,i)=>i)});
 for(const id of ['lineup','mine','map','ticket','paper']){const a=page.locator(`.top nav a[href="#${id}"]`),b=await a.isVisible()?await a.boundingBox():null;expect(b&&b.height>=44&&b.x>=0&&b.x+b.width<=w,`${w}px ${id} 링크가 안 보임 ${JSON.stringify(b)}`);if(!b)continue;await a.click();await page.waitForTimeout(1300);const y=await page.locator(`#${id} h2`).first().evaluate(e=>[e.getBoundingClientRect().top,document.querySelector('.top').getBoundingClientRect().bottom]);expect(y[0]>=y[1]-2&&y[0]<700,`${w}px ${id} 로 이동 ${y}`)}}},

/* 여러 공연과 겹칠 때 단추 말이 수와 맞는다 */
'2R3':async({open,expect})=>{const {page}=await open();const btn=()=>page.locator('[data-do=both]').innerText();await fly(page,'북부터 깨우기');await fly(page,'빨랫줄 인형극');expect((await btn())==='둘 다 붙이기',await btn());await page.click('[data-do=no]');await fly(page,'셔터 열두 장에 그리기');await fly(page,'빨랫줄 인형극');const t=await btn();expect((await dock(page)).includes('2개와')&&!t.includes('둘'),`2개와 겹칠 때 "${t}"`);await page.click('[data-do=both]');expect(await page.locator('#picks li').count()===3,'셋 모두 붙음');
 const li=await page.locator('#picks li',{hasText:'인쇄소 옥상'}).innerText();expect(li.includes('외 1개'),`목록도 겹치는 수를 말함 "${li}"`)},

/* 손으로 바꾼 저장값: 화면에서 만들 수 없는 값은 되살리지 않고, 만들 수 있는 값은 그대로 되살린다 */
'3R1':async({open,expect})=>{for(const vp of ['desktop','mobile']){const {page,errs}=await open(vp),b=vp==='desktop'?'board-d':'board-m';
 await seed(page,{picks:[0,0,12,0]});expect(await page.locator('#picks li').count()===2&&await page.textContent('#cnt')==='2'&&!(await page.textContent('#picks')).includes('겹침'),`${vp} 중복 일정: ${await page.locator('#picks').innerText()}`);
 await page.locator('[data-rm="0"]').click();expect(await page.locator('#picks li').count()===1,`${vp}: 떼면 하나만 남음`);
 const ok={name:'박하늘',k:0,n:3};for(const o of [{name:'조작티켓',k:'0',n:999},{...ok,n:999},{...ok,n:9},{...ok,n:0},{...ok,n:1.5},{...ok,n:'3'},{...ok,k:'0'},{...ok,k:3},{...ok,k:'length'},{...ok,name:'   '},{...ok,name:'가'.repeat(300)}]){await seed(page,{ticket:o});const t=await page.locator('#done').innerText();expect(t==='',`${vp} 표 ${JSON.stringify(o).slice(0,60)}: "${t.slice(0,80)}"`)}
 for(const [k,n,day,won] of [[0,1,'5월 15일,','20,000원'],[1,8,'5월 16일,','160,000원'],[2,8,'5월 15일과 16일','256,000원']]){await seed(page,{ticket:{name:'박하늘',k,n}});const t=await page.locator('#done').innerText();expect(t.includes('박하늘')&&t.includes(day)&&t.includes(won),`${vp} 정상 표 ${k}/${n}: "${t}"`)}
 await seed(page,{opt:{ink:'2',who:'가'.repeat(60),seed:1.5}});expect((await page.inputValue('#who')).length<=8&&await page.locator('[name=ink]:checked').count()===1,`${vp}: 긴 이름, 글자로 된 종이 번호`);
 await seed(page,{opt:{ink:2,who:'옆집 민수',seed:4}});expect(await page.inputValue('#who')==='옆집 민수'&&await page.locator('[name=ink]:checked').getAttribute('value')==='2',`${vp}: 정상 이름과 종이는 유지`);
 const spot=()=>page.locator('.pc').evaluateAll(a=>a.map(e=>['--x','--y','--w','--h','--r'].map(v=>+parseFloat(e.style.getPropertyValue(v)).toFixed(4))));
 await seed(page,{});const home=await spot();for(const p of [[99999,-500,100,100,0,3],[100,100,9000,9000,0,3]]){await seed(page,{[b]:Array(12).fill(p)});const s=await spot();expect(s.every((q,i)=>q[0]>=0&&q[0]<=1&&q[1]>=0&&q[1]<=1&&q[2]===home[i][2]&&q[3]===home[i][3]),`${vp} 조각 ${p}: ${s[0]}`)}
 await seed(page,{});await page.locator('.pc[data-k=drum]').focus();await page.keyboard.press('ArrowRight');await page.keyboard.press('r');const moved=await spot();await page.reload();expect(JSON.stringify(await spot())===JSON.stringify(moved),`${vp}: 옮긴 조각은 그대로 되살아남`);
 expect(!errs.length,errs.slice(0,3).join(' | '))}}
};
