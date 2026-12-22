import net from 'node:net';
import {serve} from './lib.mjs';
// 고른 포트를 다른 프로그램이 쓰고 있으면 다음 빈 포트로 켠다
const free=p=>new Promise(r=>{const t=net.createServer();t.once('error',()=>r(false));t.listen(p,'127.0.0.1',()=>t.close(()=>r(true)))});
const want=+(process.argv[2]||4173);let port=want;
while(port<want+20&&!await free(port))port++;
const s=await serve(port);
if(port!==want)console.log(`${want} 포트는 다른 프로그램이 쓰고 있어 ${port} 포트로 켰습니다.`);
console.log(s.url);
