/* Чемпионат 5: правила, очки, драфт, генерация расписания, вкладки */
// Пустая ячейка или неверное время не закрывает гонку. НФ хранится отдельно.
function ms(value){
 const s=String(value??'').trim();
 if(/^(н\/?ф|dnf|nf)$/i.test(s))return null;
 const m=s.match(/^(\d+):(\d{1,2})[.,](\d{1,3})$/);
 if(!m||Number(m[2])>59)return;
 const n=(Number(m[1])*60+Number(m[2]))*1000+Number(m[3].padEnd(3,'0'));
 if(Number.isSafeInteger(n)&&n>0)return n;
}
const GAP_CAP=30;
function pts(r){return typeof Stewards==="undefined"?racePoints(r):Stewards.cachedPoints(r,racePoints)}
function racePoints(r){
 const adjusted=window.JX?.score(r);if(adjusted)return adjusted.gross;
 const P=Object.keys(r?.lanes||{});
 if(P.length<2)return null;
 const t=Object.fromEntries(P.map(p=>[p,ms(r.times?.[p])]));
 if(P.some(p=>t[p]===undefined))return null;
 const credits=r.incidents?Stewards.adjust(r,t):{};
 const res=Object.fromEntries(P.map(p=>[p,credits[p]||0]));
 const f=P.filter(p=>t[p]!==null);
 for(const a of f){
  res[a]=GAP_CAP*(P.length-f.length);
  for(const b of f)if(t[b]>t[a])res[a]+=Math.min(GAP_CAP,Math.floor((t[b]-t[a])/1000));
 }
 // Бонус сверх лимита. При равном лучшем времени нет единоличного победителя.
 const leaders=f.filter(p=>t[p]===Math.min(...f.map(q=>t[q])));
 if(leaders.length===1)res[leaders[0]]+=1;
 return res;
}
const nP=()=>S.order.length||CP().length||1,turn=()=>{const i=Object.keys(S.picks).length;if(window.JX?.live(5))return JX.queue(5)[i]||null;if(!S.order.length||i>=T.length)return null;const r=Math.floor(i/nP()),k=i%nP();return S.order[r%2&&S.snake?nP()-1-k:k]};
function gen3(n){const cnt={},uc={},own=p=>Object.keys(S.picks).filter(t=>S.picks[t]==p),pick=(d,c,chk)=>{const L={};CP().forEach(({n:p})=>{const o=own(p).filter(t=>S.compat[t][d]&&(!chk||S.compatC[t][c])).sort((a,b)=>((cnt[a]||0)-(cnt[b]||0))||Math.random()-.5);if(o[0])L[p]=o[0]});return L},use=l=>Object.values(l).forEach(t=>cnt[t]=(cnt[t]||0)+1);
S.races=[];const fin=n>=8?FIN.map(finInfo):[],m=n-fin.length,G=Object.keys(SH).filter(g=>g!=='Тогэ'),sum=G.reduce((a,g)=>a+SH[g],0),q=G.map(g=>[g,Math.floor(m*SH[g]/sum)]);
const rest=m-q.reduce((s,x)=>s+x[1],0);G.map((g,i)=>[i,m*SH[g]/sum-q[i][1]]).sort((a,b)=>b[1]-a[1]).slice(0,rest).forEach(([i])=>q[i][1]++);
const seq=[];q.forEach(([g,c])=>{for(let i=0;i<c;i++)seq.push(GR[g][i%GR[g].length])});seq.sort(()=>Math.random()-.5);
for(const [ix,d] of seq.entries()){const cls=ACL(d).filter(c=>!CIRC(d)||trackPool(d).some(t=>{const n=t.n;if(!rouletteTrack(d,n))return false;const x=trackData(d,n);return x&&(!x.cl||x.cl.includes(c))&&lapsFor(x.km,c).length}));if(ix<4){const kk=cls.filter(c=>CL.indexOf(c)<4);cls.length=0;cls.push(...kk)}cls.sort((a,b)=>((uc[d+a]||0)-(uc[d+b]||0))||Math.random()-.5);let best=null;
for(const c of cls){const l=pick(d,c,1);if(!best||Object.keys(l).length>Object.keys(best.lanes).length)best={d,c,lanes:l};if(Object.keys(l).length==nP())break}
if(best&&Object.keys(best.lanes).length>1){use(best.lanes);uc[d+best.c]=(uc[d+best.c]||0)+1;S.races.push({d,c:best.c,lanes:best.lanes,times:{},track:'',laps:0,km:0,w:'',s:''})}}
for(const f of fin){const l=pick(f.d,f.c,1);if(Object.keys(l).length>1){use(l);S.races.push({d:f.d,c:f.c,lanes:l,times:{},track:f.n,laps:0,km:(trackData(f.d,f.n)||f).km,w:'',s:'',fin:1})}}}

function render(){const A=document.getElementById('app');
const hd=`<header><img src="img/champ5-emblem.png" alt="Эмблема чемпионата 5" width="64" height="64" style="width:64px;height:64px;object-fit:contain"><div><h1>Чемпионат 5 · <span>Страны</span></h1><div class="mut">Nations Cup</div></div><div class="sp"></div>${me?`<span class="mut">${adm()?'Админ':e(me)}</span>`:''}</header>`;
if(!me){A.innerHTML=`<div class="login-scene workshop-viewport"><div class="workshop-canvas"><div class="workshop-ext"></div><div class="workshop-login-card"><div class="workshop-login-kicker">FORZA · ТУРНИР</div><h1>Добро пожаловать</h1><p>Введите свой код, чтобы войти</p><div class="workshop-login-row"><label class="workshop-label" for="cd">Код игрока</label><input id="cd" placeholder="Код" inputmode="numeric" autocomplete="off"><button class="btn pri" data-a="in">Войти</button></div></div></div></div>`;return}
const tabs=[['t','Таблица'],['d','Драфт'],['r','Гонки'],['j','Джокеры']].concat(adm()?[['s','Настройки']]:[],[['pen','Штрафы']]);
let b=`<div class="tabs">${tabs.map(([k,n])=>`<button class="btn ${tab==k?'on':''}" data-a="tab" data-k="${k}">${n}</button>`).join('')}</div>`;
if(tab=='t'){const tot={},tt={};CP().forEach(p=>tot[p.n]=0);S.races.forEach(r=>{const x=pts(r);if(!x){for(const p of Object.keys(r.lanes))if(p in tot)tot[p]-=penalty(r,p)}if(x)for(const p in x){if(p in tot)tot[p]+=x[p]-penalty(r,p);tt[r.lanes[p]]=(tt[r.lanes[p]]||0)+x[p]}});
const L=CPN().sort((a,b)=>tot[b]-tot[a]),mx=Math.max(1,...Object.values(tot));
b+='<h2>Личный зачёт</h2>'+L.map((p,i)=>`<div class="card" data-hl="${Object.keys(S.picks).filter(t=>S.picks[t]==p).flatMap(t=>TM(t).f)}"><div class="row"><span class="big">${1+L.filter(q=>tot[q]>tot[p]).length}</span><b class="sp">${e(p)}</b><span class="big">${tot[p]}</span></div><div class="rd"><div class="rf" style="width:${Math.max(4,tot[p]/mx*100)}%"><i class="wl"></i></div></div><div class="mut" style="margin-top:6px">${Object.keys(S.picks).filter(t=>S.picks[t]==p).map(t=>tf(TM(t))).join('')||'страны ещё не выбраны'}</div></div>`).join('');
b+=penaltySummary(L,tot,penaltyTotals(5,L));
b+='<h2>Страны</h2><div class="grid">'+T.filter(t=>S.picks[t.id]).map(t=>`<div class="card" data-hl="${t.f.join(',')}">${tf(t)}<br><b>${garageLink(e(t.n),{countries:t.f.map(f=>CN[f])})}</b><div class="mut">${e(S.picks[t.id])} · ${tt[t.id]||0} очк.</div></div>`).join('')+'</div>'}
if(tab=='t')b+=stats()+garageUsage();
if(tab==='pen')b+=penaltyView(5);
if(tab=='j')b+=jokerCatalog();
if(tab=='d'){b+='<section id="nc-panel" aria-label="Карта драфта"></section>'+garageCompare(S.picks,CPN(),nationCars);const c=turn(),k=Object.keys(S.picks).length;
b+=`<h2>Драфт стран</h2><div class="card row"><span class="sp">${!S.order.length?(adm()?'<button class="btn pri" data-a="start">Начать драфт (случайный порядок)</button>':'Драфт ещё не начат'):c?`Ход: <b class="ok">${e(c)}</b> · выбрано ${k}/${T.length} <span class="mut">· порядок: ${S.order.map(e).join(' → ')}</span>`:'<b class="ok">Драфт завершён</b>'}</span>${S.order.length&&adm()?'<button class="btn" data-a="rd">Сбросить драфт</button>':''}</div><div class="grid">${T.map(t=>{const o=S.picks[t.id];return`<div class="card tm ${o?'x':''}" data-hl="${t.f.join(',')}" ${!o&&c&&(me==c||adm())?`data-a="pick" data-k="${t.id}"`:''}>${tf(t)}<br><b>${garageLink(e(t.n),{countries:t.f.map(f=>CN[f])})}</b><div class="mut">${o?e(o):(t.s||'свободна')}</div>${garageSummary(nationCars(t.id),{countries:t.f.map(f=>CN[f])})}</div>`}).join('')}</div>`}
if(tab=='r'){b+='<p class="mut">По 1 очку за полную секунду отрыва от каждого соперника, максимум 30. За каждого соперника с НФ — 30. Единоличному победителю ещё +1. При штрафе «Побега из Палаты» разрыв до этого игрока учитывается полностью.</p>';b+=`<h2>Расписание гонок</h2>`+(adm()?(S.races.length?`<div class="card row"><span class="mut sp">Гонок в расписании: ${S.races.length}</span><button class="btn" data-a="rr">Сбросить расписание</button></div>`:`<div class="card row"><span>Количество гонок</span><input id="nr" type="number" min="1" max="60" value="${S.nr||12}" style="width:80px"><button class="btn pri" data-a="gen">Составить расписание</button></div>`):'')+(S.races.length?'':'<p class="mut">Расписания пока нет. Сначала завершите драфт.</p>');
S.races.forEach((r,i)=>{const x=pts(r);b+=`<div class="card" data-hl="${[...new Set(Object.values(r.lanes).flatMap(t=>TM(t).f))]}"><div class="row"><b><i class="dt" style="background:${DC(r.d)}"></i>#${i+1} ${r.d}</b><span class="cl cl-${r.c}">${r.c}</span><span class="sp"></span><span hidden id="tr${i}">${r.track?`<button class="btn" data-a="trackshow" data-track="${e(r.track)}" data-disc="${e(r.d)}">📍 ${e(r.track)}</button>`:(adm()?`<button class="btn" data-a="spin" data-i="${i}">🎰 Рулетка трассы</button>`:'<span class="mut">трасса не выбрана</span>')}</span></div>${info(r,i)}${JX.raceHTML(r,i)}${Stewards.raceLine(r,Object.keys(r.lanes))}`+Object.keys(r.lanes).map(p=>{const t=TM(r.lanes[p]),v=me===p||adm()?JX.perPlayer(r,p):{bans:[]},blind=(me===p||adm())&&JX.blindFor(r,p);return`<div class="lane">${tf(t)}<b>${garageLink(e(t.n),{countries:t.f.map(f=>CN[f])})}</b><span class="mut sp">${e(p)}</span><input data-car="${i}" data-p="${e(p)}" list="${v.any||v.required||v.bans.length?'jk-'+i+'-'+e(p):'carl_'+r.lanes[p]}" placeholder="${blind?'Пик вслепую':'Машина'}" value="${e(blind?blind.car||'':(r.cars||{})[p]||'')}" ${!blind&&(me==p||adm())?'':'disabled'} style="width:200px">${(me===p||adm())&&(v.any||v.required||v.bans.length)?`<datalist id="jk-${i}-${e(p)}">${CARS.filter(v.allowed).map(c=>'<option value="'+e(JX.carName(c))+'">').join('')}</datalist>`:''}${me===p?pgRaceHints(CARS.filter(v.allowed),b=>v.sum?b.pi<=v.max&&(b.cl===r.c||v.sum>0&&b.pi>v.max-v.sum):b.cl===r.c,''):''}<input data-c="${i}" data-p="${e(p)}" placeholder="м:сс,ммм или НФ" value="${e(r.times?.[p]||'')}" ${blind&&!blind.car?'disabled title="Сначала откройте карту в разделе Джокеры"':me==p||adm()?'':'disabled'}><b style="width:48px;text-align:right" class="${x?'ok':'mut'}">${x?String(x[p]-penalty(r,p)):'—'}</b></div>`}).join('')+'</div>'})}
if(tab=='s'&&adm()){b+=Nations.settings()+`<h2>Порядок драфта</h2><div class="card">${(S.dorder=dord()).map((n,i)=>`<div class="row"><b class="sp">${i+1}. ${e(n)}</b><button class="btn" data-a="up" data-i="${i}">▲</button><button class="btn" data-a="dn" data-i="${i}">▼</button></div>`).join('')}<div class="row" style="margin-top:8px"><label><input type="checkbox" data-sn="1" style="width:18px;height:18px;padding:0" ${S.snake?'checked':''}> Змейка</label><button class="btn" data-a="shuf">Перемешать</button></div></div><h2>Пулы трасс (по одной в строке)</h2>${D.map(d=>`<div class="card"><b>${d}</b><textarea data-tr="${d}" rows="3" style="width:100%;margin-top:6px;box-sizing:border-box">${e(S.tracks[d].join('\n'))}</textarea></div>`).join('')}<h2>Какая страна на что способна (дисциплины и классы)</h2><div class="card tbl"><table><tr><th></th>${D.map(d=>`<th>${d}</th>`).join('')}${[...CL,"X"].map(c=>`<th style="color:var(--b)">${c}</th>`).join('')}</tr>${T.map(t=>`<tr><td>${tf(t)}${t.n}</td>${D.map(d=>`<td><input type="checkbox" data-cp="${t.id}|${d}" ${S.compat[t.id][d]?'checked':''}></td>`).join('')}${[...CL,"X"].map(c=>`<td><input type="checkbox" data-cc="${t.id}|${c}" ${S.compatC[t.id][c]?'checked':''}></td>`).join('')}</tr>`).join('')}</table></div><p><button class="btn" data-a="reset">Сбросить всё</button></p>`}
const Q={rr:'Сбросить расписание? Трассы и введённые результаты будут удалены.',rd:'Сбросить драфт? Выбор стран и расписание будут удалены.',reset:'Удалить все данные турнира, включая настройки?'};
A.innerHTML=hd+(pend?`<div class="card" style="border-color:var(--b)"><b>${Q[pend]}</b><div class="row" style="margin-top:8px"><button class="btn pri" data-a="yes">Да, сбросить</button><button class="btn" data-a="no">Отмена</button></div></div>`:'')+b}

// A fixed final can have fewer eligible players than the regular rounds.
// Inspect the candidate first, before saving or issuing any rewards.
function prepareSchedule(n){
 const roster=CPN(),previous=S.races;
 let candidate;
 try{gen3(n);candidate=S.races}finally{S.races=previous}
 if(!candidate.length){alert('Не удалось подобрать гонки. Проверьте страны, дисциплины и классы в настройках.');return false}
 const missing=[];
 candidate.forEach((r,i)=>{
  const absent=roster.filter(p=>!Object.hasOwn(r.lanes,p));
  if(absent.length)missing.push('#'+(i+1)+' · '+(r.track||r.d)+' · '+r.c+' — '+absent.join(', '))
 });
 const lines=[];
 if(candidate.length!==n)lines.push('Удалось подобрать '+candidate.length+' из '+n+' гонок.');
 if(missing.length)lines.push('Без подходящей страны останутся следующие игроки',...missing);
 if(lines.length&&!confirm([...lines,'','Сохранить это расписание? Для изменения ограничений выберите «Отмена» и откройте настройки.'].join('\n')))return false;
 S.races=candidate;
 return true
}
