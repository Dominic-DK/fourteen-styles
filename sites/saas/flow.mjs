export default async({page,vp,expect})=>{
 const st=s=>page.waitForFunction(s=>document.body.dataset.demo===s,s,{timeout:9000}),ms=async()=>+(await page.textContent('#vMs')).replace(/\D/g,'');
 const calm=await ms();await page.click('#heroGo');await st('ring');
 await page.waitForTimeout(700);const hot=await ms();expect(hot>calm*4,`장애가 나면 응답 시간이 치솟음 ${calm} → ${hot}`);
 expect((await page.textContent('#push')).includes('결제'),'알림에 무엇이 망가졌는지 적힘');await page.click('#push button');await st('look');
 expect(await page.locator('[data-a=undo]').isDisabled(),'원인을 고르기 전에는 되돌릴 수 없음');
 await page.click('[data-c="1"]');await page.click('[data-a=undo]');await st('try');await st('look');
 expect(await page.locator('[data-c="1"]').isDisabled()&&await ms()>calm*4,'틀린 원인을 되돌리면 낫지 않고 후보에서 빠짐');
 await page.click('[data-c="0"]');expect((await page.textContent('.ev')).includes('pool.max: 5'),'고른 원인의 바뀐 줄이 보임');await page.click('[data-a=undo]');await st('done');
 expect(await ms()<calm*2,'맞는 원인을 되돌리면 회복');const log=await page.textContent('#rLines');expect(log.includes('결제 서버 2.41.0 되돌림')&&log.includes('해결'),'시연 기록이 회고로 옮겨짐');
 await page.fill('#todoIn','배포 전에 부하 시험');await page.press('#todoIn','Enter');const[dl]=await Promise.all([page.waitForEvent('download'),page.click('#rSave')]);expect(dl.suggestedFilename()==='relay-review.md','회고를 파일로 받음');
 const calls=async()=>parseInt(await page.textContent('#gcalls'));const set=(s,v)=>page.locator(s).fill(String(v));await set('#win',0);const a=await calls();await set('#win',12);const b=await calls();expect(a===287&&b===5,`묶으면 전화가 줄어듦 ${a} → ${b}`);await set('#win',40);expect((await page.textContent('#gnote')).includes('섞였'),'너무 넓게 묶으면 경고');
 const who=await page.textContent('#dWho');await page.locator('#crew button',{hasText:who.replace('님','')}).click();expect(await page.textContent('#dWho')!==who,'당번을 빼면 다른 사람이 받음');await page.focus('#knob');const t0=await page.textContent('#dTime');await page.keyboard.press('ArrowRight');expect(await page.textContent('#dTime')!==t0,'화살표로 시각을 돌림');
 const v=()=>page.locator('#won').getAttribute('data-v');await set('#ppl',40);expect(await v()==='450000','40명 요금 450,000원: '+await v());await page.locator('.seg label').nth(1).click();expect(await v()==='375000','1년치는 두 달 빠짐: '+await v());
 if(vp==='desktop')await page.keyboard.press('Control+k');else await page.click('.kbtn');await page.fill('#pq','12명');await page.keyboard.press('Enter');expect(await page.inputValue('#ppl')==='12','명령 창에서 인원 바꾸기');
 await page.click('.foot [data-palette]');await page.fill('#pq','ㄷㅂㅅㄱ');expect((await page.textContent('#pl')).includes('당번 시계'),'초성으로 명령 찾기');await page.keyboard.press('Escape');
 await page.fill('#team','새벽반');await page.fill('#mail','ops@');await page.click('#join button');expect((await page.textContent('#jerr')).includes('메일'),'메일이 틀리면 안내');await page.fill('#mail','ops@team.kr');await page.click('#join button');
 await page.reload();expect((await page.textContent('#joined')).includes('새벽반')&&(await page.textContent('#todos')).includes('부하 시험'),'새로 열어도 작업 공간과 회고가 남음');
};
