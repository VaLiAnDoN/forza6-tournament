/* Турнир Тачки */
let snd=true;document.body.insertAdjacentHTML('afterbegin','<div id="trail"></div>');
let vol=100;document.addEventListener('pointerdown',()=>{if(snd&&document.getElementById('yt')){ytc('unMute');ytc('setVolume',[vol]);ytc('playVideo')}},true);
const ytc=(f,a=[])=>{const x=document.getElementById('yt');if(x&&x.contentWindow)x.contentWindow.postMessage(JSON.stringify({event:'command',func:f,args:a}),'*')};
function sndc(on){const w=document.getElementById('sndc');if(on&&!w){document.body.insertAdjacentHTML('beforeend','<div id="sndc"><button id="sndb" title="Звук">🔊</button><input id="vol" type="range" min="0" max="100" value="'+vol+'" title="Громкость"></div>');const b=document.getElementById('sndb'),r=document.getElementById('vol'),ic=()=>b.textContent=snd&&vol>0?(vol<40?'🔉':'🔊'):'🔇';b.onclick=()=>{snd=!snd;if(snd){ytc('unMute');ytc('setVolume',[vol]);ytc('playVideo')}else ytc('mute');ic()};r.oninput=()=>{vol=+r.value;snd=vol>0;if(snd){ytc('unMute');ytc('setVolume',[vol]);ytc('playVideo')}else ytc('mute');ic()}}if(!on&&w)w.remove()}
function yt(){const on=!!me&&view=='tachki'&&vidOn,f=document.getElementById('yt');if(on&&!f){document.body.insertAdjacentHTML('afterbegin','<iframe id="yt" allow="autoplay; encrypted-media" referrerpolicy="strict-origin-when-cross-origin" src="https://www.youtube-nocookie.com/embed/I4AR-eBF9G4?autoplay=1&loop=1&playlist=I4AR-eBF9G4&controls=0&modestbranding=1&playsinline=1&rel=0&enablejsapi=1&mute=1&iv_load_policy=3&disablekb=1"></iframe>');snd=true;const fr=document.getElementById('yt'),go=()=>{if(!snd)return;fr.contentWindow&&fr.contentWindow.postMessage('{"event":"listening","id":1}','*');ytc('unMute');ytc('setVolume',[vol]);ytc('playVideo')};fr.addEventListener('load',()=>[300,1200,2500,4500].forEach(t=>setTimeout(go,t)))}if(!on&&f)f.remove();sndc(on)}
const TK=()=>S.tk||(S.tk={races:[]});
function tkRuns(){return TKR.map(d=>{const x=tkStage(d),r={...x.r,tm:x.tm,c:d.id===3?Object.fromEntries(TPN().map(p=>[p,'Mercedes-Benz Unimog U5023'])):x.r.c};return {r,t:x.t,score:x}}).filter(x=>x.score.complete)}
function tkEntries(p){return tkRuns().filter(({t})=>p in t).map(({r,t,score})=>{const fin=Object.keys(t).filter(q=>t[q]!==null).sort((a,b)=>t[a]-t[b]),m=t[p],win=score.places[p]===1&&fin.filter(q=>t[q]===m).length===1;return{tk:1,d:r.t||'Тачки',c:'—',w:'—',s:'—',car:(()=>{const def=TKR.find(x=>x.id===r.rid||x.n===r.n);return def&&def.id!==3?tkResultCar(def,p,(r.c||{})[p]):(r.c||{})[p]||'—'})(),team:'—',pts:score.net[p]||0,win,dnf:m===null,gap:m===null||win?0:(m-t[fin[0]])/1000,mar:win&&fin[1]?(t[fin[1]]-m)/1000:0,km:0,h:Object.keys(t).filter(q=>q!=p).map(q=>[q,(m!==null&&(t[q]===null||m<t[q]))?true:(t[q]!==null&&(m===null||t[q]<m))?false:null])}})}

let tkTab='t',vidOn=true;
document.body.insertAdjacentHTML('beforeend','<datalist id="carl">'+CARS.map(c=>`<option value="${e(c[1]+' '+c[2])}" label="${c[4]} ${c[5]} · ${e(c[6])}">`).join('')+'</datalist>');
{const RU={au:'Австралия',at:'Австрия',hr:'Хорватия',gb:'Великобритания',de:'Германия',it:'Италия',dk:'Дания',ca:'Канада',cn:'Китай',kr:'Корея',us:'США',fr:'Франция',se:'Швеция',jp:'Япония'};document.body.insertAdjacentHTML('beforeend',T.map(t=>`<datalist id="carl_${t.id}">${CARS.filter(c=>t.f.some(f=>RU[f]==c[6])).map(c=>`<option value="${e(c[1]+' '+c[2])}" label="${c[4]} ${c[5]}">`).join('')}</datalist>`).join(''))}
function TACHKI2(){tkEnsure();const A=adm(),P=TPN(),board=tkStandings(),tot=p=>board.total[p],L=board.order;
let b=`<h2>Турнир Тачки</h2><div class="tabs">${[['t','Таблица'],...(A?[['settings','Настройки'],['pen','Штрафы']]:[]),...TKR.map(r=>['p'+r.id,r.n])].map(([k,n])=>`<button class="btn ${tkTab==k?'on':''}" data-a="tkt" data-k="${k}">${n}</button>`).join('')}</div>`;
if(tkTab=='t'){
 if(board.stages.some(x=>!x.complete&&Object.keys(x.t).length))b+='<p class="mut">Очки этапа попадут в общий зачёт после ввода всех результатов. Штрафы учтены сразу.</p>';
 b+=`<h2>Турнирная таблица</h2>`+L.map((n,i)=>`<div class="card row"><span class="big">${board.rank[n]}</span><b class="sp">${e(n)}</b><span class="big">${tot(n)}</span></div>`).join('');
const pen=board.pen,hasPen=P.some(p=>pen[p]>0);
if(board.stages.length)b+=`<div class="card tbl"><table><tr><th>Игрок</th>${board.stages.map((r,i)=>`<th>${e(TKR[i].n)}</th>`).join('')}${hasPen?'<th>Штрафы</th>':''}<th>Σ</th></tr>${L.map(n=>`<tr><td>${e(n)}</td>${board.stages.map(x=>{return `<td>${e(String(x.complete?x.gross[n]:'—'))}${x.tm[n]?`<div class="mut" style="font-size:11px">${e(x.tm[n])}</div>`:''}</td>`}).join('')}${hasPen?`<td>${pen[n]?"−"+pen[n]:"—"}</td>`:""}<td><b>${tot(n)}</b></td></tr>`).join('')}</table></div>`}
else if(tkTab==='pen'&&A){b+=penaltyView(7)}
else if(tkTab==='settings'&&A){b+='<h2>Очередность пика по гонкам</h2>'+tkOrderSettings()}
else if(tkTab[0]=='p'){b+=TKPAGE(tkTab.slice(1))}
else{tkTab='t'}
return b}
