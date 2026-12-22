const $=s=>document.querySelector(s),esc=t=>String(t??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt()};`);
let S,D,R;try{[S,D,R]=await Promise.all(['../sites/sites.json','../data.json','seen.json'].map(async u=>{const r=await fetch(u);if(!r.ok)throw Error(u);return r.json()}))}
catch(e){$('#why').innerHTML='<p>조사 자료를 불러오지 못했습니다. 새로고침해 주세요.</p>';throw e}
const N=D.sources.map(s=>s[0]),T=k=>D.titles[k]||{},cnt=k=>N.filter(n=>T(k)[n]).length;
$('#m').insertAdjacentHTML('beforeend',`<thead><tr><th scope="col">스타일</th><th scope="col" class="sum">합계</th>${N.map((n,i)=>`<th scope="col"><button type="button" data-c="${i}" aria-pressed="false">${esc(n)}</button></th>`).join('')}</tr></thead><tbody>${[...S].sort((a,b)=>cnt(b.slug)-cnt(a.slug)).map(s=>`<tr data-k="${esc(s.slug)}"><th scope="row"><button type="button" aria-pressed="false">${esc(s.style)}</button></th><td class="sum">${cnt(s.slug)}</td>${N.map((n,i)=>{const t=T(s.slug)[n];return`<td data-c="${i}"${t?` title="${esc(n)}: ${esc(t)}"`:''}><i class="${t?'y':''}"></i><span class="vh">${t?esc(t):'언급 없음'}</span></td>`}).join('')}</tr>`).join('')}</tbody>`);
const src=n=>`<a href="${esc(D.sources[N.indexOf(n)][1])}" rel="noopener">${esc(n)}</a>`,all=()=>`<p>글 ${N.length}편 원문: ${N.map(src).join(', ')}</p>`;$('#why').innerHTML=all();
// 줄이나 칸 하나를 고르면 밝히고, 원문 제목을 링크와 함께 보여 준다
$('#m').addEventListener('click',e=>{let b=e.target.closest('button');const td=!b&&e.target.closest('td[data-c]');if(td){b=td.closest('tr').querySelector('button')}if(!b)return;const on=b.getAttribute('aria-pressed')!=='true',c=b.dataset.c;
 document.querySelectorAll('#m [aria-pressed=true]').forEach(x=>x.setAttribute('aria-pressed',false));document.querySelectorAll('#m .on,#m .col').forEach(x=>x.classList.remove('on','col'));$('#why').classList.toggle('open',on);if(!on){$('#why').innerHTML=all();return}b.setAttribute('aria-pressed',true);
 if(c!==undefined){document.querySelectorAll(`#m tbody [data-c="${c}"]`).forEach(x=>x.classList.add('col'));const n=N[c],l=S.filter(s=>T(s.slug)[n]);$('#why').innerHTML=`<p><b>${src(n)}</b>에 실린 원문 제목 ${l.length}개</p><ul>${l.map(s=>`<li>${esc(s.style)} <span lang="en">${esc(T(s.slug)[n])}</span></li>`).join('')}</ul>`}
 else{const r=b.closest('tr'),k=r.dataset.k,l=N.filter(n=>T(k)[n]);r.classList.add('on');$('#why').innerHTML=l.length?`<p><b>${esc(b.textContent)}</b>, 글 ${l.length}편의 원문 제목</p><ul>${l.map(n=>`<li>${src(n)} <span lang="en">${esc(T(k)[n])}</span></li>`).join('')}</ul>`:`<p><b>${esc(b.textContent)}</b>, 글 10편 가운데 제목이나 목록으로 다룬 곳이 없습니다. 선정 이유는 바로 아래에 적었습니다.</p>`}
 $('#why').insertAdjacentHTML('beforeend','<button type="button" class="x">닫기</button>');if(c===undefined)show(b.closest('tr'))});
// 고른 줄이 아래 결과 판이나 위 머리에 가리면 보이는 만큼만 민다
function show(r){const a=r.getBoundingClientRect(),w=$('#why').getBoundingClientRect().top-10,h=document.querySelector('header').getBoundingClientRect().bottom+10;scrollBy({top:a.bottom>w?a.bottom-w:a.top<h?a.top-h:0,behavior:'instant'})}
$('#why').addEventListener('click',e=>{if(e.target.closest('.x')){const b=$('#m [aria-pressed=true]');b.click();b.focus({preventScroll:true})}});
const g=q=>`https://www.google.com/search?udm=2&q=${encodeURIComponent(q)}`,p=q=>`https://www.pinterest.com/search/pins/?q=${encodeURIComponent(q)}`;
const out=(u,t)=>`<a href="${esc(u)}" rel="noopener">${esc(t)}</a>`,row=(f,t,d)=>`<div data-f="${f}"><dt>${t}</dt><dd>${d}</dd></div>`;
$('#s').innerHTML=S.filter(s=>{const r=R.styles[s.slug];return r?.google&&r.pin?.links&&r.real}).map(s=>{const r=R.styles[s.slug];return`<li><div><h3>${esc(s.style)}</h3><a href="../sites/${esc(s.slug)}/">${esc(s.brand)} 열기</a></div><dl>${
row('google','Google 이미지에서 본 것',`${esc(r.google.seen)} ${out(g(r.google.q),'Google에서 보기')}`)}${
row('pinterest','Pinterest에서 본 것',`${esc(r.pin.seen)} ${r.pin.links.map(l=>out(l.u||p(l.q),l.t||'Pinterest에서 보기')).join(' ')}`)}${
row('ux','화면 구조와 약점',esc(r.ux))}${
row('real','실제 사이트',`${out(r.real.url,r.real.name)}. ${esc(r.real.seen)}`)}${
row('made','직접 만든 사이트',esc(r.made))}</dl></li>`}).join('');
$('#lim').innerHTML=R.limits.map(t=>`<p>${esc(t)}</p>`).join('');
