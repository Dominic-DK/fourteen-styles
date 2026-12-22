import {chromium} from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
export const ROOT=path.resolve(import.meta.dirname,'..');
const MIME={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.mp3':'audio/mpeg'};
export function serve(port=0){return new Promise(r=>{const s=http.createServer((q,a)=>{let p=path.join(ROOT,decodeURIComponent(new URL(q.url,'http://x').pathname));if(!p.startsWith(ROOT)){a.writeHead(403).end();return}
 if(fs.existsSync(p)&&fs.statSync(p).isDirectory())p=path.join(p,'index.html');if(!fs.existsSync(p)){a.writeHead(404).end();return}
 // 바뀌지 않은 파일은 다시 보내지 않는다(304). 고친 파일은 바로 새로 받는다
 const st=fs.statSync(p),tag=`"${st.size}-${Math.round(st.mtimeMs)}"`;if(q.headers['if-none-match']===tag){a.writeHead(304,{etag:tag,'cache-control':'no-cache'}).end();return}
 a.writeHead(200,{'content-type':MIME[path.extname(p)]||'application/octet-stream','cache-control':'no-cache',etag:tag,'content-length':st.size});fs.createReadStream(p).pipe(a)}).listen(port,'127.0.0.1',()=>r({url:`http://127.0.0.1:${s.address().port}`,close:()=>s.close()}))})}
export async function launch(){const base=path.join(os.homedir(),'Library/Caches/ms-playwright');let exe=process.env.CHROME;
 if(!exe){try{if(fs.existsSync(chromium.executablePath()))exe=chromium.executablePath()}catch{}}
 if(!exe&&fs.existsSync(base)){for(const d of fs.readdirSync(base).filter(d=>d.startsWith('chromium_headless_shell')).sort().reverse()){for(const e of fs.readdirSync(path.join(base,d))){const f=path.join(base,d,e,'chrome-headless-shell');if(fs.existsSync(f)){exe=f;break}}if(exe)break}}
 return chromium.launch({executablePath:exe,args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']})}
export const sites=()=>JSON.parse(fs.readFileSync(path.join(ROOT,'sites/sites.json'),'utf8'));
export function watch(page,errs){page.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text().slice(0,200))});page.on('pageerror',e=>errs.push('pageerror: '+e.message.slice(0,200)));page.on('response',r=>{if(r.status()>=400)errs.push(r.status()+' '+r.url())});page.on('requestfailed',r=>{if(r.failure()?.errorText!=='net::ERR_ABORTED')errs.push('failed '+r.url())})}
