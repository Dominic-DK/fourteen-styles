export default async({page,vp,expect})=>{
 await page.waitForSelector('#pit[data-rest]',{timeout:9000,state:'attached'});
 const bk=page.locator('#pit button.bd').first(),box=async l=>l.boundingBox();
 // 가려지지 않은 책을 골라 던진다
 const pick=await page.evaluate(()=>{for(const b of document.querySelectorAll('#pit button.bd')){const r=b.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;if(y>120&&b.contains(document.elementFromPoint(x,y)))return{x,y,n:b.getAttribute('aria-label')}}});
 const it=page.locator(`#pit button[aria-label="${pick.n}"]`),w=page.viewportSize().width,to=pick.x<w/2?w*.8:w*.2;
 await page.mouse.move(pick.x,pick.y);await page.mouse.down();await page.mouse.move((pick.x+to)/2,pick.y-60,{steps:6});await page.mouse.move(to,pick.y-60,{steps:6});await page.waitForTimeout(250);await page.mouse.up();
 const a=await box(it);expect(Math.abs(a.x+a.width/2-pick.x)>w*.15,'책을 끌면 따라온다');expect(!await page.locator('#book').evaluate(d=>d.open),'끌어 던질 때는 책이 펼쳐지지 않음');
 await page.waitForSelector('#pit[data-rest]',{timeout:9000,state:'attached'});
 const inside=await page.evaluate(()=>{const h=document.querySelector('.hero').getBoundingClientRect();return[...document.querySelectorAll('.bd')].every(b=>{const r=b.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;return x>0&&x<innerWidth&&y>h.y-150&&y<h.bottom})});expect(inside,'책이 모두 화면 안에 쌓임');
 await bk.focus();await page.keyboard.press('Enter');expect(await page.locator('#book h2').isVisible(),'엔터로 책 펼치기');await page.click('#book [data-close]');
 await page.locator('#tabs label',{hasText:'소설'}).click();const by=await page.locator('#grid li').count();expect(by===3,'소설 세 권만 남음: '+by);
 await page.locator('#tabs label',{hasText:'전체'}).click();await page.locator('.sort').click();const pr=(await page.locator('#grid .pr strong').allTextContents()).map(t=>+t.replace(/\D/g,''));expect(pr.length===12&&pr.every((v,i)=>!i||v>=pr[i-1]),'싼 책부터 늘어섬');
 await page.click('#grid [data-hag="fridge"]');await page.fill('#won','');await page.click('#call');expect((await page.textContent('#werr')).includes('숫자'),'값 없이 부르면 안내');
 await page.fill('#won','20000');await page.click('#call');expect((await page.textContent('#werr')).includes('낮게'),'책값보다 비싸게 부르면 안내');
 await page.fill('#won','5000');await page.click('#call');const ask=+(await page.textContent('.ptag')).replace(/\D/g,'');expect(ask<9000&&ask>5580,'주인이 값을 내려 되받음: '+ask);
 await page.fill('#won','7400');await page.click('#call');expect((await page.textContent('#say')).includes('7,400원'),'흥정 성사');await page.click('#take');
 await page.click('#grid [data-add="sock"]');await page.locator('[data-cart]:visible').click();expect((await page.textContent('#csum')).trim()==='14,300원','깎은 값과 배송비로 합계: '+await page.textContent('#csum'));await page.click('#cart [data-close]');
 await page.reload();expect((await page.locator('[data-count]:visible').textContent())==='2','새로 열어도 장바구니 유지');
 await page.locator('[data-cart]:visible').click();await page.click('#of button');expect((await page.textContent('#oerr')).length>5,'이름 없이 주문하면 안내');await page.fill('#on','한지우');await page.click('#of button');expect((await page.textContent('.slip')).includes('한지우'),'주문 전표');await page.click('#cart [data-close]');
 const num=async()=>{await page.waitForTimeout(400);return+(await page.textContent('#tot')).replace(/\D/g,'')};const v1=await num();await page.locator('#ss label',{hasText:'물 먹음'}).click();const v2=await num();expect(v2<v1,`상태가 나쁘면 값이 내려감 ${v1}→${v2}`);
 await page.click('#sbtn');expect((await page.textContent('#serr')).includes('제목'),'제목 없이 팔면 안내');await page.fill('#st','옥상 일기');await page.click('#sbtn');expect((await page.textContent('#sdone')).includes('옥상 일기'),'매입 접수');
};
