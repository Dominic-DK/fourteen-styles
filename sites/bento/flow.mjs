// 판을 쓰고, 옮기고, 날을 고르고, 시간에 놓고, 하루를 접는 길
const spots=p=>p.evaluate(()=>{const b=document.querySelector('#board').getBoundingClientRect(),o={};for(const t of document.querySelectorAll('.tile')){const r=t.getBoundingClientRect();o[t.dataset.id]=[r.x-b.x,r.y-b.y,r.width,r.height].map(Math.round)}return{o,W:b.width,H:b.height}});
// 빈틈과 겹침: 타일 가장자리를 간격의 절반만큼 넓힌 넓이의 합이 판 넓이와 같고, 서로 겹치지 않는다
const packed=({o,W,H},g)=>{const v=Object.values(o),sum=v.reduce((s,[,,w,h])=>s+(w+g)*(h+g),0),hit=v.some((a,i)=>v.some((b,j)=>j>i&&a[0]<b[0]+b[2]-2&&b[0]<a[0]+a[2]-2&&a[1]<b[1]+b[3]-2&&b[1]<a[1]+a[3]-2));return Math.abs(sum/((W+g)*(H+g))-1)<.01&&!hit};
export default async({page,vp,expect})=>{
 const g=vp==='mobile'?10:12,settle=async()=>{await page.waitForTimeout(150);await page.waitForFunction(()=>![...document.querySelectorAll('.tile')].some(t=>t.getAnimations().length))};
 await page.click('.t-W button[data-d="1"]');expect(await page.textContent('.t-W .cup b')==='4','물 한 잔 더하면 4잔');
 await page.locator('.t-M input').fill('0');expect(await page.textContent('.mw')==='지쳤어요','기분 막대가 표정과 말을 바꿈');
 await page.click('.t-T form button');expect((await page.textContent('.terr')).includes('먼저 적어'),'빈 할 일은 안내');
 await page.fill('.t-T form input','도서관 책 반납');await page.click('.t-T form button');expect((await page.textContent('.t-T ul')).includes('도서관 책 반납')&&(await page.textContent('.t-T h2')).includes('5개'),'할 일 추가와 남은 개수');
 await page.locator('.t-F .mins').fill('10');await page.click('.t-F .play');await page.waitForTimeout(1300);const left=await page.textContent('.t-F .left');expect(/^9:5\d$/.test(left),'집중 타이머가 줄어듦: '+left);await page.click('.t-F .play');
 await page.click('.t-S .play');expect(await page.getAttribute('.t-S .play','aria-label')==='소리 끄기','소리 켜기');await page.click('.t-S .play');

 const a=await spots(page);expect(packed(a,g),'처음 판에 빈틈과 겹침 없음');
 if(vp==='desktop'){await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));const n=await page.locator('.t-O').boundingBox();await page.mouse.move(n.x+12,n.y+n.height-12);await page.mouse.down();await page.mouse.move(n.x-500,n.y-150,{steps:12});await page.mouse.move(n.x-1100,n.y-300,{steps:12});await page.mouse.up();await settle();
  const b=await spots(page);expect(b.o.O[0]<a.o.O[0]-300&&packed(b,g),'달을 끌어 옮기면 나머지가 빈틈없이 다시 채워짐')}
 await page.click('#edit');const c=await spots(page);await page.locator('.t-W .grab').focus();await page.keyboard.press(c.o.W[0]>50?'ArrowLeft':'ArrowRight');await settle();const d=await spots(page);expect(d.o.W[0]!==c.o.W[0]&&packed(d,g),'화살표로 물 타일 옮기기: '+c.o.W+'>'+d.o.W+' '+packed(d,g));
 await page.locator('.t-M .size').click();await settle();const e=await spots(page);expect((e.o.M[2]!==d.o.M[2]||e.o.M[3]!==d.o.M[3])&&packed(e,g),'기분 타일 크기 바꾸기');
 await page.click('#done');await page.reload();await settle();const f=await spots(page);const far=Object.keys(e.o).filter(k=>e.o[k].some((v,i)=>Math.abs(v-f.o[k][i])>2));expect(!far.length,'새로 열어도 배치 유지: '+far.map(k=>k+e.o[k]+'>'+f.o[k]));

 await page.locator('.words label',{hasText:'시험'}).click();expect((await page.textContent('#why')).includes('50분'),'시험 날 설명');await page.click('#apply');await page.waitForTimeout(700);await settle();
 const x=await spots(page);expect(x.o.F[0]===0&&x.o.F[1]===0&&packed(x,g)&&(await page.textContent('.t-F .left'))==='50:00','시험 판을 올리면 집중이 맨 앞, 50분');

 await page.locator('#chips label',{hasText:'걸음'}).click();await page.click('.hours button[data-h="19"]');expect(await page.getAttribute('.hours button[data-h="19"]','aria-label')==='19시, 걸음','19시에 걸음 놓기');await page.click('.hours button[data-h="19"]');expect((await page.getAttribute('.hours button[data-h="19"]','aria-label')).includes('비어'),'한 번 더 누르면 비움');

 expect((await page.textContent('#sheet')).includes('4잔'),'하루 문장에 마신 물이 들어감');await page.click('#fold');await page.waitForFunction(()=>document.querySelector('#fold').textContent==='다시 펼치기');
 expect(await page.textContent('.t-W .cup b')==='0'&&!(await page.textContent('.t-T ul')).includes('코트')&&(await page.textContent('.t-T ul')).includes('도서관'),'접으면 물은 0, 끝낸 일은 빠지고 남은 일은 넘어감');
 await page.click('#fold');expect(await page.textContent('.t-W .cup b')==='4','다시 펼치면 기록이 돌아옴');
};
