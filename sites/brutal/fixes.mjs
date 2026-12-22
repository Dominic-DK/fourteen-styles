// 리뷰 지적을 재현하는 시험. node tools/verify.mjs fix brutal [P38]
const num=t=>+t.replace(/\D/g,''),cartOpen=p=>p.locator('[data-cart]:visible').click(),cartClose=p=>p.click('#cart [data-close]');
const add=(p,id)=>p.click(`#grid [data-add="${id}"]`);
const order=async(p,ids,name)=>{for(const i of ids)await add(p,i);await cartOpen(p);await p.fill('#on',name);await p.click('#of button')};
const slips=p=>p.locator('#cart .slip').allTextContents();
const bid=async(p,v)=>{await p.fill('#won',String(v));await p.click('#call')};
const card=(p,id)=>p.locator(`#grid [data-b="${id}"]`);
const over=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left);

export default {
P38:async({open,expect})=>{for(const vp of ['desktop','mobile']){const{page}=await open(vp);
 await order(page,['cat'],'김철수');let s=await slips(page);expect(s.length===1&&s[0].includes('김철수')&&s[0].includes('9,500원'),`${vp} 첫 주문 전표: ${s}`);await cartClose(page);
 await order(page,['sock'],'이영희');s=await slips(page);expect(s.length===2,`${vp} 주문마다 전표가 따로: ${s.length}장`);
 const a=s.find(t=>t.includes('김철수'))||'',b=s.find(t=>t.includes('이영희'))||'';
 expect(a.includes('9,500원')&&a.includes('고양이가 사장이다')&&!a.includes('용감한 양말'),`${vp} 첫 주문자와 금액이 그대로: ${a}`);
 expect(b.includes('6,900원')&&b.includes('1권')&&b.includes('용감한 양말')&&!b.includes('고양이'),`${vp} 둘째 주문은 자기 책과 금액만: ${b}`);
 expect(!s.join().includes('16,400원'),`${vp} 두 주문이 합산되지 않음`);
 await page.reload();await cartOpen(page);s=await slips(page);expect(s.length===2&&s.join().includes('김철수')&&s.join().includes('이영희'),`${vp} 새로 열어도 두 전표 유지`);
 await page.locator('#cart .slip',{hasText:'이영희'}).locator('[data-cancel]').click();s=await slips(page);expect(s.length===1&&s[0].includes('김철수'),`${vp} 한 건만 취소됨: ${s}`);
 await cartClose(page);expect(await card(page,'sock').locator('[data-add]').count()===1&&await card(page,'cat').locator('.sold').count()===1,`${vp} 취소한 책만 다시 살 수 있음`)}
 // 전에 저장된 한 장짜리 전표도 살아 있어야 한다
 const{page}=await open('desktop');await page.evaluate(()=>localStorage.setItem('nanri',JSON.stringify({cart:[],deal:{},order:{no:'12345',name:'박보관',ids:['bus'],sum:7500},sell:null})));await page.reload();await cartOpen(page);const s=await slips(page);expect(s.length===1&&s[0].includes('박보관')&&s[0].includes('7,500원'),'예전에 저장한 주문이 남음: '+s)},

P39:async({open,expect})=>{for(const vp of ['desktop','mobile']){const{page}=await open(vp);
 await add(page,'worm');await page.click('#grid [data-hag="worm"]');for(const v of [7000,7200,7400,7600])await bid(page,v);
 const ask=num(await page.textContent('.ptag'));expect(ask===8200&&await page.locator('#call').isDisabled(),`${vp} 주인이 8,200원에서 돌아앉음: ${ask}`);
 expect((await page.textContent('#take')).includes('8,200원'),`${vp} 담은 책에도 내린 값을 쓸 단추: ${await page.textContent('#take')}`);
 await page.click('#take');if(!await page.locator('#cart').evaluate(d=>d.open))await cartOpen(page);
 const c=await page.textContent('#csum');expect(num(c)===11200,`${vp} 장바구니 합계가 8,200원 기준: ${c}`);expect(await page.locator('#cart [data-rm]').count()===1,`${vp} 책이 한 권 그대로`);await cartClose(page);
 await page.reload();expect((await card(page,'worm').locator('.pr strong').textContent())==='8,200원',`${vp} 새로 열어도 깎은 값 유지`)}
 {const{page}=await open('desktop');await page.click('#grid [data-hag="fridge"]');await bid(page,9000);
 expect(await card(page,'fridge').locator('.pr s').count()===0,'정가를 불러도 취소선이 없음');expect(await card(page,'fridge').locator('[data-hag]').count()===1,'깎기 단추가 남음');
 expect(await page.locator('#call').isEnabled()&&(await page.textContent('#werr')).includes('9,000원'),'정가라고 알려 주고 흥정은 이어짐: '+await page.textContent('#werr'));
 await bid(page,7400);expect(await card(page,'fridge').locator('.pr s').count()===1&&(await card(page,'fridge').locator('.pr strong').textContent())==='7,400원','이어서 깎으면 깎인 값');
 // 내린 값 그대로 부르면 성사
 await page.selectOption('#pick','worm');await bid(page,7000);const a=num(await page.textContent('.ptag'));await bid(page,a);expect(num(await card(page,'worm').locator('.pr strong').textContent())===a,'주인이 내린 값을 받아들이면 그 값으로 성사')}
 {const{page}=await open('desktop');await page.evaluate(()=>localStorage.setItem('nanri',JSON.stringify({cart:[],deal:{fridge:9000}})));await page.reload();expect(await card(page,'fridge').locator('.pr s').count()===0&&await card(page,'fridge').locator('[data-hag]').count()===1,'전에 정가로 굳은 책도 풀림')}},

P40:async({open,expect})=>{for(const vp of ['desktop','mobile']){const{page}=await open(vp);const lab=(b,t)=>page.locator(`${b} label`,{hasText:t}).click(),total=async()=>{await page.waitForTimeout(450);return page.textContent('#tot')};
 await page.fill('#st','옥상 일기');await page.fill('#sp','20000');await lab('#sg','만화');await page.fill('#sy','1980');await lab('#ss','새것 같음');for(const t of ['초판','저자 서명','낙서'])await lab('#sf',t);
 const v=await total();expect(v==='20,100원',`${vp} 매긴 값: ${v}`);await page.click('#sbtn');expect((await page.textContent('#sdone')).includes('20,100원')&&await page.locator('#sell .stamp').isVisible(),`${vp} 접수됨`);
 await page.fill('#sp','1000');await lab('#ss','물 먹음');const t=await total(),r=await page.locator('.rcpt').innerText();
 expect(t==='500원',`${vp} 새로 매긴 값: ${t}`);expect(!r.includes('20,100원'),`${vp} 한 전표에 두 금액이 없음: ${r.replace(/\s+/g,' ')}`);
 expect(await page.locator('.rcpt .stamp').count()===0,`${vp} 바뀐 값에 접수 도장이 없음`);
 const d=await page.locator('#sdone').innerText();expect(d.includes('옥상 일기')&&d.includes('20,100원')&&d.includes('접수'),`${vp} 접수한 내역은 따로 그대로: ${d.replace(/\s+/g,' ')}`);
 await page.reload();const r2=await page.locator('.rcpt').innerText();expect(!r2.includes('20,100원')&&await page.locator('.rcpt .stamp').count()===0&&(await page.textContent('#sdone')).includes('20,100원'),`${vp} 새로 열어도 섞이지 않음`);
 await page.fill('#st','둘째 책');await page.click('#sbtn');const two=await page.textContent('#sdone');expect(two.includes('옥상 일기')&&two.includes('둘째 책'),`${vp} 다른 책도 접수: ${two}`);
 const cov=await page.evaluate(()=>[...document.querySelectorAll('#sdone .stamp')].map(m=>{const a=m.getBoundingClientRect(),box=m.parentNode;return[...box.querySelectorAll('p:not(.stamp),button')].some(e=>{const g=document.createRange();g.selectNodeContents(e);return[...g.getClientRects()].some(q=>q.left<a.right&&q.right>a.left&&q.top<a.bottom&&q.bottom>a.top)})}));expect(cov.length===2&&!cov.includes(true),`${vp} 도장이 글을 가리지 않음: ${cov}`);
 await page.locator('#sdone button').first().click();const one=await page.textContent('#sdone');expect(one.includes('옥상 일기')!==one.includes('둘째 책'),`${vp} 한 건만 취소: ${one}`);
 await page.locator('#sdone button').first().click();expect(await page.locator('#sell .stamp').count()===0&&await page.locator('#sbtn').isVisible(),`${vp} 모두 취소하면 도장도 사라짐`)}
 const{page}=await open('desktop');await page.evaluate(()=>localStorage.setItem('nanri',JSON.stringify({cart:[],deal:{},order:null,sell:{t:'옛 접수',v:4200,no:'7777'}})));await page.reload();expect((await page.textContent('#sdone')).includes('옛 접수'),'예전에 저장한 접수가 남음')},

P41:async({open,expect})=>{for(const vp of ['desktop','mobile']){const{page}=await open(vp,{reducedMotion:'reduce'});
 const rope=()=>page.evaluate(()=>{const e=document.querySelector('#rope');e.scrollIntoView({block:'center',behavior:'instant'});const box=e.getBoundingClientRect();return[...e.querySelectorAll('span')].map(s=>{const r=s.getBoundingClientRect(),see=[.1,.5,.9].every(k=>s.contains(document.elementFromPoint(r.x+r.width*k,r.y+r.height/2)));return{t:s.textContent,see,left:r.left,right:r.right,inn:r.left>=box.left-2&&r.right<=box.right+2}})});
 for(const [id,bids] of [['fridge',[7400]],['worm',[7000,7200,7400,7600]],['sock',[3000]],['moon',[100]]]){await page.selectOption('#pick',id);let a=await rope();expect(a.every(x=>x.see&&x.inn),`${vp} ${id} 시작 배지가 보임: ${JSON.stringify(a)}`);
  for(const v of bids){await bid(page,v);a=await rope();expect(a.every(x=>x.see&&x.inn)&&(a.length<2||over(a[0],a[1])<=1),`${vp} ${id} ${v}원 뒤 배지가 겹치지 않음: ${a.map(x=>`${x.t} ${Math.round(x.left)}-${Math.round(x.right)}`)}`)}
  if(await page.locator('#call').textContent()==='흥정 끝')expect(a.some(x=>x.t.includes('합의')&&x.see),`${vp} ${id} 합의 배지가 보임`)}
 expect((await page.locator('#grid .pr s').count())>=2,`${vp} 합의까지 간 책이 있음`);
 // 글자의 실제 윤곽 상자 안에 스티커가 들어오는지 잰다
 await page.locator('#sf label',{hasText:'초판'}).click();await page.evaluate(()=>document.fonts.ready);
 for(const t of ['가나다라마바사아자차카타파하','가나다라마바사','뷁뷁뷁뷁뷁뷁','책','ABCDEFGHIJKLMN']){await page.fill('#st',t);const n=await page.evaluate(()=>{const s=document.querySelector('#mybook'),T=[...s.querySelectorAll('text')],st=T.find(x=>x.textContent==='초판'),p=st.parentNode.querySelector('path'),b=p.getBBox(),h=3.5,inv=p.getScreenCTM().inverse(),cx=document.createElement('canvas').getContext('2d');let hit=0;
  for(const x of T){if(x===st)continue;const f=+x.getAttribute('font-size');cx.font=`${f}px ${getComputedStyle(x).fontFamily}`;const m=cx.measureText(x.textContent),X=+x.getAttribute('x'),Y=+x.getAttribute('y'),M=x.getScreenCTM();for(let i=X-m.actualBoundingBoxLeft;i<=X+m.actualBoundingBoxRight;i+=2)for(let j=Y-m.actualBoundingBoxAscent;j<=Y+m.actualBoundingBoxDescent;j+=2){const q=new DOMPoint(i,j).matrixTransform(M).matrixTransform(inv);if(q.x>b.x-h&&q.x<b.x+b.width+h&&q.y>b.y-h&&q.y<b.y+b.height+h)hit++}}return hit});expect(n===0,`${vp} '${t}' 제목을 초판 스티커가 가리지 않음: 겹친 점 ${n}`)}}},

N1:async({open,expect})=>{for(const o of [{},{reducedMotion:'reduce'}])for(const vp of ['desktop','mobile']){const{page}=await open(vp,o),k=vp+(o.reducedMotion?' 움직임 줄임':'');await page.waitForSelector('#pit[data-rest]',{timeout:9000,state:'attached'});
 const hid=await page.evaluate(m=>{const lid=m?document.querySelector('.sign').getBoundingClientRect().bottom:document.querySelector('.hero').getBoundingClientRect().top;return[...document.querySelectorAll('button.bd')].filter(b=>b.getBoundingClientRect().top<lid-3).map(b=>`${b.getAttribute('aria-label')} ${Math.round(b.getBoundingClientRect().top-lid)}`)},vp==='mobile');expect(!hid.length,`${k} 가려지거나 잘린 책: ${hid}`);
 if(o.reducedMotion)continue;const n0=await page.evaluate(()=>document.querySelector('#pit').childNodes.length);
 // 겹치게 끌어다 놓은 책이 위에 그려진다
 const b=page.locator('#pit button.bd').first(),c=page.locator('#pit button.bd').nth(5);const A=await b.boundingBox(),C=await c.boundingBox();
 await page.mouse.move(A.x+A.width/2,A.y+A.height/2);await page.mouse.down();await page.mouse.move(C.x+C.width/2,C.y+C.height/2,{steps:20});await page.waitForTimeout(350);await page.mouse.up();
 const z=await page.evaluate(()=>{const v=[...document.querySelectorAll('#pit .bd')],o=v.map((e,i)=>[+getComputedStyle(e).zIndex||0,i]);const m=o.reduce((a,b)=>b[0]>a[0]||b[0]===a[0]&&b[1]>a[1]?b:a);return m[1]});const first=await b.evaluate(e=>[...document.querySelectorAll('#pit .bd')].indexOf(e));
 expect(z===first,`${k} 마지막에 집은 책이 맨 위: ${z}`);expect(await page.evaluate(()=>document.querySelector('#pit').childNodes.length)===n0,`${k} 빈 노드가 쌓이지 않음`)}},

N2:async({open,expect})=>{const{page}=await open('mobile');const r=await page.evaluate(()=>[...document.querySelectorAll('#tabs label')].map(l=>{const b=l.getBoundingClientRect();return{t:l.textContent,l:b.left,r:b.right,w:b.width}}));expect(r.every(x=>x.l>=0&&x.r<=390.5),'모든 갈래가 화면 안: '+r.map(x=>`${x.t} ${Math.round(x.r)}`));expect(r.every(x=>x.w>=40),'갈래 누르는 폭');
 await order(page,['cat'],'한지우');await cartClose(page);const lum=await card(page,'cat').evaluate(li=>{const L=c=>{const v=c.match(/[\d.]+/g).slice(0,3).map(x=>{x/=255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4});return .2126*v[0]+.7152*v[1]+.0722*v[2]};const a=L(getComputedStyle(li.querySelector('.sold')).backgroundColor),b=L(getComputedStyle(li.querySelector('.tx')).backgroundColor);return(Math.max(a,b)+.05)/(Math.min(a,b)+.05)});expect(lum>=3,'주문한 책 표시가 카드와 구분됨: '+lum.toFixed(2));
 await page.selectOption('#pick','fridge');await page.fill('#won','200');await page.click('[data-w="-500"]');const d=num(await page.inputValue('#won'));expect(d>0&&d<=200,'내리기 단추가 값을 올리지 않음: '+d);
 await page.fill('#won','5000');await page.click('[data-w="500"]');expect(num(await page.inputValue('#won'))===5500,'올리기는 500원씩');
 await bid(page,'5000abc');expect((await page.textContent('#werr')).includes('숫자')&&(await page.textContent('#call')).includes('4번'),'숫자가 아닌 글이 섞이면 안내하고 횟수를 쓰지 않음: '+await page.textContent('#call'));
 await bid(page,'5,000원');expect((await page.textContent('#call')).includes('3번'),'쉼표와 원은 받아 줌')},

'2R1':async({open,expect})=>{for(const [w,h] of [[1440,900],[1120,900],[1101,900],[1920,1080],[900,900],[761,900],[390,844],[320,700]]){const{page,ctx}=await open(w<761?'mobile':'desktop',{viewport:{width:w,height:h}});
 await page.fill('#sp','200000');await page.fill('#sy','1970');for(const t of ['만화','새것 같음','초판','저자 서명'])await page.locator('#sf label',{hasText:t}).click();await page.waitForTimeout(450);
 const r=await page.evaluate(()=>{const e=document.querySelector('#tot'),g=document.createRange();g.selectNodeContents(e);return{t:e.textContent,over:Math.round(g.getBoundingClientRect().right-e.parentNode.getBoundingClientRect().right),sw:e.scrollWidth-e.clientWidth}});expect(r.t==='287,800원'&&r.over<=0&&r.sw<=0,`${w}px 가장 큰 값이 전표 안: ${JSON.stringify(r)}`);await ctx.close()}},

'2R2':async({open,expect})=>{for(const vp of ['desktop','mobile']){const{page}=await open(vp);for(const first of [0,1]){if(first)await page.locator('#sf label',{hasText:'초판'}).click();
 for(const t of ['WWW','WWWWWW','WWWWWWWWWWWWWW','MMMMMMMMMMMMMM','@@@@@@@','가나다라마바사아자차카타파하','뷁뷁뷁','책']){await page.fill('#st',t);await page.waitForTimeout(250);await page.evaluate(()=>document.fonts.ready);
 const m=await page.evaluate(()=>{const cx=document.createElement('canvas').getContext('2d');return Math.max(...[...document.querySelectorAll('#mybook>text')].map(x=>{cx.font=`${getComputedStyle(x).fontSize} ${getComputedStyle(x).fontFamily}`;return +x.getAttribute('x')+cx.measureText(x.textContent).actualBoundingBoxRight}))});expect(m<=286,`${vp} '${t}' 글자가 표지 안(286 이하): ${m.toFixed(1)}`)}}}},

'2R3':async({open,expect})=>{for(const vp of ['desktop','mobile']){const{page}=await open(vp);const st=async(i,e)=>({m:(await page.textContent(e)).trim(),bad:await page.locator(i).getAttribute('aria-invalid')==='true'});
 const wrong=async()=>{await bid(page,20000);const a=await st('#won','#werr');expect(a.m&&a.bad,`${vp} 틀린 값에는 안내`)},clean=async w=>{const a=await st('#won','#werr');expect(!a.m&&!a.bad,`${vp} ${w} 오류가 사라짐: ${a.m} ${a.bad}`)};
 await wrong();await page.fill('#won','8500');await clean('값을 고치면');for(const d of ['-500','500']){await wrong();await page.click(`[data-w="${d}"]`);await clean(`${d} 단추를 누르면`)}
 await add(page,'cat');await cartOpen(page);await page.click('#of button');let o=await st('#on','#oerr');expect(o.m&&o.bad,`${vp} 빈 이름 안내`);await page.fill('#on','한지우');o=await st('#on','#oerr');expect(!o.m&&!o.bad,`${vp} 이름을 적으면 오류가 사라짐: ${o.m}`)}},

'2R4':async({open,expect})=>{const{page}=await open('desktop');const chk=async w=>{await page.waitForTimeout(400);const r=await page.evaluate(()=>({l:[...document.querySelectorAll('#lines dd')].map(d=>d.textContent),t:document.querySelector('#tot').textContent})),n=t=>(t.includes('−')?-1:1)*+t.replace(/\D/g,''),sum=r.l.reduce((a,t)=>a+n(t),0);expect(sum===n(r.t),`${w} 내역 합계가 드리는 값과 같음: ${r.l.join(' ')} = ${sum}, ${r.t}`);expect(!r.l.some(t=>n(t)===0),`${w} 0원 줄이 없음`)};
 await chk('기본값');const pick=t=>page.locator('#sf label',{hasText:t}).click();
 await page.fill('#sp','1000');await page.fill('#sy','1991');for(const t of ['여행','물 먹음','낙서'])await pick(t);await chk('최저가');expect((await page.textContent('#lines')).includes('최저'),'최저가를 보태면 이유가 적힘');
 await pick('낙서');for(const p of ['1000','12345','15000','33330','199990'])for(const g of ['소설','시','과학'])for(const c of ['새것 같음','많이 낡음','물 먹음'])for(const y of ['1970','2003','2026']){await page.fill('#sp',p);await page.fill('#sy',y);await pick(c);await page.locator('#sg label',{hasText:g}).click();const r=await page.evaluate(()=>[...document.querySelectorAll('#lines dd')].map(d=>d.textContent));if(p==='12345'||p==='1000'&&y==='2026')await chk(`${p} ${g} ${c} ${y}`)}},

P86:async({open,expect})=>{for(const vp of ['desktop','mobile']){const{page}=await open(vp,{reducedMotion:'reduce'});const ids=await page.locator('#pick option').evaluateAll(o=>o.map(x=>x.value));expect(ids.length===12,`${vp} 열두 권`);
 for(const id of ids){await page.selectOption('#pick',id);const n=await page.evaluate(()=>{const d=document.querySelector('#deskbook'),bk=d.querySelector('.bk');d.scrollIntoView({block:'center',behavior:'instant'});const r=bk.getBoundingClientRect(),cx=r.x+r.width/2,cy=r.y+r.height/2,a=7*Math.PI/180,W=bk.offsetWidth/2+3,H=bk.offsetHeight/2+3,s=document.querySelector('.scene').getBoundingClientRect();let hit=0,seen=0;
  for(let x=Math.max(1,s.left);x<Math.min(innerWidth,s.right);x+=6)for(let y=Math.max(70,s.top);y<Math.min(innerHeight-64,s.bottom);y+=6){if(!document.elementsFromPoint(x,y).some(e=>e.closest('#deskbook .cv')))continue;const u=(x-cx)*Math.cos(a)-(y-cy)*Math.sin(a),v=(x-cx)*Math.sin(a)+(y-cy)*Math.cos(a);if(Math.abs(u)>W||Math.abs(v)>H)hit++;else seen++}return{hit,seen}});expect(n.hit===0&&n.seen>20,`${vp} ${id} 표지 그림이 책 안에만 있음: 밖 ${n.hit}, 안 ${n.seen}`)}
 // 내 책 미리보기의 서명과 낙서도 표지를 벗어나지 않는다
 for(const t of ['저자 서명','낙서 있음'])await page.locator('#sf label',{hasText:t}).click();for(const c of ['새것 같음','읽은 티','많이 낡음','물 먹음']){await page.locator('#ss label',{hasText:c}).click();const o=await page.evaluate(()=>[...document.querySelectorAll('#mybook path')].filter(p=>p.getAttribute('fill')==='none').map(p=>{const b=p.getBBox();return[b.x,b.y,b.x+b.width,b.y+b.height].map(Math.round)}).filter(b=>b[0]<30||b[1]<24||b[2]>290||b[3]>424));expect(!o.length,`${vp} ${c} 내 책에 그은 선이 표지 안: ${JSON.stringify(o)}`)}}},

P87:async({open,expect})=>{for(const vp of ['desktop','mobile']){const{page}=await open(vp);const st=async()=>({v:await page.inputValue('#won'),off:await page.locator('#won').isDisabled(),call:await page.textContent('#call'),say:await page.textContent('#say'),tag:await page.textContent('.ptag'),rope:await page.textContent('#rope')});
 await order(page,['ramen'],'한지우');await cartClose(page);await page.selectOption('#pick','fridge');await page.fill('#won','99999');await page.selectOption('#pick','ramen');let a=await st();
 expect(a.off&&a.say.includes('벌써 주문')&&!a.call.includes('남음')&&num(a.v)===7800&&num(a.tag)===7800&&!a.rope.includes('0원'),`${vp} 주문한 책: ${JSON.stringify(a)}`);
 await page.selectOption('#pick','bus');await bid(page,1000);await bid(page,1000);const end=await st(),ask=num(end.tag);expect(end.off&&num(end.v)===ask,`${vp} 돌아앉은 직후 칸은 주인의 마지막 값: ${JSON.stringify(end)}`);
 await page.selectOption('#pick','fist');a=await st();expect(!a.off&&num(a.v)<=9800&&a.call.includes('4번'),`${vp} 새 책은 다시 부를 수 있음: ${JSON.stringify(a)}`);
 await page.selectOption('#pick','bus');a=await st();expect(a.off&&num(a.v)===ask&&num(a.tag)===ask&&a.call.includes('돌아앉음'),`${vp} 돌아앉은 책으로 돌아옴: ${JSON.stringify(a)}`);
 // 깎아 두고 정가로 주문한 책, 깎은 값에 주문한 책
 await page.selectOption('#pick','worm');await bid(page,7000);await order(page,['worm'],'한지우');await cartClose(page);a=await st();expect(num(a.v)===11000&&num(a.tag)===11000&&!a.call.includes('남음'),`${vp} 정가로 주문한 책은 정가: ${JSON.stringify(a)}`);
 await page.selectOption('#pick','fridge');await bid(page,7400);await page.click('#take');await cartOpen(page);await page.fill('#on','한지우');await page.click('#of button');await cartClose(page);a=await st();expect(num(a.v)===7400&&num(a.tag)===7400&&a.off&&await page.locator('#take').isHidden(),`${vp} 깎아서 주문한 책: ${JSON.stringify(a)}`);
 // 목록에서 담고 빼도 흥정 단추 문구가 맞는다
 await page.selectOption('#pick','cat');await add(page,'cat');expect((await page.textContent('#take'))==='장바구니 보기',`${vp} 목록에서 담으면 흥정 단추도 바뀜: ${await page.textContent('#take')}`);await add(page,'cat');expect((await page.textContent('#take')).includes('담기'),`${vp} 빼면 되돌아옴: ${await page.textContent('#take')}`)}},

'3R1':async({open,expect})=>{const{page}=await open('desktop');const done=async()=>(await page.textContent('#call'))==='흥정 끝',say=()=>page.textContent('#say');
 await page.selectOption('#pick','fridge');for(const v of [6500,6000,6000])await bid(page,v);expect((await page.textContent('#call')).includes('1번'),'한 번 남음: '+await page.textContent('#call'));await bid(page,5600);expect(!await done()&&(await say()).includes('그만'),'마지막 차례에도 거꾸로 부르면 받지 않음: '+await say());
 // 끝까지 올려 부른 손님에게는 마지막 차례에 최저가 위면 판다
 await page.selectOption('#pick','worm');for(const v of [7000,7200,7400])await bid(page,v);await bid(page,8000);expect(await done(),'올려 부르면 마지막 차례에 성사: '+await say());
 // 같은 값을 되풀이한 것은 거꾸로 간 것이 아니다
 await page.selectOption('#pick','fist');await bid(page,6900-600);await bid(page,6900-600);expect(!(await say()).includes('거꾸로'),'같은 값에는 거꾸로라고 하지 않음: '+await say())},
};
