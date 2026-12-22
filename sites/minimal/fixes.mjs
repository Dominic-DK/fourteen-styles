// 리뷰 지적을 화면에서 재현하는 시험. 실행: node tools/verify.mjs fix minimal [P번호]
const wait=(p,ms)=>p.waitForTimeout(ms);
// 스크롤이 멎을 때까지 기다린다
const settle=p=>p.evaluate(()=>new Promise(r=>{let y=-1,n=0;const f=()=>{if(scrollY===y){if(++n>12)return r()}else n=0;y=scrollY;requestAnimationFrame(f)};f()}));
// 화면을 찍어 [x,y] 자리의 색을 돌려준다
const pixels=async(p,pts)=>{const s=(await p.screenshot()).toString('base64');return p.evaluate(async({s,pts})=>{const i=new Image;i.src='data:image/png;base64,'+s;await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d');x.drawImage(i,0,0);return pts.map(([a,b])=>[...x.getImageData(Math.round(a),Math.round(b),1,1).data].slice(0,3))},{s,pts})};
const lum=c=>(c[0]+c[1]+c[2])/3,diff=(a,b)=>Math.max(...a.map((v,i)=>Math.abs(v-b[i])));
const seed=async(p,o)=>{await p.evaluate(o=>{localStorage.clear();for(const k in o)localStorage.setItem(k,o[k])},o);await p.reload();await wait(p,400)};

export default{
P24:async({open,expect})=>{
 for(const [viewport,min] of [[{width:390,height:844},.95],[{width:375,height:667},.8]])for(const id of ['dome','pillar','disc','drop']){
  const {page}=await open('mobile',{viewport},'#lamp-'+id);await page.waitForSelector('#detail[open]');await wait(page,500);
  for(const [sel,name,how] of [['#krange','색온도','조금'],['#fin label:last-child','마감','조금'],['#fin label:last-child','마감','332'],['#fin label:last-child','마감','끝']]){
   // 조금: 조작할 것이 화면 아래쪽에 겨우 보일 만큼. 332: 지적에 적힌 자리. 끝: 더 내려가지 않을 때까지
   await page.evaluate(([s,how])=>{const D=document.querySelector('#detail'),r=document.querySelector(s).getBoundingClientRect();if(how==='조금')D.scrollTop+=r.bottom-innerHeight+24;else D.scrollTop=how==='끝'?1e6:+how},[sel,how]);await wait(page,200);
   const m=await page.evaluate(s=>{const D=document.querySelector('#detail'),b=D.querySelector('.fc path').getBoundingClientRect(),w=D.querySelector('.dphoto').getBoundingClientRect(),bar=D.querySelector('.dbar').getBoundingClientRect();let end=Math.min(b.bottom,w.bottom,innerHeight);const top=Math.max(b.top,w.top,0);if(bar.top<end&&bar.bottom>top)end=Math.max(top,bar.top);
    const c=document.querySelector(s),r=c.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return{seen:Math.max(0,end-top)/b.height,use:!!hit&&(c===hit||c.contains(hit)),y:Math.round(D.scrollTop)}},sel);
   const tag=`${viewport.width}x${viewport.height} ${id} ${name} ${how}`;expect(m.use,`${tag}: 조작할 것이 가려지지 않음`);expect(m.seen>=min,`${tag}: 고르는 동안 조명이 보임 ${Math.round(m.seen*100)}% (스크롤 ${m.y})`)}
  if(id==='drop'||id==='dome'){const at=await page.evaluate(()=>{const b=document.querySelector('#detail .fc path').getBoundingClientRect();return[[.5,.05],[.35,.6],[.5,.8],[.5,.95],[.4,.97],[.6,.97],[.12,.15],[.88,.15],[.1,.25],[.9,.25]].map(([x,y])=>[b.left+b.width*x,Math.min(innerHeight-1,Math.max(0,b.top+b.height*y))])});
   const a=await pixels(page,at);await page.locator('#fin label').nth(1).tap();await wait(page,500);const b=await pixels(page,at);expect(a.some((c,i)=>diff(c,b[i])>12),`${viewport.width}x${viewport.height} ${id}: 마감을 바꾸면 보이는 사진 색이 바뀜`)}}
},
P25:async({open,expect})=>{
 for(const vp of ['desktop','mobile']){const {page}=await open(vp);await seed(page,{'ondo-cart':JSON.stringify([{id:'dome',f:'스틸',n:2},{id:'drop',f:'갈색 가죽',n:1}])});
  await page.click('#bag');await page.click('[data-order]');const N='한지우',A='포천시 이동면 화동로 12';await page.fill('#order [name=name]',N);await page.fill('#order [name=addr]',A);
  const same=async m=>{const v=await page.evaluate(()=>{const f=document.querySelector('#order');return f?[f.elements.name.value,f.elements.addr.value]:['폼 없음','']});expect(v[0]===N&&v[1]===A,`${vp} ${m}: 적던 이름과 주소가 남음 (${v.join(' / ')})`);if(v[0]!==N&&v[0]!=='폼 없음'){await page.fill('#order [name=name]',N);await page.fill('#order [name=addr]',A)}};
  await page.click('[data-i="0"][data-n="1"]');expect(await page.textContent('.ci output')==='3',`${vp}: 수량이 늘어남`);await same('더하기');
  await page.click('[data-i="0"][data-n="-1"]');await same('빼기 하나');
  await page.click('[data-i="1"][data-n="0"]');expect(await page.locator('.ci').count()===1,`${vp}: 항목이 빠짐`);await same('항목 빼기');
  await page.click('#order .solid');expect((await page.textContent('#cbody')).includes(N)&&(await page.textContent('#ono')).includes('840,000원'),`${vp}: 고친 수량으로 주문이 끝남`)}
},
P26:async({open,expect})=>{
 const {page,errs}=await open('desktop');
 const opens=async(v,m)=>{errs.length=0;await seed(page,v);await page.click('#bag').catch(()=>{});const o=await page.locator('#cart[open]').count();expect(o===1&&!errs.length,`${m}: 장바구니가 열리고 오류 없음 (열림 ${o}, ${errs[0]||'오류 없음'})`);return o?page.textContent('#cbody'):''};
 for(const v of ['{}','123','"글"','true','[null,1,"x",[]]','{깨짐'])expect((await opens({'ondo-cart':v},'ondo-cart='+v)).includes('비어 있습니다'),`ondo-cart=${v}: 빈 장바구니로 보임`);
 for(const v of ['"not-a-number"','{}','[]','true','"4000"']){await opens({'ondo-k':v},'ondo-k='+v);const k=+await page.getAttribute('#knob','aria-valuenow');expect(k>=2700&&k<=5000,`ondo-k=${v}: 색온도가 범위 안 ${k}`)}
 await opens({'ondo-cart':JSON.stringify([{id:'dome',f:'<img src=x onerror="window.__cartXss=true">',n:1}])},'마감에 HTML');await wait(page,300);
 expect(await page.evaluate(()=>!window.__cartXss&&!document.querySelector('#cart img[src=x]')),'마감에 넣은 HTML이 실행되지 않음');
 for(const n of [1.5,999999,-3,0,'2',null]){const t=await opens({'ondo-cart':JSON.stringify([{id:'pillar',f:'스틸',n}])},'수량 '+n);const c=await page.evaluate(()=>[...document.querySelectorAll('.ci output')].map(o=>+o.textContent)),sum=await page.evaluate(()=>+(document.querySelector('#total')?.textContent||'0').replace(/\D/g,'')),cnt=+await page.textContent('#cnt');
  expect(c.every(x=>Number.isInteger(x)&&x>=1&&x<=5)&&sum===560000*c.reduce((a,b)=>a+b,0)&&cnt===c.reduce((a,b)=>a+b,0),`수량 ${n}: 1에서 5 사이 정수로 계산 (수량 ${c}, 합계 ${sum}, 표시 ${cnt})`)}
 const t=await opens({'ondo-cart':JSON.stringify([{id:'dome',f:'황동',n:2},{id:'part-base',f:'',n:1}])},'올바른 값');expect(t.includes('황동')&&(await page.textContent('#total'))==='910,000원','올바른 저장값은 그대로 남음');
},
P27:async({open,expect})=>{
 for(const vp of ['desktop','mobile']){const {page}=await open(vp);
  for(const off of [0,1]){if(off){await page.evaluate(()=>document.querySelector('.cord').click());await wait(page,1200)}
   await page.evaluate(()=>scrollTo({top:document.querySelector('.bye').getBoundingClientRect().top+scrollY-innerHeight*.4,behavior:'instant'}));await wait(page,1000);
   const g=await page.evaluate(()=>{const c=document.querySelector('.cord').getBoundingClientRect();return{x:c.left+c.width/2,y:document.querySelector('.bye').getBoundingClientRect().top}});
   const line=async dy=>{const p=await pixels(page,[[g.x-9,g.y+dy],...[-1.5,-.5,.5,1.5].map(d=>[g.x+d,g.y+dy])]);return Math.max(...p.slice(1).map(c=>diff(c,p[0])))};
   const up=[];for(const dy of [-26,-16,-6])up.push(await line(dy));expect(Math.max(...up)<8,`${vp} ${off?'꺼짐':'켜짐'}: 줄이 부품 구역으로 삐져나오지 않음 (${up})`);
   const down=await line(20);expect(down>20,`${vp} ${off?'꺼짐':'켜짐'}: 줄은 아래 구역에서 보임 (${down})`);
   if(!off&&vp==='desktop'){const c=await page.locator('.cord').boundingBox();await page.mouse.move(c.x+28,c.y+c.height-20);await page.mouse.down();await wait(page,300);const top=await line(4);expect(top>20,`당기는 동안에도 줄이 천장에 붙어 있음 (${top})`);await page.mouse.move(5,300);await page.mouse.up();await wait(page,300)}}}
 for(const height of [900,720]){const {page}=await open('desktop',{viewport:{width:1440,height}});await page.click('.top nav a[href="#parts"]');await wait(page,300);await settle(page);await wait(page,700);
 const at=[[620,36],[620,90]],[h,b]=await pixels(page,at);expect(Math.abs(lum(h)-lum(b))<20,`높이 ${height} 부품을 누르면 헤더가 밝은 구역과 같은 밝기 (헤더 ${Math.round(lum(h))}, 구역 ${Math.round(lum(b))})`);
 const t=await page.evaluate(()=>document.querySelector('#ph').getBoundingClientRect().top-document.querySelector('.top').getBoundingClientRect().bottom);expect(t>=0,`높이 ${height} 부품 제목이 헤더에 가리지 않음 (${Math.round(t)})`);
 await page.click('.top nav a[href="#shelf"]');await wait(page,300);await settle(page);await wait(page,700);expect(lum((await pixels(page,[[620,36]]))[0])<60,`높이 ${height} 크기를 누르면 헤더가 어두워짐`)}
},
// 아래는 작은 지적
N1:async({open,expect})=>{
 for(const vp of ['desktop','mobile']){const {page}=await open(vp);const put=async id=>{await page.click(`[data-part=${id}]`);await page.waitForSelector('#cart[open]')};
  for(let i=0;i<5;i++){await put('part-shade');expect(!(await page.innerText('#cart')).includes('다섯 개까지'),`${vp} ${i+1}개째: 안내 없음`);await page.click('#cclose')}
  await put('part-shade');expect((await page.innerText('#cart')).includes('다섯 개까지')&&await page.textContent('.ci output')==='5',`${vp}: 여섯 개째에 안내가 보임`);
  await page.click('#cclose');await page.click('#bag');expect(!(await page.innerText('#cart')).includes('다섯 개까지'),`${vp}: 다시 열면 안내가 사라짐`);await page.click('#cclose');
  await put('part-stem');await page.click('#cclose');await put('part-base');await wait(page,700);
  const off=await page.evaluate(()=>[...document.querySelectorAll('.ci .pc')].map(e=>{const a=e.getBoundingClientRect(),b=e.closest('.ph').getBoundingClientRect();return Math.abs(a.left+a.width/2-b.left-b.width/2)+Math.abs(a.top+a.height/2-b.top-b.height/2)}));expect(off.length===3&&Math.max(...off)<2,`${vp}: 부품 사진이 칸 가운데에 있음 (${off})`);
  const shots=[];for(const t of await page.locator('.ci>.ph').all())shots.push((await t.screenshot()).toString('base64'));
  const gap=await page.evaluate(async S=>{const d=[];for(const s of S){const i=new Image;i.src='data:image/png;base64,'+s;await i.decode();const c=document.createElement('canvas');c.width=46;c.height=58;const x=c.getContext('2d');x.drawImage(i,0,0,46,58);d.push(x.getImageData(0,0,46,58).data)}const f=(a,b)=>a.reduce((t,v,i)=>t+Math.abs(v-b[i]),0)/a.length;return[f(d[0],d[1]),f(d[1],d[2]),f(d[0],d[2])].map(v=>+v.toFixed(1))},shots);
  expect(shots.length===3&&Math.min(...gap)>4,`${vp}: 부품 세 가지의 작은 사진이 서로 다름 (평균 차이 ${gap})`)}
},
N2:async({open,expect})=>{
 for(const id of ['lamps','shelf','parts']){const {page}=await open('mobile');await page.locator(`.top nav a[href="#${id}"]`).tap({timeout:2500}).catch(()=>{});await wait(page,300);await settle(page);const y=await page.evaluate(i=>document.getElementById(i).getBoundingClientRect().top,id);expect(Math.abs(y)<=80,`모바일 메뉴로 ${id} 이동 (${Math.round(y)})`)
  await page.mouse.move(195,400);await page.mouse.wheel(0,-60);await wait(page,600);expect(await page.locator('.top nav').isVisible(),`${id}에서 위로 굴리면 메뉴가 다시 보임`)}
},
N3:async({open,expect})=>{
 const {page}=await open('desktop');for(const b of await page.locator('.lm').all())await b.click();expect((await page.textContent('#watt'))==='모두 꺼짐','하나씩 모두 끔');
 await page.click('.top [data-switch]');await page.click('.top [data-switch]');expect((await page.textContent('#watt')).includes('4개 켜짐, 모두 22W'),'전체를 껐다 켜면 선반도 켜짐: '+await page.textContent('#watt'));
 await page.click('.lm[data-l=disc]');await page.click('.top [data-switch]');await page.click('.top [data-switch]');expect((await page.textContent('#watt')).includes('3개 켜짐'),'일부만 끈 선택은 껐다 켜도 남음');
},
// 2차 리뷰의 작은 지적
'2R1':async({open,expect})=>{
 for(const vp of ['desktop','mobile'])for(const name of ['(주)한국건축조명디자인연구소','InternationalLightingLaboratorySeoul','한지우']){const {page}=await open(vp);await seed(page,{'ondo-cart':JSON.stringify([{id:'dome',f:'스틸',n:1}])});
  await page.click('#bag');await page.click('[data-order]');await page.fill('#order [name=name]',name);await page.fill('#order [name=addr]','포천시 이동면 화동로 12');await page.click('#order .solid');await wait(page,600);
  const m=await page.evaluate(()=>{const C=document.querySelector('#cart'),p=C.querySelector('.empty p'),r=document.createRange();r.selectNodeContents(p);return{over:C.scrollWidth-C.clientWidth,right:Math.max(...[...r.getClientRects()].map(x=>x.right))-C.getBoundingClientRect().right,text:p.textContent}});
  expect(m.text.includes(name)&&m.over<=0&&m.right<=0,`${vp} ${name}: 이름이 장바구니 안에 다 보임 (가로 넘침 ${m.over}, 오른쪽 끝 ${Math.round(m.right)})`)}
},
'2R2':async({open,expect})=>{
 for(const vp of ['desktop','mobile']){const {page}=await open(vp);await seed(page,{'ondo-cart':JSON.stringify([{id:'dome',f:'스틸',n:1},...['shade','stem','base'].map(x=>({id:'part-'+x,f:'',n:1}))])});
  await page.evaluate(()=>document.querySelector('[data-switch]').click());await wait(page,900);await page.click('#bag');await wait(page,700);
  const at=async()=>{const b=await page.evaluate(()=>[...document.querySelectorAll('.ci>.ph')].map(e=>{const r=e.getBoundingClientRect();return[r.left+5,r.top+5]}));return(await pixels(page,b)).map(c=>Math.round(lum(c)))};
  const [lamp,...parts]=await at();expect(parts.length===3&&parts.every(v=>v<lamp+20),`${vp} 꺼짐: 부품 칸 바탕도 조명 사진만큼 어두움 (조명 ${lamp}, 부품 ${parts})`);
  const dim=await page.evaluate(()=>{const r=document.querySelectorAll('.ci>.ph')[3].getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]});const [mid]=await pixels(page,[dim]);expect(Math.abs(lum(mid)-parts[2])>8,`${vp} 꺼짐: 받침이 바탕에 묻히지 않음 (${Math.round(lum(mid))}, 바탕 ${parts[2]})`)}
},
'2R3':async({open,expect})=>{
 const {page}=await open('mobile');const nav=()=>page.evaluate(()=>+getComputedStyle(document.querySelector('.top nav')).opacity*(getComputedStyle(document.querySelector('.top nav')).visibility==='visible'?1:0));
 await page.evaluate(()=>scrollTo({top:1200,behavior:'instant'}));await wait(page,600);expect(await nav()===0,'아래로 굴리면 메뉴가 숨음');
 const under=await page.evaluate(()=>!!document.elementFromPoint(34,74)?.closest('.top nav'));expect(!under,'숨은 메뉴가 눌리지 않음');
 await page.focus('.mark');for(const want of ['조명','크기','부품']){await page.keyboard.press('Tab');await wait(page,350);const got=await page.evaluate(()=>document.activeElement.textContent.trim());expect(got===want&&await nav()===1,`탭으로 ${want} 링크에 닿고 메뉴가 보임 (포커스 ${got}, 보임 ${await nav()})`)}
 await page.keyboard.press('Tab');await wait(page,350);expect((await page.evaluate(()=>document.activeElement.textContent.trim()))==='불 끄기'&&await nav()===0,'메뉴를 지나면 다시 숨음');
 await page.keyboard.press('Shift+Tab');await page.keyboard.press('Enter');await wait(page,300);await settle(page);const y=await page.evaluate(()=>document.querySelector('#parts').getBoundingClientRect().top);expect(Math.abs(y)<80,`엔터로 부품 구역 이동 (${Math.round(y)})`);
 await page.evaluate(()=>document.activeElement.blur());await page.mouse.move(195,400);await page.mouse.wheel(0,300);await wait(page,600);const down=await nav();await page.mouse.wheel(0,-60);await wait(page,600);expect(down===0&&await nav()===1,'아래로 숨고 위로 굴리면 보임');
},
'2R4':async({open,expect})=>{
 for(const vp of ['desktop','mobile']){const {page}=await open(vp);const Y=()=>page.evaluate(()=>Math.round(scrollY)),roll=async()=>{const a=await Y();await page.mouse.move(vp==='desktop'?200:195,450);await page.mouse.wheel(0,400);await wait(page,600);return await Y()-a};
  await page.evaluate(()=>scrollTo({top:500,behavior:'instant'}));await wait(page,300);await page.evaluate(()=>document.querySelector('#bag').click());await wait(page,600);const at=await Y();
  const d=await roll();expect(at===500&&d===0,`${vp}: 장바구니가 열린 동안 뒤 본문이 멈춤 (${at}, 움직임 ${d})`);
  await page.click('#cclose');const e=await roll();expect(e>200,`${vp}: 닫으면 다시 굴러감 (${e})`);
  await page.evaluate(()=>document.querySelector('#bag').click());await page.keyboard.press('Escape');await wait(page,300);const x=await roll();expect(x>200,`${vp}: Esc로 닫아도 굴러감 (${x})`);
  await page.evaluate(()=>document.querySelector('.l-dome').click());await page.waitForSelector('#detail[open]');await wait(page,900);await page.click('#dform .solid');await page.waitForSelector('#cart[open]');await page.click('#cclose');await page.evaluate(()=>{document.querySelector('#detail').scrollTop=1e6});const z=await roll();expect(z===0,`${vp}: 상세 위 장바구니만 닫으면 본문은 계속 멈춤 (${z})`);
  await page.click('#dclose');await page.waitForSelector('#detail:not([open])',{state:'attached'});await wait(page,900);const g=await Y();await page.mouse.move(195,450);await page.mouse.wheel(0,-300);await wait(page,600);expect(await Y()!==g,`${vp}: 상세까지 닫으면 굴러감`);
  await page.evaluate(()=>{document.querySelector('#bag').click();document.querySelector('.rm').click();document.querySelector('[data-go]').click()});await wait(page,300);await settle(page);const l=await page.evaluate(()=>document.querySelector('#lamps').getBoundingClientRect().top);expect(Math.abs(l)<80,`${vp}: 조명 보기를 누르면 조명 구역으로 감 (${Math.round(l)})`)}
},
// 3차 리뷰의 작은 지적
'3R1':async({open,expect})=>{
 for(const vp of ['desktop','mobile']){const {page}=await open(vp,{reducedMotion:'reduce'});await page.addScriptTag({path:import.meta.dirname+'/../../node_modules/axe-core/axe.min.js'});
  const check=async m=>{const v=await page.evaluate(async()=>(await axe.run(document,{runOnly:{type:'rule',values:['label-content-name-mismatch','heading-order','button-name','link-name','label','aria-valid-attr-value']},rules:{'label-content-name-mismatch':{enabled:true}}})).violations.map(v=>v.id+' '+v.nodes.map(n=>n.target.join(' ')).join(', ')));expect(!v.length,`${vp} ${m}: 이름과 제목 순서 (${v.join(' ; ')})`)};
  await check('첫 화면');await page.evaluate(()=>document.querySelector('.l-dome').click());await page.waitForSelector('#detail[open]');await check('상세');
  await page.click('#dform .solid');await page.waitForSelector('#cart[open]');await check('장바구니');expect((await page.textContent('#bag')).replace(/\s+/g,' ').trim()==='장바구니 1',`${vp}: 버튼에 담은 개수가 보임`);
  await page.click('[data-order]');await check('주문서');await page.fill('#order [name=name]','한지우');await page.fill('#order [name=addr]','포천시 이동면 화동로 12');await page.click('#order .solid');await check('주문 완료')}
},
'3R2':async({open,expect})=>{
 for(const vp of ['desktop','mobile']){const {page}=await open(vp);await seed(page,{'ondo-cart':JSON.stringify([{id:'dome',f:'스틸',n:1}])});await page.click('#bag');await page.click('[data-order]');
  const st=()=>page.evaluate(()=>{const f=document.querySelector('#order');return{err:f.querySelector('.err').textContent,bad:[...f.querySelectorAll('[aria-invalid=true]')].map(e=>e.name).join()}}),name='#order [name=name]',addr='#order [name=addr]',plus=()=>page.click('[data-i="0"][data-n="1"]');
  await page.click('#order .solid');let s=await st();expect(s.err.includes('이름')&&s.bad==='name',`${vp}: 이름 없으면 안내`);
  await page.fill(name,'  ');s=await st();expect(s.err.includes('이름'),`${vp}: 빈칸만 적으면 안내가 남음`);
  await page.fill(name,'한지우');s=await st();expect(!s.err&&!s.bad,`${vp}: 이름을 적으면 안내가 사라짐 (${s.err})`);
  await page.fill(addr,'포천시이동');await page.click('#order .solid');s=await st();expect(s.err.includes('번지')&&s.bad==='addr',`${vp}: 다섯 글자 주소는 안내`);
  await plus();s=await st();expect(s.err.includes('번지')&&s.bad==='addr',`${vp}: 주소가 아직 짧으면 수량을 바꿔도 안내가 남음`);
  await page.fill(addr,'포천시 이동면 화동로 12');s=await st();expect(!s.err&&!s.bad,`${vp}: 주소를 고치면 안내가 사라짐 (${s.err})`);
  await plus();s=await st();expect(!s.err&&!s.bad,`${vp}: 고친 뒤 수량을 바꿔도 안내가 없음 (${s.err})`);
  await page.click('#order .solid');expect((await page.textContent('#ono')).includes('1,260,000원'),`${vp}: 그대로 주문이 끝남`);
  // 같은 원인: 상세 창의 다섯 개 안내
  await seed(page,{'ondo-cart':JSON.stringify([{id:'dome',f:'스틸',n:5}])});await page.evaluate(()=>document.querySelector('.l-dome').click());await page.waitForSelector('#detail[open]');await wait(page,900);
  await page.click('#dform .solid');expect((await page.textContent('#dmsg')).includes('같은 마감'),`${vp}: 같은 마감 여섯 개째는 안내`);await page.locator('#fin label',{hasText:'황동'}).click();const d=await page.textContent('#dmsg');expect(!d,`${vp}: 다른 마감을 고르면 안내가 사라짐 (${d})`)}
},
'3R3':async({open,expect})=>{
 for(const vp of ['desktop','mobile'])for(const k of [2700,3800,5000]){const {page}=await open(vp);await seed(page,{'ondo-k':String(k)});
  for(const off of [0,1]){if(off)await page.click('.plate');await wait(page,1300);
   const g=await page.evaluate(()=>{const d=document.querySelector('.dial').getBoundingClientRect(),n=document.querySelector('#knob').getBoundingClientRect(),a=(+document.querySelector('#knob').getAttribute('aria-valuenow')-2700)/2300*270-135;const at=(b,deg,r)=>[b.left+b.width/2+Math.sin(deg*Math.PI/180)*r,b.top+b.height/2-Math.cos(deg*Math.PI/180)*r];return{바늘:at(n,a,n.width/2-19),눈금:at(d,-135,d.width*.44),'끝 눈금':at(d,135,d.width*.44)}});
   for(const name in g){const [x,y]=g[name],pts=[];for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++)pts.push([x+i,y+j]);
    const L=(await pixels(page,pts)).map(c=>{const [r,g,b]=c.map(v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b}),c=(Math.max(...L)+.05)/(Math.min(...L)+.05);expect(c>=3,`${vp} ${k}K ${off?'꺼짐':'켜짐'}: ${name}이 또렷함 (대비 ${c.toFixed(1)})`)}}}
}}
