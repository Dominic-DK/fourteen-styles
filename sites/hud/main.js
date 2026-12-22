const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,DPR=()=>Math.min(devicePixelRatio||1,1.75);
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),nf=(v,d=0)=>v.toLocaleString('ko-KR',{minimumFractionDigits:d,maximumFractionDigits:d}),TAU=Math.PI*2,rad=Math.PI/180;

/* 바다: 수심 하나로 네 값을 구한다 */
const temp=z=>1.5+14.5*Math.exp(-Math.max(0,z-60)/380)+2.2*Math.exp(-z/1500);
const press=z=>.1013+1025*9.81*z*(1+2.4e-6*z)/1e6;
const light=z=>Math.exp(-.023*z);
const sound=(z,T=temp(z),S=34.5)=>1448.96+4.591*T-.05304*T*T+2.374e-4*T**3+1.34*(S-35)+.0163*z+1.675e-7*z*z-.01025*T*(S-35)-7.139e-13*T*z**3;
const lightHTML=z=>{const p=light(z)*100;if(p>=.01)return nf(p,p>=10?0:p>=1?1:2)+'%';const e=Math.floor(Math.log10(p));return`10<sup>${e}</sup> %`};
const ZMAX=3800;

/* 협곡 지형: 탐지 화면, 전개도, 단면도가 모두 이 격자를 읽는다.
   격자를 채우는 일은 index.html 머리에 있다. 이 파일은 글꼴 목록을 기다렸다가 도는데, 그동안 먼저 채워 두려는 것이다 */
const{N,W,cs,sn,at,soil}=LAND;
const ground=(x,y)=>{const a=cl((x/W+1)/2*(N-1),0,N-1.001),b=cl((y/W+1)/2*(N-1),0,N-1.001),i=a|0,j=b|0,u=a-i,v=b-j,k=j*N+i;return(at(k)*(1-u)+at(k+1)*u)*(1-v)+(at(k+N)*(1-u)+at(k+N+1)*u)*v};
const wall=(b,z,max=2900)=>{const x=Math.sin(b*rad),y=-Math.cos(b*rad);for(let r=30;r<max;r+=12)if(ground(x*r,y*r)<z)return r;return max};
// 방위마다 벽까지의 거리(1,500 m까지). 지나온 길에서 가장 얕은 곳을 12 m마다 적어 두고, 수심이 바뀌면 적어 둔 값에서 찾는다
const RN=123,RM=new Float64Array(360*RN),RC=new Uint8Array(360);
const wallAt=(b,z)=>{const o=b*RN;let n=RC[b];if(!n||RM[o+n-1]>=z){const x=Math.sin(b*rad),y=-Math.cos(b*rad);while(n<RN){const v=ground(x*(30+n*12),y*(30+n*12));RM[o+n]=n?Math.min(RM[o+n-1],v):v;if(RM[o+n++]<z)break}RC[b]=n;if(RM[o+n-1]>=z)return 1500}
 let a=0,c=n-1;while(a<c){const m=a+c>>1;RM[o+m]<z?c=m:a=m+1}return 30+a*12};

/* 신호 */
const CLS={jelly:'빗해파리',angler:'심해아귀',vent:'열수분출공',snow:'떠다니는 입자',unknown:'모르겠음'};
const HINT={jelly:'몸을 따라 난 빗 모양 줄무늬를 다시 보세요.',angler:'머리 위로 뻗은 불빛을 다시 보세요.',vent:'바닥에서 솟는 검은 연기를 다시 보세요.',snow:'뚜렷한 형체 없이 작은 입자만 떠다니는지 다시 보세요.'};
const crop={jelly:[.48,.5,.94],angler:[.56,.5,.88],vent:[.56,.52,.98],snow:[0,0,1]};
const S=[[210,'snow',520],[320,'jelly',760],[430,'jelly',430],[540,'snow',880],[650,'jelly',610],[760,'jelly',930],[850,'snow',480],[930,'angler',640],[980,'jelly',820],[1120,'angler',390],[1290,'angler',900],[1450,'snow',560],[1640,'angler',760],[1830,'angler',450],[2050,'snow',700],[2280,'angler',560],[2520,'snow',380],[2760,'angler',620],[3050,'snow',430],[3240,'angler',520],[3440,'snow',330],[3520,'vent',900],[3650,'vent',900],[3780,'vent',900]].map(([z,cls,r],i)=>{
 const b=Math.round((i*137.5+128)%360),w=wall(b,z);const q=(i*7%5)/5;return{id:i+1,z,cls,b,r:Math.round(cls==='vent'?Math.min(w*.97,1050):Math.min(r,w*.8)),c:[crop[cls][0],crop[cls][1],crop[cls][2]*(1-q*.22)],flip:cls!=='vent'&&i%2?-1:1}});
const nm=id=>'신호 '+String(id).padStart(2,'0'),xy=s=>[Math.sin(s.b*rad)*s.r,-Math.cos(s.b*rad)*s.r];

/* 기록 */
const KEY='abyss-log';
const SEED=[[3,'12-18 09:42',1],[5,'12-18 10:15',1],[4,'12-18 10:58',1],[11,'12-18 13:20',1],[13,'12-19 09:31',1],[14,'12-19 10:04',1],[15,'12-19 11:27',0,'unknown'],[18,'12-19 13:46',1],[21,'12-20 10:12',0,'unknown'],[23,'12-20 11:38',1]].map(([id,t,ok,c])=>{const s=S[id-1];return{id,t,z:s.z,b:s.b,r:s.r,cls:c||s.cls,ok:!!ok}});
let recs=SEED.slice();try{const v=JSON.parse(localStorage.getItem(KEY));if(Array.isArray(v)){const ids=new Set,w=v.filter(r=>r&&Number.isInteger(r.id)&&S[r.id-1]&&Object.hasOwn(CLS,r.cls)&&/^\d\d-\d\d \d\d:\d\d$/.test(r.t)&&!ids.has(r.id)&&ids.add(r.id)).map(({id,t,cls})=>{const s=S[id-1];return{id,t,z:s.z,b:s.b,r:s.r,cls,ok:cls===s.cls}});if(w.length||!v.length)recs=w}}catch{} // 저장된 값은 믿지 않는다: 번호·시각·분류만 읽고 나머지는 신호표에서 다시 채운다
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(recs))}catch{}};
const rec=id=>recs.find(r=>r.id===id);

/* 상태 */
let zoom=1,z=940,range=1200,rg=1200,sel=null,clar=0,arrive=0,mode=0,sweep=2.1,wallR=[],dirty=true,stale=true,panoDue=true;
const again=()=>dirty=stale=panoDue=true; // 수심이나 거리가 바뀌면 지형을 다시 굽는다. dirty 만 켜면 움직임 줄이기에서 한 장 다시 그린다
const near=()=>S.filter(s=>Math.abs(s.z-z)<=350&&s.r<=rg);

/* 수심 단면 그래프 */
const NOR={t:v=>v/20,p:v=>v/40,l:zz=>cl(1+Math.log10(light(zz))/14),c:v=>(v-1475)/60};
function profile(){const el=$('#prof'),w=profW,h=profH;if(!w)return;const x0=48,x1=w-26,P=12,Y=q=>P+q/ZMAX*(h-2*P),X=n=>x0+cl(n)*(x1-x0);
 const line=f=>{let d='';for(let q=0;q<=ZMAX;q+=20)d+=(q?'L':'M')+X(f(q)).toFixed(1)+' '+Y(q).toFixed(1);return d};
 el.setAttribute('viewBox',`0 0 ${w} ${h}`);
 const zones=[[200,'중층'],[1000,'점심층']];
 el.innerHTML=`<defs><linearGradient id="lg" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#2b8379" stop-opacity=".95"/><stop offset=".34" stop-color="#124844" stop-opacity=".35"/><stop offset="1" stop-color="#124844" stop-opacity="0"/></linearGradient></defs>
 <path d="${line(NOR.l)}L${x0} ${Y(ZMAX)}L${x0} ${Y(0)}Z" fill="url(#lg)"/>
 ${Array.from({length:39},(_,i)=>i*100).map(q=>`<path d="M${x0} ${Y(q)}h${q%1000?q%500?5:10:x1-x0}" stroke="${q%1000?'#3b7a74':'#1f4a48'}"/>${q%1000?'':`<text x="${x0-8}" y="${Y(q)+(q?4.5:9)}" text-anchor="end">${nf(q)}</text>`}`).join('')}
 <path d="M${x0} ${Y(0)}V${Y(ZMAX)}" stroke="#3b7a74"/>
 ${zones.map(([q,n])=>`<text class="zn" x="${x1-6}" y="${Y(q)+(q===200?19:q?20:13)}" text-anchor="end">${n}</text>`).join('')}
 <path d="M${x0} ${Y(200)}H${x1}" stroke="#3b7a74" stroke-dasharray="2 4"/>
 <path d="${line(q=>NOR.p(press(q)))}" fill="none" stroke="#d3e6e0" stroke-width="1"/><path d="${line(q=>NOR.c(sound(q)))}" fill="none" stroke="#55b8ab" stroke-width="2" stroke-dasharray="5 4"/><path d="${line(q=>NOR.t(temp(q)))}" fill="none" stroke="#c8ff57" stroke-width="2"/>
 ${S.map(s=>`<path d="M${w-20} ${Y(s.z)}h14" stroke="${rec(s.id)?'#c8ff57':'#ff9a3d'}" stroke-width="2.5"/>`).join('')}
 <g id="pd">${['#d3e6e0','#55b8ab','#c8ff57'].map(c=>`<circle r="4.5" fill="#020b0d" stroke="${c}" stroke-width="2"/>`).join('')}</g>`;const pd=$('#pd').children;prof=()=>{const y=Y(z);[NOR.p(press(z)),NOR.c(sound(z)),NOR.t(temp(z))].forEach((n,i)=>{pd[i].setAttribute('cx',X(n));pd[i].setAttribute('cy',y)})};prof()}
let prof=()=>{};

/* 탐지 고리 */
function ring(){const R=440;let t='';for(let i=0;i<360;i+=2){const l=i%30?i%10?7:13:24,a=i*rad;t+=`M${Math.sin(a)*R} ${-Math.cos(a)*R}L${Math.sin(a)*(R+l)} ${-Math.cos(a)*(R+l)}`}
 const lab=[...Array(12)].map((_,i)=>{const a=i*30*rad;return`<text x="${Math.sin(a)*486}" y="${-Math.cos(a)*486+7}" ${i%3?'':'style="fill:#d3e6e0"'}>${i%3?i*30:'북동남서'[i/3]}</text>`}).join('');
 $('#ring').innerHTML=`<circle r="${R}" fill="none" stroke="#3b7a74" stroke-width="1.5"/><path d="${t}" stroke="#55958d" stroke-width="1.4"/>${[1,2,3].map(i=>`<circle r="${R*i/4}" fill="none" stroke="#2c6460" stroke-width="1" ${i===2?'':'stroke-dasharray="2 7"'}/>`).join('')}<path d="M-${R} 0H-24M24 0H${R}M0-${R}V-24M0 24V${R}" stroke="#1f4a48"/><path d="M0-15L10 12L0 6L-10 12Z" fill="#c8ff57"/>${lab}<g id="rl"></g><g id="bp"></g>`}
const RR=.44; // 고리 반지름, scope 너비 기준
function ringSel(){$('#rl').innerHTML=[2,4].map(i=>`<text x="0" y="${440*i/4-10}" style="fill:#d3e6e0;text-anchor:middle;paint-order:stroke;stroke:#020b0d;stroke-width:10px">${nf(rg*i/4)} m</text>`).join('');
 $('#bp').innerHTML=sel?`<g transform="rotate(${sel.b})"><path d="M0-24V-440" stroke="${rec(sel.id)?'#c8ff57':'#ff9a3d'}" stroke-dasharray="3 6" stroke-width="1.5"/><path d="M0-440l-10-22h20z" fill="${rec(sel.id)?'#c8ff57':'#ff9a3d'}"/></g>`:''}
const SH={jelly:0,angler:0,vent:0,snow:0};
let hitKey='';
function hits(){const v=near(),k=v.map(s=>s.id).join()+rg+(sel?.id||'')+recs.map(r=>r.id).join();$('#near').textContent=v.length+'개';$('#done').textContent=S.filter(s=>rec(s.id)).length+' / '+S.length;
 if(k!==hitKey){const foc=document.activeElement?.dataset?.id;hitKey=k;$('#hits').innerHTML=v.map(s=>{const[x,y]=xy(s),q=rec(s.id);return`<button type="button" data-id="${s.id}" class="${q?'ok':''} ${x>rg*.42?'l':''}" aria-pressed="${sel===s}" aria-label="${nm(s.id)}, 수심 ${nf(s.z)}미터, 방위 ${s.b}도, 거리 ${s.r}미터${q?', 기록함':''}" style="left:${50+x/rg*RR*100}%;top:${50+y/rg*RR*100}%"><svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path class="rt" d="M12 18v-6h6M26 12h6v6M32 26v6h-6M18 32h-6v-6"/>${q?'<path d="M17 22l4 4 7-8" stroke-width="2"/>':'<circle cx="22" cy="22" r="3.5" fill="currentColor"/>'}</svg><span><i>${String(s.id).padStart(2,'0')}</i></span></button>`}).join('');if(foc)$(`#hits [data-id="${foc}"]`)?.focus({preventScroll:true});ringSel()}
 $$('#hits button').forEach(b=>{const s=S[b.dataset.id-1];b.style.opacity=sel===s?1:cl(1.2-Math.abs(s.z-z)/420,.72,1)})}
$('#hits').onclick=e=>{const b=e.target.closest('button');if(b){pick(S[b.dataset.id-1]);if(tabbed())view('cam')}};

/* 카메라에 신호 올리기 */
let hold=false,aim=null,probeOn=false,irisN=-1,irisM=null; // hold: 맑아지면 바뀔 안내, aim: 다음 신호로 이동 중인 목표
const IRIS_T=Array.from({length:90},(_,i)=>{const t=(i*4+2)*rad,s=Math.sin(t),c=-Math.cos(t);return`M${(s*187).toFixed(1)} ${(c*187).toFixed(1)}L${(s*197).toFixed(1)} ${(c*197).toFixed(1)}`});
$('#iris').innerHTML='<path stroke="#2c6460" stroke-width="1.6"/><path stroke="#c8ff57" stroke-width="2.4"/>';const IRIS=$('#iris').children;
const say=(t,c='',w=false)=>{$('#msg').textContent=t;$('#msg').className=c;hold=w};
const ask=()=>say(sel?rec(sel.id)?'이미 기록한 신호입니다. 분류를 바꿔 다시 기록할 수 있습니다.':(clar<1?'화면이 맑아지면 ':'')+'분류를 고르고 기록하세요.':'탐지 화면에서 주황색 신호를 고르세요.','',!!sel&&!rec(sel.id)&&clar<1),mark=()=>$$('[name=cl]').forEach(i=>i.checked=!!sel&&rec(sel.id)?.cls===i.value);
const relog=id=>{if(sel?.id===id)mark();ask()}; // 기록을 지우거나 되돌린 뒤 카메라 안내를 맞춘다
function pick(s){sel=s;if(s)aim=null;clar=still&&s?1:0;arrive=performance.now()+(still?0:900);const p=$('#probe');if(s){const[x,y]=xy(s);p.style.left=50+x/rg*RR*100+'%';p.style.top=50+y/rg*RR*100+'%'}else p.style.left=p.style.top='50%';probeOn=!!(s&&s.r<=rg);p.style.opacity=probeOn?1:0;wake();
 mark();ask();
 if(s&&s.cls!=='snow')tex(s.cls);info();iris();hitKey='';hits();dirty=true}
function info(){const s=sel;$('#sname').textContent=s?nm(s.id):'신호 없음';$('.sig').classList.toggle('ok',!!s&&!!rec(s.id));$('#sinfo').innerHTML=s?`<div><dt>수심</dt><dd>${nf(s.z)} m</dd></div><div><dt>방위</dt><dd>${s.b}°</dd></div><div><dt>거리</dt><dd>${nf(s.r)} m</dd></div>`:'';$('#rtt').textContent=s?nf(2*s.r/sound(z),2)+'초':'미선택';
 $('#eye').setAttribute('aria-label',s?`탐사 카메라 화면, ${nm(s.id)}. ${clar>=1?'화면이 선명합니다.':'잡음을 걷는 중입니다.'} ${clar>=1?{jelly:'붉은 몸에 빗 모양 줄이 난 생물이 보입니다.',angler:'머리 위에 불빛이 달리고 이빨이 긴 물고기가 보입니다.',vent:'바닥의 굴뚝에서 검은 연기가 솟습니다.',snow:'작은 입자만 떠다닙니다.'}[s.cls]:''}`:'탐사 카메라 화면. 고른 신호가 없습니다.')}
function iris(){const n=Math.round(clar*90);if(n!==irisN){irisN=n;IRIS[0].setAttribute('d',IRIS_T.slice(n).join(''));IRIS[1].setAttribute('d',IRIS_T.slice(0,n).join(''))}
 const m=!sel?'신호를 고르세요':performance.now()<arrive?'카메라 이동 중':clar<1?`잡음 걷는 중 ${Math.round(clar*100)}%`:mode===1?({jelly:'붉은 몸은 청색광에서 어둡게 보입니다',angler:'갈색 몸은 청색광에서 어둡게 보입니다'}[sel.cls]||'청색광에 반사된 빛만 보입니다'):mode===2?(sel.cls==='angler'?'스스로 내는 빛만 보입니다':'스스로 내는 빛이 거의 없습니다'):'';
 if(m!==irisM){irisM=m;$('#eyemsg').textContent=m}}

/* 수심 바꾸기 */
let vt=0,goal=940;function setZ(v){z=v;$('#zr').value=v;$('#z').value=$('#mz').textContent=$('#cz').textContent=nf(v);$('#zr').setAttribute('aria-valuetext',nf(v)+'미터');
 $('#zone').textContent=v<200?'표층, 광합성이 일어납니다':v<1000?'중층, 푸른빛만 희미합니다':'점심층, 햇빛이 닿지 않습니다';
 $('#vt').textContent=nf(temp(v),1)+' °C';$('#vp').textContent=nf(press(v),1)+' MPa';$('#vl').innerHTML=lightHTML(v);$('#vc').textContent=nf(sound(v))+' m/s';
 if(sel&&Math.abs(sel.z-v)>350)pick(null);else if(sel)$('#rtt').textContent=nf(2*sel.r/sound(v),2)+'초';
 prof();hits();calc();again()}
function dive(to,then,s=null){cancelAnimationFrame(vt);aim=s;goal=to=cl(Math.round(to/10)*10,0,ZMAX);const a=z,t0=performance.now(),D=still?0:cl(Math.abs(to-a)*.9,300,1100);const go=t=>{const k=D?cl((t-t0)/D):1,e=k*k*(3-2*k),nz=k===1?to:Math.round((a+(to-a)*e)/10)*10;if(nz!==z||k===1)setZ(nz);if(k<1)vt=requestAnimationFrame(go);else then?.()};if(D)vt=requestAnimationFrame(go);else go(t0)}
$('#zr').oninput=e=>{cancelAnimationFrame(vt);aim=null;setZ(goal=+e.target.value)};
$$('[data-dz]').forEach(b=>b.onclick=()=>dive(goal+ +b.dataset.dz));$$('[data-z]').forEach(b=>b.onclick=()=>dive(+b.dataset.z));
$$('[name=rg]').forEach(r=>r.onchange=()=>{rg=+r.value;if(sel&&sel.r>rg)pick(null);else if(sel){const[x,y]=xy(sel);$('#probe').style.left=50+x/rg*RR*100+'%';$('#probe').style.top=50+y/rg*RR*100+'%'}if(still)range=rg;hits();again()});
$('#zm').oninput=e=>{zoom=+e.target.value;$('#zmo').value=nf(zoom,1)+'배';dirty=true};
$$('[name=lm]').forEach(r=>r.onchange=()=>{mode=+r.value;iris();dirty=true});

/* 이 수심에서 */
const BUB_R=`<defs><radialGradient id="bg" cx=".36" cy=".3" r=".8"><stop stop-color="#eaffc0"/><stop offset=".45" stop-color="#c8ff57"/><stop offset="1" stop-color="#4e8a2a"/></radialGradient></defs>${[1,.8,.6,.4,.2].map(k=>`<circle cx="320" cy="320" r="${300*k}" fill="none" stroke="${k===1?'#55958d':'#1f4a48'}" ${k===1?'':'stroke-dasharray="2 6"'}/>`).join('')}`;
const BUB_A=Array.from({length:120},(_,i)=>{const a=i*3*rad;return[Math.sin(a),-Math.cos(a),i%5?.28:.75]});
const SPD_Y=q=>110-(sound(q)-1475)/60*100;
const SPD_D=(()=>{let d='';for(let q=0;q<=ZMAX;q+=20)d+=(q?'L':'M')+(q/ZMAX*720).toFixed(1)+' '+SPD_Y(q).toFixed(1);return d})();
const SPD_MZ=(()=>{let m=0;for(let q=0;q<=ZMAX;q+=10)if(sound(q)<sound(m))m=q;return m})();
let calcOn=false,calcT=0,calcDue=false;
function calc(){const p=press(z),v=.1013/p*1000;$('#cv').textContent=v>=999?'그대로입니다':`${nf(v,v<10?1:0)} mL입니다`;
 $$('.stops button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.z===z));
 $('#ltx').textContent=z===0?'수면이라 햇빛이 그대로 닿습니다.':z<200?`수면의 ${nf(light(z)*100,1)}%가 남습니다. 식물플랑크톤이 살 수 있습니다.`:z<1000?'광합성은 할 수 없지만 위를 올려다보면 희미한 푸른빛이 있습니다.':'햇빛이 완전히 사라졌습니다. 여기서 보이는 빛은 생물이 스스로 냅니다.';
 $('#stx').textContent=`초속 ${nf(sound(z))} m입니다. 1 km 떨어진 벽의 메아리가 ${nf(2000/sound(z),2)}초 만에 돌아옵니다.`;
 clearTimeout(calcT);if(calcOn||still)calcDraw();else{calcDue=true;calcT=setTimeout(calcDraw,160)}}
// 그림은 보일 때 바로, 보이지 않으면 수심이 멈춘 뒤에 그린다
function calcDraw(){calcDue=false;const v=.1013/press(z)*1000,R=300,r=R*Math.cbrt(v/1000),r1=Math.min(R,r+8);$('#bub').innerHTML=BUB_R+BUB_A.map(([sx,cy,op])=>`<path d="M${320+sx*300} ${320+cy*300}L${320+sx*r1} ${320+cy*r1}" stroke="#3b7a74" stroke-width=".8" opacity="${op}"/>`).join('')+`<circle cx="320" cy="320" r="${r}" fill="url(#bg)"/><text x="320" y="6" text-anchor="middle">수면에서 1 L</text>`;
 const lg=-Math.log10(light(z)),L=40,X=q=>q/L*720,nar=innerWidth<1001;$('#lad').setAttribute('viewBox',`0 0 720 ${nar?126:96}`);$('#lad').innerHTML=Array.from({length:81},(_,i)=>`<path d="M${i*9} ${i%10?26:14}V44" stroke="${i/2<=lg?'#1f4a48':'#55958d'}" stroke-width="${i%10?1:2}"/>`).join('')+`<path d="M0 44H720" stroke="#3b7a74"/><path d="M${X(lg)} 4V44" stroke="#c8ff57" stroke-width="3"/><path d="M${X(2)} 44v${nar?46:14}M${X(10)} 44v14" stroke="#d3e6e0"/><text x="${X(2)-4}" y="${nar?114:80}">광합성 한계</text><text x="${X(10)-4}" y="80">사람 눈의 한계</text>`;
 $('#spd').innerHTML=`<path d="M0 110H720" stroke="#1f4a48"/><path d="${SPD_D}" fill="none" stroke="#55b8ab" stroke-width="2"/><path d="M${SPD_MZ/ZMAX*720} ${SPD_Y(SPD_MZ)}V110" stroke="#d3e6e0"/><text x="${SPD_MZ/ZMAX*720+8}" y="129">가장 느린 ${nf(SPD_MZ)} m</text><path d="M${z/ZMAX*720} 0V110" stroke="#c8ff57" stroke-width="1.5"/><circle cx="${z/ZMAX*720}" cy="${SPD_Y(z)}" r="6" fill="#c8ff57"/>`}
{const o=new IntersectionObserver(v=>{v.forEach(e=>e.target.on=e.isIntersecting);calcOn=$('#bub').on||$('.how').on;if(calcOn&&calcDue)calcDraw()});o.observe($('#bub'));o.observe($('.how'))}

/* WebGL: 바다는 두 장이다. 뒤의 #sea 는 수심이나 거리가 바뀔 때만 그리고, 빛이 훑는 원판만 작은 #sweep 에 매번 그린다 */
const VS='#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
function GL(cv,alpha=false){const g=cv.getContext('webgl2',{antialias:false,alpha,powerPreference:'high-performance'});if(!g)return null;const wait=[],par=g.getExtension('KHR_parallel_shader_compile');g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
 g.prog=f=>{const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,'#version 300 es\nprecision highp float;out vec4 o;\n'+f]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);g.attachShader(p,h)}g.bindAttribLocation(p,0,'p');g.linkProgram(p);const u={},q={p,use(){g.useProgram(p)},u:n=>u[n]??=g.getUniformLocation(p,n)};wait.push(q);return q};
 // 셰이더는 그래픽 쪽에서 따로 준비된다. 화면을 멈추고 기다리는 대신 다 됐는지 물어만 본다
 g.ready=()=>{for(;wait.length;wait.shift()){if(par&&!g.getProgramParameter(wait[0].p,par.COMPLETION_STATUS_KHR))return false;wait[0].use();wait[0].u('G')}return true};
 g.fill=(w,h,to=null)=>{g.bindFramebuffer(g.FRAMEBUFFER,to);g.viewport(0,0,w,h);g.drawArrays(g.TRIANGLES,0,3)};
 // n번 자리에 텍스처를 붙인다. to 는 거기에 그려 넣는 통로다
 g.sheet=(n,f,w,h,fmt,type,data,q=g.NEAREST)=>{const t=g.createTexture(),to=g.createFramebuffer(),size=(w,h,d=null)=>{g.activeTexture(g.TEXTURE0+n);g.texImage2D(g.TEXTURE_2D,0,f,w,h,0,fmt,type,d)};g.activeTexture(g.TEXTURE0+n);g.bindTexture(g.TEXTURE_2D,t);for(const[k,v]of[[g.TEXTURE_MIN_FILTER,q],[g.TEXTURE_MAG_FILTER,q],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v);size(w,h,data);if(!data){g.bindFramebuffer(g.FRAMEBUFFER,to);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0)}return{to,size}};return g}
const H='float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*43.7);}\n';
// L: 등고선(가는 줄, 굵은 줄)과 지금 수심에서 벽이 되는 줄
const LINE=H+`uniform sampler2D T;uniform vec2 C;uniform float R,Z,G;const vec3 lime=vec3(.785,1.,.34),teal=vec3(.17,.56,.52);
float D(vec2 m){vec2 a=texture(T,m/8400.+.5).rg;return a.r+a.g;}
vec2 L(float d){float f=d/150.,w=max(fwidth(f),1e-4),a=1.-smoothstep(.4,1.5,abs(fract(f-.5)-.5)/w);a*=1.-smoothstep(.25,.7,w);f=d/750.;w=max(fwidth(f),1e-4);
 return vec2(max(a*.55,1.-smoothstep(.5,1.7,abs(fract(f-.5)-.5)/w)),1.-smoothstep(.6,2.2,abs((d-Z)/max(fwidth(d),1e-3))));}
vec2 at(){return vec2(gl_FragCoord.x-C.x,C.y-gl_FragCoord.y)/R;}
vec3 deep(float r){return vec3(.008,.043,.051)*(1.25-.35*min(r,2.))+(h(gl_FragCoord.xy)-.5)*.012;}
`;
const sea=$('#sea'),disc=$('#sweep'),g=GL(sea),gd=g&&GL(disc,true);let back,ray,bake,show,rayS,bakeS,geo={};
if(gd){back=g.prog(LINE+`uniform vec2 M;
void main(){vec2 q=at(),l=L(D(q*G));float x=gl_FragCoord.x,side=mix(.13,1.,smoothstep(M.x-10.,M.x+70.,x)*(1.-smoothstep(M.y-70.,M.y+10.,x)));o=vec4(deep(length(q))+teal*side*(l.x*.3+l.y*.95),1.);}`);
 // 방위 642칸마다 벽을 처음 만나는 거리(탐지 거리의 1152분의 1 단위). 원판의 점은 이 표를 읽는다
 ray=gd.prog(LINE+`void main(){float a=(gl_FragCoord.x-321.)*.0098,n=0.,u=G/72.;vec2 dir=vec2(sin(a),-cos(a));
 for(int i=1;i<=72;i++)if(D(dir*float(i)*u)<Z){float lo=float(i)-1.,hi=float(i);for(int j=0;j<4;j++){float c=(lo+hi)*.5;if(D(dir*c*u)<Z)hi=c;else lo=c;}n=hi*16.;break;}
 o=vec4(floor(n/256.),mod(n,256.),0.,255.)/255.;}`);
 bake=gd.prog(LINE+`uniform sampler2D X;
void main(){vec2 q=at(),m=q*G,l=L(D(m));float r=length(m),e=0.;
 if(r<G){float qr=G/190.,tq=.0098;vec2 k=vec2(floor(r/qr)+.5,floor(atan(m.x,-m.y)/tq)+.5),dir=vec2(sin(k.y*tq),-cos(k.y*tq)),y=floor(texelFetch(X,ivec2(int(k.y+320.75),0),0).rg*255.+.5);
  float rq=k.x*qr,c=y.x*256.+y.y,hit=c>0.&&ceil(c/16.)<=rq/G*72.+1.?c*G/1152.:1e5,n=h(k+7.),n2=h(floor(k/vec2(5.,2.))+3.);
  if(rq>=hit-qr){float a=max((rq-hit)/G,0.);e=exp(-a*13.)*(.45+.75*n)+exp(-a*3.6)*.32*step(.42,n2)*n;}
  else{e=step(.988,n)*.42*n2;float up=1.-clamp((D(dir*rq)-Z)/420.,0.,1.),sl=(D(dir*(rq+9.))-D(dir*(rq-9.)))/18.;e+=up*up*clamp(.18-sl*1.3,0.,.8)*(.4+n*.8)+exp(-rq/G*16.)*.4*n;}}
 o=vec4(e,l,1.);}`);
 show=gd.prog(LINE+`uniform sampler2D B;uniform float A,S;
void main(){vec2 q=at();float r=length(q),in1=smoothstep(1.003,.997,r);if(in1<=0.){o=vec4(0.);return;}
 vec4 b=texelFetch(B,ivec2(gl_FragCoord.xy),0);float age=mod(A-atan(q.x,-q.y),6.28318)/6.28318,gl=mix(exp(-age*2.3),.62,S);
 vec3 c=deep(r)+teal*(b.g*(.12+.26*gl)+b.b*.5)+mix(teal*.95,lime,smoothstep(.12,.62,gl))*b.r*(.24+gl);if(S<.5)c+=lime*(exp(-age*230.)*.55+exp(-age*13.)*.075);
 o=vec4(c,1.)*in1;}`);
 g.flush();gd.flush();rayS=gd.sheet(1,gd.RGBA8,642,1,gd.RGBA,gd.UNSIGNED_BYTE,null);bakeS=gd.sheet(2,gd.RGBA8,2,2,gd.RGBA,gd.UNSIGNED_BYTE,null)}
let land0=false;soil.then(a=>{if(gd)for(const x of[g,gd])x.sheet(0,x.RG16F,N,N,x.RG,x.HALF_FLOAT,a,x.LINEAR);land0=true;again();wake()});
const tabbed=()=>innerWidth<=1000,pano=$('#pano'),pc=pano.getContext('2d'),panoY=[];let eyeW=0,profW=0,profH=0,was='';
// 자리와 크기는 여기서 한 번에 읽는다. 바뀐 것이 없으면 다시 그리지 않는다
function fit(){const box=e=>e.getBoundingClientRect(),el=$('#prof'),r=box(sea),k=box($('#scope')),p=box(pano),x0=box($('.depth')).right-r.left,x1=box($('#cam')).left-r.left,dpr=DPR(),D=Math.min(dpr,1.5);profW=el.clientWidth;profH=el.clientHeight;eyeW=Math.round(eye.clientWidth*dpr);
 const now=[innerWidth,dpr,profW,profH,eyeW,r.width,r.height,k.left-r.left,k.top-r.top,k.width,p.width,p.height,x0,x1].join();if(now===was)return false;was=now;again();
 if(eyeW&&eye.width!==eyeW)eye.width=eye.height=eyeW;if(!r.width||!k.width)return true;
 const w=Math.round(r.width*D),h=Math.round(r.height*D),R=k.width*RR,x=k.left-r.left+k.width/2,y=k.top-r.top+k.height/2,tab=tabbed();if(sea.width!==w||sea.height!==h){sea.width=w;sea.height=h}
 // 원판은 짝수 자리에 놓아 점의 격자를 바탕과 맞춘다. 어긋나면 화면에 맞추느라 한 번 더 흐려진다
 const half=Math.ceil(R*1.003)+2,L=Math.floor((x-half)/2)*2,U=Math.floor((y-half)/2)*2,n=Math.round(half*2*D);Object.assign(disc.style,{left:L-k.left+r.left+'px',top:U-k.top+r.top+'px',width:half*2+'px',height:half*2+'px'});if(disc.width!==n){disc.width=disc.height=n;bakeS?.size(n,n)}
 geo={w,h,n,R:R*D,x:x*D,y:h-y*D,dx:(x-L)*D,dy:n-(y-U)*D,a:tab?-99:x0*D,b:tab?9e3:x1*D};pano.width=p.width*dpr;pano.height=p.height*dpr;return true}
const put=(x,p,cx,cy)=>{p.use();x.uniform1i(p.u('T'),0);x.uniform2f(p.u('C'),cx,cy);x.uniform1f(p.u('R'),geo.R);x.uniform1f(p.u('Z'),Math.max(z,1));x.uniform1f(p.u('G'),range)};
const paintBack=()=>{put(g,back,geo.x,geo.y);g.uniform2f(back.u('M'),geo.a,geo.b);g.fill(geo.w,geo.h)};
const paintDots=()=>{put(gd,ray,0,0);gd.fill(642,1,rayS.to);put(gd,bake,geo.dx,geo.dy);gd.uniform1i(bake.u('X'),1);gd.fill(geo.n,geo.n,bakeS.to);put(gd,show,geo.dx,geo.dy);gd.uniform1i(show.u('B'),2);gd.uniform1f(show.u('S'),still?1:0)};
const paintDisc=()=>{if(!inView('sweep'))return;show.use();gd.uniform1f(show.u('A'),sweep);gd.fill(geo.n,geo.n)};
function drawPano(){const c=pc,w=pano.width,h=pano.height,d=DPR(),cw=w/360;if(!geo.R||!inView('pano'))return;
 if(panoDue&&land0){panoDue=false;for(let i=0;i<360;i++){wallR[i]=wallAt(i,z);panoY[i]=h-cl(wallR[i]/rg)*h}}
 c.clearRect(0,0,w,h);c.fillStyle='rgba(2,11,13,.8)';c.fillRect(0,0,w,h);c.fillStyle='#1f4a48';for(let i=1;i<4;i++)c.fillRect(0,h*i/4,w,1);for(let i=0;i<=360;i+=10)c.fillRect(Math.min(w-1,i*cw),h-(i%90?4:9)*d,1,h);
 const at=sweep/rad,glow=i=>Math.exp(-(still?.14:((at-i)%360+360)%360/360)*3.4);
 c.fillStyle='#55b8ab';for(let i=0;i<360;i++)if(wallR[i]<rg){c.globalAlpha=.1+glow(i)*.3;c.fillRect(i*cw,0,cw+.5,panoY[i])}
 c.fillStyle='#c8ff57';for(let i=0;i<360;i++)if(wallR[i]<rg){const q=glow(i);c.globalAlpha=.3+q*.7;c.fillRect(i*cw,panoY[i]-1.5*d,cw+.5,(1.6+q*1.6)*d)}
 c.globalAlpha=1;c.fillStyle='#3b7a74';c.fillRect(0,h-1,w,1);if(!still){c.fillStyle='#c8ff57';c.fillRect((at%360+360)%360*cw,0,1.5*d,h)}
 for(const s of near()){c.fillStyle=rec(s.id)?'#c8ff57':'#ff9a3d';const x=s.b*cw,y=h-cl(s.r/rg)*h,k=(sel===s?5:3)*d;c.beginPath();c.moveTo(x,y-k);c.lineTo(x+k,y);c.lineTo(x,y+k);c.lineTo(x-k,y);c.fill();if(sel===s)c.fillRect(x-.5*d,y,1*d,h-y)}}

const eye=$('#eye'),e=GL(eye),TX={};let cam;
if(e)cam=e.prog(`uniform sampler2D I;uniform float K,t,F,Y;uniform vec2 V;uniform vec4 Q;${H}
vec3 snow(vec2 u){vec3 c=vec3(.004,.03,.036)+vec3(.02,.075,.08)*max(0.,1.-length(u-vec2(.2,.95)));for(int i=0;i<5;i++){float s=5.+float(i)*4.5;vec2 p=u*s+vec2(t*(.05+.02*float(i)),t*(.16+.03*float(i)))+float(i)*13.7;vec2 g=floor(p),f=fract(p)-.5;float n=h(g);vec2 of=(vec2(h(g+3.),h(g+9.))-.5)*.6;float sz=.04+.13*h(g+5.);c+=step(.42,n)*smoothstep(sz,sz*.25,length((f-of)*vec2(1.,1.+n)))*vec3(.62,.8,.78)*(.12+.8*h(g+1.))/(1.+.35*float(i));}return c;}
void main(){vec2 u=gl_FragCoord.xy/V;float x=1.-K;float tk=floor(t*14.);float row=floor(u.y*46.);
 u.x+=(h(vec2(row,tk))-.5)*x*x*.34*step(.45,h(vec2(row+9.,tk)));float px=mix(260.,26.,x*x);vec2 v=mix(u,(floor(u*px)+.5)/px,step(.02,x));
 vec2 dr=vec2(sin(t*.31),cos(t*.23))*.012;vec2 c=v-.5;c.x*=Q.w;vec2 s=vec2(Q.x,1.-Q.y)+c*Q.z*.92+dr;vec3 a=F>.5?snow(.5+(v-.5)*Q.z):texture(I,s).rgb;
 float l=dot(a,vec3(.3,.59,.11));
 if(Y>.5&&Y<1.5)a=vec3(.04,.42,.62)*pow(a.b*1.55,1.15);
 if(Y>1.5){vec3 g=textureLod(I,s,3.6).rgb,w=textureLod(I,s,5.2).rgb;float bl=max(0.,g.b-g.r*1.05-.16)*2.6+max(0.,w.b-w.r*1.05-.1)*1.1;a=F>.5?vec3(0.):vec3(.35,1.,.95)*bl+vec3(.8,1.,1.)*smoothstep(.5,.85,g.g)*smoothstep(.02,.1,w.b-w.r)+vec3(0.,.008,.01);}
 vec3 m=vec3(.785,1.,.34)*l*1.5;a=mix(m,a,smoothstep(.55,1.,K));
 float n=h(gl_FragCoord.xy*.7+fract(t)*61.);a=mix(vec3(.5,.75,.4)*n*.55,a,smoothstep(0.,.85,K));a+=(n-.5)*.03;
 a*=1.-.5*smoothstep(.36,.5,length(gl_FragCoord.xy/V-.5));a*=1.-.13*x*step(.5,fract(gl_FragCoord.y/4.));o=vec4(a,1.);}`),e.flush();
function tex(k){if(!e||TX[k])return;const q=TX[k]={t:e.createTexture(),ok:false},src=`img/${k}.webp`,put=im=>{e.activeTexture(e.TEXTURE0);e.bindTexture(e.TEXTURE_2D,q.t);e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,im);e.generateMipmap(e.TEXTURE_2D);e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR);e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE);e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE);q.ok=true;dirty=true};
 // 그림 풀기는 화면을 그리는 스레드 밖에서 끝낸다
 fetch(src).then(r=>r.blob()).then(b=>createImageBitmap(b,{imageOrientation:'flipY'})).then(put).catch(()=>{const im=new Image();im.src=src;im.onload=()=>{e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,true);put(im)}})}
function drawEye(t){const w=eyeW;if(!w||!inView('eye'))return;if(!e){eye.style.background=sel&&sel.cls!=='snow'?`#031012 url(img/${sel.cls}.webp) center/cover`:'';return}const q=sel&&TX[sel.cls],f=sel?.cls==='snow'?1:0,k=sel&&(f||q?.ok)?clar:0;
 if(q?.ok)e.bindTexture(e.TEXTURE_2D,q.t);e.viewport(0,0,w,w);cam.use();e.uniform1f(cam.u('K'),k);e.uniform1f(cam.u('t'),still?4:t/1000%600);e.uniform1f(cam.u('F'),f);e.uniform1f(cam.u('Y'),mode);e.uniform2f(cam.u('V'),w,w);const c=sel?.c||[.5,.5,1];e.uniform4f(cam.u('Q'),c[0],c[1],(f?1:c[2])/zoom,sel?.flip||1);e.drawArrays(e.TRIANGLES,0,3)}

/* 소리: 북쪽을 지날 때 한 번 쏘고, 고른 신호의 메아리는 실제 왕복 시간 뒤에 온다 */
let ac=null,on=false;function blip(at,f,v,l){const o=ac.createOscillator(),q=ac.createGain();o.frequency.setValueAtTime(f,at);o.frequency.exponentialRampToValueAtTime(f*.82,at+l);q.gain.setValueAtTime(0,at);q.gain.linearRampToValueAtTime(v,at+.012);q.gain.exponentialRampToValueAtTime(.0001,at+l);o.connect(q).connect(ac.destination);o.start(at);o.stop(at+l)}
const ping=()=>{if(!on||!ac||document.hidden)return;blip(ac.currentTime,1150,.16,1.1);if(sel)blip(ac.currentTime+2*sel.r/sound(z),1040,.07*(1.3-sel.r/1400),.7)};
$('#snd').onclick=()=>{on=!on;ac??=new(window.AudioContext||window.webkitAudioContext)();on?ac.resume():ac.suspend();$('#snd').setAttribute('aria-pressed',on);$('#snd').textContent=on?'소리 끄기':'소리 켜기';if(on)ping()};

/* 한 바퀴 */
let last=0,raf=0,vis=true;const sight={},inView=i=>still||sight[i]!==false,wake=()=>{raf||=requestAnimationFrame(tick)};
{const o=new IntersectionObserver(v=>{v.forEach(e=>sight[e.target.id]=e.isIntersecting);vis=sight.console;wake()});for(const i of['console','sweep','pano','eye'])o.observe($('#'+i));document.addEventListener('visibilitychange',()=>{again();wake()})}
let step=0;
function tick(t){raf=0;const dt=Math.min(50,t-last);last=t;if(sel&&t>=arrive&&clar<1){clar=cl(clar+dt/2300);iris();if(clar===1){info();if(hold)ask()}}else if(sel&&t<arrive)iris();if(probeOn&&sel&&t>=arrive){$('#probe').style.opacity=0;probeOn=false}
 const on=vis&&!document.hidden;if(on||still||probeOn||sel&&clar<1)wake();if(!on||still&&!dirty)return;if(!still){const p=sweep,was=range;sweep=(sweep+dt/1000*TAU/7)%TAU;if(sweep<p)ping();if(Math.abs(range-rg)>.5)range+=(rg-range)*Math.min(1,dt/140);else range=rg;if(range!==was)stale=true}
 // 셰이더는 처음 쓰는 장에서 그래픽 쪽 준비가 한 번 더 있다. 한 장에 하나씩만 처음 써서, 여는 동안에도 화면이 이어지게 한다
 if(step<4){if((!gd||land0&&g.ready()&&gd.ready())&&(!e||e.ready())){if(!step)stale=false;[gd&&paintBack,gd&&paintDots,gd&&paintDisc,()=>drawEye(t)][step]?.();if(geo.R||tabbed())step++}return drawPano()}
 if(geo.R&&gd){if(stale){stale=false;paintBack();paintDots()}paintDisc()}drawEye(t);drawPano();dirty=false}

/* 분류와 기록 */
const ro=w=>{const k=(w.charCodeAt(w.length-1)-44032)%28;return k>0&&k!==8?'으로':'로'};
$('#cls').innerHTML=Object.entries(CLS).map(([k,v])=>`<label><input type="radio" name="cl" value="${k}"><span>${v}</span></label>`).join('');
$('#form').onsubmit=ev=>{ev.preventDefault();const c=$('[name=cl]:checked')?.value;if(!sel)return say('기록할 신호가 없습니다. 탐지 화면에서 먼저 고르세요.','warn');if(clar<.6)return say('화면이 아직 흐립니다. 잡음이 걷힐 때까지 기다려 주세요.','warn',true);if(!c)return say('분류를 고르지 않았습니다. 확실하지 않으면 모르겠음을 선택하세요.','warn');
 const d=new Date(),p=n=>String(n).padStart(2,'0'),ok=c===sel.cls,r={id:sel.id,t:`${p(d.getMonth()+1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`,z:sel.z,b:sel.b,r:sel.r,cls:c,ok};recs=recs.filter(x=>x.id!==sel.id);recs.push(r);gone=gone.filter(x=>x.id!==r.id);$('#undo').hidden=!gone.length;save();
 say(ok?`${nm(sel.id)}, ${CLS[c]}${ro(CLS[c])} 기록했습니다.`:`확인 필요로 기록했습니다. ${HINT[sel.cls]}`,ok?'good':'warn');fresh=sel.id;info();hits();profile();table()};
$('#next').onclick=()=>{const at=aim||sel,v=S.filter(s=>!rec(s.id)&&s!==at);if(!v.length)return at&&!rec(at.id)?say('이 신호가 마지막으로 남았습니다. 분류를 고르고 기록하세요.'):say('남은 신호가 없습니다. 모두 기록했습니다.','good');const s=at?v.find(s=>s.id>at.id)||v[0]:v.sort((a,b)=>Math.abs(a.z-z)-Math.abs(b.z-z))[0]; // 번호가 곧 깊이 순서라 아래로 훑고 끝에서 처음으로 돈다
 if(s.r>rg){rg=1200;$('[name=rg][value="1200"]').checked=true;if(still)range=rg}if(Math.abs(s.z-z)>200)dive(s.z,()=>pick(s),s);else{cancelAnimationFrame(vt);goal=z;pick(s)}};

/* 표 */
let sk='t',sd=-1,fl='',gone=[],fresh=0;
$('#flt').innerHTML=[['','전체'],...Object.entries(CLS)].map(([k,v],i)=>`<label><input type="radio" name="fl" value="${k}" ${i?'':'checked'}><span>${v}</span></label>`).join('');
const shown=()=>recs.filter(r=>(!fl||r.cls===fl)&&(!$('#only').checked||!r.ok)).sort((a,b)=>{const q=r=>sk==='cls'?CLS[r.cls]:r[sk],x=q(a),y=q(b);return(typeof x==='string'?x.localeCompare(y,'ko'):x-y)*sd||a.id-b.id});
const across=r=>{const x=Math.sin(r.b*rad)*r.r,y=-Math.cos(r.b*rad)*r.r;return-x*sn+y*cs};
function table(){const v=shown();$('#rows').innerHTML=v.map(r=>`<tr data-id="${r.id}" class="${fresh===r.id?'on':''}"><td class="time">${r.t}</td><td class="i">${nm(r.id).slice(3)}</td><td class="z">${nf(r.z)} m</td><td class="b">${r.b}°</td><td class="r">${nf(r.r)} m</td><td class="w">${CLS[r.cls]}</td><td class="s w st ${r.ok?'':'q'}">${r.ok?'확인됨':'확인 필요'}</td><td class="x"><button type="button" aria-label="${nm(r.id)} 기록 지우기">지우기</button></td></tr>`).join('')||`<tr class="none"><td colspan="8">${recs.length?'조건에 맞는 기록이 없습니다. 분류 조건을 바꿔 보세요.':'아직 기록이 없습니다. 콘솔에서 신호를 골라 기록하세요.'}</td></tr>`;
 $('#cnt').textContent=`${recs.length}건 중 ${v.length}건`;$$('th[data-k]').forEach(h=>h.dataset.k===sk?h.setAttribute('aria-sort',sd>0?'ascending':'descending'):h.removeAttribute('aria-sort'));
 $('#dots').innerHTML=v.map(r=>`<button type="button" data-id="${r.id}" class="${r.ok?'':'q'} ${fresh===r.id?'on':''}" aria-label="${nm(r.id)}, ${CLS[r.cls]}, 수심 ${nf(r.z)}미터" style="left:${50+across(r)/HW*50}%;top:${(r.z+CT)/(3950+CT)*100}%"></button>`).join('')}
const HW=1500,CT=160;
function cut(){const X=v=>(v/HW+1)*500,Y=q=>(q+CT)/(3950+CT)*400;const deep=v=>{let m=0;for(let o=-1000;o<=1000;o+=50)m=Math.max(m,ground(-v*sn+o*cs,v*cs+o*sn));return m};let d0='';for(let v=-HW;v<=HW;v+=10)d0+=(v>-HW?'L':'M')+X(v).toFixed(1)+' '+Y(deep(v)).toFixed(1);
 let hat='';for(let v=-HW,k=innerWidth<1001?26:9;v<=HW;v+=k){const y=deep(v);hat+=`M${X(v)} ${Y(y)}V400`}
 $('#cut').setAttribute('viewBox','0 0 1000 400');$('#cut').innerHTML=`<defs><linearGradient id="wt" x2="0" y2="1"><stop stop-color="#17635d"/><stop offset=".22" stop-color="#0a3134"/><stop offset=".6" stop-color="#04161a"/><stop offset="1" stop-color="#020b0d"/></linearGradient></defs><path d="M0 ${Y(0)}H1000V400H0Z" fill="url(#wt)"/>${[0,1000,2000,3000].map(q=>`<path d="M0 ${Y(q)}H1000" stroke="${q?'#2c6460':'#c8ff57'}" ${q?'stroke-dasharray="2 6"':''} vector-effect="non-scaling-stroke"/>`).join('')}<path d="${d0}L1000 400L0 400Z" fill="#031113"/><path d="${hat}" stroke="#1f4a48" vector-effect="non-scaling-stroke"/><path d="${d0}" fill="none" stroke="#c8ff57" stroke-width="1.6" vector-effect="non-scaling-stroke"/>`;
 $$('.cut .ax').forEach(n=>n.remove());$('.cut').insertAdjacentHTML('beforeend',[0,1000,2000,3000].map(q=>`<span class="ax" style="top:${Y(q)/4}%">${q?nf(q)+' m':'수면'}</span>`).join(''))}
$('#dots').onclick=ev=>{const b=ev.target.closest('button');if(!b)return;fresh=+b.dataset.id;table();$(`#dots [data-id="${fresh}"]`).focus({preventScroll:true});$(`#rows [data-id="${fresh}"]`).scrollIntoView({block:'nearest',behavior:still?'auto':'smooth'})};
$('#rows').onclick=ev=>{const b=ev.target.closest('button');if(!b)return;const id=+b.closest('tr').dataset.id;gone.push(rec(id));recs=recs.filter(r=>r.id!==id);save();$('#undo').hidden=false;table();$('#undo').focus();relog(id);info();hits();profile()};
$('#undo').onclick=()=>{const r=gone.pop();if(!r)return;recs.push(r);fresh=r.id;$('#undo').hidden=!gone.length;save();table();relog(r.id);info();hits();profile()};
$$('th[data-k] button').forEach(b=>b.onclick=()=>{const k=b.parentNode.dataset.k;sd=k===sk?-sd:1;sk=k;table()});$('#srt').onchange=ev=>{const[k,d]=ev.target.value.split(',');sk=k;sd=+d;table()};
$$('[name=fl]').forEach(r=>r.onchange=()=>{fl=r.value;table()});$('#only').onchange=table;
$('#csv').onclick=()=>{const v=shown();const s='\ufeff시각,신호,수심_m,방위_도,거리_m,수온_C,압력_MPa,분류,상태\n'+v.map(r=>[r.t,r.id,r.z,r.b,r.r,temp(r.z).toFixed(1),press(r.z).toFixed(1),CLS[r.cls],r.ok?'확인됨':'확인 필요'].join()).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([s],{type:'text/csv'}));a.download='abyss-log.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2e3);$('#cnt').textContent=`${v.length}건을 CSV로 저장했습니다`};

/* 탭 */
function view(v){document.body.dataset.view=v;$$('.tabs button').forEach(b=>b.dataset.v===v?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));scrollTo({top:0,behavior:'instant'});was='';resize()}
$$('.tabs button').forEach(b=>b.onclick=()=>view(b.dataset.v));$('#up').onclick=ev=>{if(tabbed()){ev.preventDefault();view('scan')}};
function resize(){if(fit()){profile();calc()}}addEventListener('resize',resize);

ring();table();setZ(940);fit();for(const x of[g,e])if(x){x.clearColor(.008,.043,.051,1);x.clear(x.COLOR_BUFFER_BIT)}profile();pick(S[7]);iris();soil.then(()=>(window.requestIdleCallback||setTimeout)(cut,{timeout:600}));
requestAnimationFrame(()=>document.fonts?.ready.then(resize)); // 물을 때마다 배치를 계산하므로, 어차피 계산하는 첫 장에서 묻는다
if(still)new MutationObserver(()=>dirty=true).observe($('#hits'),{childList:true});
wake();
