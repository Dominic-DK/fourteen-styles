export default async({page,vp,expect})=>{
 const m=vp==='mobile',tab=async v=>{if(m)await page.click(`.tabs [data-v="${v}"]`)},num=async s=>parseFloat((await page.textContent(s)).replace(/,/g,''));
 const clear=()=>page.waitForFunction(()=>/선명합니다/.test(document.querySelector('#eye').getAttribute('aria-label')));
 await tab('depth');const p0=await num('#vp'),t0=await num('#vt'),wall=await page.locator('#prof #pd').innerHTML();
 await page.locator('#zr').fill('3700');const p1=await num('#vp'),t1=await num('#vt');
 expect(p1>p0*3.5&&t1<t0&&wall!==await page.locator('#prof #pd').innerHTML(),`깊어지면 압력이 오르고 수온이 내려감: ${p0}→${p1}, ${t0}→${t1}`);
 await tab('cam');await page.click('.go');expect((await page.textContent('#msg')).includes('신호가 없습니다'),'신호 없이 기록하면 안내');
 await tab('scan');const hit=page.locator('#hits button:not(.ok)');expect(await hit.count()>0,'3,700 m에 새 신호가 잡힘');
 await page.click('#hits [data-id="24"]');await tab('cam');await page.click('.go');expect((await page.textContent('#msg')).includes('흐립니다'),'화면이 흐리면 기록을 막음');
 await clear();await page.click('.go');expect((await page.textContent('#msg')).includes('분류를 고르지'),'분류 없이 기록하면 안내');
 await page.locator('.lamp label',{hasText:'청색'}).click();expect((await page.textContent('#eyemsg')).includes('청색'),'조명 바꾸기');
 await page.locator('#cls label',{hasText:'심해아귀'}).click();await page.click('.go');expect((await page.textContent('#msg')).includes('확인 필요')&&(await page.textContent('#msg')).includes('연기'),'틀린 분류는 확인 필요와 단서');
 await page.locator('#cls label',{hasText:'열수분출공'}).click();await page.click('.go');expect((await page.textContent('#msg')).includes('기록했습니다')&&await page.locator('#msg.good').count()===1,'맞는 분류로 고쳐 기록');
 await page.click('#next');await page.waitForFunction(()=>!/24|없음/.test(document.querySelector('#sname').textContent));expect(!(await page.textContent('#sname')).includes('24'),'다음 신호로 이동');
 await tab('log');const all=await page.locator('#rows tr').count();await page.locator('#flt label',{hasText:'열수분출공'}).click();const v=await page.locator('#rows tr').count();expect(v>=2&&v<all&&(await page.locator('#rows [data-id="24"]').count())===1,'새 기록이 표에 있고 분류로 걸러짐');
 await page.locator('#flt label',{hasText:'전체'}).click();if(m)await page.selectOption('#srt','z,-1');else{await page.click('th[data-k=z] button');await page.click('th[data-k=z] button')}
 const zs=(await page.locator('#rows .z').allTextContents()).map(s=>parseInt(s.replace(/,/g,'')));expect(zs[0]===3780&&zs.every((x,i)=>!i||x<=zs[i-1]),'깊은 순 정렬: '+zs);
 const [dl]=await Promise.all([page.waitForEvent('download'),page.click('#csv')]);const fs=await import('node:fs');const csv=fs.readFileSync(await dl.path(),'utf8');expect(csv.split('\n').length===all+1&&csv.includes('열수분출공'),'CSV 줄 수와 내용');
 await page.reload();await tab('log');expect(await page.locator('#rows [data-id="24"]').count()===1,'새로 열어도 기록 유지');
 await page.click('#rows [data-id="24"] button');expect(await page.locator('#rows [data-id="24"]').count()===0,'기록 지우기');await page.click('#undo');expect(await page.locator('#rows [data-id="24"]').count()===1,'지운 기록 되돌리기');
};
