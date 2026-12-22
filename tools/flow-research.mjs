export default async({page,vp,sites,expect})=>{
 expect(await page.locator('#m tbody tr').count()===14,'표 14줄');const sums=await page.locator('#m tbody tr').evaluateAll(r=>r.map(t=>[t.querySelectorAll('i.y').length,+t.querySelector('.sum').textContent]));
 expect(sums.every(([a,b])=>a===b),'합계가 칸 수와 같음');expect(sums.every((x,i)=>!i||sums[i-1][1]>=x[1]),'많은 순');
 await page.locator('#m tbody button').first().click();expect(await page.locator('#m tbody button').first().getAttribute('aria-pressed')==='true','줄 강조');
 const t=await page.locator('#s dd').allTextContents();expect(t.length===70&&t.every(x=>x.length>30),'스타일마다 본 것과 한 일');expect(await page.locator('#s a[href*="google.com"]').count()>=12&&await page.locator('#s a[href*="pinterest.com"]').count()>=6,'검색 화면으로 가는 링크');
 expect((await page.locator('#lim p').count())>=4,'한계');for(const s of sites){expect(await page.locator(`#s a[href="../sites/${s.slug}/"]`).count()===1,s.slug+' 연결')}
};
