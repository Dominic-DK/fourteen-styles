// 사용: node tools/thumbs.mjs [slug …] → thumbs/<slug>.webp (전시 화면에 쓰는 첫 화면 사진)
import fs from 'node:fs';import {execFileSync} from 'node:child_process';import {ROOT,serve,launch,sites} from './lib.mjs';
const want=process.argv.slice(2);const L=sites().map(s=>s.slug).filter(s=>(!want.length||want.includes(s))&&fs.existsSync(`${ROOT}/sites/${s}/index.html`));
fs.mkdirSync(`${ROOT}/thumbs`,{recursive:true});const s=await serve(),b=await launch();let i=0;
await Promise.all([0,1,2].map(async()=>{while(i<L.length){const k=L[i++];const p=await b.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1.5});/* 언제 찍어도 낮 화면이 나오게 그날 오후 2시 49분으로 맞춘다 */await p.addInitScript(()=>{const D=Date,n=new D(),o=new D(n.getFullYear(),n.getMonth(),n.getDate(),14,49)-n;globalThis.Date=class extends D{constructor(...a){a.length?super(...a):super(D.now()+o)}static now(){return D.now()+o}}});await p.goto(`${s.url}/sites/${k}/`,{waitUntil:'load'});await p.waitForTimeout(3500);const f=`${ROOT}/.shots/th-${k}.png`;await p.screenshot({path:f});execFileSync('cwebp',['-quiet','-q','82',f,'-o',`${ROOT}/thumbs/${k}.webp`]);await p.close()}}));
await b.close();s.close();console.log(L.length+'장');
