// 리뷰 지적 재현 시험. node tools/verify.mjs fix glass [N1|N2|N3]
// 유리 숫자는 WebGL 로 그려지므로, 카드를 치운 화면에서 숫자가 있을 때와 없을 때의 픽셀 차이로 모양을 얻고 카드가 덮는 비율을 잰다.
export async function covered(page){
 const rects=await page.evaluate(()=>['.sum','.wind','.uv'].map(s=>{const r=document.querySelector(s).getBoundingClientRect();return{x:r.left,y:r.top,w:r.width,h:r.height,o:s==='.wind'}}));
 // 카드는 자리를 지킨 채 안 보이게만 한다(숫자가 카드 위치를 보고 비키므로 없애면 다른 화면이 된다). 유리판 목록은 도시를 다시 고르면 새로 만들어진다
 const glass=on=>page.evaluate(on=>{for(const s of ['.sum','.wind','.uv']){const e=document.querySelector(s);if(on){e.dataset.g=e.dataset.was;e.style.opacity=''}else{e.dataset.was=e.dataset.g;delete e.dataset.g;e.style.opacity=0}}document.querySelector('[name=c]:checked').dispatchEvent(new Event('change'))},on);await glass(false);
 const snap=async()=>{await page.evaluate(()=>dispatchEvent(new Event('resize')));let p='';for(let i=0;i<14;i++){await page.waitForTimeout(450);const q=(await page.screenshot()).toString('base64');if(q===p)return q;p=q}throw Error('화면이 멈추지 않아 잴 수 없음')};// 정지 화면에서 구름이 다 그려질 때까지
 await snap();const a=await snap(),off=await page.addStyleTag({content:'#digits{transform:translateY(-4000px)}'}),b=await snap();
 await off.evaluate(e=>e.remove());await glass(true);
 return page.evaluate(async({a,b,rects})=>{const px=async s=>{const i=new Image;i.src='data:image/png;base64,'+s;await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d');x.drawImage(i,0,0);return x.getImageData(0,0,c.width,c.height)};
  const A=await px(a),B=await px(b),W=A.width;let n=0,hit=0;const X=new Uint32Array(W),Y=new Uint32Array(A.height);
  for(let i=0;i<W*A.height;i++){const d=Math.abs(A.data[i*4]-B.data[i*4])+Math.abs(A.data[i*4+1]-B.data[i*4+1])+Math.abs(A.data[i*4+2]-B.data[i*4+2]);if(d<60)continue;const x=i%W,y=Math.floor(i/W);n++;X[x]++;Y[y]++;
   if(rects.some(r=>r.o?Math.hypot(x-r.x-r.w/2,y-r.y-r.h/2)<r.w/2:x>r.x&&x<r.x+r.w&&y>r.y&&y<r.y+r.h))hit++}
  const ends=v=>[v.findIndex(k=>k>=8),v.findLastIndex(k=>k>=8)],[x0,x1]=ends(X),[y0,y1]=ends(Y);/* 흩어진 구름 픽셀은 범위에서 뺀다 */return{n,part:n?hit/n:1,box:[x0,y0,x1,y1]}},{a,b,rects})}

export default{
 N1:async({open,expect})=>{for(const vp of ['desktop','mobile']){const{page,errs}=await open(vp),why=()=>page.textContent('#why'),pick=t=>page.locator('.what label',{hasText:t}).click();
  for(const t of ['산책','빨래 널기']){await pick(t);const ms=await why(),v=ms.match(/([\d.]+)m\/s/);expect(v,`${vp} ${t}: 처음에는 m/s: ${ms}`);
   await page.click('#wu');const kh=await why(),k=kh.match(/([\d.]+)km\/h/);expect(k&&!/m\/s/.test(kh)&&Math.abs(k[1]-v[1]*3.6)<=.7,`${vp} ${t}: 단위를 바꾸면 추천 설명도 km/h: ${kh}`);
   if(t==='산책'){await page.reload();await page.waitForTimeout(300);expect(/km\/h/.test(await why()),`${vp}: 새로 열어도 설명이 km/h: ${await why()}`)}
   await page.click('#wu');expect(await why()===ms,`${vp} ${t}: 되돌리면 m/s 설명 그대로: ${await why()}`)}
  expect(!errs.length,errs.join(' | '))}},

 N2:async({open,expect})=>{const{page,errs}=await open('desktop');
  const bad=['{"city":0,"day":null,"h":null}','{"city":0,"day":1.5,"h":12}','{"city":0,"day":0,"h":12,"a":"swim"}','{"city":"toString","day":0,"h":12}','{"city":"length","day":0,"h":12}','{"city":0,"day":"2","h":"12"}','{"city":0,"day":0,"h":12,"a":"toString","u":"k","w":7}','{"city":[],"day":[],"h":[]}','{"city":99,"day":-1,"h":24}','[]','null','{깨짐'];
  for(const s of bad){errs.length=0;await page.evaluate(s=>localStorage.setItem('cumulus-2',s),s);await page.reload();await page.waitForTimeout(350);
   const r=await page.evaluate(()=>{const t=s=>document.querySelector(s).textContent;return{blank:['#place','#cond','#feel','#tip','#wv','#wu','#uvv','#dlabel','#ws','#best','#why','#kt'].filter(s=>!t(s).trim()||/NaN|undefined|null|Invalid/.test(t(s))),days:document.querySelectorAll('#days button').length,sel:document.querySelectorAll('#days [aria-pressed=true]').length,hours:document.querySelectorAll('#hours span').length,plot:!!document.querySelector('#plot path')&&!/NaN/.test(document.querySelector('#plot').innerHTML),radio:['c','u','a'].map(n=>document.querySelectorAll(`[name=${n}]:checked`).length).join('')}});
   expect(!errs.length&&!r.blank.length&&r.days===7&&r.sel===1&&r.hours===24&&r.plot&&r.radio==='111',`저장값 ${s} 로 열어도 화면이 온전함: ${JSON.stringify(r)} ${errs.join(' | ')}`)}
  // 멀쩡한 값은 그대로 되살아나고, 한 칸이 망가져도 나머지는 산다
  for(const [s,day] of [['{"city":4,"day":3,"h":9.5,"u":"f","w":"kmh","a":"star"}',3],['{"city":4,"day":null,"h":9.5,"u":"f","w":"kmh","a":"star"}',0]]){await page.evaluate(s=>localStorage.setItem('cumulus-2',s),s);await page.reload();await page.waitForTimeout(350);
   const r=await page.evaluate(()=>[document.querySelector('#place').textContent,[...document.querySelectorAll('#days button')].findIndex(b=>b.getAttribute('aria-pressed')==='true'),document.querySelector('#time').value,document.querySelector('[name=u]:checked')?.value,document.querySelector('#wu').textContent,document.querySelector('[name=a]:checked')?.value].join());
   expect(r===`리스본,${day},9.5,f,km/h,star`,`저장값 ${s} 되살리기: ${r}`)}},

 N3:async({open,expect})=>{for(const [w,h] of [[1024,768],[1180,800],[1100,700],[820,1180],[768,1024]]){const{page}=await open('desktop',{viewport:{width:w,height:h},reducedMotion:'reduce'});await page.waitForTimeout(1200);
  for(const c of ['서울','방콕','삿포로']){await page.locator('#cities label',{hasText:c}).click();const r=await covered(page);
   expect(r.n>4000&&r.part<=.02,`${w}x${h} ${c}: 기온 숫자가 카드에 가리는 비율 ${(r.part*100).toFixed(1)}% (숫자 ${r.box})`);
   expect(r.box[3]-r.box[1]>=130,`${w}x${h} ${c}: 숫자는 여전히 큼: 높이 ${r.box[3]-r.box[1]}px`)}}},

 N4:async({open,expect})=>{const{page}=await open('desktop',{reducedMotion:'reduce'});
  for(const w of [761,768,790,820,860,861,900,960,1024,1100]){await page.setViewportSize({width:w,height:900});await page.waitForTimeout(150);
   const r=await page.evaluate(()=>{const bar=document.querySelector('.top').getBoundingClientRect(),L=[...document.querySelectorAll('.mark,.cities label span,.unit label span,.back')].map(e=>{const b=e.getBoundingClientRect();return{t:e.textContent,l:b.left,r:b.right,h:b.height,y:b.top+b.height/2,e}}),bad=[];
    L.forEach((a,i)=>{const n=L[i+1];if(n&&n.l-a.r<1)bad.push(`${a.t}/${n.t} ${(n.l-a.r).toFixed(1)}px`);if(a.l<bar.left||a.r>bar.right)bad.push(a.t+' 헤더 밖');if(a.e.scrollWidth>a.e.clientWidth+1&&a.e.clientWidth)bad.push(a.t+' 글자 넘침');
     for(const x of [a.l+3,(a.l+a.r)/2,a.r-3]){const hit=document.elementFromPoint(x,a.y);if(hit!==a.e)bad.push(`${a.t} 자리를 ${hit?.textContent?.slice(0,8)} 이 가로챔`)}});return bad});
   expect(!r.length,`${w}px 헤더 버튼이 서로 겹치지 않고 끝까지 눌림: ${r.join(', ')}`)}},

 N5:async({open,expect})=>{for(const how of ['tap','click'])for(const h of [13,23]){const{page}=await open('mobile',{reducedMotion:'reduce'});
  await page.locator('#time').evaluate((e,h)=>{e.value=h;e.dispatchEvent(new Event('input',{bubbles:true}))},h);await page.locator('#wu').scrollIntoViewIfNeeded();
  await page.locator('#wu')[how]();await page.waitForTimeout(1500);expect(await page.textContent('#wu')==='km/h',`${how} ${h}시: 단위가 바뀜`);
  // 글자색은 계산된 값, 배경은 글자만 투명하게 하고 찍은 실제 픽셀
  const col=await page.locator('#wu').evaluate(e=>getComputedStyle(e).color),box=await page.evaluate(()=>{const r=document.createRange();r.selectNodeContents(document.querySelector('#wu'));const b=r.getBoundingClientRect();return{x:b.left,y:b.top,width:b.width,height:b.height}});
  await page.addStyleTag({content:'#wu{-webkit-text-fill-color:transparent!important}'});await page.waitForTimeout(300);const img=(await page.screenshot({clip:box})).toString('base64');
  const c=await page.evaluate(async({img,col})=>{const i=new Image;i.src='data:image/png;base64,'+img;await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d');x.drawImage(i,0,0);const d=x.getImageData(0,0,c.width,c.height).data,f=v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4,L=(r,g,b)=>.2126*f(r)+.7152*f(g)+.0722*f(b),t=L(...col.match(/[\d.]+/g).map(Number)),v=[];for(let i=0;i<d.length;i+=4){const b=L(d[i],d[i+1],d[i+2]);v.push((Math.max(b,t)+.05)/(Math.min(b,t)+.05))}v.sort((a,b)=>a-b);return v[Math.floor(v.length*.05)]},{img,col});
  expect(c>=4.5,`${how} ${h}시: 누른 뒤 단위 글자 명암비 ${c.toFixed(2)} (${col})`)}},

 N6:async({open,expect})=>{for(const [w,h] of [[1440,900],[1440,800],[1920,1080]]){const{page}=await open('desktop',{viewport:{width:w,height:h},reducedMotion:'reduce'});await page.waitForTimeout(1200);
  for(const u of ['°C','°F']){await page.locator('.unit label',{hasText:u}).click();await page.locator('#cities label',{hasText:'방콕'}).click();const r=await covered(page);expect(r.n>4000&&r.part<=.02,`${w}x${h} 방콕 ${u}: 기온 숫자가 가리는 비율 ${(r.part*100).toFixed(1)}% (숫자 ${r.box})`)}
  if(w===1440&&h===900){await page.locator('.unit label',{hasText:'°C'}).click();await page.locator('#cities label',{hasText:'서울'}).click();const r=await covered(page),was=[300,172,988,564];expect(r.part<=.02&&r.box.every((v,i)=>Math.abs(v-was[i])<=6),`서울 숫자는 제자리: ${r.box} (원래 ${was})`)}}},

 // 자외선 계기: 글자를 자홍으로 칠한 화면에서 글자 속 픽셀을 찾고, 그 자리의 보통 화면(글자)과 글자를 뺀 화면(배경)을 견준다
 P72:async({open,expect})=>{for(const [vp,o] of [['mobile',{}],['desktop',{}],['desktop',{viewport:{width:1100,height:700}}]]){const{page}=await open(vp,{reducedMotion:'reduce',...o}),name=`${page.viewportSize().width}x${page.viewportSize().height}`;await page.waitForTimeout(800);
  // 여섯 도시 이레의 모든 15분을 훑어, 테마와 지수마다 화면 하나씩 고른다(모바일 밤 테마는 도시마다)
  const cases=await page.evaluate(phone=>{const T=document.querySelector('#time'),m=new Map;for(let c=0;c<6;c++){document.querySelectorAll('[name=c]')[c].click();for(let d=0;d<7;d++){document.querySelectorAll('#days button')[d].click();for(let h=6;h<19;h+=.25){T.value=h;T.dispatchEvent(new Event('input',{bubbles:true}));const uv=+document.querySelector('#uvv').textContent,dark=document.documentElement.classList.contains('dark'),k=[dark,uv,phone&&dark&&uv>2?c:''].join();if(uv>0&&!m.has(k))m.set(k,{c,d,h,uv,dark})}}}return[...m.values()]},vp==='mobile');
  const list=[...cases.filter(x=>x.dark||x.uv%3===0),...(vp==='mobile'?[{c:3,d:0,h:11},{c:3,d:0,h:12}]:[])];expect(list.some(x=>x.dark&&x.uv>=4),`${name}: 밤 테마에 자외선 4 이상인 화면이 있음`);
  await page.locator('.uv').scrollIntoViewIfNeeded();
  for(const x of list){await page.evaluate(({c,d,h})=>{document.querySelectorAll('[name=c]')[c].click();document.querySelectorAll('#days button')[d].click();const T=document.querySelector('#time');T.value=h;T.dispatchEvent(new Event('input',{bubbles:true}));document.activeElement.blur()},x);
   await page.locator('.uv').scrollIntoViewIfNeeded();await page.waitForTimeout(700);const clip=await page.locator('.uv').boundingBox(),shot=async()=>(await page.screenshot({clip})).toString('base64');
   const a=await shot(),t1=await page.addStyleTag({content:'.uv h2,.uv p{color:#f0f!important;-webkit-text-fill-color:#f0f!important;transition:none!important}'}),m=await shot();await t1.evaluate(e=>e.remove());
   const t2=await page.addStyleTag({content:'.uv h2,.uv p{visibility:hidden!important}'}),b=await shot();await t2.evaluate(e=>e.remove());
   const r=await page.evaluate(async({a,m,b})=>{const px=async s=>{const i=new Image;i.src='data:image/png;base64,'+s;await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d');x.drawImage(i,0,0);return x.getImageData(0,0,c.width,c.height)};const[A,M,B]=[await px(a),await px(m),await px(b)],f=v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4,L=(d,i)=>.2126*f(d[i])+.7152*f(d[i+1])+.0722*f(d[i+2]);
    const base=document.querySelector('.uv').getBoundingClientRect();return[...document.querySelectorAll('.uv h2,.uv p')].map(e=>{const q=e.getBoundingClientRect(),v=[];for(let y=Math.max(0,Math.floor(q.top-base.top));y<Math.min(A.height,q.bottom-base.top);y++)for(let x=0;x<A.width;x++){const i=(y*A.width+x)*4;if(M.data[i]<250||M.data[i+1]>6||M.data[i+2]<250)continue;const p=L(A.data,i),g=L(B.data,i);v.push((Math.max(p,g)+.05)/(Math.min(p,g)+.05))}v.sort((a,b)=>a-b);return{t:e.textContent,n:v.length,c:v[Math.floor(v.length*.05)]||0}})},{a,m,b});
   const bad=r.filter(q=>q.n<8||q.c<4.5);expect(!bad.length,`${name} 도시${x.c} 날${x.d} ${x.h}시${x.dark===false?' 낮 테마':' 밤 테마'}: 자외선 글자 명암비 ${bad.map(q=>`${q.t} ${q.c.toFixed(2)}(${q.n}px)`).join(', ')}`)}}},

 '2R1':async({open,expect})=>{for(const vp of ['desktop','mobile']){const{page}=await open(vp);
  for(const [h,want] of [[23.95,23.75],[23.99,23.75],[23.8,23.75],[9.1,9],[12.13,12.25],[23.75,23.75],[0,0]]){await page.evaluate(h=>localStorage.setItem('cumulus-2',JSON.stringify({city:2,day:3,h,u:'f',w:'kmh',a:'star'})),h);await page.reload();await page.waitForTimeout(400);
   const r=await page.evaluate(()=>{const q=s=>document.querySelector(s),k=q('#knob').getBoundingClientRect(),c=q('#chart').getBoundingClientRect(),t=q('#kt').textContent.split(':');return{v:+q('#time').value,kt:+t[0]+t[1]/60,over:k.right-c.right,place:q('#place').textContent}});
   expect(r.v===want&&Math.abs(r.kt-r.v)<.01&&r.place==='삿포로',`${vp} 저장된 ${h}시: 손잡이 ${r.kt.toFixed(2)}, 슬라이더 ${r.v}, 기대 ${want}`);expect(r.over<=12,`${vp} 저장된 ${h}시: 손잡이가 차트 오른쪽을 ${r.over.toFixed(1)}px 벗어남`)}}},

 '2R2':async({open,expect})=>{for(const [vp,o] of [['desktop',{}],['mobile',{}],['mobile',{viewport:{width:360,height:740}}]]){const{page}=await open(vp,{reducedMotion:'reduce',...o}),name=page.viewportSize().width+'px';await page.waitForTimeout(500);
  const r=await page.evaluate(()=>{const q=s=>document.querySelector(s),T=q('#time'),out={sky:[],dot:0,dotAt:'',cross:[],stars:0};
   for(const u of [0,1]){document.querySelectorAll('[name=u]')[u].click();for(let c=0;c<6;c++){document.querySelectorAll('[name=c]')[c].click();for(let d=0;d<7;d++){document.querySelectorAll('#days button')[d].click();const at=`도시${c} 날${d}`;
    for(const p of document.querySelectorAll('#plot path[stroke-dasharray]')){const n=p.getTotalLength();for(const t of document.querySelectorAll('#plot .t')){const b=t.getBBox();for(let i=0;i<=n;i+=2){const z=p.getPointAtLength(i);if(z.x>b.x-1&&z.x<b.x+b.width+1&&z.y>b.y&&z.y<b.y+b.height){out.cross.push(`${at} ${t.textContent}`);break}}}}
    if(u)continue;const line=[...document.querySelectorAll('#plot path[fill=none]')].pop().getAttribute('d').match(/-?[\d.]+/g).map(Number);
    for(let h=0;h<24;h+=.25){T.value=h;T.dispatchEvent(new Event('input',{bubbles:true}));const cond=q('#cond').textContent,tip=q('#tip').textContent;if(/별이 잘/.test(tip)){out.stars++;if(!/맑은 밤/.test(cond))out.sky.push(`${at} ${h}시 ${cond}`)}
     const o=q('#plot').getBoundingClientRect(),z=q('#dot').getBoundingClientRect(),x=z.left+z.width/2-o.left,y=z.top+z.height/2-o.top;/* 점은 손잡이에 붙어 있어 화면에 놓인 자리로 잰다 */let m=1e9;for(let i=0;i+3<line.length;i+=2){const[a,b,e,f]=line.slice(i,i+4),t=Math.max(0,Math.min(1,((x-a)*(e-a)+(y-b)*(f-b))/((e-a)**2+(f-b)**2||1)));m=Math.min(m,Math.hypot(x-a-t*(e-a),y-b-t*(f-b)))}if(m>out.dot){out.dot=m;out.dotAt=`${at} ${h}시`}}}}}
   out.unit=[...document.querySelectorAll('.unit label span')].map(e=>{const b=e.getBoundingClientRect();return[b.width,b.height]});const L=[...document.querySelectorAll('.mark,.unit label span,.back')].map(e=>e.getBoundingClientRect());out.gap=Math.min(...L.slice(1).map((b,i)=>b.left-L[i].right));const bar=q('.top').getBoundingClientRect();out.end=bar.right-L.at(-1).right;return out});
  expect(!r.sky.length&&r.stars>0,`${name}: 별 안내는 맑은 밤에만 (${r.stars}번 중 어긋남 ${r.sky.length}: ${r.sky.slice(0,3)})`);
  expect(r.dot<=.3,`${name}: 현재 시각 점이 곡선에서 ${r.dot.toFixed(2)}px 벗어남 (${r.dotAt})`);
  expect(!r.cross.length,`${name}: 일출 일몰 점선이 기온 글자를 가로지름 ${r.cross.length}곳: ${r.cross.slice(0,3)}`);
  if(vp==='mobile')expect(r.unit.every(([w,h])=>w>=44&&h>=44),`${name}: 단위 버튼 크기 ${r.unit}`);expect(r.gap>=0&&r.end>=0,`${name}: 헤더 겹침 ${r.gap.toFixed(1)}, 끝 여백 ${r.end.toFixed(1)}`)}},

 '3R1':async({open,expect})=>{for(const [vp,o] of [['desktop',{}],['desktop',{viewport:{width:1024,height:768}}],['mobile',{}]]){const{page,errs}=await open(vp,o),name=page.viewportSize().width+'px';await page.waitForTimeout(700);
  await page.evaluate(()=>document.querySelector('#sky').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());await page.waitForTimeout(500);
  const see=async what=>{const r=await page.evaluate(()=>{const e=document.querySelector('#digits'),g=document.createRange();g.selectNodeContents(e);const b=g.getBoundingClientRect(),n=s=>s.replace('−','-').match(/-?\d+/)?.[0],over=['.sum','.wind','.uv','.top'].filter(s=>{const c=document.querySelector(s).getBoundingClientRect(),gy=b.height*.16;return b.left<c.right-2&&b.right>c.left+2&&b.top+gy<c.bottom-2&&b.bottom-gy>c.top+2});return{t:n(e.textContent),want:n(document.querySelector('#cond').textContent),h:b.height,w:b.width,l:b.left,r:b.right,vis:getComputedStyle(e).visibility,over,W:innerWidth}});
   expect(r.t!==undefined&&r.t===r.want&&r.h>80&&r.w>60&&r.l>=0&&r.r<=r.W&&r.vis==='visible',`${name} 그림 장치가 끊긴 뒤 ${what}: 큰 숫자 ${r.t}, 요약 ${r.want}, 크기 ${Math.round(r.w)}x${Math.round(r.h)}`);expect(!r.over.length,`${name} ${what}: 대체 숫자가 ${r.over} 와 겹침`)};
  await see('그대로');await page.locator('#cities label',{hasText:'방콕'}).click();await see('방콕');await page.locator('.unit label',{hasText:'°F'}).click();await see('화씨');await page.locator('.unit label',{hasText:'°C'}).click();await page.locator('#cities label',{hasText:'삿포로'}).click();await page.locator('#time').evaluate(e=>{e.value=5;e.dispatchEvent(new Event('input',{bubbles:true}))});await see('삿포로 5시');expect(!errs.length,errs.join(' | '))}},

 '3R2':async({open,expect})=>{for(const [vp,o] of [['desktop',{}],['desktop',{viewport:{width:1024,height:768}}],['mobile',{}]]){const{page}=await open(vp,o),name=page.viewportSize().width+'px';for(let c=0;c<6;c++){await page.locator('#cities label').nth(c).click();
  const r=await page.evaluate(up=>{const n=e=>+e.textContent.replace('−','-').match(/-?\d+/)[0];return[...document.querySelectorAll('#days button')].map(b=>{const q=s=>b.querySelector(s),r=q('.r').getBoundingClientRect(),h=q('.hi').getBoundingClientRect(),l=q('.lo').getBoundingClientRect();return{hi:n(q('.hi')),lo:n(q('.lo')),len:up?r.height:r.width,ok:up?r.top>=h.bottom-1&&r.bottom<=l.top+1:r.left>=l.right-1&&r.right<=h.left+1}})},vp==='desktop');
  const k=Math.max(...r.map(d=>d.len/(d.hi-d.lo)));expect(r.every(d=>Math.abs(d.len-k*(d.hi-d.lo))<=2),`${name} 도시${c}: 막대 길이가 일교차에 비례 ${r.map(d=>`${d.hi-d.lo}도 ${Math.round(d.len)}px`).join(', ')}`);expect(k*Math.max(...r.map(d=>d.hi-d.lo))>=40&&r.every(d=>d.ok),`${name} 도시${c}: 막대가 최고와 최저 글자 사이에 들어감`)}}},

 '3R3':async({open,expect})=>{const{page}=await open('mobile',{viewport:{width:320,height:568},reducedMotion:'reduce'});for(const [w,h] of [[320,568],[332,600],[345,640],[346,640],[360,740],[375,667],[390,844]]){await page.setViewportSize({width:w,height:h});await page.waitForTimeout(250);
  const r=await page.evaluate(()=>{const bad=new Set,R=e=>e.getBoundingClientRect(),q=s=>document.querySelector(s),bar=R(q('.top')),row=(sel)=>{const L=[...document.querySelectorAll(sel)].map(e=>({t:e.textContent,b:R(e),e}));L.forEach((a,i)=>{const n=L[i+1];if(n&&n.b.left<a.b.right-.5)bad.add(`${a.t}/${n.t} 겹침`);if(a.b.left<bar.left||a.b.right>bar.right-3)bad.add(`${a.t} 헤더 밖`);if(a.b.height<43)bad.add(a.t+' 높이');if(parseFloat(getComputedStyle(a.e).fontSize)<13)bad.add(a.t+' 글자 작음')})};row('.mark,.unit label span,.back');row('.cities label span');[...bad].filter(x=>x==='Cumulus 높이').forEach(x=>bad.delete(x));
   const text=e=>{const g=document.createRange();g.selectNodeContents(e);return g.getClientRects()};
   for(let c=0;c<6;c++){document.querySelectorAll('[name=c]')[c].click();for(let d=0;d<7;d++){document.querySelectorAll('#days button')[d].click();if(new Set([...text(q('#nowb'))].map(b=>Math.round(b.top))).size>1)bad.add('현지 시각 버튼 글자가 접힘');for(const s of ['#dlabel','#sunline']){const L=[...text(q(s))],lines=new Set(L.map(b=>Math.round(b.top))).size;if(lines>1)bad.add(`${s} ${lines}줄`);for(const b of L){if(b.bottom>R(q('#knob')).top+1)bad.add(`${s} 가 손잡이와 닿음`);for(const a of document.querySelectorAll('.acts button')){const z=R(a);if(b.right>z.left&&b.left<z.right&&b.bottom>z.top&&b.top<z.bottom)bad.add(`${s} 가 버튼과 겹침`)}if(b.right>R(q('.day')).right-10)bad.add(s+' 카드 밖')}}}}
   for(const a of document.querySelectorAll('.acts button')){const z=R(a);if(z.width<44||z.height<44||z.bottom>R(q('#knob')).top+12)bad.add('차트 버튼 '+Math.round(z.width)+'x'+Math.round(z.height))}
   if(document.documentElement.scrollWidth>innerWidth)bad.add('가로 넘침');return[...bad]});expect(!r.length,`${w}x${h}: ${r.join(', ')}`)}},

 '3R4':async({open,expect})=>{const{page}=await open('desktop',{reducedMotion:'reduce'});const r=await page.evaluate(()=>{const q=s=>document.querySelector(s),T=q('#time'),out=[];for(let c=0;c<6;c++){document.querySelectorAll('[name=c]')[c].click();const ws=q('#ws').textContent;let rain=0,snow=0;const tips=new Set;for(let d=0;d<7;d++){document.querySelectorAll('#days button')[d].click();const S=[];for(let h=0;h<24;h+=.25){T.value=h;T.dispatchEvent(new Event('input',{bubbles:true}));const k=q('#cond').textContent.split('° ')[1];S.push([/눈/.test(k)?'눈':/비/.test(k)?'비':'',q('#tip').textContent,h])}
   S.forEach(([k,t,h],i)=>{if(k==='비')rain=1;if(k==='눈')snow=1;const m=t.match(/^(비|눈)[는은]|^(비|눈)[가이] 밤까지/);if(m&&k&&(m[1]||m[2])!==k)tips.add(`날${d} ${h}시 상태 ${k}, 안내 "${t}"`);const f=t.match(/쯤 (비|눈)[가이] 와요/);if(f){const n=S.slice(i).find(x=>x[0]);if(n&&n[0]!==f[1])tips.add(`날${d} ${h}시 곧 ${n[0]}, 안내 "${t}"`)}})}out.push({c,name:q('#place').textContent,ws,rain,snow,tips:[...tips]})}return out});
  for(const x of r){expect(/비가/.test(x.ws)===!!x.rain&&/눈이/.test(x.ws)===!!x.snow,`${x.name}: 실제 비 ${x.rain} 눈 ${x.snow}, 요약 "${x.ws}"`);expect(!x.tips.length,`${x.name}: 안내와 상태가 어긋남 ${x.tips.length}: ${x.tips.slice(0,2).join(' / ')}`)}},
};
