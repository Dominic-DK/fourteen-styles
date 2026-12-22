import fs from 'node:fs';
export default async({page,vp,expect})=>{
 const m=vp==='mobile',txt=s=>page.textContent(s),val=l=>page.getByRole('slider',{name:l}).getAttribute('aria-valuenow').then(Number);
 await page.click('#save');expect((await txt('#lmsg')).includes('저장할 녹음이 없습니다'),'녹음 없이 저장하면 안내');
 // 칸 누르기
 const c=page.locator('.st[data-t="0"][data-i="1"]');await c.click();expect(await c.getAttribute('aria-pressed')==='true','빈 칸을 누르면 켜짐');
 // 손잡이: 화살표, 휠, 끌기
 const k=page.getByRole('slider',{name:'빠르기'});await k.scrollIntoViewIfNeeded();await k.focus();const b0=await val('빠르기');for(let i=0;i<4;i++)await page.keyboard.press('ArrowUp');expect(await val('빠르기')===b0+4,'화살표로 빠르기 +4');
 const b=await k.boundingBox();if(!m){await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.mouse.wheel(0,-100);expect(await val('빠르기')>b0+4,'휠로 빠르기 올림')}
 const f=page.getByRole('slider',{name:'필터'}),q=await f.boundingBox(),f0=await val('필터');await page.mouse.move(q.x+q.width/2,q.y+q.height/2);await page.mouse.down();await page.mouse.move(q.x+q.width/2,q.y+q.height/2+40,{steps:4});await page.mouse.up();expect(await val('필터')<f0-10,'끌어서 필터 내림');
 // 녹음해 WAV로: 실제 파형을 읽는다
 await page.click('#rec');await page.waitForTimeout(1500);const now=await page.locator('.strip .now').count(),needle=await page.locator('.nd').first().evaluate(e=>+/rotate\((.+?)deg/.exec(e.style.transform)?.[1]);
 expect(now===1&&await page.locator('#rec[aria-pressed=true]').count()===1,'녹음하면 재생 위치가 움직임');expect(needle>-45,'바늘이 소리에 반응: '+needle);
 await page.click('#stop');await page.locator('#lmsg',{hasText:'녹음했습니다'}).waitFor();const [d]=await Promise.all([page.waitForEvent('download'),page.click('#save')]);const w=fs.readFileSync(await d.path());let s=0;const n=(w.length-44)/2;for(let i=0;i<n;i++)s+=(w.readInt16LE(44+i*2)/32768)**2;const rms=Math.sqrt(s/n);
 expect(d.suggestedFilename().endsWith('.wav')&&w.toString('latin1',0,4)==='RIFF'&&rms>.02,'WAV에 실제 소리: RMS '+rms.toFixed(4));
 // 주소로 나누고, 새 창에서 받는다
 await page.click('#share');const u=page.url();expect(u.includes('#p='),'주소에 패턴이 담김');const p2=await page.context().newPage();await p2.goto(u);expect((await p2.textContent('#lname'))==='받은 테이프'&&await p2.locator('.st[data-t="0"][data-i="1"]').getAttribute('aria-pressed')==='true','주소로 연 패턴이 같음');await p2.goto('about:blank');await p2.goto(u.slice(0,-9));expect((await p2.textContent('#lmsg')).includes('읽지 못했습니다'),'잘린 주소 안내');await p2.close();
 // 카세트 교체와 유지
 await page.locator('.tape[data-i="2"]').click();await page.waitForFunction(()=>document.querySelector('#lname').textContent==='고무공');expect(await val('빠르기')===126,'카세트를 넣으면 빠르기도 바뀜');
 if(m)await page.locator('#tabs button',{hasText:'베이스'}).click();const n1=page.locator('.st[data-t="3"][data-i="2"]');await n1.focus();const t0=await n1.textContent();await page.keyboard.press('+');expect(await n1.textContent()!==t0,'베이스 음 올리기');
 await page.waitForTimeout(250);await page.goto(page.url().split('#')[0]);expect(await txt('#lname')==='고무공'&&await n1.textContent()!==t0,'새로 열어도 고친 테이프 유지');
 await page.click('#orig');expect(await n1.textContent()===t0,'처음대로 되돌리기');
};
