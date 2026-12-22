const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,root=document.documentElement;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,n1=n=>Math.round(n*10)/10;
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const esc=s=>s.replace(/[<>&"]/g,c=>`&#${c.charCodeAt(0)};`);
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

/* ---------- 달과 계절. m 은 3월을 0으로 세는 0-11 ---------- */
const SE=['spring','summer','autumn','winter'],
PAL=[{deep:'#17361f',deep2:'#2b5535',tint:'#f7dbe4',mid:'#f0a6bf',acc:'#ffb3cb'},{deep:'#06382b',deep2:'#12563f',tint:'#cfecb4',mid:'#8fcf6a',acc:'#cdf05f'},{deep:'#47130f',deep2:'#6d241a',tint:'#ffdf9c',mid:'#ee8440',acc:'#ffb83a'},{deep:'#0f2a33',deep2:'#1f4956',tint:'#d3e4ed',mid:'#92b8cc',acc:'#ff8583'}];
const LEAF=[['#f7b7c9','#fbe3ea','#b6d36a'],['#3f8f3c','#86bf45','#2a7048'],['#d8482a','#f0a02c','#e8762b'],['#245f47','#3d7d5c','#c9303a']];
const LINE=['유리문을 처음 여는 달. 목련이 먼저 피고 낮 기온은 17도입니다.','겹벚꽃이 길을 덮습니다. 떨어진 꽃잎은 쓸지 않습니다.','양치가 새순을 풉니다. 아침 안개는 열 시 반까지 남습니다.','수국이 물들기 시작합니다. 지붕 창을 모두 엽니다.','몬스테라 잎이 어깨보다 넓어집니다. 한낮에는 28도입니다.','야자 그늘이 가장 짙은 달. 네 시부터 물안개를 뿌립니다.','잎끝이 노랗게 물듭니다. 낮아진 해가 옆 창으로 깊게 듭니다.','단풍 뜰이 붉어지는 달. 오후 세 시 빛이 가장 깊습니다.','은행잎이 길에 쌓입니다. 난방을 켜고 창은 조금만 열어 둡니다.','동백이 첫 꽃을 피웁니다. 다섯 시 반에 등을 켭니다.','바깥은 얼고 안은 14도입니다. 동백이 가장 붉은 달입니다.','동백이 통째로 떨어집니다. 나무 밑도 꼭 내려다보세요.'];
const mName=i=>(i+2)%12+1+'월',today=new Date(),idx=d=>(d.getMonth()+10)%12,seasonOf=i=>Math.floor(i/3);
// 계절은 5-6월, 8-9월, 11-12월 사이에서만 넘어간다. 멈춘 달은 늘 한 계절이다
const phase=m=>{for(let i=0;i<3;i++){const b=i*3+2;if(m<=b)return[i,0];if(m<b+1)return[i,m-b]}return[3,0]};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),RGB=PAL.map(p=>Object.fromEntries(Object.entries(p).map(([k,v])=>[k,hex(v)]))),mix=(a,b,t)=>a.map((v,i)=>Math.round(lerp(v,b[i],t)));
let m=idx(today),goal=m,shown=-1;const cur={},hue=m=>{const[i,t]=phase(m),k=clamp((t-.25)/.5),e=k*k*(3-2*k),o={};for(const c in RGB[i])o[c]=mix(RGB[i][c],RGB[Math.min(3,i+1)][c],e);return o};
// 색을 문서 뿌리에 넣으면 요소 수천 개의 스타일을 다시 셈한다. 바뀌는 동안에는 화면에 보이는 구역에만 매 장 넣고, 멈추면 뿌리에 한 번 넣는다.
// 식물 그림(figs)은 길이 천 개라 저마다 제 색을 들고 있게 하고, 그림이 정말 보일 때만 새 색을 넣는다
const PART=['.hero','#plants','#calendar','#map','#visit','footer'].map($),near=new Set([PART[0]]);let mid=false,all=false,figs=[];
const dye=e=>{for(const c in cur)e.style.setProperty('--'+c,`rgb(${cur[c]})`)};
const alike=o=>cur.deep&&Object.keys(o).every(c=>''+o[c]===''+cur[c]);
function wear(o,end){const same=alike(o),b=document.body.style;Object.assign(cur,o);if(same&&!(end&&mid))return;
 if(!end){mid=true;if(sy){(all?[...PART,...figs]:near).forEach(dye);b.background=`rgb(${cur.deep})`}else dye(PART[0]);return}
 [root,...figs].forEach(dye);if(mid){PART.forEach(e=>{for(const c in cur)e.style.removeProperty('--'+c)});b.background=''}mid=all=false}
function paint(end){wear(hue(m),end);const r=Math.round(m);if(r!==shown){shown=r;say(r,end)}if(end&&todo.size)rest(()=>catchUp());knob();draw()}

/* ---------- 잎과 꽃을 그리는 펜 ---------- */
// 조각마다 transform 을 주면 화면을 층으로 나누는 계산이 그 수만큼 는다(지도에만 천몇백 개). 자리와 각도를 좌표에 곱해서 그린다
const n2=n=>Math.round(n*100)/100,at=(X,Y,a)=>{X=n1(X);Y=n1(Y);const c=Math.cos(a*rad),s=Math.sin(a*rad);return(x,y)=>{x=n1(x);y=n1(y);return`${n2(X+x*c-y*s)} ${n2(Y+x*s+y*c)}`}};
const rad=Math.PI/180,P=(p,z)=>'M'+p.map(q=>n1(q[0])+' '+n1(q[1])).join('L')+(z?'Z':'');
function smooth(p,z){const g=i=>z?p[(i+p.length)%p.length]:p[clamp(i,0,p.length-1)];let d=`M${n1(p[0][0])} ${n1(p[0][1])}`;for(let i=0;i<(z?p.length:p.length-1);i++){const a=g(i-1),b=g(i),c=g(i+1),e=g(i+2);d+=`C${n1(b[0]+(c[0]-a[0])/6)} ${n1(b[1]+(c[1]-a[1])/6)} ${n1(c[0]-(e[0]-b[0])/6)} ${n1(c[1]-(e[1]-b[1])/6)} ${n1(c[0])} ${n1(c[1])}`}return d+(z?'Z':'')}
const PF={ell:t=>Math.sin(Math.PI*t)**.8,ov:t=>Math.sin(Math.PI*t**.68)**.9,ob:t=>Math.sin(Math.PI*t**1.45)**.7,pet:t=>Math.sin(Math.PI*Math.min(1,t**1.25*.97+.03))**.62};
let ord=0,oy=0;const up=y=>{ord=clamp((oy?-oy-y+4:640-y)/17,0,36)+(ord%1+.07)%1};const F=(d,c)=>`<path class="f" style="--i:${ord.toFixed(1)}" fill="${c}" d="${d}"/>`,L=(d,v='')=>`<path class="s ${v}" style="--i:${ord.toFixed(1)}" pathLength="1" d="${d}"/>`,K=d=>`<path class="k" style="--i:${ord.toFixed(1)}" d="${d}"/>`;
// 가운데 맥을 따라 휘는 잎 하나. a 는 위쪽이 0도, bend 는 끝까지 가며 더 도는 각
function blade({x,y,a=0,l,w,bend=0,p='ell',veins=7,lean=.3,long=0,c,d,saw=0,N=30}){up(y);const M=[[x,y]],A=[];for(let i=0;i<=N;i++){const q=(a+bend*i/N)*rad;A.push(q);if(i<N)M.push([M[i][0]+Math.sin(q)*l/N,M[i][1]-Math.cos(q)*l/N])}
 const W=PF[p],E=(t,s)=>{const f=clamp(t)*N,i=Math.min(N-1,f|0),k=f-i,q=A[i],ww=s*W(clamp(t))*w*(saw&&i%2?1-saw:1);return[lerp(M[i][0],M[i+1][0],k)+Math.cos(q)*ww,lerp(M[i][1],M[i+1][1],k)+Math.sin(q)*ww]};
 const le=[],ri=[];for(let i=0;i<=N;i++){le.push(E(i/N,-1));ri.push(E(i/N,1))}const o=P([...le,...ri.reverse()],1);let v=long?'':P(M);
 for(let i=0;i<veins;i++){if(long){const s=(i-(veins-1)/2)/(veins/2)*.8;v+=P(Array.from({length:9},(_,j)=>E(.06+j*(.1-Math.abs(s)*.02),s)))}else{const t=.08+i/veins*.76;for(const s of[-1,1])v+=P([E(t,0),E(t+lean*.42*(1-t),s*.42),E(t+lean*(1-t),s*.93)])}}
 return K(o)+F(o,c)+(d?F(P([...M,...ri],1),d):'')+L(v,'v')+L(o)}
function stem(pts,w0,w1,c){up(pts[0][1]);const S=[];for(let i=0;i<pts.length-1;i++){const g=j=>pts[clamp(j,0,pts.length-1)],[a,b,e,f]=[g(i-1),g(i),g(i+1),g(i+2)];for(let k=0;k<8;k++){const t=k/8,h=j=>.5*(2*b[j]+(e[j]-a[j])*t+(2*a[j]-5*b[j]+4*e[j]-f[j])*t*t+(3*b[j]-a[j]-3*e[j]+f[j])*t**3);S.push([h(0),h(1)])}}S.push(pts.at(-1));
 const l=[],r=[];S.forEach((p,i)=>{const q=S[Math.min(i+1,S.length-1)],o=S[Math.max(i-1,0)],a=Math.atan2(q[1]-o[1],q[0]-o[0]),w=lerp(w0,w1,i/(S.length-1))/2;l.push([p[0]+Math.sin(a)*w,p[1]-Math.cos(a)*w]);r.push([p[0]-Math.sin(a)*w,p[1]+Math.cos(a)*w])});const o=P([...l,...r.reverse()],1);return K(o)+F(o,c)+L(o)}
const DRAW={
magnolia(){const br='#8a6a58',pet=(x,y,a,s)=>{let h='';for(const[q,k,b,w]of[[-52,.96,34,.25],[52,.96,-34,.25],[-20,1.06,14,.27],[20,1.06,-14,.27],[-72,.8,-22,.2],[74,.78,20,.2],[0,.94,0,.31],[-34,.8,26,.24],[33,.78,-26,.24]])h+=blade({x,y,a:a+q,l:s*k,w:s*w,bend:b,p:'pet',veins:5,long:1,c:'#fffafa',d:'#f6d3de'});return h+blade({x,y:y+6,a,l:s*.24,w:s*.09,veins:0,c:'#7d8a4e',p:'ov'})},bud=(x,y,a,s)=>blade({x,y,a,l:s,w:s*.24,p:'ov',veins:5,long:1,c:'#b9b88e',d:'#96966a'});
 return stem([[196,640],[188,520],[206,400],[190,270],[214,176]],17,6,br)+stem([[202,452],[142,392],[98,338]],9,4,br)+stem([[200,372],[272,318],[312,268]],9,4,br)+stem([[191,540],[262,500],[318,476]],7,3,br)+stem([[193,300],[136,250],[118,212]],6,3,br)
 +blade({x:318,y:476,a:62,l:92,w:25,bend:-22,p:'ob',c:'#9cbc5a',d:'#7fa247'})+blade({x:268,y:498,a:112,l:78,w:21,bend:18,p:'ob',c:'#a9c667',d:'#86a84b'})+blade({x:142,y:394,a:-108,l:74,w:20,bend:-16,p:'ob',c:'#a9c667',d:'#86a84b'})+blade({x:240,y:342,a:-8,l:62,w:16,p:'ob',c:'#9cbc5a',d:'#7fa247'})
 +bud(118,213,-14,62)+bud(318,474,14,54)+pet(98,340,-26,112)+pet(312,270,24,124)+pet(214,180,3,158)},
fern(){const R=rng(4);let h='';const frond=(a,l,bend,c,d)=>{up(640-Math.abs(a)*2);const N=34,M=[[200,628]],A=[];for(let i=0;i<=N;i++){const q=(a+bend*(i/N)**1.6)*rad;A.push(q);if(i<N)M.push([M[i][0]+Math.sin(q)*l/N,M[i][1]-Math.cos(q)*l/N])}let s=['',''],mids='';for(let i=5;i<N;i++){const t=(i-5)/(N-5),len=l*.25*Math.sin(Math.PI*(.16+.84*t)**.8)**.85+3;for(const k of[0,1]){const sd=k?1:-1,q=A[i]+sd*(74-t*26)*rad,e=[],g=[],n=Math.max(4,Math.round(len/6));for(let j=0;j<=n*2;j++){const u=j/(n*2),w=len*.115*(1-u*.82)*(j%2?1:.52)+.4,cx=M[i][0]+Math.sin(q+sd*u*.22)*len*u,cy=M[i][1]-Math.cos(q+sd*u*.22)*len*u;e.push([cx+Math.cos(q)*w,cy+Math.sin(q)*w]);g.push([cx-Math.cos(q)*w,cy-Math.sin(q)*w])}s[k]+=P([...e,...g.reverse()],1);mids+=P([M[i],[M[i][0]+Math.sin(q+sd*.2)*len*.94,M[i][1]-Math.cos(q+sd*.2)*len*.94]])}}
 h+=K(s[0]+s[1])+F(s[0],c)+F(s[1],d)+L(s[0]+s[1],'w')+L(mids,'v')+L(P(M))};
 for(const[a,l,b,c,d]of[[-34,500,-62,'#5f9a45','#4a8238'],[33,490,64,'#5f9a45','#4a8238'],[-9,590,-26,'#74b04f','#5a953f'],[14,560,36,'#74b04f','#5a953f'],[-52,380,-66,'#82bd58','#659f45'],[54,370,64,'#82bd58','#659f45']])frond(a,l,b,c,d);
 for(const[x,y,s,k]of[[164,470,1,-1],[240,500,.82,1],[205,532,.62,-1]]){const c=[[x+k*8,628],[x+k*4,(y+628)/2]];for(let i=0;i<30;i++){const q=i*.42,r=27*s*(1-i/33);c.push([x+k*(Math.cos(q)*r-27*s+4),y-Math.sin(q)*r])}h+=stem(c,10*s+2,2.5,'#a3c963')}
 for(let i=0;i<26;i++){const a=-70+R()*140;h+=blade({x:200+(R()-.5)*44,y:640,a,l:16+R()*20,w:3,veins:0,c:'#8b5a34',N:6})}return h},
monstera(){let h='';const leaf=(x,y,a,l,w,c,d)=>{up(y);const N=170,nt=[.3,.43,.56,.69,.8],A=a*rad,ux=Math.sin(A),uy=-Math.cos(A),e=(t,s,k=1)=>{const W=Math.max(0,Math.sin(Math.PI*t**.6))**(.8+.35*t)*w*1.06*k,al=t*l-Math.sin(Math.PI*clamp(t/.34))*l*.27+W*.24*clamp(t*4-.5);return[x+ux*al+Math.cos(A)*W*s,y+uy*al+Math.sin(A)*W*s]};const side=s=>Array.from({length:N+1},(_,i)=>{const t=i/N;let k=1;nt.forEach((q,j)=>{const o=(t-q-(s>0?.018:0))/.0125;k*=1-(.56+.08*(j%2))*Math.exp(-o*o)});return e(t,s,k)});const lf=side(-1),rt=side(1),o=P([...lf,...rt.slice().reverse()],1);let v=P([[x,y],[x+ux*l,y+uy*l]]),hole='';[.1,.265,.395,.525,.655,.8].forEach((t,i)=>{for(const s of[-1,1]){if(i)v+=P([[x+ux*t*l,y+uy*t*l],e(t+.03,s,.93)]);if(i>0&&i<5){const q=e(t+.062,s,.21),r=l*.021;const g=(a+s*58)*rad;hole+=P(Array.from({length:12},(_,j)=>{const z=j*Math.PI/6,X=Math.cos(z)*r*.8,Y=Math.sin(z)*r*1.9;return[q[0]+X*Math.cos(g)-Y*Math.sin(g),q[1]+X*Math.sin(g)+Y*Math.cos(g)]}),1)}}});
 h+=K(o)+F(o,c)+F(P([[x,y],...rt,[x+ux*l,y+uy*l]],1),d)+L(v,'v')+K(hole)+L(hole,'v')+L(o)};const g='#6d9a45';
 h+=stem([[206,640],[250,520],[318,440],[330,372]],9,5,g);leaf(330,372,128,150,82,'#3f8a4a','#2f7440');
 h+=stem([[196,640],[150,500],[96,400],[86,322]],9,5,g);leaf(86,322,-142,176,98,'#4a9a50','#378545');
 h+=stem([[202,640],[226,480],[268,300],[262,190]],10,5,g);leaf(262,190,142,214,122,'#3d8b49','#2d733d');
 h+=stem([[196,640],[182,460],[190,260],[160,108]],11,5,g);leaf(160,108,-168,258,140,'#57a957','#419148');
 h+=stem([[210,640],[262,600],[300,566]],7,4,g);leaf(300,566,66,96,40,'#8cc862','#74b350');
 h+=stem([[190,626],[140,606],[118,640]],5,3,'#8b6a45')+stem([[214,622],[250,622],[262,640]],5,3,'#8b6a45');return h},
maple(){let h='';const br='#6b3a30',leaf=(x,y,a,s,c,d,pl=s*.42)=>{up(y);const LB=[[-112,.36],[-72,.7],[-35,.93],[0,1.06],[35,.93],[72,.7],[112,.36]],pt=[];let v='',dk='';const at=(q,r)=>[x+Math.sin((a+q)*rad)*r*s,y-Math.cos((a+q)*rad)*r*s];LB.forEach(([q,l],i)=>{const e=(t,sd)=>{const j=Math.round(t*14),w=.135*l*Math.sin(Math.PI*clamp(t)**.72)**.9*(j%2?1.16:.8),b=at(q,l*t);return[b[0]+Math.cos((a+q)*rad)*w*s*sd,b[1]+Math.sin((a+q)*rad)*w*s*sd]},l1=[],r1=[];for(let j=4;j<=14;j++){l1.push(e(j/14,-1));r1.push(e(j/14,1))}if(i)pt.push(at((q+LB[i-1][0])/2,.23*Math.min(1,l+.35)));pt.push(...l1,...r1.slice().reverse());v+=P([[x,y],at(q,l*.96)]);for(const t of[.36,.52,.68])for(const sd of[-1,1])v+=P([at(q,l*t),e(t+.13,sd*.9)]);dk+=P([[x,y],...r1,at(q,l)],1)});pt.push([x,y]);const o=P(pt,1),e=at(180,pl/s);h+=L(P([[x,y],e]))+K(o)+F(o,c)+F(dk,d)+L(v,'v')+L(o)};
 h+=stem([[190,640],[204,500],[184,360],[210,230],[196,110]],14,4,br)+stem([[198,470],[270,410],[318,330]],7,3,br)+stem([[190,390],[118,330],[82,262]],7,3,br)+stem([[204,268],[262,214],[290,160]],5,2,br)+stem([[196,560],[128,512],[98,470]],5,2,br);
 const c=[['#d9402a','#b92c1f'],['#e8672b','#cc4c1e'],['#c22b25','#9d1e1c'],['#f0913a','#d97426']];
 [[82,262,-150,78,0],[318,330,150,86,1],[98,470,-128,74,3],[290,160,68,72,2],[120,336,-62,62,1],[268,412,112,70,2],[84,258,-28,84,2],[316,330,42,88,0],[262,214,150,58,3],[196,112,-58,76,1],[198,112,52,74,0],[196,120,-4,104,2],[190,392,-172,64,3],[206,498,122,66,0],[196,560,-168,40,1]].forEach(([x,y,a,s,k])=>{const g=s*.34;leaf(x+Math.sin(a*rad)*g,y-Math.cos(a*rad)*g,a,s,...c[k],g)});
 for(const[x,y]of[[238,238],[150,362]]){h+=L(P([[x,y],[x-2,y+26]]))+blade({x:x-2,y:y+26,a:128,l:46,w:9,bend:-26,p:'ob',c:'#e9a06a',d:'#d27d4a',veins:4})+blade({x:x-2,y:y+26,a:-128,l:46,w:9,bend:26,p:'ob',c:'#e9a06a',d:'#d27d4a',veins:4})}
 leaf(312,622,78,56,...c[0],14);return h},
ginkgo(){let h='';const R=rng(9),br='#7a5a3e',leaf=(x,y,a,s,k=0)=>{up(y);const c=k?['#e4a916','#c98a0c']:['#f6c42c','#dfa216'],o=[],at=(q,r)=>[x+Math.sin((a+q)*rad)*r*s,y-Math.cos((a+q)*rad)*r*s],ph=R()*6,rr=q=>.98-.1*(q/68)**2+.022*Math.sin(q*.42+ph)-.42*Math.exp(-((q/3.4)**2));for(let i=0;i<8;i++)o.push(at(-68+20*(1-i/8)**2,i/8*.9));for(let q=-68;q<=68;q+=1.7)o.push(at(q,rr(q)));for(let i=7;i>0;i--)o.push(at(68-20*(1-i/8)**2,i/8*.9));let v='';for(let q=-62;q<=62;q+=4.1){const j=Math.round(q/4.1);v+=P([at(q*.8,j%2?.04:.34),at(q,rr(q)-.03)])}const d=P(o,1),st=[x-Math.sin(a*rad+.18)*s*.62,y+Math.cos(a*rad+.18)*s*.62];h+=L(P([[x,y],st]))+K(d)+F(d,c[0])+F(P([[x,y],...o.slice(48)],1),c[1])+L(v,'v')+L(d)};
 h+=stem([[214,640],[200,500],[218,350],[196,210],[208,90]],16,5,br)+stem([[206,430],[120,372],[70,300]],8,4,br)+stem([[212,320],[286,262],[326,190]],8,4,br)+stem([[204,540],[288,500],[330,462]],7,3,br);
 for(const[x,y,L0]of[[70,300,[[-112,60],[-58,74],[-6,70],[172,58]]],[326,190,[[-22,66],[36,78],[92,70],[166,56]]],[208,92,[[-74,74],[74,72],[-26,84],[28,86]]],[330,462,[[24,64],[80,72],[142,62]]],[134,382,[[-158,66],[-24,56]]],[276,270,[[158,68],[-16,58]]],[200,210,[[-92,72],[-138,58]]],[206,522,[[-84,74],[-128,60]]]])L0.forEach(([a,s],i)=>{const g=s*.6;leaf(x+Math.sin(a*rad)*g,y-Math.cos(a*rad)*g,a,s,i%2)});
 for(const[x,y]of[[240,402],[256,410],[164,452]]){up(y);const d=`M${x-11} ${y}a11 12 0 1 0 22 0a11 12 0 1 0 -22 0Z`;h+=L(P([[x,y-12],[x-14,y-46]]))+K(d)+F(d,'#efb25a')+L(d)}
 leaf(120,632,-64,50,0);leaf(286,634,70,46,1);return h},
camellia(){let h='';const br='#6a5140',lf=(x,y,a,l,b=0)=>{h+=blade({x,y,a,l,w:l*.24,bend:b,p:'ov',veins:7,lean:.34,c:'#2f7a4c',d:'#1f5e3a',saw:.05})};
 const fl=(x,y,s,rot=0,sq=1)=>{oy=-(640-y);let q='';for(const[a,k]of[[0,1],[72,1],[144,1],[216,1],[288,1],[36,.8],[108,.8],[180,.8],[252,.8],[324,.8]])q+=blade({x:0,y:0,a:a+rot,l:s*k,w:s*.38*k,p:'pet',veins:5,long:1,c:k<1?'#d9343a':'#cf2c33',d:k<1?'#bb232d':'#ad1d28'});up(0);let v='',dots='';for(let i=0;i<46;i++){const a=i*2.4,r=s*.3*Math.sqrt(i/46)+2;v+=P([[0,0],[Math.cos(a)*r,Math.sin(a)*r]]);dots+=`M${n1(Math.cos(a)*r-2.2)} ${n1(Math.sin(a)*r)}a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0 -4.4 0Z`}const c=`M${-s*.32} 0a${s*.32} ${s*.32} 0 1 0 ${s*.64} 0a${s*.32} ${s*.32} 0 1 0 ${-s*.64} 0Z`;h+=`<g transform="translate(${x} ${y}) scale(1 ${sq})">${q}${F(c,'#f7dc8c')}${L(v,'v')}${F(dots,'#f0a81e')}${L(dots,'v')}</g>`;oy=0};
 h+=stem([[206,640],[196,520],[214,390],[192,260],[206,150]],15,5,br)+stem([[204,450],[130,400],[92,350]],8,4,br)+stem([[208,350],[280,300],[318,240]],8,4,br)+stem([[198,550],[270,520],[318,498]],6,3,br);
 for(const q of[[92,352,-118,104,-14],[128,400,-160,92,20],[92,350,-64,92,22],[318,242,104,104,16],[284,300,140,96,-20],[318,240,60,96,-18],[206,152,-66,112,-18],[206,152,62,110,18],[194,262,-104,98,-20],[208,352,-38,84,10],[318,498,58,96,-16],[318,498,112,92,12],[270,520,158,84,-18],[202,470,112,86,16],[198,556,-72,100,18],[200,590,-118,78,16],[214,388,-128,80,-14]])lf(...q);
 h+=blade({x:190,y:300,a:-52,l:46,w:17,p:'ov',veins:3,long:1,c:'#d8343a',d:'#b62530'})+blade({x:190,y:300,a:-52,l:20,w:12,p:'ov',veins:0,c:'#86a25a'})+blade({x:296,y:508,a:4,l:42,w:15,p:'ov',veins:3,long:1,c:'#d8343a',d:'#b62530'});
 fl(206,142,84,10);fl(94,346,70,40);fl(318,238,76,0);fl(96,622,50,20,.42);return h}};
const PLANTS=[
{k:'magnolia',n:'목련',s:'Magnolia denudata',on:[0,1],w:7,light:'반나절 넘게 해가 드는 바깥',water:'심고 첫 두 해는 겉흙이 마르면 흠뻑',temp:'영하 20도까지 견딤',tip:'꽃이 진 직후에만 가지를 자릅니다. 여름부터는 이듬해 꽃눈이 맺혀 있습니다.'},
{k:'fern',n:'관중',s:'Dryopteris crassirhizoma',on:[1,2,3],w:3,light:'나무 밑 밝은 그늘',water:'겉흙이 마르기 전 흙에 직접',temp:'한여름에도 28도 이하',tip:'묵은 잎은 봄에 새순이 말려 나오기 전에 밑동에서 잘라 줍니다.'},
{k:'monstera',n:'몬스테라',s:'Monstera deliciosa',on:[3,4,5,6],w:7,light:'커튼을 거친 밝은 창가',water:'흙이 손가락 두 마디까지 마르면 흠뻑',temp:'18도에서 28도, 겨울에도 12도 이상',tip:'빛이 모자라면 새잎이 갈라지지 않습니다. 창 쪽으로 한 걸음 옮겨 주세요.'},
{k:'maple',n:'단풍나무',s:'Acer palmatum',on:[7,8],w:4,light:'오전 해가 들고 오후엔 그늘지는 곳',water:'화분은 겉흙이 마르면 바로',temp:'영하 15도까지 견딤',tip:'한여름 서쪽 볕에 잎끝이 타면 가을 색도 흐려집니다. 8월에는 그늘로 옮겨 주세요.'},
{k:'ginkgo',n:'은행나무',s:'Ginkgo biloba',on:[7,8],w:7,light:'하루 여섯 시간 이상 해가 잘 드는 곳',water:'화분은 속흙까지 마르면 흠뻑',temp:'영하 25도까지 견딤',tip:'한 해에 한 뼘 남짓 자랍니다. 가지치기는 잎이 다 진 겨울에 합니다.'},
{k:'camellia',n:'동백나무',s:'Camellia japonica',on:[8,9,10,11,0],w:6,light:'오전 해가 드는 베란다',water:'꽃눈이 맺힌 뒤에는 말리지 않기',temp:'겨울 5도에서 12도',tip:'따뜻한 거실에 두면 꽃눈이 떨어집니다. 겨울에는 서늘한 창가에 두세요.'}];
const art=k=>{ord=0;return DRAW[k]()};
$('#frieze').innerHTML=PLANTS.map((p,i)=>`<button type="button" class="pl" data-i="${i}" aria-pressed="false"><svg viewBox="0 0 400 640" aria-hidden="true"></svg><span>${p.n}</span></button>`).join('');
// 잎이 400 폭 밖으로 뻗는 식물이 있어, 가운데에서 잰 실제 폭을 넘겨 화면에 맞춘다
const span=(...l)=>l.map(s=>s.getBBox()).forEach((b,i)=>l[i].style.setProperty('--w',Math.ceil(2*Math.max(200-b.x,b.x+b.width-200))+8)),fz=$('#frieze'),pls=$$('.pl');figs=$$('.pl svg');
let picked=-1,byHand=false;const water=()=>store.get('supgyeol-water')||{},day=d=>`${d.getMonth()+1}월 ${d.getDate()}일 ${'일월화수목금토'[d.getDay()]}요일`;
function wet(p){const t=water()[p.k],el=$('.wet');if(typeof t!=='number'||!(t>0&&t<Date.now()+864e5)){el.innerHTML='';return}const d=new Date(t);d.setDate(d.getDate()+p.w);el.innerHTML=`${day(new Date(t))}에 물을 줬습니다. 다음은 ${day(d)}쯤 흙을 만져 보세요. <button type="button">기록 지우기</button>`;el.querySelector('button').onclick=()=>{const w=water();delete w[p.k];store.set('supgyeol-water',w);wet(p);$('#wbtn').focus()}}
// 고른 식물이 자리를 넓힐 때 배치는 한 번만 바꾸고, 옛 자리에서 새 자리로 가는 움직임은 컴포지터에 맡긴다. 화면 밖이면 움직이지 않는다
const EASE='cubic-bezier(.2,.8,.2,1)';let moves=[];
const spot=()=>pls.map(b=>[...b.children].map(e=>{const r=e.getBoundingClientRect();return[r.x+r.width/2,r.height]}));
function glide(a){const wide=innerWidth>1279,go=(e,x,k)=>{const T=(x,k)=>({transform:`translateX(${x}px) scale(${k})`});if(Math.abs(x)>.1||Math.abs(k-1)>.001)moves.push(e.animate([T(x.toFixed(2),k.toFixed(4)),T(0,1)],{duration:800,easing:EASE}))};
 const z=pls.map(b=>{const r=b.getBoundingClientRect();return[r.x+r.width/2,parseFloat(getComputedStyle(b.firstChild).height)]});pls.forEach((b,i)=>{const[[x,h],[tx]]=a[i],[c,H]=z[i];go(b.firstChild,wide?x-c:0,h/H);if(wide)go(b.lastChild,tx-c,1)})}
function pick(i){if(i===picked)return;picked=i;const p=PLANTS[i],was=!still&&fz.classList.contains('live')&&spot();moves.forEach(x=>x.cancel());moves=[];pls.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));const c=$('#care');c.innerHTML=`<h3>${p.n}</h3><i lang="la">${p.s}</i><dl><dt>빛</dt><dd>${p.light}</dd><dt>물</dt><dd>${p.water}</dd><dt>온도</dt><dd>${p.temp}</dd></dl><p>${p.tip}</p><p style="margin-top:20px"><button type="button" id="wbtn">오늘 물 줬어요</button></p><p class="wet"></p>`;$('#wbtn').onclick=()=>{store.set('supgyeol-water',{...water(),[p.k]:+new Date()});wet(p)};wet(p);if(was){glide(was);c.animate([{transform:'translateY(30px)',opacity:.2},{}],{duration:700,easing:EASE})}}
pls.forEach(b=>b.onclick=()=>{byHand=true;pick(+b.dataset.i)});
const seen=(el,fn,o)=>new IntersectionObserver((e,ob)=>e.forEach(x=>x.isIntersecting&&(fn(x),ob.disconnect())),o).observe(el);
// 다 자라면(done) 점선 장치를 걷어 다시 그릴 때 덜 든다. 열자마자 화면 아래에 있으면 자라는 움직임 없이 다 자란 그림으로 둔다
const grow=(b,ms)=>setTimeout(()=>{b.classList.add('on');setTimeout(()=>b.classList.add('done'),1750)},ms);
if(still)pls.forEach(b=>b.classList.add('on','done'));else{let first=true;new IntersectionObserver(([e])=>fz.classList.toggle('live',e.isIntersecting)).observe(fz);
 const ob=new IntersectionObserver(([e])=>{const under=first&&e.boundingClientRect.top>=innerHeight;first=false;if(!e.isIntersecting)return;ob.disconnect();if(under)pls.forEach(b=>b.classList.add('on','done'));else{fz.classList.add('live');pls.forEach((b,i)=>grow(b,i*60))}},{rootMargin:'0px 0px 20% 0px'});ob.observe(fz)}

/* ---------- 개화 달력: 피어 있는 동안이 잎 한 장 ---------- */
// 3월에서 시작해 이듬해 2월(14)에 끝난다. 해를 넘기는 꽃은 12를 더해 적으면 양 끝에 나뉘어 그려진다
const BL=[['목련',3.3,4.3,'#fff3f3'],['겹벚나무',4.2,5.1,'#ffb3cb'],['등나무',4.9,5.7,'#c7b1f5'],['작약',5.1,6.1,'#ff8fae'],['수국',6,7.7,'#9fc3ff'],['수련',6.2,9.4,'#ffe6ee'],['배롱나무',7.2,9.8,'#ff7fae'],['꽃무릇',9.3,10.2,'#ff5a4d'],['은행나무',10.4,11.7,'#ffc936'],['단풍나무',10.2,11.8,'#ff7440'],['복수초',14,15.2,'#ffd84a'],['동백나무',11.5,15.9,'#ff6b6b']];
const mob=matchMedia('(max-width:860px)');
function bloom(){const v=mob.matches,LN=v?1020:1440,TH=v?390:700,off=v?0:44,cw=LN/12,rowW=v?(TH-62)/12:(TH-off-30)/12;let h=`<g class="cur"><linearGradient id="cg" ${v?'x1="1" x2="0" y1="0" y2="0"':'x1="0" x2="0" y1="0" y2="1"'}><stop offset="0" stop-color="var(--deep2)" stop-opacity="0"/><stop offset=".75" stop-color="var(--deep2)"/></linearGradient><rect id="curm" fill="url(#cg)" ${v?`x="0" width="${TH}" height="${cw}" rx="26"`:`y="0" width="${cw}" height="${TH}" rx="48"`}/></g>`;
 const tr=(a,b)=>v?[b,a]:[a,b];BL.forEach(([n,s,e,c],i)=>{const cy=v?62+rowW*(i+.5):20+rowW*(i+.5),wd=rowW*(v?.46:.6);let g='';for(const sh of[0,-12]){const a=(s-3+sh)*cw,b=(e-3+sh)*cw;if(b<0||a>LN)continue;const N=36,cu=t=>cy+Math.sin(t*Math.PI*1.2+i)*rowW*(v?.1:.2),up=[],dn=[],mid=[];for(let j=0;j<=N;j++){const t=j/N,x=lerp(a,b,t),w=PF.ov(t)*wd;up.push(tr(x,cu(t)-w));dn.push(tr(x,cu(t)+w));mid.push(tr(x,cu(t)))}let ve=P(mid);const nv=Math.round((b-a)/22);for(let j=1;j<nv;j++){const t=j/nv,u=Math.min(1,t+.09);for(const k of[-1,1])ve+=P([tr(lerp(a,b,t),cu(t)),tr(lerp(a,b,u),cu(u)+k*PF.ov(u)*wd*.94)])}g+=`<path style="--c:${c}" class="lf" d="${P([...up,...dn.reverse()],1)}"/><path class="ve" fill="none" stroke="var(--deep)" stroke-width="1" opacity=".55" d="${ve}"/>`}
 const end=(e-3)*cw,st=(s-3)*cw;let tx;if(v){const y=st<0?(e-3)*cw+8:e>15?st-8-n.length*17:end+8;tx=`<text style="writing-mode:vertical-rl;font-size:16px" x="${cy}" y="${Math.max(4,y>LN-90?st-8-n.length*17:y)}">${n}</text>`}else{const r=end>LN-130;tx=`<text x="${r?st-12:end+12}" y="${n1(cy+Math.sin((r?0:1.2*Math.PI)+i)*rowW*.2+6)}" text-anchor="${r?'end':'start'}">${n}</text>`}h+=`<g class="leaf" data-n="${n}">${g}${tx}</g>`});
 $('#bloom').innerHTML=`<svg viewBox="0 0 ${v?TH:LN} ${v?LN:TH}" aria-hidden="true">${h}</svg><div class="mrow" role="group" aria-label="달 고르기">${Array.from({length:12},(_,i)=>`<button type="button" aria-pressed="false" data-m="${i}"><span>${mName(i)}</span></button>`).join('')}</div>`;$$('.mrow button').forEach(b=>b.onclick=()=>jump(+b.dataset.m));markBloom(Math.round(goal))}
const inBloom=i=>BL.filter(([,s,e])=>[0,12].some(o=>s<i+3+o+.95&&e>i+3+o+.05)).map(b=>b[0]);
const tellBloom=(i,l=inBloom(i))=>{$('#now').textContent=`${mName(i)}에는 ${l.join(', ')}${'을를'[+(((l.at(-1).charCodeAt(l.at(-1).length-1)-44032)%28)===0)]} 볼 수 있습니다.`};
function markBloom(i){const l=inBloom(i),v=mob.matches;$$('.leaf').forEach(g=>g.classList.toggle('on',l.includes(g.dataset.n)));$$('.mrow button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i));$('#curm')?.setAttribute(v?'y':'x',i*(v?85:120));tellBloom(i,l)}

/* ---------- 첫 화면: 계절 언덕 ---------- */
let G={};
// 제목이 가장 높이 올라오는 달을 기준으로 제목 윗선과 반폭을 잰다. 화면에는 보이지 않는 사본으로 잰다
function headline(){const c=$('.say').cloneNode(true),h=c.querySelector('h1'),l=c.querySelector('#line'),g=document.createRange();c.setAttribute('aria-hidden','true');c.style.visibility='hidden';l.removeAttribute('role');h.lastElementChild.textContent='12월';$('.hero').append(c);g.selectNodeContents(h);const w=g.getBoundingClientRect().width/2,fs=parseFloat(getComputedStyle(h).fontSize),y=Math.min(...LINE.map(t=>{l.textContent=t;return c.offsetTop+h.offsetTop}));c.remove();return[y+fs*.06,w]}
function lay(){const h=$('.hero'),W=h.clientWidth,H=h.clientHeight,s=W<861,dr=s?46:Math.min(H*.17,W*.12),R=W*W/8/dr+dr/2,x0=W*(s?.075:.06),x1=W*(s?.925:.94),[ty,tw2]=headline();let pk=H*(s?.565:.55);
 // 낮은 화면에서는 다이얼 글자가 제목에 닿는 만큼만 언덕을 올린다
 for(let i=0;i<12;i++){if(s&&i%3!==1)continue;const a=Math.asin((lerp(x0,x1,i/11)-W/2)/R),r=R-(s?68:83),x=Math.abs(Math.sin(a)*r),low=R-Math.cos(a)*r+13+Math.abs(Math.sin(a))*22;if(x-16<tw2)pk=Math.min(pk,ty-low-3)}
 G={W,H,pk,dr,R,cy:pk+R,x0,x1,s};const ch=Math.ceil(pk+dr+6);h.style.setProperty('--ch',ch+'px');G.ch=ch;
 const arc=(r,a,b)=>{const p=q=>`${n1(W/2+Math.sin(q)*r)} ${n1(G.cy-Math.cos(q)*r)}`;return`M${p(a)}A${n1(r)} ${n1(r)} 0 0 1 ${p(b)}`};const e=Math.asin(Math.min(1,W/2/R))*1.03,rr=R-(s?30:36);G.rr=rr;G.a0=ang(0);G.a1=ang(11);let t='',dots='';for(let i=0;i<12;i++){const a=ang(i),r=rr-(s?38:47),x=W/2+Math.sin(a)*r,y=G.cy-Math.cos(a)*r;if(!s||i%3===1)t+=`<text data-i="${i}" x="${n1(x)}" y="${n1(y+5)}" transform="rotate(${n1(a/rad)} ${n1(x)} ${n1(y)})">${s?['봄','여름','가을','겨울'][i/3|0]:mName(i)}</text>`;dots+=`<circle cx="${n1(W/2+Math.sin(a)*rr)}" cy="${n1(G.cy-Math.cos(a)*rr)}" r="3" fill="var(--fg)"/>`}
 $('#hill').innerHTML=`<path class="ground" d="${arc(R,-e,e)}L${W+40} ${H+40}L-40 ${H+40}Z"/><path class="rail" d="${arc(rr,G.a0,G.a1)}"/><path class="done" pathLength="1" d="${arc(rr,G.a0,G.a1)}"/>${dots}<g class="knob"><circle class="ring" r="${s?28:33}"/><circle r="${s?22:26}"/><path/><path class="rb"/></g>${t}<path class="band" d="${arc(rr-(s?2:8),-e,e)}"/>`;
 const b=$('.band');b.onpointerdown=ev=>{b.setPointerCapture(ev.pointerId);$('.hero').classList.add('drag');tween=null;drag(ev);b.onpointermove=drag};b.onpointerup=b.onpointercancel=()=>{if(!b.onpointermove)return;b.onpointermove=null;$('.hero').classList.remove('drag');go(Math.round(m))};size();paint(!tween&&!$('.drag'));flurry()}
function ang(i){const{W,R,x0,x1}=G;return Math.asin((lerp(x0,x1,i/11)-W/2)/R)}
const drag=ev=>{const r=$('.hero').getBoundingClientRect();// 호의 중심에서 본 각도로 달을 정한다. 글자는 호 안쪽에 있어 x 만 보면 가장자리에서 어긋난다
 const dx=ev.clientX-r.left-G.W/2,x=G.W/2+dx/Math.hypot(dx,G.cy-ev.clientY+r.top)*G.R;m=clamp((x-G.x0)/(G.x1-G.x0)*11,0,11);paint()};
function knob(){if(!G.W)return;const a=ang(m),x=G.W/2+Math.sin(a)*G.rr,y=G.cy-Math.cos(a)*G.rr;const q=at(x,y,n1(a/rad)),[ring,ball,leaf,rib]=$('.knob').children;for(const c of[ring,ball]){c.setAttribute('cx',n1(x));c.setAttribute('cy',n1(y))}leaf.setAttribute('d',`M${q(0,-16)}C${q(12,-7)} ${q(11,7)} ${q(1,12)}L${q(1,18)}L${q(-1,18)}L${q(-1,12)}C${q(-11,7)} ${q(-12,-7)} ${q(0,-16)}Z`);rib.setAttribute('d',`M${q(0,-9)}L${q(0,12)}M${q(0,-2)}L${q(5,-6)}M${q(0,-2)}L${q(-5,-6)}M${q(0,5)}L${q(6,0)}M${q(0,5)}L${q(-6,0)}`);$('.done').style.strokeDasharray=`${Math.max(1e-4,(a-G.a0)/(G.a1-G.a0)).toFixed(5)} 3`}
// 도감과 달력에 할 일. 그 구역이 보이면 바로 하고, 아니면 계절이 멈추거나 화면이 움직일 때까지 모아 둔다. raw 는 아직 짓지 않은 구역
const todo=new Map,raw=new Set([1,2]),when=(k,now,fn)=>{if(!raw.has(k)&&(now||sy&&near.has(PART[k])))fn();else todo.set(k,fn)},catchUp=k=>{for(const[q,fn]of todo)if((k==null||q===k)&&!raw.has(q)){todo.delete(q);fn()}},made=k=>{raw.delete(k);catchUp(k)},rest=window.requestIdleCallback?f=>requestIdleCallback(f,{timeout:200}):f=>setTimeout(f,60);
function flora(){PLANTS.forEach((p,j)=>pls[j].classList.toggle('lit',p.on.includes(shown)));if(!byHand)pick(shown>8?5:PLANTS.findIndex(p=>p.on.includes(shown)))}
function say(i,end){$('#mon').textContent=mName(i);$('#line').textContent=LINE[i];const s=seasonOf(i);$('#month').value=i;$('#month').setAttribute('aria-valuetext',`${mName(i)}, ${['봄','여름','가을','겨울'][s]}`);$('#gl').setAttribute('aria-label',['목련과 겹벚꽃이 핀 봄 유리온실','야자와 몬스테라가 우거진 여름 유리온실','단풍과 은행잎이 물든 가을 유리온실','등불 아래 붉은 동백이 핀 겨울 유리온실'][s]);root.dataset.season=SE[s];flurry();
 $$('#hill text').forEach(t=>t.classList.toggle('on',G.s?seasonOf(+t.dataset.i)===s:+t.dataset.i===i));tellBloom(i);when(1,end,flora);when(2,end,()=>markBloom(shown));const u=`img/${SE[s]}.webp`;if($('#roof').getAttribute('src')!==u)$('#roof').src=u;if(flat)$('#still').src=u}
function go(i,ms){goal=i;if(still||m===i){tween=null;m=i;paint(1);return}if(mid&&alike(hue(i)))wear(hue(i),1);// 색은 이미 다 왔고 손잡이만 자리를 잡는 길이다
 const a=m,T=ms||900+Math.abs(i-a)*230,t0=performance.now();tween=t=>{const k=clamp((t-t0)/T),e=k<.5?4*k**3:1-(-2*k+2)**3/2;m=k<1?lerp(a,i,e):i;paint(k===1);return k<1};wake()}
// 달력에서 고르면 달은 바로 바뀌고 색만 지금 색에서 곧장 옮겨 간다
function jump(i){const a={...cur},z=hue(i),t0=performance.now();goal=m=i;tween=null;if(still){paint(1);return}if(i!==shown){shown=i;say(i)}knob();tween=t=>{const k=clamp((t-t0)/450),o={};for(const c in z)o[c]=mix(a[c],z[c],k);wear(o,k===1);if(k===1&&todo.size)rest(()=>catchUp());dirty=true;return k<1};draw()}
$('#month').oninput=e=>go(+e.target.value);

/* 매 장 하는 일은 이 고리 하나에 모은다. 바뀐 것이 없으면 다음 장을 부르지 않는다 */
let vis=true,raf=0,dirty=true,tween=null,sy=0,ptr=[0,0];const pe=[0,0];
const wake=()=>{raf||=requestAnimationFrame(loop)},draw=()=>{dirty=true;wake()};
function loop(t){raf=0;if(tween&&!tween(t))tween=null;let on=!!tween;if(vis){for(const k of[0,1]){const d=ptr[k]-pe[k];if(Math.abs(d)>.002){pe[k]+=d*.06;on=dirty=true}}if(dirty)render()}if(on)wake()}

/* 계절 셰이더: 화단에서 잎이 돋아 유리 지붕까지 덮는다.
   잎 하나의 자리와 각도와 나이는 꼭짓점에서 한 번만 셈한다(픽셀마다 잎 50장을 셈하면 5K 화면에서 한 장에 40ms가 든다).
   그림자, 겹친 잎의 두께, 새 풍경이 스미는 정도는 번진 값이라 4분의 1 크기로 먼저 그려 두고 읽는다 */
const cv=$('#gl'),gl=cv.getContext('webgl2',{alpha:false,antialias:false}),DPR=Math.min(1.75,devicePixelRatio||1);let par,flat=!gl,built=false,lit=false,pro=[],tex=[],have=[0,0,0,0],fb,soft;
const LIB=`#version 300 es
precision highp float;layout(std140) uniform U{vec4 u0,u1,u2,u3,deep,L1,L2,L3;};
#define T u0.x
#define Z u0.y
#define R u0.zw
#define V u1.xy
#define S u1.zw
#define M u2.xy
#define N u2.zw
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}vec2 h2(vec2 p){return vec2(h1(p),h1(p+37.7));}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float fbm(vec2 p){return ns(p)*.55+ns(p*2.1)*.29+ns(p*4.3)*.16;}
float field(vec2 p,float a){float d=min(length((p-vec2(0.,.95))*vec2(1.,.92)),length((p-vec2(a,.95))*vec2(1.,.92)));return d/length(vec2(a*.5,.9))*.78+fbm(p*3.2)*.34-.06;}
`,FULL=`out vec2 v;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;v=q*.5+.5;gl_Position=vec4(q,1.,1.);}`,
// 잎 한 장이 사각형 하나. 굵은 잎(칸 0.1)과 잔잎(칸 0.066) 두 켜를 한 번에 그린다. box 는 잎을 감싸는 반폭과 반길이
QUAD=box=>`out vec2 l;flat out vec4 I;void main(){gl_Position=vec4(2.);bool far=gl_InstanceID>=int(u3.y);float a=R.x/R.y,c=far?.066:.1,sd=far?9.:0.;int i=far?gl_InstanceID-int(u3.y):gl_InstanceID,n=int(far?u3.z:u3.x);
vec2 id=vec2(i%n,i/n)-2.,r=h2(id+sd),q=(id+.1+r*.8)*c;float age=T*1.75-.1-(far?.02:0.)-field(q,a);if(age<=.004||age>.96)return;
float s=(1.-pow(1.-clamp(age*2.6,0.,1.),2.))*c*1.8*(.8+.35*r.y);vec2 from=q-vec2(q.x<a*.5?0.:a,1.1);float an=atan(from.y,from.x)+(r.x-.5)*2.3;vec2 e=vec2(cos(an),sin(an));
l=(vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.)*vec2(${box})*s;I=vec4(s,age,r);vec2 p=q+vec2(-e.y,e.x)*l.x+e*l.y-(far?.03:0.);gl_Position=vec4(p.x/a*2.-1.,1.-p.y*2.,1.-2.*h1(id*1.7+sd),1.);}`,
// 0보다 크면 잎 안쪽이고, 값은 가장자리에서 들어온 깊이
BLADE=`in vec2 l;flat in vec4 I;out vec4 o;float leaf(out vec2 m){float s=I.x;m=l;m.x+=(m.y*m.y/s-.3*s)*.3*(I.w-.5);float k=.55*s*(1.+.5*m.y/s);return sqrt(s*s+k*k)-length(vec2(abs(m.x)+k,m.y));}`,
VIEW=`uniform sampler2D A,B,C;vec2 v,uv;float dep,top;void place(){v=gl_FragCoord.xy*N;vec2 px=vec2(v.x,1.-v.y)*R,q=px-V;top=px.y;dep=length(q/vec2(R.x*.5,R.y*.62));q/=1.02+Z*.22;q+=M*vec2(12.,6.)*dep;uv=clamp(q/S+vec2(.5,.665),.001,.999);}
vec4 done(vec3 c){c=mix(c,deep.rgb,.78*smoothstep(150.,0.,top));return vec4(c*(1.-.16*smoothstep(.75,1.25,dep)),1.);}`;
const SH=[[FULL,`in vec2 v;out vec4 o;void main(){float a=R.x/R.y;o=vec4(0,0,smoothstep(.42,.56,T*1.75-.1-field(vec2(v.x*a,1.-v.y),a)),0);}`],
[QUAD('.95,1.4'),BLADE+`void main(){vec2 m;float s=I.x,f=leaf(m);o=vec4(smoothstep(0.,.03,f),smoothstep(-.3*s,.02*s,f)*smoothstep(0.,.03,s),0,0);}`],
// 앞줄의 잎은 또렷하게 돋고, 다 자란 잎은 새 계절의 풍경으로 스며든다
[QUAD('.68,1.'),BLADE+VIEW+`void main(){place();vec3 b=texture(B,uv).rgb;vec4 k=texture(C,v);vec2 m;float s=I.x,age=I.y,f=leaf(m);if(f<=0.)discard;float n=floor(I.z*8.)/7.,w=1.6/R.y,ve=max(smoothstep(w*1.6,w*.4,abs(m.x)),smoothstep(.14,.02,abs(fract((m.y-abs(m.x)*1.1)/s*4.)-.5))*.5);
vec3 g=n<.4?L1.rgb:n<.8?L2.rgb:L3.rgb;g*=.82+.26*(m.x>0.?1.:0.);g*=.72+.55*max(k.r,smoothstep(0.,.03,f));g=mix(g,g*1.5+.08,ve*.6);g=mix(g,g*.3,smoothstep(w*2.2,w*.5,f));g=mix(g,g*(.35+1.3*dot(b,vec3(.33))),smoothstep(.02,.25,age)*.75);o=done(mix(mix(g,b,smoothstep(.13,.4,age)),b,k.b));}`],
[FULL,VIEW+`out vec4 o;void main(){place();vec3 c=texture(A,uv).rgb;if(T>0.){vec4 k=texture(C,v);c=mix(c*(1.-.45*k.g),texture(B,uv).rgb,k.b);}o=done(c);}`]];
const buf=new Float32Array(32),INK=LEAF.map(a=>a.flatMap(h=>[...hex(h).map(v=>v/255),0]));
function init(){built=lit=false;par=gl.getExtension('KHR_parallel_shader_compile');/* 문맥이 돌아오면 확장도 다시 얻어야 한다 */const sh=(p,t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,LIB+s);gl.compileShader(x);gl.attachShader(p,x)};pro=SH.map(([v,f])=>{const p=gl.createProgram();sh(p,gl.VERTEX_SHADER,v);sh(p,gl.FRAGMENT_SHADER,f);gl.linkProgram(p);return p});
 gl.bindBufferBase(gl.UNIFORM_BUFFER,0,gl.createBuffer());gl.bufferData(gl.UNIFORM_BUFFER,buf.byteLength,gl.DYNAMIC_DRAW);const t2=()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);return t};tex=SE.map(t2);soft=t2();gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);fb=gl.createFramebuffer();gl.blendEquation(gl.MAX);gl.depthFunc(gl.LEQUAL)}
// 셰이더는 뒤에서 엮이게 두고, 다 되면 보이지 않는 한 픽셀에 미리 그려 본다. 첫 전환에서 멈칫하지 않게 하려는 것이다
function ready(){if(built)return true;if(par&&!pro.every(p=>gl.getProgramParameter(p,par.COMPLETION_STATUS_KHR)))return false;for(const p of pro){if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p)||'link');gl.useProgram(p);['A','B','C'].forEach((k,n)=>{const u=gl.getUniformLocation(p,k);u&&gl.uniform1i(u,n)})}built=true;size();pass(1,1,1,1);return true}
function size(){if(!gl||!G.W)return;const w=G.W*DPR|0,h=G.ch*DPR|0;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}if(built){gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,soft);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,Math.ceil(w/4),Math.ceil(h/4),0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,soft,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}draw()}
// 사진은 메인 스레드 밖에서 푼다
function tx(i){if(have[i])return;have[i]=1;fetch(`img/${SE[i]}.webp`).then(r=>r.ok?r.blob():Promise.reject()).then(b=>createImageBitmap(b,{premultiplyAlpha:'none',colorSpaceConversion:'none'})).then(b=>{gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex[i]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,b);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);b.close();have[i]=2;draw()}).catch(()=>{have[i]=0})}
function pass(t,n,w,h){if(t>0){gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,Math.ceil(w/4),Math.ceil(h/4));gl.useProgram(pro[0]);gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.BLEND);gl.useProgram(pro[1]);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n);gl.disable(gl.BLEND);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
 gl.viewport(0,0,w,h);if(t>0){gl.enable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(pro[2]);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n)}gl.useProgram(pro[3]);gl.drawArrays(gl.TRIANGLES,0,3);if(t>0){gl.disable(gl.DEPTH_TEST);gl.invalidateFramebuffer(gl.FRAMEBUFFER,[gl.DEPTH])}}
function render(){dirty=false;if(flat)return;try{if(!ready()){draw();return}}catch(e){console.warn(e);fall();return}
 let[i,t]=phase(m);const j=Math.min(3,i+1);if(have[i]!==2&&have[j]===2){i=j;t=0}else if(have[j]!==2)t=0;if(have[i]!==2)return;const{W,ch,pk}=G,vy=pk*.94,h=Math.max(W/1.736,vy/.665,(ch-vy)/.335),nx=c=>Math.floor((W/ch+.03)/c)+5,ny=c=>Math.floor(1.03/c)+5,n=nx(.1)*ny(.1);
 buf.set([t,still?0:clamp(sy/G.H),W,ch,W/2,vy,h*1.736,h,pe[0],pe[1],1/cv.width,1/cv.height,nx(.1),n,nx(.066),0,...cur.deep.map(v=>v/255),0,...INK[j]]);gl.bufferSubData(gl.UNIFORM_BUFFER,0,buf);
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tex[j]);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex[i]);pass(t,n+nx(.066)*ny(.066),cv.width,cv.height);if(!lit){lit=true;cv.style.opacity=1}}
// 꽃잎, 빛 먼지, 낙엽, 김. 알갱이마다 작은 요소 하나이고 움직임은 컴포지터가 맡아, 가만히 볼 때 메인 스레드도 캔버스도 쓰지 않는다.
// SVG 요소에 건 rotate, scale, translate 는 컴포지터가 받지 않으므로 겉을 싼 b 를 움직인다
const R0=rng(7),bits=Array.from({length:46},()=>({x:R0(),y:R0(),z:.4+R0()*.6,p:R0()*6,s:R0()})),air=$('#drift');let wind=[],sky='',calm=false;
function flurry(){if(still||!G.W||shown<0)return;if(!vis){calm=true;wind.forEach(a=>a.pause());return}const s=seasonOf(shown),w=G.W,h=G.ch,key=[s,w,h].join();if(key===sky){if(calm){calm=false;wind.forEach(a=>a.play())}return}sky=key;calm=false;wind.forEach(a=>a.cancel());wind=[];
 const n=s%2?46:s?22:30,PI=Math.PI,now=performance.now()/1000,seq=(k,f)=>Array.from({length:k+1},(_,i)=>f(i/k)),far=x=>`translateX(${n1(x*w)}px)`,
 // 주기 d초짜리 되풀이. p 는 시계가 0일 때 몇 바퀴째였는지다
 run=(e,k,d,p,o)=>wind.push(e.animate(k,{duration:d*1000,iterations:1/0,delay:-1000*d*(p+now/d),...o})),sway=(e,a,v,p)=>run(e,[{transform:far(-a)},{transform:far(a)}],PI/v,p/PI+.5,{direction:'alternate',easing:'cubic-bezier(.3642,0,.6358,1)'});
 air.innerHTML=bits.slice(0,n).map((b,i)=>{const r=(s%2?s===1?2.1:1.7:s?8:6)*b.z,box=`width:${n1(2*r)}px;height:${n1(2*r)}px;margin:${n1(-r)}px`;return s%2?`<i style="left:${n1(b.x*w)}px;border-radius:50%;background:${s===1?'#f6ffc9':'#ffe2b0'};${box}"></i>`:`<i><b style="${box}"><svg viewBox="-1 -1 2 2"><path fill="${(s?['#e8672b','#f6b42c','#c22b25']:['#ffd5e1','#fff1f4','#f9a9c1'])[i%3]}" d="M0-1Q.95-.1 0 1Q-.95-.1 0-1"/></svg></b></i>`}).join('');
 [...air.children].forEach((e,i)=>{const b=bits[i];if(s%2){run(e,[{translate:`0 ${h}px`},{translate:'0 0'}],1/.006/b.z,1-b.y);sway(e,.02,.2,b.p);run(e,seq(24,k=>({opacity:Math.max(0,(.25+.35*Math.sin(k*2*PI))*(s===1?1.2:.8))})),2*PI/.8,b.p/2/PI);return}
  const c=e.firstChild,v=1.8*(b.s-.5);run(e,[{translate:`0 ${n1(-.05*h)}px`},{translate:`0 ${n1(1.05*h)}px`}],1.1/(.022+.02*b.s)/b.z,b.y/1.1);sway(e,.03,.5,b.p);run(c,[{translate:n1(-.06*w)+'px'},{translate:n1(1.06*w)+'px'}],280,(b.x+.06)/1.12);
  run(c,[{rotate:'0deg'},{rotate:v<0?'-360deg':'360deg'}],2*PI/Math.abs(v),1+Math.sign(v)*b.p/2/PI);run(c,seq(16,k=>({scale:'1 '+(.35+.65*Math.abs(Math.cos(k*PI))).toFixed(3)})),PI/1.1,b.p/PI)})}
// WebGL 이 끊기면 이번 계절 사진으로 바꾸고, 돌아오면 처음부터 다시 올린다
const fall=()=>{flat=true;lit=false;cv.style.opacity=0;if(shown>=0)$('#still').src=`img/${SE[seasonOf(shown)]}.webp`};
if(gl){try{init()}catch(e){console.warn(e);fall()}cv.addEventListener('webglcontextlost',e=>{e.preventDefault();fall()});cv.addEventListener('webglcontextrestored',()=>{try{init();have=[0,0,0,0];flat=false;SE.forEach((_,i)=>tx(i))}catch(e){console.warn(e);fall()}})}
const eye=new IntersectionObserver(es=>es.forEach(({target:e,isIntersecting:on})=>{on?near.add(e):near.delete(e);if(on&&sy&&PART.includes(e))catchUp(PART.indexOf(e));if(e===PART[0]&&vis!==on){vis=on;flurry();if(on)draw()}}),{rootMargin:'0px 0px 96px 0px'});PART.forEach(e=>eye.observe(e));
// 색이 바뀌는 중에 스크롤하면 새로 들어오는 구역이 옛 색일 수 있으니 그때는 모두 입힌다
addEventListener('scroll',()=>{sy=scrollY;if(todo.size)catchUp();if(mid&&!all){all=true;[...PART,...figs].forEach(dye)}if(vis)draw()},{passive:true});if(!still&&matchMedia('(hover:hover)').matches)PART[0].addEventListener('pointermove',e=>{ptr=[e.clientX/innerWidth*2-1,e.clientY/innerHeight*2-1];wake()});

/* ---------- 온실 지도 ---------- */
const Z=[{k:'blossom',n:'꽃나무 길',c:[240,190,142,92],t:12,d:'목련과 겹벚나무가 마주 보는 길. 3월 말부터 다섯 주 동안 머리 위가 전부 꽃입니다.',alt:'흰 목련이 만개한 온실 화단'},{k:'fern',n:'양치 골짜기',c:[240,430,142,92],t:10,d:'바닥이 두 뼘 낮아 늘 축축합니다. 관중과 고비가 자라고, 난간이 젖어 있으니 천천히 걸으세요.',alt:'그늘진 화단에 겹겹이 펼쳐진 초록 잎'},{k:'palm',n:'야자 홀',c:[600,310,138,138],t:15,d:'가장 높은 돔 아래입니다. 파초와 야자가 유리 천장 가까이 닿고, 한겨울에도 20도를 유지합니다.',alt:'유리 돔 아래로 뻗은 파초와 야자'},{k:'maple',n:'단풍 뜰',c:[960,190,142,92],t:12,d:'10월 중순이면 위쪽 가지부터 붉어집니다. 오후 세 시쯤 서쪽 의자에 앉아 보세요.',alt:'붉은 단풍과 노란 은행이 물든 온실 화단'},{k:'camellia',n:'동백 방',c:[960,430,142,92],t:10,d:'11월부터 3월까지 등을 켜 둡니다. 떨어진 동백도 그대로 두니 발밑을 살펴 걸어 주세요.',alt:'붉은 동백이 핀 나무와 화분이 놓인 벤치'}];
const kept=store.get('supgyeol-walk');let sel=new Set(Array.isArray(kept)?Z.map(z=>z.k).filter(k=>kept.includes(k)):['palm','camellia']),zi=-1;
const disc=(X,Y,x,y,r,o)=>`<circle cx="${n1(n1(X)+n1(x))}" cy="${n1(n1(Y)+n1(y))}" r="${n1(r)}" ${o}/>`;
const tops={blossom(r,s,X,Y){let h='';for(let i=0;i<5;i++)h+=disc(X,Y,Math.cos(i*1.257)*s*.5,Math.sin(i*1.257)*s*.5,s*.44,`fill="${r>.5?'#fff5f7':'#ff9dbb'}" stroke="#17361f" stroke-width=".7"`);return h+disc(X,Y,0,0,s*.2,'fill="#e8b93a"')},
fern(r,s,X,Y){let h='';for(let i=0;i<9;i++){const q=at(X,Y,i*40+r*40);h+=`<path d="M${q(0,0)}Q${q(s*.6,-s*.32)} ${q(s*1.1,0)}Q${q(s*.6,s*.32)} ${q(0,0)}Z" fill="${i%2?'#5f9a45':'#8cc05a'}" stroke="#17361f" stroke-width=".7"/>`}return h},
palm(r,s,X,Y){let h='';s*=1.45;for(let i=0;i<11;i++){const q=at(X,Y,n1(i*32.7+r*30));let e='';for(let j=2;j<9;j++)for(const k of[-1,1])e+=`M${q(s*j/9,0)}L${q(n1(s*j/9)+n1(s*.12),k*s*.17)}`;h+=`<path d="M${q(0,0)}L${q(s,0)}${e}" fill="none" stroke="${i%2?'#1f6b3c':'#3f9650'}" stroke-width="2.1"/>`}return h},
maple(r,s,X,Y){const q=at(X,Y,n1(r*90)),p=[];for(let i=0;i<14;i++){const a=i*Math.PI/7,l=i%2?s*.42:s*1.05;p.push(q(Math.cos(a)*l,Math.sin(a)*l))}return`<path d="M${p.join('L')}Z" fill="${['#d9402a','#f0a02c','#b8261f'][r*3|0]}" stroke="#47130f" stroke-width=".8"/>`},
camellia(r,s,X,Y){let h=disc(X,Y,0,0,s*.95,`fill="${r>.5?'#1f5e3a':'#2f7a4c'}" stroke="#0f2a33" stroke-width=".8"`);for(let i=0;i<4;i++)h+=disc(X,Y,Math.cos(i*1.7+r*6)*s*.5,Math.sin(i*1.7+r*6)*s*.5,s*.2,'fill="#ff4d50"');return h}};
const ring=(a,b)=>{const o=[],n=Math.ceil(Math.abs(b-a)/30);for(let i=0;i<=n;i++){const q=lerp(a,b,i/n)*rad;o.push([600+Math.cos(q)*172,310+Math.sin(q)*172])}return o},
 loop4=(x0,x1,dn)=>{const y=dn?1:-1,m=(x0+x1)/2;return[[x0,310],[x0-10,310+y*62],[x0-2,310+y*150],[m-88,310+y*214],[m,310+y*222],[m+88,310+y*214],[x1+2,310+y*150],[x1+10,310+y*62],[x1,310]]};
// 이어진 마디들. 마디 안은 둥글고 마디 사이는 갈림길이라 꺾인다
function route(){const has=k=>sel.has(k),p=[],side=(u,d,x0,x1)=>{if(has(u))p.push(loop4(x0,x1));if(has(d))p.push(has(u)?loop4(x0,x1,1).reverse():loop4(x0,x1,1));if(has(u)===has(d))p.push([[x0,310],[x1,310]])};p.push([[18,310],[92,310]]);side('blossom','fern',92,388);p.push(...(has('palm')?[ring(180,-180)]:[]),ring(180,0));side('maple','camellia',812,1108);p.push([[1108,310],[1182,310]]);return p}
const join=(p,T)=>p.map((q,i)=>{const d=smooth(q.map(T));return i?'L'+d.slice(1):d}).join('');
function plan(){const v=mob.matches,T=p=>v?[620-p[1],p[0]]:p,R=rng(21);const q=(x,y)=>T([x,y]).map(n1).join(' ');
 const body=smooth([[40,60],[250,44],[430,60],[520,22],[600,8],[680,22],[770,60],[950,44],[1160,60],[1176,310],[1160,560],[950,576],[770,560],[680,598],[600,612],[520,598],[430,560],[250,576],[40,560],[24,310]].map(T),1);let h=`<defs><clipPath id="cb"><path d="${body}"/></clipPath></defs><path class="bldg" d="${body}"/><g clip-path="url(#cb)">`;
 for(let x=60;x<1180;x+=36)h+=`<path class="rib" d="M${q(x,0)}Q${q(x+(x-600)*.05,310)} ${q(x,620)}"/>`;for(const r of[230,262])h+=`<circle class="rib" cx="${T([600,310])[0]}" cy="${T([600,310])[1]}" r="${r}"/>`;h+='</g>';
 h+=`<path class="way" d="${smooth([[18,310],[200,310],[428,310]].map(T))}${smooth(ring(0,330).map(T),1)}${smooth([[772,310],[1000,310],[1182,310]].map(T))}${[[92,388],[812,1108]].map(([a,b])=>smooth(loop4(a,b).map(T))+smooth(loop4(a,b,1).map(T))).join('')}"/>`;
 for(const z of Z){const[x,y,a,b]=z.c,pts=[];for(let i=0;i<10;i++){const g=i*36*rad,k=.94+R()*.12;pts.push(T([x+Math.cos(g)*a*k,y+Math.sin(g)*b*k]))}h+=`<path class="bed" data-z="${z.k}" d="${smooth(pts,1)}"/><g class="tops" data-z="${z.k}">`;const put=[],big=z.k==='palm'?26:z.k==='camellia'?18:16;for(let t=0;t<900&&put.length<130;t++){const g=R()*6.283,k=Math.sqrt(R())*.9,X=x+Math.cos(g)*a*k,Y=y+Math.sin(g)*b*k;if(put.some(p=>Math.hypot(p[0]-X,p[1]-Y)<big*1.28))continue;put.push([X,Y]);h+=tops[z.k](R(),big*(.72+R()*.5),...T([X,Y]))}h+='</g>'}h+='<g class="tops">';
 for(const[x,y]of[[452,112],[436,152],[482,82],[748,112],[764,152],[718,82],[452,508],[436,468],[482,538],[748,508],[764,468],[718,538],[60,96],[60,524],[1140,96],[1140,524]])h+=tops.fern(R(),17+R()*6,...T([x,y]));
 h+=`</g><path class="route"/>`+(v?`<text x="${330}" y="-6">입구</text><text x="${330}" y="1212">출구</text>`:`<text x="6" y="642">입구는 왼쪽, 출구는 오른쪽입니다</text>`);
 const s=$('#plan');s.setAttribute('viewBox',v?'0 -24 620 1240':'0 0 1200 650');s.innerHTML=h;$('#pins').innerHTML=Z.map((z,i)=>{const c=T(z.c);return`<button type="button" class="pin" data-i="${i}" aria-pressed="false" style="left:${v?c[0]/6.2:c[0]/12}%;top:${v?(c[1]+24)/12.4:c[1]/6.5}%">${z.n}</button>`}).join('');$$('.pin').forEach(b=>b.onclick=()=>zone(+b.dataset.i));walk(false);zone(zi<0?4:zi)}
function walk(anim){const v=mob.matches,r=$('.route');r.setAttribute('d',join(route(),p=>v?[620-p[1],p[0]]:p));if(anim&&!still){const l=r.getTotalLength();r.animate([{strokeDasharray:`${l} ${l}`,strokeDashoffset:l},{strokeDasharray:`${l} ${l}`,strokeDashoffset:0}],{duration:1500,easing:'cubic-bezier(.4,0,.2,1)'})}const on=Z.filter(z=>sel.has(z.k));$$('[data-z]').forEach(e=>e.classList.toggle('in',sel.has(e.dataset.z)));$$('.pin').forEach((b,i)=>b.classList.toggle('in',sel.has(Z[i].k)));$('#walk').textContent=on.length?`${on.map(z=>z.n).join(', ')} 산책 약 ${on.reduce((a,z)=>a+z.t,8)}분`:'구역을 고르지 않으면 가운데 길로 약 8분 걸립니다';store.set('supgyeol-walk',[...sel])}
function zone(i){const z=Z[i],im=$('#zimg'),ch=i!==zi;zi=i;$$('.pin').forEach((b,j)=>b.setAttribute('aria-pressed',j===i));if(ch){im.src=`img/zone-${z.k}.webp`;im.alt=z.alt;if(im.classList.contains('new')){im.classList.remove('new');void im.offsetWidth}im.classList.add('new')}const put=()=>{const on=sel.has(z.k);$('#ztext').innerHTML=`<h3>${z.n}</h3><p>${z.d}</p><button type="button" id="zadd">${on?'산책길에서 빼기':'산책길에 넣기'}</button>`;$('#zadd').onclick=()=>{on?sel.delete(z.k):sel.add(z.k);walk(true);put();$('#zadd').focus()}};put()}

/* ---------- 방문 예약 ---------- */
const t0=new Date(today.getFullYear(),today.getMonth(),today.getDate());let vm=0,date=null,slot='13:00';const N={a:2,c:0};const won=x=>x.toLocaleString('ko-KR')+'원',cost=()=>N.a*9000+N.c*5000;
const open=d=>d>t0&&d.getDay()!==1,left=(d,t)=>{const h=rng(d.getFullYear()*400+d.getMonth()*31+d.getDate()+t.charCodeAt(1)*97+t.charCodeAt(3))();const we=d.getDay()%6===0;return Math.max(0,Math.floor(h*(we?26:34))-(we?4:0))};
function first(){for(let i=1;i<40;i++){const d=new Date(t0);d.setDate(d.getDate()+i);if(open(d))return d}}
// 달을 넘기면 그 달에서 골랐던 날, 없으면 첫 여는 날로 옮겨 보이는 달과 예약되는 날을 맞춘다
let v0=0;const chose={},turn=d=>{chose[vm]=date;vm+=d;date=chose[vm];for(let i=1;!date;i++){const x=new Date(t0.getFullYear(),t0.getMonth()+vm,i);if(open(x))date=x}month();slots();sum()};
function month(){const f=new Date(t0.getFullYear(),t0.getMonth()+vm,1),n=new Date(f.getFullYear(),f.getMonth()+1,0).getDate();$('#mname').textContent=`${f.getFullYear()}년 ${f.getMonth()+1}월`;$('#prev').disabled=vm===v0;$('#next').disabled=vm===3;$('#days').innerHTML='<i></i>'.repeat(f.getDay())+Array.from({length:n},(_,i)=>{const d=new Date(f.getFullYear(),f.getMonth(),i+1);return`<label><input type="radio" name="d" value="${i+1}" aria-label="${day(d)}${d.getDay()===1?', 휴관':''}" ${open(d)?'':'disabled'} ${date&&+date===+d?'checked':''}><span>${i+1}</span></label>`}).join('');const pi=idx(f),pp=PLANTS[pi>8?5:PLANTS.findIndex(p=>p.on.includes(pi))],bx=$('#see');if(bx.dataset.k!==pp.k){bx.dataset.k=pp.k;bx.innerHTML=`<svg viewBox="0 0 400 640" class="lit" role="img" aria-label="${pp.n} 그림">${art(pp.k)}</svg>`;const g=bx.firstChild;span(g);still?g.classList.add('on','done'):seen(bx,()=>grow(g,0),{threshold:.2})}$('#mnote').textContent=`이달에는 ${inBloom(idx(f)).slice(0,3).join(', ')} 앞이 붐빕니다. 월요일은 쉽니다.`;$$('#days input').forEach(r=>r.onchange=()=>{date=new Date(f.getFullYear(),f.getMonth(),+r.value);slots();sum()})}
const TIMES=['10:00','11:30','13:00','14:30','16:00'];
function slots(){const T=TIMES;if(!date)return;const L=T.map(t=>left(date,t));if(!L[T.indexOf(slot)])slot=T[L.findIndex(x=>x>0)]||'';$('#slots').innerHTML=T.map((t,i)=>`<label><input type="radio" name="t" value="${t}" ${L[i]?'':'disabled'} ${t===slot?'checked':''}><span>${t}<small>${L[i]?`${L[i]}자리`:'마감'}</small></span></label>`).join('');$$('#slots input').forEach(r=>r.onchange=()=>{slot=r.value;sum()})}
function sum(){settle();$('#na').value=N.a;$('#nc').value=N.c;$('#sum').textContent=`${date.getMonth()+1}월 ${date.getDate()}일 ${slot}, ${N.a+N.c}명 ${won(cost())}`}
$('#prev').onclick=()=>turn(-1);$('#next').onclick=()=>turn(1);$$('.step button').forEach(b=>b.onclick=()=>{N[b.dataset.k]=clamp(N[b.dataset.k]+ +b.dataset.d,0,9);sum()});
// 예약을 막는 까닭 하나. k 는 까닭의 갈래, el 은 고칠 자리
function snag(){const n=N.a+N.c,plus=$('.step button[data-d="1"]');if(!slot)return{k:'full',t:'이날은 자리가 모두 찼습니다. 다른 날짜를 골라 주세요.'};if(!n)return{k:'none',t:'방문 인원을 한 명 이상 골라 주세요.',el:plus};if(!N.a)return{k:'adult',t:'어린이와 청소년은 어른과 함께 입장해야 합니다.',el:plus};if(n>left(date,slot))return{k:'over',t:`${slot}에는 ${left(date,slot)}자리가 남았습니다. 인원이나 시각을 바꿔 주세요.`};if(!$('#name').value.trim())return{k:'name',t:'입구에서 확인할 이름을 적어 주세요.',el:$('#name')}}
let told='';const tell=s=>{told=s?s.k:'';const t=s?s.t:'';if($('#err').textContent!==t)$('#err').textContent=t;$('#name').setAttribute('aria-invalid',told==='name')};
// 띄워 둔 안내는 값이 바뀔 때마다 다시 본다. 까닭이 풀리면 지우고, 새 까닭은 누를 때까지 말하지 않는다
function settle(){if(!told)return;const s=snag();tell(s&&s.k===told?s:null)}
$('#name').oninput=settle;
$('#form').onsubmit=e=>{e.preventDefault();const s=snag();tell(s);if(s){s.el?.focus();return}const name=$('#name').value.trim();const o={d:+date,t:slot,a:N.a,c:N.c,won:cost(),name,walk:Z.filter(z=>sel.has(z.k)).map(z=>z.n),code:'S'+(date.getMonth()+1)+date.getDate()+'-'+String(Math.floor(Math.random()*9000)+1000)};store.set('supgyeol-visit',o);ticket(o,true)};
function ticket(o,focus){const d=new Date(o.d),i=idx(d),c=PAL[seasonOf(i)],p=PLANTS[i>8?5:PLANTS.findIndex(p=>p.on.includes(i))];$('#ticket').innerHTML=`<div class="tk" style="--tt:${c.tint};--td:${c.deep};--tm:${c.mid}"><svg class="on lit done" viewBox="0 60 400 400" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${p.n} 그림">${art(p.k)}</svg><div><strong>${day(d)} ${o.t}</strong><p>${esc(o.name)}님, 어른 ${o.a}명${o.c?`, 어린이·청소년 ${o.c}명`:''}, ${won(o.won)}</p><p>${o.walk.length?`${o.walk.join(', ')} 순서로 걷습니다.`:'가운데 길로 걷습니다.'}</p><button type="button">예약 취소</button></div><span class="code">${o.code}</span></div>`;$('#ticket button').onclick=()=>{store.set('supgyeol-visit',null);$('#ticket').innerHTML='';$('#name').focus()};if(focus){$('#ticket').focus({preventScroll:true});$('#ticket').scrollIntoView({block:'center',behavior:still?'auto':'smooth'})}}

/* ---------- 시작 ---------- */
const here=goal;if(gl){const s=phase(here)[0];tx(s);tx(Math.min(3,s+1));const more=()=>SE.forEach((_,i)=>tx(i));'requestIdleCallback'in window?requestIdleCallback(more,{timeout:2500}):setTimeout(more,1500)}
if(!still&&gl)m=Math.max(0,here-1.3);lay();wake();if(!still&&gl)setTimeout(()=>goal===here&&!$('.drag')&&go(here,2600),350);
let rz=0,lw=innerWidth,lh=innerHeight;document.fonts?.ready.then(lay);addEventListener('resize',()=>{if(innerWidth===lw&&Math.abs(innerHeight-lh)<120)return;lw=innerWidth;lh=innerHeight;cancelAnimationFrame(rz);rz=requestAnimationFrame(lay)});
// 저장된 예약이 이 화면에서 나올 수 있는 값일 때만 입장권을 그린다
const count=(n,lo)=>Number.isInteger(n)&&n>=lo&&n<=9;
const booked=()=>{const o=store.get('supgyeol-visit');if(o&&typeof o.d==='number'&&!isNaN(new Date(o.d))&&count(o.a,1)&&count(o.c,0)&&o.won===o.a*9000+o.c*5000&&TIMES.includes(o.t)&&typeof o.name==='string'&&o.name.trim()&&o.name.length<=20&&/^S\d{2,4}-\d{4}$/.test(o.code)&&Array.isArray(o.walk)&&o.walk.every(n=>Z.some(z=>z.n===n)))ticket(o);};
// 첫 화면은 위에서 이미 그렸다. 아래 구역은 한 덩어리씩 쉬어 가며 짓는다. 한꺼번에 지으면 그동안 화면이 멈춘다.
// 구역 주소(#map)로 들어오거나 새로 고쳐 보던 자리로 돌아갈 때는, 자리가 밀리지 않게 한 번에 짓는다
const JOBS=[...PLANTS.map((p,i)=>()=>{figs[i].innerHTML=art(p.k)}),()=>{span(...figs);figs.forEach(e=>{dye(e);eye.observe(e)});made(1)},()=>{bloom();made(2)},plan,
 ()=>{date=first();vm=v0=(date.getFullYear()-t0.getFullYear())*12+date.getMonth()-t0.getMonth();month();slots();sum();booked();mob.addEventListener('change',()=>{bloom();plan()})}];
(async()=>{const slow=!location.hash&&performance.getEntriesByType('navigation')[0]?.type==='navigate';for(const f of JOBS){if(slow)await new Promise(r=>setTimeout(r));f()}})()
