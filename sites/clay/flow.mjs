export default async({page,vp,expect})=>{
 const say=id=>page.textContent(`#${id} .say`),stars=()=>page.locator('#total').textContent().then(Number),wait=n=>page.waitForFunction(n=>+document.querySelector('#total').textContent===n,n);
 // 세기: 빈 그릇, 다른 과일, 너무 많이, 딱 맞게
 await page.click('#count .done');expect((await say('count')).includes('비었어'),'빈 그릇이면 담아 달라고 안내');
 await page.locator('.fruit:not([data-kind=apple])').first().click();expect((await say('count')).includes('사과가 먹고 싶어')&&await page.getAttribute('.numeral','aria-label')==='그릇에 0개','다른 과일은 돌려보냄');
 const apple=page.locator('.fruit[data-kind=apple]');for(let i=0;i<4;i++)await apple.nth(i).click();expect(await page.getAttribute('.numeral','aria-label')==='그릇에 4개','사과 네 개를 세어 숫자가 4로 바뀜');
 await page.click('#count .done');expect((await say('count')).includes('너무 많아'),'넘치면 도로 꺼내라고 안내');
 await page.waitForTimeout(700);await page.locator('.fruit.in').last().focus();await page.keyboard.press('Enter');await page.click('#count .done');await wait(1);expect(await stars()===1,'딱 세 개면 별 하나');
 // 다음 판: 끌어서 담기
 await page.click('#count .done');await page.waitForTimeout(1200);const kind=await page.getAttribute('#count','data-kind'),f=await page.locator(`.fruit[data-kind=${kind}]`).first().boundingBox(),b=await page.locator('.bowl.front').boundingBox();
 await page.mouse.move(f.x+f.width/2,f.y+f.height/2);await page.mouse.down();await page.mouse.move(b.x+b.width/2,b.y+b.height*.2,{steps:8});await page.waitForTimeout(300);await page.mouse.up();expect(await page.getAttribute('.numeral','aria-label')==='그릇에 1개','끌어다 담아도 셈');
 // 모으기: 2와 4는 크고, 떼고, 2와 3은 딱
 await page.locator('#gather').scrollIntoViewIfNeeded();const lump=v=>page.locator(`.lump[data-v="${v}"]`).first();
 await lump(2).click({force:true});await lump(4).click({force:true});await page.locator('.lump[data-v="6"]').waitFor();expect((await say('gather')).includes('커졌어'),'목표보다 크면 떼어 보라고 안내');
 await page.click('#gather .done');expect(await page.locator('.lump').count()===4,'다시 떼면 네 덩이');await lump(2).click({force:true});await lump(3).click({force:true});await wait(2);expect(await page.locator('.lump').count()===3&&(await say('gather')).includes('딱 맞아'),'2와 3을 붙이면 5');
 // 차례로
 await page.locator('#order').scrollIntoViewIfNeeded();await page.click('.step[data-n="5"]');expect((await say('order')).includes('1 먼저'),'건너뛰면 먼저 밟을 수를 알려 줌');
 for(let n=1;n<10;n++){await page.locator(`.step[data-n="${n}"]`).click();await page.waitForTimeout(120)}await wait(3);expect((await page.textContent('#order .done')).includes('거꾸로'),'아홉까지 밟으면 거꾸로 놀이가 열림');
 // 짝
 await page.locator('.tiles').scrollIntoViewIfNeeded();const vs=await page.locator('.tile').evaluateAll(t=>t.map(e=>e.dataset.v)),j=vs.findIndex((v,i)=>i&&v!==vs[0]);await page.locator('.tile').nth(0).click();await page.locator('.tile').nth(j).click();expect((await say('pair')).includes('달라'),'다른 짝이면 다르다고 말함');await page.waitForTimeout(1300);
 const x0=(await page.locator('.snail').boundingBox()).x;for(const v of new Set(vs)){const t=page.locator(`.tile[data-v="${v}"]`);await t.nth(0).click();await t.nth(1).click();await page.waitForTimeout(80)}await wait(4);await page.waitForTimeout(400);expect((await page.locator('.snail').boundingBox()).x<x0-100,'짝을 찾으면 달팽이가 딸기까지 감');
 await page.reload();expect(await stars()===4,'새로 열어도 별 네 개 유지');
 await page.click('#wipe');expect(await stars()===4,'한 번 눌러서는 지우지 않음');await page.click('#wipe');expect(await stars()===0,'두 번 누르면 별을 비움');
};
