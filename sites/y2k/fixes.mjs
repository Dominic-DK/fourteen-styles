// 리뷰 지적을 재현하는 시험: node tools/verify.mjs fix y2k [P47|P48|N1…]
const sec=s=>{const[m,x]=s.trim().split(':').map(Number);return m*60+x};
const state=p=>p.getAttribute('#player','data-state');
const plays=p=>p.waitForFunction(()=>document.querySelector('#player').dataset.state==='play'&&+document.querySelector('#player').dataset.level>.01,null,{timeout:4000}).then(()=>true,()=>false);
// '듣기'를 눌러 넘어간 뒤 스크롤이 멎을 때까지 기다린다
const listen=async p=>{await p.click('nav a[href="#disc"]');await p.waitForFunction(()=>{const y=scrollY,o=window.__y;window.__y=y;return y>300&&y===o},null,{polling:200});await p.waitForTimeout(200)};
// 지금 화면 안에 보이고 다른 것에 가리지 않은 요소만 고른다
const seen=(p,sel,re)=>p.evaluate(([sel,re])=>{for(const e of document.querySelectorAll(sel)){const b=e.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2,t=e.getAttribute('aria-label')||e.textContent;if(!b.width||y<0||y>innerHeight||!new RegExp(re).test(t))continue;const h=document.elementFromPoint(x,y);if(h&&(h===e||e.contains(h)||h.contains(e)))return{x,y,t:e.textContent.trim()}}return null},[sel,re]);
const playBtn=p=>seen(p,'#disc button,#dock button','^재생');
const timeText=p=>seen(p,'#disc span,#dock span','^\\d+:\\d\\d');
const cdPoint=(p,deg,k=.32)=>p.evaluate(([deg,k])=>{const b=document.querySelector('#cd').getBoundingClientRect(),a=deg*Math.PI/180;return{x:b.x+b.width/2+Math.cos(a)*b.width*k,y:b.y+b.height/2+Math.sin(a)*b.width*k}},[deg,k]);
const press=(p,vp,q)=>vp==='mobile'?p.touchscreen.tap(q.x,q.y):p.mouse.click(q.x,q.y);

export default {
 P47:async({open,expect})=>{for(const vp of['desktop','mobile']){
  {const{page,errs}=await open(vp);await listen(page);expect(await state(page)==='stop',`${vp}: 처음에는 멈춘 상태`);
   const b=await playBtn(page);expect(b,`${vp}: '듣기'로 온 화면 안에 재생 버튼이 보임`);if(b){await press(page,vp,b);expect(await plays(page),`${vp}: 그 버튼으로 소리가 남`);
    const b2=await seen(page,'#disc button','^일시정지');expect(b2,`${vp}: 재생 중에는 같은 자리에서 멈출 수 있음`);if(b2){await press(page,vp,b2);expect(await state(page)==='stop',`${vp}: 다시 누르면 멈춤`)}}
   expect(!errs.length,errs.join(' | '))}
  {const{page}=await open(vp);await listen(page);await press(page,vp,await cdPoint(page,60));expect(await plays(page),`${vp}: 음반을 누르면 재생됨`);
   await press(page,vp,await cdPoint(page,60));await page.waitForTimeout(150);expect(await state(page)==='stop',`${vp}: 음반을 다시 누르면 멈춤`)}
  {const{page}=await open(vp);await listen(page);await page.locator('.ver label',{hasText:'밤 버전'}).click();await page.waitForTimeout(200);
   const b=await playBtn(page);expect(b,`${vp}: 밤 버전을 고른 뒤에도 재생 버튼이 보임`);if(b){await press(page,vp,b);expect(await plays(page)&&(await page.textContent('#partist')).includes('밤 버전'),`${vp}: 밤 버전이 재생됨`)}}
 }
 {const{page}=await open('desktop');await listen(page);const a=await cdPoint(page,-40);await page.mouse.move(a.x,a.y);await page.mouse.down();
  for(let d=-40;d<=60;d+=10){const q=await cdPoint(page,d);await page.mouse.move(q.x,q.y)}
  const t=await timeText(page);expect(t&&sec(t.t.split('/')[0])>=1,`끄는 도중 시간이 화면에 보이고 움직임 (${t?.t})`);await page.mouse.up();expect(await state(page)==='stop','멈춘 채 돌리면 놓은 뒤에도 멈춤')}},

 P48:async({open,expect})=>{
  const drags={'오른쪽 원호':[-30,70],'아래 원호':[25,150],'왼쪽 아래에서 위로':[150,185],'반대로 도는 원호':[80,-20]};
  for(const[name,[from,to]]of Object.entries(drags)){const{ctx,page}=await open('mobile');await listen(page);
   await page.locator('#cd').focus();for(let i=0;i<4;i++)await page.keyboard.press('ArrowRight'); // 뒤로 감을 자리를 만든다
   await page.evaluate(()=>{window.__c=0;document.querySelector('#cd').addEventListener('pointercancel',()=>window.__c++)});
   const at=()=>page.evaluate(()=>+document.querySelector('#seek').value/1000*(s=>{const[m,x]=s.split(':').map(Number);return m*60+x})(document.querySelector('#plen').textContent));
   const c=await ctx.newCDPSession(page),y0=await page.evaluate(()=>scrollY),t0=await at(),n=24,pts=[];for(let i=0;i<=n;i++)pts.push(await cdPoint(page,from+(to-from)*i/n));
   const touch=(type,q)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:q?[{x:q.x,y:q.y}]:[]});
   await touch('touchStart',pts[0]);for(const q of pts.slice(1)){await touch('touchMove',q);await page.waitForTimeout(16)}
   const mid=await page.evaluate(()=>({c:window.__c,y:scrollY}));await touch('touchEnd');await page.waitForTimeout(200);
   const want=(to-from)/360*6,got=await at()-t0;
   expect(!mid.c,`${name}: 끄는 도중 조작이 끊기지 않음`);expect(Math.abs(mid.y-y0)<2,`${name}: 페이지가 딸려 스크롤되지 않음 (${mid.y-y0}px)`);expect(Math.abs(got-want)<.5,`${name}: 돌린 만큼 넘어감 (${got.toFixed(2)}초, 기대 ${want.toFixed(2)}초)`)}
  {const{ctx,page}=await open('mobile');await listen(page);const c=await ctx.newCDPSession(page),y0=await page.evaluate(()=>scrollY),b=await page.locator('#dnote').boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;
   await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});for(let i=1;i<=12;i++){await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-i*15}]});await page.waitForTimeout(16)}await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(300);
   expect(await page.evaluate(()=>scrollY)-y0>80,'음반 밖 글에서는 그대로 스크롤됨')}},

 N1:async({open,expect})=>{const{page}=await open('desktop'),g=await page.locator('#grip').boundingBox();await page.mouse.move(g.x+60,g.y+20);await page.mouse.down();await page.mouse.move(5,5,{steps:12});await page.mouse.up();
  const b=await page.locator('#play').boundingBox();expect(b.x>=8,`왼쪽 끝까지 끌어도 재생 버튼이 다 보임 (x=${b.x})`)},

 N2:async({open,expect})=>{for(const width of[768,820,1024,1100,1101,1280,1440]){const{page}=await open('desktop',{viewport:{width,height:900}});await page.locator('#records').scrollIntoViewIfNeeded();
  for(let i=0;i<4;i++){if(i)await page.click(`.case[data-i="${i}"] .spine`);await page.waitForTimeout(900);const r=await page.evaluate(i=>{const c=document.querySelector(`.case[data-i="${i}"]`),m=c.querySelector('img').getBoundingClientRect(),cr=c.getBoundingClientRect(),info=c.querySelector('.info'),t=[...info.children].map(e=>e.getBoundingClientRect());
   const l=Math.min(...t.map(b=>b.left)),top=Math.min(...t.map(b=>b.top)),solid=innerWidth>1100&&innerWidth<=1400?m.right-1:m.left+m.width*.9,sb=m.top+m.height*.9;return{hit:solid>l&&sb>top,cut:t.some(b=>b.bottom>cr.bottom+1||b.right>cr.right+1),clash:t.some((b,k)=>k&&b.top<t[k-1].bottom-1)}},i);
   expect(!r.hit,`${width}px ${i}번 음반: 그림이 글을 덮지 않음`);expect(!r.cut&&!r.clash,`${width}px ${i}번 음반: 설명이 잘리거나 겹치지 않음`)}
  const d=await page.evaluate(()=>document.querySelector('#dnote').getBoundingClientRect().left-document.querySelector('#cd').getBoundingClientRect().right);expect(d>=0,`${width}px: 돌리는 음반이 글과 겹치지 않음 (${Math.round(d)}px)`)}},

 N3:async({open,expect})=>{
  {const{page}=await open('desktop');await page.click('#play');await plays(page);const s=await page.locator('#seek').boundingBox();await page.mouse.move(s.x+20,s.y+s.height/2);await page.mouse.down();await page.mouse.move(s.x+s.width+20,s.y+s.height/2,{steps:6});await page.mouse.up();await page.waitForTimeout(400);
   expect((await page.textContent('#partist')).includes('밤 버전')&&await state(page)==='play','재생 중 끝까지 당기면 다음 곡으로 넘어감')}
  {const{page}=await open('desktop');for(const m of['a@..com','<b>xss</b>@test.com','a..b@test.com','a@-x.com','a@b']){await page.fill('#mail',m);await page.click('#form [type=submit]');expect(await page.locator('#signed').isHidden()&&(await page.textContent('#e1')).includes('다시'),`받지 않을 주소: ${m}`)}
   for(const m of['first.last+tag@mail.example.co.kr','a_b-1@ex-ample.io',"o'neil@example.com"]){await page.fill('#mail',m);await page.click('#form [type=submit]');expect(await page.locator('#signed').isVisible(),`받을 주소: ${m}`);await page.click('#signed button')}}
  for(const[k,v]of[['seats','{}'],['seats','"x"'],['seats','["0",0,0,99]'],['mail','{}'],['mail','3'],['win','"x"'],['vol','"x"'],['vol','{}']]){const{page,errs}=await open('desktop');await page.evaluate(([k,v])=>localStorage.setItem('chroma-'+k,v),[k,v]);await page.reload();await page.waitForTimeout(400);
   expect(!errs.length&&await page.locator('.gig').count()===5&&(await page.textContent('#ptitle')).length>0&&await page.locator('#mine p').count()>0,`저장값 ${k}=${v} 이어도 화면이 다 나옴 ${errs[0]||''}`)}},

 N4:async({open,expect})=>{for(const[width,height]of[[768,1024],[820,1180],[900,900],[1024,768],[1440,900]]){const{page}=await open('desktop',{viewport:{width,height}});const g=await page.evaluate(()=>{const r=document.createRange();r.selectNodeContents(document.querySelector('.intro p'));const p=Math.max(...[...r.getClientRects()].map(b=>b.right));return Math.min(document.querySelector('#play').getBoundingClientRect().left-8,document.querySelector('#player').getBoundingClientRect().left)-p});expect(g>=8,`${width}x${height}: 소개글이 플레이어에 가리지 않음 (${Math.round(g)}px)`)}},

 // 2차 리뷰
 '2R1':async({open,expect})=>{const{page}=await open('desktop');for(const m of['user@example.12','user@example.--','user@example.c-m','user@example.c0m','user@example.-kr']){await page.fill('#mail',m);await page.click('#form [type=submit]');const no=await page.locator('#signed').isHidden();expect(no&&(await page.textContent('#e1')).includes('다시'),`받지 않을 주소: ${m}`);if(!no)await page.click('#signed button')}
  for(const m of['user@example.com','user@123.co.kr','user@한글.한국','user@example.xn--3e0b707e','USER@EXAMPLE.COM']){await page.fill('#mail',m);await page.click('#form [type=submit]');const yes=await page.locator('#signed').isVisible();expect(yes,`받을 주소: ${m}`);if(yes)await page.click('#signed button')}},

 '2R2':async({open,expect})=>{const{ctx,page}=await open('mobile');await listen(page);const c=await ctx.newCDPSession(page),top=await page.evaluate(()=>scrollY);
  const swipe=async(q,dy)=>{await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),top);await page.waitForTimeout(250);const y0=await page.evaluate(()=>scrollY),s0=+await page.inputValue('#seek');await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[q]});for(let i=1;i<=15;i++){await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:q.x,y:q.y+dy*i/15}]});await page.waitForTimeout(16)}await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(300);return{y:await page.evaluate(()=>scrollY)-y0,s:+await page.inputValue('#seek')-s0}};
  const low=await cdPoint(page,90,.36),mid=await cdPoint(page,90,.05),slant=await cdPoint(page,65,.36),side=await cdPoint(page,0,.3);
  for(const[n,q,dy]of[['아래쪽에서 위로',low,-150],['가운데에서 위로',mid,-110],['조금 비낀 곳에서 위로',slant,-150],['가운데에서 아래로',mid,150]]){const r=await swipe(q,dy);expect(dy<0?r.y>70:r.y<-70,`${n} 쓸면 페이지가 스크롤됨 (${r.y}px)`);expect(Math.abs(r.s)<1,`${n} 쓸 때 곡 위치는 그대로 (${r.s})`);expect(await state(page)==='stop',`${n} 쓸어도 재생되지 않음`)}
  const r=await swipe(side,150);expect(Math.abs(r.y)<2&&r.s>5,`옆 둘레를 따라 내리면 음반이 돎 (스크롤 ${r.y}px, 위치 ${r.s})`);
  await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),top);await page.touchscreen.tap(low.x,low.y);expect(await plays(page),'눌러서 재생은 그대로 됨');
  await page.evaluate(()=>{window.__s=0;new MutationObserver(m=>window.__s+=m.length).observe(document.querySelector('#player'),{attributes:true,attributeFilter:['data-state']})});
  const p=await swipe(low,-150);expect(p.y>70&&await state(page)==='play'&&!await page.evaluate(()=>window.__s),`재생 중에 쓸어 내려가도 소리가 끊기지 않음 (${p.y}px)`)},

 '2R3':async({open,expect})=>{const{page}=await open('desktop');await page.locator('#cd').focus();const v=()=>page.getAttribute('#cd','aria-valuenow').then(Number);await page.keyboard.press('End');expect(await v()===100,`End 키로 끝까지 감 (${await v()})`);expect(await state(page)==='stop','멈춘 상태는 그대로');await page.keyboard.press('Home');expect(await v()===0,'Home 키로 처음으로 돌아옴')},

 '2R4':async({open,expect})=>{const{page,errs}=await open('desktop');for(const v of['{"mail":"","k":[]}','{"mail":"","k":["새 음반"]}','{"mail":"a@b.com","k":[]}','{"mail":"abc","k":["새 음반"]}','{"mail":"a@b.com","k":[null,3,"없는 소식"]}']){await page.evaluate(v=>localStorage.setItem('chroma-mail',v),v);await page.reload();expect(await page.locator('#form').isVisible()&&await page.locator('#signed').isHidden(),`저장값 ${v} 이면 신청 폼이 보임`)}
  await page.evaluate(()=>localStorage.setItem('chroma-mail','{"mail":"a@b.com","k":["공연 예매"]}'));await page.reload();expect((await page.textContent('#signed')).includes('공연 예매'),'올바른 저장값은 그대로 남음');expect(!errs.length,errs.join(' | '))},

 // 3차 리뷰
 '3R1':async({open,expect})=>{const pill=p=>p.locator('#splash').isVisible();
  {const{page,errs}=await open('desktop');expect(await pill(page),'금속이 있으면 흩뜨리기 버튼이 보임');
   await page.evaluate(()=>document.querySelector('#metal').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());await page.waitForTimeout(300);expect(!await pill(page),'쓰는 도중 WebGL이 끊기면 버튼도 사라짐');expect(await page.locator('.word').isVisible()&&!errs.length,'대신 그린 글자가 보임')}
  for(const vp of['desktop','mobile']){const{page,errs}=await open(vp);await page.addInitScript(()=>{const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return t==='webgl2'?null:g.call(this,t,...a)}});await page.reload();await page.waitForTimeout(300);
   expect(!await pill(page),`${vp}: WebGL2가 없으면 눌러도 소용없는 버튼이 없음`);expect(await page.locator('.word').isVisible()&&await page.locator('.intro p').isVisible(),`${vp}: 글자와 소개글은 보임`);await page.click('#play');expect(await plays(page)&&!errs.length,`${vp}: 재생은 그대로 됨 ${errs[0]||''}`)}},

 '3R2':async({open,expect})=>{const{page}=await open('desktop');const drag=async button=>{const b0=await page.locator('#player').boundingBox(),g=await page.locator('#grip').boundingBox();await page.mouse.move(g.x+60,g.y+20);await page.mouse.down({button});await page.mouse.move(g.x-140,g.y-100,{steps:8});await page.mouse.up({button});const b1=await page.locator('#player').boundingBox();return Math.hypot(b1.x-b0.x,b1.y-b0.y)};
  for(const b of['right','middle']){const d=await drag(b);expect(d<1,`${b} 버튼으로는 창이 끌리지 않음 (${Math.round(d)}px)`)}const d=await drag('left');expect(d>150,`왼쪽 버튼으로는 끌림 (${Math.round(d)}px)`);
  const{page:q}=await open('desktop',{reducedMotion:'reduce'});const clip={x:0,y:60,width:760,height:560},shot=async()=>(await q.screenshot({clip})).toString('base64'),click=async button=>{await q.mouse.click(400,600,{button});await q.waitForTimeout(200)};
  const a=await shot();await click('right');expect(await shot()===a,'금속을 오른쪽 클릭해도 흩어지지 않음');await click('left');expect(await shot()!==a,'왼쪽 클릭으로는 흩어짐')},

 '3R3':async({open,expect})=>{const gap=p=>p.evaluate(()=>document.querySelector('#player').getBoundingClientRect().top-Math.max(...[...document.querySelectorAll('.top a')].map(a=>a.getBoundingClientRect().bottom)));
  const late=async(page,set)=>{await page.route('**/*.woff2',async r=>{await new Promise(z=>setTimeout(z,900));await r.continue().catch(()=>{})});await page.evaluate(v=>localStorage.setItem('chroma-win',v),set);await page.reload({waitUntil:'domcontentloaded'});await page.waitForTimeout(300);await page.evaluate(()=>document.fonts.ready.then(()=>0));await page.waitForTimeout(1500)};
  for(const[vp,v]of[['desktop','{"x":0,"y":-99999}'],['desktop','{"x":99999,"y":-99999}'],['mobile','{"x":0,"y":-99999}']]){const{page}=await open(vp);await late(page,v);const g=await gap(page);expect(g>=0,`${vp} ${v}: 글꼴이 늦게 와도 상단 링크와 겹치지 않음 (${Math.round(g)}px)`);expect(await page.evaluate(()=>{const a=document.querySelector('[data-gallery]'),b=a.getBoundingClientRect();return a.contains(document.elementFromPoint(b.x+b.width/2,b.bottom-3))}),`${vp}: 14개 스타일 링크가 눌림`)}
  {const{page}=await open('desktop',{viewport:{width:1440,height:1200}});const g=await page.locator('#grip').boundingBox();await page.mouse.move(g.x+60,g.y+20);await page.mouse.down();await page.mouse.move(g.x+60,5,{steps:8});await page.mouse.up();const v=await page.evaluate(()=>localStorage.getItem('chroma-win'));await page.setViewportSize({width:1440,height:900});await late(page,v);const d=await gap(page);expect(d>=0,`큰 화면 위 끝에 둔 창을 작은 화면에서 열어도 겹치지 않음 (${Math.round(d)}px)`)}},
}
