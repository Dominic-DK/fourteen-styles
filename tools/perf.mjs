// 사용: node tools/perf.mjs [--gate] [slug…]   5K 120Hz 화면(2560x1300, 2배)과 같은 픽셀 수에서 끊김을 잰다. 한 번에 한 페이지만 잰다(여럿이 불러도 줄을 선다).
// 여는 중 = 이동부터 3초까지 화면이 가장 오래 멈춘 시간(최장)과 50ms 넘는 스크립트의 합(긴일)
// 끊김 = 20ms를 넘긴 화면의 비율, 최장 = 가장 긴 화면 간격, 메인 = 화면 한 장마다 메인 스레드가 일한 ms, GPU = 화면 한 장마다 이 브라우저가 그래픽 칩을 쓴 ms(다른 앱 제외, 가장 낮은 클럭으로 환산)
// --gate 는 LIMIT 를 넘으면 1로 끝난다. 다른 일 때문에 흔들릴 수 있어 넘은 페이지만 두 번까지 다시 재고, 항목마다 가장 나은 값을 본다.
import {chromium} from 'playwright';import {serve,sites} from './lib.mjs';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {execFile,execFileSync,spawn} from 'node:child_process';import readline from 'node:readline';
export const LIMIT={open:{max:120,long:150},run:{drop:1.5,max:34,main:4,gpu:8.3}};
const A=process.argv.slice(2),gate=A.includes('--gate'),want=A.filter(a=>!a.startsWith('--')),list=want.length?want:['index','research',...sites().map(s=>s.slug)],wait=t=>new Promise(r=>setTimeout(r,t));
const LOCK=path.join(os.tmpdir(),'claude-webs-perf.lock');
async function lock(){for(;;){try{fs.writeFileSync(LOCK,String(process.pid),{flag:'wx'});return}catch{let p=0;try{p=+fs.readFileSync(LOCK,'utf8')}catch{}try{if(p)process.kill(p,0);await wait(400)}catch{fs.rmSync(LOCK,{force:true})}}}}
const unlock=()=>{try{if(+fs.readFileSync(LOCK,'utf8')===process.pid)fs.rmSync(LOCK)}catch{}};process.on('exit',unlock);for(const s of ['SIGINT','SIGTERM'])process.on(s,()=>process.exit(1));
await lock();const sv=await serve(),b=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']});
const pid=(await (await b.newBrowserCDPSession()).send('SystemInfo.getProcessInfo')).processInfo.find(p=>p.type==='GPU').id;
const gpu=()=>new Promise((r,j)=>execFile('ioreg',['-r','-c','AGXDeviceUserClient','-d','1'],{maxBuffer:1e8},(e,o)=>{if(e)return j(e);let n=0;for(const k of o.split('+-o ').filter(k=>k.includes(`"pid ${pid},`)))for(const m of k.matchAll(/"accumulatedGPUTime"=(\d+)/g))n+=+m[1];r(n/1e6)}));
// GPU 는 일이 적으면 클럭을 낮춰 같은 일도 세 배까지 오래 걸린 것으로 재진다. 그래서 잰 시간을 가장 낮은 클럭(338MHz)에서 걸릴 시간으로 환산한다.
// 기준 8.3ms = 가장 낮은 클럭에서도 120Hz 한 장 안에 든다. 클럭은 tools/gpufreq.c(IOReport, M5 표)로 읽는다.
const LOW=338,MHZ={P1:338,P2:486,P3:636,P4:796,P5:888,P6:988,P7:1084,P8:1182,P9:1278,P10:1374,P11:1470,P12:1578,P13:1620},FQ=path.join(os.tmpdir(),'claude-webs-gpufreq');
execFileSync('cc',['-O2',path.join(import.meta.dirname,'gpufreq.c'),'-framework','CoreFoundation','-o',FQ]);const fq=spawn(FQ,{stdio:['pipe','pipe','ignore']}),fl=readline.createInterface({input:fq.stdout})[Symbol.asyncIterator]();process.on('exit',()=>fq.kill());
async function freq(){fq.stdin.write('\n');const o={};for(const m of (await fl.next()).value.matchAll(/(P\d+)=(\d+)/g))o[m[1]]=+m[2];if(!('P1' in o))throw Error('GPU 클럭을 못 읽음');return o}
const mhz=(a,b)=>{let c=0,on=0;for(const k in MHZ){const d=(b[k]||0)-(a[k]||0);c+=d*MHZ[k];on+=d}return on?c/on:LOW};
async function phase(p,d,fn){const task=async()=>(await d.send('Performance.getMetrics')).metrics.find(m=>m.name==='TaskDuration').value;
 const q0=await freq(),g0=await gpu();await p.evaluate(()=>{const o=window.__f={t:[],on:true};let l=0;const f=t=>{if(!o.on)return;if(l)o.t.push(t-l);l=t;requestAnimationFrame(f)};requestAnimationFrame(f)});const a=await task();await fn();const z=await task();
 const t=await p.evaluate(()=>{window.__f.on=false;return window.__f.t});await wait(60);const g1=await gpu(),q1=await freq();return{n:t.length,drop:+(100*t.filter(x=>x>20).length/t.length).toFixed(1),max:Math.round(Math.max(...t)),main:+((z-a)*1000/t.length).toFixed(1),gpu:+((g1-g0)/t.length*mhz(q0,q1)/LOW).toFixed(1)}}
async function measure(s){const c=await b.newContext({viewport:{width:2560,height:1300},deviceScaleFactor:2}),p=await c.newPage(),d=await c.newCDPSession(p);await d.send('Performance.enable');
 await p.addInitScript(()=>{const o=window.__o={max:0,long:0};let l=0;const f=t=>{if(o.end)return;if(l)o.max=Math.max(o.max,t-l);l=t;requestAnimationFrame(f)};requestAnimationFrame(f);new PerformanceObserver(e=>e.getEntries().forEach(x=>{if(!o.end)o.long+=x.duration})).observe({type:'longtask'})});
 const r={},t0=Date.now();await p.goto(sv.url+(s==='index'?'/':s==='research'?'/research/':`/sites/${s}/`),{waitUntil:'load'});const load=Date.now()-t0;await wait(Math.max(0,3000-load));
 r.open={load,...await p.evaluate(()=>{const o=window.__o;o.end=1;return{max:Math.round(o.max),long:Math.round(o.long)}})};
 r.idle=await phase(p,d,()=>wait(1000));r.move=await phase(p,d,async()=>{for(let i=0;i<40;i++){await p.mouse.move(600+i*30,500+Math.sin(i/6)*250);await wait(14)}});
 const H=await p.evaluate(()=>document.documentElement.scrollHeight-innerHeight);const way=Math.min(H,7000),go=y=>d.send('Input.synthesizeScrollGesture',{x:1280,y:650,yDistance:y,speed:3200,gestureSourceType:'mouse'});
 // 짧은 페이지는 한 번 내려가면 50장 남짓이라 한 장만 늦어도 1.5%를 넘는다. 5000px 를 넘게 움직일 때까지 오르내려 장수를 채운다
 if(H>50)r.scroll=await phase(p,d,async()=>{for(let i=0;i*way<Math.min(5000,way*4);i++)await go(i%2?way:-way)});
 await c.close();await wait(150);return r}
const over=r=>Object.entries(r).flatMap(([k,v])=>Object.entries(LIMIT[k==='open'?'open':'run']).filter(([m,x])=>v[m]>x).map(([m,x])=>`${{open:'여는 중',idle:'가만히',move:'마우스',scroll:'스크롤'}[k]} ${{max:'최장',long:'긴일',drop:'끊김',main:'메인',gpu:'GPU'}[m]} ${v[m]}(기준 ${x})`));
const best=(a,c)=>{for(const k in a)for(const m in a[k])if(m!=='n'&&c[k])a[k][m]=Math.min(a[k][m],c[k][m]);return a};
const f=x=>x?`끊김${String(x.drop).padStart(5)}% 최장${String(x.max).padStart(4)} 메인${String(x.main).padStart(5)} GPU${String(x.gpu).padStart(5)}`:'-'.padEnd(37),out={},bad=[];
for(const s of list){let r=await measure(s);if(gate)for(let i=0;i<2&&over(r).length;i++){await wait(600);r=best(r,await measure(s))}out[s]=r;const o=over(r);if(o.length)bad.push(`${s}: ${o.join(', ')}`);
 console.log(s.padEnd(9),`여는 중 최장${String(r.open.max).padStart(5)} 긴일${String(r.open.long).padStart(5)} |가만히 ${f(r.idle)} |마우스 ${f(r.move)} |스크롤 ${f(r.scroll)}`)}
const F='.shots/perf.json';fs.mkdirSync('.shots',{recursive:true});fs.writeFileSync(F,JSON.stringify({...(fs.existsSync(F)?JSON.parse(fs.readFileSync(F)):{}),...out},null,1));await b.close();sv.close();
console.log(bad.length?`기준을 넘음 ${bad.length}\n- ${bad.join('\n- ')}`:'모두 기준 안');process.exit(gate&&bad.length?1:0)
