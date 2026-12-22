export default async({page,vp,expect})=>{
 const all=await page.locator('#list li').count();await page.locator('.filter label',{hasText:'강연'}).click();
 const n=await page.locator('#list li').count();expect(n>0&&n<all,'종류로 거르기');expect((await page.locator('#list .k').allTextContents()).every(t=>t==='강연'),'강연만 남기');
 await page.locator('#list a',{hasText:'공항 표지판'}).click();expect((await page.textContent('#sum')).includes('2월 20일 15:00')&&(await page.textContent('#sum')).includes('16,000원'),'고른 강연의 날짜와 값이 예약에 들어감: '+await page.textContent('#sum'));expect((await page.textContent('#ticket')).includes('공항 표지판'),'입장권이 미리 그려짐');
 await page.locator('.filter label',{hasText:'전체'}).click();await page.locator('#list a',{hasText:'격자와 그 바깥'}).click();
 const before=await page.locator('#poster').innerHTML();await page.locator('#txt').fill('바람 부는 날');await page.locator('#cols').fill('9');const after=await page.locator('#poster').innerHTML();expect(before!==after&&after.includes('바람'),'포스터가 문장과 열을 따라 바뀜');
 const [dl]=await Promise.all([page.waitForEvent('download'),page.click('#save')]);expect(dl.suggestedFilename().endsWith('.svg'),'포스터 저장');
 await page.click('.go');expect((await page.textContent('#err')).length>5,'이름 없이 예약하면 안내');
 await page.fill('#name','한지우');await page.click('.step button[data-d="1"]');await page.locator('#times label',{hasText:'16:00'}).click();await page.click('.go');
 const t=await page.textContent('#ticket');expect(t.includes('한지우')&&t.includes('16:00')&&t.includes('36,000원'),'입장권에 이름, 시각, 금액: '+t);
 await page.reload();expect((await page.textContent('#ticket')).includes('한지우'),'새로 열어도 예약 유지');
 expect(await page.locator('#days input:disabled').count()===1,'휴관일은 고를 수 없음');
};
