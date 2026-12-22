export default async({page,vp,expect})=>{
 const lv=()=>page.waitForFunction(()=>+document.querySelector('#player').dataset.level>.01,null,{timeout:4000}).then(()=>true,()=>false);
 await page.click('#play');expect(await lv(),'재생하면 소리 파형이 0이 아님');
 await page.waitForFunction(()=>document.querySelector('#pnow').textContent!=='0:00');expect(await page.getAttribute('#play','aria-label')==='일시정지','재생 중에는 일시정지 버튼');
 const t1=await page.textContent('#ptitle'),a1=await page.textContent('#partist');await page.click('#next');expect(await page.textContent('#partist')!==a1&&await page.textContent('#ptitle')===t1,'다음 곡은 같은 음반의 밤 버전');expect(await lv(),'밤 버전도 소리가 남');
 const box=()=>page.locator('#player').boundingBox(),b0=await box(),g=await page.locator('#grip').boundingBox();await page.mouse.move(g.x+60,g.y+20);await page.mouse.down();await page.mouse.move(g.x+20,g.y-120,{steps:6});await page.mouse.up();const b1=await box();expect(b0.y-b1.y>80,'플레이어 창을 끌어 옮김');
 await page.click('.case[data-i="3"] .spine');await page.click('.case[data-i="3"] .info [data-v="0"]');if(await page.getAttribute('#player','data-state')!=='play')await page.click('.case[data-i="3"] .info [data-v="0"]');
 expect((await page.textContent('#ptitle'))==='네 겹 매듭'&&await page.getAttribute('html','data-rec')==='3'&&await lv(),'꽂이에서 고른 음반이 재생되고 색이 바뀜');
 await page.locator('#cd').focus();const v0=+await page.getAttribute('#seek','aria-valuetext').then(s=>s.slice(2,4));for(let i=0;i<4;i++)await page.keyboard.press('ArrowRight');const v1=+await page.getAttribute('#seek','aria-valuetext').then(s=>s.slice(2,4));expect(v1-v0>=19,`음반을 돌려 앞으로 감기 ${v0}→${v1}`);
 await page.click('#dplay');expect(await page.getAttribute('#player','data-state')==='stop','아래 작은 창에서 멈춤');
 await page.click('.gig[data-i="0"] button');await page.click('.gig[data-i="4"] button');expect((await page.textContent('#mine')).includes('77,000원'),'맡은 자리 합계');expect(await page.locator('.gig[data-i="2"] button').isDisabled(),'매진 공연은 못 고름');
 await page.click('#form [type=submit]');expect((await page.textContent('#e1')).includes('입력'),'빈 이메일 안내');await page.fill('#mail','chroma@');await page.locator('[name=k]').first().uncheck();await page.click('#form [type=submit]');expect((await page.textContent('#e1')).includes('다시')&&(await page.textContent('#e2')).length>5,'잘못된 주소와 빈 선택 안내');
 await page.fill('#mail','listener@example.com');await page.locator('[name=k]').last().check();await page.click('#form [type=submit]');expect((await page.textContent('#signed')).includes('공연 예매'),'신청 완료');
 await page.reload();expect((await page.textContent('#mine')).includes('2자리')&&await page.locator('#signed').isVisible(),'새로 열어도 자리와 신청이 남음');
};
