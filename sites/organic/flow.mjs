export default async({page,vp,expect})=>{
 const css=k=>page.evaluate(k=>getComputedStyle(document.documentElement).getPropertyValue(k),k),T=s=>page.textContent(s);
 const rest=async i=>{await page.waitForFunction(i=>document.querySelector('#mon').textContent===((i+2)%12+1)+'월'&&!document.querySelector('.drag'),i);await page.waitForTimeout(400)};
 // 손잡이를 끌어 봄으로
 await page.waitForTimeout(2800);const winter=await css('--deep'),k=await page.locator('.knob').boundingBox(),w=page.viewportSize().width;const shot=()=>page.screenshot({clip:{x:0,y:80,width:w,height:300}});const s0=await shot();
 await page.mouse.move(k.x+k.width/2,k.y+k.height/2);await page.mouse.down();await page.mouse.move(w*.4,k.y,{steps:4});await page.mouse.move(w*.155,k.y+10,{steps:6});await page.mouse.up();await rest(1);
 expect(await T('#mon')==='4월'&&(await T('#line')).includes('겹벚꽃'),'손잡이를 끌면 4월이 됨: '+await T('#mon'));
 expect(await css('--deep')!==winter||new Date().getMonth()===3,'페이지 색이 계절을 따라 바뀜');expect(!s0.equals(await shot()),'온실 풍경이 바뀜');
 expect((await T('#now')).includes('목련'),'개화 달력이 같은 달을 가리킴');
 await page.locator('#month').focus();for(let i=0;i<6;i++)await page.keyboard.press('ArrowRight');await rest(7);await page.waitForTimeout(1500);expect(await T('#mon')==='10월'&&await page.evaluate(()=>document.documentElement.dataset.season)==='autumn','화살표 키로 10월까지 넘김');
 // 도감
 await page.locator('.pl',{hasText:'몬스테라'}).click();expect((await T('#care')).includes('Monstera deliciosa'),'식물을 고르면 돌보는 법');await page.click('#wbtn');expect(/다음은 \d+월 \d+일/.test(await T('.wet')),'물 준 날과 다음 날짜');
 // 달력에서 달 고르기
 await page.locator('.mrow button',{hasText:/^7월$/}).click();await rest(4);expect((await T('#now')).includes('수련'),'달력에서 7월을 고름');
 // 지도
 const w0=await T('#walk');await page.locator('.pin',{hasText:'단풍 뜰'}).click();await page.click('#zadd');const w1=await T('#walk');expect(w1.includes('단풍 뜰')&&w0!==w1,'산책길에 넣으면 시간이 늘어남: '+w1);
 // 예약
 await page.click('#next');expect(await page.locator('#days input:enabled').count()>15,'다음 달 날짜');await page.locator('#days label:has(input:enabled)').nth(3).click();
 await page.click('.go');expect((await T('#err')).includes('이름'),'이름 없이 예약하면 안내');
 await page.click('.step button[data-k="c"][data-d="1"]');await page.fill('#name','윤서');await page.click('.go');const t=await T('#ticket');expect(t.includes('윤서')&&t.includes('23,000원')&&t.includes('단풍 뜰'),'입장권에 이름, 금액, 산책길: '+t);
 await page.reload();expect((await T('#ticket')).includes('윤서'),'새로 열어도 예약이 남음');
 await page.click('#ticket button');expect((await T('#ticket'))==='','예약 취소');
};
