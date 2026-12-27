// gemeinsame bausteine: punktreihe, punktkreis, kurve, halftone-scheibe
let md='light';try{md=localStorage.getItem('ttmode')||'light'}catch(e){}
document.documentElement.style.colorScheme=md=='dark'?'dark':md=='auto'?'light dark':'light';
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const go=(t,n)=>{try{parent.postMessage({tt:'go',t,n},location.origin)}catch(e){}};
// füllung von punkt i (0…1), die letzten w punkte laufen klein aus – wie DotFill in der app
const fl=(p,n,i,w=n<12?n*.4:5)=>Math.min(1,Math.max(0,(p*(n+w)-w/2-i-.5)/w+.5));
// reihe als lupe wie DotLens in der app: der größte punkt sitzt am stand, davor und danach werden sie kleiner. was nicht passt, bricht um und ist versteckt
const VOR=[7.4,5.6,4.4,3.6,3],NACH=[4.4,3.2,2.3,1.6,1.2];
const dots=(p,c='i')=>{p=Math.min(1,Math.max(0,+p||0));const b=7.4*Math.min(1,.36+13*p),q=Math.max(0,p-.05)/.95,I=(L,n)=>Array.from({length:n},(_,i)=>{const r=Math.min(L[Math.min(i,L.length-1)],b||7.4);return`<i style="--w:${(2*r).toFixed(1)}px"></i>`}).join('');
return`<div class="ds" aria-hidden="true">${p?`<span style="width:calc(${(2*b).toFixed(1)}px + ${(q*100).toFixed(2)}% - ${(q*2*b).toFixed(1)}px);color:var(--${c})">${I([b,...VOR.slice(1)],5+Math.ceil(q*34))}</span>`:''}<span>${p<1?I(p?NACH:[1.2],4+Math.ceil((1-q)*36)):''}</span></div>`};
// dieselbe lupe als säule in einem svg der höhe H, mitte x; s = größe
const lens=(p,H,x,s=1)=>{const o=(y,r,on)=>`<circle cx="${x}" cy="${(H-y).toFixed(1)}" r="${r.toFixed(2)}"${on?'':' style="fill:var(--n)"'}/>`,b=7.4*s,X=b+p*(H-2*b),K=(L,D,z,on)=>{let a=0,l=b,A=[];for(;;){const r=L[Math.min(A.length,L.length-1)]*s,n=a+l+r+(r<1.5*s?5.5:2.6)*s;if(n+r>D+.01)break;A.push([n,r]);a=n;l=r}const f=A.length?(D-a-l)/A.length:0;return A.map(([n,r],i)=>o(X+z*(n+f*(i+1)),r,on)).join('')};return K(VOR.slice(1),X,-1,1)+o(X,b,1)+K(NACH,H-X,1,0)};
const ring=(p,big,sub)=>`<svg viewBox="-62 -62 124 124" style="width:min(100%,264px);margin:0 auto;overflow:visible" role="img" aria-label="${esc(big+' '+(sub||''))}"><circle r="50" fill="none" style="stroke:var(--i);opacity:.45" stroke-width=".5"/>${Array.from({length:16},(_,i)=>{const t=i/8*Math.PI-Math.PI/2,f=fl(p,16,i);return`<circle class="${f?'o':''}" cx="${(50*Math.cos(t)).toFixed(2)}" cy="${(50*Math.sin(t)).toFixed(2)}" r="${(1.3+3.2*f).toFixed(2)}" style="fill:var(--${f>.02?'i':'n'});animation-delay:${i*45}ms"/>`}).join('')}<text y="${sub?5:10}" text-anchor="middle" font-size="${sub?22:29}" letter-spacing="-.9" style="fill:var(--i)">${esc(big)}</text>${sub?`<text y="15" text-anchor="middle" font-size="6.6" style="fill:var(--m)">${esc(sub)}</text>`:''}</svg>`;
// weiche linie mit punkten wie im log der app; goal = gepunktete ziellinie, lo = unterer rand
const curve=(v,goal,a,b,W=320,H=112,lo=0)=>{const T=14,mx=lo+(Math.max(...v,goal||0)-lo||1)*1.02,X=i=>8+i*(W-16)/(v.length-1||1),Y=y=>T+(H-T-8)*(1-(y-lo)/(mx-lo)),P=v.map((y,i)=>[X(i),Y(y)]);
  let l=`M${P[0]}`;for(let i=1;i<P.length;i++){const m=(P[i-1][0]+P[i][0])/2;l+=`C${m},${P[i-1][1]} ${m},${P[i][1]} ${P[i]}`}
  const gy=goal?Y(goal):0;
  return`<svg viewBox="0 0 ${W} ${H+20}" style="width:100%;margin-top:8px;overflow:visible" role="img" aria-label="${esc(a+' … '+b)}"><path class="cf" d="${l}V${H-8}H${P[0][0]}Z" style="fill:var(--i);opacity:.08"/>${goal?`<path d="M8 ${gy}H${W-8}" fill="none" style="stroke:var(--n)" stroke-width="2" stroke-linecap="round" stroke-dasharray="0 7"/>`:''}<path class="cl" pathLength="1" d="${l}" fill="none" style="stroke:var(--i)" stroke-width="2" stroke-linecap="round"/>${P.map((p,i)=>`<circle class="o" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${i==P.length-1?4.5:P.length>40?1.5:2.6}" style="fill:var(--i);animation-delay:${Math.round(i/P.length*800)}ms"/>`).join('')}<text x="4" y="${H+15}" font-size="12" style="fill:var(--m)">${esc(a)}</text><text x="${W-4}" y="${H+15}" text-anchor="end" font-size="12" style="fill:var(--m)">${esc(b)}</text></svg>`};
// halftone-scheibe im raster der wassertropfen: punkte werden zum rand kleiner
const disc=(r,step,cb)=>{for(let y=-r;y<=r;y+=step*.866)for(let x=-r+(Math.round(y/(step*.866))&1?step/2:0);x<=r;x+=step){const q=Math.hypot(x,y)/r;if(q<1)cb(x,y,step*.5*Math.sqrt(1-q*q)*.98)}};
// wert einer karte: eigener preis, sonst cardmarket (m = günstigstes angebot, trend, 30-tage-schnitt), sonst cp von hand. near mint zählt mit dem trend, schlechtere mit dem günstigsten angebot, a wählt fest
const cardIx=k=>k.a??(k.co?0:1),cardVal=k=>k.own||k.m?.[cardIx(k)]||k.cp||0;
// kartenbild klein oder groß; je quelle heißt die große fassung anders
const cardImg=(u,big)=>{u=String(u||'');return!u.startsWith('https://')?'':u.startsWith('https://assets.tcgdex.net/')?u+(big?'/high.webp':'/low.webp'):u.startsWith('https://images.pokemontcg.io/')?u+(big?'_hires.png':'.png'):u.startsWith('https://limitlesstcg.')?u+(big?'.png':'_SM.png'):u};
const N16=innerWidth>=860?20:16;
// private inhalte holt nur die hülle (index.html) nach der anmeldung, die seiten lesen sie von dort
const HUB=(()=>{try{for(let w=self;w!==w.parent;){w=w.parent;if(w.ttHub)return w.ttHub}}catch(e){}return null})();
if(!HUB&&!$('mn'))location.replace('./');
if(HUB?.inApp){document.documentElement.classList.add('inapp',HUB.bb?'bar':'nobar');document.documentElement.style.setProperty('--bb',HUB.bb+'px')}
// bewegung wie in der app: karten blenden beim öffnen und beim scrollen von unten ein, erst dann laufen kurven, punkte und zahlen los.
// auf() startet das für eine neue ansicht; was später nur neu gezeichnet wird, steht sofort da
let aufBis=0;const auf=()=>aufBis=performance.now()+1500;
if(!$('mn')&&!matchMedia('(prefers-reduced-motion:reduce)').matches&&window.IntersectionObserver){
  document.documentElement.classList.add('an');auf();addEventListener('hashchange',auf,true);
  const zahl=e=>{const t=e.textContent,m=t.match(/^(€?)([\d,]+)(\.\d\d)?$/),z=m&&+m[2].replace(/,/g,'');if(!(z>9))return;const a=performance.now(),f=()=>{const p=Math.min(1,(performance.now()-a)/800);if(p<1&&e.isConnected){e.textContent=m[1]+Math.round(z*(1-(1-p)**3)).toLocaleString('en-US')+(m[3]||'');requestAnimationFrame(f)}};f();setTimeout(()=>e.textContent=t,850)};
  const io=new IntersectionObserver(E=>E.filter(x=>x.isIntersecting).forEach(({target:e},i)=>{io.unobserve(e);e.style.animationDelay=Math.min(i,8)*60+'ms';e.classList.add('vis');setTimeout(()=>e.querySelectorAll('.x,.b').forEach(zahl),Math.min(i,8)*60)}),{rootMargin:'0px 0px -24px'});
  const los=()=>{if(los.t)return;los.t=1;auf();const neu=()=>document.querySelectorAll('.k:not(.vis,.da)').forEach(e=>performance.now()<aufBis?io.observe(e):e.classList.add('da'));neu();new MutationObserver(neu).observe(document.body,{childList:true,subtree:true})};
  addEventListener('load',los);setTimeout(los,2400)}
