// 사용: node tools/verify.mjs journey <slug> | site <slug> | all | quality | index | research
import fs from 'node:fs'; import path from 'node:path'; import {pathToFileURL} from 'node:url';
import {ROOT,serve,launch,sites,watch} from './lib.mjs';
const [cmd,arg]=process.argv.slice(2); const fails=[]; const ok=(c,m)=>{if(!c)fails.push(m)};
const VP={desktop:{width:1440,height:900},mobile:{width:390,height:844}};
const srv=await serve(); const br=await launch();
async function open(url,vp,o={}){const ctx=await br.newContext({viewport:VP[vp],deviceScaleFactor:1,hasTouch:vp==='mobile',isMobile:vp==='mobile',locale:'ko-KR',...o});ctx.setDefaultTimeout(6000);const page=await ctx.newPage();const errs=[];watch(page,errs);await page.goto(srv.url+url,{waitUntil:'load',timeout:20000});await page.waitForTimeout(600);return{ctx,page,errs}}
const overflow=async p=>await p.evaluate(()=>Math.max(document.documentElement.scrollWidth,innerWidth))-p.viewportSize().width; // 모바일은 넘치면 innerWidth 도 커지므로 정한 폭과 견준다
async function flow(slug,vp){const tag=`${slug}/${vp}`;const{ctx,page,errs}=await open(`/sites/${slug}/`,vp);try{
  ok(await overflow(page)<=1,`${tag}: 가로 넘침 ${await overflow(page)}px`);
  const f=path.join(ROOT,'sites',slug,'flow.mjs');if(!fs.existsSync(f)){ok(false,`${tag}: flow.mjs 없음`);return}
  const m=await import(pathToFileURL(f));let n=0;const expect=(c,msg)=>{n++;ok(c,`${tag}: ${msg}`)};
  await m.default({page,vp,expect});ok(n>=5,`${tag}: 핵심 동작 확인이 ${n}개뿐`);
  ok(await overflow(page)<=1,`${tag}: 동작 뒤 가로 넘침`);
 }catch(e){ok(false,`${tag}: ${e.message.split('\n').slice(0,3).join(' ')}`)}finally{ok(!errs.length,`${tag}: ${errs.slice(0,4).join(' | ')}`);await ctx.close()}}
async function quality(slug){const url=slug==='index'?'/':slug==='research'?'/research/':`/sites/${slug}/`;
 for(const vp of ['desktop','mobile']){const{ctx,page}=await open(url,vp,{reducedMotion:'reduce'});try{
  await page.evaluate(async()=>{for(let y=0;y<document.documentElement.scrollHeight;y+=innerHeight){scrollTo(0,y);await new Promise(r=>setTimeout(r,40))}scrollTo(0,0)});await page.waitForTimeout(300);
  await page.addScriptTag({path:path.join(ROOT,'node_modules/axe-core/axe.min.js')});
  const v=await page.evaluate(async()=>(await axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21aa']})).violations.filter(v=>['serious','critical'].includes(v.impact)).map(v=>`${v.id}×${v.nodes.length} ${v.nodes.slice(0,2).map(n=>n.target.join(' ')).join(', ')}`));
  ok(!v.length,`${slug}/${vp} 접근성: ${v.join(' ; ')}`);
  const run=await page.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running'&&a.effect?.getTiming().iterations===Infinity).length);ok(run===0,`${slug}/${vp}: 움직임 줄이기에서 무한 애니메이션 ${run}개`);
 }catch(e){ok(false,`${slug}/${vp}: ${e.message.slice(0,200)}`)}finally{await ctx.close()}}
 const{ctx,page}=await open(url,'desktop');
 const lcp=await page.evaluate(()=>new Promise(r=>{let v=0;new PerformanceObserver(l=>{for(const e of l.getEntries())v=e.startTime}).observe({type:'largest-contentful-paint',buffered:true});setTimeout(()=>r(v),400)}));ok(lcp<2500,`${slug}: 첫 화면 ${Math.round(lcp)}ms`);
 for(let i=0;i<12;i++)await page.keyboard.press('Tab');ok(await page.evaluate(()=>document.activeElement!==document.body),`${slug}: 탭 이동 안 됨`);
 await ctx.close()}
async function journey(slug){const{ctx,page,errs}=await open('/','desktop');try{await page.click(`a[href$="sites/${slug}/"]`);await page.waitForURL(`**/sites/${slug}/**`);const m=await import(pathToFileURL(path.join(ROOT,'sites',slug,'flow.mjs')));await m.default({page,vp:'desktop',expect:(c,x)=>ok(c,x)});await page.click('a[data-gallery]');await page.waitForFunction(()=>location.pathname==='/'||location.pathname==='/index.html');ok(await page.locator('h1').isVisible(),'돌아온 첫 화면 제목 없음')}catch(e){ok(false,'journey: '+e.message.slice(0,300))}ok(!errs.length,errs.join(' | '));await ctx.close()}
async function pool(jobs,n=4){let i=0;await Promise.all(Array.from({length:n},async()=>{while(i<jobs.length)await jobs[i++]()}))}
async function custom(name){for(const vp of ['desktop','mobile']){const url=name==='index'?'/':'/research/';const{ctx,page,errs}=await open(url,vp);let n=0;try{const m=await import(pathToFileURL(path.join(ROOT,'tools',`flow-${name}.mjs`)));await m.default({page,vp,sites:sites(),expect:(c,x)=>{n++;ok(c,`${name}/${vp}: ${x}`)}});ok(n>=5,`${name}: 확인 부족`);ok(await overflow(page)<=1,`${name}/${vp}: 가로 넘침`)}catch(e){ok(false,`${name}/${vp}: ${e.message.slice(0,300)}`)}ok(!errs.length,errs.join(' | '));await ctx.close()}}
const S=sites().map(s=>s.slug);
if(cmd==='journey')await journey(arg);
else if(cmd==='site')await Promise.all([flow(arg,'desktop'),flow(arg,'mobile'),quality(arg)]);
else if(cmd==='all'){ok(S.length===14,`사이트 ${S.length}개`);await pool(S.flatMap(s=>['desktop','mobile'].map(v=>()=>flow(s,v))))}
else if(cmd==='quality')await pool(['index','research',...S].map(s=>()=>quality(s)));
else if(cmd==='fix'){ // fix <slug> <P번호|all>: 리뷰 지적을 재현하는 시험(sites/<slug>/fixes.mjs, 전시·조사는 tools/fixes-<이름>.mjs)
 const [f,id='all']=process.argv.slice(3),dir=f==='index'||f==='research'?path.join(ROOT,'tools',`fixes-${f}.mjs`):path.join(ROOT,'sites',f,'fixes.mjs');const T=(await import(pathToFileURL(dir))).default;const base=f==='index'?'/':f==='research'?'/research/':`/sites/${f}/`;
 const ids=id==='all'?Object.keys(T):[id];if(!ids.length||ids.some(i=>!T[i]))ok(false,`${f} ${id}: 시험이 없음`);
 else await pool(ids.map(i=>async()=>{const open1=[];let n=0;try{await T[i]({open:async(vp='desktop',o={},hash='')=>{const x=await open(base+hash,vp,o);open1.push(x);return x},expect:(c,x)=>{n++;ok(c,`${f} ${i}: ${x}`)}});ok(n>0,`${f} ${i}: 확인이 없음`)}catch(e){ok(false,`${f} ${i}: ${e.message.slice(0,300)}`)}for(const x of open1)await x.ctx.close()}))}
else if(cmd==='index'||cmd==='research')await Promise.all([custom(cmd),quality(cmd)]);
else fails.push('알 수 없는 명령');
await br.close();srv.close();
if(fails.length){console.log('떨어짐 '+fails.length+'\n- '+fails.join('\n- '));process.exit(1)}console.log('통과 '+cmd+' '+(arg||''));
