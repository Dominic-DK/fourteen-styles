// 리뷰 지적을 재현하는 시험. node tools/verify.mjs fix saas [P31|P32|P33|N1|N2|N3]
const win=(page,v)=>page.locator('#win').fill(String(v));
const secs=t=>{const[h,m,s=0]=t.split(':').map(Number);return h*3600+m*60+s};
// 가짜 시계로 시연을 앞으로 돌린다. 화면이 원하는 상태가 될 때까지 0.1초씩 간다
const clocked=async page=>{await page.clock.install();await page.reload();await page.clock.pauseAt(Date.now()+60000)};
const until=async(page,s)=>{for(let i=0;i<900;i++){if(await page.evaluate(()=>document.body.dataset.demo)===s)return;await page.clock.runFor(100)}throw Error('시연이 '+s+' 상태가 되지 않음')};
export default {
 P31:async({open,expect})=>{
  for(const width of [1440,1024,820,768]){const {page}=await open('desktop',{viewport:{width,height:900},reducedMotion:'reduce'});await page.locator('#group').scrollIntoViewIfNeeded();
   for(const v of [1,2,3,4,5,6,8,12,24,40]){await win(page,v);await page.waitForTimeout(60);
    const r=await page.evaluate(()=>{document.querySelector('#beams').scrollIntoView({block:'center',behavior:'instant'});const b=[...document.querySelectorAll('#beams button')],q=b.map(x=>x.getBoundingClientRect()),bad=[],info=document.querySelector('#beamInfo').getBoundingClientRect();
     q.forEach((a,i)=>{const n=b[i].innerText.replace(/\s+/g,' ');q.slice(i+1).forEach((c,j)=>{const w=Math.min(a.right,c.right)-Math.max(a.left,c.left),h=Math.min(a.bottom,c.bottom)-Math.max(a.top,c.top);if(w>.5&&h>.5)bad.push(`${n} / ${b[i+1+j].innerText.replace(/\s+/g,' ')} ${Math.round(w)}px 겹침`)});
      if(a.left<0||a.right>innerWidth)bad.push(n+' 화면 밖');if(a.bottom>info.top+.5)bad.push(n+' 설명 줄과 겹침');if(!b[i].contains(document.elementFromPoint((a.left+a.right)/2,(a.top+a.bottom)/2)))bad.push(n+' 눌리지 않음')});return{n:b.length,bad}});
    expect(r.n>0,`${width}px ${v}분: 버튼 목록이 사라짐`);expect(!r.bad.length,`${width}px ${v}분: ${r.bad.slice(0,4).join(', ')}`)}}
  {const {page}=await open('mobile',{reducedMotion:'reduce'});for(const v of [1,2,3,4,12,40]){await win(page,v);const bad=await page.evaluate(()=>{const box=e=>{const r=document.createRange();r.selectNodeContents(e);return r.getBoundingClientRect()};return[...document.querySelectorAll('#beams button')].filter(b=>{const t=box(b.querySelector('b')),n=box(b.querySelector('span'));return n.left-t.right<6||n.right>innerWidth||t.height>30}).map(b=>b.innerText.replace(/\s+/g,' '))});expect(await page.locator('#beams button').count()>0&&!bad.length,`모바일 ${v}분: 시각과 이름이 겹침 ${bad.join(', ')}`)}}
  const {page}=await open('desktop',{reducedMotion:'reduce'});let last=Infinity;
  for(let v=0;v<=40;v++){await win(page,v);const n=parseInt(await page.textContent('#gcalls'));expect(n<=last,`간격을 ${v-1}분에서 ${v}분으로 넓혔는데 전화가 ${last}번에서 ${n}번으로 늘어남`);last=n;
   if(![1,2,3,4,12].includes(v))continue;let sum=0;for(const b of await page.locator('#beams button').all()){await b.click();const m=(await page.textContent('#beamInfo')).match(/전화는 (한|\d+) ?번/);sum+=m?m[1]==='한'?1:+m[1]:NaN}expect(sum===n,`${v}분: 버튼마다 적힌 전화를 더하면 ${sum}번인데 제목은 ${n}번`)}
 },
 P32:async({open,expect})=>{for(const vp of ['desktop','mobile']){const {page}=await open(vp);
  const check=async(w,why)=>{const t=(await page.locator('#chain time').allTextContents()).map(x=>secs(x)/60),gap=t.slice(1).map((x,i)=>(x-t[i]+1440)%1440);expect(t.length===3&&gap.every(g=>g===w),`${vp} ${why}${w}분인데 넘어가는 간격이 ${gap.join('분, ')}분`)};
  await check(5,'처음 ');for(const w of [3,5,10]){await page.locator('.wait label',{hasText:w+'분'}).click();await check(w,'')}
  await page.focus('#knob');for(let i=0;i<14;i++)await page.keyboard.press('ArrowLeft');await check(10,'자정을 넘길 때 ');await page.reload();await check(10,'다시 연 뒤 ')}
 },
 P33:async({open,expect})=>{
  const read=page=>page.evaluate(()=>({meta:document.querySelector('#rMeta').textContent,time:document.querySelector('#rLines li:last-child time').textContent,line:document.querySelector('#rLines li:last-child span').textContent}));
  const same=(r,why)=>{const m=r.meta.match(/^(\d\d:\d\d)부터 (\d\d:\d\d)까지 (?:(\d+)분 )?(\d+)초/),took=m&&(+m[3]||0)*60+ +m[4];expect(m&&m[2]===r.time.slice(0,5)&&secs(r.time)-secs(m[1])===took&&r.line.includes(m[0].split('까지 ')[1]+' 걸림'),`${why}: 머리글 '${r.meta}' 과 마지막 기록 '${r.time} ${r.line}' 이 어긋남`)};
  const {page}=await open('desktop');same(await read(page),'견본');
  // 리뷰어가 겪은 값: 6분 0초에 아주 작은 오차가 붙어 저장된 회고
  await page.evaluate(()=>localStorage.setItem('relay-report',JSON.stringify({sc:1,dur:360.0000000000036,rec:[138,900,138],log:[[0,'검색이 멈춤'],[360.0000000000036,'해결. 6분 0초 걸림']],todo:[]})));await page.reload();same(await read(page),'저장된 6분 0초');
  // 직접 끝낸 시연: 되돌리는 때를 바꿔 가며 6분 0초를 포함한 여러 길이로 끝낸다
  let six=0;for(let k=0;k<14&&!six;k++){await clocked(page);await page.locator('#side .pick label').nth(1).click();await page.click('#side [data-a=go]');await until(page,'ring');await page.click('#push button');await until(page,'look');await page.click('[data-c="1"]');
   const target=secs('03:04:36')+k*1.6;for(let i=0;i<300&&secs(await page.textContent('#clock'))<target;i++)await page.clock.runFor(100);await page.click('[data-a=undo]');await until(page,'done');const r=await read(page);same(r,'직접 끝낸 시연');if(r.line.includes('6분 0초'))six=1}
  expect(six,'6분 0초에 끝나는 시연을 만들지 못함')
 },
 N1:async({open,expect})=>{const {page}=await open('desktop');await clocked(page);await page.click('#side [data-a=go]');await until(page,'ring');const seen=[await page.textContent('#who')];
  for(let i=0;i<260&&seen.length<5;i++){const next=(await page.textContent('.esc')).match(/뒤 (\S+)님/)[1];await page.clock.runFor(100);const w=await page.textContent('#who');if(w!==seen.at(-1)){expect(w===next,`${next}님에게 넘어간다더니 ${w}님을 깨움`);seen.push(w)}}
  expect(seen.join()==='서지안,한도윤,문하린,오태경,서지안','받지 않으면 네 사람을 차례로 깨워야 함: '+seen.join(' → '))},
 N2:async({open,expect})=>{const {page}=await open('mobile');const g=await page.evaluate(()=>{const s=document.querySelector('#dial svg'),t=[...s.querySelectorAll('text')],box=x=>x.getBoundingClientRect(),k=box(s).width/640,L=box(s).left,hub=box(document.querySelector('#knob'));const a=box(t.find(x=>x.textContent==='18시')),b=box(t.find(x=>x.textContent==='6시'));return{l:a.left-(L+(320-196)*k),r:L+(320+196)*k-b.right,hub:Math.min(hub.left-a.right,b.left-hub.right)}});
  expect(g.l>=4&&g.r>=4,`눈금과 글자 사이가 18시 ${g.l.toFixed(1)}px, 6시 ${g.r.toFixed(1)}px`)},
 N3:async({open,expect})=>{const {page}=await open('mobile');await page.fill('#team','새벽반');for(const m of ['a@b..com','a@.b.com','a@b.com.','a..b@c.com','a@b']){await page.fill('#mail',m);await page.click('#join button');expect(await page.locator('#join').isVisible()&&(await page.textContent('#jerr')).includes('메일'),m+' 로 작업 공간이 만들어짐');if(!await page.locator('#join').isVisible()){await page.click('#joined button');await page.fill('#team','새벽반')}}
  await page.fill('#mail','night.ops+1@team.co.kr');await page.click('#join button');expect((await page.textContent('#joined')).includes('night.ops+1@team.co.kr'),'바른 주소가 막힘')},
 P84:async({open,expect})=>{const {page}=await open('desktop');await clocked(page);
  const all=async why=>{await page.keyboard.press('Control+k');const names=await page.locator('#pl li>span').allTextContents();expect(names.length>8,why+': 명령이 '+names.length+'개뿐');
   for(const n of names)for(const q of [n,n.replace(': ',' : '),n.replace(': ',' ')]){await page.fill('#pq',q);const got=await page.locator('#pl li>span').allTextContents();expect(got[0]===n,`${why}: '${q}' 를 적으면 '${got[0]??'맞는 명령이 없습니다'}'`)}await page.keyboard.press('Escape')};
  await all('평소');await page.click('#side [data-a=go]');await until(page,'ring');await all('알림이 울릴 때');await page.click('#push button');await until(page,'look');await all('원인을 고를 때');
  await page.keyboard.press('Control+k');await page.fill('#pq','되돌리기: 결제 서버 2.41.0');await page.keyboard.press('Enter');expect(await page.evaluate(()=>document.body.dataset.demo)==='heal','적은 명령을 Enter 로 실행하면 되돌림');
  await page.keyboard.press('Control+k');await page.fill('#pq','없는 명령: 가나다');expect((await page.textContent('#pl')).includes('맞는 명령이 없습니다'),'없는 명령은 없다고 안내')},
 '2R1':async({open,expect})=>{for(const vp of ['desktop','mobile']){const {page}=await open(vp);
  const cut=(sel,box)=>page.evaluate(([sel,box])=>{const b=document.querySelector(box).getBoundingClientRect(),R=Math.min(b.right,innerWidth);return[...document.querySelectorAll(sel)].map(e=>{const r=document.createRange();r.selectNodeContents(e);const q=r.getBoundingClientRect();return Math.round(Math.max(q.right-R,b.left-q.left))}).filter(v=>v>0)},[sel,box]);
  for(const t of ['runbook_payment_connection_pool_exhaustion_check_v2_final','W'.repeat(60)]){await page.fill('#todoIn',t);await page.press('#todoIn','Enter')}let c=await cut('#todos li span','.todo ul');expect(!c.length,`${vp}: 긴 할 일이 ${c}px 잘림`);
  await page.fill('#team','W'.repeat(24));await page.fill('#mail','platform_reliability_oncall_alerts@haneulmart_corp.co.kr');await page.click('#join button');expect(await page.locator('#joined p').count()===2,vp+': 작업 공간이 만들어짐');c=await cut('#joined p','#joined');expect(!c.length,`${vp}: 긴 팀 이름이나 메일이 ${c}px 잘림`)}},
 '2R2':async({open,expect})=>{const {page}=await open('desktop');await clocked(page);await page.click('#side [data-a=go]');await until(page,'ring');await page.click('#push button');await page.clock.runFor(100000);await page.click('[data-c="0"]');await page.click('[data-a=undo]');await until(page,'done');
  const v=await page.evaluate(()=>document.querySelector('#rChart path').getAttribute('d').split('L1000 220')[0].match(/[ML][\d.]+ [\d.]+/g).map(x=>214-x.split(' ')[1])),top=Math.max(...v);expect(v[0]<top*.35&&v.at(-1)<top*.3,`오래 끈 장애의 회고 그래프도 회복으로 끝남: 처음 ${v[0]|0}, 가장 높은 곳 ${top|0}, 끝 ${v.at(-1)|0}`);expect(v.length<=900,'저장하는 점이 '+v.length+'개');
  await page.reload();expect(await page.locator('#rLines li:last-child').textContent().then(t=>t.includes('해결')),'새로 열어도 남음')},
 '2R3':async({open,expect})=>{const {page}=await open('desktop',{reducedMotion:'reduce'});
  const week=()=>page.evaluate(()=>{const k=document.querySelector('#knob'),up=n=>{while(n--)k.dispatchEvent(new KeyboardEvent('keydown',{key:'PageUp'}))},who=()=>document.querySelector('#dWho').textContent.replace('님','');return[...document.querySelectorAll('#ddays button')].map(b=>{b.click();const r=[who()];for(const n of [4,4,2]){up(n);r.push(who())}up(2);return r})});
  const tap=n=>page.locator('#crew button',{hasText:n}).click();
  const check=async(n,why)=>{const w=await week(),D='월화수목금토일';w.forEach((d,i)=>{const next=w[(i+1)%7][0];expect(d[3]===next,`${why} ${D[i]}요일 23시는 ${d[3]}, 이어지는 새벽 3시는 ${next}`);expect(new Set(d).size>=(d[0]===d[3]?Math.min(n,3):n),`${why} ${D[i]}요일에 빠진 사람이 있음: ${d}`);if(n>2)expect(d[1]!==d[3]&&d[1]!==d[0]&&d[2]!==d[3],`${why} ${D[i]}요일에 밤 당번이 낮까지 맡음: ${d}`)});
   const tail=await page.locator('#chain li:last-child span').textContent();expect(await page.locator('#chain li').count()===Math.min(n,3)&&tail==='전화, 받을 때까지',`${why} 마지막 사람에게 '${tail}'`);expect(await page.locator('.wait').isVisible()===n>1,`${why} 다음 사람까지 고르기 ${n>1?'가 없음':'가 남아 있음'}`)};
  await check(4,'네 명');await tap('서지안');await check(3,'세 명');await tap('문하린');await check(2,'두 명');await tap('한도윤');await check(1,'한 명');await tap('한도윤');await check(2,'다시 두 명')},
 '2R4':async({open,expect})=>{const {page,errs}=await open('mobile');
  const send=async m=>{if(!await page.locator('#join').isVisible())await page.click('#joined button');await page.fill('#team','새벽반');await page.fill('#mail',m);await page.click('#join button');return!await page.locator('#join').isVisible()};
  for(const m of ['a@-b.com','a@b-.com','a@b.12','a@b.c-d.-kr','a@10.0.0.1','a@b,c.kr'])expect(!await send(m),m+' 로 작업 공간이 만들어짐');for(const m of ['ops@team.kr','a.b+c@my-team.co.kr','o@7team.io','당번@새벽.한국','a@b.xn--3e0b707e'])expect(await send(m),m+' 이 막힘');
  const good={sc:0,dur:60,rec:[1,2],log:[[0,'가']],todo:[]},bad=[...[{...good,sc:9},{...good,sc:-1},{...good,dur:'x'},{...good,dur:0},{...good,rec:[]},{...good,rec:[null,'a']},{...good,rec:5},{...good,log:null},{...good,log:[5]},{...good,todo:null},{...good,todo:[null,3]},7,'글',[]].map(v=>['report',v]),...[{day:9},{day:'x'},{day:1.5},{min:5000},{min:-3},{min:null},{off:[0,1,2,3]},{off:5},{off:null},{off:[9,'a',1,1]},{wait:0},{wait:'5'},7,'글'].map(v=>['duty',v]),...[5,'글',{},{team:3},{team:'가'},[]].map(v=>['team',v])];
  for(const [k,v] of bad){errs.length=0;await page.evaluate(([k,v])=>{localStorage.clear();localStorage.setItem('relay-'+k,JSON.stringify(v))},[k,v]);await page.reload();
   const r=await page.evaluate(()=>{const t=s=>document.querySelector(s).textContent;return{won:t('#won'),wait:document.querySelectorAll('[name=wait]:checked').length,day:document.querySelectorAll('#ddays [aria-pressed=true]').length,n:document.querySelectorAll('#chain li').length,join:!document.querySelector('#join').hidden,path:document.querySelector('#rChart path')?.getAttribute('d')||'NaN',all:document.querySelector('main').innerText}});
   expect(!errs.length&&r.won!=='0'&&r.wait===1&&r.day===1&&r.n>0&&r.join&&!/NaN|undefined|null/.test(r.path+r.all),`relay-${k} 가 ${JSON.stringify(v)} 이면 화면이 깨짐: ${errs[0]||JSON.stringify({...r,path:r.path.slice(0,30),all:(r.all.match(/.{0,12}(NaN|undefined|null)/)||[''])[0]})}`)}},
 '3R1':async({open,expect})=>{for(const vp of ['desktop','mobile']){const {page}=await open(vp);const t=async()=>(await page.innerText('#gt')).replace(/\s+/g,' ').trim();
  if(vp==='mobile'){await page.evaluate(()=>scrollTo({top:802,behavior:'instant'}));await page.waitForTimeout(900)}expect(!/287번만/.test(await t()),`${vp} 묶기 전 제목: ${await t()}`);
  await win(page,12);expect(await t()==='287번 울릴 밤을 5번만 울립니다',`${vp} 12분 제목: ${await t()}`);await win(page,0);expect(await t()==='287번 울릴 밤에 287번 다 울립니다',`${vp} 0분 제목: ${await t()}`);await win(page,1);expect(await t()==='287번 울릴 밤을 55번만 울립니다',`${vp} 1분 제목: ${await t()}`)}},
 '3R2':async({open,expect})=>{for(const vp of ['desktop','mobile']){const {page}=await open(vp);await clocked(page);const run=async q=>{await page.click('.kbtn');await page.fill('#pq',q);await page.keyboard.press('Enter')};
  await run('장애 일으키기: 로그인이 막힘');await until(page,'ring');await run('알림 받기');await run('되돌리기: 서명 키 교체');await until(page,'done');const m=await page.textContent('#rMeta'),end=await page.textContent('#rLines li:last-child time'),r=m.match(/^(\S+)부터 (\S+)까지 (\d+)초\./);
  expect(r&&+r[3]<60,vp+' 1분 안에 끝냄: '+m);expect(r&&r[1]!==r[2]&&r[2]===end&&secs(r[2])-secs(r[1])===+r[3],`${vp} 머리글 '${m}', 마지막 기록 ${end}`)}},
 '3R3':async({open,expect})=>{const {page}=await open('mobile',{reducedMotion:'reduce'});for(const i of [0,1,2]){await page.setViewportSize({width:390,height:844});await clocked(page);await page.locator('#side .pick label').nth(i).click();await page.click('#side [data-a=go]');await until(page,'ring');
  for(const width of [320,344,360,375,390,430,600,760,761,790,820,900,1024,1120,1121,1440]){await page.setViewportSize({width,height:844});
   const bad=await page.evaluate(()=>{const q=s=>document.querySelector(s).getBoundingClientRect(),a=q('#push'),d=q('#demo'),bad=[];for(const [s,n] of [['.ph','차트 제목'],['#side','옆 안내']]){const b=q(s),w=Math.min(a.right,b.right)-Math.max(a.left,b.left),h=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);if(w>0&&h>0)bad.push(`${n}과 ${Math.round(w)}x${Math.round(h)}px 겹침`)}if(a.left<d.left||a.right>d.right)bad.push('창 밖으로 나감');for(const e of document.querySelectorAll('#push strong,#push p,#push .btn'))if(e.scrollWidth>e.clientWidth+1)bad.push('글자 넘침');return bad});
   expect(!bad.length,`장애 ${i+1} ${width}px 알림: ${bad}`)}}}
};
