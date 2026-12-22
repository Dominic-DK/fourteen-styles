export default async({page,vp,expect})=>{
 const txt=s=>page.textContent(s),num=s=>+s.match(/-?\d+/)[0];
 // 하늘 픽셀: 유리에 가리지 않은 띠의 평균 밝기와 색
 const sky=async()=>{await page.waitForTimeout(1300);return page.evaluate(()=>window.cumulusProbe())};
 const set=async h=>{await page.locator('#time').evaluate((e,h)=>{e.value=h;e.dispatchEvent(new Event('input',{bubbles:true}))},h)};
 await page.locator('#cities label',{hasText:'서울'}).click();
 await set(13);const day=await sky(),t13=num(await txt('#feel'));
 await set(23);const night=await sky();
 expect(day.lum>night.lum*2.5,`한낮 하늘이 한밤보다 밝음: ${day.lum.toFixed(2)} / ${night.lum.toFixed(2)}`);
 expect(await page.evaluate(()=>document.documentElement.classList.contains('dark')),'밤에는 유리와 글자 색이 뒤집힘');
 const uv=await txt('#uvv');expect(num(uv)===0,'밤 자외선은 0: '+uv);
 const b=await page.locator('#chart').boundingBox();await page.locator('#chart').scrollIntoViewIfNeeded();const c=await page.locator('#chart').boundingBox();
 await page.mouse.move(c.x+c.width*.9,c.y+c.height*.5);await page.mouse.down();await page.mouse.move(c.x+c.width*.5,c.y+c.height*.5,{steps:6});await page.mouse.up();
 const v=+await page.inputValue('#time');expect(Math.abs(v-12)<1.3,'손잡이를 끌면 한낮으로: '+v);
 await page.focus('#time');await page.keyboard.press('ArrowRight');expect(+await page.inputValue('#time')===v+.25,'화살표 키로 15분 이동');
 const cText=await txt('#feel');await page.locator('.unit label',{hasText:'°F'}).click();const fText=await txt('#feel');expect(Math.abs(num(fText)-(num(cText)*1.8+32))<=1.5,`섭씨를 화씨로: ${cText} → ${fText}`);
 await page.locator('.unit label',{hasText:'°C'}).click();
 const ms=parseFloat(await txt('#wv'));await page.click('#wu');const kh=parseFloat(await txt('#wv'));expect(Math.abs(kh-ms*3.6)<=2,`바람 단위: ${ms} → ${kh}`);await page.click('#wu');
 await page.locator('#cities label',{hasText:'제주'}).click();await set(14);expect((await txt('#cond')).includes('비')&&(await txt('#place'))==='제주','제주 오후 2시는 비: '+await txt('#cond'));
 await page.locator('#cities label',{hasText:'서울'}).click();
 const label=await txt('#dlabel');await page.locator('#days button').nth(3).click();expect(await txt('#dlabel')!==label&&await page.locator('#days button').nth(3).getAttribute('aria-pressed')==='true','다른 날을 고르면 그날의 그래프로');
 await page.locator('.what label',{hasText:'별 보기'}).click();const best=await txt('#best');await page.click('#see');const h=+await page.inputValue('#time');expect(h>=18||h<6,`별 보기 추천은 밤: ${best}, ${h}시`);
 await page.click('#play');const p0=+await page.inputValue('#time');await page.waitForTimeout(700);await page.click('#play');const p1=+await page.inputValue('#time');expect(p0!==p1||p1!==h,'재생하면 시간이 흐름');
 await page.locator('#cities label',{hasText:'리스본'}).click();await page.reload();expect(await txt('#place')==='리스본','새로 열어도 고른 도시 유지');
};
