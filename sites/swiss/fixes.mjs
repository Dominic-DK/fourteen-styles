import fs from 'node:fs';
// 그림(PNG 또는 SVG)을 600×848로 펼쳐, 글자 구역에서 바탕색이 아닌 점이 닿은 오른쪽 끝과 아래 끝을 잰다
const ink=(page,src,top)=>page.evaluate(async([src,top])=>{const im=new Image();im.src=src;await im.decode();const c=document.createElement('canvas');c.width=600;c.height=848;const x=c.getContext('2d');x.drawImage(im,0,0,600,848);
 const p=x.getImageData(0,0,600,848).data,at=(i,j)=>[0,1,2].map(k=>p[(j*600+i)*4+k]),bg=at(4,Math.min(840,Math.ceil(top)+6));let r=0,b=0,n=0;
 for(let j=Math.ceil(top)+4;j<846;j++)for(let i=2;i<598;i++)if(at(i,j).some((v,k)=>Math.abs(v-bg[k])>60)){n++;r=Math.max(r,i);b=Math.max(b,j)}return{r,b,n}},[src,top]);
const over=p=>p.evaluate(()=>Math.max(document.documentElement.scrollWidth,innerWidth)-screen.width);
// SVG 상자가 아니라 실제로 그려진 종이(viewBox)의 화면 자리
const paper=p=>p.evaluate(()=>{const m=document.querySelector('#poster').getScreenCTM();return{x:m.e,y:m.f,width:600*m.a,height:848*m.d}});
const book=async(page,title,name)=>{await page.locator('#prog').selectOption({label:title});await page.fill('#name',name);await page.click('.go')};

export default{
P19:async({open,expect})=>{const {page}=await open('desktop',{viewport:{width:1440,height:1400},deviceScaleFactor:2,reducedMotion:'reduce'});await page.locator('#ang').fill('0');await page.evaluate(()=>document.querySelector('#poster').scrollIntoView({block:'end',behavior:'instant'}));
 for(const t of ['DESIGN MUSEUM','TYPOGRAPHY','WORLDWIDE','ㄱㄴㄷㄹㅁㅂㅅㅇ','W','g','Qjgpy','뷁','WWWWWWWWWWWWWW','🎨🎨🎨🎨🎨🎨🎨','👩‍👩‍👧‍👦 가족','한 칸 비워 두기']){
  await page.fill('#txt',t);await page.waitForTimeout(250);await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(80);
  const top=await page.evaluate(()=>+document.querySelectorAll('#poster > rect')[1].getAttribute('y'));
  const a=await ink(page,'data:image/png;base64,'+(await page.screenshot({clip:await paper(page)})).toString('base64'),top);
  expect(a.n>200&&a.r<=584&&a.b<=832,`화면 포스터의 '${t}'가 여백 안에 있어야 함 (오른쪽 ${a.r}/600, 아래 ${a.b}/848)`);
  const [d]=await Promise.all([page.waitForEvent('download'),page.click('#save')]);const f=fs.readFileSync(await d.path());
  const b=await ink(page,'data:image/svg+xml;base64,'+f.toString('base64'),top);
  expect(b.n>200&&b.r<=590&&b.b<=840,`저장한 파일의 '${t}'가 종이 안에 있어야 함 (오른쪽 ${b.r}/600, 아래 ${b.b}/848)`)}
},
P20:async({open,expect})=>{for(const width of [390,320]){const {page}=await open('mobile',{viewport:{width,height:844}});expect(await over(page)<=width-await page.evaluate(()=>screen.width)+1,`${width}: 가로 넘침 없음`);
 for(const [name,id] of [['프로그램','programme'],['포스터 짜기','lab'],['관람 예약','visit']]){const a=page.locator(`.top a[href="#${id}"]`);const v=await a.isVisible();expect(v,`${width}: '${name}' 이동이 보임`);if(!v)continue;
  const box=await a.boundingBox();expect(box.height>=40&&box.x>=0&&box.x+box.width<=width,`${width}: '${name}' 누르는 크기 ${Math.round(box.height)}px`);await a.tap();await page.waitForTimeout(1100);
  const y=await page.evaluate(id=>({h:document.querySelector(`#${id} h2`).getBoundingClientRect().top,bar:document.querySelector('.top').getBoundingClientRect().bottom}),id);expect(y.h>=y.bar-1&&y.h<600,`${width}: '${name}'을 누르면 제목이 막대 아래에 보임 (${Math.round(y.h)})`)}
 const g=page.locator('.gridsw');const v=await g.isVisible();expect(v,`${width}: 그리드 보기 스위치가 보임`);if(!v)continue;
 const op=()=>page.evaluate(()=>getComputedStyle(document.querySelector('.overlay')).opacity);await g.tap();await page.waitForTimeout(350);expect(await op()==='1','격자가 켜짐');await g.tap();await page.waitForTimeout(350);expect(await op()==='0','격자가 꺼짐')}
},
P21:async({open,expect})=>{for(const vp of ['desktop','mobile']){const {page}=await open(vp);
 for(const [title,count,last,months] of [['격자와 그 바깥',93,'4.25',['2월','3월','4월']],['시간표의 역사',32,'3.14',['3월']]]){await page.locator('#prog').selectOption({label:title});
  const next=page.getByRole('button',{name:'다음 주'}),prev=page.getByRole('button',{name:'이전 주'});if(!await next.isVisible().catch(()=>false)){expect(false,`${vp} ${title}: 다음 주로 넘기는 단추가 없음`);continue}
  const seen=new Set(),read=async()=>(await page.locator('#days label:has(input:enabled) b').allTextContents()).forEach(x=>seen.add(x));await read();
  for(let i=0;i<30&&await next.getAttribute('aria-disabled')!=='true';i++){await next.click();await read()}
  expect(seen.size===count&&seen.has(last),`${vp} ${title}: 휴관일을 뺀 ${count}일을 모두 고를 수 있음 (${seen.size}일)`);
  await page.locator('#days label',{hasText:last}).click();await page.locator('#times label',{hasText:'16:00'}).click();const [m,d]=last.split('.');expect((await page.textContent('#sum')).includes(`${m}월 ${d}일 16:00`),`${vp} ${title}: 마지막 날 선택 ${await page.textContent('#sum')}`);
  await page.fill('#name','한지우');await page.click('.go');expect((await page.textContent('#ticket')).includes(`${m}월 ${d}일 16:00`),`${vp} ${title}: 입장권에 마지막 날`);
  for(const k of months){await page.locator('#months').getByRole('button',{name:k,exact:true}).click();expect((await page.locator('#days b').first().textContent()).startsWith(parseInt(k)+'.'),`${vp} ${title}: ${k}로 바로 이동`)}
  for(let i=0;i<30&&await prev.getAttribute('aria-disabled')!=='true';i++)await prev.click();expect((await page.locator('#days b').first().textContent())===(count===93?'1.8':'2.6'),`${vp} ${title}: 개막 주로 되돌아감`)}
 await page.locator('#prog').selectOption({label:'공항 표지판을 읽는 법'});expect(!await page.getByRole('button',{name:'다음 주'}).isVisible(),'하루짜리 강연에는 넘기는 단추가 없음')}
},
P22:async({open,expect})=>{const {page}=await open('desktop');const T='공항 표지판을 읽는 법';await page.locator('#prog').selectOption({label:T});await page.click('.step button[data-d="1"]');await page.fill('#name','김철수');await page.click('.go');await page.reload();
 const form=()=>page.evaluate(()=>[document.querySelector('#prog').selectedOptions[0].text,document.querySelector('#n').value,document.querySelector('#name').value].join('/'));const tk=()=>page.textContent('#ticket');
 expect(await form()===`${T}/3/김철수`,'새로 열면 폼이 예약과 같음: '+await form());
 const same=async m=>{const t=await tk();expect(t.includes(T)&&t.includes('3명')&&t.includes('예약했습니다'),m+': 확정 입장권이 남아 있음');expect(await page.getByRole('button',{name:'예약 취소'}).isVisible(),m+': 예약 취소 단추가 남아 있음')};
 await page.click('.step button[data-d="1"]');await same('인원을 바꾼 뒤');await page.fill('#name','이영희');await same('이름을 바꾼 뒤');await page.locator('#prog').selectOption({label:'시간표의 역사'});await same('프로그램을 바꾼 뒤');await page.reload();await same('다시 연 뒤');
 await page.click('.step button[data-d="1"]');await page.click('.go');expect((await tk()).includes('4명')&&(await tk()).includes('32,000원'),'다시 누르면 고친 내용으로 바뀜');await page.reload();expect((await tk()).includes('4명')&&(await form()).includes('/4/'),'바꾼 예약이 새로 열어도 남음');
 await page.getByRole('button',{name:'예약 취소'}).click();await page.reload();expect(!(await tk()).includes('예약했습니다'),'취소하면 새로 열어도 되살아나지 않음');
 // 전시 예약의 날짜와 시각도 폼에 돌아온다
 await book(page,'격자와 그 바깥','한지우');await page.locator('#times label',{hasText:'17:30'}).click();await page.click('.go');await page.reload();expect((await page.textContent('#sum')).includes('17:30'),'시각도 폼에 돌아옴');
 for(const bad of [{title:'<img src=x onerror="window.__x=1">',when:'1월 9일 13:00',name:'가',n:2,cost:1},{title:T,when:'<img src=x onerror="window.__x=1">',name:'가',n:2,cost:1},{title:T,when:'2월 20일 15:00',name:'<img src=x onerror="window.__x=1">',n:'<img src=x onerror="window.__x=1">',cost:'<b>1</b>'}]){
  await page.evaluate(b=>localStorage.setItem('raster-ticket',JSON.stringify(b)),bad);await page.reload();await page.waitForTimeout(300);expect(await page.evaluate(()=>!window.__x&&!document.querySelector('#ticket img,#ticket b')),'저장된 값의 태그가 실행되지 않음')}
},
P23:async({open,expect})=>{for(const vp of ['mobile','desktop'])for(const [k,s] of [['한글 24자','김철수박영희최민수이영호박지성정우성한지민송혜교'],['이메일 48자','averyveryverylongemailaddress.withoutspaces@example.kr'.slice(0,48)],['85자','W'.repeat(85)]]){const {page}=await open(vp);const w=page.viewportSize().width;
 const wide=()=>page.evaluate(()=>Math.max(document.documentElement.scrollWidth,innerWidth));await page.fill('#name',s);expect(await wide()<=w+1,`${vp} ${k}: 적는 동안 문서 폭 ${await wide()}/${w}`);
 const hit=await page.click('.go',{timeout:3000}).then(()=>true,()=>false);expect(hit,`${vp} ${k}: 예약하기가 눌림`);expect((await page.textContent('#ticket')).includes('예약했습니다'),`${vp} ${k}: 예약됨`);
 expect(await wide()<=w+1,`${vp} ${k}: 예약 뒤 문서 폭 ${await wide()}/${w}`);expect(await page.evaluate(()=>{const c=document.querySelector('.tk').getBoundingClientRect();return[...document.querySelectorAll('.tk p,.tk h3')].every(e=>{const r=document.createRange();r.selectNodeContents(e);return r.getBoundingClientRect().right<=c.right})}),`${vp} ${k}: 글이 입장권 안에 있음`)}
},
nice:async({open,expect})=>{const {page}=await open('desktop');const g=await page.evaluate(()=>{const m=document.querySelector('#poster').getScreenCTM(),r={left:m.e,right:m.e+600*m.a,width:600*m.a,height:848*m.d},o=document.querySelector('.overlay').getBoundingClientRect(),gap=parseFloat(getComputedStyle(document.querySelector('.lab .g')).columnGap),c=(o.width-11*gap)/12;const k=(r.left-o.left)/(c+gap);return{left:Math.abs(k-Math.round(k))*(c+gap),right:Math.abs(o.right-r.right),h:r.height,ratio:r.width/r.height}});
 expect(g.left<1.5&&g.right<1.5,`포스터가 격자 열에 맞음 (왼쪽 ${g.left.toFixed(1)}, 오른쪽 ${g.right.toFixed(1)})`);expect(Math.abs(g.ratio-600/848)<.01&&g.h<=840,`포스터가 한 화면에 들어감 (${Math.round(g.h)}px)`);
 const m=(await open('mobile')).page,st=d=>m.locator(`.step button[data-d="${d}"]`),look=d=>st(d).evaluate(e=>[e.getAttribute('aria-disabled'),getComputedStyle(e).color+getComputedStyle(e).opacity]);const free=await look(1);
 for(let i=0;i<8;i++)await st(1).click({force:true});const max=await look(1);expect(max[0]==='true'&&max[1]!==free[1]&&await m.locator('#n').textContent()==='8','8명에서 늘리기가 꺼져 보임');for(let i=0;i<9;i++)await st(-1).click({force:true});const min=await look(-1);expect(min[0]==='true'&&min[1]!==free[1]&&await m.locator('#n').textContent()==='1','1명에서 줄이기가 꺼져 보임');expect((await look(1))[0]!=='true','늘리기는 다시 켜짐');
 for(const s of ['#cols','#ang','.ink label','footer a','.step button'])for(const b of await m.locator(s).all()){const h=(await b.boundingBox()).height;expect(h>=44,`${s} 누르는 높이 ${h}px`)}
},
P85:async({open,expect})=>{const {page}=await open('desktop',{viewport:{width:1440,height:1400},deviceScaleFactor:2,reducedMotion:'reduce'});await page.locator('#ang').fill('0');await page.evaluate(()=>document.querySelector('#poster').scrollIntoView({block:'end',behavior:'instant'}));
 for(const t of ['2027.01.08','2027.01.11','12345678901234','11111111111111','1','1월 11일 11:11','11:11 AM','AV11To','fi ffl 1/2','1111 가나다라']){await page.fill('#txt',t);await page.waitForTimeout(250);await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(80);
  const top=await page.evaluate(()=>+document.querySelectorAll('#poster > rect')[1].getAttribute('y')),a=await ink(page,'data:image/png;base64,'+(await page.screenshot({clip:await paper(page)})).toString('base64'),top);expect(a.n>200&&a.r<=570&&a.b<=832,`화면 포스터의 '${t}'가 오른쪽 여백을 지킴 (오른쪽 ${a.r}/600, 아래 ${a.b}/848)`);
  const [d]=await Promise.all([page.waitForEvent('download'),page.click('#save')]);const f=fs.readFileSync(await d.path(),'utf8'),b=await ink(page,'data:image/svg+xml;base64,'+Buffer.from(f).toString('base64'),top),len=Math.max(...[...f.matchAll(/textLength="([\d.]+)"/g)].map(x=>+x[1]));
  expect(b.n>200&&b.r<=590&&len<=530,`저장한 파일의 '${t}'가 종이 안에 있음 (오른쪽 ${b.r}/600, textLength ${Math.round(len)}/528)`)}
},
'2R1':async({open,expect})=>{const {page}=await open('desktop');const Z='\u200b',at=()=>page.evaluate(()=>({fs:+document.querySelector('#poster g[font-size]').getAttribute('font-size'),y:+document.querySelectorAll('#poster > rect')[1].getAttribute('y'),t:[...document.querySelectorAll('#poster text')].map(x=>x.textContent)}));
 for(const [k,v] of [['제로폭 공백',Z],['여러 개',Z+' '+Z+'\ufeff'],['연결자만','\u200d'],['결합 부호만','\u0301'],['한글 채움 문자','\u3164']]){await page.fill('#txt',v);await page.waitForTimeout(200);const r=await at();expect(r.fs>20&&r.fs<=300&&r.y>300&&r.y<848,`${k}: 글자 크기 ${Math.round(r.fs)}, 가림 띠 y ${Math.round(r.y)}`)}
 await page.fill('#txt',Z);await page.waitForTimeout(200);expect((await at()).t.join()==='Raster','보이는 글자가 없으면 빈칸일 때와 같이 Raster');await page.fill('#txt',`바람 ${Z} 날`);await page.waitForTimeout(200);expect(!(await at()).t.some(x=>!x.trim()||x.includes(Z)),'섞여 들어온 제로폭 공백은 빈 줄을 만들지 않음');
 await page.fill('#name',Z);await page.click('.go');expect((await page.textContent('#err')).length>5&&!(await page.textContent('#ticket')).includes('예약했습니다'),'보이지 않는 글자만 있는 이름으로는 예약되지 않음')
},
'2R2':async({open,expect})=>{for(const width of [390,320]){const {page}=await open('mobile',{viewport:{width,height:844}});await page.fill('#name','한지우');await page.click('.go');await page.locator('#prog').selectOption({label:'한글 활자로 포스터 한 장'});for(let i=0;i<6;i++)await page.click('.step button[data-d="1"]');
 const r=await page.evaluate(()=>{const g=document.querySelector('#go'),x=document.createRange();x.selectNodeContents(g);const b=document.querySelector('.go').getBoundingClientRect(),q=g.getBoundingClientRect();return{t:g.textContent,lines:new Set([...x.getClientRects()].map(r=>Math.round(r.top))).size,in:q.right<=b.right&&document.querySelector('#sum').getBoundingClientRect().right<=q.left}});expect(r.t==='예약 바꾸기'&&r.lines===1&&r.in,`${width}: '${r.t}'가 한 줄 (${r.lines}줄)`)}
},
'2R3':async({open,expect})=>{for(const vp of ['desktop','mobile']){const {page}=await open(vp);const area=()=>page.locator('.days').innerText();
 for(const move of [()=>page.locator('#months button',{hasText:'2월'}).click(),()=>page.getByRole('button',{name:'다음 주'}).click()]){await move();expect(await page.locator('#days input:checked').count()===0&&(await area()).includes('1월 9일'),`${vp}: 다른 주를 보는 동안에도 날짜 영역에 고른 날 1월 9일이 보임`)}
 await page.locator('#days label:has(input:enabled)').first().click();const b=(await page.locator('#days label:has(input:checked) b').textContent()).split('.');expect((await area()).includes(`${b[0]}월 ${b[1]}일`)&&!(await area()).includes('1월 9일'),`${vp}: 새로 고르면 표시도 바뀜`);
 await page.locator('#prog').selectOption({label:'공항 표지판을 읽는 법'});expect((await area()).includes('2월 20일'),`${vp}: 프로그램을 바꾸면 표시도 바뀜`)}
},
'2R4':async({open,expect})=>{const {page}=await open('desktop');const seed=async v=>{await page.evaluate(v=>localStorage.setItem('raster-ticket',v),v);await page.reload();return{t:await page.textContent('#ticket'),s:await page.evaluate(()=>localStorage.getItem('raster-ticket')),n:await page.inputValue('#name')}},T='격자와 그 바깥',o={title:T,when:'1월 9일 13:00',name:'한지우',n:2,cost:24000};
 for(const [k,v] of [['2월 30일',JSON.stringify({...o,when:'2월 30일 13:00'})],['2월 29일',JSON.stringify({...o,when:'2월 29일 13:00'})],['13월',JSON.stringify({...o,when:'13월 9일 13:00'})],['0일',JSON.stringify({...o,when:'2월 0일 13:00'})],['휴관일',JSON.stringify({...o,when:'1월 11일 13:00'})],['보이지 않는 이름',JSON.stringify({...o,name:'\u200b'})],['깨진 JSON','{"title":'],['빈 문자열',''],['null','null']]){const r=await seed(v);expect(!r.t.includes('예약했습니다')&&r.s===null,`${k}: 되살리지 않고 지움 (${r.s})`)}
 const r=await seed(JSON.stringify({...o,name:'가'.repeat(200)}));expect(r.t.includes('예약했습니다')&&r.n.length===60&&r.t.includes('가'.repeat(60))&&!r.t.includes('가'.repeat(61))&&JSON.parse(r.s).name.length===60,`긴 이름은 60자까지만 (${r.n.length}자)`);
 const g=await seed(JSON.stringify(o));expect(g.t.includes('예약했습니다')&&g.t.includes('1월 9일 13:00')&&g.n==='한지우','올바른 예약은 그대로 되살림')
},
P92:async({open,expect})=>{
 // 포스터: 줄을 하나씩만 보이게 찍어 획이 실제로 닿는 위아래 끝을 잰다
 for(const vp of ['desktop','mobile']){const {page}=await open(vp,{viewport:vp==='desktop'?{width:1440,height:1400}:{width:390,height:1000},deviceScaleFactor:3,reducedMotion:'reduce'});await page.evaluate(()=>{document.querySelector('#ang').value=0;document.querySelector('#poster').scrollIntoView({block:'center',behavior:'instant'})});
 for(const t of ['격자와 그 바깥','타이포그래피 전시관','Typography Lab','type grid','gjpqy ÅÉÎÖÜ','한 칸 비워 두기','DESIGN MUSEUM','뷁뷁뷁 쀍쀍쀍 g Å']){await page.fill('#txt',t);await page.waitForTimeout(250);await page.evaluate(()=>{document.querySelector('#poster').scrollIntoView({block:'center',behavior:'instant'});return document.fonts.ready});await page.waitForTimeout(80);
  const n=await page.locator('#poster text').count(),fs=await page.evaluate(()=>+document.querySelector('#poster g[font-size]').getAttribute('font-size')),rows=[];
  for(let k=0;k<n;k++){await page.evaluate(k=>{document.querySelectorAll('#poster text').forEach((x,i)=>x.style.visibility=i===k?'':'hidden');document.querySelector('#poster > g').style.visibility='hidden'},k);
   rows.push(await page.evaluate(async src=>{const im=new Image();im.src=src;await im.decode();const c=document.createElement('canvas');c.width=600;c.height=848;const x=c.getContext('2d');x.drawImage(im,0,0,600,848);const p=x.getImageData(0,0,600,848).data;let a=848,b=0;for(let j=4;j<844;j++)for(let i=4;i<596;i++)if(p[(j*600+i)*4+1]>140){a=Math.min(a,j);b=Math.max(b,j)}return[a,b]},'data:image/png;base64,'+(await page.screenshot({clip:await paper(page)})).toString('base64')))}
  const gaps=rows.slice(1).map((r,i)=>(r[0]-rows[i][1])/fs);const band=await page.evaluate(()=>+document.querySelectorAll('#poster > rect')[1].getAttribute('y'));
  expect(n>1&&Math.min(...gaps)>=.08,`${vp} '${t}': 줄 사이 틈 ${gaps.map(g=>g.toFixed(3)).join(', ')}em`);expect(rows[0][0]>=band+4&&rows.at(-1)[1]<=832&&band>300,`${vp} '${t}': 글자가 가림 띠와 종이 안에 있음 (띠 ${Math.round(band)}, 글자 ${rows[0][0]}-${rows.at(-1)[1]})`);
  if(t==='DESIGN MUSEUM'){const lead=await page.evaluate(()=>{const y=[...document.querySelectorAll('#poster text')].map(x=>+x.getAttribute('y'));return y[1]-y[0]});expect(lead/fs<1,`${vp}: 부딪치지 않는 문구는 촘촘한 간격 유지 (${(lead/fs).toFixed(2)}em)`)}}}
 // 같은 원인: 두 줄이 되는 다른 제목들
 for(const width of [1440,390,320]){const {page}=await open(width>800?'desktop':'mobile',{viewport:{width,height:844},reducedMotion:'reduce'});for(const label of ['세로쓰기와 가로쓰기 사이','한글 활자로 포스터 한 장']){await page.locator('#prog').selectOption({label});
  const bad=await page.evaluate(()=>{const cx=document.createElement('canvas').getContext('2d'),out=[];for(const h of document.querySelectorAll('h1,h2,h3')){const s=getComputedStyle(h),fs=parseFloat(s.fontSize),lines=[];const w=document.createTreeWalker(h,NodeFilter.SHOW_TEXT);for(let n;n=w.nextNode();)[...n.data].forEach((c,i)=>{const r=document.createRange();r.setStart(n,i);r.setEnd(n,i+1);const b=r.getBoundingClientRect();if(!b.width)return;const l=lines.at(-1);if(l&&Math.abs(l.y-b.top)<fs*.3)l.t+=c;else lines.push({y:b.top,t:c})});
   cx.font=`700 200px ${s.fontFamily}`;for(let i=1;i<lines.length;i++){const a=cx.measureText(lines[i-1].t),b=cx.measureText(lines[i].t),g=(lines[i].y-lines[i-1].y)/fs-(a.actualBoundingBoxDescent+b.actualBoundingBoxAscent)/200;if(g<.06)out.push(`${lines[i-1].t}/${lines[i].t} ${g.toFixed(3)}em`)}}return[...new Set(out)]});expect(!bad.length,`${width}: 제목 줄이 붙음: ${bad.join(' | ')}`)}}
},
'3R1':async({open,expect})=>{const {page,ctx}=await open('desktop',{viewport:{width:1440,height:1400},deviceScaleFactor:2,reducedMotion:'reduce'});await page.evaluate(()=>document.querySelector('#poster').scrollIntoView({block:'end',behavior:'instant'}));
 const save=async()=>{const [d]=await Promise.all([page.waitForEvent('download'),page.click('#save')]);return fs.readFileSync(await d.path(),'utf8')};
 for(const t of ['Typography Lab','격자와 그 바깥','2027.01.08','바람 Wind','ÅÉÎ Őž']){await page.fill('#txt',t);await page.waitForTimeout(300);await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(80);
  const shot=(await page.screenshot({clip:await paper(page)})).toString('base64'),f=await save();
  // 아무 글꼴도 없는 새 창에서 파일만 연다
  const alone=await ctx.newPage();await alone.setViewportSize({width:600,height:848});await alone.route('**/*',r=>r.request().url().startsWith('data:')?r.continue():r.abort());await alone.setContent(`<body style="margin:0"><img width="600" height="848" src="data:image/svg+xml;base64,${Buffer.from(f).toString('base64')}">`);await alone.waitForTimeout(400);const b64=(await alone.screenshot()).toString('base64');await alone.close();
  const d=await page.evaluate(async srcs=>{const g=[];for(const s of srcs){const im=new Image();im.src='data:image/png;base64,'+s;await im.decode();const c=document.createElement('canvas');c.width=300;c.height=424;const x=c.getContext('2d');x.drawImage(im,0,0,300,424);g.push(x.getImageData(0,0,300,424).data)}let n=0;for(let i=1;i<g[0].length;i+=4)if(Math.abs(g[0][i]-g[1][i])>110)n++;return n/(300*424)},[shot,b64]);
  expect(d<.004,`'${t}': 파일만 열어도 화면과 같은 글자 (다른 점 ${(d*100).toFixed(2)}%)`)}
 await page.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());await page.fill('#txt','Typography Lab');const f=await save();expect(f.includes('Typography')&&!/spacingAndGlyphs/.test(f),'글꼴을 못 받아도 저장되고, 글자를 찌그러뜨리지 않음')
}};
