// 리뷰 지적을 화면에서 재현하는 시험. P46 은 녹음, N1-N5 는 작은 지적.
import fs from 'node:fs';
const wavOf=async d=>{const w=fs.readFileSync(await d.path()),sr=w.readUInt32LE(24),n=(w.length-44)/4;const rms=(a,b)=>{let s=0,c=0;for(let i=Math.floor(a*sr);i<Math.min(n,Math.floor(b*sr));i++){s+=(w.readInt16LE(44+i*4)/32768)**2;c++}return c?Math.sqrt(s/c):0};return{sec:n/sr,rms}};
const save=async(p,act)=>{const [d]=await Promise.all([p.waitForEvent('download',{timeout:10000}).catch(()=>null),act?act():p.click('#save')]);return d&&wavOf(d)};
// 단추를 페이지 안에서 누르고 시각도 거기서 잰다. 부하로 바깥의 클릭이 늦어져도 재는 값이 흔들리지 않는다.
// 표시창은 고쳐 쓰는 순간의 값과 시각을 짝지어 둔다. 화면이 드물게 그려져도 값 자체가 맞는지 가릴 수 있다.
// steps: ['#rec',400,…] 는 누를 것과 기다릴 ms. 'lcd' 는 표시창이 다음에 고쳐 쓰일 때까지, 'done' 은 녹음 마무리 안내까지 기다린다.
const drive=(p,steps)=>p.evaluate(async steps=>{const z=t=>new Promise(r=>setTimeout(r,t)),T=performance,$=s=>document.querySelector(s),at=[];let shown=null,done=0;
 const m1=new MutationObserver(()=>{if($('#lkey').textContent==='녹음')shown={t:T.now(),v:parseFloat($('#lval').textContent)}}),m2=new MutationObserver(()=>{if(/녹음했습니다|저장했습니다/.test($('#lmsg').textContent))done=T.now()});m1.observe($('#lval'),{childList:true});m2.observe($('#lmsg'),{childList:true});
 const until=async(f,l)=>{const e=T.now()+15e3;while(!f()){if(T.now()>e)throw Error(l+' 기다리다 끝남');await z(5)}};let seen=null;
 for(const s of steps){if(typeof s==='number')await z(s);else if(s==='lcd'){const t=T.now();await until(()=>shown?.t>=t,'표시창 갱신');seen=shown}else if(s==='done')await until(()=>done>at.at(-1),'녹음 마무리');
  else{at.push(T.now());if(s[0]==='#')$(s).click();else dispatchEvent(new KeyboardEvent('keydown',{code:s,bubbles:true}))}}
 m1.disconnect();m2.disconnect();return{at:at.map(t=>t/1e3),done:done/1e3,lcd:seen&&{t:seen.t/1e3,v:seen.v}}},steps);
const warm=async p=>{await p.click('#play');await p.waitForFunction(()=>document.querySelector('.st.now'));await p.click('#stop');await p.waitForTimeout(700)}; // 소리 장치가 켜지는 시간을 재는 값에서 뺀다
// 정지 뒤 담는 꼬리 .42초. 허용치는 부하 속에서 잰 오차(WAV 최대 .011초, 표시창 최대 .047초)를 조금 넘는 값이다. 표시창은 0.1초 단위로 반올림한다.
const TAIL=.42,WAV=.05,LCD=.1;
const near=(expect,l,tol,got,lo,hi=lo)=>expect(got>=lo-tol&&got<=hi+tol,`${l} ${got.toFixed(2)}초, 누른 간격으로는 ${lo.toFixed(2)}${hi-lo>.01?'에서 '+hi.toFixed(2):''}초`);
const lcd=p=>p.textContent('#lval');
const knob=(p,l)=>p.getByRole('slider',{name:l});
export default {
P46:async({open,expect})=>{
 // 정지 420ms 안에 재녹음. 마우스 단추와 키보드 R, P
 for(const [vp,gap,R,P] of [['desktop',100,'#rec','#stop'],['desktop',300,'#rec','#stop'],['mobile',100,'#rec','#stop'],['mobile',300,'#rec','#stop'],['desktop',100,'KeyR','KeyP']]){const{page,errs,ctx}=await open(vp),w=`${vp} ${R} ${gap}ms 뒤 재녹음: `;await warm(page);
  const{at:[,s1,r2,s2],done,lcd}=await drive(page,[R,400,P,gap,R,1200,'lcd',P,'done']);
  expect(r2-s1<TAIL,w+`정지와 재녹음 사이 ${(r2-s1).toFixed(2)}초가 지적된 구간 안`);
  near(expect,w+'표시창',LCD,lcd.v,lcd.t-r2);
  const f=await save(page);expect(f,w+'WAV 가 저장됨');near(expect,w+'WAV',WAV,f?.sec??0,s2-r2+TAIL,done-r2);expect(f?.rms(.6,1.2)>.01,w+'뒷부분에도 소리 '+f?.rms(.6,1.2).toFixed(4));expect(!errs.length,w+errs.join(' | '));await ctx.close()}
 { // 정지 직후 저장. 앞선 녹음이 있을 때도 옛것이 아니라 방금 것
  const{page,ctx}=await open();await warm(page);
  for(const ms of [1000,2200]){let r;const f=await save(page,async()=>{r=await drive(page,['#rec',ms,'#stop',60,'#save',600])});const[a,b]=r.at;expect(f,`${ms}ms 녹음하고 정지 직후 저장됨`);near(expect,`${ms}ms 녹음, 정지 직후 저장`,WAV,f?.sec??0,b-a+TAIL,r.done-a)}
  await ctx.close()}
 { // 정지 직후 재생만 다시 누르면 앞 녹음은 거기서 끝난다
  const{page,ctx}=await open();await warm(page);const{at:[a,,b]}=await drive(page,['#rec',800,'#stop',100,'#play',700]);const f=await save(page);near(expect,'정지 뒤 바로 재생하면 앞 녹음은 재생을 누른 데서 끝남',WAV,f?.sec??0,b-a);await ctx.close()}
},
N1:async({open,expect})=>{const{page}=await open();const free=await page.locator('.st[data-t="3"]').evaluateAll(a=>a.findIndex(e=>e.getAttribute('aria-pressed')==='false'));const c=page.locator(`.st[data-t="3"][data-i="${free}"]`);await page.click('#acc');await c.click();expect(await c.evaluate(e=>e.classList.contains('hi')),'강세로 켜짐');
 const t0=await c.textContent(),b=await c.boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x,y-45,{steps:5});await page.mouse.up();const t1=await c.textContent();
 expect(await c.evaluate(e=>e.classList.contains('hi')),'밀어도 강세 칸이 그대로 켜져 있음');expect(t1&&t1!==t0,`음이 바뀜 ${t0} → ${t1}`);
 await c.click();expect(await c.getAttribute('aria-pressed')==='false','밀지 않고 누르면 꺼짐');
 await page.click('#acc');await c.click();await page.click('#acc');await c.click();expect(await c.evaluate(e=>e.classList.contains('hi')),'보통 칸을 강세로 누르면 강세가 됨')},
N2:async({open,expect})=>{const{page}=await open();await page.click('#rec');await page.waitForTimeout(400);const k=knob(page,'필터');await k.focus();await page.keyboard.press('ArrowDown');await page.waitForTimeout(300);
 expect(await page.textContent('#lkey')==='필터'&&await lcd(page)===await k.getAttribute('aria-valuenow')+'%','녹음 중에도 손잡이 값이 보임: '+await page.textContent('#lkey')+' '+await lcd(page));
 await page.waitForTimeout(1500);expect(await page.textContent('#lkey')==='녹음'&&parseFloat(await lcd(page))>1.5,'손을 떼면 녹음 시간으로 돌아옴');await page.click('#stop');await page.waitForTimeout(1700);expect(await page.textContent('#lkey')==='빠르기','녹음이 끝나면 빠르기로 돌아옴')},
N3:async({open,expect})=>{const{page}=await open('mobile');await page.click('#clr');await page.click('#play');await page.waitForTimeout(500);
 const r=await page.evaluate(()=>new Promise(res=>{const f=()=>{const e=document.querySelector('.row.sel .st.now:not(.on)');if(!e)return requestAnimationFrame(f);const o=[...document.querySelectorAll('.row.sel .st:not(.now)')][0],s=x=>{const a=getComputedStyle(x,'::after');return a.content!=='none'&&a.boxShadow!=='none'};res({now:s(e),other:s(o)})};f()}));expect(r.now&&!r.other,'모바일에서 지금 칸에만 불빛 테두리: '+JSON.stringify(r))},
N4:async({open,expect})=>{const a=await open();await a.page.click('#share');const h=new URL(a.page.url()).hash;const{page}=await open('desktop',{},h);const o=await page.locator('.tape').evaluateAll(l=>{const r=l.map(e=>e.getBoundingClientRect());return r.slice(1).map((x,i)=>+(r[i].bottom-x.top).toFixed(1))});expect(o.length===5,'카세트 여섯 장');expect(o.every(v=>v<=0),'이웃 카세트가 겹치지 않음: '+o.join(', '))},
N5:async({open,expect})=>{for(const vp of ['mobile','desktop']){const{page}=await open(vp);const d=await page.evaluate(()=>[...document.querySelectorAll('.parts li')].map(li=>{const b=li.querySelector('button').getBoundingClientRect(),q=getComputedStyle(li,'::before'),L=li.getBoundingClientRect(),h=parseFloat(q.lineHeight),top=q.alignSelf==='center'?b.top+(b.height-h)/2:L.top;return Math.abs(top+h/2-(b.top+b.height/2))}));expect(d.length===8&&d.every(v=>v<=2),`${vp} 번호와 제목 높이 차 ${d.map(v=>v.toFixed(1)).join(', ')}`)}},
'2R1':async({open,expect})=>{ // 표본률을 낮춰 보고하게 해서 2초 안에 100초를 넘긴다. 표시창은 실제 녹음 길로 그려진다
 for(const [vp,width] of [['mobile',390],['mobile',360],['desktop',1440]]){const{page,ctx}=await open(vp,{viewport:{width,height:vp==='mobile'?844:900}}),w=width+'px ';
  const over=()=>page.evaluate(()=>{const e=document.querySelector('.lcdin'),r=document.createRange();r.selectNodeContents(document.querySelector('#lval'));const q=getComputedStyle(e),z=e.getBoundingClientRect();return{t:document.querySelector('#lval').textContent,px:+(r.getBoundingClientRect().right-(z.right-parseFloat(q.paddingRight))).toFixed(1),sc:e.scrollWidth-e.clientWidth}});
  const ok=(o,l)=>expect(o.px<=1&&o.sc<=0,w+l+' 표시창 안쪽에 들어감: '+JSON.stringify(o));
  if(vp==='mobile')await page.locator('#tabs button',{hasText:'베이스'}).click();const c=page.locator('.st[data-t="3"][data-i="15"]');await c.focus();for(let i=0;i<24;i++){await page.keyboard.press('+');if((await over()).px>1)break}ok(await over(),'베이스 음');
  await page.click('#rec');await page.waitForTimeout(500);ok(await over(),'짧은 녹음');const H=()=>page.locator('#machine').evaluate(e=>e.offsetHeight),h0=await H();
  await page.evaluate(()=>{const d=Object.getOwnPropertyDescriptor(BaseAudioContext.prototype,'sampleRate');Object.defineProperty(BaseAudioContext.prototype,'sampleRate',{configurable:true,get(){return d.get.call(this)/100}})});await page.waitForTimeout(1000);
  const o=await over();expect(parseFloat(o.t)>=100,w+'100초를 넘김: '+o.t);ok(o,'긴 녹음');const h1=await H();expect(h1===h0,w+`100초를 넘어도 기계 높이가 그대로 ${h0} → ${h1}`);await ctx.close()}
},
'2R2':async({open,expect})=>{const Z=()=>Array(16).fill(0),O=()=>Array(16).fill(1),k=[112,0,100,10,30,0,80],t=(o={})=>({s:[O(),Z(),Z(),O()],b:Z(),k,...o});
 const bad={'소수 음':t({b:[1.5,...Z().slice(1)]}),'불리언 음':t({b:[true,...Z().slice(1)]}),'글자 음':t({b:['3',...Z().slice(1)]}),'소수 손잡이':t({k:[112.5,...k.slice(1)]}),'불리언 손잡이':t({k:[112,true,...k.slice(2)]}),'빈 트랙':t({s:[null,Z(),Z(),O()]}),'글자 트랙':t({s:['1'.repeat(16),Z(),Z(),O()]})};
 for(const [l,x] of Object.entries(bad)){const{page,errs,ctx}=await open();await page.evaluate(v=>localStorage.setItem('tape4',v),JSON.stringify({c:0,t:[x,t()]}));await page.reload();await page.waitForTimeout(300);
  const a=await page.locator('.st[data-t="3"]').evaluateAll(e=>e.map(c=>c.getAttribute('aria-label')).join());expect(!/undefined|NaN/.test(a),l+': 음 이름이 온전함');
  await page.click('#share');const h=new URL(page.url()).hash;expect(/^#p=([0-9a-z]+\.){4}[0-9a-o]{16}\.[0-9a-z]{14}$/.test(h),l+': 주소가 온전함 '+h);
  await page.locator('.tape[data-i="1"]').click();await page.waitForFunction(()=>document.querySelector('#lname').textContent==='비 오는 골목');expect(await page.locator('.st[data-t="0"][aria-pressed=true]').count()===16,l+': 옆의 성한 테이프는 남음');expect(!errs.length,l+': '+errs.join(' | '));await ctx.close()}
},
'2R3':async({open,expect})=>{ // 멈춘 채 소리를 낼 때마다 바늘이 움직였다 돌아오고, 그 뒤에는 화면 갱신이 멈춘다
 const hit=(page,sel,code)=>page.evaluate(async([sel,code])=>{const z=t=>new Promise(r=>setTimeout(r,t)),nd=[...document.querySelectorAll('.nd')],deg=()=>nd.map(e=>+(/\((.+)deg/.exec(e.style.transform)?.[1]??-46));
   if(!window.R){window.R=0;const q=requestAnimationFrame;window.requestAnimationFrame=f=>{window.R++;return q.call(window,t=>{window.R--;const n=performance.now();window.GAP=Math.max(window.GAP,n-(window.PREV??n));window.PREV=n;f(t)})}} // R: 예약해 둔 화면 갱신 수
   window.GAP=0;window.PREV=performance.now();if(code)dispatchEvent(new KeyboardEvent('keydown',{code,bubbles:true}));else document.querySelector(sel).click();
   const m=[-46,-46],end=performance.now()+8000;let still=0;const from=performance.now()+600;while(performance.now()<end&&still<300){await z(10);deg().forEach((v,i)=>m[i]=Math.max(m[i],v));still=R===0&&performance.now()>from?still+10:0}
   return{gap:GAP,top:Math.min(...m),rest:deg(),idle:still>=300}},[sel,code]);
 // 화면이 제때 그려지면 4도 이상, 부하로 드물게 그려지면 꼭대기가 안 그려질 수 있어 1도 이상. 고치기 전 멈춘 바늘은 0.1도 이하였다
 const check=(r,l)=>{expect(r.top>(r.gap<100?-42:-45),l+` 바늘이 움직임: ${r.top.toFixed(1)}, 화면 간격 최대 ${r.gap.toFixed(0)}ms`);expect(r.rest.every(v=>v===-46),l+' 바늘이 제자리로: '+r.rest);expect(r.idle,l+' 뒤에 화면 갱신이 멈춤')};
 // 메아리: 한 번 치고 2.5초 동안 바늘이 떨어졌다가 되오른 폭과, 그동안 화면이 그려진 가장 긴 간격을 잰다.
 // timer 면 화면 갱신 대신 16ms 타이머로 제품의 바늘 계산을 돌린다. 계산과 소리는 제품 것 그대로다.
 const echo=(page,timer)=>page.evaluate(async timer=>{const z=t=>new Promise(r=>setTimeout(r,t)),n=document.querySelector('.nd'),d=()=>+(/\((.+)deg/.exec(n.style.transform)?.[1]??-46);
   window.RAF??=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=timer?f=>setTimeout(()=>f(performance.now()),16):window.RAF;
   let q=performance.now();for(const e=q+12000;performance.now()<e&&performance.now()-q<1000;await z(16))if(d()>-45.9)q=performance.now(); // 앞 울림이 가라앉아 1초 조용할 때까지. 메아리 사이는 0.75초다
   let last=performance.now(),gap=0,go=true,top=-46,low=99,rise=0;const see=()=>{const t=performance.now(),v=d();gap=Math.max(gap,t-last);last=t;if(low===99&&v>top)top=v;if(v<top-3)low=Math.min(low,v);if(low<99)rise=Math.max(rise,v-low);if(go)requestAnimationFrame(see)};requestAnimationFrame(see);
   document.querySelector('.pad[data-t="2"]').click();await z(2500);go=false;gap=Math.max(gap,performance.now()-last);await z(50);return{rise,gap}},timer);
 const DENSE=100,TRIES=3; // 0.1초보다 성기게 그려진 측정은 되오르는 순간을 놓칠 수 있어 버린다
 const hits=async vp=>{const{page,ctx,errs}=await open(vp);
  for(let n=1;n<=(vp==='desktop'?3:1);n++)for(const [t,l] of ['킥','스네어','하이햇','베이스'].entries())check(await hit(page,`.pad[data-t="${t}"]`),`${vp} ${l} 단추 ${n}번째`);
  check(await hit(page,'','KeyA'),vp+' A 키');check(await hit(page,'.st[data-t="0"][data-i="1"]'),vp+' 빈 칸 켜기');expect(!errs.length,vp+' '+errs.join(' | '));await ctx.close()};
 const echoes=async vp=>{const{page,ctx,errs}=await open(vp);await page.evaluate(()=>{for(const [l,key] of [['빠르기','Home'],['메아리','End']])document.querySelector(`[aria-label="${l}"]`).dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true}))});expect(await knob(page,'빠르기').getAttribute('aria-valuenow')==='60'&&await knob(page,'메아리').getAttribute('aria-valuenow')==='100',vp+' 느린 메아리로 맞춤');
  const log=[];let r=null;for(const timer of [false,true]){for(let k=0;k<TRIES&&!r;k++){const x=await echo(page,timer);log.push(`${timer?'계산만':'화면'} ${x.rise.toFixed(1)}도/간격 ${x.gap.toFixed(0)}ms`);if(x.gap<=DENSE)r=x}}
  if(process.env.SHOW)console.log(vp,log.join(', '));
  expect(r,`${vp} 메아리: 유효한 측정이 없음 (${log.join(', ')})`);if(r)expect(r.rise>2,`${vp} 메아리에 바늘이 다시 오름: ${log.join(', ')}`);
  await page.evaluate(()=>{window.requestAnimationFrame=window.RAF});await page.waitForTimeout(3000);check(await hit(page,'.pad[data-t="2"]'),vp+' 메아리 켠 하이햇');expect(!errs.length,vp+' 메아리 '+errs.join(' | '));await ctx.close()};
 await Promise.all(['desktop','mobile'].flatMap(vp=>[hits(vp),echoes(vp)]))
},
P91:async({open,expect})=>{const{page,ctx,errs}=await open('mobile');
 // 손잡이가 화면 위, 가운데, 아래 어디에 있든 돌리는 동안 그 값이 화면 안에서 가려지지 않고 읽힌다
 for(const l of ['빠르기','스윙','필터','공명','테이프','메아리','음량'])for(const at of [.12,.5,.88]){const k=knob(page,l);
  await k.evaluate((e,at)=>{const b=e.closest('.kn').getBoundingClientRect(),room=innerHeight-b.height;scrollTo({top:scrollY+b.top-(at<.3?4:at>.7?room-4:room/2),behavior:'instant'})},at);await page.waitForTimeout(60);
  const b=await k.boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2,v0=await k.getAttribute('aria-valuenow'),d=+v0>50&&l!=='빠르기'?24:-24;await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x,y+d,{steps:3});
  const r=await k.evaluate(e=>{const want=e.getAttribute('aria-valuenow')+(e.dataset.k==='0'?'':'%'),hit=[...document.querySelectorAll('#machine *')].filter(n=>!n.children.length&&n.textContent.trim()===want).map(n=>[n,n.getBoundingClientRect()]).filter(([n,b])=>b.width&&b.top>=0&&b.bottom<=innerHeight&&b.left>=0&&b.right<=innerWidth&&n.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)));return{want,seen:hit.length,px:Math.min(...hit.map(([n])=>parseFloat(getComputedStyle(n).fontSize)))}});
  await page.mouse.up();expect(await k.getAttribute('aria-valuenow')!==v0,`${l} 돌아감`);expect(r.seen>0&&r.px>=13,`${l}(화면 ${at*100}% 자리)을 돌리는 동안 ${r.want} 이 보임`)}
 // 같은 원인: 패턴 단추를 누른 자리에서 안내도 보인다
 for(const id of ['#acc','#share','#save']){await page.locator(id).evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await page.click(id);await page.waitForTimeout(150);const b=await page.locator('#lmsg').evaluate(e=>{const b=e.getBoundingClientRect();return[b.top,b.bottom,innerHeight]});expect(b[0]>=0&&b[1]<=b[2],`${id} 를 누른 자리에서 안내가 보임 ${b.map(Math.round)}`)}
 expect(!errs.length,errs.join(' | '));await ctx.close()},
'3R1':async({open,expect})=>{const{page,ctx}=await open(),name=()=>page.textContent('#lname'),kick=()=>page.locator('.st[data-t="0"]').evaluateAll(a=>a.map(e=>+(e.getAttribute('aria-pressed')==='true')).join(''));
 const u=page.url();await page.evaluate(()=>{location.hash='#p=zzzz.0.0.0.0000000000000000.34002s0a0u0028'});await page.waitForFunction(()=>document.querySelector('#lname').textContent==='받은 테이프');await page.locator('.st[data-t="0"][data-i="0"]').click();const friend=await kick();
 await page.locator('.tape[data-i="0"]').click();await page.waitForFunction(()=>document.querySelector('#lname').textContent==='새벽 택시');await page.waitForTimeout(200);await page.click('#share');const h=page.url();expect(h.includes('#p='),'주소창에 복사용 주소가 있음');await page.waitForTimeout(200);
 await page.reload();await page.waitForTimeout(400);expect(await name()==='새벽 택시','공유 뒤 새로고침해도 내 카세트 그대로: '+await name());
 await page.locator('.tape[data-i="5"]').click();await page.waitForFunction(()=>document.querySelector('#lname').textContent==='받은 테이프');expect(await kick()===friend,'앞서 받은 테이프가 남아 있음');
 // 저장이 막힌 브라우저에서는 주소로라도 되살린다. 다른 창에서는 받은 테이프로 열린다
 await page.click('#share');await page.evaluate(()=>localStorage.clear());await page.reload();await page.waitForTimeout(400);expect(await name()==='받은 테이프'&&await kick()===friend,'저장이 없으면 주소에서 되살림');await ctx.close();
 const b=await open('desktop',{},new URL(h).hash);expect(await b.page.textContent('#lname')==='받은 테이프','다른 사람은 받은 테이프로 열림');
 const m=()=>b.page.textContent('#lmsg');expect((await m()).includes('담았습니다'),'처음 받을 때 안내');await b.page.evaluate(()=>{location.hash='#p=zzzz.0.0.0.0000000000000000.34002s0a0u0028'});await b.page.waitForTimeout(200);expect((await m()).includes('앞서 받은 테이프를'),'앞서 받은 것을 바꿀 때 알림: '+await m());const o=await b.page.locator('.lcdin').evaluate(e=>e.scrollHeight-e.clientHeight);expect(o<=0,'안내가 표시창 안에 들어감 '+o)},
'3R2':async({open,expect})=>{for(const vp of ['desktop','mobile']){const{page,ctx}=await open(vp);if(vp==='mobile')await page.locator('#tabs button',{hasText:'베이스'}).click();const c=i=>page.locator(`.st[data-t="3"][data-i="${i}"]`);
  const a=await c(0).innerText(),b=await c(6).innerText();expect(a!==b,`${vp} 한 옥타브 다른 라가 다르게 적힘: ${a} / ${b}`);expect(await c(0).getAttribute('aria-label')!==(await c(6).getAttribute('aria-label')).replace('7칸','1칸'),vp+' 읽어 주는 이름도 다름');
  const fit=await page.locator('.st[data-t="3"]').evaluateAll(l=>l.every(e=>{const r=document.createRange();r.selectNodeContents(e.firstChild);const q=r.getBoundingClientRect(),b=e.getBoundingClientRect();return!q.width||(q.left>=b.left+3&&q.right<=b.right-3)}));expect(fit,vp+' 음 이름이 칸 안에 들어감');
  await c(14).focus();if(await c(14).getAttribute('aria-pressed')==='true')await page.keyboard.press('Enter');expect(await c(14).getAttribute('aria-pressed')==='false',vp+' 꺼진 칸에서 시작');await page.keyboard.press('+');expect(await c(14).getAttribute('aria-pressed')==='true'&&(await c(14).innerText()).length>0,vp+' 꺼진 칸에서 + 를 누르면 켜지고 음이 보임');await ctx.close()}},
'3R3':async({open,expect})=>{const{page,ctx}=await open('mobile');
 const r=await page.evaluate(()=>{const M=document.querySelector('#machine').getBoundingClientRect(),F=document.querySelector('#pins').parentElement.querySelector('svg').getBoundingClientRect(),S=['#deck','#meters','#lcd','#knobs','#trans','.func','.row.sel .hd','.row.sel .cells'];return{ratio:Math.abs(F.height/F.width/(M.height/M.width)-1),off:[...document.querySelectorAll('#pins button')].map((p,i)=>{const b=p.getBoundingClientRect(),t=document.querySelector(S[i]).getBoundingClientRect(),n=(a,A)=>[(a.x+a.width/2-A.x)/A.width,(a.y+a.height/2-A.y)/A.height],[x,y]=n(b,F),[u,v]=n(t,M);return Math.max(Math.abs(x-u),Math.abs(y-v))}),gap:(()=>{const c=[...document.querySelectorAll('#pins button')].map(p=>p.getBoundingClientRect());let g=99;c.forEach((a,i)=>c.slice(i+1).forEach(b=>g=Math.min(g,Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y)))));return g})()}});
 expect(r.ratio<.03,'도면이 실제 기계와 같은 비율: 차이 '+(r.ratio*100).toFixed(0)+'%');expect(r.off.every(v=>v<.03),'번호가 실제 자리에 있음: '+r.off.map(v=>v.toFixed(2)));expect(r.gap>=44,'번호끼리 겹치지 않음 '+r.gap.toFixed(0));
 const b=page.locator('#recipes button').nth(3);await b.click();expect(await b.textContent()==='넣었습니다','넣은 뒤 문구');await page.locator('.tape[data-i="1"]').click();await page.waitForFunction(()=>document.querySelector('#lname').textContent==='비 오는 골목');expect(await b.textContent()==='베이스에 넣기','다른 카세트에서는 다시 넣을 수 있음');
 await page.locator('.tape[data-i="0"]').click();await page.waitForFunction(()=>document.querySelector('#lname').textContent==='새벽 택시');expect(await b.textContent()==='넣었습니다','넣은 카세트로 돌아오면 넣은 상태');await page.click('#clr');expect(await b.textContent()==='베이스에 넣기','칸을 비우면 다시 넣을 수 있음');await ctx.close()}
};
