const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],root=document.documentElement;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,small=()=>innerWidth<=760;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)},rad=Math.PI/180;

/* ── 견본 날씨 ───────────────────────────────────────────── */
// 하루의 모양: 세 시간마다의 구름양과 시간당 강수량(mm), 습도
const K={clear:{n:'맑음',c:[.08,.1,.14,.2,.26,.24,.16,.1],r:0,h:46},fair:{n:'구름 조금',c:[.2,.22,.28,.34,.38,.38,.36,.26],r:0,h:52},cloudy:{n:'구름 많음',c:[.5,.56,.62,.66,.7,.66,.6,.52],r:0,h:62},grey:{n:'흐림',c:[.8,.86,.92,.96,.94,.92,.9,.84],r:0,h:70},
rain:{n:'비',c:[.8,.92,1,1,1,1,.96,.86],r:[0,.8,2.4,3.6,4.2,3,1.4,0],h:86},late:{n:'오후 비',c:[.3,.36,.5,.72,.92,1,.96,.7],r:[0,0,0,0,1.2,3.4,2.2,.2],h:74},storm:{n:'천둥비',c:[.4,.42,.46,.58,.82,1,.88,.55],r:[0,0,0,0,2,9,4,0],h:80,z:1},snow:{n:'눈',c:[.9,.96,1,1,1,.96,.92,.86],r:[.6,1,1.4,1.6,1.2,1,.8,.3],h:82},flurry:{n:'한때 눈',c:[.4,.5,.7,.9,.92,.7,.42,.3],r:[0,0,.4,1,.8,.1,0,0],h:72}};
// 최저, 최고, 바람(m/s), 풍향(불어오는 쪽)
const C=[
['서울',37.57,126.98,9,'Asia/Seoul',1,.5,['fair',4,14,3.2,285],['clear',3,15,2.4,300],['cloudy',6,13,3.8,250],['clear',5,17,2.1,270],['late',8,15,4.6,200],['grey',7,11,4.2,40],['fair',4,13,3.6,310]],
['제주',33.5,126.53,9,'Asia/Seoul',1.5,.2,['rain',10,14,8.4,155],['grey',9,13,7.2,340],['fair',8,15,5.1,320],['clear',8,17,3.4,300],['late',11,16,6.8,170],['rain',11,14,9.1,150],['cloudy',9,14,6.2,350]],
['삿포로',43.06,141.35,9,'Asia/Tokyo',1.8,.8,['snow',-4,1,3.9,320],['flurry',-5,2,4.4,310],['clear',-7,3,2.2,290],['fair',-3,5,3.1,240],['snow',-2,2,5.3,330],['snow',-5,0,4.8,320],['cloudy',-4,3,3.3,300]],
['방콕',13.75,100.5,7,'Asia/Bangkok',.35,.1,['storm',27,34,2.8,195],['storm',27,34,3,200],['fair',27,35,2.4,180],['fair',28,36,2.6,190],['storm',27,33,3.4,210],['cloudy',26,33,2.7,200],['clear',27,35,2.2,170]],
['리스본',38.72,-9.14,0,'Europe/Lisbon',.9,.35,['clear',10,19,4.8,330],['fair',11,18,5.6,320],['fair',11,17,6.1,310],['rain',12,15,8.2,230],['cloudy',11,16,5.5,280],['clear',9,18,4.1,340],['clear',10,20,3.6,20]],
['레이캬비크',64.15,-21.94,0,'Atlantic/Reykjavik',2.1,.65,['flurry',-3,2,6.8,35],['clear',-6,0,3.2,60],['fair',-4,1,4.5,80],['rain',1,5,10.4,140],['grey',0,4,8.1,160],['flurry',-3,1,7.3,20],['clear',-7,-1,2.9,50]]
].map(([n,lat,lon,tz,zone,ridge,seed,...d])=>({n,lat,lon,tz,zone,ridge,seed,d:d.map(([k,lo,hi,w,dir])=>({...K[k],k,lo,hi,w,dir}))}));
const WD='일월화수목금토',date=i=>new Date(2027,2,14+i);
const S={city:0,day:0,h:17.25,u:'c',w:'ms',a:'walk'},KEY='cumulus-2';
const snap=h=>clamp(Math.round(h*4)/4,0,23.75);// 시각은 슬라이더와 같은 15분 칸에만 놓는다
// 저장값은 칸마다 따로 검사한다. 망가진 칸만 기본값으로 두고 나머지는 되살린다.
try{const o=JSON.parse(localStorage.getItem(KEY))||{},int=(x,n)=>Number.isInteger(x)&&x>=0&&x<n,ok={city:x=>int(x,C.length),day:x=>int(x,7),h:x=>typeof x==='number'&&x>=0&&x<24,u:x=>x==='c'||x==='f',w:x=>x==='ms'||x==='kmh',a:x=>['walk','run','wash','star'].includes(x)};for(const k in ok)if(ok[k](o[k]))S[k]=o[k];S.h=snap(S.h)}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};

function sun(c,day,h){const dec=(-2.7+.394*day)*rad,noon=12+(c.tz*15-c.lon)/15+.155,ha=(h-noon)*15,f=c.lat*rad;const el=Math.asin(Math.sin(f)*Math.sin(dec)+Math.cos(f)*Math.cos(dec)*Math.cos(ha*rad))/rad;
 const H=Math.acos((Math.sin(-.833*rad)-Math.sin(f)*Math.sin(dec))/(Math.cos(f)*Math.cos(dec)))/rad/15;return{el,ha,noon,rise:noon-H,set:noon+H}}
const curve=(a,next,h)=>{if(!a)return 0;const i=Math.floor(h/3),f=(h/3-i),t=f*f*(3-2*f),b=i<7?a[i+1]:(next?next[0]:a[7]);return mix(a[i],b,t)};
function at(c,day,h){const d=c.d[day],nx=c.d[(day+1)%7],s=sun(c,day,h),mx=s.noon+2.3,e=mix(d.lo,d.hi,.36),cs=x=>.5-.5*Math.cos(Math.PI*clamp(x));
 const t=h<s.rise?mix(e,d.lo,cs(h/s.rise)):h<mx?mix(d.lo,d.hi,cs((h-s.rise)/(mx-s.rise))):mix(d.hi,e,cs((h-mx)/(24-mx)));
 const cl=curve(d.c,nx.c,h),pr=curve(d.r,nx.r||[0],h),hum=clamp(d.h+14-26*(t-d.lo)/(d.hi-d.lo)+pr*2,20,99),w=d.w*(.72+.42*Math.max(0,Math.sin((h-6)/24*2*Math.PI+.2)));
 const vp=hum/100*6.105*Math.exp(17.27*t/(237.7+t)),feel=t+.33*vp-.7*w-4,snow=t<2.2&&/snow|flurry/.test(d.k),uv=s.el>0?12.5*Math.sin(s.el*rad)**1.9*(1-.72*cl**2.6):0;
 return{t,feel,cl,pr,hum,w,dir:(d.dir+Math.sin(h/3.7)*14+360)%360,uv,snow,el:s.el,ha:s.ha,noon:s.noon,storm:d.z&&pr>1.5?1:0}}
const cond=a=>a.pr>.15?(a.snow?(a.pr>.9?'눈':'약한 눈'):a.storm?'천둥 치는 비':a.pr>3?'굵은 비':a.pr<1?'약한 비':'비'):a.cl<.28?(a.el<-2?'맑은 밤':'맑음'):a.cl<.52?'구름 조금':a.cl<.78?'구름 많음':'흐림';
const wind=w=>S.w==='ms'?`${w.toFixed(1)}m/s`:`${(w*3.6).toFixed(0)}km/h`;
const T=x=>Math.round(S.u==='f'?x*1.8+32:x),deg=x=>`${T(x)}°`.replace('-','−'),TT=x=>`${T(x)}°`;
const hm=h=>{const m=Math.round(h*60)%1440,H=Math.floor(m/60),M=m%60;return`${H<12?'오전':'오후'} ${H%12||12}시${M?` ${M}분`:''}`},hc=h=>{const m=Math.round(h*60)%1440;return`${Math.floor(m/60)}:${String(m%60).padStart(2,'0')}`};
const DIR=['북','북동','동','남동','남','남서','서','북서'];
const icon=k=>{const cl=(x,y,s,f)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M9 26a7 7 0 0 1 .5-14A10 10 0 0 1 29 13a6.600 6.600 0 0 1 0 13z" fill="${f}"/>`,sn='<circle cx="27" cy="16" r="9" fill="#ffc23d"/>',g='#fff" stroke="currentColor" stroke-width="1.500';
 return`<svg viewBox="0 0 44 44" aria-hidden="true">${k==='clear'?'<circle cx="22" cy="22" r="11" fill="#ffc23d"/>':''}${/fair|late|storm|flurry/.test(k)?sn:''}${k==='fair'?cl(3,13,.85,g):k==='clear'?'':cl(2,5,1.05,k==='fair'?g:/grey|cloudy|snow|flurry/.test(k)?'#dfe8f0" stroke="currentColor" stroke-width="1.500':'#9fb3c6" stroke="currentColor" stroke-width="1.500')}${/rain|late|storm/.test(k)?'<path d="M14 35l-2 6M22 35l-2 6M30 35l-2 6" stroke="var(--rain)" stroke-width="2.600" stroke-linecap="round"/>':''}${/snow|flurry/.test(k)?'<g fill="currentColor"><circle cx="13" cy="38" r="2"/><circle cx="21" cy="40" r="2"/><circle cx="29" cy="38" r="2"/></g>':''}</svg>`};

/* ── 화면 글자와 계기 ─────────────────────────────────────── */
$('#cities').innerHTML=C.map((c,i)=>`<label><input type="radio" name="c" value="${i}"><span>${c.n}</span></label>`).join('');
$('#rose').innerHTML=Array.from({length:72},(_,i)=>`<path d="M130 ${i%6?27:24}V${i%6?33:36}" stroke="currentColor" stroke-width="${i%6?1:2}" opacity="${i%6?.5:.9}" transform="rotate(${i*5} 130 130)"/>`).filter((_,i)=>i%18).join('')+['북','동','남','서'].map((t,i)=>`<text x="${130+Math.sin(i*90*rad)*99}" y="${130-Math.cos(i*90*rad)*99}">${t}</text>`).join('');
let A,needle=0,cssT=0,hv=S.h;// hv: 화면에 보이는 시각. 끌거나 재생하는 동안 손잡이와 하늘은 15분 칸 사이도 이어서 움직인다
// 바뀐 것만 쓴다. 같은 값이라도 다시 쓰면 브라우저가 모양과 배치를 다시 계산한다
const EL={},el=s=>EL[s]??=$(s),txt=(s,v)=>{const e=el(s);if(e._t!==v)e.textContent=e._t=v},att=(s,k,v)=>{const e=el(s);if(e['_'+k]!==v)e.setAttribute(k,e['_'+k]=v)},sty=(e,k,v)=>{if(e['_'+k]!==v)e.style.setProperty(k,e['_'+k]=v)};
// 문서 전체에 걸린 바탕색은 바꿀 때마다 모든 요소를 다시 계산하게 한다. 캔버스가 덮고 있는 동안에는 시각이 멎은 뒤 한 번만 맞춘다
const css=()=>{clearTimeout(cssT);cssT=0;skyc(A).forEach((v,i)=>root.style.setProperty('--s'+(i+1),v))};
function tip(c,a){const d=c.d[S.day],fall=d.r&&/snow|flurry/.test(d.k)?'눈':'비';
 if(a.pr>.15){for(let h=S.h;h<24;h+=.5)if(at(c,S.day,h).pr<=.15)return`${fall==='비'?'비는':'눈은'} ${hm(Math.round(h))}쯤 그쳐요.`;return`${fall==='비'?'비가':'눈이'} 밤까지 이어져요.`}
 for(let h=S.h;h<24;h+=.5)if(at(c,S.day,h).pr>.15)return`${hm(Math.round(h))}쯤 ${fall==='비'?'비가 와요. 우산을 챙기세요.':'눈이 와요. 미끄러운 길을 조심하세요.'}`;
 if(a.uv>=6)return'볕이 강해요. 그늘에서 쉬어 가세요.';const e=at(c,S.day,23.5).t;if(a.t-e>=3&&S.h>11)return`밤에는 ${deg(e)}까지 내려가요.`;if(a.el<-6&&a.cl<.28)return'구름이 적어 별이 잘 보여요.';if(d.hi-a.t>=4&&S.h<12)return`낮에는 ${deg(d.hi)}까지 올라요.`;return a.w>7?'바람이 세차요. 외출할 때 겉옷을 챙기세요.':'비 소식은 없어요.'}
function now(){const c=C[S.city];A=at(c,S.day,S.h);const d=c.d[S.day];
 txt('#place',c.n);txt('#cond',`${deg(A.t)} ${cond(A)}`.replace('−','-'));txt('#feel',`체감 ${deg(A.feel)}, 최고 ${deg(d.hi)}, 최저 ${deg(d.lo)}`.replaceAll('−','-'));txt('#tip',tip(c,A).replace('−','-'));
 const f=S.w==='ms'?1:3.6;txt('#wv',(A.w*f).toFixed(f===1?1:0));txt('#wd',DIR[Math.round(A.dir/45)%8]+'풍');txt('#wu',S.w==='ms'?'m/s':'km/h');att('#wu','aria-label',`풍속 단위 ${S.w==='ms'?'m/s, km/h로 바꾸기':'km/h, m/s로 바꾸기'}`);
 needle+=((A.dir-needle+540)%360)-180;sty(el('#needle'),'transform',`rotate(${needle}deg)`);
 const uv=Math.round(A.uv);txt('#uvv',uv);txt('#uvt',uv<1?'없음':uv<3?'낮음':uv<6?'보통':uv<8?'높음':uv<11?'매우 높음':'위험');sty(el('.uv'),'--p',uv?clamp(uv/11,.14):0);
 txt('#kt',hc(S.h));const r=el('#time');if(+r.value!==S.h)r.value=S.h;att('#time','aria-valuetext',`${hm(S.h)}, ${T(A.t)}도, ${cond(A)}`);
 const dark=A.el<5||(A.pr>.8&&!A.snow);root.classList.toggle('dark',dark);
 if(!root.style.length||root.classList.contains('nogl'))css();else{clearTimeout(cssT);cssT=setTimeout(css,400)}
 att('#sky','aria-label',`${c.n} ${hm(S.h)}의 하늘, ${cond(A)}`);place();digits(TT(A.t));dirty=1}
let W=0,Hh=0,PX=0,Y,hours=[];
function plot(){const el=$('#chart'),c=C[S.city];W=el.clientWidth;Hh=el.clientHeight;PX=small()?20:34;const v=Array.from({length:96},(_,i)=>at(c,S.day,i/4)),lo=Math.min(...v.map(a=>a.t)),hi=Math.max(...v.map(a=>a.t));
 const X=h=>PX+(W-2*PX)*h/23.75,top=38,bot=Hh-50;Y=t=>bot-(bot-top)*(t-lo)/(hi-lo||1);const pt=v.map((a,i)=>`${X(i/4).toFixed(1)} ${Y(a.t).toFixed(1)}`),s=sun(c,S.day,12);
 let o=`<defs><linearGradient id="gr" x1="0" x2="1"><stop offset="0" stop-color="currentColor" stop-opacity=".0"/><stop offset="${s.rise/23.75}" stop-color="#ffb52e" stop-opacity=".1"/><stop offset="${s.noon/23.75}" stop-color="#ffb52e" stop-opacity=".62"/><stop offset="${s.set/23.75}" stop-color="#ff7d3a" stop-opacity=".12"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><path d="M${pt.join('L')}L${X(23.75)} ${bot+18}L${X(0)} ${bot+18}Z" fill="url(#gr)"/>`;
 for(let h=0;h<24;h+=.5){const p=at(c,S.day,h).pr;if(p>.05){const H=Math.min(bot-top,8+p*8);o+=`<rect x="${X(h)-W/200}" y="${bot+18-H}" width="${W/100}" height="${H}" rx="${W/200}" fill="var(--rain)" opacity=".72"/>`}}
 for(const [h,t] of [[s.rise,'일출'],[s.set,'일몰']])o+=`<path class="sl" data-x="${X(h)}" d="M${X(h)} ${top-10}V${bot+18}" stroke="currentColor" stroke-width="1.500" stroke-dasharray="1 5" stroke-linecap="round" opacity=".7"/>`;
 o+=`<path d="M${X(0)} ${bot+18}H${X(23.75)}" stroke="currentColor" opacity=".35"/><path d="M${pt.join('L')}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
 for(let h=0;h<24;h+=3){const t=at(c,S.day,h).t;o+=`<g data-h="${h}"><text class="t" x="${X(h)}" y="${Y(t)-14}">${TT(t)}</text><text x="${X(h)}" y="${Hh-8}">${h}시</text></g>`}
 $('#plot').innerHTML=o;hours=$$('#plot g[data-h]');
 // 해 뜸, 해 짐 점선은 기온 글자를 만나면 그 자리만 끊는다
 const tb=$$('#plot .t').map(t=>t.getBBox());$$('#plot .sl').forEach(p=>{const x=+p.dataset.x,b=tb.find(b=>x>b.x-4&&x<b.x+b.width+4);if(b)p.setAttribute('d',`${b.y-2>top-4?`M${x} ${top-10}V${b.y-2}`:''}M${x} ${b.y+b.height+4}V${bot+18}`)});
 $('#dlabel').textContent=`${S.day?'':'오늘, '}${date(S.day).getMonth()+1}월 ${date(S.day).getDate()}일 ${WD[date(S.day).getDay()]}요일`;$('#sunline').textContent=`일출 ${hc(s.rise)}, 일몰 ${hc(s.set)}`;place()}
// 점은 손잡이에 붙어 곡선을 따라간다. 그래프는 다시 그리지 않는다. 멎으면 화면의 점에 맞춰 놓아 글자가 번지지 않게 한다
function place(){if(!W)return;const X=h=>PX+(W-2*PX)*h/23.75,x=X(hv),q=devicePixelRatio||1,k=hv===S.h?Math.round(x*q)/q:x;sty(el('#knob'),'transform',`translateX(${k}px)`);sty(el('#dot'),'transform',`translate(${x-k}px,${Y(at(C[S.city],S.day,hv).t)}px)`);const near=small()?46:58;for(const g of hours)sty(g,'opacity',Math.abs(X(g.dataset.h)-x)<near?0:1)}
function week(){const c=C[S.city],lo=Math.min(...c.d.map(d=>d.lo)),hi=Math.max(...c.d.map(d=>d.hi)),avg=c.d.map(d=>(d.lo+d.hi)/2),a0=Math.min(...avg),a1=Math.max(...avg);
 $('#days').innerHTML=c.d.map((d,i)=>`<button type="button" data-g="999" aria-pressed="${i===S.day}" aria-label="${i?'':'오늘, '}${date(i).getDate()}일 ${WD[date(i).getDay()]}요일, ${d.n}, 최고 ${T(d.hi)}도, 최저 ${T(d.lo)}도" style="--y:${Math.round((1-(avg[i]-a0)/(a1-a0))*190)}px;--l:${(d.lo-lo)/(hi-lo)*100}%;--rr:${(hi-d.hi)/(hi-lo)*100}%"><span class="d"><b>${i?WD[date(i).getDay()]:'오늘'}</b> <em>${date(i).getDate()}일</em></span>${icon(d.k)}<span class="n hi">${TT(d.hi)}</span><span class="track"><span class="r"></span></span><span class="n lo">${TT(d.lo)}</span></button>`).join('');
 const w=c.d.reduce((b,d,i)=>d.hi>c.d[b].hi?i:b,0),wet=c.d.map((d,i)=>d.r?i:-1).filter(i=>i>=0),nm=i=>i?WD[date(i).getDay()]+'요일':'오늘',snowy=i=>/snow|flurry/.test(c.d[i].k),fall=!wet.some(snowy)?'비가':wet.every(snowy)?'눈이':'눈이나 비가';
 $('#ws').textContent=`${nm(w)}이 ${TT(c.d[w].hi)}로 ${c.d[w].hi>=28?'가장 더워요':c.d[w].hi<10?'기온이 가장 높아요':'가장 따뜻해요'}. ${wet.length?`${wet.map((i,k)=>i?WD[date(i).getDay()]:wet.length>1&&!k?'오늘과':'오늘').join(', ').replace('오늘과, ','오늘과 ')}${wet.at(-1)?'요일에는':'은'} ${fall} 와요.`:'비 소식은 없어요.'}`;
 panels();$$('#days button').forEach((b,i)=>b.onclick=()=>{S.day=i;all();$$('#days button')[i].focus({preventScroll:true});$('#say').textContent=`${$('#dlabel').textContent}, ${cond(A)}`})}

/* ── 외출 계산: 시간마다 점수를 매겨 가장 나은 구간을 고른다 ── */
const bell=(x,m,w)=>Math.exp(-(((x-m)/w)**2)),dry=a=>Math.exp(-a.pr*2.5),ACT={walk:{n:2,f:a=>dry(a)*bell(a.feel,19,15)*(1-clamp(a.w/16))*(a.el>-1?1:.45)*(a.uv>7?.6:1)},run:{n:1,f:a=>dry(a)*bell(a.feel,10,13)*(1-clamp(a.w/20))*(1-clamp(a.uv/14))*(a.el>-4?1:.55)},wash:{n:4,f:a=>(a.pr>.1?0:1)*clamp((96-a.hum)/50)*(.45+.55*clamp(a.uv/4))*clamp(.6+a.w/12)*(a.el>0?1:.25)*clamp((a.t+4)/12)},star:{n:2,f:a=>dry(a)*clamp(1-a.cl*1.25)*ss(-8,-15,a.el)}};
let pick=null;
function plan(){const c=C[S.city],k=ACT[S.a],sc=d=>Array.from({length:24},(_,h)=>clamp(k.f(at(c,d,h+.5)))),win=d=>{const v=sc(d);let b=0,m=-1;for(let h=0;h+k.n<=24;h++){if(S.a!=='star'&&h<6)continue;const q=v.slice(h,h+k.n).reduce((x,y)=>x+y)/k.n;if(q>m+1e-6)m=q,b=h}return{d,b,m,v}};
 let t=win(S.day),bad=t.m<.32,show=t;if(bad){show=c.d.map((_,i)=>win(i)).reduce((a,b)=>b.m>a.m?b:a)}pick=show;const a=at(c,show.d,show.b+k.n/2),nm=i=>i?`${WD[date(i).getDay()]}요일`:'오늘';
 const span=`${hm(show.b)}부터 ${show.b+k.n===24?'자정':hm(show.b+k.n).replace(show.b<12===(show.b+k.n)<12?/^오[전후] /:/^$/,'')}까지`;
 $('#best').textContent=bad&&show.d!==S.day?`${nm(show.d)} ${span}`:span;
 const why={walk:`${TT(a.t)}에 ${DIR[Math.round(a.dir/45)%8]}풍 ${wind(a.w)}, 비 없이 걷기 좋아요.`,run:`체감 ${TT(a.feel)}에 ${Math.round(a.uv)?`자외선 ${Math.round(a.uv)}`:`바람 ${wind(a.w)}`}, 가볍게 달리기 좋아요.`,wash:`습도 ${Math.round(a.hum)}%에 바람 ${wind(a.w)}, 빨래가 보송하게 잘 말라요.`,star:`구름양 ${Math.round(a.cl*100)}%, ${a.cl<.28?'해가 완전히 진 뒤라 별빛이 또렷해요':'구름 사이로 별을 볼 수 있는 시간이에요'}.`}[S.a];
 $('#why').textContent=(bad?`${nm(S.day)}은 ${S.a==='star'?'구름이 많아':S.a==='wash'?'빨래가 잘 마르지 않아':'날씨가 좋지 않아'} ${show.m<.32?'이번 주 중 가장 나은 시간대를 골랐어요.':'다른 날을 골랐어요. '}`:'')+(show.m<.32?'':why);
 $('#hours').innerHTML=show.v.map((x,h)=>`<span class="${h>=show.b&&h<show.b+k.n?'on':''}"><i style="height:${12+x/Math.max(.4,show.m)*104}px;background:linear-gradient(${skyc(at(c,show.d,h+.5))})"></i><u>${h%(small()?6:3)?'':h+'시'}</u></span>`).join('')}
const skyc=a=>{const m=(p,q,t)=>p.map((x,i)=>mix(x,q[i],t)),d=ss(-7,8,a.el),g=ss(-10,-1,a.el)*ss(13,2,a.el)*(1-.7*a.cl);let t=m([22,36,74],[62,136,205],d),b=m([44,62,108],[168,210,238],d);t=m(t,[122,92,150],g*.7);b=m(b,[255,140,88],g);const l=mix(70,168,d);t=m(t,[l*.72,l*.8,l*.9],a.cl**2*.85);b=m(b,[l*1.05,l*1.1,l*1.17],a.cl**2*.8);return[t,b].map(c=>`rgb(${c.map(Math.round)})`)};
const all=()=>{now();plot();week();plan();save()};
$$('[name=c]').forEach((r,i)=>{r.checked=i===S.city;r.onchange=()=>{stop();S.city=i;all();$('#say').textContent=`${C[i].n}, ${T(A.t)}도, ${cond(A)}`}});
$$('[name=u]').forEach(r=>{r.checked=r.value===S.u;r.onchange=()=>{S.u=r.value;all()}});
$$('[name=a]').forEach(r=>{r.checked=r.value===S.a;r.onchange=()=>{S.a=r.value;plan();save()}});
$('#wu').onclick=()=>{S.w=S.w==='ms'?'kmh':'ms';now();plan();save()};
const go=h=>{h=snap(h);const q=h!==S.h;S.h=hv=h;q?now():place()};
$('#time').oninput=e=>{stop();go(+e.target.value);save()};
// 끄는 동안 손잡이는 손끝에 붙어 있고, 글자와 숫자만 15분 칸을 따른다
const slide=h=>{const q=snap(h);hv=still?q:clamp(h,0,23.75);if(q!==S.h){S.h=q;now()}else place()};
let held=0,left=0;{const ch=$('#chart'),f=e=>slide((e.clientX-left-PX)/(W-2*PX)*23.75);ch.onpointerdown=e=>{stop();held=1;left=ch.getBoundingClientRect().left;try{ch.setPointerCapture(e.pointerId)}catch{}f(e)};ch.onpointermove=e=>held&&f(e);ch.onpointerup=ch.onpointercancel=()=>{held=0;save()};}
let playing=0,ph=0,clock=0;function stop(){if(!playing)return;playing=0;$('#play').setAttribute('aria-pressed','false');$('#play span').textContent='하루 재생';save()}
// 한 장에 한 번: 재생하면 시각을 흘리고, 손을 떼면 손잡이를 가장 가까운 칸에 앉힌다
function move(t){const dt=Math.min(100,t-(clock||t));clock=t;
 if(playing){ph=(ph+dt/1000*24/18)%24;if(!still)slide(ph);else{const q=Math.floor(ph*4)/4;if(q!==S.h&&q%1===0)slide(q)}}
 else if(!held&&hv!==S.h){const d=S.h-hv;hv=still||Math.abs(d)<.002?S.h:hv+d*(1-.8**(dt*.06));place()}}
$('#play').onclick=()=>{if(playing)return stop();playing=1;ph=hv;$('#play').setAttribute('aria-pressed','true');$('#play span').textContent='멈추기'};
$('#nowb').onclick=()=>{stop();const p=new Intl.DateTimeFormat('en-GB',{timeZone:C[S.city].zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date()).split(':');go(+p[0]+p[1]/60);save()};
$('#see').onclick=()=>{stop();S.day=pick.d;S.h=hv=clamp(pick.b+ACT[S.a].n/2,0,23.75);all();scrollTo({top:0,behavior:still?'auto':'smooth'});$('#time').focus({preventScroll:true})};
/* ── 하늘과 유리: WebGL2 ─────────────────────────────────── */
// 구름 지도 한 조각 → 하늘 판(대기, 구름, 빛무리, 안개를 합친 지도) → 부드러운 판(하늘, 능선, 바다) → 톤과 흐림 → 화면(바탕, 숫자, 유리판, 바람 선)
// 화면에서 빨리 움직이는 것만 매 장 그린다. 구름은 두 지도를 섞어 가며 천천히 바꾸고, 별과 비와 눈은 그것이 있는 자리만, 유리는 유리가 있는 자리만 칠한다.
let dirty=1,gl,draw=()=>{},digits=()=>{},panels=()=>{},ask=[];
// 하늘 띠의 평균 밝기와 색. 화면을 되읽으면 GPU 를 기다리느라 멈추므로 물을 때만 읽는다
window.cumulusProbe=()=>root.classList.contains('nogl')?{lum:A.el>0?.6:.1}:new Promise(r=>{ask.push(r);dirty=dirty||2});
// 한 장에 한 번만 보내는 값 묶음
const BLOCK=['uMap',  // 하늘 지도의 az 반폭과 el 최댓값, 부드러운 판의 가로세로비, 화면 배율
'uCam',   // 부드러운 판의 세로 tan, pitch, yaw, 시각(초)
'uSunW',  // 해 방향, 노을빛
'uMoonT', // 달 방향, 밝은 테마
'uSM',    // 해와 달의 az, el
'uLcA',   // 햇빛 색, 오로라
'uGrR',   // 땅 색, 능선이 닿는 가장 높은 el
'uS',     // 별, 달, 해 원반, 안개
'uR',     // 능선, 씨앗, 밤불빛, 눈쌓임
'uFogF',  // 안개 색, 번개
'uP',     // 비, 눈, 바람 기울기, 물결
'uSp',    // 빛의 화면 위치, 화면 크기(픽셀)
'uLM',    // 구름을 비추는 빛의 방향, 두 구름 지도를 섞는 비율
'uLcc','uAt','uAb', // 그 빛의 색, 위와 아래의 둘레 빛
'uC',     // 구름 덮임, 두께, 층운 정도, 씨앗
'uW',     // 구름이 흘러간 거리
'uKa','uKb', // 두 구름 지도를 그린 뒤로 더 흘러간 거리
'uAir','uNight',
'uDR',    // 숫자 자리(픽셀)
'uFl','uFw', // 바람 선이 흘러간 거리와 방향, 바람 원판 자리와 선 길이
'uH0','uH1','uH2']; // 지금 화면의 점이 부드러운 판의 어디인지
const HEAD=`#version 300 es
precision highp float;precision highp sampler3D;
#define PI 3.14159265
#define sat(x) clamp(x,0.,1.)
layout(std140) uniform G{${BLOCK.map(n=>`vec4 ${n};`).join('')}};
#define uT uCam.w
#define uDp uMap.w
#define uTone uMoonT.w
#define uWarm uSunW.w
#define MY 1.02
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+17.;a*=.5;}return s;}
vec2 toMap(vec2 ae){return vec2(ae.x/uMap.x*.5+.5,pow(sat(ae.y/uMap.y),.625));}
vec3 dirOf(vec2 ae){return vec3(sin(ae.x)*cos(ae.y),sin(ae.y),cos(ae.x)*cos(ae.y));}
// 하늘의 한 점을 부드러운 판의 좌표로, 부드러운 판의 한 점을 시선으로
vec4 toClip(vec2 ae){vec3 d=dirOf(vec2(ae.x-uCam.z,ae.y));float c=cos(uCam.y),s=sin(uCam.y);d=vec3(d.x,d.y*c-d.z*s,d.z*c+d.y*s);return vec4(d.xy/vec2(uMap.z,1.)/uCam.x,0,max(d.z,1e-3));}
vec3 ray(vec2 v){vec2 q=(v*2.-1.)*vec2(uMap.z,1.)*uCam.x;float c=cos(uCam.y),s=sin(uCam.y);return normalize(vec3(q.x,q.y*c+s,c-q.y*s));}
vec2 soft(vec2 v){vec3 q=uH0.xyz*v.x+uH1.xyz*v.y+uH2.xyz;return q.xy/q.z;}
vec3 air(vec3 c,float el){c+=uFogF.w*vec3(.5,.6,.8)*(.35+smoothstep(.0,.3,el));return uP.x>.01?mix(c,uFogF.xyz,.12*uP.x):c;}
`;
// 한 픽셀 4바이트짜리 판은 잔 단계를 버리므로, 버려지는 만큼을 미리 흩어 띠가 생기지 않게 한다
const DITH=`vec3 dith(vec3 c){return c*(1.+fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*vec3(.0117,.0117,.0234));}
`;
const FULL=HEAD+`out vec2 v;void main(){v=vec2(gl_VertexID&1,gl_VertexID>>1);gl_Position=vec4(v*2.-1.,0,1);}`;
const PERLIN=`
vec3 h3(vec3 p,float n){p=mod(p,n);p=fract(p*vec3(.1031,.103,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float per(vec3 p,float n){p*=n;vec3 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.);float r=0.;for(int k=0;k<8;k++){vec3 g=vec3(k&1,(k>>1)&1,k>>2);vec3 w=mix(1.-u,u,g);r+=w.x*w.y*w.z*dot(h3(i+g,n)*2.-1.,f-g);}return r;}
float pf5(vec3 p){float s=0.,a=1.,n=4.;for(int i=0;i<5;i++){s+=a*per(p,n);a*=.5;n*=2.;}return sat(s*.75+.5);}
`;
// 구름 잡음: 덩어리(한 칸)와 잔결(두 칸)을 따로 담아 읽는 양을 줄인다
const NOISE=HEAD+PERLIN+`uniform float uZ;layout(location=0)out vec4 oB;layout(location=1)out vec4 oE;
float wor(vec3 p,float n){p*=n;vec3 i=floor(p),f=fract(p);float d=9.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 g=vec3(x,y,z),r=g+h3(i+g,n)-f;d=min(d,dot(r,r));}return 1.-sat(sqrt(d));}
void main(){vec3 p=vec3(gl_FragCoord.xy/96.,uZ);float w1=wor(p,4.),w2=wor(p,8.),w3=wor(p,16.),w4=wor(p,28.),pf=pf5(p),wf=w1*.62+w2*.26+w3*.12;
oB=vec4(sat(mix(pf,wf,.45)+pf*wf*.18),0,0,1);oE=vec4(w2*.62+w3*.25+w4*.13,w3*.6+w4*.4,0,1);}`;
// 도시마다 다른 구름 분포(한 겹), 능선의 높이, 오로라의 가로 모양, 물결 잡음: 화면에서 매번 풀던 식을 표로 만든다
const WEATHER=HEAD+PERLIN+`out vec4 o;void main(){float z=fract(uC.w)*96.-.5,i=floor(z);vec2 p=gl_FragCoord.xy/96.;o=vec4(mix(pf5(vec3(p,(mod(i,96.)+.5)/96.)),pf5(vec3(p,(mod(i+1.,96.)+.5)/96.)),z-i),0,0,1);}`;
const RIDGE=HEAD+`in vec2 v;out vec4 o;
float ridge(float az,float k){float x=az*(k<.5?5.:9.)+uR.y*31.+k*7.;float m=fbm(vec2(x,k*3.));float r=1.-abs(2.*vn(vec2(x*1.7,4.+k))-1.);return(k<.5?(m*.055+r*.035)*uR.x:(m*.03*(.4+.6*uR.x)))+.004;}
void main(){float a=(v.x-.5)*2.5;o=vec4(ridge(a,0.),ridge(a,1.),0,1);}`;
const AURORA=HEAD+`in vec2 v;out vec4 o;void main(){float a=(v.x-.5)*2.5,k=floor(v.y*2.),x=a*2.2+.35*sin(a*6.+uT*.06);
o=vec4(.16+.1*sin(x*2.3+k*2.1+uT*.05)+k*.12+.05*fbm(vec2(x*3.,uT*.04)),.35+.65*vn(vec2(x*46.+k*9.,uT*.35)),.35+.65*vn(vec2(x*2.-uT*.05,k*5.)),1);}`;
const WAVE=HEAD+`out vec4 o;float vw(vec2 p,float n){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(mod(i,n)),h1(mod(i+vec2(1,0),n)),f.x),mix(h1(mod(i+vec2(0,1),n)),h1(mod(i+vec2(1,1),n)),f.x),f.y);}
void main(){vec2 p=gl_FragCoord.xy/64.;float a=.5,s=0.,n=16.;for(int i=0;i<5;i++){s+=a*vw(p,n);p=p*2.+17.;a*=.5;n*=2.;}o=vec4(s,0,0,1);}`;
// 단일 산란 대기
const ATM=HEAD+`in vec2 v;out vec4 o;
#define uSun uSunW.xyz
const vec3 bR=vec3(5.8,13.5,33.1)*1e-3,bO=vec3(.65,1.88,.085)*1e-3;const float R0=6360.,R1=6460.;
float far(vec3 p,vec3 d,float r){float b=dot(p,d),c=dot(p,p)-r*r;return -b+sqrt(max(b*b-c,0.));}
vec3 dn(float h){return vec3(exp(-h/8.),exp(-h/1.2),max(0.,1.-abs(h-25.)/15.));}
void main(){vec2 ae=vec2((v.x*2.-1.)*uMap.x,pow(v.y,1.6)*uMap.y);vec3 rd=dirOf(ae),ro=vec3(0,R0+.4,0);float bM=4e-3*uAir.y;
float L=far(ro,rd,R1),ds,mu=dot(rd,uSun);vec3 od=vec3(0),sR=vec3(0),sM=vec3(0),ms=vec3(0);float t=0.;
for(int i=0;i<24;i++){float a=float(i)/24.,b=float(i+1)/24.;a*=a;b*=b;ds=(b-a)*L;t=(a+b)*.5*L;vec3 p=ro+rd*t;float r=length(p);vec3 d=dn(r-R0)*ds;od+=d*.5;
 float bb=dot(p,uSun),cc=dot(p,p)-R0*R0;float sh=1.;if(bb<0.){float dd=sqrt(max(r*r-bb*bb,0.))-R0;sh=smoothstep(-14.,10.,dd);}
 float l2=far(p,uSun,R1);vec3 oL=vec3(0);for(int j=0;j<6;j++){float x=(float(j)+.5)/6.;oL+=dn(max(length(p+uSun*x*l2)-R0,0.))*l2/6.;}
 vec3 T=exp(-(bR*(od.x+oL.x)+bM*1.1*(od.y+oL.y)+bO*(od.z+oL.z)));sR+=T*d.x*sh;sM+=T*d.y*sh;
 ms+=exp(-(bR*od.x+bM*od.y))*d.x*exp(-bR*oL.x*.55-bO*oL.z*.7)*sh;od+=d*.5;}
float g=.78,pR=3./(16.*PI)*(1.+mu*mu),pM=3./(8.*PI)*((1.-g*g)*(1.+mu*mu))/((2.+g*g)*pow(1.+g*g-2.*g*mu,1.5));
vec3 c=(sR*bR*pR+sM*bM*pM+ms*bR*.045)*22.*uAir.x;
float y=dot(c,vec3(.25,.6,.15));c=mix(c,y*vec3(.88,1.,1.14)*uAir.w,uAir.z);
c+=1.5*uNight.xyz*mix(vec3(.55,.8,1.25),vec3(1.1,1.35,1.55),exp(-ae.y*5.));o=vec4(c,1);}`;
// 구름은 높이 1.7 의 판이 흐른다고 보고, 지도를 그린 뒤로 흘러간 만큼 옮겨 읽는다
const DECK=`
vec2 deckAt(vec3 p){return toMap(vec2(atan(p.x,p.z),atan(p.y,length(p.xz))));}
// 몇 번 겹치지 않은 지도는 이웃 아홉 칸을 고르게 섞어 읽는다(k=1). 광선의 시작점을 흩어 놓은 무늬가 정확히 이 넓이에서 지워진다. 겹칠수록 좁혀 0이면 그대로 읽는다
vec4 key(sampler2D s,vec2 u,float k){if(k<.01)return textureLod(s,u,0.);vec2 z=.6667*k/vec2(textureSize(s,0));return .25*(textureLod(s,u+z,0.)+textureLod(s,u-z,0.)+textureLod(s,u+vec2(z.x,-z.y),0.)+textureLod(s,u+vec2(-z.x,z.y),0.));}
vec3 deck(vec3 rd){return rd*(1.7/max(rd.y,.001));}
`;
const CLOUD=HEAD+DECK+`in vec2 v;out vec4 o;uniform sampler3D uB3,uE3;uniform sampler2D uWe,uSk,uHi;uniform float uF,uHs,uDi;uniform vec4 uHk,uBx;
#define uL uLM.xyz
const float HB=1.1;
float dens(vec3 p,bool hi){float h=(p.y-HB)/uC.y;if(h<0.||h>1.)return 0.;vec3 q=p+uW.xyz;q.x+=h*.35;
 float cov=sat(uC.x+(textureLod(uWe,q.xz*.043+uC.w,0.).r-.5)*1.1*(1.-uC.z));
 float top=mix(.25+.75*sat(cov*1.3),1.,uC.z),pr=smoothstep(0.,.07,h)*(1.-smoothstep(top*.3,top,h));pr=mix(pr,smoothstep(0.,.15,h)*(1.-smoothstep(.6,1.,h)),uC.z);
 float lim=mix(.98,.30,cov)+(1.-pr)*.34;if(pr<.01||lim>=1.)return 0.;// 여기서는 잡음이 얼마든 구름이 없다
 float d=sat((textureLod(uB3,q*vec3(.14,.17,.14)+uC.w,0.).r-lim)*mix(4.2,2.4,uC.z));if(d<=0.)return 0.;
 if(hi){float er=1.-(textureLod(uE3,q*.61,0.).r*.6+textureLod(uE3,q*1.7,0.).g*.4);d=sat((d-er*.55*(1.-d*.6))*1.5);}
 return d*mix(.6,1.,h);}
// 앞 지도는 네 점 곡선(Catmull-Rom)으로 읽어, 여러 번 옮겨 겹쳐도 흐려지지 않게 한다
vec4 past(vec3 p,vec4 o){vec2 u=deckAt(p),z=vec2(textureSize(uHi,0)),q=u*z-.5,f=fract(q);if(any(lessThan(u,uBx.xy+2./z))||any(greaterThan(u,uBx.zw-2./z)))return o;if(uHs>.5)return key(uHi,u,uHs);q=floor(q)+.5;
 vec2 a=f*(-.5+f*(1.-.5*f)),d=f*f*(-.5+.5*f),m=1.-a-d,c=(q+f*(.5+f*(2.-1.5*f))/m)/z,x=(q-1.)/z,y=(q+2.)/z;
 vec4 r=textureLod(uHi,c,0.)*m.x*m.y+(textureLod(uHi,vec2(x.x,c.y),0.)*a.x+textureLod(uHi,vec2(y.x,c.y),0.)*d.x)*m.y+(textureLod(uHi,vec2(c.x,x.y),0.)*a.y+textureLod(uHi,vec2(c.x,y.y),0.)*d.y)*m.x;
 return clamp(r/(1.-(a.x+d.x)*(a.y+d.y)),vec4(0),vec4(vec3(60),1));}
float hg(float m,float g){return(1.-g*g)/(4.*PI*pow(1.+g*g-2.*g*m,1.5));}
void main(){vec2 ae=vec2((v.x*2.-1.)*uMap.x,pow(v.y,1.6)*uMap.y);vec3 rd=dirOf(ae);o=vec4(0,0,0,1);if(rd.y<.012)return;
float t0=HB/rd.y,t1=min((HB+uC.y)/rd.y,t0+11.);if(t0>46.)return;
float n=46.,ds=(t1-t0)/n,j=fract((uDi>.5?dot(mod(floor(gl_FragCoord.xy),2.),vec2(.5,.25)):fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))))+uF*.61803399);
float t=t0+ds*j,T=1.,mu=dot(rd,uL),tw=0.,ww=0.;vec3 acc=vec3(0),S=vec3(0);float p1=mix(hg(mu,.8),hg(mu,-.2),.45),p2=mix(hg(mu,.5),hg(mu,-.1),.5);
for(int i=0;i<46;i++){vec3 p=rd*t;float d=dens(p,true);if(d>.004){float sg=20.,a=1.-exp(-d*sg*ds);
 float od=0.,l=.07,s=0.;for(int k=0;k<5;k++){s+=l*.5;od+=dens(p+uL*s,k<2)*l;s+=l*.5;l*=1.75;}
 float h=sat((p.y-HB)/uC.y);float E=exp(-od*sg)*p1+.55*exp(-od*sg*.28)*p2+.3*exp(-od*sg*.07)*.08;float pw=1.-.75*exp(-d*5.-od*8.);
 S=uLcc.xyz*E*pw*7.+mix(uAb.xyz,uAt.xyz,h*h*.7+.3*h)*(.55+.45*exp(-od*4.));
 acc+=T*S*a;tw+=T*a*t;ww+=T*a;T*=1.-a;if(T<.015)break;}t+=ds;}
if(ww>0.){float D=tw/ww;vec3 sk=textureLod(uSk,vec2(v.x,max(v.y,.02)),0.).rgb;float f=1.-exp(-pow(D/19.,1.5));acc=mix(acc,sk*(1.-T),f);T=mix(T,1.,smoothstep(30.,46.,D));acc*=1.-smoothstep(34.,46.,D)*.8;}
o=vec4(acc,T);if(uHk.w<1.)o=mix(past(deck(rd)+uHk.xyz,o),o,uHk.w);}`;
// 하늘 판: 대기, 은하수, 오로라, 해와 달의 빛무리, 구름, 안개를 한 장으로 합친다. a 는 그 뒤가 비치는 정도
const PLATE=HEAD+DECK+`in vec2 v;out vec4 o;uniform sampler2D uSky,uAu,uFb,uKA,uKB;uniform vec2 uKs;
float wave(vec2 p){return textureLod(uFb,p/16.,0.).r;}
void main(){vec2 ae=vec2((v.x*2.-1.)*uMap.x,pow(v.y,1.6)*uMap.y);vec3 rd=dirOf(ae),c=textureLod(uSky,v,0.).rgb;
 if(uS.x>.01)c+=exp(-pow((ae.x*.75+ae.y-.32+.14*wave(ae*5.))*4.2,2.))*vec3(.05,.065,.1)*pow(wave(ae*13.+3.),1.6)*uS.x*smoothstep(0.,.18,ae.y);
 if(uLcA.w>.01)for(int k=0;k<2;k++){vec4 u=textureLod(uAu,vec2(ae.x*.4+.5,(float(k)+.5)*.5),0.);float d=ae.y-u.x,a=d<0.?exp(d*60.):exp(-d*8.)*u.y;c+=uLcA.w*a*mix(vec3(.05,.75,.42),vec3(.32,.22,.62),sat(d*4.5))*.5*u.z;}
 if(uS.z>.001){float a=acos(clamp(dot(rd,uSunW.xyz),-1.,1.));c+=uLcA.xyz*uS.z*(exp(-a*26.)*.9+exp(-a*7.)*.07);}
 if(uS.y>.01&&dot(rd,uMoonT.xyz)>0.){vec3 r=normalize(cross(vec3(0,1,0),uMoonT.xyz)),u=cross(uMoonT.xyz,r);float d=length(vec2(dot(rd,r),dot(rd,u)))/.03;c+=uS.y*vec3(.5,.65,.95)*(exp(-d*.55)*.09+exp(-d*.13)*.045);}
 vec3 p=deck(rd);vec4 cl=mix(key(uKA,deckAt(p+uKa.xyz),uKs.x),key(uKB,deckAt(p+uKb.xyz),uKs.y),uLM.w);c=c*cl.a+cl.rgb;
 if(uS.w>.001){float f=uS.w*exp(-ae.y*7.);c=mix(c,mix(textureLod(uSky,toMap(vec2(ae.x,.03)),0.).rgb,uFogF.xyz,uS.w),f);cl.a*=1.-f;}
 o=vec4(c,cl.a);}`;
// 가로 64칸짜리 그물. uBand 는 세로 범위, 물에 비칠 지도면 1, 줄 수. 시선 계산은 꼭짓점에서만 한다
const GRID=HEAD+`uniform vec4 uBand;vec2 grid(){vec2 c=vec2(float(gl_VertexID>>1)/64.,(float(gl_InstanceID)+float(gl_VertexID&1))/uBand.w);c.y=mix(uBand.x,uBand.y,c.y);gl_Position=vec4(c*2.-1.,0,1);return c;}
`;
const SKY_V=GRID+`out vec2 a;void main(){vec2 c=grid();if(uBand.z>.5)a=vec2((c.x*2.-1.)*uMap.x,.6*c.y*c.y);else{vec3 d=ray(c);a=vec2(atan(d.x,d.z)+uCam.z,asin(d.y));}}`;
const SKY=HEAD+DITH+`in vec2 a;out vec4 o;uniform sampler2D uE0,uSky,uRg;uniform vec4 uBand;
vec3 land(vec3 c,vec2 ae){vec3 hz=mix(textureLod(uSky,toMap(vec2(ae.x,.03)),0.).rgb,uFogF.xyz,uS.w);vec2 rg=textureLod(uRg,vec2(ae.x*.4+.5,.5),0.).xy;
 for(int k=0;k<2;k++){float r=k==0?rg.x:rg.y,e=smoothstep(.0012,-.0012,ae.y-r);if(e>0.){float s=sat(ae.y/r);vec3 g=uGrR.xyz*(k==0?1.:.55);
  if(uR.w>0.){float sn=uR.w*smoothstep(.25,.7,s+.4*vn(vec2(ae.x*160.,ae.y*220.))-.2);g=mix(g,uGrR.xyz*5.+hz*.22,sn*(k==0?.85:.4));}
  g=mix(g,hz,sat((k==0?.62:.22)*mix(1.,1.5,uS.w)+(1.-s)*.2));
  if(k==1&&uR.z>.01){vec2 q=vec2(ae.x*230.,ae.y*230.);vec2 i=floor(q);float on=step(.72,h1(i+3.))*exp(-i.y*.55)*step(ae.y,r*.75);vec2 f=fract(q)-.5;g+=uR.z*on*exp(-dot(f,f)*16.)*mix(vec3(1.5,.75,.28),vec3(1.2,1.15,1.),h1(i+9.))*1.7;}
  c=mix(c,g,e);}}return c;}
void main(){vec2 ae=vec2(a.x,max(a.y,0.));vec4 e=textureLod(uE0,toMap(ae),0.);vec3 c=e.rgb;vec2 k=vec2(cos(ae.y),1.),q=(ae-uSM.xy)*k;
 if(uS.z>.001&&dot(q,q)<6e-4)c+=uLcA.xyz*uS.z*smoothstep(.021,.016,acos(clamp(dot(dirOf(ae),uSunW.xyz),-1.,1.)))*14.*e.a;
 q=(ae-uSM.zw)*k;if(uS.y>.01&&dot(q,q)<1.2e-3){vec3 rd=dirOf(ae),r=normalize(cross(vec3(0,1,0),uMoonT.xyz));q=vec2(dot(rd,r),dot(rd,cross(uMoonT.xyz,r)))/.03;float d=length(q);
  if(d<1.)c+=uS.y*smoothstep(1.,.94,d)*(smoothstep(-.1,.25,dot(vec3(q,sqrt(1.-d*d)),normalize(vec3(.8,.15,.42))))*(.72+.4*fbm(q*3.+5.))*1.5+.03)*vec3(1.,.97,.9)*e.a;}
 if(ae.y<uGrR.w)c=land(c,ae);if(uBand.z<.5)c=air(c,ae.y);o=vec4(dith(c),1);}`;
const SEA_V=GRID+`uniform sampler2D uSky;out vec4 a;out vec2 h;out vec3 hz;flat out vec3 dp;void main(){vec2 c=grid();vec3 d=ray(c);float az=atan(d.x,d.z)+uCam.z;a=vec4(c,az,min(asin(d.y),-1e-5));h=vec2(sin(az),cos(az));
 hz=mix(textureLod(uSky,toMap(vec2(az,.03)),0.).rgb,uFogF.xyz,uS.w);dp=textureLod(uSky,vec2(.5,.75),0.).rgb*vec3(.10,.22,.26)+uGrR.xyz*.35;}`;
const SEA=HEAD+DITH+`in vec4 a;in vec2 h;in vec3 hz;flat in vec3 dp;out vec4 o;uniform sampler2D uEnv,uFb;
float wave(vec2 p){return textureLod(uFb,p/16.,0.).r;}
void main(){vec3 d=ray(a.xy);float s=max(-d.y,1e-5),ce=length(d.xz),dist=.022/max(s,.0004),near=sat(1.-dist*.35);vec2 wp=h*dist*vec2(34.,64.);
 float n1=wave(wp*1.3+vec2(uT*.22,uT*.5))-.5,n2=wave(wp*4.1-vec2(uT*.5,-uT*.7))-.5,am=uP.w*mix(.25,1.,near),gx=(n1*.6+n2*.5)*am,gy=(n1+n2*.9)*am;
 vec3 r=vec3(0);for(int k=0;k<3;k++)r+=textureLod(uEnv,vec2((a.z+gx*.035)/uMap.x*.5+.5,sqrt(sat((abs(-a.w+gy*.16+float(k)*.018*(.3+near))+.001)/.6))),0.).rgb;r/=3.;
 float F=1.-sat(s+abs(gy)*.12);F*=F;F=.05+.95*F*F*F;vec3 c=mix(dp,r,F*.92);
 vec3 rr=normalize(vec3(h.x*ce+gx*.10,s+gy*.34,h.y*ce));float sg=0.;if(uS.z>.001)sg+=pow(max(dot(rr,uSunW.xyz),0.),420.)*uS.z;if(uS.y>.01)sg+=pow(max(dot(rr,uMoonT.xyz),0.),500.)*uS.y*.12;
 c+=uLcA.xyz*sg*1.6*smoothstep(.0,.02,-a.w);c=mix(c,hz,exp(a.w*42.)*(.35+.5*uS.w));o=vec4(dith(air(c,a.w)),1);}`;
// 별 하나가 네모 하나. 칸마다의 자리와 밝기는 화면 전체를 훑던 때와 같은 식으로 정한다
const STAR_V=HEAD+`uniform vec4 uG,uBand;uniform sampler2D uE0,uRg;flat out vec3 col;flat out float k;out vec2 q;
vec4 pos(vec2 ae){return uBand.z>.5?vec4(ae.x/uMap.x,sqrt(max(ae.y,0.)/.6)*2.-1.,0,1):toClip(ae);}
void main(){int n=int(uG.z);vec2 i=uG.xy+vec2(gl_InstanceID%n,gl_InstanceID/n);k=uG.w;float N=k<.5?95.:52.;
 vec2 r=h2(i+k*91.);float m=h1(i+7.+k);gl_Position=vec4(2,2,2,1);if(m<=.55)return;vec2 g=i+.2+.6*r;float el=g.y/N;if(el<.004||el>1.2)return;vec2 ae=vec2(g.x/N/cos(el),el);
 vec4 p=pos(ae);if(abs(p.x)>p.w*1.02||abs(p.y)>p.w*1.02)return;
 float f=uS.x*smoothstep(0.,.18,el)*textureLod(uE0,toMap(ae),0.).a;vec2 rg=textureLod(uRg,vec2(ae.x*.4+.5,.5),0.).xy;f*=smoothstep(-.0012,.0012,el-max(rg.x,rg.y));if(f<.003)return;
 q=(vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.)*.19;g+=q;el=g.y/N;gl_Position=pos(vec2(g.x/N/cos(el),el));
 col=mix(vec3(1.,.86,.7),vec3(.72,.85,1.),r.x)*(pow((m-.55)/.45,5.)*3.+.12)*(.75+.25*sin(uT*(1.5+3.*r.x)+r.y*40.))*f;}`;
const STAR=HEAD+`flat in vec3 col;flat in float k;in vec2 q;out vec4 o;void main(){o=vec4(col*exp(-dot(q,q)*(k<.5?210.:170.)),0);}`;
// 빗줄기 하나가 가는 네모 하나, 눈송이 하나가 네모 하나
const RAIN_V=HEAD+`uniform vec4 uG;uniform float uH;flat out vec2 a;out vec2 u;void main(){float f=uG.w,z=1.+f*.75;int n=int(uG.x);float col=uG.y+float(gl_InstanceID%n),sl=uP.z*.32;
 float fall=uT*(5.2+f*.6)*(.85+.3*h1(vec2(col,f)))+h1(vec2(col,f+5.))*40.;vec2 i=vec2(col,floor(fall)+float(gl_InstanceID/n));gl_Position=vec4(2,2,2,1);if(h1(i+f*17.)<1.-.62*uP.x)return;
 float cell=uH/(46.*z),hw=max(.09,1./cell);vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1);u=vec2((c.x*2.-1.)*hw,c.y);a=vec2(hw,(.6-.1*f)*mix(.6,1.,h1(i+2.))*.09/hw);
 float gy=(i.y+c.y-fall)/2.6,gx=(col+.5+u.x)/46.-gy*sl;gl_Position=vec4((vec2(gx/uMap.z/MY,gy)/z*2.-1.)/vec2(1,MY),0,1);}`;
const RAIN=HEAD+`flat in vec2 a;in vec2 u;out vec4 o;void main(){vec3 rc=mix(uFogF.xyz,vec3(dot(uFogF.xyz,vec3(.33))),.4)*1.35+.012;o=vec4(rc*(.38+.3*uP.x)*(1.-.12*uP.x)*a.y*smoothstep(a.x,.0,abs(u.x))*smoothstep(.0,.75,u.y)*smoothstep(1.,.93,u.y),0);}`;
const SNOW_V=HEAD+`uniform vec4 uG;flat out vec2 a;out vec2 u;void main(){float f=uG.w,z=2.2+f*f*.42+f*1.2;int n=int(uG.x);vec2 mv=vec2(uT*.09*(1.+uP.z)+f*3.7,uT*(.34-.015*f));
 vec2 i=vec2(uG.y+floor(mv.x)+float(gl_InstanceID%n),floor(mv.y)+float(gl_InstanceID/n)),r=h2(i+f*31.);gl_Position=vec4(2,2,2,1);if(h1(i+f*7.)>=.35+.55*uP.y)return;
 float rr=mix(.035,.085,r.x);u=(vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.)*rr*1.06;a=vec2(rr,f);vec2 g=i+.5+(r-.5)*.7+u-mv;g.x-=.12*sin(uT*.5+f*2.+g.y*1.3);gl_Position=vec4((vec2(g.x/uMap.z/MY,g.y)/z*2.-1.)/vec2(1,MY),0,1);}`;
const SNOW=HEAD+`flat in vec2 a;in vec2 u;out vec4 o;uniform sampler2D uBl;uniform vec2 uInv;void main(){float s=smoothstep(a.x,a.x*(a.y<1.5?.0:.35),length(u))*(a.y<1.5?.5:.85)*.85;o=vec4((max(textureLod(uBl,gl_FragCoord.xy*uInv,0.).rgb,uFogF.xyz)*1.25+.05)*s,s);}`;
// 숫자의 부호 거리장을 GPU 에서 만든다: 0 씨 뿌리기, 1 가장 가까운 경계 점 퍼뜨리기, 2 거리, 3 부드럽게, 4 베끼기
const SDF=HEAD+`uniform sampler2D uS1,uGl;uniform int uMode,uSt;out vec4 o;const ivec2 R=ivec2(512,256);
float cost(ivec2 p,vec2 q,bool in_){float x=texelFetch(uGl,ivec2(q),0).r,g=in_?(x<=0.?0.:max(0.,x-.5)):(x>=1.?0.:max(0.,.5-x));vec2 d=vec2(p)-q;return dot(d,d)+g*g;}
void main(){ivec2 p=ivec2(gl_FragCoord.xy);
 if(uMode==0){float x=texelFetch(uGl,p,0).r;o=vec4(x>0.?vec2(p):vec2(-1),x<1.?vec2(p):vec2(-1));}
 else if(uMode==1){o=vec4(-1);vec2 m=vec2(1e9);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){ivec2 n=p+ivec2(x,y)*uSt;if(any(lessThan(n,ivec2(0)))||any(greaterThanEqual(n,R)))continue;vec4 s=texelFetch(uS1,n,0);
  if(s.x>=0.){float c=cost(p,s.xy,false);if(c<m.x){m.x=c;o.xy=s.xy;}}if(s.z>=0.){float c=cost(p,s.zw,true);if(c<m.y){m.y=c;o.zw=s.zw;}}}}
 else if(uMode==2){vec4 s=texelFetch(uS1,p,0);o=vec4((sqrt(s.z<0.?1e4:cost(p,s.zw,true))-sqrt(s.x<0.?1e4:cost(p,s.xy,false)))/256.,0,0,1);}
 else if(uMode==3){vec2 c=gl_FragCoord.xy,z=1./vec2(R);o=.25*(textureLod(uS1,(c+.5)*z,0.)+textureLod(uS1,(c-.5)*z,0.)+textureLod(uS1,(c+vec2(.5,-.5))*z,0.)+textureLod(uS1,(c+vec2(-.5,.5))*z,0.));}
 else o=vec4(texelFetch(uS1,p,0).r,0,0,1);}`;
const DOWN=HEAD+`in vec2 v;out vec4 o;uniform sampler2D uS0;uniform vec3 uInv;void main(){int n=int(uInv.z);vec3 s=vec3(0);for(int j=0;j<n;j++)for(int i=0;i<n;i++)s+=min(textureLod(uS0,v+((vec2(i,j)+.5)/uInv.z-.5)*uInv.xy,0.).rgb,vec3(6.));o=vec4(s/uInv.z/uInv.z,1);}`;
// 열다섯 번 읽던 가우스 흐림을, 두 점 사이를 읽어 아홉 번으로 줄인다
const BLUR=HEAD+`in vec2 v;out vec4 o;uniform sampler2D uS1;uniform vec2 uDv;const vec2 K[4]=vec2[4](vec2(1.462571,1.76996),vec2(3.413382,1.086957),vec2(5.365865,.451804),vec2(7.,.086294));
void main(){vec3 s=textureLod(uS1,v,0.).rgb;for(int i=0;i<4;i++)s+=(textureLod(uS1,v+uDv*K[i].x,0.).rgb+textureLod(uS1,v-uDv*K[i].x,0.).rgb)*K[i].y;o=vec4(s/7.79003,1);}`;
const TONE=`
vec3 tm(vec3 x){x=max(x,0.)*.56*mix(vec3(1),vec3(1.14,.85,.96),uWarm);
 x=mat3(.86,.05,.045,.09,.87,.085,.05,.08,.87)*x;x=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);x=pow(sat(x),vec3(1./2.2));float l=dot(x,vec3(.2126,.7152,.0722));return sat(mix(vec3(l),x,1.34));}
float grain(){return(h1(gl_FragCoord.xy+fract(uT)*61.)-.5)/200.;}
`;
// 부드러운 판과 흐린 판의 색을 화면 색으로 미리 바꿔 둔다. 유리판 안쪽은 흐린 판에 유리 빛깔까지 입혀 둔다
const LOOK=HEAD+TONE+`in vec2 v;out vec4 o;uniform sampler2D uS0;void main(){o=vec4(tm(textureLod(uS0,v,0.).rgb),1);}`;
const TINT=HEAD+TONE+`in vec2 v;out vec4 o;uniform sampler2D uBl;void main(){vec3 s=tm(textureLod(uBl,v,0.).rgb);s=mix(vec3(dot(s,vec3(.3,.59,.11))),s,1.25);o=vec4(mix(mix(s,vec3(.035,.075,.13),.62),mix(s,vec3(.93,.965,1.),.60),uTone),1);}`;
// 유리판의 그림자는 넓고 흐리다. 넷에 하나짜리 작은 판에 모아 그려 두고, 바탕과 숫자를 칠할 때 곱한다
const SHADOW=`
float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float shadeOf(vec2 p,vec4 b,float r){vec2 hs=b.zw*.5,c=b.xy+hs;return .24*exp(-max(box(p-c+normalize(uSp.xy-c+1e-3)*16.*uDp+vec2(0,-8.*uDp),hs,min(r,min(hs.x,hs.y))),0.)/(20.*uDp));}
`;
const SHADE_V=HEAD+`uniform vec4 uB[24],uQ[24];flat out vec4 b;flat out float r;out vec2 p;void main(){b=uB[gl_InstanceID];vec4 q=uQ[gl_InstanceID];r=q.x;float m=90.*uDp;p=mix(b.xy-m,b.xy+b.zw+m,vec2(gl_VertexID&1,gl_VertexID>>1));gl_Position=q.y>.5?vec4(2,2,2,1):vec4(p.x/uSp.z*2.-1.,1.-p.y/uSp.w*2.,0,1);}`;
const SHADE=HEAD+SHADOW+`flat in vec4 b;flat in float r;in vec2 p;out vec4 o;void main(){o=vec4(0,0,0,shadeOf(p,b,r));}`;
// 바탕은 가장 큰 유리판의 안쪽(uHole)을 비우고 네 조각으로 그린다
const BACK_V=HEAD+`uniform vec4 uHole;out vec3 q;out vec2 z;void main(){vec2 s=uSp.zw;vec4 b=uHole,r=gl_InstanceID==0?vec4(0,0,s.x,b.y):gl_InstanceID==1?vec4(0,b.w,s):gl_InstanceID==2?vec4(0,b.yxw):vec4(b.zy,s.x,b.w);vec2 p=mix(r.xy,r.zw,vec2(gl_VertexID&1,gl_VertexID>>1))/s;p.y=1.-p.y;gl_Position=vec4(p*2.-1.,0,1);z=p;q=uH0.xyz*p.x+uH1.xyz*p.y+uH2.xyz;}`;
const BACK=HEAD+TONE+`in vec3 q;in vec2 z;out vec4 o;uniform sampler2D uTo,uSh;void main(){o=vec4(textureLod(uTo,q.xy/q.z,0.).rgb*textureLod(uSh,z,0.).r+grain(),1);}`;
// 숫자가 닿는 칸만 칠한다
const DIG_V=HEAD+`uniform vec4 uRun[128];out vec2 u;void main(){vec4 r=uRun[gl_InstanceID];u=mix(r.xy,r.zw,vec2(gl_VertexID&1,gl_VertexID>>1));vec2 p=(uDR.xy+u*uDR.zw)/uSp.zw;gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0,1);}`;
const DIG=HEAD+TONE+`in vec2 u;out vec4 o;uniform sampler2D uS0,uD,uBl,uSh;
float D(vec2 u){return textureLod(uD,u,0.).r;}
void main(){vec2 v=gl_FragCoord.xy/uSp.zw;vec3 c=textureLod(uS0,soft(v),0.).rgb;
float px=uDR.w,d=D(u)*px;vec2 as=vec2(uDR.w/uDR.z,1.),sd=normalize(uSp.xy-(uDR.xy+uDR.zw*.5)+1e-3);
float dsh=D(u+sd*.045*as)*px;float sh=smoothstep(-.085*px,.03*px,dsh);c*=1.-mix(.34,.42,uTone)*sh*(1.-smoothstep(-1.,1.,d));
float caus=smoothstep(-.05*px,.0,D(u+sd*.028*as)*px)*smoothstep(1.,-2.,d);c+=c*caus*.35;
if(d>=-1.5){
vec2 e=vec2(2.6/512.,2.6/256.);vec2 g=vec2(D(u+vec2(e.x,0))-D(u-vec2(e.x,0)),D(u+vec2(0,e.y))-D(u-vec2(0,e.y)))/vec2(2.*e.x*uDR.z/uDR.w,2.*e.y);
float w=.078*px,x=sat(d/w),r=1.-x,h=sqrt(max(1.-r*r,.0));float sl=r/max(h,.16);vec3 n=normalize(vec3(-g*sl*.95,1.));
vec2 of=n.xy*vec2(1.,-1.)*px*.42/uSp.zw;vec3 s;for(int k=0;k<3;k++){vec2 z=soft(v-of*(1.+.07*float(k-1)));s[k]=mix(textureLod(uS0,z,0.)[k],textureLod(uBl,z,0.)[k],.25);}
vec3 L=normalize(vec3(sd,.55));float df=dot(n,L);float fr=pow(1.-n.z,2.4);vec3 hf=normalize(L+vec3(0,0,1));float sp=pow(max(dot(n,hf),0.),90.)+.35*pow(max(dot(n,normalize(vec3(-sd,.5)+vec3(0,0,1))),0.),60.);
vec3 up=textureLod(uBl,soft(vec2(sat(v.x+n.x*.3),.93)),0.).rgb,am=vec3(max(max(up.r,up.g),up.b));am=max(am,vec3(.17,.20,.25)*(1.-uTone));
vec3 b=s*mix(1.12,1.0,uTone)*mix(vec3(1),vec3(.80,.90,1.),uTone)+am*mix(.10,.07,uTone)*(.4+.6*df);b=mix(b,am*vec3(.93,.98,1.03),mix(.13,.27,uTone)*(.35+.65*x));b=mix(b,up*1.15+am*.1,fr*.6);b*=mix(mix(.72,.42,uTone),1.,smoothstep(.0,.3,x+max(df,0.)*.22));
b+=(uLcc.xyz*.035+am*.9+.10)*sp*1.5;b+=(am*.95+.06)*smoothstep(2.8*uDp,.4*uDp,abs(d-1.6*uDp))*(.5+.9*sat(dot(-g,-sd)*-1.));
c=mix(c,b,smoothstep(-.9,.9,d));}
o=vec4(tm(c)*textureLod(uSh,v,0.).r+grain(),1);}`;
// 유리판 하나가 네모 다섯: 굴절이 있는 테두리 넷, 굴절이 없는 안쪽 하나. 차례대로 겹쳐 섞는다. ov 는 나중에 얹힐 판 가운데 이 조각에 그림자를 드리우는 것
const PANE_V=HEAD+`uniform vec4 uB[24],uQ[24];uniform int uN;flat out vec4 b,q;flat out ivec4 ov;flat out float core;out vec2 p;void main(){int i=gl_InstanceID/5,k=gl_InstanceID%5;b=uB[i];q=uQ[i];float s=min(b.z,b.w)*.5,w=min(q.z*uDp,s*.9),n=w+max(min(q.x,s)-w,0.)*.293+2.,m=q.y>.5?76.*uDp:2.;
 bool one=q.y>.5||s<n+6.;vec2 e=b.xy+b.zw,A=ceil(b.xy+n),E=floor(e-n);vec4 r=one?(k==0?vec4(b.xy-m,e+m):vec4(0)):k==0?vec4(b.xy-m,e.x+m,A.y):k==1?vec4(b.x-m,E.y,e+m):k==2?vec4(b.x-m,A.y,A.x,E.y):k==3?vec4(E.x,A.y,e.x+m,E.y):vec4(A,E);
 core=!one&&k==4?1.:0.;ov=ivec4(-1);int c=0;for(int j=i+1;j<uN&&c<4;j++)if(uQ[j].y<.5&&all(lessThan(r.xy,uB[j].xy+uB[j].zw+90.*uDp))&&all(greaterThan(r.zw,uB[j].xy-90.*uDp)))ov[c++]=j;
 p=mix(r.xy,r.zw,vec2(gl_VertexID&1,gl_VertexID>>1));gl_Position=vec4(p.x/uSp.z*2.-1.,1.-p.y/uSp.w*2.,0,1);}`;
const PANE=HEAD+TONE+SHADOW+`flat in vec4 b,q;flat in ivec4 ov;flat in float core;in vec2 p;out vec4 o;uniform vec4 uB[24],uQ[24];uniform sampler2D uS0,uBl,uPb;
float above(){float s=1.;for(int k=0;k<4&&ov[k]>=0;k++)s*=1.-shadeOf(p,uB[ov[k]],uQ[ov[k]].x);return s;}
vec2 at(vec2 p){p/=uSp.zw;return soft(vec2(p.x,1.-p.y));}
vec2 drops(vec2 p,out float m){m=0.;vec2 n=vec2(0);for(int k=0;k<3;k++){float f=float(k),s=(k==0?64.:k==1?34.:17.)*uDp;vec2 g=p/s;vec2 i=floor(g);if(h1(i+f*3.)>.62*uP.x+(k==2?.1:0.))continue;vec2 r=h2(i+f*13.);float a=fract(r.x*7.+uT*(.03+.05*r.y));float rr=(k==0?.24:.26)*r.y*smoothstep(0.,.12,a)*smoothstep(1.,.8,a);vec2 q=g-i-.5-(r-.5)*.45;if(k==0)q.y-=.3*(a-.5)*step(.5,r.x);q.y*=.86;float d=length(q);if(d<rr){float z=d/rr;n+=q/rr*z;m=max(m,smoothstep(1.,.8,z));}}return n;}
vec3 wet(vec3 s,vec2 of){if(uP.x>.01){float dm;vec2 dn=drops(p+vec2(q.w*37.,0),dm);if(dm>0.){vec3 z=tm(textureLod(uS0,at(p-of-dn*42.*uDp),0.).rgb);s=mix(s,mix(z,s,.62)+.05*(-dn.y),dm*.45);s+=dm*.09*smoothstep(.35,.9,dot(-dn,vec2(.5,.8)));}}return s;}
vec3 lid(vec3 s,float cap){return s*min(1.,mix(cap,9.,uTone)/max(dot(s,vec3(.3,.59,.11)),.001));}
void main(){float up=.035*smoothstep(.0,1.,1.-(p.y-b.y)/b.w)*(1.-uTone);
 if(core>.5){o=vec4((lid(wet(textureLod(uPb,at(p),0.).rgb,vec2(0)),.345)+up)*above()+grain(),1);return;}
 vec2 hs=b.zw*.5,ct=b.xy+hs,l=p-ct;float r=min(q.x,min(hs.x,hs.y)),d=box(l,hs,r);vec2 sd=normalize(uSp.xy-ct+1e-3);bool small=q.y>.5;
 float dk0=0.;if(d>0.){if(!small){if(d>=1.){o=vec4(0);return;}}else{float s=box(l+sd*16.*uDp+vec2(0,-8.*uDp),hs,r);dk0=.30*exp(-max(s,0.)/(9.*uDp));
  // 손잡이의 그림자는 유리판 위에 얹힌다. 여덟 단계로 끊긴 화면에 겹치면 띠가 보이므로 어두워진 만큼만 고운 잡음을 얹어 푼다
  if(d>=1.){float n=min(1.,dk0*40.);o=vec4(vec3(n*h1(gl_FragCoord.xy+fract(uT)*61.)/255.),dk0+n*.00196/mix(.22,.72,uTone));return;}}}
 vec2 e=vec2(.75,0);vec2 g=normalize(vec2(box(l+e.xy,hs,r)-box(l-e.xy,hs,r),box(l+e.yx,hs,r)-box(l-e.yx,hs,r))+1e-5);
 float w=min(q.z*uDp,min(hs.x,hs.y)*.9),x=sat(-d/w),k=1.-x,h=sqrt(1.-k*k);float sl=k/max(h,.2);
 vec2 of=g*min(sl,2.6)*w*(small?.95:1.15);if(small)of+=l*.22;
 vec3 s;if(k<=0.&&!small)s=textureLod(uBl,at(p),0.).rgb;// 가장자리에서 먼 곳은 굴절이 없다
 else for(int j=0;j<3;j++){vec2 z=at(p-of*(1.+.085*float(j-1)));s[j]=mix(textureLod(uBl,z,0.)[j],textureLod(uS0,z,0.)[j],small?.75:.55*k*k);}
 s=tm(s);s=mix(vec3(dot(s,vec3(.3,.59,.11))),s,1.25);
 float tr=mix(.35,1.,smoothstep(.0,.95,x));vec3 li=mix(s,vec3(.93,.965,1.),(small?.5:.60)*tr),dk=mix(s,vec3(.035,.075,.13),(small?.42:.62)*tr);
 dk+=small?.07:.0;if(small)li*=vec3(.86,.92,.98);s=mix(dk,li,uTone);if(!small)s=wet(s,of);s=lid(s,mix(.95,.345,smoothstep(.08,.5,x)));
 float f=dot(g,sd),rim=pow(sat(f),1.6)+.55*pow(sat(-f),2.4)+.16;float ln=smoothstep(1.9*uDp,.3*uDp,abs(d+1.1*uDp));vec3 rc=mix(vec3(1),vec3(1.,.90,.76),uWarm);
 s+=rc*rim*ln*mix(.62,.85,uTone);s+=rc*(pow(sat(f),2.)*.26+pow(sat(-f),3.)*.16)*pow(k,2.2);
 s*=1.-.16*pow(k,5.)*sat(.5-f);s+=up;
 float a=smoothstep(.8,-.8,d);o=vec4((s*above()+grain())*a,1.-(1.-a)*(1.-dk0));}`;
// 바람 원판 속 흐름선. 살짝 휜 선 하나가 네모 하나
const FLOW_V=HEAD+`flat out vec4 a;out vec2 u,m;void main(){float id=float(gl_InstanceID);vec2 r=h2(vec2(id,3.)),d=uFl.zw,n=vec2(d.y,-d.x);float z=h1(vec2(id,11.)),W=uFw.z,l=uFw.w*(.5+z)*W+.02*W,w=(.75+z)*uDp;
 vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1);u=vec2(mix(-w,l+w,c.x),mix(-w,.003*W+w,c.y));vec2 p=fract(r+uFl.xy*(.6+z))*W-d*u.x+n*u.y;m=p/W-.5;a=vec4(l,w*.5,.25+.6*z,.006*W);p=(uFw.xy+p)/uSp.zw;gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0,1);}`;
const FLOW=HEAD+`flat in vec4 a;in vec2 u,m;out vec4 o;void main(){float t=sat(u.x/a.x),d=length(vec2(u.x-t*a.x,u.y-2.*t*(1.-t)*a.w)),r=length(m)/.70710678;
 float k=smoothstep(a.y+.6,a.y-.6,d)*a.z*.5*(r<.62?mix(.2,1.,sat((r-.38)/.24)):sat((.7-r)/.08));o=vec4(mix(vec3(1),vec3(.027,.114,.192),uTone)*k,k);}`;

async function initGL(){const cv=$('#sky');
 // 깊이 버퍼는 쓰지 않는데도 매 장 화면 크기만큼 읽고 쓰므로 끈다
 gl=cv.getContext('webgl2',{antialias:false,alpha:false,depth:false,stencil:false,powerPreference:'high-performance'});if(!gl||!gl.getExtension('EXT_color_buffer_float'))throw 0;
 let lost=0;cv.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=1;draw=()=>{};flat()});
 // 셰이더는 한꺼번에 맡기고, 다 될 때까지 화면을 막지 않고 기다린다
 const par=gl.getExtension('KHR_parallel_shader_compile'),sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);return x},made=new Map(),vs=s=>made.get(s)||made.set(s,sh(gl.VERTEX_SHADER,s)).get(s);
 const P={},SRC={noise:[NOISE],weather:[WEATHER],ridge:[RIDGE],wave:[WAVE],atm:[ATM],cloud:[CLOUD],plate:[PLATE],sky:[SKY,SKY_V],sea:[SEA,SEA_V],sdf:[SDF],down:[DOWN],blur:[BLUR],look:[LOOK],tint:[TINT],back:[BACK,BACK_V],dig:[DIG,DIG_V],shade:[SHADE,SHADE_V],pane:[PANE,PANE_V],flow:[FLOW,FLOW_V],star:[STAR,STAR_V],aurora:[AURORA],rain:[RAIN,RAIN_V],snow:[SNOW,SNOW_V]},make=k=>{const[f,v=FULL]=SRC[k],p=gl.createProgram(),fs=sh(gl.FRAGMENT_SHADER,f);gl.attachShader(p,vs(v));gl.attachShader(p,fs);gl.linkProgram(p);return P[k]={p,fs,u:{}}};
 // 별, 오로라, 비, 눈은 첫 화면에 나올 때만 함께 준비하고, 아니면 연 다음에 준비한다
 const later=['star','aurora','rain','snow'],night=A.el<-3,soon=[night,night&&C[S.city].n==='레이캬비크',A.pr>0&&!A.snow,A.pr>0&&!!A.snow];for(const k in SRC)if(!later.includes(k)||soon[later.indexOf(k)])make(k);
 // 텍스처마다 자리를 하나씩 정해 두고 다시 묶지 않는다
 const UNIT={};['uSky','uKA','uKB','uRg','uAu','uEnv','uFb','uS0','uBl','uD','uB3','uE3','uWe','uGl','uS1','uE0','uTo','uPb','uHi','uSk','uSh'].forEach((n,i)=>UNIT[n]=i);let cur;
 const loc=n=>n in cur.u?cur.u[n]:cur.u[n]=gl.getUniformLocation(cur.p,n),use=k=>{cur=P[k];gl.useProgram(cur.p)},U=(n,...a)=>gl[`uniform${a.length}f`](loc(n),...a);
 const bind=(n,t,k=gl.TEXTURE_2D)=>{gl.activeTexture(gl.TEXTURE0+UNIT[n]);gl.bindTexture(k,t)};
 const ready=k=>{const p=P[k]||make(k);if(p.ok)return true;if(par&&!gl.getProgramParameter(p.p,par.COMPLETION_STATUS_KHR))return false;if(!gl.getProgramParameter(p.p,gl.LINK_STATUS))throw Error(k+': '+(gl.getShaderInfoLog(p.fs)||gl.getProgramInfoLog(p.p)));
  use(k);const g=gl.getUniformBlockIndex(p.p,'G');if(g!==gl.INVALID_INDEX)gl.uniformBlockBinding(p.p,g,k==='cloud'?1:0);for(const n in UNIT){const l=gl.getUniformLocation(p.p,n);if(l)gl.uniform1i(l,UNIT[n])}return p.ok=true};
 const tick=()=>new Promise(r=>setTimeout(r,4));for(const k in P){while(!lost&&!ready(k))await tick();if(lost)throw 0}
 gl.bindVertexArray(gl.createVertexArray());const tri=(n=1,v=4)=>gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,v,n),grid=(y0,y1,map,rows)=>{U('uBand',y0,y1,map,rows);tri(rows,130)};
 // 값 묶음은 둘: 지금 장에 쓰는 것(0)과, 그리고 있는 구름 지도가 시작할 때의 것(1)
 const AT={},G0=new Float32Array(BLOCK.length*4);BLOCK.forEach((n,i)=>AT[n]=i*4);const ubo=[0,1].map(i=>{const b=gl.createBuffer();gl.bindBuffer(gl.UNIFORM_BUFFER,b);gl.bufferData(gl.UNIFORM_BUFFER,G0.byteLength,gl.DYNAMIC_DRAW);gl.bindBufferBase(gl.UNIFORM_BUFFER,i,b);return b});
 const put=(n,a,b=0,c=0,d=0)=>{const i=AT[n];G0[i]=a;G0[i+1]=b;G0[i+2]=c;G0[i+3]=d},send=i=>{gl.bindBuffer(gl.UNIFORM_BUFFER,ubo[i]);gl.bufferSubData(gl.UNIFORM_BUFFER,0,G0)};
 const par2=(k,w,f=gl.LINEAR)=>{gl.texParameteri(k,gl.TEXTURE_MIN_FILTER,f);gl.texParameteri(k,gl.TEXTURE_MAG_FILTER,f);for(const a of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(k,a,w)};
 const target=(w,h,fmt=gl.RGBA16F,wrap=gl.CLAMP_TO_EDGE,filter)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE31);gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,fmt,w,h);par2(gl.TEXTURE_2D,wrap,filter);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f,w,h,free(){gl.deleteTexture(t);gl.deleteFramebuffer(f)}}};
 // 새로 다 그릴 판(clean)은 앞 내용을 읽어 오지 않게 한다
 const to=(t,clean=1)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,t?t.f:null);gl.viewport(0,0,t?t.w:w,t?t.h:h);if(clean)gl.invalidateFramebuffer(gl.FRAMEBUFFER,[t?gl.COLOR_ATTACHMENT0:gl.COLOR])};
 const blend=(a,b)=>{gl.enable(gl.BLEND);gl.blendFunc(a,b)},noBlend=()=>gl.disable(gl.BLEND),fade=k=>{blend(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA);gl.blendColor(0,0,0,k)};
 const crop=(t,x0,x1,y0,y1)=>{gl.enable(gl.SCISSOR_TEST);const a=Math.floor(x0*t.w),b=Math.floor(y0*t.h);gl.scissor(a,b,Math.ceil(x1*t.w)-a,Math.ceil(y1*t.h)-b)},noCrop=()=>gl.disable(gl.SCISSOR_TEST);
 const tex3=(n,f)=>{const t=gl.createTexture();bind(n,t,gl.TEXTURE_3D);gl.texStorage3D(gl.TEXTURE_3D,1,f,96,96,96);par2(gl.TEXTURE_3D,gl.REPEAT);gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_WRAP_R,gl.REPEAT);return t};
 {const b=tex3('uB3',gl.R8),e=tex3('uE3',gl.RG8),f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.viewport(0,0,96,96);use('noise');for(let z=0;z<96;z++){gl.framebufferTextureLayer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,b,0,z);gl.framebufferTextureLayer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT1,e,0,z);if(!z)gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);U('uZ',(z+.5)/96);tri()}gl.deleteFramebuffer(f)}
 const HDR=gl.R11F_G11F_B10F,LDR=gl.RGB10_A2,sky=target(256,160),skyK=target(256,160),weather=target(96,96,gl.R16F,gl.REPEAT),ridge=target(4096,1),aurora=target(2048,2),wave=target(1024,1024,gl.R8,gl.REPEAT);to(wave);use('wave');tri();
 for(const [n,t] of [['uSky',sky],['uSk',skyK],['uWe',weather],['uRg',ridge],['uAu',aurora],['uFb',wave]])bind(n,t.t);
 // 전체 픽셀 수에 상한을 두어 큰 화면에서도 한 장의 값이 끝없이 커지지 않는다. 또렷한 판(유리 가장자리와 숫자)과 부드러운 판(하늘과 바다)의 해상도를 나눈다.
 // 그림 장치가 없어 CPU 로 그리는 곳은 처음부터 작게 시작한다
 const dbg=gl.getExtension('WEBGL_debug_renderer_info');let q=/swiftshader|llvmpipe|software|basic render/i.test(gl.getParameter(dbg?dbg.UNMASKED_RENDERER_WEBGL:gl.RENDERER))?.3:1;
 const FINE=7.5e6,SOFT=2.5e6,MY=1.02;let hi,E0,E,S0,T0,D0,B0,B1,PB,Sh,w=0,h=0,dpr=1,dpr0=0,cw=1,ch=1,kind=-1,fresh=1,resize=1;new ResizeObserver(()=>resize=dirty=1).observe(cv);
 function size(){if(!resize&&dpr0===devicePixelRatio)return;resize=0;dpr0=devicePixelRatio||1;cw=cv.clientWidth||1;ch=cv.clientHeight||1;dpr=Math.min(dpr0,1.75,Math.sqrt(FINE*q/cw/ch));const W=Math.round(cw*dpr),H=Math.round(ch*dpr),m=small()?1:0;if(W===w&&H===h&&m===kind)return;if(Math.abs(W/H-w/h)>.002)fresh=1;w=cv.width=W;h=cv.height=H;for(const t of [S0,T0,D0,B0,B1,PB,Sh])t?.free();
  const s=Math.min(dpr,Math.sqrt(SOFT*q/cw/ch)),f=Math.min(dpr0,1.75)/7.1,sw=Math.round(cw*s),sh=Math.round(ch*s*MY),bw=Math.round(cw*f),bh=Math.round(ch*f*MY);S0=target(sw,sh,HDR);T0=target(sw,sh,LDR);D0=target(bw,bh,HDR);B1=target(bw,bh,HDR);B0=target(bw,bh,HDR);PB=target(bw,bh,LDR);Sh=target(Math.ceil(cw/4),Math.ceil(ch/4),gl.R16F);bind('uSh',Sh.t);bind('uS0',S0.t);bind('uTo',T0.t);bind('uBl',B0.t);bind('uPb',PB.t);
  if(m!==kind){kind=m;for(const t of [...hi||[],E0,E])t?.free();const a=m?560:1536,b=m?512:608,k=q<1?.5:1;hi=[0,1,2].map(()=>target(a*k,b*k));gl.clearColor(0,0,0,1);for(const t of hi){to(t);gl.clear(gl.COLOR_BUFFER_BIT)}E0=target(a*k,b*k);E=target(m?512:1280,200,HDR);bind('uE0',E0.t);bind('uEnv',E.t);fresh=1}dirty=1}
 // 온도 숫자: 부호 거리장으로 바꿔 유리의 두께로 쓴다. 숫자가 바뀌면 거리장이 섞이며 녹아 이어진다.
 const DW=512,DH=256,glyph=gl.createTexture();bind('uGl',glyph);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,DW,DH);par2(gl.TEXTURE_2D,gl.CLAMP_TO_EDGE,gl.NEAREST);const J=[0,1].map(()=>target(DW,DH,gl.RGBA16F,gl.CLAMP_TO_EDGE,gl.NEAREST)),goalT=[0,1].map(()=>target(DW,DH,gl.R16F)),have=target(DW,DH,gl.R16F);bind('uD',have.t);
 const c2=document.createElement('canvas');c2.width=DW;c2.height=DH;const cx=c2.getContext('2d',{willReadFrequently:true});let shown='',want='',ink=null,anim=0,font=0,runs=0,aim=0,CW=64,CH=32,cells=new Uint8Array(CW*CH),old=new Uint8Array(CW*CH);const RUN=new Float32Array(512);
 function field(s){cx.fillStyle='#000';cx.fillRect(0,0,DW,DH);cx.fillStyle='#fff';let fs=236;const F=x=>`600 ${x}px Sora`;cx.font=F(fs);cx.letterSpacing='-10px';const m=cx.measureText(s).width;if(m>DW-44)fs*=(DW-44)/m;cx.font=F(fs);cx.textAlign='center';cx.textBaseline='alphabetic';cx.fillText(s.replace('-','−'),DW/2,DH/2+(cx.measureText('0').actualBoundingBoxAscent)/2);
  const a=new Uint32Array(cx.getImageData(0,0,DW,DH).data.buffer);ink=a;bind('uGl',glyph);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,DW,DH,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(a.buffer));
  noBlend();noCrop();use('sdf');const pass=(o,i,m,st=0)=>{to(o);if(i)bind('uS1',i.t);gl.uniform1i(loc('uMode'),m);gl.uniform1i(loc('uSt'),st);tri()};pass(J[0],null,0);let k=0;for(const st of [1,256,128,64,32,16,8,4,2,1,1]){pass(J[1-k],J[k],1,st);k=1-k}pass(goalT[0],J[k],2);pass(goalT[1],goalT[0],3);pass(goalT[0],goalT[1],3);
  const c=new Uint8Array(CW*CH);for(let y=0;y<DH;y++)for(let x=0;x<DW;x++)if(a[y*DW+x]&255)c[(y>>3)*CW+(x>>3)]=1;return c}
 // 글자가 있는 칸과 그 그림자가 닿는 칸만 그린다. 그림자는 빛의 반대쪽으로 밀려 있다. 단위는 거리장의 점, 빛의 방향은 열여섯 갈래로 나눠 그만큼(2.5) 여유를 둔다
 function rows(){runs=0;const n=new Uint8Array(CW*CH),R=.085*DH+1+2.5,X=-Math.cos(aim*Math.PI/8)*.045*DH,Y=-Math.sin(aim*Math.PI/8)*.045*DH,A=x=>Math.max(0,Math.floor(x/8)),x0=X-R,x1=X+R+8,y0=Y-R,y1=Y+R+8;
  for(let y=0;y<CH;y++)for(let x=0;x<CW;x++)if(cells[y*CW+x]|old[y*CW+x])for(let j=A(y*8+y0),J=Math.min(CH-1,A(y*8+y1));j<=J;j++)n.fill(1,j*CW+A(x*8+x0),j*CW+Math.min(CW-1,A(x*8+x1))+1);
  for(let y=0;y<CH;y++)for(let x=0;x<CW;x++){if(!n[y*CW+x])continue;const s=x;while(x<CW&&n[y*CW+x])x++;if(runs<128)RUN.set([s/CW,y/CH,x/CW,(y+1)/CH],runs++*4)}}
 digits=s=>{want=s;if(font)dirty=1};
 // 녹아 이어지는 0.6초 동안만 섞는다
 function melt(dt){if(font&&want!==shown){const first=!shown;shown=want;for(let i=0;i<old.length;i++)old[i]|=cells[i];cells=field(want);anim=first||still?1e-6:.6;rows()}if(!anim)return;anim-=dt;to(have,0);use('sdf');bind('uS1',goalT[0].t);gl.uniform1i(loc('uMode'),4);fade(anim>0?1-.8**(dt*60):1);tri();noBlend();if(anim<=0){anim=0;old.fill(0);rows()}}
 document.fonts.load('600 200px Sora','0123456789°−').finally(()=>{font=1;dirty=1});
 // 넓은 화면에서 숫자 아래쪽이 요약 카드에 걸리면 걸리는 만큼만 오른쪽으로 비킨다
 let dgx=0,dgT=0,dgK='',dgF=null;const dodge=(r,dw,dh)=>{if(innerWidth<1440||!ink)return 0;const s=eS.getBoundingClientRect(),k=[r.left,r.width,r.height,s.right,s.top-r.top].map(Math.round).join();if(k===dgK&&dgF===ink)return dgT;dgK=k;dgF=ink;
  const y0=Math.max(0,Math.floor((s.top-r.top-(r.height-dh)/2)/dh*DH));let x=DW;for(let y=y0;y<DH;y++)for(let i=0;i<x;i++)if((ink[y*DW+i]&255)>127){x=i;break}return dgT=x===DW?0:Math.max(0,s.right+12-(r.left+(r.width-dw)/2+x/DW*dw))};
 const eD=$('#digits'),eW=$('.wind'),eS=$('.sum');let PL=[];panels=()=>{PL=$$('[data-g]').map((e,i)=>{const[r,k=0]=e.dataset.g.split(',').map(Number);return{e,r,k,i}})};panels();

 /* 구름 지도: 둘(KA, KB)을 섞어 보여 주면서 다음 것(KN)을 세로 조각으로 나눠 그린다. 하늘이 바뀌는 동안은 빠르게, 고요하면 천천히 겹쳐 간다 */
 const NS=32;let KA,KB,KN,ta=0,tk=1,live=1,done=0,nth=0,mapN=0,Wd=[0,0,0],sp;
 const strips=n=>{n=Math.min(n,NS-done);if(n<=0)return;const x=(sp.x1-sp.x0)/NS;to(KN.t,0);use('cloud');crop(KN.t,sp.x0+x*done,sp.x0+x*(done+n),sp.y0,sp.y1);U('uF',KN.f);bind('uHi',KN.p?KN.p.t.t:sky.t);U('uHk',...KN.d,KN.k);U('uBx',sp.x0,sp.y0,sp.x1,sp.y1);U('uHs',KN.p?KN.p.s:0);U('uDi',KN.i);tri();noCrop();done+=n};
 // k: 앞 지도와 섞는 정도(1이면 새로). 잡음이 여러 장에 걸쳐 고르게 풀린다
 const begin=k=>{KN={t:hi.find(t=>t!==KA?.t&&t!==KB?.t),s:live?.75:clamp((k-.25)*2.5),i:live?1:0,W:[...Wd],k,p:KB,d:KB?Wd.map((x,i)=>x-KB.W[i]):[0,0,0],f:live?0:mapN++%64};done=0;send(1);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,sky.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,skyK.f);gl.blitFramebuffer(0,0,256,160,0,0,256,160,gl.COLOR_BUFFER_BIT,gl.NEAREST)};
 const turn=()=>{KA=KB;KB=KN;bind('uKA',KA.t.t);bind('uKB',KB.t.t)};
 const span=()=>live?.05:nth<4?.16:clamp(1.1/Math.max(Math.abs(V.wx),.1),.16,.8),mixK=()=>clamp((time-ta)/tk);
 // 화면에 쓰는 값은 전부 부드럽게 따라간다
 let V=null,time=0,drift=0,last=0,settle=0,flash=0,nextF=4,mx=0,my=0,sx=0,sy=0,sc=0,fx=0,fy=0,baked='',calm=0,held=0,age=9,e0t=-1,lag=0,scr=-1,cam=[1,0,0],was=[1,0,0],base=[1,1,0,0],warm=0,frame=0,slow=0,cnt=0;
 addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5},{passive:true});
 function goalV(){const c=C[S.city],a=hv===S.h?A:at(c,S.day,hv),hw=Math.atan((small()?.62:.6)*tanF()*innerWidth/innerHeight);const e=a.el>0?30*(1-Math.exp(-a.el/30)):a.el;
  return{el:e,az:a.ha/90*hw,rel:a.el,mel:26*Math.cos(clamp((((a.ha+180+540)%360)-180)/100,-1.5,1.5)*Math.PI/2),maz:(((a.ha+180+540)%360)-180)/90*hw,cl:a.cl,rn:a.snow?0:clamp(a.pr/4.5),sn:a.snow?clamp(a.pr/1.4,0,1):0,fall:clamp(a.pr/2.4),w:a.w,wx:-Math.sin(a.dir*rad)*a.w,ridge:c.ridge,seed:c.seed,snowy:c.n==='삿포로'?1:c.n==='레이캬비크'?.75:0,aur:c.n==='레이캬비크'?1:0,st:a.storm||0,tone:root.classList.contains('dark')?0:1,h:hv,wy:Math.cos(a.dir*rad)*a.w}}
 const tanF=()=>Math.tan((small()?33:25.5)*rad);
 const sunT=el=>{const e=Math.max(el,-1.5),m=1/(Math.max(Math.sin(e*rad),0)+.50572*Math.max(e+6.08,.5)**-1.6364);return[.052,.118,.272].map(k=>Math.exp(-m*k))};
 // 지금 화면의 점 → 부드러운 판의 점. 카메라는 제자리에서 돌기만 하므로 판을 다시 그리지 않고도 정확히 옮겨 볼 수 있다
 const warp=()=>{const[t,p,y]=cam,a=w/h,[X,Y,p0,y0]=base,cp=Math.cos(p),s=Math.sin(p),c0=Math.cos(p0),s0=Math.sin(p0),cy=Math.cos(y-y0),sy=Math.sin(y-y0),f=(x,y,z)=>{const b=y*cp+z*s,c=z*cp-y*s,u=x*cy+c*sy,v=c*cy-x*sy,B=b*c0-v*s0,Z=v*c0+b*s0;return[.5*(Z+u/X),.5*(Z+B/Y),Z]};put('uH0',...f(2*a*t,0,0));put('uH1',...f(0,2*t,0));put('uH2',...f(-a*t,-t,1))};
 // t: 화면 시각(ms). 돌려주는 값 없이 필요한 판만 그린다
 draw=t=>{if(still&&!dirty&&settle>=18&&!anim)return;size();const g=goalV(),dtm=Math.min(.05,(t-last)/1000||.016),ez=r=>1-(1-r)**(dtm*60);last=t;let mv=0,cut=0;
  if(!V||still){V=g;mv=!still||dirty===1||fresh?1:0}else for(const k in g){const r=k==='tone'?.16:k==='seed'||k==='ridge'?.09:.1,d=g[k]-V[k];if(k==='seed'&&Math.abs(d)>.001){V[k]=g[k];mv=cut=1;continue}
   if(k==='h'&&Math.abs(d)>6){V[k]=g[k];mv=1;for(const q of [KA,KB,KN])if(q){q.W[0]+=d*.55;q.W[2]+=d*.18}continue}
   V[k]+=d*ez(r);if(k!=='wy')mv=Math.max(mv,Math.abs(d)/(k==='el'||k==='az'||k==='rel'||k==='mel'?4:k==='w'||k==='wx'?8:1))}
  if(!still){time+=dtm;drift+=dtm*.0045*V.wx;const v=(.0008+V.w*.0011)*dtm*60/(Math.hypot(V.wx,V.wy)||1);fx=(fx+V.wx*v)%1e4;fy=(fy+V.wy*v)%1e4}
  sx+=(mx-sx)*(still?1:ez(.05));sy+=(my-sy)*(still?1:ez(.05));const H=root.scrollHeight-innerHeight;sc+=((H>0?scrollY/H:0)-sc)*(still?1:ez(.12));lag+=dtm;frame++;
  cam=[tanF(),mix(small()?15:13,small()?2:-1.5,sc)*rad-sy*.02,sx*.045];if(V.st>.5&&!still){if(time>nextF){flash=1;nextF=time+6+Math.random()*7}flash*=1-ez(.1)}else flash=0;
  Wd=[V.h*.55-drift,time*.0006,V.h*.18];if(mv>.02||fresh)calm=time+.15;const F=ch/2/cam[0],far=(a,b)=>(Math.abs(a[a.length-1]-b[b.length-1])+Math.abs(a[a.length-2]-b[b.length-2]))*F;
  // 하늘이 바뀌거나 비, 눈, 번개처럼 빠른 것이 있으면 매 장, 아니면 1초에 서른 번만 하늘을 다시 그린다. 그 사이 카메라가 움직인 만큼은 옮겨 비춘다
  const quick=fresh||dirty===1||mv>.002||V.rn>.01||V.sn>.01||flash>.01,busy=quick||dirty||anim||want!==shown||ask.length||scrollY!==scr||far(cam,was)>.06||V.w*dtm>.055;age+=dtm;
  if(!still&&!busy&&!held){held=1;put('uLM',G0[AT.uLM],G0[AT.uLM+1],G0[AT.uLM+2],mixK());step(dtm);gl.flush();return}held=0;
  const soft=still?quick||dirty||settle<16:quick||age>=.026||Math.abs(cam[2]-base[3])*F>5||Math.abs(cam[1]-base[2])*F>ch*.009;was=cam;scr=scrollY;melt(still?1:lag);
  paint(mv,cut,dtm,soft,F);lag=0;dirty=0;fresh=0;watch(dtm)};
 // 오래 느리면(초당 37장 아래가 여섯 해 가운데 넷) 한 번만 해상도를 낮춘다
 const watch=d=>{if(still||q<1||d>=.05)return;cnt++;slow+=d;if(cnt===180){if(slow/180>.027){q=.55;w=0;kind=-1;resize=1}cnt=slow=0}};
 const step=dt=>{const k=mixK(),need=Math.ceil(clamp((time+dt-ta)/tk)*NS)-done;if(k<1)strips(need)};
 function paint(mv,cut,dtm,soft,F){
  const D=ss(-7,4,V.rel),night=1-ss(-13,-3,V.rel),low=ss(14,1,V.rel)*ss(-9,-1,V.rel),ov=ss(.62,.95,V.cl),wet=Math.max(V.rn,V.sn*.7,V.fall);
  const ex=V.rel>8?1:V.rel>0?mix(1.35,1,ss(0,9,V.rel)):V.rel>-6?mix(4.6,1.35,ss(-6,0,V.rel)):mix(3.2,4.6,ss(-13,-6,V.rel));
  const e=V.el*rad,az=V.az,su=[Math.sin(az)*Math.cos(e),Math.sin(e),Math.cos(az)*Math.cos(e)],me=V.mel*rad,mo=[Math.sin(V.maz)*Math.cos(me),Math.sin(me),Math.cos(V.maz)*Math.cos(me)];
  const lit=ss(-5,-.5,V.rel),T1=sunT(V.rel+1.2),dim=1-.86*ov,t3=(T1[0]+T1[1]+T1[2])/3,sc0=T1.map((x,i)=>mix(x,t3*[.95,1,1.06][i],ov*.85)*9*ex*lit*dim),moonL=night*(1-lit)*ss(-2,8,V.mel),L=lit>.02?su.map((x,i)=>i===1?Math.max(x,.05):x):mo,Lc=lit>.02?sc0:[.42,.55,.85].map(x=>x*moonL*.42*(1-.7*ov));
  const day=[.30,.46,.72],dusk=[.34,.27,.40],nt=[.018,.028,.052],amb=[0,1,2].map(i=>mix(nt[i],mix(dusk[i]*.75,day[i],ss(1,16,V.rel)),ss(-9,0,V.rel))),gm=(amb[0]+amb[1]+amb[2])/3,grey=mix(1,1.02-.5*Math.max(V.rn,V.fall*(1-V.sn)*.8)+.12*V.sn,ov),cool=[.9,1,1.13],At=amb.map((x,i)=>mix(x*1.5,gm*1.75*cool[i],ov)*grey),Ab=amb.map((x,i)=>mix(x*.72+T1[i]*.10*lit*low,gm*.95*cool[i],ov)*grey*(1-.3*V.st)*mix(1,.62,ov));
  const fog=clamp(.12*ov+.6*V.sn+.42*V.rn),fc=[0,1,2].map(i=>mix(At[i],gm*1.2*grey*[.93,1,1.09][i],.7)*mix(.9,1.12,V.sn));
  const map=[(small()?32:52)*rad,56*rad],asp=w/h/MY;if(soft)base=[cam[0]*w/h,cam[0]*MY,cam[1],cam[2]];
  // 하늘 지도에서 화면에 보일 수 있는 범위만 계산한다
  {const p=(small()?15:13)*rad+.01,Y=cam[0]*MY,a=Math.atan(cam[0]*cw/ch/(Math.cos(p)-Y*Math.sin(p)))+.045,x=Math.min(.5,a/map[0]*.5),y=e=>clamp(e/map[1])**.625;sp={x0:.5-x,x1:.5+x,y0:y(.022),y1:y(p+Math.atan(Y)+.02)}}
  // 해의 화면 위치: 모든 유리의 가장자리 빛이 이 점을 향한다
  const Ld=lit>.02?su:mo,ya=Ld[1]*Math.cos(cam[1])-Ld[2]*Math.sin(cam[1]),zc=Math.max(.2,Ld[2]*Math.cos(cam[1])+Ld[1]*Math.sin(cam[1])),spx=(.5+.5*(Ld[0]/zc-cam[2])/(cam[0]*w/h))*w,spy=(.5-.5*ya/zc/cam[0])*h;
  const r=eD.getBoundingClientRect(),dw=Math.min(r.width*(small()?1.16:1.04),r.height*2.1),dh=dw/2,dg=dodge(r,dw,dh);dgx=still||frame<3?dg:dgx+(dg-dgx)*(1-.88**(lag*60));if(Math.abs(dg-dgx)>.05)dirty=2;
  const wr=eW.getBoundingClientRect(),wl=Math.hypot(V.wx,V.wy)||1,star=night*(1-ov)*1.15,aur=V.aur>.01&&ready('aurora')?V.aur*night*(1-ov)*.62:0;
  put('uMap',map[0],map[1],asp,dpr);put('uCam',base[1],base[2],base[3],time);put('uSunW',...su,low);put('uMoonT',...mo,V.tone);put('uSM',az,e,V.maz,me);put('uLcA',...sc0,aur);put('uGrR',...amb.map((x,i)=>x*[.16,.2,.2][i]+T1[i]*.02*lit),.0895*V.ridge+.006);put('uS',star,ss(-1,-9,V.rel)*ss(-1,3,V.mel)*(1-.9*ov),lit*(1-ov),fog);put('uR',V.ridge,V.seed,(1-D)*1.1,V.snowy);put('uFogF',...fc,flash*.8);
  put('uP',V.rn,V.sn,clamp(V.wx/9,-1.2,1.2),clamp(.25+V.w*.09));put('uSp',spx,spy,w,h);put('uLcc',...Lc);put('uAt',...At);put('uAb',...Ab);put('uC',mix(.24,1.02,V.cl**1.1),mix(2.2,1.7,ov)+V.st*1.4,ov*.78,V.seed);put('uW',...Wd);
  put('uAir',ex,1+1.8*V.cl+2*wet,ov*.88,mix(1,.72,wet));put('uNight',...[.011,.018,.036].map(x=>x*night*(1-.35*ov)));put('uDR',(r.left+(r.width-dw)/2+dgx+sx*-14)*dpr,(r.top+(r.height-dh)/2+sy*-10)*dpr,dw*dpr,dh*dpr);{const k=Math.round(Math.atan2(spy-(r.top+r.height/2)*dpr,spx-(r.left+r.width/2+dgx)*dpr)/(Math.PI/8))&15;if(k!==aim){aim=k;rows()}}put('uFl',fx,fy,V.wx/wl,V.wy/wl);put('uFw',wr.left*dpr,wr.top*dpr,wr.width*dpr,V.w*.012);warp();put('uLM',...L,0);
  noBlend();noCrop();const seed=[V.ridge.toFixed(4),V.seed].join();if(seed!==baked||mv>.002||fresh||dirty===1){send(0);if(seed!==baked){baked=seed;to(ridge);use('ridge');tri();to(weather);use('weather');tri()}to(sky);use('atm');tri();settle=0}settle++;
  // 구름
  if(still){if(!KA||fresh||settle===1){live=0;KA=KB={t:hi[0],s:0,W:[...Wd]};turnTo();begin(1);KN=null}if(settle<=16){send(1);to(hi[0],0);use('cloud');crop(hi[0],sp.x0,sp.x1,sp.y0,sp.y1);U('uF',settle);U('uDi',0);U('uHk',0,0,0,1);fade(1/settle);tri();noBlend();noCrop()}G0[AT.uLM+3]=0}
  else if(fresh){live=1;KA=KB=null;begin(1);strips(NS);KB=KN;turn();ta=time;tk=span();begin(1)}
  else{const now=time<calm;if(cut){begin(1)}else if(now!==!!live){const k=mixK();live=now?1:0;nth=0;tk=span();ta=time-k*tk;begin(live?1:.67)}
   if(mixK()>=1){strips(NS);turn();if(!live)nth++;tk=span();ta=time;begin(live?1:[.67,.5,.34,.26][nth]||.2)}
   if(live||!soft)step(dtm);G0[AT.uLM+3]=mixK()}
  if(KA){const d=k=>Wd.map((x,i)=>x-k.W[i]);put('uKa',...d(KA));put('uKb',...d(KB))}send(0);
  if(soft){age=0;
   // 하늘 판과 물에 비칠 지도. 고요할 때는 1초에 서른 번이면 넉넉하다
   if(live||still||fresh||dirty===1||time-e0t>.03){e0t=time;if(aur>.01){to(aurora);use('aurora');tri()}to(E0);use('plate');U('uKs',KA.s,KB.s);crop(E0,sp.x0,sp.x1,0,sp.y1);tri();to(E);use('sky');crop(E,sp.x0,sp.x1,0,1);grid(0,1,1,24);if(star>.01)stars(1);noBlend();noCrop()}
   // 하늘과 바다. 수평선은 언제나 가로로 곧으므로 위아래를 나눠 그린다
   const hz=clamp(.5-.5*Math.tan(base[2])/base[1]);to(S0);if(hz<1){use('sky');grid(hz,1,0,24)}if(hz>0){use('sea');grid(0,hz,0,16)}
   if(star>.01)stars(0);const slant=clamp(V.wx/9,-1.2,1.2)*.32,A1=w/h;
   if(V.rn>.01&&ready('rain')){blend(gl.ONE,gl.ONE);use('rain');U('uH',S0.h/MY);for(let f=0;f<4;f++){const z=1+f*.75,x0=Math.floor(Math.min(0,z*slant)*46)-1,x1=Math.ceil((A1*z+Math.max(0,z*slant))*46)+1,n=x1-x0;U('uG',n,x0,0,f);tri(n*(Math.ceil(2.6*z)+1))}}
   if(V.sn>.01&&ready('snow')){blend(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);use('snow');U('uInv',1/S0.w,1/S0.h);for(let f=0;f<7;f++){const z=2.2+f*f*.42+f*1.2,n=Math.ceil(A1*z)+3;U('uG',n,-1,0,f);tri(n*(Math.ceil(z)+2))}}
   if(warm<later.length&&!still&&time>.6)prime();noBlend();
   // 화면 색과 흐린 판(유리 뒤로 비치는 배경)
   to(T0);use('look');tri();const bp=.8*8/Math.min(dpr0,1.75)/cw,rt=S0.w/D0.w;to(D0);use('down');U('uInv',1/D0.w,1/D0.h,Math.min(4,Math.ceil(rt/2)));tri();use('blur');to(B1);bind('uS1',D0.t);U('uDv',bp,0);tri();to(B0);bind('uS1',B1.t);U('uDv',0,bp*cw/ch/MY);tri();to(PB);use('tint');tri()}
  // 화면
  const Bx=[],Q=[];let hole=[0,0,0,0],big=0;for(const{e,r,k,i}of PL){const b=e.getBoundingClientRect();if(b.bottom<-80||b.top>innerHeight+80||!b.width||Bx.length>=96)continue;const x=b.left*dpr,y=b.top*dpr,W=b.width*dpr,H=b.height*dpr,m=Math.min(W,H)/2,R=r*dpr,d=k?22:Math.min(26,b.height*.3),v=Math.min(d*dpr,m*.9),n=v+Math.max(Math.min(R,m)-v,0)*.293+4;Bx.push(x,y,W,H);Q.push(R,k,d,i);
   if(!k&&m>n+8&&(W-2*n)*(H-2*n)>big){big=(W-2*n)*(H-2*n);hole=[Math.ceil(x+n),clamp(Math.ceil(y+n),0,h),Math.floor(x+W-n),clamp(Math.floor(y+H-n),0,h)]}}
  const panes=k=>{use(k);gl.uniform4fv(loc('uB'),Bx);gl.uniform4fv(loc('uQ'),Q)},np=Bx.length/4;
  to(Sh);gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.clearColor(0,0,0,1);if(np){blend(gl.ZERO,gl.ONE_MINUS_SRC_ALPHA);panes('shade');tri(np);noBlend()}
  to(null);use('back');U('uHole',...hole);tri(4);
  if(runs&&r.bottom>-60){use('dig');gl.uniform4fv(loc('uRun'),RUN,0,runs*4);tri(runs)}
  blend(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);if(np){panes('pane');gl.uniform1i(loc('uN'),np);tri(np*5)}if(wr.bottom>0&&wr.top<innerHeight){use('flow');tri(70)}noBlend();
  if(ask.length){const px=new Uint8Array(16),n=ask.splice(0);let s=[0,0,0];for(let i=0;i<8;i++){gl.readPixels(Math.round(w*(.06+.125*i)),Math.round(h*(small()?.8:.86)),2,2,gl.RGBA,gl.UNSIGNED_BYTE,px);for(let j=0;j<16;j++)if(j%4<3)s[j%4]+=px[j]/8160}n.forEach(f=>f({r:s[0],g:s[1],b:s[2],lum:.3*s[0]+.59*s[1]+.11*s[2]}))}}
 const turnTo=()=>{bind('uKA',KA.t.t);bind('uKB',KB.t.t)};
 // 별. map=1 이면 물에 비칠 지도에 그린다
 const stars=map=>{if(!ready('star'))return;blend(gl.ONE,gl.ONE);use('star');U('uBand',0,0,map,0);const a=map?.92:Math.atan(base[0])+.03,top=map?.6:Math.min(1.2,base[2]+Math.atan(base[1])+.02),y0=map?0:base[3];for(const [k,N] of [[0,95],[1,52]]){const x=Math.ceil(a*N),y=Math.ceil(top*N);if(y>0){U('uG',-x+Math.floor(y0*N),0,2*x+2,k);tri((2*x+2)*y)}}};
 // 비, 눈, 별, 오로라는 처음 나올 때 멈칫하지 않게, 열고 나서 한 장에 하나씩 보이지 않게 한 번 그려 둔다
 const prime=()=>{const k=later[warm];if(!ready(k))return;warm++;if(k==='aurora'){to(aurora);noBlend();use(k);tri();return}use(k);blend(gl.ONE,k==='snow'?gl.ONE_MINUS_SRC_ALPHA:gl.ONE);if(k==='star')U('uBand',0,0,0,0);U('uG',1,0,-5,0);tri()};
 if(still)addEventListener('scroll',()=>dirty=dirty||2,{passive:true})}

/* 바람 원판 속 흐름선 */
const flow2d=()=>{const c=$('#flowc'),x=c.getContext('2d');let P=[],n=0;const run=()=>{const s=c.clientWidth;if(s&&c.width!==s*2){c.width=c.height=s*2;P=Array.from({length:70},()=>[Math.random(),Math.random(),Math.random()])}if(s&&A){const a=(A.dir+180)*rad,v=.0008+A.w*.0011,dx=Math.sin(a),dy=-Math.cos(a),W=c.width;x.clearRect(0,0,W,W);x.strokeStyle=getComputedStyle(c).color;x.lineCap='round';for(const p of P){if(!still){p[0]=(p[0]+dx*v*(.6+p[2])+1)%1;p[1]=(p[1]+dy*v*(.6+p[2])+1)%1}const l=.02+A.w*.012*(.5+p[2]);x.globalAlpha=.25+.6*p[2];x.lineWidth=1.500+2*p[2];x.beginPath();x.moveTo(p[0]*W,p[1]*W);x.quadraticCurveTo((p[0]-dx*l*.5+dy*.006)*W,(p[1]-dy*l*.5-dx*.006)*W,(p[0]-dx*l)*W,(p[1]-dy*l)*W);x.stroke()}}};const lp=()=>{if(!document.hidden&&(!still||n++%30===0)&&scrollY<innerHeight*1.4)run();requestAnimationFrame(lp)};lp()};
all();
// 하늘을 그릴 수 없을 때(처음부터 없거나 쓰다가 끊겼을 때): 정지 배경과 글자로 된 큰 숫자
const flat=()=>{if(root.classList.contains('nogl'))return;root.classList.add('nogl');css();flow2d();ask.splice(0).forEach(f=>f(cumulusProbe()));const d=$('#digits');d.classList.add('flat');digits=s=>d.textContent=s;digits(TT(A.t))};
const boot=()=>initGL().then(()=>digits(TT(A.t))).catch(e=>{if(e)console.warn('하늘을 그리지 못해 정지 배경을 씁니다.',e.message||'');flat()});
// 한 장의 차례: 시각을 옮기고 하늘을 그린다
const loop=t=>{if(!document.hidden){move(t);draw(t)}requestAnimationFrame(loop)};requestAnimationFrame(loop);
requestAnimationFrame(()=>setTimeout(boot));
addEventListener('resize',()=>{plot();plan();dirty=1});document.fonts?.ready.then(()=>{plot();dirty=1});
