export default async({page,vp,expect})=>{
 const css=(s,p)=>page.locator(s).first().evaluate((e,p)=>getComputedStyle(e).getPropertyValue(p),p),wait=ms=>page.waitForTimeout(ms);
 const lit=+await css('.hero .lt','opacity');await page.click('.plate');await wait(700);const dark=+await css('.hero .lt','opacity');expect(lit>.95&&dark<.05,`스위치를 누르면 사진 속 불이 꺼짐 ${lit} ${dark}`);
 const bg=await css('body','background-color');await page.click('.plate');await wait(1100);expect(bg!==await css('body','background-color')&&+await css('.hero .lt','opacity')>.95,'다시 누르면 페이지까지 밝아짐');
 const k0=await css('html','--k');await page.focus('#knob');await page.keyboard.press('End');await wait(500);expect(await page.getAttribute('#knob','aria-valuenow')==='5000'&&k0!==await css('html','--k'),'다이얼 키보드로 5000K');
 await page.locator('#knob').scrollIntoViewIfNeeded();const b=await page.locator('#knob').boundingBox(),cx=b.x+b.width/2,cy=b.y+b.height/2;await page.mouse.move(cx+30,cy);await page.mouse.down();await page.mouse.move(cx,cy-30,{steps:6});await page.mouse.up();const k=+await page.getAttribute('#knob','aria-valuenow');expect(k<4500&&k>3900,'다이얼을 돌리면 색온도가 내려감 '+k);
 const w=await page.textContent('#watt');await page.click('.lm[data-l=pillar]');expect(w.includes('22W')&&(await page.textContent('#watt')).includes('13W'),'선반에서 기둥만 끄면 전력이 줄어듦');
 await page.click('.l-dome');await page.waitForSelector('#detail[open]');await wait(900);expect((await page.textContent('#dn'))==='반달','상세 열림');
 await page.locator('#fin label',{hasText:'황동'}).click();expect(await css('#detail .fc path','fill')!=='none','마감이 사진에 입혀짐');
 for(let i=0;i<5;i++)await page.click('[data-q="1"]');expect((await page.textContent('#dmsg')).includes('다섯'),'여섯 개째는 안내');for(let i=0;i<3;i++)await page.click('[data-q="-1"]');
 await page.click('#dform .solid');await page.waitForSelector('#cart[open]');expect((await page.textContent('#total'))==='840,000원','반달 두 개 합계');
 await page.click('#cclose');await page.click('#dclose');await page.waitForSelector('#detail:not([open])',{state:'attached'});await wait(900);
 await page.click('[data-part=part-base]');expect((await page.textContent('#total'))==='910,000원','부품까지 합계');
 await page.reload();await wait(500);expect((await page.textContent('#cnt')).trim()==='3','새로 열어도 장바구니 유지');expect(await page.getAttribute('#knob','aria-valuenow')===String(k),'색온도 유지');
 await page.click('#bag');await page.locator('#cart .rm').last().click();await page.click('[data-order]');await page.click('#order .solid');expect((await page.textContent('#order .err')).includes('이름'),'이름 없이 주문하면 안내');
 await page.fill('#order [name=name]','한지우');await page.fill('#order [name=addr]','포천시 이동면 화동로 12');await page.click('#order .solid');expect((await page.textContent('#cbody')).includes('한지우')&&(await page.textContent('#ono')).includes('840,000원')&&(await page.textContent('#cnt')).trim()==='0','주문 완료와 비워진 장바구니');
 await page.click('#cclose');
};
