export default async({page,vp,expect})=>{
 const top=()=>page.evaluate(()=>scrollY),near=async id=>page.evaluate(i=>Math.abs(document.getElementById(i).getBoundingClientRect().top),id);
 await page.click('#go');await page.waitForFunction(()=>Math.abs(document.querySelector('#story').getBoundingClientRect().top)<160);expect(await top()>600,'표지에서 기사로 이동');
 // 글자 크기
 const fs=()=>page.evaluate(()=>parseFloat(getComputedStyle(document.querySelector('.txt')).fontSize));const a=await fs();await page.click('[data-size="1"]');await page.click('[data-size="1"]');const b=await fs();expect(b>a*1.2,`글자 크게: ${a} → ${b}`);
 // 주석
 await page.click('.ref[data-n="1"]');expect(vp==='mobile'?(await page.textContent('.inl')).includes('널배')&&await page.locator('.inl').isVisible():await page.locator('#n1.hit').isVisible(),'주석을 누르면 뜻이 보임');
 // 물때
 await page.locator('#time').scrollIntoViewIfNeeded();const set=v=>page.evaluate(v=>{const t=document.querySelector('#time');t.value=v;t.dispatchEvent(new Event('input',{bubbles:true}))},v),n=async s=>parseFloat(await page.textContent(s));
 await set(340);const hi=await n('#lvl'),none=await page.textContent('#far');await set(710);const lo=await n('#lvl'),far=await n('#far');expect(hi>8&&lo<1.2,`만조와 간조 높이: ${hi}, ${lo}`);expect(none==='없음'&&far>1.5,`걸어 나갈 거리: ${none} → ${far}`);
 await page.locator('.tide label',{hasText:'조금'}).click();await set(1070);const neap=await n('#lvl');expect(neap>2.5,'조금에는 물이 덜 빠짐: '+neap);
 await page.locator('#time').focus();const c0=await page.textContent('#clock');await page.keyboard.press('ArrowRight');expect(await page.textContent('#clock')!==c0,'화살표 키로 시각 이동');
 await page.click('#play');await page.waitForTimeout(500);await page.click('#play');expect(await page.locator('#time').inputValue()>1080,'하루 흘려보내기와 멈추기');
 // 목차로 이동, 자리 기억
 await page.click('#openToc');await page.locator('#tocList a',{hasText:'구멍의 주인들'}).click();await page.waitForFunction(()=>Math.abs(document.querySelector('#ch3').getBoundingClientRect().top)<160);expect(await page.locator('#toc').isHidden()&&await near('ch3')<160,'목차에서 꼭지로 이동');
 await page.waitForTimeout(300);await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await page.waitForTimeout(200);await page.reload();expect((await page.textContent('#go')).includes('구멍의 주인들'),'다시 열면 읽던 곳: '+await page.textContent('#go'));expect(Math.abs(await fs()-b)<.1,'글자 크기 유지');
 await page.click('#go');await page.waitForFunction(()=>scrollY>innerHeight*2);
 // 낱말
 const w=page.locator('#flow button',{hasText:'그레'});await w.click();expect(await page.locator('.def:visible').count()===1&&(await page.locator('.def:visible').textContent()).includes('백합'),'낱말 뜻 하나만 펼침');
};
