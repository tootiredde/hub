// gemeinsame daten für home und die detailseiten: app, verlauf der health-seite und gesicherter stand
const DT=HUB&&(()=>{
const D=HUB.D,A=HUB.app||{},now=new Date(),d0=new Date(now.getFullYear(),now.getMonth(),now.getDate());
const p2=n=>String(n).padStart(2,'0'),key=d=>`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`,T=key(d0);
const pd=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)},days=s=>Math.round((pd(s)-d0)/864e5),plus=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return key(d)};
const hm=m=>Math.floor(m/60)+':'+p2(Math.round(m%60)),cl=x=>{const d=new Date(x);return d.getHours()+':'+p2(d.getMinutes())},en=(d,o)=>d.toLocaleDateString('en-GB',o).toLowerCase(),sh=s=>en(pd(s),{day:'numeric',month:'short'}),num=n=>n.toLocaleString('en-US'),last=o=>Object.keys(o).sort().at(-1);
// schritte sd, puls rh, hrv hv, gewicht wt, schlaf sl je tag – das neueste gewinnt
const sd={},rh={},hv={},wt={},sl={},put=(d,s,r,h,w,z)=>{if(s!=null)sd[d]=Math.max(sd[d]||0,s);if(r!=null)rh[d]=r;if(h!=null)hv[d]=h;if(w!=null)wt[d]=w;if(z)sl[d]=z};
Object.entries(HUB.hist).forEach(([d,r])=>put(d,r[0],r[2],r[1],r[4],r[7]&&r[9]&&r[10]&&{min:r[7],deep:r[9][0],light:r[9][1],rem:r[9][2],awake:r[9][3],bed:r[10][0],up:r[10][1]}));
(A.checkins||[]).forEach(c=>put(c.day,c.steps,c.rhr,c.hrv,c.weight));
Object.entries(D.steps).forEach(([d,s])=>put(d,s));Object.assign(rh,D.rhr);Object.entries(D.sleep).forEach(([d,z])=>sl[d]={...sl[d],...z});
(A.days||[]).forEach(x=>put(x.day,x.steps,x.restingHR,x.hrv,x.weightKg,x.sleep&&{...sl[x.day],min:x.sleep.asleepMin,deep:x.sleep.deepMin,rem:x.sleep.remMin,wakes:x.sleep.wakeUps,bed:x.sleep.bed,up:x.sleep.wake}));
// serie: zählt vom gesicherten stand weiter; gerissen zählt sie ab dem riss
const run=(ok,n,end)=>{let c=0,d=ok(end)?end:plus(end,-1);while(d>D.streak.d&&ok(d)){c++;d=plus(d,-1)}return d<=D.streak.d?c+n:c};
const hd=Object.fromEntries((A.habitDays||[]).map(x=>[x.day,new Set(x.done)])),hb=A.habits||[],hs=plus(D.streak.d,1-D.streak.habits),did=(d,id)=>!!hd[d]?.has(id)||d>=hs&&d<=D.streak.d;
const ad=A.at?key(new Date(A.at)):T,td=last(sd),zd=last(sl);
// termine: plan aus der app plus eigene; steht dasselbe am selben tag schon in der app, zählt nur die app
const pl=(A.plan||[]).map(p=>({d:p.day,t:p.title.replace(/ · /g,', '),m:p.kind=='birthday'?0:p.minute,len:p.duration,imp:p.important&&p.kind!='birthday'}));
const all=[...pl,...D.dates.filter(([d,,k])=>!pl.some(p=>p.d==d&&p.t.toLowerCase().includes(k))).map(([d,t])=>({d,t,m:0,len:0}))].sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:a.m-b.m),ev=all.filter(e=>e.d>=T);
const wo=(A.workouts||[]).map(w=>{const s=new Date(w.date);return{...w,d:key(s),m:s.getHours()*60+s.getMinutes()}});
return{D,A,T,pd,days,plus,hm,cl,en,sh,num,last,sd,rh,hv,wt,sl,ss:run(d=>sd[d]>=1e4,D.streak.steps,td),hr:run(d=>hb.length>0&&hb.every(h=>did(d,h.id)),D.streak.habits,ad),hs,hd,hb,did,td,zd,all,ev,wo,now}})();
const ar=(p,s='')=>`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" style="flex:none;${s}"><path d="${p}"/></svg>`;
// karte mit kopfzeile: links der name, rechts eine zusatzinfo; sc = inhalt scrollt in der karte
const card=(i,a,b,h,sc)=>{const e=$(i);e.innerHTML=`<div class="ch"><span>${a}</span><span>${b}${e.dataset.go?ar('M9 5l7 7-7 7'):''}</span></div><div class="bd${sc?' sc':''}"${sc?' tabindex="0"':''}>${h}</div>`},row=(a,b)=>`<div class="w ro"><span class="g">${a}</span><span>${b}</span></div>`;
const habit=(h,on)=>`<div class="w ro" style="gap:12px"><i class="ck${on?' on':''}"></i><span${on?' style="color:var(--m)"':''}>${esc(h.name)}</span></div>`,goalRow=(g,x)=>`<div class="row"><div class="w bl"><span class="g">${esc(g.title)}</span><span class="s">${x}</span></div>${dots(g.progress,'i',16)}</div>`,gv=(g,v)=>g.isTime?DT.hm(v):DT.num(v)+(g.unit&&g.unit!='steps'?' '+esc(g.unit):'');
// flüge (stand liegt im privaten bereich): günstigster je tag und die punktsäulen dazu
const FL=HUB?.fly,low=(ok,d)=>FL.f.filter(x=>ok(x)&&(!d||x.d==d)).sort((a,b)=>a.p-b.p||(b.b==FL.fav)-(a.b==FL.fav)||a.m-b.m)[0],eur=x=>'€'+DT.num(x.p),way=x=>esc(FL.n[x.a]+' to '+FL.n[x.b]),via=x=>x.v?esc((x.x?'change airports in ':'one stop in ')+FL.n[x.v]):'direct';
const fare=(ok,on,tag='span')=>{const c=FL.days.map(d=>low(ok,d)),v=c.filter(Boolean).map(x=>x.p),lo=Math.min(...v),hi=Math.max(...v);
  return`<div class="fa">${FL.days.map((d,i)=>{const x=c[i],n=x?2+Math.round((x.p-lo)/(hi-lo||1)*5):0;return`<${tag} ${tag=='button'?`type="button" data-f="${d}" aria-pressed="${d==on}"`:''} class="${d==on?'on':''}"><span>${x?x.p:'–'}</span><span class="st" aria-hidden="true">${Array.from({length:7},(_,k)=>`<b><i class="${k<n?'o':''}" style="width:${k<n?10:4}px;height:${k<n?10:4}px;background:var(--${k<n?'i':'n'});animation-delay:${(i+k)*35}ms"></i></b>`).join('')}</span><span class="s">${DT.en(DT.pd(d),{weekday:'short'})}</span><span class="dy">${DT.pd(d).getDate()}</span></${tag}>`}).join('')}</div>`};
const todo=t=>{const[a,b]=t.includes(': ')?t.split(/: (.*)/):['',t],on=!!HUB.done[t];return`<button type="button" class="tk" data-t="${esc(t)}" aria-pressed="${on}"><i class="ck"><svg width="10" height="8" viewBox="0 0 10 8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path pathLength="1" d="M1 4l2.8 3L9 1"/></svg></i><span class="g"><span class="t">${esc(b)}</span>${a?`<span class="s">${esc(a.toLowerCase())}</span>`:''}</span></button>`};
// to-do-karte: punktreihe füllt sich, ein tipp hakt ab und speichert
const todos=(i,L)=>{const e=$(i),up=()=>{const n=L.filter(t=>HUB.done[t]).length;e.querySelector('.tb').textContent=n==L.length?'all done':n+' of '+L.length;e.querySelector('.td').innerHTML=dots(L.length?n/L.length:1)};
  card(i,'to do','',`<div class="b tb"></div><div class="td"></div><div style="margin-top:10px">${L.map(todo).join('')}</div>`,1);up();
  e.querySelectorAll('.tk').forEach(b=>b.onclick=x=>{x.stopPropagation();const t=b.dataset.t,on=!HUB.done[t],set=v=>{b.setAttribute('aria-pressed',v);up()};HUB.tick(t,on).catch(()=>{if(on)delete HUB.done[t];else HUB.done[t]=1;set(!on)});set(on)})};
// fußball live von espn: je liga eine seite zum seitlichen wischen, oben der spieltag, darunter die tabelle. geladen wird nur, was man gerade sieht
const LG=[['bundesliga','ger.1','ger.2'],['premier league','eng.1'],['la liga','esp.1'],['champions league','uefa.champions']],espn=async p=>{const r=await fetch('https://site.api.espn.com/apis/'+p);if(!r.ok)throw Error(r.status);return r.json()},pic=u=>(u=String(u||'')).startsWith('https://a.espncdn.com/')?u:'';
const dn=d=>Math.floor(Date.parse(d)/864e5),spiele=async k=>{const u=`site/v2/sports/soccer/${k}/scoreboard`,a=await espn(u),E=a.events||[];if(!E.length)return[];
  // espn liefert nur einen tag: die tage direkt davor und danach dazuholen, dann ist es der ganze spieltag
  const D=dn(E[0].date),c=a.leagues?.[0]?.calendar||[],on=typeof c[0]=='string'?new Set(c.map(dn)):new Set([D-1,D,D+1]),ds=[];for(let x=D-1;on.has(x)&&D-x<4;x--)ds.push(x);for(let x=D+1;on.has(x)&&x-D<4;x++)ds.push(x);
  const m=(await Promise.allSettled(ds.map(x=>espn(u+'?dates='+new Date(x*864e5).toISOString().slice(0,10).replace(/-/g,''))))).flatMap(r=>r.value?.events||[]);
  return[...new Map([...E,...m].map(e=>[e.id,e])).values()].sort((x,y)=>Date.parse(x.date)-Date.parse(y.date)).map(e=>{const s=h=>{const t=e.competitions[0].competitors.find(t=>t.homeAway==h)||{};return{t:t.team?.shortDisplayName||'?',i:pic(t.team?.logo),n:t.score??''}};return{d:e.date,s:e.status.type.state,c:e.status.displayClock,h:s('home'),a:s('away')}})};
const tabelle=async k=>{const j=await espn(`v2/sports/soccer/${k}/standings`);return(j.children?.[0]?.standings||j.standings).entries.map(({team:t,stats,note})=>{const s=Object.fromEntries(stats.map(x=>[x.name,x.value])),z=note?.description||'';return{p:s.rank,t:t.shortDisplayName||t.displayName,g:s.gamesPlayed,w:s.wins,d:s.ties,l:s.losses,df:s.pointDifferential,n:s.points,i:pic(t.logos?.[0]?.href),z:/releg|elimin/i.test(z)?'r':/^(champions league|promotion|qualifies)/i.test(z)&&!/playoff|qualifying/i.test(z)?'i':z?'n':''}}).sort((a,b)=>a.p-b.p)};
const cre=x=>x.i?`<img src="${esc(x.i)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:'<i class="cr"></i>';
const spiel=m=>{const d=new Date(m.d),k=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;return`<div class="ga"><span><b>${esc(m.h.t)}</b>${cre(m.h)}</span><span class="${m.s=='pre'?'s':''}">${m.s=='pre'?(k==DT.T?'':DT.en(d,{weekday:'short'})+' ')+DT.cl(d):`${esc(m.h.n)} – ${esc(m.a.n)}${m.s=='in'?`<small class="s">${esc(m.c)}</small>`:''}`}</span><span>${cre(m.a)}<b>${esc(m.a.t)}</b></span></div>`};
const table=(R,big)=>`<table><thead><tr><th></th><th></th><th>${big?'gp</th><th>w</th><th>d</th><th>l</th><th>+/−':'games'}</th><th>points</th></tr></thead><tbody>${R.map(r=>`<tr${r.z?` style="--z:var(--${r.z})"`:''}><td>${esc(r.p)}</td><td><span class="cl">${cre(r)}${esc(r.t)}</span></td><td>${esc(r.g)}</td>${big?[r.w,r.d,r.l,r.df>0?'+'+r.df:r.df].map(x=>`<td>${esc(x??'')}</td>`).join(''):''}<td>${esc(r.n)}</td></tr>`).join('')}</tbody></table>`;
// max = so viele zeilen passen in die karte (laufende und nächste spiele zuerst), 0 = alles
const foot=(id,max)=>{const e=$(id),big=!e.dataset.go&&innerWidth>420;let at=0,two=false,C={};try{const q=localStorage.getItem('tt-liga')||'';two=q=='ger.2';at=Math.max(0,LG.findIndex(l=>l.includes(q)));C=JSON.parse(localStorage.getItem('tt-foot'))||{}}catch(x){}
  const key=i=>LG[i][two&&LG[i][2]?2:1];
  e.innerHTML=`<div class="ch"><span class="ln"></span><span><span class="ld">${LG.map(l=>`<button type="button" aria-label="${l[0]}"><i></i></button>`).join('')}</span>${e.dataset.go?ar('M9 5l7 7-7 7'):''}</span></div><div class="bd${e.dataset.go&&!max?' sc':''}"><div class="pg">${LG.map(()=>`<div${big?' class="gr"':''}></div>`).join('')}</div></div>`;
  const P=e.querySelector('.pg'),S=[...P.children],ln=e.querySelector('.ln'),B=[...e.querySelectorAll('.ld button')],at0={};
  const fit=()=>{if(P.clientWidth)P.style.height=S[at].firstElementChild?[...S[at].children].reduce((h,c)=>Math.max(h,c.offsetTop+c.offsetHeight-S[at].offsetTop),0)+'px':''};
  const draw=i=>{const x=C[key(i)];if(!x?.T)S[i].innerHTML=`<p class="s" style="padding:24px 0;text-align:center">${x?.off?'table could not load':'loading table'}</p>`;else{const O={in:0,pre:1,post:2},G=max?x.G.slice().sort((a,b)=>O[a.s]-O[b.s]||(a.s=='post'?-1:1)*(Date.parse(a.d)-Date.parse(b.d))).slice(0,4):x.G;
      S[i].innerHTML=(G.length?`<div class="gm"><div class="s">matchday</div>${G.map(spiel).join('')}</div>`:'')+table(max?x.T.slice(0,max-G.length-(G.length?1:0)):x.T,big)}if(i==at)fit()};
  const load=async i=>{const k=key(i),o=C[k];if(at0[k]&&Date.now()-at0[k]<(o?.G?.some(m=>m.s=='in')?5e4:6e5))return;at0[k]=Date.now();const[t,g]=await Promise.allSettled([tabelle(k),spiele(k)]);
    if(!t.value&&!g.value)at0[k]=0;C[k]={T:t.value||o?.T,G:g.value||o?.G||[],off:!t.value};LG.forEach((l,j)=>key(j)==k&&draw(j));try{localStorage.setItem('tt-foot',JSON.stringify(C))}catch(x){}};
  const head=()=>{ln.innerHTML=LG[at][2]?`<button type="button" aria-pressed="${!two}">bundesliga</button><button type="button" aria-pressed="${two}">2. bundesliga</button>`:LG[at][0];B.forEach((b,j)=>b.setAttribute('aria-pressed',j==at));
    ln.querySelectorAll('button').forEach((b,j)=>b.onclick=x=>{x.stopPropagation();if(two!=!!j){two=!!j;draw(at);set(at)}})};
  const set=i=>{at=i;head();fit();try{localStorage.setItem('tt-liga',key(i))}catch(x){}load(i);if(LG[i+1])load(i+1)};
  P.onscroll=()=>{const i=Math.round(P.scrollLeft/(P.clientWidth||1));if(P.clientWidth&&i!=at&&S[i])set(i)};
  B.forEach((b,j)=>b.onclick=x=>{x.stopPropagation();P.scrollTo({left:j*P.clientWidth,behavior:'smooth'})});
  LG.forEach((l,i)=>draw(i));const i0=at;P.scrollLeft=i0*P.clientWidth;set(i0);
  // während ein spiel läuft jede minute neu, sonst alle zehn; nach dem drehen des handys wieder auf die richtige seite
  clearInterval(foot.t);foot.t=setInterval(()=>{if(P.clientWidth&&!document.hidden)load(at)},6e4);foot.r?.disconnect();let w=P.clientWidth;foot.r=new ResizeObserver(()=>{if(P.clientWidth&&P.clientWidth!=w){w=P.clientWidth;P.scrollLeft=at*w}fit()});foot.r.observe(e)};
