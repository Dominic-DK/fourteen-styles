export default async({page,vp,sites,expect})=>{
 const seen=new Set();for(const s of sites){await page.locator(`#pick label:has([value=${s.slug}])`).click();await page.waitForFunction(k=>document.querySelector('#stage').dataset.s===k,s.slug);
  const r=await page.evaluate(()=>{const h=document.querySelector('#h'),c=getComputedStyle(h),b=h.getBoundingClientRect(),o=document.querySelector('#open').getBoundingClientRect(),p=document.querySelector('#pick').getBoundingClientRect();return{at:`y${scrollY} 글 ${Math.round(b.left)},${Math.round(b.top)},${Math.round(b.right)} 단추 ${Math.round(o.bottom)} 띠 ${Math.round(p.top)}`,k:c.fontFamily+c.fontSize+getComputedStyle(document.querySelector('#stage')).background.slice(0,80),in:b.left>=-2&&b.right<=innerWidth+2&&b.top>=0&&o.bottom<=p.top+2}});
  seen.add(r.k);expect(r.in,`${s.slug} 무대 글이 화면 안에 있음 (${r.at})`);expect((await page.getAttribute('#open','href'))===`sites/${s.slug}/`,`${s.slug} 버튼이 사이트로 감`)}
 expect(seen.size===sites.length,`서로 다른 모습 ${seen.size}`);
 await page.keyboard.press('ArrowLeft');expect(await page.evaluate(()=>document.querySelector('#stage').dataset.s)!==undefined&&await page.locator('#pick :checked').inputValue()==='maxi','화살표 키로 이동');
 for(const s of sites){const r=await page.request.get(new URL(`sites/${s.slug}/`,page.url().split('#')[0]).href);expect(r.ok(),`${s.slug} 열림`)}
 await page.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=600){scrollTo(0,y);await new Promise(r=>setTimeout(r,60))}});await page.waitForTimeout(400);
 expect(await page.locator('#list img').evaluateAll(a=>a.length===14&&a.every(i=>i.complete&&i.naturalWidth>600)),'화면 14장이 모두 뜸');
 expect(await page.locator('#bars li').count()===14,'근거 막대 14개');
};
