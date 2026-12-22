// 사용: node tools/shoot.mjs <slug|index|research> [화면수=5] → .shots/<slug>-d1.jpg … -m1.jpg
import {ROOT,serve,launch} from './lib.mjs';
const [slug,n=5]=process.argv.slice(2);const s=await serve(),b=await launch();const u=s.url+(slug==='index'?'/':slug==='research'?'/research/':`/sites/${slug}/`);
await Promise.all([['d',{width:1440,height:900}],['m',{width:390,height:844}]].map(async([k,viewport])=>{const p=await b.newPage({viewport,isMobile:k==='m',hasTouch:k==='m'});p.on('pageerror',e=>console.log('ERR',e.message));await p.goto(u,{waitUntil:'load'});await p.waitForTimeout(1800);const H=await p.evaluate(()=>document.documentElement.scrollHeight);console.log(k,'높이',H);
for(let i=0;i<+n;i++){const y=i*viewport.height*.95;if(i&&y>H-viewport.height*.3)break;await p.mouse.move(viewport.width/2,viewport.height/2);await p.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y);await p.waitForTimeout(900);await p.screenshot({path:`${ROOT}/.shots/${slug}-${k}${i+1}.jpg`,type:'jpeg',quality:78})}}));
await b.close();s.close();
