const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc=s=>String(s).replace(/[<>&"]/g,c=>`&#${c.charCodeAt(0)};`),p2=n=>String(n).padStart(2,'0'),won=n=>Math.round(n).toLocaleString('ko-KR');
const hms=s=>{s=((Math.floor(s)%86400)+86400)%86400;return`${p2(s/3600|0)}:${p2(s/60%60|0)}:${p2(s%60)}`},hm=m=>{m=((m%1440)+1440)%1440;return`${p2(m/60|0)}:${p2(m%60)}`};
const span=s=>s<60?`${s|0}초`:`${s/60|0}분 ${s%60|0}초`,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t;
const josa=(w,a,b)=>{const c=w.at(-1),n=c.charCodeAt(0)-44032;return w+((n>=0&&n<11172?n%28:'013678'.includes(c))?a:b)};
const store={get(k){try{return JSON.parse(localStorage.getItem('relay-'+k))}catch{return null}},set(k,v){try{v==null?localStorage.removeItem('relay-'+k):localStorage.setItem('relay-'+k,JSON.stringify(v))}catch{}}};
const jump=(el,block='start')=>el.scrollIntoView({behavior:still?'instant':'smooth',block});
const seen=(el,fn)=>new IntersectionObserver(([e])=>fn(e.isIntersecting),{rootMargin:'60px'}).observe(el);
const TEAL=[79,214,190],PINK=[255,111,145],ORNG=[255,148,82];
const rgb=(c,a=1)=>`rgba(${c.map(v=>v|0)},${a})`,lerpC=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
const dawn=t=>t<.45?lerpC(ORNG,PINK,t/.45):lerpC(PINK,TEAL,(t-.45)/.55);

/* ---------- 새벽빛 한 줄기 (WebGL) : 장애가 나면 줄기가 꺾인다 ----------
   줄기 높이, 결, 밝기는 가로 위치마다 값이 하나다. 그 값을 높이 2짜리 표 T에 먼저 적고, 넓은 화면은 표만 읽어 칠한다 */
const HASH=`precision highp float;uniform vec2 R;uniform float w,h;float H(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
`,TAB=HASH+`uniform vec2 M;uniform float t;uniform vec4 P;uniform vec3 Q;
float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}
float G(float v){return exp(-v*v);}
float C(float x){float y=P.x+P.y*x+P.z*sin(x*1.9+t*.11+.6)+P.z*.4*sin(x*4.1-t*.16);
 float s=x*13.+t*.5,j=abs(fract(s)-.5)*2.;j*=mix(-.55,1.15,H(vec2(floor(s+.5),4.)));y+=h*(.05*G((x-Q.z)*3.)+j*.13*G((x-Q.z)*1.7));return y+M.y*.05*G((x-M.x)*2.4);}
vec2 two(float v){v=floor(clamp(v,0.,1.)*65535.+.5);return vec2(floor(v/256.),mod(v,256.))/255.;}
void main(){float q=gl_FragCoord.x/R.x,x=(q-.5)*w,g=N(vec2(x*2.1-t*.07,t*.05));
 gl_FragColor=gl_FragCoord.y<1.?vec4(two(C(x)*.5+.5),N(vec2(x*17.-t*.12,3.+t*.1)),.35+.65*smoothstep(-1.1,.25,x*Q.y+g*.5)):vec4(two(g),N(vec2(q*(w*64.+2.)-w*32.,t*.22)),1.);}`,
 FS=HASH+`uniform sampler2D T;uniform float s,u;uniform vec2 F;
void main(){vec2 q=gl_FragCoord.xy/R,z=vec2(65280.,255.)/65535.;vec4 a=texture2D(T,vec2(q.x,.25)),b=texture2D(T,vec2(q.x,.75));
 float d=q.y+.5-2.*dot(a.rg,z),v=abs(d),up=max(d,0.),k=up/(s*(.45+dot(b.rg,z)));vec3 L=vec3(0),B=vec3(.0275,.0627,.051);
 if(d>-.35&&k<4.5){float f=texture2D(T,vec2((q.x*w*64.+up*2.)/(w*64.+2.),.75)).b,l=d>0.?exp(-k*1.9)*mix(.38,1.25,f*.55+a.b*.6):exp(d*34.)*.75;
  vec3 c=mix(vec3(1.,.42,.13),vec3(.98,.23,.38),smoothstep(0.,.55,k));c=mix(c,vec3(.05,.56,.47),smoothstep(.45,1.5,k));c=mix(c,vec3(1.,.25,.12),h*.55*exp(-k));
  L=1.-exp(-(c*l*1.25+vec3(1.,.74,.5)*exp(-v*150.)*1.1+vec3(1.,.5,.26)*exp(-v*26.)*.5)*a.a*1.15);}
 gl_FragColor=vec4(mix(B+L*(1.-B)+(H(gl_FragCoord.xy+u)-.5)/90.,B,clamp((1.-q.y-F.x)*F.y,0.,1.)),1.);}`;
const heat={v:0,to:0};
function ribbon(cv,cfg,later=queueMicrotask){const gl=cv.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});if(!gl)return cv.classList.add('nogl');
 const prog=(f,names)=>{const p=gl.createProgram();[[gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'],[gl.FRAGMENT_SHADER,f]].forEach(([k,s])=>{const o=gl.createShader(k);gl.shaderSource(o,s);gl.compileShader(o);gl.attachShader(p,o)});gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);let u;return{p,get u(){return u??=Object.fromEntries([...names].map(n=>[n,gl.getUniformLocation(p,n)]))}}};
 const tab=prog(TAB,'RwhMtPQ'),scr=prog(FS,'RwhTsuF');gl.flush();
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 const fb=gl.createFramebuffer();let on=true,raf=0,at=0,W=0,V=0,c,m=[0,0],mt=[0,0];
 const paint=n=>{at=n;heat.v+=(heat.to-heat.v)*.045;m[0]+=(mt[0]-m[0])*.05;m[1]+=(mt[1]-m[1])*.05;const t=still?12:n/1000+12,h=c.heat?(still?heat.to:heat.v):0,w=W/V*c.P[3];
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,W,2);gl.useProgram(tab.p);let u=tab.u;gl.uniform2f(u.R,W,V);gl.uniform1f(u.w,w);gl.uniform1f(u.h,h);gl.uniform1f(u.t,t);gl.uniform2f(u.M,...m);gl.uniform4f(u.P,...c.P);gl.uniform3f(u.Q,...c.Q);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,V);gl.useProgram(scr.p);u=scr.u;gl.uniform2f(u.R,W,V);gl.uniform1f(u.w,w);gl.uniform1f(u.h,h);gl.uniform1f(u.s,c.Q[0]);gl.uniform1f(u.u,t%1);gl.uniform2f(u.F,...c.F);gl.drawArrays(gl.TRIANGLES,0,3)};
 const size=()=>{const r=devicePixelRatio||1,d=innerWidth>1000?Math.min(r,1.25)*.8:Math.min(r,1.75),x=Math.max(2,cv.clientWidth*d|0),y=Math.max(2,cv.clientHeight*d|0);if(x===W&&y===V)return;cv.width=W=x;cv.height=V=y;c=cfg(x/y);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,W,2,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,gl.getParameter(gl.TEXTURE_BINDING_2D),0);paint(performance.now())};
 // 흐르기만 할 때는 33ms 사이에 밝기가 255단계 가운데 많아야 10단계 바뀌므로 1초에 30장만 그린다. 줄기가 꺾이거나 마우스를 따라갈 때는 화면이 바뀔 때마다 그린다
 const loop=n=>{raf=0;if(!on||document.hidden)return;raf=requestAnimationFrame(loop);if(n-at>30||c.heat&&(heat.to||heat.v>.002)||Math.abs(mt[0]-m[0])+Math.abs(mt[1]-m[1])>.02)paint(n)},go=()=>{if(!still&&!raf&&W)raf=requestAnimationFrame(loop)};
 // 셰이더 준비를 그래픽 쪽에 맡겨 두고 다른 일을 먼저 한다. 첫 띠는 이 파일을 다 읽은 뒤, 첫 화면이 뜨기 전에 그린다
 gl.clearColor(.0275,.0627,.051,1);gl.clear(gl.COLOR_BUFFER_BIT);later(()=>{size();new ResizeObserver(size).observe(cv);go()});seen(cv,v=>{on=v;if(v)go()});document.addEventListener('visibilitychange',go);
 cv.parentElement.addEventListener('pointermove',e=>{if(!W)return;const r=cv.getBoundingClientRect();mt=[((e.clientX-r.left)/r.width-.5)*r.width/r.height*c.P[3],clamp(1-(e.clientY-r.top)/r.height*2,-1,1)]});
 return()=>{if(still&&W)paint(0)}}
const redraw=ribbon($('#ribbon'),a=>({...a>1?{P:[-.06,.13,.055,1],Q:[.42,.9,.36]}:{P:[-.02,.3,.05,1.5],Q:[.3,1.6,.1]},F:[.78,1/.22],heat:1}));
ribbon($('#ribbon2'),a=>({...a>1?{P:[-.27,-.1,.07,1],Q:[.6,-.8,0]}:{P:[-.34,-.16,.05,1.5],Q:[.42,-1.4,0]},F:[.32,-1/.32]}),f=>setTimeout(f,900));

/* ---------- 시연: 서비스, 시나리오, 상태 ---------- */
const S=[['pay','결제',182,.2],['order','주문',96,.1],['search','검색',138,.2],['login','로그인',74,.1],['stock','재고',210,.3],['push','알림 발송',58,.2]].map(([id,name,ms,er],i)=>({id,name,ms,er,i,lv:0,to:0,h:[]}));
const SC=[
 {id:'pay',name:'결제가 느려짐',hit:{pay:1,order:.55,stock:.12},text:'결제 응답이 평소보다 12배 느립니다',peak:2140,fail:18,right:0,c:[
  {t:'02:58',at:-120,k:'배포',n:'결제 서버 2.41.0',s:91,d:['pool.max: 50','pool.max: 5'],e:'배포 2분 뒤부터 연결을 기다리는 요청이 쌓였습니다.'},
  {t:'02:40',at:-1200,k:'일정',n:'재고 집계 시간 변경',s:34,d:['cron: 0 4 * * *','cron: 40 2 * * *'],e:'집계는 장애 발생 전인 02:52에 이미 끝났습니다.'},
  {t:'02:31',at:-1740,k:'설정',n:'주문 캐시 시간',s:22,d:['ttl: 60','ttl: 300'],e:'변경 후 29분 동안 주문 응답은 정상이었습니다.'}],
  todo:['최대 연결 수를 10 미만으로 낮추는 배포에 사전 승인 추가하기','결제 연결 대기열 길이도 알림 기준에 추가하기']},
 {id:'search',name:'검색이 멈춤',hit:{search:1,order:.2},text:'검색 요청 4건 가운데 1건이 실패합니다',peak:1680,fail:26,right:1,c:[
  {t:'02:55',at:-300,k:'색인',n:'상품 색인 v119',s:78,d:['index: v118','index: v119'],e:'교체 뒤 4분 40초 동안은 정상이었습니다.'},
  {t:'02:59',at:-40,k:'기능 설정',n:'맞춤 추천 켜기',s:74,d:['personalize: false','personalize: true'],e:'기능을 켠 지 20초 뒤부터 지연이 시작됐습니다. 요청마다 추천 결과를 새로 계산합니다.'},
  {t:'02:12',at:-2880,k:'배포',n:'알림 서버 1.9.3',s:9,d:['retry: 2','retry: 3'],e:'검색에서 호출하지 않는 서비스입니다.'}],
  todo:['맞춤 추천은 전체 사용자의 1%부터 단계적으로 적용하기','추천 결과는 10분 동안 캐시에 저장해 재사용하기']},
 {id:'login',name:'로그인이 막힘',hit:{login:1,pay:.18,order:.3},text:'신규 로그인 요청의 절반이 실패합니다',peak:940,fail:48,right:0,c:[
  {t:'02:57',at:-180,k:'인증 키',n:'서명 키 교체',s:88,d:['kid: k-07','kid: k-08'],e:'서버 4대 중 2대가 아직 이전 키로 서명을 검증하고 있습니다.'},
  {t:'02:49',at:-660,k:'설정',n:'로그인 시도 제한',s:51,d:['limit: 10/min','limit: 8/min'],e:'요청 제한에 걸린 건수는 늘지 않았습니다.'},
  {t:'02:20',at:-2400,k:'배포',n:'주문 서버 5.12.1',s:12,d:['node: 20','node: 22'],e:'로그인 흐름과 겹치는 코드가 없습니다.'}],
  todo:['모든 서버에 새 키를 배포한 뒤 서명 키 전환하기','서버별 로그인 실패율을 분리해 감시하기']}];
const CREW=['서지안','한도윤','문하린','오태경'],ZERO=3*3600,N=150,STEP=1.6,RING=80;
const D={st:'idle',sc:0,sim:ZERO-600,view:'pay',sel:null,out:[],log:[],who:0,ring:0,t0:0,rec:[],wait:0,marks:[]};
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const by=id=>S.find(s=>s.id===id);
function sample(s){const sc=SC[D.sc],w=.5+.5*Math.sin(D.sim/70+s.i*2),n=(rnd()-.5)*.13;s.lv+=(s.to-s.lv)*(s.to>s.lv?.085:.075);if(s.to===0&&s.lv<.004)s.lv=0;
 const pk=Math.max(sc.peak,s.ms*4);s.h.push([s.ms*(1+n+w*.08)+(pk-s.ms)*s.lv*(1+n*1.2),s.er*(.6+rnd()*.8)+sc.fail*s.lv*(1+n)]);if(s.h.length>N)s.h.shift()}
for(let i=0;i<N;i++){D.sim+=STEP;S.forEach(sample)}D.sim=ZERO-600;
$('#svcs').innerHTML=S.map(s=>`<button type="button" data-s="${s.id}" aria-pressed="${s.id===D.view}"><span>${s.name}</span><svg viewBox="0 0 60 20" preserveAspectRatio="none" aria-hidden="true"><path/></svg><em>정상</em></button>`).join('');
const sb=$$('#svcs button');sb.forEach(b=>b.onclick=()=>view(b.dataset.s));
function view(id){D.view=id;sb.forEach(b=>b.setAttribute('aria-pressed',b.dataset.s===id));$('#svcName').textContent=by(id).name;const b=sb.find(b=>b.dataset.s===id);$('#svcs').scrollLeft=b.offsetLeft-60;probe=-1;paintDemo()}

const cv=$('#chart'),cx=cv.getContext('2d');let probe=-1,cvW=0,cvH=0;
function chart(){const W=cvW,H=cvH,d=Math.min(devicePixelRatio||1,2);if(!W)return;if(cv.width!==(W*d|0)||cv.height!==(H*d|0)){cv.width=W*d|0;cv.height=H*d|0}cx.setTransform(d,0,0,d,0,0);cx.clearRect(0,0,W,H);
 const s=by(D.view),L=52,B=H-30,T=26,X=i=>L+(W-L-14)*i/(N-1),top=Math.max(s.ms*2.6,...s.h.map(v=>v[0]))*1.12,Y=v=>B-(B-T)*v/top,lim=s.ms*2;
 cx.font='14px "Asta Sans",sans-serif';cx.textBaseline='middle';cx.lineWidth=1;
 const st=[50,100,200,500,1000].find(v=>top/v<=4.5)||1000;for(let v=0;v<top;v+=st){cx.strokeStyle='rgba(190,230,214,.09)';cx.beginPath();cx.moveTo(L,Y(v)+.5);cx.lineTo(W-14,Y(v)+.5);cx.stroke();cx.fillStyle='#8fa59a';cx.textAlign='right';cx.fillText(v,L-10,Y(v))}
 cx.textAlign='center';[['3분 전',37],['2분 전',75],['1분 전',112]].forEach(([t,i])=>cx.fillText(t,X(i),H-11));cx.textAlign='right';cx.fillText('지금',W-14,H-11);
 s.h.forEach((v,i)=>{const h=Math.min(54,v[1]*1.05);if(h>1){cx.fillStyle=rgb(PINK,.42);cx.fillRect(X(i)-1.5,B-h,3,h)}});
 cx.setLineDash([3,5]);cx.strokeStyle='rgba(255,170,120,.55)';cx.beginPath();cx.moveTo(L,Y(lim));cx.lineTo(W-14,Y(lim));cx.stroke();cx.setLineDash([]);cx.fillStyle='#ffb48a';cx.textAlign='left';cx.fillText('알림 기준 '+lim,L+4,Y(lim)-11);
 const g=cx.createLinearGradient(0,B,0,T),hot=clamp(lim/top,.05,.95);g.addColorStop(0,rgb(TEAL));g.addColorStop(hot*.8,rgb(TEAL));g.addColorStop(Math.min(1,hot*.8+.22),rgb(PINK));g.addColorStop(1,rgb(ORNG));
 const line=()=>{cx.beginPath();s.h.forEach((v,i)=>i?cx.lineTo(X(i),Y(v[0])):cx.moveTo(X(i),Y(v[0])))};line();cx.lineTo(X(s.h.length-1),B);cx.lineTo(L,B);cx.globalAlpha=.16;cx.fillStyle=g;cx.fill();cx.globalAlpha=1;line();cx.strokeStyle=g;cx.lineWidth=2.25;cx.lineJoin='round';cx.stroke();
 const last=s.h.at(-1),lx=X(s.h.length-1),ly=Y(last[0]),c=last[0]>lim?ORNG:TEAL;cx.fillStyle=rgb(c,.25);cx.beginPath();cx.arc(lx,ly,9,0,7);cx.fill();cx.fillStyle=rgb(c);cx.beginPath();cx.arc(lx,ly,4,0,7);cx.fill();
 const marks=[...D.marks];if(D.sel!=null){const q=SC[D.sc].c[D.sel];marks.push({sim:D.t0+q.at,n:q.t+' '+q.k,c:'#fff'})}
 marks.forEach((m,j)=>{const i=N-1-(D.sim-m.sim)/STEP,off=i<0,x=off?L:X(i);if(off&&m.c!=='#fff')return;cx.strokeStyle=m.c;cx.globalAlpha=.75;cx.lineWidth=1.25;cx.beginPath();cx.moveTo(x,T-6);cx.lineTo(x,B);cx.stroke();cx.globalAlpha=1;cx.fillStyle=m.c;const t=off?'← '+m.n:m.n,w=cx.measureText(t).width;cx.textAlign=x+w+26>W-10?'right':'left';cx.fillText(t,x+(cx.textAlign==='right'?-6:6),T-2+(m.row||0)*17)});
 if(probe>=0&&s.h[probe]){const x=X(probe),v=s.h[probe];cx.strokeStyle='rgba(234,242,236,.5)';cx.lineWidth=1;cx.beginPath();cx.moveTo(x,T);cx.lineTo(x,B);cx.stroke();const t=`${v[0]|0}ms  ${v[1].toFixed(1)}%`,w=cx.measureText(t).width+20,bx=clamp(x-w/2,L,W-14-w),y0=clamp(Y(v[0])-40,T+4,B-34);cx.fillStyle='#eaf2ec';cx.beginPath();cx.roundRect(bx,y0,w,26,6);cx.fill();cx.fillStyle='#07100d';cx.textAlign='left';cx.fillText(t,bx+10,y0+14);cx.fillStyle='#fff';cx.beginPath();cx.arc(x,Y(v[0]),4,0,7);cx.fill()}}
cv.onpointermove=e=>{const r=cv.getBoundingClientRect();probe=clamp(Math.round((e.clientX-r.left-52)/(r.width-66)*(N-1)),0,N-1);chart()};cv.onpointerleave=()=>{probe=-1;chart()};cv.onblur=()=>{probe=-1;chart()};
cv.onkeydown=e=>{const k={ArrowLeft:-5,ArrowRight:5}[e.key];if(!k)return;e.preventDefault();probe=clamp((probe<0?N-1:probe)+k,0,N-1);const v=by(D.view).h[probe];$('#probe').textContent=`${span((N-1-probe)*STEP)} 전, ${v[0]|0}밀리초, 실패 ${v[1].toFixed(1)}퍼센트`;chart()};

function paintDemo(){const s=by(D.view),v=s.h.at(-1);$('#vMs').textContent=won(v[0]);$('#vEr').textContent=v[1].toFixed(1);$('.read').classList.toggle('bad',v[0]>s.ms*2);$('#clock').textContent=hms(D.sim);chart();
 S.forEach((s,i)=>{const h=s.h.filter((_,j)=>j%5===0),top=Math.max(s.ms*3,...h.map(v=>v[0]));sb[i].querySelector('path').setAttribute('d',h.map((v,j)=>`${j?'L':'M'}${(j/(h.length-1)*60).toFixed(1)} ${(19-v[0]/top*17).toFixed(1)}`).join(''));const x=s.h.at(-1)[0]/s.ms,k=x>4?'bad':x>1.7?'warn':'';if(sb[i].className!==k){sb[i].className=k;sb[i].querySelector('em').textContent=k==='bad'?'장애':k?'느림':'정상'}});
 if(D.st==='ring'){const l=Math.max(0,RING-D.ring);$$('.cd').forEach(e=>e.textContent=span(l));$('#push').style.setProperty('--p',l/RING)}}
const say=(t,k='')=>{const o={sim:D.sim,t,k};D.log.push(o);const li=document.createElement('li');if(k)li.className=k;li.innerHTML=`<time class="num">${hms(o.sim)}</time><span>${esc(t)}</span>`;$('#log').append(li);$('#logbox').scrollTop=1e6};
const mark=(n,c)=>D.marks.push({sim:D.sim,n,c,row:D.marks.length%3+1});

function side(focus){const sc=SC[D.sc],el=$('#side'),had=el.contains(document.activeElement);let h='';
 if(D.st==='idle')h=`<h3>조용한 밤입니다</h3><p>시연할 장애를 골라 대응 흐름을 직접 확인해 보세요.</p><fieldset class="pick"><legend class="vh">장애 종류</legend>${SC.map((s,i)=>`<label><input type="radio" name="sc" value="${i}" ${i===D.sc?'checked':''}><span>${s.name}</span></label>`).join('')}</fieldset><button type="button" class="btn hot" data-a="go">장애 일으키기</button>`;
 else if(D.st==='rise')h=`<h3>${sc.name}</h3><p>응답 지표가 알림 기준을 넘는지 확인하고 있습니다.</p><div class="scan"><i></i></div>`;
 else if(D.st==='ring')h=`<h3>${CREW[D.who]}님을 깨우는 중</h3><p>${sc.text}.</p><p class="esc">받지 않으면 <b class="cd num">${span(RING)}</b> 뒤 ${CREW[(D.who+1)%CREW.length]}님에게 넘어갑니다.</p><button type="button" class="btn hot" data-a="ack">알림 받기</button>`;
 else if(D.st==='look')h=`<h3 tabindex="-1">의심되는 변경 내역</h3><p>장애 직전에 바뀐 배포와 설정입니다. 막대가 길수록 발생 시각과 가깝습니다.</p><div class="cands">${sc.c.map((c,i)=>`<button type="button" data-c="${i}" aria-pressed="${D.sel===i}" ${D.out.includes(i)?'disabled':''}><span class="ct num">${c.t}</span><span class="cn">${c.n}</span><span class="cs"><i style="--w:${c.s}%"></i></span>${D.out.includes(i)?'<small>되돌려도 변화 없음</small>':''}</button>${D.sel===i?`<div class="ev"><p>${c.e}</p><pre class="num"><del>- ${c.d[0]}</del>\n<ins>+ ${c.d[1]}</ins></pre></div>`:''}`).join('')}</div><button type="button" class="btn hot" data-a="undo" ${D.sel==null?'disabled':''}>${D.sel==null?'되돌릴 항목을 골라 주세요':'이 변경 되돌리기'}</button>`;
 else if(D.st==='try'||D.st==='heal')h=`<h3 tabindex="-1">변경을 되돌리는 중</h3><p>${josa(sc.c[D.sel].n,'을','를')} 이전 상태로 되돌리고 지표가 회복되는지 확인합니다.</p><div class="scan"><i></i></div>`;
 else h=`<h3 tabindex="-1">${span(D.sim-D.t0)} 만에 복구 완료</h3><p>${josa(sc.c[sc.right].n,'이','가')} 원인이었습니다. 대응 기록은 회고 문서로 정리했습니다.</p><a class="btn hot" href="#report">작성된 회고 보기</a><button type="button" class="btn ghost" data-a="reset">다른 장애 고르기</button>`;
 el.innerHTML=h;el.dataset.st=D.st;if(had||focus){const f=el.querySelector('h3[tabindex]')||el.querySelector('button:not(:disabled)');f?.focus({preventScroll:true})}}
$('#side').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.c){D.sel=+b.dataset.c;side();$(`#side [data-c="${D.sel}"]`)?.focus({preventScroll:true});chart()}else act(b.dataset.a)};
$('#side').onchange=e=>{if(e.target.name==='sc'){D.sc=+e.target.value;view(SC[D.sc].id)}};
const push=()=>{const el=$('#push');if(D.st!=='ring'){el.hidden=true;return}el.innerHTML=`<strong>${SC[D.sc].name}</strong><p>${SC[D.sc].text}</p><button type="button" class="btn">받기</button><i class="fuse"></i>`;el.hidden=false;el.querySelector('button').onclick=()=>act('ack',true)};
function set(st){D.st=st;side();push();const hot=['rise','ring','look','try'].includes(st);heat.to=hot?1:0;redraw?.();$('#heroGo').textContent=st==='idle'?'장애 일으키기':st==='done'?'다음 장애 일으키기':'진행 중인 시연 보기';document.body.dataset.demo=st}
function act(a,focus){
 if(a==='go'){if(!['idle','done'].includes(D.st))return;if(D.st==='done')D.sc=(D.sc+1)%3;Object.assign(D,{sim:ZERO,t0:ZERO,log:[],out:[],sel:null,who:0,ring:0,marks:[],rec:[]});$('#log').innerHTML='';$('#who').textContent=CREW[0];S.forEach(s=>{s.lv=0;s.to=SC[D.sc].hit[s.id]||0});view(SC[D.sc].id);say(SC[D.sc].name,'bad');set('rise')}
 else if(a==='ack'&&D.st==='ring'){mark('받음','#eaf2ec');say(`${CREW[D.who]}님이 알림을 받음`);set('look');if(focus)$('#side h3').focus({preventScroll:true})}
 else if(a==='undo'&&D.st==='look'&&D.sel!=null){const c=SC[D.sc].c[D.sel];mark('되돌림','#4fd6be');say(`${c.n} 되돌림`);D.wait=0;if(D.sel===SC[D.sc].right){S.forEach(s=>s.to=0);set('heal')}else set('try')}
 else if(a==='reset'){D.sc=(D.sc+1)%3;D.marks=[];D.sel=null;D.log=[];$('#log').innerHTML='';view(SC[D.sc].id);set('idle');say('모든 서비스 정상')}
 paintDemo()}
function step(){D.sim=Math.round((D.sim+STEP)*10)/10;if(D.st==='idle'&&D.sim>ZERO-60)D.sim=ZERO-600;S.forEach(sample);const m=by(SC[D.sc].id),v=m.h.at(-1);
 if(!['idle','done'].includes(D.st))D.rec.push(v[0]|0);
 if(D.st==='rise'&&v[0]>m.ms*3.4){mark('알림','#ff9452');say(`알림 ${96+D.sc*23}개를 하나로 묶어 ${CREW[0]}님에게 보냄`);D.ring=0;set('ring')}
 else if(D.st==='ring'&&(D.ring+=STEP)>=RING){D.who=(D.who+1)%CREW.length;D.ring=0;$('#who').textContent=CREW[D.who];say(`응답 없음. ${CREW[D.who]}님을 깨움`,'bad');side();push()}
 else if(D.st==='try'&&++D.wait>22){D.out.push(D.sel);say(`수치가 그대로라 ${josa(SC[D.sc].c[D.sel].n,'을','를')} 원래대로 돌려놓음`);D.sel=null;set('look')}
 else if(D.st==='heal'&&v[0]<m.ms*1.35){mark('해결','#4fd6be');say(`해결. ${span(D.sim-D.t0)} 걸림`,'good');D.sel=null;set('done');keep()}}
let demoOn=true,acc=0,lt=0;seen($('#demo'),v=>demoOn=v);
setInterval(()=>{const busy=!['idle','done'].includes(D.st);if(document.hidden||(!demoOn&&!busy)||(still&&!busy))return;const k=still?4:1;if(still&&++acc%4)return;for(let i=0;i<k;i++)step();paintDemo()},100);
$('#heroGo').onclick=()=>{if(['idle','done'].includes(D.st))act('go');jump($('#demo'),innerHeight>760&&innerWidth>900?'center':'start')};
{const fit=()=>{cvW=cv.clientWidth;cvH=cv.clientHeight;chart()};new ResizeObserver(fit).observe(cv);fit()}document.fonts?.ready.then(chart);
view('pay');side();say('모든 서비스 정상');

/* ---------- 회고: 방금 돌린 시연이 그대로 문서가 된다 ---------- */
const sampleRep=(()=>{const r=[];for(let i=0;i<165;i++){const l=i<14?i/14:i<112?1:Math.exp(-(i-112)/13);r.push(182+1950*l*(1+.09*Math.sin(i*2.3)+.05*Math.sin(i*.7)))}return{sample:1,sc:0,dur:262,rec:r,log:[[0,'결제가 느려짐'],[14,'알림 96개를 하나로 묶어 서지안님에게 보냄'],[41,'서지안님이 알림을 받음'],[126,'재고 집계 시간 변경 되돌림'],[161,'수치가 그대로라 재고 집계 시간 변경을 원래대로 돌려놓음'],[180,'결제 서버 2.41.0 되돌림'],[262,'해결. 4분 22초 걸림']],todo:SC[0].todo.map(t=>({t,d:0}))}})();
const num=Number.isFinite,goodRep=o=>o&&SC[o.sc]&&num(o.dur)&&o.dur>0&&Array.isArray(o.rec)&&o.rec.length>1&&o.rec.every(v=>num(v)&&v>=0)&&o.rec.some(v=>v>0)&&Array.isArray(o.log)&&o.log.length&&o.log.every(l=>Array.isArray(l)&&num(l[0])&&typeof l[1]==='string')&&Array.isArray(o.todo);
let rep=store.get('report');if(goodRep(rep))rep.todo=rep.todo.filter(t=>typeof t?.t==='string');else rep=sampleRep;
// 오래 끈 장애는 앞을 자르지 않고 처음부터 끝까지 고르게 솎아 900점으로 줄인다
const thin=a=>a.length<=900?a:Array.from({length:900},(_,i)=>a[Math.round(i*(a.length-1)/899)]);
function keep(){rep={sc:D.sc,dur:D.sim-D.t0,rec:thin(D.rec),log:D.log.map(l=>[l.sim-D.t0,l.t]),todo:SC[D.sc].todo.map(t=>({t,d:0}))};store.set('report',rep);report()}
function report(){const sc=SC[rep.sc];$('#rsrc').textContent=rep.sample?'아래는 예시 회고입니다. 위 시연에서 장애를 복구하면 방금 대응한 기록으로 바로 바뀝니다.':'방금 복구한 장애의 대응 기록입니다. 재발 방지 과제를 아래에 추가해 보세요.';
 $('#rTitle').textContent=sc.name;$('#rMeta').textContent=`${rep.dur<60?`03:00:00부터 ${hms(ZERO+rep.dur)}`:`03:00부터 ${hm(180+Math.floor(rep.dur/60))}`}까지 ${span(rep.dur)}. 원인은 ${sc.c[sc.right].n}.`;
 const r=rep.rec,m=Math.max(...r)*1.08,X=i=>i/(r.length-1)*1000,Y=v=>214-v/m*200,d=r.map((v,i)=>`${i?'L':'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join('');
 $('#rChart').innerHTML=`<defs><linearGradient id="rg" x1="0" y1="1" x2="0" y2="0" ><stop stop-color="#0c8f7c" offset="0"/><stop stop-color="#e2456f" offset=".5"/><stop stop-color="#ff7a30" offset="1"/></linearGradient></defs><path d="${d}L1000 220L0 220Z" fill="url(#rg)" opacity=".92"/>`;
 $('#rLines').innerHTML=rep.log.map(([s,t])=>`<li style="--x:${clamp(s/rep.dur*100,0,100)}%"><time class="num">${hms(ZERO+s)}</time><span>${esc(t)}</span></li>`).join('');todos()}
function todos(){$('#todos').innerHTML=rep.todo.map((o,i)=>`<li><label><input type="checkbox" data-i="${i}" ${o.d?'checked':''}><span>${esc(o.t)}</span></label></li>`).join('')}
$('#todos').onchange=e=>{rep.todo[e.target.dataset.i].d=+e.target.checked;store.set('report',rep)};
$('#todoForm').onsubmit=e=>{e.preventDefault();const v=$('#todoIn').value.trim();if(!v){$('#rMsg').textContent='할 일을 먼저 적어 주세요.';return $('#todoIn').focus()}rep.todo.push({t:v,d:0});store.set('report',rep);$('#todoIn').value='';$('#rMsg').textContent='';todos()};
const md=()=>`# ${$('#rTitle').textContent}\n\n${$('#rMeta').textContent}\n\n## 기록\n\n${rep.log.map(([s,t])=>`- ${hms(ZERO+s)} ${t}`).join('\n')}\n\n## 다시 겪지 않으려면\n\n${rep.todo.map(o=>`- [${o.d?'x':' '}] ${o.t}`).join('\n')}\n`;
$('#rSave').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([md()],{type:'text/markdown'}));a.download='relay-review.md';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2e3);$('#rMsg').textContent='마크다운 파일로 저장했습니다.'};
async function copy(){let ok=true;try{await navigator.clipboard.writeText(md())}catch{ok=false}$('#rMsg').textContent=ok?'클립보드에 복사했습니다.':'클립보드 복사가 막혀 있습니다. 파일로 받아 주세요.'}$('#rCopy').onclick=copy;report();

/* ---------- 알림 묶기: 빗줄기가 빛기둥으로 모인다 ---------- */
const LONE='단발성 알림',A=[],BU=[[42,'검색 느려짐',34,2],[137,'알림 발송 밀림',22,5],[240,'결제 느려짐',118,0],[279,'로그인 실패',41,3],[383,'재고 집계 실패',29,4]];seed=41;
BU.forEach(([t,n,c,s])=>{for(let i=0;i<c;i++)A.push({t:t+Math.pow(rnd(),1.7)*15,n,s})});for(let i=0;i<43;i++)A.push({t:8+(i+rnd()*.8)*10.8,n:LONE,s:rnd()*6|0});
A.sort((a,b)=>a.t-b.t).forEach(a=>{a.r=rnd();a.q=rnd();a.y0=.06+rnd()*.86});
const rc=$('#rain'),rx=rc.getContext('2d');let gw=0,G=[],rOn=false,rRaf=0,pick=null;
function cluster(){G=[];for(const a of A){const g=G.at(-1);if(gw&&g&&a.t-g.e<=gw*.42)g.a.push(a),g.e=a.t;else G.push({a:[a],e:a.t})}
 G.forEach(g=>{g.big=gw>0&&g.a.some(a=>a.n!==LONE);g.t=g.a.reduce((s,a)=>s+a.t,0)/g.a.length;const c={};g.a.forEach(a=>c[a.n]=(c[a.n]||0)+1);g.c=Object.entries(c).sort((a,b)=>b[1]-a[1]);const o=g.c.filter(c=>c[0]!==LONE);g.mix=o.length>1;g.name=g.mix?'섞인 장애':o[0]?.[0];
  const H=(.17+g.a.length/118*.52);g.a.forEach((a,i)=>{a.g=g;if(!gw){a.tx=a.t;a.ty=a.y0;a.ta=.85;a.tl=1;a.j=0}else if(g.big){a.tx=g.t;a.ty=(i+.5)/g.a.length*H;a.ta=1;a.tl=2.1;a.j=(a.r-.5)*(16+g.a.length*.22)}else{a.tx=a.t;a.ty=.015;a.ta=.5;a.tl=.5;a.j=0}})});
 const big=G.filter(g=>g.big),calls=gw?big.length:A.length,mixd=big.some(g=>g.mix),frag=gw&&big.length>5;
 $('#winOut').textContent=gw+'분';$('#win').setAttribute('aria-valuetext',`${gw}분, 전화 ${calls}번`);$('#gcalls').textContent=calls+'번';$('#gnight').textContent=gw?'밤을':'밤에';$('#gonly').textContent=gw?'만':' 다';
 $('#gnote').textContent=!gw?'묶지 않으면 알림마다 전화가 울립니다. 간격을 넓혀 보세요.':mixd?'간격이 너무 넓습니다. 서로 다른 장애가 한 줄기에 섞였습니다.':frag?'간격이 좁아 같은 장애에도 전화가 여러 번 울립니다.':`장애 ${big.length}건, 아침에 볼 알림 ${A.length-big.reduce((s,g)=>s+g.a.length,0)}개.`;$('#gnote').className=mixd?'warn':'';
 rc.setAttribute('aria-label',`밤 11시부터 아침 7시까지 알림 ${A.length}개. 지금 간격이면 전화는 ${calls}번.`);
 pick=null;$('#beamInfo').textContent='';const L=[];big.forEach(g=>{const l=L.at(-1);if(l&&!g.mix&&l.name===g.name)l.g.push(g);else L.push({name:g.name,g:[g]})});
  $('#beams').innerHTML=L.map(l=>{const a=l.g.flatMap(g=>g.a);return`<button type="button" aria-pressed="false" style="--x:${a.reduce((s,a)=>s+a.t,0)/a.length/480*100}%"><b class="num">${hm(1380+Math.round(a[0].t))}${l.g.length>1?` ${l.g.length}번`:''}</b><span>${l.name}</span></button>`}).join('');lanes();
  $$('#beams button').forEach((b,i)=>b.onclick=()=>{const {g}=L[i],was=pick===g,c={};g.forEach(g=>g.c.forEach(([n,k])=>c[n]=(c[n]||0)+k));pick=was?null:g;$$('#beams button').forEach(x=>x.setAttribute('aria-pressed',!was&&x===b));$('#beamInfo').textContent=was?'':`${hm(1380+Math.round(g[0].a[0].t))}부터 ${hm(1380+Math.round(g.at(-1).e))}까지 ${Object.entries(c).sort((a,b)=>b[1]-a[1]).map(([n,c])=>`${n} ${c}개`).join(', ')}. 전화는 ${g.length>1?g.length+'번':'한 번'}.`;kick()});kick()}
// 이름표가 옆과 닿으면 한 줄 아래로 내린다
function lanes(){const end=[],bx=$('#beams');$$('#beams button').map(b=>[b,b.offsetLeft,b.offsetWidth/2]).forEach(([b,x,w])=>{let l=end.findIndex(e=>x-w>=e+4);if(l<0)l=end.length;end[l]=x+w;b.style.setProperty('--l',l)});bx.style.setProperty('--n',Math.max(1,end.length))}
// 한 줄기는 위로 갈수록 옅어지는 막대다. 높이가 1인 그라데이션을 색 128단계로 만들어 두고 줄기마다 늘려 쓴다
const DROP=Array.from({length:128},(_,i)=>{const g=rx.createLinearGradient(0,0,0,1),c=dawn(i/127);g.addColorStop(0,rgb(c,0));g.addColorStop(1,rgb(c));return g});let rW=0,rH=0;
function rainDraw(n){rRaf=0;const W=rW,H=rH,d=Math.min(devicePixelRatio||1,1.75);if(rc.width!==(W*d|0)||rc.height!==(H*d|0)){rc.width=W*d|0;rc.height=H*d|0}rx.setTransform(d,0,0,d,0,0);rx.clearRect(0,0,W,H);let mv=0;rx.globalCompositeOperation='lighter';
 G.forEach(g=>{if(!g.big)return;const x=g.t/480*W,h=(.17+g.a.length/118*.52)*H,k=clamp(1-Math.abs(g.a[0].y-g.a[0].ty)*3,0,1)*(pick&&!pick.includes(g)?.25:1)*Math.min(1,g.a.length/20),w=70+g.a.length*.9;const gr=rx.createRadialGradient(0,0,0,0,0,1);gr.addColorStop(0,`rgba(255,120,70,${.34*k})`);gr.addColorStop(.5,`rgba(240,70,110,${.1*k})`);gr.addColorStop(1,'rgba(0,0,0,0)');rx.save();rx.translate(x,H);rx.scale(w,h);rx.fillStyle=gr;rx.fillRect(-1,-1,2,1);rx.restore()});
 for(const a of A){if(a.x==null||still){a.x=a.tx;a.y=a.ty;a.o=a.ta;a.l=a.tl;a.jj=a.j}else{const e=.05+a.r*.07,x=a.tx-a.x,y=a.ty-a.y,o=a.ta-a.o,l=a.tl-a.l,j=a.j-a.jj;mv=Math.max(mv,Math.abs(x)*.01,Math.abs(y),Math.abs(o),Math.abs(l),Math.abs(j)*.01);a.x+=x*e;a.y+=y*e;a.o+=o*e;a.l+=l*e;a.jj+=j*e}
  const l=(20+a.q*38)*a.l*(H/520);rx.globalAlpha=a.o*(pick&&!pick.includes(a.g)?.2:1);rx.fillStyle=DROP[Math.round(clamp(a.y*1.05,0,1)*127)];rx.setTransform(2.4*d,0,0,l*d,(a.x/480*W+a.jj-1.2)*d,(H-a.y*H-l)*d);rx.fillRect(0,0,1,1)}
 rx.globalAlpha=1;rx.globalCompositeOperation='source-over';if(rOn&&mv>.002)rRaf=requestAnimationFrame(rainDraw)}
const kick=()=>{if(!rRaf)rRaf=requestAnimationFrame(rainDraw)};
$('#win').oninput=e=>{auto=false;gw=+e.target.value;cluster()};let auto=true;
seen(rc,v=>{rOn=v;if(v)kick()});new IntersectionObserver(([e],o)=>{if(e.isIntersecting){o.disconnect();setTimeout(()=>{if(auto){auto=false;gw=12;$('#win').value=12;cluster()}},still?0:600)}},{threshold:.5}).observe(rc);new ResizeObserver(()=>{rW=rc.clientWidth;rH=rc.clientHeight;kick();lanes()}).observe(rc);document.fonts?.ready.then(lanes);cluster();

/* ---------- 당번 시계 ---------- */
const CC=['#ff9452','#4fd6be','#ff7d9c','#d7ec8a'],WD='월화수목금토일';const du=(()=>{const o=store.get('duty')||{},int=(v,n,d)=>Number.isInteger(v)&&v>=0&&v<n?v:d,off=Array.isArray(o.off)?CREW.map((_,i)=>i).filter(i=>o.off.includes(i)):[];return{day:int(o.day,7,2),min:int(o.min,1440,200),off:off.length<CREW.length?off:[],wait:[3,5,10].includes(o.wait)?o.wait:5}})();
const avail=()=>CREW.map((_,i)=>i).filter(i=>!du.off.includes(i)),
 // 밤 22시부터는 다음 날 새벽 당번이 이어서 맡고, 낮과 저녁은 두 밤 당번이 아닌 사람부터 채운다
 slots=d=>{const v=avail(),n=v.length,a=v[d%n],b=v[(d+1)%7%n],[x=b,y=a===b?x:a]=v.map((_,k)=>v[(d+k)%n]).filter(p=>p!==a&&p!==b);return[[0,420,a],[420,900,x],[900,1320,y],[1320,1440,b]]};
const pol=(m,r)=>{const a=m/1440*2*Math.PI-Math.PI/2;return[320+r*Math.cos(a),320+r*Math.sin(a)].map(v=>v.toFixed(1))},arc=(a,b,r)=>`M${pol(a,r)}A${r} ${r} 0 ${b-a>720?1:0} 1 ${pol(b,r)}`;
let turnNow=[0,0]; // 지금 바늘이 있는 당번 구간
function duty(){const s=slots(du.day),now=s.find(x=>du.min>=x[0]&&du.min<x[1]),v=avail(),i=v.indexOf(now[2]);
 let h='';for(let m=0;m<1440;m+=15){const big=m%180===0,on=now[0]<=m&&m<now[1];h+=`<path d="M${pol(m,big?196:204)}L${pol(m,214)}" stroke="${on?CC[now[2]]:'#5f776b'}" stroke-width="${big?2.5:1.2}"/>`}
 s.forEach(x=>{const on=x===now;h+=`<path d="${arc(x[0]+5,x[1]-5,262)}" fill="none" stroke="${on?CC[x[2]]:'#14261f'}" stroke-width="${on?64:44}"/>${on?'':`<path d="${arc(x[0]+5,x[1]-5,287)}" fill="none" stroke="${CC[x[2]]}" stroke-width="5"/>`}`;const m=(x[0]+x[1])/2,q=pol(m,262),ro=m/4+(m>360&&m<1080?180:0);if(!on&&x[1]-x[0]>200)h+=`<text x="${q[0]}" y="${q[1]}" fill="#eaf2ec" font-size="${innerWidth<760?25:19}" font-weight="600" text-anchor="middle" dominant-baseline="central" transform="rotate(${ro} ${q[0]} ${q[1]})">${CREW[x[2]]}</text>`});
 [0,6,12,18].forEach(x=>{const q=pol(x*60,x%12?162:172);h+=`<text x="${q[0]}" y="${q[1]}" fill="#a3b8ad" font-size="${innerWidth<760?24:18}" text-anchor="middle" dominant-baseline="central">${x}시</text>`});
 turnNow=now;$('#dial svg').innerHTML=h+'<g id="hand"><path stroke="#07100d" stroke-width="9"/><path stroke="#fff" stroke-width="3"/><circle r="13" fill="#fff"/></g>';$('#dWho').textContent=CREW[now[2]]+'님';$('#dial').style.setProperty('--c',CC[now[2]]);
 const ch=[0,1,2].filter(j=>j<v.length).map(j=>v[(i+j)%v.length]);$('#chain').innerHTML=ch.map((p,j)=>`<li style="--c:${CC[p]}"><time class="num"></time><b>${CREW[p]}</b><span>${j===ch.length-1?'전화, 받을 때까지':'문자와 전화'}</span></li>`).join('');
 $('.wait').hidden=v.length<2;$$('#ddays button').forEach((b,j)=>b.setAttribute('aria-pressed',j===du.day));
 const nights=CREW.map(()=>0);for(let d=0;d<7;d++)nights[slots(d)[0][2]]++;$('#crew').innerHTML=CREW.map((n,p)=>`<button type="button" aria-pressed="${!du.off.includes(p)}" data-p="${p}" style="--c:${CC[p]}"><b>${n}</b><span>${du.off.includes(p)?'쉬는 중':`밤 ${nights[p]}번`}</span><i aria-hidden="true">${Array.from({length:7},(_,d)=>`<u class="${slots(d)[0][2]===p?'on':''}">${WD[d]}</u>`).join('')}</i><em>${du.off.includes(p)?'다시 넣기':'이번 주 빼기'}</em></button>`).join('');hand()}
function hand(){const b=pol(du.min,306),d=`M${pol(du.min,150)}L${b}`,[p,l,c]=$('#hand').children,k=$('#knob');p.setAttribute('d',d);l.setAttribute('d',d);c.setAttribute('cx',b[0]);c.setAttribute('cy',b[1]);$('#dTime').textContent=hm(du.min);
 k.setAttribute('aria-valuenow',du.min);k.setAttribute('aria-valuetext',`${WD[du.day]}요일 ${hm(du.min)}, ${CREW[turnNow[2]]}`);$$('#chain time').forEach((t,j)=>t.textContent=hm(du.min+du.wait*j));store.set('duty',du)}
// 같은 당번 안에서 돌리면 나머지 그림은 그대로다
const turn=m=>{if(m===du.min)return;du.min=m;m>=turnNow[0]&&m<turnNow[1]?hand():duty()};
$('#ddays').innerHTML=[...WD].map((w,i)=>`<button type="button" aria-label="${w}요일">${w}</button>`).join('');$$('#ddays button').forEach((b,i)=>b.onclick=()=>{du.day=i;duty()});
$('#crew').onclick=e=>{const b=e.target.closest('button');if(!b)return;const p=+b.dataset.p;let m='';if(du.off.includes(p)){du.off=du.off.filter(x=>x!==p);m=`${CREW[p]}님을 당번에 다시 넣었습니다.`}else if(avail().length===1)m='당번이 한 명은 남아 있어야 합니다. 다른 팀원을 먼저 넣어 주세요.';else{du.off.push(p);m=`${CREW[p]}님을 빼고 일정을 다시 나눴습니다.`}duty();$('#crewMsg').textContent=m;$(`#crew [data-p="${p}"]`).focus({preventScroll:true})};
$$('[name=wait]').forEach(r=>{r.checked=+r.value===du.wait;r.onchange=()=>{du.wait=+r.value;duty()}});
{const dl=$('#dial'),mv=e=>{const r=dl.getBoundingClientRect(),a=Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)+Math.PI/2;turn(Math.round(((a/(2*Math.PI)+1)%1)*288)%288*5)};let dr=false;
 dl.onpointerdown=e=>{const r=dl.getBoundingClientRect(),q=Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)/r.width;if(q<.26||q>.5)return;dr=true;dl.setPointerCapture(e.pointerId);mv(e);$('#knob').focus({preventScroll:true})};dl.onpointermove=e=>dr&&mv(e);dl.onpointerup=dl.onpointercancel=()=>dr=false;dl.addEventListener('touchmove',e=>dr&&e.preventDefault(),{passive:false});
 $('#knob').onkeydown=e=>{const k={ArrowRight:15,ArrowUp:15,ArrowLeft:-15,ArrowDown:-15,PageUp:120,PageDown:-120}[e.key];if(k==null)return;e.preventDefault();turn((du.min+k+1440)%1440)}}
duty();
const bar=()=>$('.top').classList.toggle('solid',scrollY>30);addEventListener('scroll',bar,{passive:true});bar();

/* ---------- 요금 ---------- */
$('#bars').innerHTML=Array.from({length:120},(_,i)=>`<i style="--h:${(52+22*Math.sin(i*.21)+14*Math.sin(i*.73+1)+9*Math.sin(i*1.9)).toFixed(0)}%;--c:${rgb(dawn(i/119))}"></i>`).join('');const bars=$$('#bars i');
let shown=0,pr=0;function price(){const n=+$('#ppl').value,y=$('[name=cy]:checked').value==='y',a=clamp(n-5,0,25),b=Math.max(0,n-30),f=y?10/12:1,L=[['처음 5명',`${Math.min(n,5)}명`,0]];if(a)L.push(['6명부터 30명',`${a}명 × 14,000원`,a*14000]);if(b)L.push(['31명부터',`${b}명 × 10,000원`,b*10000]);if($('#aCall').checked)L.push(['전화로 깨우기',`${a+b}명 × 3,000원`,(a+b)*3000]);if($('#aKeep').checked)L.push(['기록 2년 보관','작업 공간 1개',40000]);
 const m=L.reduce((s,l)=>s+l[2],0);if(y&&m)L.push(['연간 결제 할인','2개월분 감면 · 월 환산',-(m-m*f)]);const to=Math.round(m*f);$('#pn').textContent=n;$('#per').innerHTML=`<b>원</b><small>${to?y?`월 환산 · 연 ${won(m*10)}원 청구`:'월 기준':'5명까지 무료'}</small>`;$('#ppl').setAttribute('aria-valuetext',`${n}명, 한 달 ${won(to)}원`);
 $('#lines').innerHTML=L.map(l=>`<div><dt>${l[0]}</dt><dd>${l[1]}</dd><dd class="num">${l[2]<0?'−':''}${won(Math.abs(l[2]))}원</dd></div>`).join('');bars.forEach((x,i)=>x.classList.toggle('on',i<n));
 $('#won').dataset.v=to;cancelAnimationFrame(pr);if(still){$('#won').textContent=won(shown=to);return}const go=()=>{shown+=(to-shown)*.22;if(Math.abs(to-shown)<60)shown=to;$('#won').textContent=won(shown);if(shown!==to)pr=requestAnimationFrame(go)};go()}
$('#price').addEventListener('input',price);price();

/* ---------- 시작 ---------- */
const MAIL=/^[^\s@.]+(\.[^\s@.]+)*@([\p{L}\p{N}_]([\p{L}\p{N}_-]*[\p{L}\p{N}_])?\.)+(\p{L}{2,}|xn--[a-z0-9-]*[a-z0-9])$/iu;
function joined(o,f){$('#join').hidden=!!o;$('#joined').innerHTML=o?`<p><b>${esc(o.team)}</b> 작업 공간이 준비되었습니다.</p><p>첫 당번은 ${esc(o.mail)} 계정으로 등록했습니다.</p><button type="button" class="btn ghost">다시 만들기</button>`:'';if(o){$('#joined button').onclick=()=>{store.set('team',null);joined(null);$('#team').focus()};if(f)$('#joined').focus()}}
$('#join').onsubmit=e=>{e.preventDefault();const t=$('#team'),m=$('#mail'),tv=t.value.trim(),mv=m.value.trim(),bad=!tv?[t,'팀 이름을 적어 주세요.']:!MAIL.test(mv)?[m,'올바른 메일 주소를 적어 주세요. 예: ops@team.kr']:null;[t,m].forEach(x=>x.setAttribute('aria-invalid',!!bad&&bad[0]===x));$('#jerr').textContent=bad?bad[1]:'';if(bad)return bad[0].focus();const o={team:tv,mail:mv};store.set('team',o);joined(o,true)};{const o=store.get('team');joined(typeof o?.team==='string'&&typeof o.mail==='string'?o:null)}

/* ---------- 명령 창 ---------- */
const CHO='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ',cho=s=>[...s].map(c=>{const n=c.charCodeAt(0)-44032;return n>=0&&n<11172?CHO[n/588|0]:c}).join('');
const pal=$('#pal'),pq=$('#pq'),pl=$('#pl');let items=[],ix=0,back=null;
const go=id=>()=>{const e=$('#'+id);jump(e,id==='demo'&&innerWidth>900&&innerHeight>760?'center':'start')},demoDo=(a,f)=>()=>{f?.();act(a);go('demo')()};
const cmds=()=>[...(['idle','done'].includes(D.st)?SC.map((s,i)=>[`장애 일으키기: ${s.name}`,'시연',()=>{D.st='idle';D.sc=i;act('go');go('demo')()}]):[]),...(D.st==='ring'?[['알림 받기','시연',demoDo('ack')]]:[]),...(D.st==='look'?SC[D.sc].c.map((c,i)=>[`되돌리기: ${c.n}`,'시연',()=>{D.sel=i;act('undo');go('demo')()}]).filter((_,i)=>!D.out.includes(i)):[]),
 ...S.map(s=>[`그래프 보기: ${s.name}`,'서비스',()=>{view(s.id);go('demo')()}]),['알림 묶기로 가기','이동',go('group')],['당번 시계로 가기','이동',go('duty')],['회고로 가기','이동',go('report')],['회고 복사하기','회고',()=>{copy();go('report')()}],['요금으로 가기','이동',go('price')],['연간 결제로 계산하기','요금',()=>{$('[name=cy][value=y]').checked=true;price();go('price')()}],['무료로 시작하기','이동',()=>{go('start')();$('#team').focus({preventScroll:true})}],['14개 스타일 보기','나가기',()=>location.href='../../']];
const flat=s=>s.toLowerCase().replace(/[\s:]+/g,'');
function find(){const q=flat(pq.value),n=q.match(/^(\d+)명?$/),k=/^[ㄱ-ㅎ]+$/.test(q);items=cmds().filter(c=>{const s=flat(c[0]);return!q||s.includes(q)||(k&&cho(s).includes(q))});if(n){const v=clamp(+n[1],1,120);items.unshift([`${v}명 요금 계산하기`,'요금',()=>{$('#ppl').value=v;price();go('price')()}])}ix=0;list()}
function list(){pl.innerHTML=items.map((c,i)=>`<li role="option" id="po${i}" aria-selected="${i===ix}" data-i="${i}"><span>${esc(c[0])}</span><small>${c[1]}</small></li>`).join('')||'<li role="option" aria-selected="false" aria-disabled="true" class="none">맞는 명령이 없습니다. 인원은 40명처럼 적어 보세요.</li>';pq.setAttribute('aria-activedescendant',items.length?'po'+ix:'');$('#po'+ix)?.scrollIntoView({block:'nearest'})}
const openPal=()=>{if(pal.open)return pal.close();back=document.activeElement;pal.showModal();pq.value='';find();pq.focus()},run=i=>{const c=items[i];if(!c)return;pal.close();c[2]()};
addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openPal()}});$$('[data-palette]').forEach(b=>b.onclick=openPal);
if(!/Mac|iPhone|iPad/.test(navigator.platform))$('.kbtn kbd').textContent='Ctrl K';
pq.oninput=find;pq.onkeydown=e=>{const n=items.length;if(e.isComposing)return;if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(n){ix=(ix+(e.key==='ArrowDown'?1:n-1))%n;list()}}else if(e.key==='Enter'){e.preventDefault();run(ix)}};
pl.onclick=e=>{const l=e.target.closest('[data-i]');if(l)run(+l.dataset.i)};pal.onclick=e=>{if(e.target===pal)pal.close()};
