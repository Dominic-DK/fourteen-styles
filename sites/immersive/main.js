const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const root=document.documentElement,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
// 같은 값이라도 다시 쓰면 브라우저는 글자와 선을 다시 놓는다. 바뀐 것만 쓴다
const memo=new WeakMap,put=(e,k,v,f)=>{let c=memo.get(e);if(!c)memo.set(e,c={});if(c[k]!==v){c[k]=v;f(e,k,v)}};
const text=(e,v)=>put(e,'text',v,(e,k,v)=>e.textContent=v),attr=(e,k,v)=>put(e,k,v,(e,k,v)=>e.setAttribute(k,v)),css=(e,k,v)=>put(e,k,v,(e,k,v)=>e.style.setProperty(k,v));
// 준비를 한 덩어리로 하면 그동안 화면이 선다. 사이사이 브라우저에 차례를 넘긴다
const beat=()=>new Promise(r=>setTimeout(r));
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};

/* ── 자료 ─────────────────────────────────────────────
   km: 태양에서 잰 평균 거리(궤도 긴반지름, 백만 km). NASA 행성 자료표.
   R: 화면용 반지름, r/a: 압축 배치의 거리와 방향, ph: 태양-행성-카메라 각도, el: 카메라 높이
   s: 화면 높이(모바일은 너비) 대비 반지름, x/y: 화면 안에서 놓이는 자리, pole: 자전축[태양쪽, 옆, 위] */
const LIGHT=.299792458,AU=149.598;
const B=[
 {id:'sun',ko:'태양',km:0,R:10,r:0,a:0,ph:0,el:4,s:1.15,x:.3,y:-1.0,ms:1.2,mx:.3,my:-.5,pole:[0,.1,1],dia:'139만 2,700km',day:'약 25일',year:'없음'},
 {id:'mercury',ko:'수성',km:57.909,R:.8,r:34,a:.1,ph:66,el:6,s:.25,x:.1,y:.05,ms:.3,mx:.1,my:.02,pole:[0,.02,1],lon:20,dia:'4,879km',day:'176일',year:'88일'},
 {id:'venus',ko:'금성',km:108.21,R:1.3,r:62,a:.32,ph:-62,el:-8,s:.38,x:-.22,y:.06,ms:.38,mx:-.1,my:.0,pole:[.1,.12,1],lon:40,dia:'1만 2,104km',day:'117일',year:'225일'},
 {id:'earth',ko:'지구',km:149.598,R:1.35,r:92,a:.42,ph:74,el:4,s:.66,x:.1,y:-.52,ms:.6,mx:.16,my:-.07,pole:[.22,.08,1],lon:110,lat:24,dia:'1만 2,756km',day:'24시간',year:'365.2일'},
 {id:'mars',ko:'화성',km:227.956,R:1,r:120,a:.3,ph:-52,el:5,s:.37,x:.2,y:.03,ms:.36,mx:.14,my:.01,pole:[.2,-.38,1],lon:-88,dia:'6,792km',day:'24시간 40분',year:'687일'},
 {id:'jupiter',ko:'목성',km:778.479,R:4.4,r:168,a:.05,ph:58,el:4,s:.76,x:.4,y:.0,ms:.66,mx:.3,my:-.06,pole:[-.12,-.27,1],lon:31,dia:'14만 2,984km',day:'9시간 56분',year:'11.9년'},
 {id:'saturn',ko:'토성',km:1432.041,R:3.6,r:228,a:-.18,ph:-30,el:16,s:.19,x:-.01,y:.09,ms:.2,mx:0,my:.02,pole:[.24,-.16,1],lon:0,dia:'12만 536km',day:'10시간 39분',year:'29.4년'},
 {id:'uranus',ko:'천왕성',km:2867.043,R:2.3,r:282,a:-.3,ph:52,el:8,s:.29,x:-.29,y:.05,ms:.29,mx:-.14,my:.0,pole:[.35,.95,.32],lon:0,dia:'5만 1,118km',day:'17시간 14분',year:'84년'},
 {id:'neptune',ko:'해왕성',km:4514.953,R:2.2,r:334,a:-.16,ph:-68,el:-6,s:.5,x:.3,y:-.35,ms:.44,mx:.18,my:-.03,pole:[.2,-.45,1],lon:0,dia:'4만 9,528km',day:'16시간 6분',year:'164년'}];
const N=8;B.forEach(b=>{b.au=b.km/AU;b.sec=b.km/LIGHT});
const josa=(w,a,b)=>w+((w.charCodeAt(w.length-1)-44032)%28?a:b);
const dur=s=>{s=Math.round(s);const h=s/3600|0,m=s%3600/60|0,x=s%60;return h?`${h}시간 ${m}분 ${x}초`:m?`${m}분 ${x}초`:`${x}초`};
const dist=km=>{const man=Math.round(km*100);const e=man/1e4|0,r=man%1e4;return man?`${e?e+'억 ':''}${r?r.toLocaleString('ko-KR')+'만 ':''}km`:'0km'};

/* ── 이 페이지를 연 순간 떠난 빛 ───────────────────── */
const KEY='helio-depart';let t0=0;try{t0=+localStorage.getItem(KEY)}catch{}
const depart=t=>{t0=t;try{localStorage.setItem(KEY,t)}catch{}};if(!(t0>0)||t0>Date.now())depart(Date.now());
const hm=d=>{const n=new Date(),day=Math.round((new Date(d).setHours(0,0,0,0)-new Date(n).setHours(0,0,0,0))/864e5);return(day===1?'내일 ':day===-1?'어제 ':day?`${d.getMonth()+1}월 ${d.getDate()}일 `:'')+d.toLocaleTimeString('ko-KR',{hour:'numeric',minute:'2-digit'})};
$('#arrive').innerHTML=B.slice(1).map(b=>`<tr><th scope="row">${b.ko}</th><td></td><td></td></tr>`).join('');
const rows=$$('#arrive tr'),far=$('#far');let eta='';
function track(){const el=(Date.now()-t0)/1000,day=t0+new Date().toDateString();
 text(far,el>=B[N].sec?'해왕성 너머':dist(el*LIGHT));
 rows.forEach((tr,i)=>{const b=B[i+1],left=b.sec-el;attr(tr,'class',left<=0?'done':B[i].sec<=el?'next':'');css(tr,'--p',clamp((el-B[i].sec)/(b.sec-B[i].sec)));text(tr.cells[2],left<=0?'도착했습니다':dur(Math.ceil(left))+' 뒤')});
 // 닿는 시각은 떠난 때나 날짜가 바뀔 때만 달라진다
 if(eta!==day){eta=day;rows.forEach((tr,i)=>text(tr.cells[1],hm(new Date(t0+B[i+1].sec*1000))));text($('#since'),`${hm(new Date(t0))}에 출발했습니다. 이 기기에만 저장되어 창을 닫았다 다시 열어도 이어서 셉니다.`)}}
$('#resend').onclick=()=>{depart(Date.now());track();$('#sent').textContent='방금 새 빛을 보냈습니다.'};track();setInterval(track,still?1000:200);

/* ── WebGL 없이 보는 화면 ──────────────────────────── */
let dead=false;
if(!root.classList.contains('still'))boot().catch(e=>{if(!dead)console.warn('3D 화면을 열지 못해 그림으로 보여 줍니다.',e);fall()});
// 도중에 3D가 끊겨도 보던 자리에서 그림으로 이어진다. 3D가 남긴 높이와 자리 값은 지운다
function fall(){if(dead)return;dead=true;const l=$('#light'),n=$$('#stops button').findIndex(b=>b.hasAttribute('aria-current')),y=l.getBoundingClientRect().top;
 root.classList.remove('exam','end','over','real','grab','lit');root.classList.add('still');$('#track').style.height='';$('#panel').hidden=true;l.inert=false;$$('.stop>*').forEach(e=>e.style.transform=e.style.opacity='');
 scrollTo({top:scrollY+(n<0?scrollY&&l.getBoundingClientRect().top-y:$$('.stop')[n].getBoundingClientRect().top),behavior:'instant'})}

async function boot(){
const lib=import('three');lib.catch(()=>{});await beat();
// 5K에서는 4배 안티앨리어싱과 깊이 버퍼를 채우고 비우는 일이 그림보다 비싸다. 가장자리는 셰이더가 픽셀 하나 폭으로 다듬고, 가리는 차례는 먼 것부터 그려서 정한다
const cv=$('#space'),context=cv.getContext('webgl2',{alpha:true,antialias:false,depth:false,stencil:false,powerPreference:'high-performance'});if(!context)throw new Error('WebGL2가 꺼져 있습니다');await beat();
const T=await lib,V3=T.Vector3,Q=T.Quaternion,Y=new V3(0,1,0);await beat();
const gl=new T.WebGLRenderer({canvas:cv,context,antialias:false,depth:false});gl.setClearColor(0,0);
gl.debug.checkShaderErrors=false; // 켜 두면 셰이더마다 메인 스레드가 GPU를 기다린다
cv.addEventListener('webglcontextlost',fall);
// 태양 지도와 조회표는 실수 그림판에 그린다. 그릴 수 없는 기기에서는 그림 화면으로 간다
if(!gl.extensions.has('EXT_color_buffer_float')&&!gl.extensions.has('EXT_color_buffer_half_float'))throw new Error('실수 그림판에 그릴 수 없습니다');
const scene=new T.Scene(),cam=new T.PerspectiveCamera(34,1,.05,7000);

/* ── 셰이더 ────────────────────────────────────────── */
// gn: 꼭짓점 여덟 개의 난수를 넷씩 묶어 곱셈을 나눠 쓴다. 값은 h3 로 하나씩 구한 것과 같다
// z0: 늘 0인 유니폼. 되풀이 수에 더하면 컴파일러가 되풀이를 펼치지 못해 셰이더가 짧아진다. 그리는 속도는 같고, 처음 그릴 때 그래픽 프로세스가 멈추는 시간이 3분의 1쯤 준다
const NOISE=`uniform int z0;vec3 h3(vec3 p){uvec3 v=uvec3(ivec3(p)+32768);v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return vec3(v)/2147483648.-1.;}
vec4 g4(uvec4 X,uvec4 Y,uint c,vec4 x,vec4 y,float z){uvec4 Z=uvec4(c);X+=Y*c;Y+=c*X;Z+=X*Y;X^=X>>16u;Y^=Y>>16u;Z^=Z>>16u;X+=Y*Z;Y+=Z*X;Z+=X*Y;return(vec4(X)*x+vec4(Y)*y+vec4(Z)*z)*4.656612873e-10-(x+y+z);}
float gn(vec3 p){vec3 i=floor(p),f=p-i,u=f*f*f*(f*(f*6.-15.)+10.),g=f-1.;uvec3 a=uvec3(ivec3(i)+32768)*1664525u+1013904223u,b=a+1664525u;
 uvec4 X=uvec4(a.x,b.x,a.x,b.x),Y=uvec4(a.y,a.y,b.y,b.y);vec4 x=vec4(f.x,g.x,f.x,g.x),y=vec4(f.y,f.y,g.y,g.y),n=vec4(0);for(int k=0;k<2+z0;k++)n+=g4(X,Y,a.z+uint(k)*1664525u,x,y,f.z-float(k))*(k==0?1.-u.z:u.z);n.xy=mix(n.xz,n.yw,u.x);return mix(n.x,n.y,u.y);}
float fbm(vec3 p,int n){float a=.5,s=0.;for(int i=0;i<n+z0;i++){s+=a*gn(p);p=p.yzx*2.03+17.3;a*=.5;}return s;}
float ridge(vec3 p,int n){float a=.5,s=0.;for(int i=0;i<n+z0;i++){s+=a*(1.-abs(gn(p))*2.);p=p.yzx*2.07+9.1;a*=.5;}return s;}
vec3 v3(vec3 p){vec3 r=vec3(0);for(int i=0;i<3+z0;i++)r+=gn(p+(i==0?0.:i==1?41.7:-23.9))*vec3(i==0,i==1,i==2);return r;}
float sq(float x){return x*x;}
float sat(float x){return clamp(x,0.,1.);}
const float PI=3.14159265;`;
const RING=`float ring(float r,float n){if(r<1.235||r>2.272)return 0.;
 float c=smoothstep(1.235,1.3,r)*(1.-smoothstep(1.5,1.53,r))*(.16+.12*n);
 float b=smoothstep(1.51,1.56,r)*(1.-smoothstep(1.935,1.952,r))*(.8+.3*n+.12*smoothstep(1.6,1.75,r));
 float a=smoothstep(2.02,2.035,r)*(1.-smoothstep(2.26,2.272,r))*(.56+.16*n)*(1.-.92*smoothstep(.007,.003,abs(r-2.214)));
 float d=smoothstep(1.95,1.96,r)*(1.-smoothstep(2.01,2.03,r))*.07;return clamp(a+b+c+d,0.,.97);}`;
// 굽기: 구 위의 점 p, 위도 la(도), 경도 lo(도)를 받아 색(rgb)과 높이(a)를 만든다.
const HEAD=NOISE+`in vec2 uv2;out vec4 o;uniform sampler2D mask;
vec3 at(float la,float lo){la*=PI/180.;lo*=PI/180.;return vec3(cos(la)*cos(lo),sin(la),-cos(la)*sin(lo));}
float crater(vec3 p,float s,float dens){p=p*s+s*3.7;vec3 b=floor(p);float h=0.;for(int x=-1;x<=1+z0;x++)for(int y=-1;y<=1+z0;y++)for(int z=-1;z<=1+z0;z++){vec3 c=b+vec3(x,y,z),j=h3(c+91.)*.5+.5;if(j.x>dens)continue;vec3 k=h3(c)*.5+.5;float r=.13+.42*j.y*j.y*j.y;float d=distance(p,c+.5+(k-.5)*.8)/r;if(d<1.9){float in_=d<1.?(d*d-1.)*.9:0.;in_=max(in_,-.62);h+=r*(in_+.42*exp(-(d-1.)*(d-1.)*(d<1.?38.:9.)));}}return h;}`;
const BAKE={
mercury:`vec4 bake(vec3 p,float la,float lo){vec3 q=p+.05*v3(p*5.);float h=fbm(p*2.3,6)*.35+crater(q,2.6,.75)*.9+crater(q,5.5,.7)*.55+crater(p,12.,.75)*.3+crater(p,27.,.8)*.16+crater(p,60.,.8)*.08;
 float m=fbm(p*1.7+4.,5);vec3 c=mix(vec3(.15,.135,.125),vec3(.52,.475,.42),sat(.48+m*2.1+h*.6));c*=.88+.3*fbm(p*28.,4);
 for(int i=0;i<9+z0;i++){vec3 k=normalize(h3(vec3(i,7,3)));float d=distance(p,k);vec3 t=normalize(p-k*dot(p,k)+1e-5);float ray=pow(sat(.5+gn(t*9.+float(i)*7.)*1.1+.35*gn(t*26.)),3.)*exp(-d*4.2)*smoothstep(.02,.06,d);c+=vec3(.62,.6,.56)*(ray*.8+.45*exp(-d*d*1500.));}
 return vec4(c,.5+h*.5);}`,
venus:`vec4 bake(vec3 p,float la,float lo){float l=abs(p.y);float a=l*l*1.5;mat2 r=mat2(cos(a),-sin(a),sin(a),cos(a));vec3 q=p;q.xz=r*q.xz;q+=.22*v3(q*vec3(1.3,2.6,1.3));q+=.09*v3(q*vec3(4,8,4));q+=.03*v3(q*vec3(10,20,10));
 float b=fbm(q*vec3(1.6,5.5,1.6),7),e=fbm(q*vec3(5.,22.,5.)+7.,6);float t=sat(.52+b*1.35+e*.55);
 vec3 c=mix(vec3(.42,.22,.07),vec3(.74,.50,.22),smoothstep(.1,.5,t));c=mix(c,vec3(.95,.80,.52),smoothstep(.42,.95,t));c=mix(c,vec3(.95,.88,.72),smoothstep(.78,.97,l)*.7);return vec4(c,.5+.18*b+.05*e);}`,
earth:`vec4 bake(vec3 p,float la,float lo){vec2 w=uv2+vec2(gn(p*70.),gn(p*70.+9.))*.0012+vec2(gn(p*190.),gn(p*190.+5.))*.0005;
 float L=texture(mask,vec2(w.x,(1.-w.y)/3.)).r,C=texture(mask,vec2(uv2.x,(2.-uv2.y)/3.)).r,I=texture(mask,vec2(w.x,1.-w.y/3.)).r;float land=smoothstep(.42,.58,L);
 float al=abs(la),n=fbm(p*5.,7),f=fbm(p*24.,6);

#ifdef SKY
  // 밤 불빛, 구름, 바다
  float grain=pow(sat(.5+1.3*gn(p*150.)+.6*gn(p*330.)),2.2),web=pow(sat(ridge(p*46.,3)-.35),4.)*2.2;float li=land*(pow(C,1.9)*(.03+1.25*grain*grain)+smoothstep(.05,.5,C)*web*grain*.7);
  vec3 q=p;for(int i=0;i<16+z0;i++){vec3 k=normalize(h3(vec3(i,2,9))*vec3(1,.75,1));float d=distance(p,k),sp=exp(-d*d*28.)*(3.4*sign(k.y));float cs=cos(sp),sn=sin(sp);q=mix(q,q*cs+cross(k,q)*sn+k*dot(k,q)*(1.-cs),step(d,.7));}
  q+=.11*v3(q*vec3(2.4,4.,2.4))+.045*v3(q*7.)+.018*v3(q*17.);float cl=fbm(q*vec3(2.6,5.2,2.6)+3.,8)-.012;float fine=fbm(q*22.,6);
  float zone=.1*exp(-sq((la-5.)/8.))+.13*exp(-sq((al-52.)/15.))-.13*exp(-sq((al-24.)/9.));
  float cv=smoothstep(.02,.36,cl+zone+fine*.22);return vec4(sat(li),sat(cv*(.82+.6*fine)),1.-land,1.);
#else
 float e=fbm(p*9.+3.,7),mt=pow(sat(ridge(p*7.,6)-.42),2.)*2.4;
 float dry=0.;dry+=smoothstep(26.,12.,length(vec2((lo-12.)*.55,(la-23.)*1.5)));dry+=smoothstep(17.,8.,length(vec2((lo-48.)*.9,(la-24.)*1.1)));dry+=smoothstep(20.,9.,length(vec2((lo-132.)*.8,(la+25.)*1.25)));dry+=.9*smoothstep(19.,8.,length(vec2((lo-88.)*.45,(la-41.)*1.6)));dry+=.8*smoothstep(12.,5.,length(vec2((lo+110.)*.9,(la-34.)*1.)));dry+=.8*smoothstep(10.,4.,length(vec2((lo-19.)*1.,(la+24.)*1.)));dry+=.7*smoothstep(12.,5.,length(vec2((lo-62.)*.8,(la-32.)*1.2)));dry+=.7*smoothstep(10.,4.,length(vec2((lo+69.)*1.4,(la+30.)*.5)));dry=sat(dry+n*.7);
 vec3 g=mix(vec3(.022,.052,.016),vec3(.078,.108,.038),sat(.5+n*1.6));g=mix(g,vec3(.16,.155,.075),smoothstep(28.,50.,al+n*22.)*.6);g=mix(g,vec3(.115,.12,.085),smoothstep(52.,64.,al+n*10.));
 vec3 ds=mix(vec3(.40,.25,.115),vec3(.56,.40,.22),sat(.5+f*1.7+n*.6));g=mix(g,ds,smoothstep(.15,.8,dry));g=mix(g,vec3(.24,.19,.14),sat(mt)*.55);g*=.85+.7*f;
 g=mix(g,vec3(.86,.9,.94),sat(smoothstep(.35,.6,I)+smoothstep(66.,74.,la+n*9.)*.75+smoothstep(.55,1.,mt)*smoothstep(26.,48.,al)*.8));
 float sh=smoothstep(.0,.42,L);vec3 s=mix(vec3(.004,.018,.062),vec3(.008,.045,.105),sat(.5+n*1.2));s=mix(s,vec3(.02,.17,.21),sh*.38);float ice=smoothstep(74.,79.,la+n*9.)+smoothstep(-63.,-69.,la+n*8.);s=mix(s,vec3(.76,.83,.88)*(.85+.4*f),sat(ice));
 return vec4(mix(s,g,land),.35+land*(.1+.5*mt+.18*e));
#endif
}`,
mars:`float shield(vec3 p,float la,float lo,float r){vec3 k=at(la,lo);float d=distance(p,k)/r;return smoothstep(1.,.12,d)*(1.-.5*smoothstep(.16,.09,d));}
vec4 bake(vec3 p,float la,float lo){float n=fbm(p*2.1+vec3(3.1,0,1.7),8),f=fbm(p*17.,7),r=ridge(p*5.5,6);vec3 q=p+.05*v3(p*4.);
 float south=smoothstep(.25,-.35,p.y+n*.5);float cr=(crater(q,4.,.6)*.7+crater(p,9.,.7)*.45+crater(p,21.,.75)*.24)*(.2+.8*south)+crater(p,48.,.6)*.06;
 float v=shield(p,18.6,-134.,.15)*1.25+shield(p,11.,-104.,.085)*.65+shield(p,1.,-113.,.08)*.65+shield(p,-9.,-120.,.085)*.65;
 float x=(lo+92.)/52.,cy=-7.-6.*x+2.2*sin(x*7.)+gn(p*13.)*3.2+gn(p*36.)*1.3;float wide=(1.6+3.6*exp(-sq((x-.42)/.22)))*smoothstep(-.03,.12,x)*smoothstep(1.08,.8,x);float can=wide>.05?exp(-sq(sq((la-cy)/wide))):0.;
 float h=n*.4+cr*.9+v*.42-can*.5+r*.07*south+f*.07;
 float dk=smoothstep(-.03,.15,fbm(p*vec3(1.5,2.4,1.5)+vec3(8.3,2.,4.4)+.35*v3(p*3.),7)+.12*exp(-sq((la+22.)/20.))-.03);
 vec3 c=mix(vec3(.46,.165,.055),vec3(.70,.33,.135),sat(.5+n*1.5+f*.8));c=mix(c,vec3(.12,.062,.048),dk*.88*sat(.75+f*1.6));c=mix(c,vec3(.80,.50,.29),smoothstep(.1,.9,v)*.5);c=mix(c,vec3(.30,.115,.06),can*.75);c*=.86+.5*fbm(p*52.,5)+.18*cr;
 float ed=gn(p*8.)*4.+gn(p*24.)*2.;float cap=smoothstep(78.,81.5,la+ed)+smoothstep(-81.,-84.,la+ed);c=mix(c,vec3(.92,.89,.86),sat(cap));return vec4(c,.5+h*.5);}`,
jupiter:`float bd(float l,float a,float b,float w){return smoothstep(a-w,a+w,l)*(1.-smoothstep(b-w,b+w,l));}
vec4 bake(vec3 p,float la,float lo){
 vec2 g=vec2((lo+0.)*cos(la*PI/180.)/11.5,(la+22.)/6.6);float R=length(g);float push=exp(-max(R-.9,0.)*2.1);
 // 대적점 둘레로 흐름이 비켜 간다
 vec3 q=p;float sw=2.6*exp(-R*R*.9);vec3 k=at(-22.,0.);if(R<4.)q=q*cos(sw)+cross(k,q)*sin(sw)+k*dot(k,q)*(1.-cos(sw));
 float turb=1.+1.1*bd(la,-19.,-6.,2.)+.9*bd(la,7.,17.,2.)+1.6*bd(la,-24.,-8.,3.)*smoothstep(60.,8.,abs(lo+34.));
 float a=.021*turb;float f=5.;vec3 w=q;for(int i=0;i<8+z0;i++){w+=a*v3(w*vec3(1.,2.1,1.)*f+float(i)*11.)*vec3(2.2,1.,2.2);f*=1.72;a*=.66;}
 float l=asin(clamp(normalize(w).y,-1.,1.))*180./PI;l+=1.6*gn(vec3(w.x*2.2,la*.12,w.z*2.2))+.9*gn(vec3(w.xz*7.,la*.2));if(R<3.)l+=g.y/(abs(g.y)+.3)*push*4.2*smoothstep(3.,1.2,R)*smoothstep(.75,1.05,R);
 vec3 c=vec3(.74,.62,.47);c=mix(c,vec3(.90,.81,.66),bd(l,-6.5,6.5,1.));c=mix(c,vec3(.80,.66,.46),bd(l,-1.,1.6,.9)*.45);
 c=mix(c,vec3(.52,.27,.145),bd(l,-19.5,-7.,.9));c=mix(c,vec3(.72,.46,.29),bd(l,-15.,-12.2,.9)*.75);c=mix(c,vec3(.50,.235,.12),bd(l,7.,17.5,.8));c=mix(c,vec3(.35,.15,.085),bd(l,14.6,17.,.6)*.6);
 c=mix(c,vec3(.88,.79,.65),bd(l,18.4,24.,.8));c=mix(c,vec3(.91,.83,.70),bd(l,-30.,-20.,1.));c=mix(c,vec3(.60,.38,.24),bd(l,25.,28.5,.7)*.8);c=mix(c,vec3(.62,.43,.30),bd(l,-35.5,-31.,.8)*.75);c=mix(c,vec3(.66,.50,.37),bd(l,33.,38.,1.2)*.6);c=mix(c,vec3(.58,.44,.34),bd(l,-46.,-41.,1.2)*.6);
 float po=smoothstep(44.,72.,abs(l));c=mix(c,vec3(.40,.37,.35),po*.85);
 float st=fbm(vec3(w.xz*2.5,l*.62),6),fi=fbm(vec3(w.xz*11.,l*1.9)+5.,6),mo=fbm(w*vec3(26.,44.,26.),5);c*=1.+st*1.0+fi*.85;c=mix(c,vec3(.55,.36,.24),smoothstep(.05,.42,fi+st*.6)*.38);c=mix(c,c*vec3(1.09,.98,.86),sat(.5+st*2.));c+=vec3(.16,.13,.1)*mo*(.5+turb*.35);
 // 적도 띠 끝의 푸른 고리 무늬
 float fe=pow(sat(gn(vec3(w.x*7.,2.,w.z*7.))*1.7),1.5)*bd(l,3.6,7.6,1.);c=mix(c,vec3(.34,.37,.42),fe*.75);
 // 대적점
 float rr=R+.05*gn(p*30.)+.03*gn(p*70.);float an=atan(g.y,g.x),sp=sin(an*2.+R*15.+2.*gn(p*26.))*.6+fi*2.2;c=mix(c,vec3(.95,.89,.79),smoothstep(1.5,1.1,rr)*.7);vec3 red=mix(vec3(.60,.19,.085),vec3(.78,.36,.20),.5+.35*sp);red=mix(red,vec3(.56,.19,.10),smoothstep(.5,.1,rr));c=mix(c,red,smoothstep(1.08,.88,rr));
 for(int i=0;i<9+z0;i++){float L2=-150.+float(i)*36.+9.*sin(float(i)*7.);float dl=mod(lo-L2+180.,360.)-180.;vec2 s=vec2(dl*cos(la*PI/180.)/(2.5+.7*sin(float(i)*3.)),(la+38.+1.2*sin(float(i)*5.))/1.75);float d=length(s)+.12*gn(p*60.);c=mix(c,vec3(.45,.31,.23),smoothstep(1.7,1.1,d)*.55);c=mix(c,vec3(.95,.90,.83)*(.92+.1*sin(d*16.)),smoothstep(1.05,.8,d));}
 return vec4(c,.5+.1*st+.08*fi);}`,
saturn:`vec4 bake(vec3 p,float la,float lo){vec3 w=p;w+=.012*v3(w*vec3(5.,12.,5.))+.005*v3(w*vec3(14.,30.,14.));float l=asin(clamp(normalize(w).y,-1.,1.))*57.2958;
 float a=gn(vec3(1.,l*.11,2.)),b=gn(vec3(4.,l*.31,2.)),d=gn(vec3(7.,l*.9,2.));vec3 c=mix(vec3(.62,.43,.22),vec3(.93,.77,.49),sat(.55+a*.95+b*.55+d*.22));c=mix(c,vec3(.95,.86,.66),exp(-sq(l/8.))*.7);c=mix(c,vec3(.58,.50,.38),smoothstep(55.,80.,abs(l))*.65);c*=1.+.16*fbm(vec3(w.xz*5.,l*.7),5);return vec4(c,.5);}`,
uranus:`vec4 bake(vec3 p,float la,float lo){vec3 w=p+.02*v3(p*vec3(3.,7.,3.));float l=w.y*60.;float a=gn(vec3(1.,l*.09,2.)),b=gn(vec3(4.,l*.27,2.));vec3 c=mix(vec3(.20,.52,.60),vec3(.42,.76,.80),sat(.5+a*1.3+b*.8));c=mix(c,vec3(.58,.90,.90),smoothstep(.3,.98,p.y)*.75);c*=1.+.05*fbm(vec3(w.xz*4.,l*.4),5);
 float s=0.;for(int i=0;i<5+z0;i++){vec3 k=normalize(h3(vec3(i,4,2))*vec3(1,.7,1));float d=length((p-k)*vec3(3.,14.,3.));s+=smoothstep(.42,.0,d+.2*gn(p*20.));}return vec4(mix(c,vec3(.95,.99,.98),sat(s)*.6),.5);}`,
neptune:`vec4 bake(vec3 p,float la,float lo){vec3 w=p;w+=.03*v3(w*vec3(3.,8.,3.))+.012*v3(w*vec3(9.,22.,9.));float l=asin(clamp(normalize(w).y,-1.,1.))*57.2958;float a=gn(vec3(1.,l*.07,2.)),b=gn(vec3(4.,l*.22,2.));
 vec3 c=mix(vec3(.055,.17,.45),vec3(.17,.42,.78),sat(.5+a*1.+b*.5));c*=1.+.32*fbm(vec3(w.xz*3.,l*.28),6);
 vec2 g=vec2((lo-6.)*cos(la*PI/180.)/12.,(la+20.)/6.);float R=length(g)+.14*gn(p*14.);c=mix(c,vec3(.055,.125,.31),smoothstep(1.15,.55,R)*.85);
 float ci=0.;ci+=smoothstep(1.7,1.15,R)*smoothstep(.9,1.2,R)*step(g.y,0.)*.9;float z=exp(-sq((la-26.)/5.))+exp(-sq((la+42.)/6.))+.55*exp(-sq((la+4.)/3.));ci+=z*pow(sat(fbm(vec3(w.x*3.4,l*.62,w.z*3.4)+9.,6)*2.7),1.7)*1.5;c=mix(c,vec3(.90,.95,1.),sat(ci)*.85);return vec4(c,.5);}`};
await beat();
const phone=()=>innerWidth<560||innerWidth<800&&innerHeight>500;
const big=Math.min(gl.capabilities.maxTextureSize,phone()?2048:4096),SIZE={earth:big,jupiter:big,mars:big,mercury:big/2,venus:big/2,saturn:big/4,uranus:big/4,neptune:big/2};
// 큰 그림을 푸는 일은 메인 스레드 밖에서 한다. 첫 줄이 그림의 맨 위다
const load=async u=>{try{const r=await fetch(u);if(!r.ok)return null;const t=new T.Texture(await createImageBitmap(await r.blob(),{premultiplyAlpha:'none',colorSpaceConversion:'none'}));t.flipY=false;t.generateMipmaps=false;t.minFilter=T.LinearFilter;t.wrapS=T.RepeatWrapping;t.needsUpdate=true;return t}catch{return null}};
// 화면 밖 그림판 하나를 채우는 붓: 삼각형 하나로 덮는다
const tri=new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3)).setAttribute('uv',new T.BufferAttribute(new Float32Array([0,0,2,0,0,2]),2));
const quad=new T.Mesh(tri),qs=new T.Scene().add(quad),qc=new T.Camera();quad.frustumCulled=false;
const FLAT='out vec2 uv2;void main(){uv2=uv;gl_Position=vec4(position.xy,0.,1.);}';
// three 의 머리말을 붙이지 않는 재료. 머리말이 있으면 그리는 곳(화면, 그림판)이 바뀔 때마다 셰이더를 다시 컴파일한다
const HP='precision highp float;precision highp int;uniform vec3 cameraPosition;\n',HV=HP+'uniform mat4 modelMatrix,viewMatrix,projectionMatrix;in vec3 position,normal;in vec2 uv;\n';
const glsl=o=>new T.RawShaderMaterial({glslVersion:T.GLSL3,depthTest:false,depthWrite:false,...o,vertexShader:HV+o.vertexShader,fragmentShader:HP+o.fragmentShader});
const fill=(m,rt,w=rt.width,h=rt.height)=>{quad.material=m;rt.viewport.set(0,0,w,h);gl.setRenderTarget(rt);gl.render(qs,qc);gl.setRenderTarget(null)};
const board=(w,h,o)=>new T.WebGLRenderTarget(w,h,{depthBuffer:false,generateMipmaps:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter,...o});
const HALF={type:T.HalfFloatType};
// 셰이더는 처음 그리는 순간 기계어로 바뀌고, 그동안 그래픽 프로세스가 서서 화면 전체가 멈춘다(처음 온 사람은 하나에 10-100ms, 다시 온 사람은 1-3ms).
// 세모 하나를 한 점 크기로 미리 그려, 한꺼번에 몰릴 멈춤을 하나씩 나눠 치른다
const dab=(o,m=o.material)=>{const g=o.geometry,d=new o.constructor(g,m);d.frustumCulled=false;g.setDrawRange(0,3);gl.autoClear=false;gl.setScissorTest(true);gl.setScissor(0,0,1,1);gl.render(new T.Scene().add(d),cam);gl.setScissorTest(false);gl.autoClear=true;g.setDrawRange(0,Infinity)};

/* ── 행성 재료 ──
   비싼 것은 픽셀마다 하는 계산이다. 천천히 변하는 빛과 시선 방향은 꼭짓점에서, 각도만으로 정해지는 밝기는 조회표에서 얻는다 */
const PRE={transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor};
// 공 가운데에서 시선까지 가장 가까운 거리로 가장자리를 다듬는다. E: 카메라, d: 시선(반지름 1인 공 기준)
const RIM=`float rim(vec3 E,vec3 d){vec3 q=E-d*(dot(E,d)/dot(d,d));float f=1.-dot(q,q);return clamp(.5+f/length(vec2(dFdx(f),dFdy(f))),0.,1.);}
vec3 tone(vec3 c){return pow(1.-exp(-c*1.75),vec3(1./2.2));}`;
const VS=`uniform vec4 occ;uniform vec3 eye,pole,C;uniform float grow,rad,kind;out vec4 vS;out vec3 vN,vL,vV,vD;out vec2 vUv,vT;
void main(){vec3 q=position*grow,t=normalize(vec3(position.z,0.,-position.x)+1e-6);vD=q-eye;
 // 키운 공이 아니라 원래 공에서 시선이 닿는 자리(h)의 무늬와 기울기를 쓴다
 vec3 d=normalize(vD);float b=dot(eye,d);vec3 h=normalize(eye-d*(b+sqrt(max(b*b-dot(eye,eye)+1.,0.)))),v=h-position;vUv=uv+vec2(dot(v,t)/6.2832/max(length(position.xz),.02),dot(v,cross(position,t))/3.1416);
 vec4 w=modelMatrix*vec4(h,1.);mat3 m=mat3(modelMatrix);vN=normalize(m*h);vL=normalize(-w.xyz);vV=normalize(cameraPosition-w.xyz);vT=vec2(dot(normalize(m*t),vL),dot(normalize(m*cross(h,t)),vL));
 // 그림자를 던지는 것까지의 거리: 목성에서는 이오의 축, 토성에서는 고리 면에 닿는 자리
 vS=vec4(0);if(kind==1.){vec3 r=occ.xyz-w.xyz;float s=dot(r,vL);vS=vec4((r-vL*s)/occ.w,s);}if(kind==2.){float s=-dot(w.xyz-C,pole)/dot(vL,pole);vS=vec4((w.xyz+vL*s-C)/rad,s);}
 gl_Position=projectionMatrix*viewMatrix*(modelMatrix*vec4(q,1.));}`;
const BODY=`in vec4 vS;in vec3 vN,vL,vV,vD;in vec2 vUv,vT;out vec4 o;uniform sampler2D map,map2,lut,prof;uniform vec3 eye,air,tint;uniform float bump,rough,gain,haze,px,kind,dim;`+RIM+`
// 높이 차이로 기울인 면이 받는 빛. 접선과 빛의 각은 꼭짓점에서 구해 둔다
float relief(float g){vec2 X=dFdx(vUv),Y=dFdy(vUv);float e=px*1.2,c=max(.12,2.*sqrt(max(vUv.y*(1.-vUv.y),0.)));vec2 s=bump*vec2((textureGrad(map,vUv+vec2(e,0),X,Y).a-textureGrad(map,vUv-vec2(e,0),X,Y).a)/(2.*e*6.283*c),(textureGrad(map,vUv+vec2(0,e*2.),X,Y).a-textureGrad(map,vUv-vec2(0,e*2.),X,Y).a)/(4.*e*3.1416));
 return max((g-dot(s,vT))*inversesqrt(1.+dot(s,s)),0.)*smoothstep(-.03,.1,g);}`;
const rockMat=u=>glsl({...PRE,uniforms:u,vertexShader:VS,fragmentShader:BODY+`void main(){float k=rim(eye,vD)*dim;vec3 n=normalize(vN),c=texture(map,vUv).rgb,col=vec3(0);float g=dot(n,vL),v=max(dot(n,vV),0.);
 if(g>-.1){float d=relief(g);d=mix(d,sqrt(d*max(v,.05)*(d+.02)),rough*.35);col=c*c*tint*(d*gain);if(haze>0.)col=mix(col+air*(pow(1.-v,2.6)*smoothstep(-.1,.5,g)*1.15),air*(d*1.25),haze*clamp(1.6-v*1.4,0.,1.));}
 o=vec4(tone(col)*k,k);}`});
const gasMat=u=>glsl({...PRE,uniforms:u,vertexShader:VS,fragmentShader:BODY+`void main(){float k=rim(eye,vD)*dim;vec3 n=normalize(vN),c=texture(map,vUv).rgb;vec2 f=texture(lut,vec2(dot(n,vL)*.5+.5,max(dot(n,vV),0.))).rg;
 if(kind>0.&&vS.w>0.){float s=length(vS.xyz);f.x*=kind==1.?smoothstep(.82,1.12,s):1.-.88*textureLod(prof,vec2((s-1.2)/1.1,.5),0.).a;}o=vec4(tone(c*c*f.x+air*f.y)*k,k);}`});
const earthMat=u=>glsl({...PRE,uniforms:u,vertexShader:VS,fragmentShader:BODY+`void main(){float k=rim(eye,vD)*dim;vec3 n=normalize(vN),col=vec3(0);float g=dot(n,vL),v=max(dot(n,vV),0.),d=0.;vec4 m=texture(map2,vUv),A=texture(lut,vec2(g*.5+.5,.25)),B=texture(lut,vec2(g*.5+.5,.75));float cl=m.g,w=1.-cl;
 vec3 c=texture(map,vUv).rgb;float cs=texture(map2,vUv+vec2(.004,0.)+vT*vec2(1.,2.)*.0016).g;
 if(g>-.03){d=relief(g);float h=max(dot(n,normalize(vL+vV)),0.),h4=h*h*h*h,h8=h4*h4;col=mix(c*c*(d*gain*(1.-.55*cs*w)),A.rgb*(.75+.25*cl),cl*.94)+(vec3(1.,.83,.6)*(A.a*pow(h,420.))+vec3(.10,.13,.16)*(h8*h8*h8*B.a))*(m.b*w);}
 if(B.g>0.)col+=mix(vec3(1.,.47,.13),vec3(1.,.83,.55),clamp(m.r*1.2,0.,1.))*(pow(m.r,1.35)*3.6*B.g*(1.-cl*.72)*smoothstep(0.,.35,v))+vec3(.0015,.003,.007)*(B.g*(.4+cl));
 col=mix(col+air*(pow(1.-v,2.6)*B.b),air*(d*1.25),haze*clamp(1.6-v*1.4,0.,1.));o=vec4(tone(col)*k,k);}`});
// 조회표. 기체 행성은 (빛의 각, 시선의 각) → (무늬에 곱할 빛, 대기에 곱할 빛), 지구는 빛의 각 → 구름 빛·반짝임 / 밤 불빛·대기
const lutMat=glsl({uniforms:{gain:{value:1},haze:{value:0},earth:{value:0}},vertexShader:FLAT,fragmentShader:`in vec2 uv2;out vec4 o;uniform float gain,haze,earth;void main(){float g=uv2.x*2.-1.,v=uv2.y;
 if(earth>.5){if(v<.5)o=vec4(vec3(.93,.95,.98)*mix(vec3(1.,.42,.18),vec3(1.),smoothstep(.0,.26,g))*(pow(max(g,0.),.9)*smoothstep(-.02,.24,g)*gain*.72),smoothstep(0.,.2,g)*.85);else o=vec4(0,smoothstep(.06,-.16,g),smoothstep(-.1,.5,g)*1.15,max(g,0.));return;}
 float d=pow(max(g,0.),.8)*smoothstep(-.02,.3,g)*mix(.72,1.,pow(v,.45)),k=haze*clamp(1.6-v*1.4,0.,1.);o=vec4(d*gain*(1.-k),pow(1.-v,2.6)*smoothstep(-.1,.5,g)*1.15*(1.-k)+d*1.25*k,0,1);}`});
// 대기: 행성에 가려질 가운데는 빼고 둘레 고리만 그린다. r: 안팎 반지름
const shellMat=u=>glsl({...PRE,side:T.DoubleSide,uniforms:u,vertexShader:`uniform vec3 C;uniform vec2 r;out vec3 vP;void main(){vec3 z=normalize(cameraPosition-C),x=normalize(cross(vec3(0,1,0),z)),y=cross(z,x);vP=C+(x*position.x+y*position.y)*mix(r.x,r.y,position.z);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
 fragmentShader:`in vec3 vP;out vec4 o;uniform vec3 C,air;uniform float rad,thick,isEarth;void main(){vec3 d=normalize(vP-cameraPosition),p=cameraPosition+d*dot(C-cameraPosition,d)-C;float b=length(p)/rad;vec3 n=normalize(p);float g=dot(n,normalize(-C));float a=exp(-max(b-1.,0.)/thick)*smoothstep(1.17,1.04,b)*smoothstep(-.42,.5,g);vec3 c=mix(mix(air,vec3(1.,.42,.16),isEarth),air,smoothstep(-.3,.25,g))*a*.95;o=vec4(pow(1.-exp(-c*1.5),vec3(1./2.2))*smoothstep(0.,.12,a),0.);}`});
// 고리: 결은 반지름만으로 정해져 표 한 줄(prof)로 미리 만든다. 행성 뒤로 간 쪽은 행성 가장자리와 맞물리게 가린다
const profMat=glsl({vertexShader:FLAT,fragmentShader:NOISE+RING+`in vec2 uv2;out vec4 o;void main(){float r=1.2+1.1*uv2.x,n;vec4 g=vec4(0);for(int i=0;i<4+z0;i++)g+=gn(i==0?vec3(r*42.,3.,1.):i==1?vec3(r*130.,7.,2.):i==2?vec3(r*330.,1.,5.):vec3(r*60.,3.,9.))*vec4(i==0,i==1,i==2,i==3);n=g.w;vec3 c=mix(vec3(.52,.42,.31),vec3(.93,.83,.67),smoothstep(1.35,1.7,r)*(.86+.3*n));o=vec4(mix(c,vec3(.72,.66,.57),smoothstep(1.98,2.05,r)),ring(r,dot(g.xyz,vec3(.5,.35,.25))));}`});
const ringMat=(u,thin)=>glsl({...PRE,side:T.DoubleSide,uniforms:u,vertexShader:`uniform vec3 eyeG;out vec3 vP,vD;void main(){vD=vec3(position.x,0.,-position.y)-eyeG;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`in vec3 vP,vD;out vec4 o;uniform sampler2D prof;uniform vec3 C,pole,eyeG;uniform float rad;
void main(){float r=length(vP-C)/rad;vec3 L=normalize(-vP),V=normalize(cameraPosition-vP);float a;vec3 c;
 ${thin?`a=0.;float w=fwidth(r);a+=.5*smoothstep(max(.006,w),0.,abs(r-2.0));a+=.2*smoothstep(max(.004,w),0.,abs(r-1.87));a+=.2*smoothstep(max(.004,w),0.,abs(r-1.79));a+=.14*smoothstep(max(.004,w),0.,abs(r-1.70));a+=.1*smoothstep(max(.004,w),0.,abs(r-1.64));c=vec3(.62,.72,.74);`:`vec4 p=texture(prof,vec2((r-1.2)/1.1,.5));a=p.a;c=p.rgb;`}
 float t=-dot(eyeG,vD)/dot(vD,vD);vec3 q=eyeG+vD*t;float f=1.-dot(q,q);f/=length(vec2(dFdx(f),dFdy(f)));if(t<1.)a*=1.-clamp(.5+f,0.,1.);if(a<=0.)discard;
 vec3 e=C-vP;t=dot(e,L);float sh=1.;if(t>0.)sh=smoothstep(.985,1.012,length(e-L*t)/rad);
 float s=dot(L,pole)*dot(V,pole)>0.?1.:.28;float lit=s*(.62+.5*pow(abs(dot(L,pole)),.4));vec3 col=1.-exp(-c*c*lit*sh*2.5);o=vec4(pow(col,vec3(1./2.2))*a,a);}`});

await beat();
/* ── 태양 ──
   끓는 무늬는 픽셀마다 난수 구름을 열아홉 겹 더한 값이다. 보이는 쪽 표면만 넓이가 고른 지도(람베르트 정적 투영)로 펴서
   굵은 결은 성기게, 잔 알갱이는 알갱이 하나에 두세 점씩만 계산하고, 화면에서는 그 지도를 읽기만 한다 */
const GRAIN=304,sunU={time:{value:0}},F={value:new T.Matrix3},E={value:new V3},cap={value:new T.Vector4},capA={value:new T.Vector4},useA={value:new T.Vector4};
const MA=400,MB=1600,sunA=board(MA,MA,{...HALF,count:2}),sunB=board(MB,MB);
const CAP='uniform mat3 F;vec3 cap(vec2 U){float q=dot(U,U);return F*vec3(U*sqrt(max(2.-q,0.)),1.-q);}';
const sunAMat=glsl({uniforms:{...sunU,F,box:capA},vertexShader:FLAT,fragmentShader:NOISE+CAP+`in vec2 uv2;uniform float time;uniform vec4 box;layout(location=0)out vec4 a;layout(location=1)out vec4 b;
void main(){vec3 p=cap(box.xy+uv2*box.zw);float t=time;vec3 d=.10*v3(p*3.+t*.012)+.045*v3(p*9.-t*.03),w=p+d;
 a=vec4(d,gn(w*11.+t*.02)+.5*gn(w*24.-t*.03));b=vec4(fbm(w*2.6+vec3(0,t*.01,0),3),fbm(p*6.5+7.+.12*gn(p*30.),3),0,1);}`});
const sunBMat=glsl({uniforms:{...sunU,F,box:cap,use:useA,far:{value:3},A:{value:sunA.textures[0]},B:{value:sunA.textures[1]}},vertexShader:FLAT,fragmentShader:NOISE+CAP+`in vec2 uv2;out vec4 o;uniform float time,far;uniform vec4 box,use;uniform sampler2D A,B;
void main(){float t=time;vec2 U=box.xy+uv2*box.zw,e=use.xy+uv2*use.zw;vec3 p=cap(U);vec4 a=texture(A,e);vec2 b=texture(B,e).rg;vec3 q=(p+a.xyz)*58.+vec3(t*.05,-t*.04,t*.03);
 float cell=gn(q)+.55*gn(q*2.1+t*.12)+.3*gn(q*3.7-t*.2),fil=1.-abs(a.w)*2.2,act=smoothstep(.06,.34,b.x),spot=smoothstep(.27,.33,b.y),pen=smoothstep(.21,.27,b.y);
 float h=.50+.34*cell+.30*max(fil,-.4)*(.35+act)+.55*b.x+.28*act;if(pen>0.){h=mix(h,.22+.55*gn(p*85.),pen*.7);h=mix(h,-.2+.2*cell,spot*.9);}
 float z=1.-dot(U,U),mu=max((z*far-1.)*inversesqrt(1.-2.*z*far+far*far),0.);h=h*mix(.62,1.,pow(mu,.55))+.05;
 vec3 c=mix(vec3(.16,.012,.0),vec3(.78,.13,.008),smoothstep(-.15,.3,h));c=mix(c,vec3(1.,.42,.045),smoothstep(.22,.62,h));c=mix(c,vec3(1.,.80,.34),smoothstep(.58,1.02,h));c=mix(c,vec3(1.,.97,.83),smoothstep(.95,1.4,h));
 c+=vec3(1.,.36,.06)*pow(1.-mu,4.)*.75;o=vec4(pow(min(c,1.),vec3(1./1.75)),1.);}`});
// 코로나. b: 태양 반지름으로 잰 거리. 1.4 밖은 8비트 색에서 0이 되어 그리지 않는다
const CORONA=`uniform float time;vec3 corona(vec3 n,float b){float s=.5+.9*fbm(n*3.2+time*.012,3),f=.5+.9*fbm(n*11.+vec3(0,0,b*.5-time*.03),3);
 float k=exp(-(b-1.)*42.)*.42+pow(max(b,1.),-15.)*.085*mix(.2,1.7,s*f*1.7),a=0.;
 if(b<1.13){float m=smoothstep(.12,.42,gn(n*7.+3.));if(m>0.)a=m*smoothstep(.52,.95,ridge(n*16.+.6*v3(n*9.+time*.02)+vec3(0,0,b*9.-time*.05),4))*smoothstep(1.13,1.0,b)*1.3;}
 return mix(vec3(1.,.36,.07),vec3(1.,.80,.52),smoothstep(1.,2.6,b))*k+vec3(1.,.30,.06)*a;}
vec3 glow(vec3 c){c=1.-exp(-c*1.4);return sqrt(c)*smoothstep(.0,.02,max(c.r,c.g));}`;
// 화면의 한 네모(box)를 덮으며 픽셀마다 시선 방향을 넘긴다
const ray={value:new T.Matrix3},box={value:new T.Vector4(-1,-1,1,1)},RAY=off=>`uniform mat3 ray;uniform vec4 box;out vec3 vD;out vec2 uv2;void main(){uv2=uv;vec2 n=mix(box.xy,box.zw,uv);vD=ray*vec3(n,1.);gl_Position=vec4(${off?'position.xy':'n'},0.,1.);}`;
const GW=1200,GH=800,glowT=board(GW,GH,HALF),glowUse={value:new T.Vector4};
const glowMat=glsl({uniforms:{...sunU,ray,box,E},vertexShader:RAY(1),fragmentShader:NOISE+CORONA+`in vec3 vD;out vec4 o;uniform vec3 E;void main(){vec3 q=E-vD*(dot(E,vD)/dot(vD,vD));float b=length(q);o=vec4(0,0,0,1);if(b>.97&&b<1.42)o.rgb=glow(corona(q/b,max(b,.985)));}`});
const DISC=`in vec3 vD;in vec2 uv2;out vec4 o;uniform vec3 E;void main(){float A=dot(vD,vD);vec3 q=E-vD*(dot(E,vD)/A);float l=dot(q,q),f=1.-l,k=clamp(.5+f/length(vec2(dFdx(f),dFdy(f))),0.,1.);vec3 c=vec3(0);`;
const sunMat=glsl({...PRE,uniforms:{ray,box,E,V:{value:new T.Matrix3},cap,use:{value:new T.Vector2},map:{value:sunB.texture},glowT:{value:glowT.texture},glowUse},vertexShader:RAY(0),fragmentShader:`uniform mat3 V;uniform vec4 cap;uniform vec4 glowUse;uniform vec2 use;uniform sampler2D map,glowT;`+DISC+`
 if(k<1.)c=texture(glowT,min(uv2*glowUse.xy,glowUse.zw)).rgb;if(k>0.){vec3 s=(q-vD*sqrt(max(f,0.)/A))*V;c=mix(c,texture(map,(s.xy*inversesqrt(1.+s.z)-cap.xy)/cap.zw*use).rgb,k);}o=vec4(c,k);}`});
// 멀리서는 별 하나로 보인다
const starMat=glsl({...PRE,uniforms:{...sunU,ray,box,E,far:{value:0}},vertexShader:RAY(0),fragmentShader:NOISE+CORONA+`uniform float far;`+DISC+`
 if(k<1.){float b=sqrt(l),r=b*10./far;vec3 h=vec3(1.,.93,.80)*1.05/(1.+sq(r/.06))*smoothstep(1.,.05,r)*smoothstep(60.,200.,far);if(b<1.42)h+=corona(q/b,max(b,.985));c=glow(h);}o=vec4(mix(c,vec3(1.,.9594,.8677),k),k);}`});
const sun=new T.Mesh(new T.PlaneGeometry(2,2),sunMat);sun.frustumCulled=false;sun.quaternion.identity();scene.add(sun);
const spinSun=new Q;

await beat();
/* ── 별과 먼지 ── */
{const n=phone()?3200:7000,p=new Float32Array(n*3),c=new Float32Array(n*4);let s=7;const R=()=>(s=(s*16807)%2147483647)/2147483647;const gp=new V3(.35,.8,.48).normalize(),v=new V3;
 for(let i=0;i<n;i++){do{v.set(R()*2-1,R()*2-1,R()*2-1)}while(v.lengthSq()>1||v.lengthSq()<.01);v.normalize();const dust=i>n*.42;if(dust){v.addScaledVector(gp,-v.dot(gp)*(1-.22*R())).normalize()}
  v.multiplyScalar(4000).toArray(p,i*3);const m=Math.pow(R(),dust?9:5.5),t=R();c.set([mix(1,.78,t*t),mix(.9,.88,t),mix(.76,1,t),dust?.17+m*.7:.3+m*.95],i*4);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('c',new T.BufferAttribute(c,4));
 var stars=new T.Points(g,glsl({...PRE,uniforms:{dpr:{value:1}},vertexShader:'in vec4 c;out vec4 vC;uniform float dpr;void main(){vC=c;gl_Position=projectionMatrix*viewMatrix*(modelMatrix*vec4(position,1.));gl_PointSize=(1.1+c.a*c.a*2.6)*dpr;}',fragmentShader:'in vec4 vC;out vec4 o;void main(){float d=length(gl_PointCoord-.5)*2.;o=vec4(vC.rgb*vC.a*smoothstep(1.,.25,d),0.);}'}));stars.frustumCulled=false;stars.renderOrder=-5;scene.add(stars);
 // 먼지 줄기: 폭 1픽셀짜리 선을 네모로 펴서 가장자리를 다듬는다. 행성 뒤로 간 것은 그리지 않는다(hide: 카메라에서 본 공의 가운데와 반지름)
 const k=420,q=new Float32Array(k*12),e=new Float32Array(k*8),ix=[];for(let i=0;i<k;i++){const a=[R(),R(),R()];for(let j=0;j<4;j++){q.set(a,i*12+j*3);e.set([j>>1,j%2*2-1],i*8+j*2)}const o=i*4;ix.push(o,o+1,o+2,o+2,o+1,o+3)}
 const h=new T.BufferGeometry();h.setAttribute('position',new T.BufferAttribute(q,3));h.setAttribute('e',new T.BufferAttribute(e,2));h.setIndex(ix);
 var dust=new T.Mesh(h,glsl({...PRE,side:T.DoubleSide,uniforms:{vel:{value:new V3},pw:{value:0},res:{value:new T.Vector2},hide:{value:[new T.Vector4,new T.Vector4,new T.Vector4]}},vertexShader:`in vec2 e;out float a,s;uniform vec3 vel;uniform float pw;uniform vec2 res;uniform vec4 hide[3];
void main(){vec3 p=mod(position*60.-cameraPosition,60.)-30.;float l=length(p),t=e.x;mat4 M=projectionMatrix*viewMatrix;vec4 A=M*vec4(cameraPosition+p,1.),B=M*vec4(cameraPosition+p-vel,1.);float n=.05;s=e.y;gl_Position=vec4(2,2,2,1);a=0.;if(A.w<n&&B.w<n)return;
 float u=0.,v=1.;if(A.w<n)u=(n-A.w)/(B.w-A.w);if(B.w<n)v=(n-A.w)/(B.w-A.w);vec4 a0=mix(A,B,u),b0=mix(A,B,v);t=mix(u,v,t);vec2 d=(b0.xy/b0.w-a0.xy/a0.w)*res;float m=length(d);d=m>1e-4?d/m:vec2(1,0);
 vec4 P=e.x>.5?b0:a0;gl_Position=vec4(P.xy+vec2(-d.y,d.x)*e.y*2./res*P.w,0.,P.w);a=pw*smoothstep(30.,14.,l)*smoothstep(2.,7.,l)*(1.-t*.9);
 vec3 w=p-vel*t;float D=length(w);w/=D;for(int i=0;i<3;i++){vec4 H=hide[i];float c=dot(H.xyz,w);if(H.w>0.&&c>0.&&c<D&&length(H.xyz-w*c)<H.w)a=0.;}}`,fragmentShader:'in float a,s;out vec4 o;void main(){o=vec4(vec3(1.,.9,.76)*(a*(1.-abs(s))),0.);}'}));dust.frustumCulled=false;dust.renderOrder=3;scene.add(dust)}

await beat();
/* ── 행성 ── */
const AIR={venus:[1,.78,.42],earth:[.22,.5,1],mars:[.62,.36,.2],jupiter:[.20,.15,.10],saturn:[.22,.17,.09],uranus:[.38,.68,.72],neptune:[.18,.42,.86]};
const sphere=new T.SphereGeometry(1,160,100),band=new T.BufferGeometry();
{const n=128,p=new Float32Array((n+1)*6),ix=[];for(let i=0;i<=n;i++){const a=i/n*Math.PI*2;for(const j of[0,1])p.set([Math.cos(a),Math.sin(a),j],i*6+j*3);if(i<n)ix.push(i*2,i*2+1,i*2+2,i*2+2,i*2+1,i*2+3)}band.setAttribute('position',new T.BufferAttribute(p,3));band.setIndex(ix)}
const blank=new T.DataTexture(new Uint8Array([90,90,90,128]),1,1);blank.needsUpdate=true;
const prof=board(4096,1);
const uni=(b,o)=>{const u={map:blank,map2:blank,lut:blank,prof:prof.texture,C:new V3,eye:new V3,eyeG:new V3,air:new V3,pole:new V3(0,1,0),tint:new V3(1,1,1),occ:new T.Vector4(0,0,0,1),r:new T.Vector2,grow:1,rad:b.R,bump:0,rough:0,gain:1,haze:0,kind:0,isEarth:0,thick:.0045,px:1/SIZE.mercury,dim:1,...o};for(const k in u)u[k]={value:u[k]};return u};
B.forEach((b,i)=>{b.user=new Q;b.pos=new V3;if(!i)return;
 b.g=new T.Group;const gas=i>4||i===2,a=new V3(...(AIR[b.id]||[0,0,0]));
 const u=b.u=uni(b,{C:b.pos,air:a,px:1/SIZE[b.id],bump:{mercury:.055,mars:.05,earth:.018}[b.id]||0,kind:{5:1,6:2}[i]||0,isEarth:+(i===3),thick:{venus:.022,earth:.02,mars:.012}[b.id]||.0045,gain:{mercury:1.35,venus:.8,earth:2.1,mars:1.25,jupiter:.8,saturn:.82,uranus:.72,neptune:1.2}[b.id],rough:+(i===1),haze:Math.min(1,a.length())*.09*(gas?.4:1)});
 b.mesh=new T.Mesh(sphere,(i===3?earthMat:gas?gasMat:rockMat)(u));b.mesh.scale.set(b.R,b.R*(i===6?.902:i===5?.935:1),b.R);b.g.add(b.mesh);
 if(AIR[b.id]&&i!==5&&i!==6){b.shell=new T.Mesh(band,shellMat(u));b.shell.renderOrder=-1;b.shell.frustumCulled=false;scene.add(b.shell)}
 if(i===6||i===7){b.ring=new T.Mesh(new T.RingGeometry(1.2,2.3,256,1),ringMat(u,i===7));b.ring.rotation.x=-Math.PI/2;b.ring.scale.setScalar(b.R);b.ring.renderOrder=2;b.g.add(b.ring)}
 b.ready=false;b.g.visible=false;scene.add(b.g)});
// 달과 이오: 무늬는 수성 것을 함께 쓴다
const moon=(R,tint)=>{const u=uni({R},{tint:new V3(...tint),bump:.05,gain:2.2,rough:1}),m=new T.Mesh(sphere,rockMat(u));m.scale.setScalar(R);m.visible=false;m.R=R;m.u=u;u.C.value=m.position;scene.add(m);return m};
const luna=moon(.16,[1.1,1.08,1.05]),io=moon(.17,[1.9,1.45,.62]);

await beat();
/* ── 배치와 카메라 ── */
const REAL=60,tmp=new V3,m4=new T.Matrix4;
const frame=b=>{const a=b.a,s=new V3(-Math.cos(a),0,Math.sin(a)),t=new V3().crossVectors(Y,s);return{s,t}};
B.forEach(b=>{b.dir=new V3(Math.cos(b.a),0,-Math.sin(b.a));b.f=frame(b)});
let W=1,H=1,fov=34;
function fit(){W=innerWidth;H=cv.clientHeight||innerHeight;const m=phone();const tan=Math.tan(fov*Math.PI/360);
 B.slice(0,9).forEach((b,i)=>{const s=m?b.ms*W/H:b.s;b.d=b.R*Math.sqrt(1+1/(2*s*tan)**2);b.sx=m?b.mx*1:b.x;b.sy=m?b.my:b.y;
  const ph=b.ph*Math.PI/180,el=b.el*Math.PI/180;b.off=new V3().addScaledVector(b.f.s,Math.cos(ph)*Math.cos(el)).addScaledVector(b.f.t,Math.sin(ph)*Math.cos(el)).addScaledVector(Y,Math.sin(el));
  if(!i)b.off.set(1,.06,.12).normalize();b.off.multiplyScalar(b.d);
  if(b.pole.join){const c=b.pole;b.pq=new Q().setFromUnitVectors(Y,new V3().addScaledVector(b.f.s,c[0]).addScaledVector(b.f.t,c[1]).addScaledVector(Y,c[2]).normalize());
   const o=b.off.clone().normalize().applyQuaternion(b.pq.clone().invert());b.yaw0=Math.atan2(o.x,o.z)-Math.atan2(Math.cos((b.lon||0)*Math.PI/180),-Math.sin((b.lon||0)*Math.PI/180))}});
 // 마지막 자리: 해왕성을 지나 태양을 돌아본다
 const n=B[N],e=n.dir.clone().multiplyScalar(m?22:20).addScaledVector(n.f.t,m?3.2:5.4).addScaledVector(Y,-1.2);B[9]={R:0,off:e,sx:m?-.2:-.12,sy:m?.3:.2,pos:n.pos};
 dpr=Math.min(devicePixelRatio||1,1.75,Math.sqrt(10.4e6/(W*H)))*q;gl.setPixelRatio(dpr);gl.setSize(W,H,false);stars.material.uniforms.dpr.value=Math.max(1,dpr);cam.aspect=W/H;layout();dirty=true}
let dpr=1,q=1,dirty=true;
const look=(from,to)=>new Q().setFromRotationMatrix(m4.lookAt(from,to,Y));
const cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
const ORI=new V3;
function place(u,m){B.forEach((b,i)=>{if(i<9)b.pos.copy(b.dir).multiplyScalar(mix(b.r,b.au*REAL,m))});
 const S=B.map(b=>b.pos.clone().add(b.off)),i=Math.min(8,Math.floor(u)),f=u-i,j=i+1,e=mix(ss(.14,.86,f),f,i<8?m:0);
 const a=S[Math.max(0,i-1)],b=S[i],c=S[j],d=S[Math.min(9,j+1)];const lin=b.clone().lerp(c,e);
 const cur=i&&i<8?new V3(cr(a.x,b.x,c.x,d.x,e),cr(a.y,b.y,c.y,d.y,e),cr(a.z,b.z,c.z,d.z,e)):lin.clone();cam.position.copy(cur.lerp(lin,m));
 const len=b.distanceTo(c);const w=mix(ss(.1,.52,e),ss(0,Math.min(.75,26/len),f),i<8?m:0);
 const q0=look(cam.position,B[i].pos),q1=look(cam.position,j===9?ORI:B[j].pos);cam.quaternion.copy(q0.slerp(q1,w));
 const sx=mix(B[i].sx,B[j].sx,w)*(1-ex),sy=mix(B[i].sy,B[j].sy,w)*(1-ex)+(phone()?.06*ex:.03*ex);
 if(ex>0){const b=B[sel],k=(phone()?.4*W/H:.34)*(sel===6?.62:1),D=b.R*Math.sqrt(1+1/(2*k*Math.tan(fov*Math.PI/360))**2)*(1-.45*exIn),v=cam.position.clone().sub(b.pos),l=v.length();cam.position.copy(b.pos).addScaledVector(v,mix(l,Math.max(b.R*1.3,D),ex)/l)}
 cam.setViewOffset(W,H,-sx*W,sy*H,W,H);cam.updateMatrixWorld()}

/* ── 진행 상태 ── */
let mode=0,m=0,pos=0,u=0,tw=null,mt=null,ex=0,exOn=false,exIn=0,here=-1,spin=0,sel=0;
const SEG=.62,vh=()=>$('#ruler').ownerDocument.documentElement.clientHeight;
const toPos=(u,md)=>u>=8?(md?B[8].au:8*SEG)+(u-8):md?mix(B[u|0].au,B[(u|0)+1].au,u%1):u*SEG;
const toU=(p,md)=>{const end=md?B[8].au:8*SEG;if(p>=end)return Math.min(9,8+(p-end));if(!md)return Math.max(0,p/SEG);let i=0;while(p>B[i+1].au)i++;return i+Math.max(0,p-B[i].au)/(B[i+1].au-B[i].au)};
const layout=()=>{$('#track').style.height=(mode?B[8].au:8*SEG)*vh()+vh()+'px'};
const sp=()=>scrollY/vh();let seen=vh(),lastY=scrollY,held=null;
function go(i){i=clamp(i,0,9);if(exOn)examine(false);const t=toPos(i,mode);scrollTo({top:Math.ceil(t*vh()),behavior:'instant'});if(still){pos=t;tw=null}else tw={a:u,b:i,t:performance.now(),d:Math.min(3200,1300+Math.abs(i-u)*330)};dirty=true}
const io2=x=>x<.5?4*x*x*x:1-(2-2*x)**3/2;
function setMode(on){const k=tw?tw.b:clamp(Math.round(toU(sp(),mode)),0,9);mode=+on;root.classList.toggle('real',on);layout();pos=toPos(k,mode);scrollTo({top:Math.ceil(pos*vh()),behavior:'instant'});y0=scrollY;tw=still?null:{a:u,b:k,t:performance.now(),d:900};if(still)m=mode;else mt={a:m,b:mode,t:performance.now()};
 $('#say').textContent=on?'실제 거리 비율입니다. 화면 한 장을 내리면 1억 5천만 km를 이동합니다.':'행성 사이 거리를 줄여서 봅니다.';dirty=true}
$('#real').checked=false;$('#real').onchange=e=>setMode(e.target.checked);

/* ── 자: 이름은 고르게, 눈금은 실제 자리로 ── */
const nav=$('#stops'),svg=$('#fan');nav.innerHTML=B.slice(0,9).map((b,i)=>`<button type="button" data-i="${i}">${b.ko}</button>`).join('');
nav.onclick=e=>{const b=e.target.closest('button');if(b)go(+b.dataset.i)};
svg.innerHTML='<path class="base"/><path class="gone"/>'+B.slice(0,9).map(()=>'<path class="tie"/>').join('')+'<circle class="halo" r="9"/><circle class="dot" r="3.5"/>';
const P=[...svg.children],btn=$$('#stops button');let xs=[];
const measure=()=>{const l=svg.getBoundingClientRect().left;xs=btn.map(b=>{const r=b.getBoundingClientRect();return r.left+r.width/2-l})};
function ruler(){const tr=B.slice(0,9).map((b,i)=>mix(xs[i],mix(xs[0],xs[8],b.au/B[8].au),m)),k=Math.min(u,8),i=Math.min(7,k|0),x=mix(tr[i],tr[i+1],k-i),y=8;
 attr(P[0],'d',`M${xs[0]} ${y}H${xs[8]}`);attr(P[1],'d',`M${xs[0]} ${y}H${x}`);tr.forEach((t,n)=>attr(P[2+n],'d',`M${t} ${y-3}V${y+3}C${t} ${y+16} ${xs[n]} ${y+10} ${xs[n]} ${y+26}`));for(const c of[P[11],P[12]]){attr(c,'cx',x);attr(c,'cy',y)}}

/* ── 글 ── */
const timeE=$('#time'),kmE=$('#km'),gap=$('#gap'),gapE=['#gapname','#gapkm','#gapn'].map($),stops=$$('.stop').map(s=>({s,h:s.querySelector('.name'),t:s.querySelector('.fact')}));
function words(){
 const d=u<8?mix(B[u|0].au,B[(u|0)+1].au,m>.5?u%1:ss(.14,.86,u%1)):B[8].au,km=d*AU;
 text(timeE,dur(km/LIGHT));text(kmE,dist(km));
 const n=clamp(Math.round(u),0,9),tight=phone()||H<=760;let shown=false; // tight: 글 바로 아래에 빛 시간이 있어 조금만 내려온다
 stops.forEach((o,i)=>{const seg=i<8?B[i+1].au-B[i].au:1,bk=i?B[i].au-B[i-1].au:1;let k=u-i;if(m>.5)k=k>0?k*seg/Math.min(seg,.62):k*bk/Math.min(bk,.62);const v=m>.5?1-ss(.1,.24,Math.abs(k)):1-ss(.3,.5,Math.abs(k)),vis=v>.01&&ex<.98;
  o.s.classList.toggle('on',vis);if(vis){shown=true;const sh=still?0:k;css(o.h,'opacity',v*(1-ex));css(o.t,'opacity',v*(1-ex));css(o.h,'transform',`translate3d(${-sh*16}vw,0,0)`);css(o.t,'transform',`translate3d(0,${sh<0&&tight?-sh*20+'px':-sh*9+'vh'},0)`)}});
 const nx=Math.min(8,Math.floor(u)+1),on=m>.5&&!shown&&!exOn&&u<8;gap.classList.toggle('on',on);if(on){const left=B[nx].au-d;[B[nx].ko+'까지',dist(left*AU),`화면 ${left.toFixed(1)}장을 더 내려야 도착합니다.`].forEach((t,i)=>text(gapE[i],t))}
 root.classList.toggle('end',u>8.35);
 // 글이 머리 밑으로 들어올 때만 머리 뒤를 막는다
 root.classList.toggle('over',u>8.35&&Math.min($('#lh').getBoundingClientRect().top,$('#light table').getBoundingClientRect().top)<$('header').offsetHeight+36);
 if(n!==here){here=n;sel=Math.min(n,8);btn.forEach((b,i)=>i===n?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));
  cv.setAttribute('aria-label',n>8?'해왕성 너머에서 돌아본 작은 태양':`${josa(B[n].ko,'을','를')} 가까이에서 바라본 모습`);$('#prev').disabled=n===0;$('#next').disabled=n===9}}

/* ── 돌려 보기 ── */
const panel=$('#panel');let from=null;
function examine(on){if(on===exOn)return;if(on&&tw)go(sel);const f=document.activeElement,back=f===document.body||panel.contains(f);exOn=on;$('#light').inert=on;root.classList.toggle('exam',on);panel.hidden=!on;if(still)ex=+on;
 if(on){from=f;const b=B[sel];setZoom(0);$('#pname').textContent=b.ko;$('#pdia').textContent=b.dia;$('#pday').textContent=b.day;$('#pyear').textContent=b.year;panel.querySelector('.pad button').focus({preventScroll:true});y0=scrollY}else{if(back&&from){stops[sel].s.classList.add('on');from.focus({preventScroll:true})}from=null}dirty=true}
const setZoom=z=>{zoom=clamp(z,-1,1);$('#in').setAttribute('aria-disabled',zoom===1);$('#out').setAttribute('aria-disabled',zoom===-1);dirty=true};$('.skip').addEventListener('click',()=>{if(!dead)examine(false)});
let zoom=0,y0=0;$$('.turn').forEach(b=>b.onclick=()=>examine(true));$('#close').onclick=()=>examine(false);
$$('[data-turn]').forEach(b=>b.onclick=()=>{const[x,y]=b.dataset.turn.split(',');rot(+x,+y)});$('#in').onclick=()=>setZoom(zoom+.25);$('#out').onclick=()=>setZoom(zoom-.25);
const vel=[0,0];
function rot(dx,dy){const b=B[sel],up=Y.clone().applyQuaternion(cam.quaternion),rt=new V3(1,0,0).applyQuaternion(cam.quaternion);b.user.premultiply(new Q().setFromAxisAngle(up,dx)).premultiply(new Q().setFromAxisAngle(rt,dy)).normalize();dirty=true}
let drag=null;cv.addEventListener('pointerdown',e=>{if(e.button||u>8.4)return;drag=[e.clientX,e.clientY];vel[0]=vel[1]=0;cv.setPointerCapture(e.pointerId);root.classList.add('grab')});
cv.addEventListener('pointermove',e=>{if(!drag)return;const k=3.2/Math.min(W,H*1.2),dx=(e.clientX-drag[0])*k,dy=(e.clientY-drag[1])*k;drag=[e.clientX,e.clientY];rot(dx,dy);vel[0]=dx;vel[1]=dy});
const drop=()=>{drag=null;root.classList.remove('grab')};cv.addEventListener('pointerup',drop);cv.addEventListener('pointercancel',drop);
function facing(){const b=B[sel],v=cam.position.clone().sub(b.pos).normalize().applyQuaternion((sel?b.mesh.getWorldQuaternion(new Q):spinSun.clone()).invert());const lo=Math.round(Math.atan2(-v.z,v.x)*180/Math.PI),la=Math.round(Math.asin(clamp(v.y,-1,1))*180/Math.PI);return`${lo<0?'서경':'동경'} ${Math.abs(lo)}°, ${la<0?'남위':'북위'} ${Math.abs(la)}°`}

addEventListener('keydown',e=>{if(dead||e.altKey||e.metaKey||e.ctrlKey||e.target.matches('input:not([type=checkbox])'))return;const k=e.key;
 if(exOn){const t={ArrowLeft:[-.16,0],ArrowRight:[.16,0],ArrowUp:[0,-.16],ArrowDown:[0,.16]}[k];if(t){e.preventDefault();rot(...t)}else if(k==='Escape')examine(false);else if(k==='+'||k==='=')$('#in').click();else if(k==='-')$('#out').click();return}
 const cur=tw?tw.b:u;if(k==='ArrowRight'){e.preventDefault();go(Math.floor(cur+.05)+1)}else if(k==='ArrowLeft'){e.preventDefault();go(Math.ceil(cur-.05)-1)}});
$('#prev').onclick=()=>go(Math.ceil((tw?tw.b:u)-.05)-1);$('#next').onclick=()=>go(Math.floor((tw?tw.b:u)+.05)+1);$$('[data-go]').forEach(b=>b.onclick=()=>go(+b.dataset.go));
addEventListener('scroll',()=>{if(dead)return;dirty=true;if(exOn&&Math.abs(scrollY-y0)>60)examine(false);if(tw&&Math.abs(sp()-toPos(tw.b,mode))>.04)tw=null},{passive:true});
// 창이 바뀌면 화면 한 장의 길이도 바뀐다. 휴대폰을 돌리면 브라우저가 먼저 스크롤을 옮기기도 해서 마지막 프레임의 자리를 쓴다. 지나온 거리와 돌려 보기는 그대로 둔다
addEventListener('resize',()=>{if(dead)return;const o=seen,y=lastY,end=$('#track').offsetHeight,p=held&&held.y===y?held.p:y/o;seen=vh();fit();measure();
 if(seen!==o){scrollTo({top:y<end?Math.ceil(p*seen-.01):y-end+$('#track').offsetHeight,behavior:'instant'});y0=lastY=scrollY;held=y<end?{y:lastY,p}:null}});

/* ── 매 프레임 ── */
const lp=new V3,lastC=new V3,tv=new V3,inv=new T.Matrix4,ndc=new V3,e1=new V3,e2=new V3,e3=new V3,mf=new T.Matrix4,q1=new Q;let last=0,slow=0,cnt=0,focal=1;
// 공(가운데 c, 반지름 r)이 화면에서 차지하는 네모. 카메라가 공 안에 있으면 화면 전체, 안 보이면 null
const span=(x,z,r,k,o)=>{const l=Math.hypot(x,z);if(l<=r)return[-1,1];const a=Math.atan2(x,z),w=Math.asin(r/l),f=t=>clamp(t<=-1.57?-9:t>=1.57?9:k*Math.tan(t)-o,-1,1);return[f(a-w),f(a+w)]};
const rect=(c,r)=>{const P=cam.projectionMatrix.elements,v=tv.copy(c).applyMatrix4(cam.matrixWorldInverse),[x0,x1]=span(v.x,-v.z,r,P[0],P[8]),[y0,y1]=span(v.y,-v.z,r,P[5],P[9]);return x1-x0>1e-4&&y1-y0>1e-4?[x0,y0,x1,y1]:null};
// 공의 겉보기 반지름(캔버스 픽셀)
const disc=(c,r)=>{const d=cam.position.distanceTo(c);return focal*r/Math.sqrt(Math.max(d*d-r*r,1e-6))};
function rays(){const P=cam.projectionMatrix.elements,M=cam.matrixWorld.elements,x=1/P[0],y=1/P[5],a=P[8]*x,b=P[9]*y;ray.value.set(M[0]*x,M[4]*y,M[0]*a+M[4]*b-M[8],M[1]*x,M[5]*y,M[1]*a+M[5]*b-M[9],M[2]*x,M[6]*y,M[2]*a+M[6]*b-M[10])}
// 화면에 드는 태양 표면만 지도로 편다: 화면 테두리와 태양 둘레를 훑어 필요한 네모를 찾는다
function surface(R){const d=cam.position.length()/10,lim=Math.sqrt(1-1/d);e3.copy(cam.position).normalize();e1.setFromMatrixColumn(cam.matrixWorld,0).addScaledVector(e3,-e1.dot(e3)).normalize();e2.crossVectors(e3,e1);
 let x0=9,y0=9,x1=-9,y1=-9;const put=(x,y)=>{x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)},on=v=>{ndc.copy(v).project(cam);return Math.abs(ndc.x)<=1&&Math.abs(ndc.y)<=1&&ndc.z<1},O=cam.position,r=ray.value.elements;
 if(on(tv.copy(e3).multiplyScalar(10)))put(0,0);
 // 둘레는 화면 안에 든 점의 양옆까지 넣는다(테두리에서는 지도가 많이 늘어나 조금만 모자라도 빈다)
 for(let i=0,s=Math.sqrt(1-1/d/d),o=[];i<98;i++){const a=i/48*Math.PI,x=Math.cos(a),y=Math.sin(a);tv.copy(e3).multiplyScalar(1/d).addScaledVector(e1,x*s).addScaledVector(e2,y*s).multiplyScalar(10);o[i]=on(tv);if(i>1&&(o[i-2]||o[i-1]||o[i])){const b=a-Math.PI/48;put(Math.cos(b)*lim,Math.sin(b)*lim)}}
 for(let i=0;i<64;i++){const t=(i%16)/8-1,s=i>>4,x=s===0?t:s===1?1:s===2?-t:-1,y=s===0?-1:s===1?t:s===2?1:-t;tv.set(r[0]*x+r[3]*y+r[6],r[1]*x+r[4]*y+r[7],r[2]*x+r[5]*y+r[8]);const A=tv.lengthSq(),b=tv.dot(O),k=b*b-A*(O.lengthSq()-100);if(k<0||b>0)continue;tv.multiplyScalar((-b-Math.sqrt(k))/A).add(O).multiplyScalar(.1);const z=tv.dot(e3),n=1/Math.sqrt(1+z);put(tv.dot(e1)*n,tv.dot(e2)*n)}
 if(x1<=x0||y1<=y0)return false;const p=.012;x0-=p;y0-=p;x1+=p;y1+=p;const w=x1-x0,h=y1-y0;
 E.value.copy(O).multiplyScalar(.1);sunBMat.uniforms.far.value=d;sunMat.uniforms.V.value.set(e1.x,e2.x,e3.x,e1.y,e2.y,e3.y,e1.z,e2.z,e3.z);q1.copy(spinSun).invert();mf.makeBasis(e1,e2,e3);F.value.setFromMatrix4(mf.premultiply(inv.makeRotationFromQuaternion(q1)));
 // 가장 잔 알갱이는 1라디안에 215개. 작게 보일 때는 화면 픽셀보다 촘촘할 까닭이 없다
 const N=Math.min(GRAIN*DENSE,disc(sun.position,10)*1.5,MB/Math.max(w,h)),bw=Math.ceil(w*N),bh=Math.ceil(h*N),n=N/4,aw=Math.min(MA,Math.ceil(w*n)+3),ah=Math.min(MA,Math.ceil(h*n)+3),pw=(aw-w*n)/2/n,ph=(ah-h*n)/2/n;
 cap.value.set(x0,y0,w,h);capA.value.set(x0-pw,y0-ph,aw/n,ah/n);useA.value.set(pw*n/MA,ph*n/MA,w*n/MA,h*n/MA);sunMat.uniforms.use.value.set(bw/MB,bh/MB);
 fill(sunAMat,sunA,aw,ah);fill(sunBMat,sunB,bw,bh);return true}
let DENSE=2.5;
function paint(dt,all){spun=spin;since=0;pace=0;
 place(u,m);focal=H*dpr/2/Math.tan(fov*Math.PI/360);
 B.forEach((b,i)=>{if(i>8)return;if(Math.abs(u-i)>.75&&!still)b.user.slerp(new Q,.06);const g=b.user.clone();
  if(!i){spinSun.copy(g).multiply(b.pq);return}
  g.multiply(b.pq);b.g.position.copy(b.pos);b.g.quaternion.copy(g);b.u.pole.value.copy(Y).applyQuaternion(g);b.mesh.rotation.y=b.yaw0+spin*({2:-.4,5:2.2,6:2}[i]||1);const gr=i===8&&u>8?1:Math.max(m,1-ss(.72,.96,Math.abs(i-u)));b.g.visible=b.ready&&gr>.01;b.g.scale.setScalar(gr);b.u.rad.value=b.R*gr;
  if(b.shell){b.shell.visible=b.g.visible;const D=cam.position.distanceTo(b.pos),R=b.R*gr,out=k=>{const r=k*R;return r/Math.sqrt(Math.max(1-r*r/(D*D),.01))};b.u.r.value.set(out(.985),out(Math.min(1.17,1+b.u.thick.value*6))*1.0004)}});
 const e=B[3],j=B[5],f=B[3].f;luna.position.copy(e.pos).addScaledVector(f.s,1.5).addScaledVector(f.t,-3.0).addScaledVector(Y,1.7);luna.visible=e.g.visible&&B[1].ready;
 const L=j.pos.clone().negate().normalize(),n=j.off.clone().normalize().addScaledVector(L,.75).addScaledVector(Y,.42).normalize();io.position.copy(j.pos).addScaledVector(n,j.R).addScaledVector(L,.6);io.visible=j.g.visible&&B[1].ready;j.u.occ.value.set(...io.position.toArray(),io.R);
 stars.position.copy(cam.position);scene.updateMatrixWorld();
 // 가장자리를 다듬을 자리(2픽셀)만큼 공을 키우고, 공의 좌표로 본 카메라를 넘긴다
 const near=[];const body=(o,m,c,R)=>{const px=disc(c,R);pace=Math.max(pace,px*(o.kind?.value?2.2:1));o.grow.value=1+2/px+3e-4;o.dim.value=Math.min(1,3.14*px*px);o.eye.value.copy(cam.position).applyMatrix4(inv.copy(m.matrixWorld).invert());near.push([c,R,cam.position.distanceTo(c)])};
 B.forEach((b,i)=>{if(!i||i>8||!b.g.visible)return;const R=b.u.rad.value;body(b.u,b.mesh,b.pos,R);if(b.ring)b.u.eyeG.value.copy(cam.position).applyMatrix4(inv.copy(b.g.matrixWorld).invert()).divide(b.mesh.scale)});
 for(const k of[luna,io])if(k.visible)body(k.u,k,k.position,k.R);
 // 태양: 가까우면 표면 지도와 코로나 판, 멀면 별빛 하나
 const D=cam.position.length(),far=D>=143,seen=rect(sun.position,far?Math.max(14,D*.42):14);sun.visible=!!seen;
 if(seen){rays();box.value.set(...seen);E.value.copy(cam.position).multiplyScalar(.1);sun.material=far?starMat:sunMat;
  if(far)starMat.uniforms.far.value=D*.42;else{surface();const w=(seen[2]-seen[0])/2*W*dpr,h=(seen[3]-seen[1])/2*H*dpr,s=Math.max(1,disc(sun.position,10)/GLOW,w/GW,h/GH),a=Math.ceil(w/s),b=Math.ceil(h/s);glowUse.value.set(a/GW,b/GH,(a-.5)/GW,(b-.5)/GH);fill(glowMat,glowT,a,b)}near.push([sun.position,10,D])}
 lp.copy(cam.position).sub(lastC);lastC.copy(cam.position);const v=Math.min(lp.length(),14),du=dust.material.uniforms;if(lp.length()>0)du.vel.value.copy(lp).setLength(Math.max(.001,v*1.6));du.pw.value=still?0:clamp(v/.9)*.34;dust.visible=du.pw.value>.004;
 if(dust.visible){near.sort((a,b)=>a[2]-b[2]);du.res.value.set(W*dpr,H*dpr);du.hide.value.forEach((h,i)=>near[i]?h.set(...tv.copy(near[i][0]).sub(cam.position).toArray(),near[i][1]):h.set(0,0,0,0))}
 gl.render(scene,cam);if(!all)return;ruler();words();if(exOn){const t=facing();if($('#face').textContent!==t)$('#face').textContent=t}}
let GLOW=400;

/* ── 굽기 ──
   무늬 하나를 한 번에 구우면 그동안 화면이 선다. 가로로 썰어 장마다 한 조각씩 굽고, 그래픽 칩이 앞 조각을 끝낸 뒤에 다음 조각을 준다 */
const G=gl.getContext(),COST={mercury:6,venus:4,earth:6,mars:6,jupiter:6,saturn:3,uranus:3,neptune:4},shelf=[],later=[],tiny=board(4,4);let fence=null,dose=1.5,baked=false,moving=false;
const mold=(i,pass,mask)=>{const id=B[i].id,w=SIZE[id],rt=board(w,w/2,{minFilter:T.LinearMipmapLinearFilter,wrapS:T.RepeatWrapping,anisotropy:8});
 const m=glsl({uniforms:{mask:{value:mask}},vertexShader:FLAT,fragmentShader:(pass?'#define SKY\n':'')+HEAD+BAKE[id]+`void main(){float t=(1.-uv2.y)*PI,a=uv2.x*2.*PI;vec3 p=vec3(-cos(a)*sin(t),cos(t),sin(a)*sin(t));vec4 c=bake(p,uv2.y*180.-90.,uv2.x*360.-180.);o=${pass?'c':'vec4(sqrt(clamp(c.rgb,0.,1.)),clamp(c.a,0.,1.))'};}`});
 const j={i,rt,m,y:0,h:w/2,row:w*COST[id]/1e6,ok:false,key:pass?'map2':'map'};prep(m).then(()=>later.push(()=>{fill(m,tiny);j.ok=true}));shelf.push(j)};
// 셰이더를 미리 컴파일하고, 처음 쓸 때 묻는 것도 미리 물어 둔다
const prep=async m=>{quad.material=m;await gl.compileAsync(qs,qc);const p=gl.properties.get(m).currentProgram;p.getUniforms();p.getAttributes()};
// 앞에 준 일이 끝났을 때만 다음 일을 하나 준다. 움직이는 동안은 조각을 작게 썬다
function stoke(){if(fence){if(G.getSyncParameter(fence,G.SYNC_STATUS)!==G.SIGNALED){dose=Math.max(1.5,dose*.8);return}G.deleteSync(fence);fence=null;dose=Math.min(moving?2.5:6,dose*1.2)}
 if(later.length){later.shift()();dirty=true}else if(!slice())return;
 fence=G.fenceSync(G.SYNC_GPU_COMMANDS_COMPLETE,0);G.flush()}
function slice(){const to=tw?tw.b:u,j=shelf.filter(j=>j.ok).sort((a,b)=>Math.abs(a.i-to)-Math.abs(b.i-to))[0];if(!j)return false;
 const n=Math.min(j.h-j.y,Math.max(8,Math.round(dose/j.row))),t=j.rt.texture;j.rt.scissorTest=true;j.rt.scissor.set(0,j.y,j.rt.width,n);j.y+=n;if(j.y===j.h)t.generateMipmaps=true;fill(j.m,j.rt);
 if(j.y===j.h){shelf.splice(shelf.indexOf(j),1);j.m.dispose();const b=B[j.i];b.u[j.key].value=t;if(j.i===1)luna.u.map.value=io.u.map.value=t;
  if(!shelf.some(k=>k.i===j.i)){b.ready=true;dirty=true;const k=j.m.uniforms.mask.value;if(k!==blank)k.dispose()}if(!shelf.length&&poured){baked=true;root.dataset.ready='1'}}return true}
let poured=false;

let spun=0,since=0,pace=0;const I0=new Q;
function frameLoop(now){requestAnimationFrame(frameLoop);lastY=scrollY;if(dead||document.hidden)return;const dt=Math.min(.05,(now-last)/1000||.016);last=now;stoke();
 if(still){if(!dirty)return;dirty=false;pos=sp();const r=toU(pos,mode);u=mode?r:Math.round(r);m=mode;ex=+exOn;exIn=zoom;paint(0,true);return}
 const was=[u,m,ex,exIn];let go=dirty||!!drag;dirty=false;
 if(mt){const t=clamp((now-mt.t)/1500);m=mix(mt.a,mt.b,io2(t));if(t===1)mt=null}
 if(tw){const t=clamp((now-tw.t)/tw.d);u=mix(tw.a,tw.b,io2(t));pos=toPos(u,mode);if(t===1)tw=null}
 else{pos+=(sp()-pos)*(1-Math.exp(-dt*7));if(Math.abs(sp()-pos)<2e-4)pos=sp();u=toU(pos,mode)}
 ex+=((exOn?1:0)-ex)*(1-Math.exp(-dt*5));if(Math.abs(+exOn-ex)<2e-4)ex=+exOn;exIn+=((zoom)-exIn)*(1-Math.exp(-dt*7));if(Math.abs(zoom-exIn)<2e-4)exIn=zoom;
 if(!drag&&(Math.abs(vel[0])+Math.abs(vel[1])>1e-4)){rot(vel[0],vel[1]);vel[0]*=.94;vel[1]*=.94;go=true}
 if(!exOn&&!drag)spin+=dt*.008;sunU.time.value+=dt;since+=dt;
 // 움직이는 동안은 매 장 그린다. 가만히 볼 때는 무늬가 4분의 1픽셀을 옮겨 갔을 때, 태양은 1초에 서른 번 다시 그린다
 moving=!!drag||u!==was[0]||m!==was[1]||ex!==was[2]||exIn!==was[3]||lp.lengthSq()>0;
 if(go||dirty||moving||B.some((b,i)=>b.user&&Math.abs(u-i)>.75&&b.user.w<1-1e-9))paint(dt,true);
 else if(sun.visible&&since>.03||Math.abs(spin-spun)*pace>.25)paint(dt,false);
 // 느린 기기에서는 해상도를 낮춘다
 if(document.hasFocus()&&baked){slow=mix(slow,dt,.05);if(++cnt>90&&slow>.022&&q>.55){q*=.8;cnt=0;fit()}}}
{const h=B.findIndex(b=>b.id===location.hash.slice(1));fit();if(h>0){u=h;pos=toPos(h,0);scrollTo({top:Math.ceil(pos*vh()),behavior:'instant'})}else{pos=sp();u=toU(pos,0)}}
measure();document.fonts?.ready.then(()=>{measure();dirty=true});
const mask=load('img/earth-mask.webp');
// 첫 화면에 쓰는 것만 먼저 준비하고 켠다. 목성부터는 태양이 별 하나로 보인다
const sunny=[()=>fill(sunAMat,sunA,4,4),()=>fill(sunBMat,sunB,4,4),()=>fill(glowMat,glowT,4,4),()=>dab(sun)],starry=[()=>dab(sun,starMat)],out=u>4.5;
await Promise.all([sunAMat,sunBMat,glowMat,sunMat,starMat,stars.material,dust.material].map(prep));
for(const f of[...(out?starry:sunny),()=>dab(stars),()=>dab(dust)]){f();G.flush();await beat()}
root.classList.add('lit');requestAnimationFrame(frameLoop);await beat();
const kinds=[B[1].mesh,B[2].mesh,B[3].mesh,B[2].shell,B[6].ring,B[7].ring];await gl.compileAsync(scene,cam);await Promise.all([profMat,lutMat,...kinds.map(o=>o.material)].map(prep));
// 조회표와 고리 결은 한 번만 만든다
later.push(()=>fill(profMat,prof),()=>B.forEach((b,i)=>{if(!b.u||i===1||i===4)return;const t=board(256,i===3?2:128,HALF),l=lutMat.uniforms;l.gain.value=b.u.gain.value;l.haze.value=b.u.haze.value;l.earth.value=+(i===3);fill(lutMat,t);b.u.lut.value=t.texture}),...kinds.map(o=>()=>dab(o)),...(out?sunny:starry));
const first=clamp(Math.round(u),0,8);for(const i of[1,2,3,4,5,6,7,8].sort((a,b)=>Math.abs(a-first)-Math.abs(b-first))){if(i===3){const k=await mask||blank;mold(3,0,k);mold(3,1,k)}else mold(i,0,blank);await beat()}
poured=true}
