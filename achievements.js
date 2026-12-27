/* Достижения: выводятся из текущих данных проекта; никаких новых обязательных полей. */
(function(){
const ACH=[
{id:'first_win',n:'Ka-chow!',d:'Одержать первую победу в гонке.',r:'common',ico:'🏁'},
{id:'streak',n:'Серия побед',d:'Победить подряд в 3, 5 и 10 гонках.',r:'common',th:[3,5,10],ico:'🔥',names:['Боже, его не остановить','Боже, его не остановить','Я — Макс Ферстаппен']},
{id:'champion',n:'В чём счастье, брат?',d:'Занять первое место по итоговым очкам завершённого турнира.',r:'rare',ico:'🏆'},
{id:'hattrick',n:'Опять он?!',d:'Трижды стать чемпионом турнира.',r:'legendary',th:[3],ico:'👑'},
{id:'sniper',n:'Саша, ты Ювелир!',d:'Победить с отрывом менее 1 секунды.',r:'rare',ico:'🎯'},
{id:'crush',n:'Пока вы там чай пили',d:'Победить с отрывом более 30 секунд.',r:'rare',ico:'💨'},
{id:'comeback',n:'Чёрт, это Брайан!',d:'Победить в гонке сразу после Н/Ф.',r:'common',ico:'↩️'},
{id:'eternal_second',n:'Первый среди проигравших',d:'Занять второе место 5 раз, не одержав ни одной победы.',r:'common',th:[5],ico:'🥈'},
{id:'photofinish',n:'Повтор будет!?',d:'Финишировать с разницей менее 0,1 секунды с соперником.',r:'legendary',ico:'⚡'},
{id:'iron',n:'Неубиваемый',d:'Провести 30 гонок подряд без Н/Ф.',r:'legendary',th:[30],ico:'🛡️'},
{id:'tank',n:'Семья одобряет',d:'Финишировать во всех гонках турнира (не менее 5 гонок).',r:'rare',ico:'✅'},
{id:'marathon',n:'Дальнобойщик',d:'Проехать за турнир 100, 250 и 500 км.',r:'rare',th:[100,250,500],ico:'🛣️'},
{id:'world',n:'Объехал планету (почти)',d:'Проехать 1000 км в завершённых заездах.',r:'legendary',th:[1000],ico:'🌍'},
{id:'drifter',n:'Дрифтер',d:'Набрать 5 000 000 очков дрифта в сумме.',r:'rare',th:[5000000],ico:'🌀'},
{id:'drift_king',n:'Король дрифта',d:'Набрать 10 000 000 очков дрифта в сумме.',r:'legendary',th:[10000000],ico:'👑'},
{id:'universal',n:'Швец, жнец и гонщик',d:'Побеждать в шоссе, грунте, автокроссе, улице и тогэ.',r:'rare',th:[5],ico:'🧭'},
{id:'seasons',n:'Сезонный доминатор',d:'Победить весной, зимой, летом и осенью.',r:'rare',th:[4],ico:'🌦️'},
{id:'classic',n:'Путь самурая',d:'Победить в классах D, C, B, A, S1 и S2.',r:'legendary',th:[6],ico:'⚔️'},
{id:'garage',n:'Ты это всё припарковал?',d:'Использовать в гонках 5, 15 и 30 разных машин.',r:'rare',th:[5,15,30],ico:'🚘'},
{id:'brand_fan',n:'Брат за бренд',d:'Провести 5 гонок на машинах одной марки.',r:'common',th:[5],ico:'🏭'},
{id:'brand_collector',n:'Я всё ещё не определился',d:'Собрать 10 разных марок машин в заездах.',r:'rare',th:[10],ico:'🧰'},
{id:'patriot',n:'Ще не вмерла',d:'Одержать 5 побед на машинах одной страны.',r:'common',th:[5],ico:'🇺🇦'},
{id:'wheel_pick',n:'Удача на колёсах',d:'Получить машину в «Колесе Фортуны».',r:'common',ico:'🎡'},
{id:'tachki_win',n:'Чемпион Тачек',d:'Победить в заезде турнира «Тачки».',r:'rare',ico:'🏎️'},
{id:'tachki_points',n:'Очковый запас',d:'Набрать не менее 75% максимально возможных очков за завершённый ивент «Тачки».',r:'rare',target:1,ico:'📊'}
];
const fm=n=>(+Number(n).toFixed(1)).toLocaleString('ru-RU');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ===== История чемпионатов в достижениях ===== */
const HIST_VER='h5';
function hInfo(name){const x=((window.HISTORY_EXTRA||{}).cinfo||{})[name];if(!x||!x[0])return null;const r=[];r[0]=x[0];r[6]=x[1]||'';return r}
function hCars(e){const o=(((window.HISTORY_EXTRA||{}).cars||{})[e.ti]||{})[e.ri];return o?Object.assign({},o):{}}
/* Имя в архиве -> имя на сайте. Если Даня и Женя — один человек, раскомментируйте: {'Даня':'Женя'} */
const HIST_ALIAS={};
const hAlias=n=>HIST_ALIAS[n]||n;
const hClean=s=>String(s==null?'':s).replace(/\s+/g,' ').trim();
const hTime=s=>{s=hClean(s).replace(';',':');return s?ms(s):undefined};
const hNorm=c=>hClean(c).replace(/[\[\]]/g,'').replace(/\u0421/g,'C').replace(/\u0410/g,'A').replace(/\u0412/g,'B');
/* Время Влада в последней гонке чемпионата 3, если в данных истории оно ещё пустое */
const HIST_FIX=[{ti:2,theme:'Электромобили',player:'Влад',time:'4:00,000'}];
let hCache=null;
function hParse(){const D=window.HISTORY_DATA;if(!Array.isArray(D))return[];if(hCache&&hCache.src===D)return hCache.list;const list=[];
D.forEach((h,ti)=>{const sec=h&&h.sections&&h.sections[0];if(!sec)return;const hd=sec.headers.map(hClean),tcols=[];
hd.forEach((t,i)=>{const m=t.match(/^Время (.+)$/);if(m)tcols.push([i,hAlias(m[1])])});
const iC=hd.indexOf('Кл.'),iT=hd.indexOf('Тип Гонки'),iS=hd.indexOf('Сезон'),iG=hd.indexOf('Гонка'),iTh=hd.indexOf('Тема'),iW=hd.indexOf('Погода'),types={},sch=h.sections[1],si=sch?sch.headers.map(hClean).indexOf('Тип Гонки'):-1;
if(iTh>=0&&sch&&si>=0)sch.rows.forEach(r=>{types[hClean(r[1])]=hClean(r[si])});
sec.rows.forEach((row,ri)=>{const t={};tcols.forEach(([i,n])=>{let raw=row[i];HIST_FIX.forEach(f=>{if(f.ti===ti&&iTh>=0&&hClean(row[iTh])===f.theme&&hAlias(f.player)===n&&!hClean(raw))raw=f.time});const v=hTime(raw);if(v!==undefined)t[n]=v});
const type=ti===3?(((window.HISTORY_EXTRA||{}).discipline4||{})[ri]||''):(iT>=0?hClean(row[iT]):(iG>=0&&ti===1?hClean(row[iG]):(iTh>=0?(types[hClean(row[iTh])]||''):'')));
if(Object.keys(t).length<2||/дрифт/i.test(type))return;
const cls=hNorm(iC>=0?row[iC]:(iG>=0?hClean(row[iG]).split(' ')[0]:'')),season=iS>=0?hClean(row[iS]).replace(/\(.*\)/,''):'';
const pz={};tcols.forEach(([i,n])=>{const k=hd.indexOf(n);if(k>=0&&/^-?\d+$/.test(hClean(row[k])))pz[n]=+hClean(row[k])});const wth=iW>=0?hClean(row[iW]):'';const EXx=window.HISTORY_EXTRA||{};list.push({ti,ri,t,type,cls,season,pz,wth,ord:((EXx.ord||{})[ti]||{})[ri]!=null?EXx.ord[ti][ri]:ri,km:((EXx.km||{})[ti]||{})[ri]||0})})});list.sort((a,b)=>a.ti-b.ti||a.ord-b.ord);
hCache={src:D,list};return list}
/* Порядок гонок 2-го чемпионата в таблице не совпадает с расписанием, поэтому он не участвует в «подряд» */
function histRaces(p){return hParse().filter(e=>p in e.t).map(e=>{const t=e.t,fin=Object.keys(t).filter(n=>t[n]!==null).sort((a,b)=>t[a]-t[b]);return{r:{d:e.type,c:e.cls,s:e.season,cars:hCars(e)},t,z:null,fin,win:fin[0]===p,dnf:t[p]===null,km:t[p]===null?0:e.km,hist:true,unord:e.ti===1,grp:'h'+e.ti}})}
function histTitles(p){const D=window.HISTORY_DATA;if(!Array.isArray(D))return 0;return D.reduce((n,h)=>n+((h&&h.standings&&h.standings[0]&&hAlias(h.standings[0][0])===p)?1:0),0)}

/* Записи архива для личной статистики (stats.js) */
function hPts(t){const f=Object.keys(t).filter(n=>t[n]!==null),res={};Object.keys(t).forEach(n=>res[n]=0);const dn=Object.keys(t).length-f.length;f.forEach(x=>{f.forEach(y=>{if(t[x]<t[y])res[x]+=Math.floor((t[y]-t[x])/1000)});res[x]+=30*dn});if(f.length){const w=f.reduce((x,y)=>t[y]<t[x]?y:x);res[w]+=1}return res}
window.histStatEntries=function(p){try{return hParse().filter(e=>p in e.t).map(e=>{const t=e.t,fin=Object.keys(t).filter(n=>t[n]!==null).sort((x,y)=>t[x]-t[y]),m=t[p],win=fin[0]===p,z=hPts(t),cars=hCars(e);
return{hist:1,champNo:e.ti+1,raceNo:e.ord,d:e.type||'—',c:e.cls||'—',w:e.wth||'—',s:e.season||'—',car:cars[p]||'—',team:'—',pts:e.pz&&e.pz[p]!=null?e.pz[p]:z[p],win,dnf:m===null,gap:m===null||win?0:(m-t[fin[0]])/1000,mar:win&&fin[1]?(t[fin[1]]-m)/1000:0,km:m===null?0:(e.km||0),h:Object.keys(t).filter(q=>q!=p).map(q=>[q,(m!==null&&(t[q]===null||m<t[q]))?true:(t[q]!==null&&(m===null||t[q]<m))?false:null])}})}catch(_){return[]}};
window.histBrand=function(name){const i=hInfo(name);return i?i[0]:null};
window.histCountry=function(name){const i=hInfo(name);return i?i[6]:null};
function tankOk(rs){const g={};rs.forEach(x=>{const k=x.grp||'cur';(g[k]=g[k]||[]).push(x)});return Object.values(g).some(a=>a.length>=5&&a.every(x=>!x.dnf))}
function calc(p,legacy=false){let races=[];try{(S.races||[]).forEach(r=>{if(!r.lanes||!(p in r.lanes))return;let z=pts(r);if(!z)return;let t={};Object.keys(r.lanes).forEach(n=>t[n]=ms(r.times[n]));let fin=Object.keys(t).filter(n=>t[n]!==null).sort((a,b)=>t[a]-t[b]);races.push({r,t,z,fin,win:fin[0]===p,dnf:t[p]===null,km:t[p]===null?0:+r.km||0})})}catch(_){}
races=legacy?histRaces(p):races;let drift=0;if(legacy)(((window.HISTORY_EXTRA||{}).drift)||[]).forEach(d=>{drift+=+((d.pts||{})[p])||0});const histT=legacy?histTitles(p):0;const wins=races.filter(x=>x.win),seconds=races.filter(x=>!x.dnf&&!x.win&&x.fin[1]===p),longest=()=>{let n=0,m=0;for(const x of races){if(x.unord){n=0;continue}n=x.win?n+1:0;m=Math.max(m,n)}return m};
let cmps=[];if(races.some(x=>!x.hist)&&(S.races||[]).length&&S.races.every(r=>{try{return !!pts(r)}catch(_){return false}})){const sums={};S.players.forEach(x=>sums[x.n]=0);S.races.forEach(r=>{let z=pts(r);Object.keys(z||{}).forEach(n=>sums[n]=(sums[n]||0)+z[n])});let max=Math.max(...Object.values(sums));if((sums[p]||0)===max)cmps.push(1)}
let cars=[],carNames=[],marks={},countries={},bySeason=new Set(),byClass=new Set(),byType=new Set(),winsByMark={},wheel=[];
function carInfo(name){if(!name)return null;let c=CARS.find(c=>(c[1]+' '+c[2]).toLowerCase()===String(name).trim().toLowerCase());return hInfo(name)||c}
/* Совпадающие модели из архива и каталога не должны считаться дважды. */
function carKey(name){const n=String(name).trim().toLowerCase().replace(/\s+/g,' ');const aliases={'bmw m3 2005':'bmw m3 2005','m3 2005':'bmw m3 2005','evija':'lotus evija','lotus evija':'lotus evija','rally fighter':'local motors rally fighter','local motors rally fighter':'local motors rally fighter','centenario':'lamborghini centenario','сентенарио':'lamborghini centenario','lambo centenario':'lamborghini centenario','pulsar gti-r':'nissan pulsar gti-r','mclaren p1':'mclaren p1','p1':'mclaren p1','сэйбррр':'mclaren sabre','mclaren sabre':'mclaren sabre'};return aliases[n]||n}
races.forEach(x=>{let name=(x.r.cars||{})[p];if(name){carNames.push(name);let c=carInfo(name);if(c){marks[c[0]]=(marks[c[0]]||0)+1;countries[c[6]]=(countries[c[6]]||0);if(x.win&&c[6])winsByMark[c[6]]=(winsByMark[c[6]]||0)+1}}if(x.win){let d=x.r.d||'';byType.add(/шоссе/i.test(d)?'Шоссе':/грунт/i.test(d)?'Грунт':/автокросс/i.test(d)?'Автокросс':/улиц/i.test(d)?'Улица':/тогэ/i.test(d)?'Тогэ':'');if(x.r.s)bySeason.add(String(x.r.s).toLowerCase());if(x.r.c)byClass.add(x.r.c)} });
if(!legacy)try{(TK().races||[]).forEach(r=>{let name=(r.c||{})[p];if(name){carNames.push(name);let c=carInfo(name);if(c)marks[c[0]]=(marks[c[0]]||0)+1}})}catch(_){}
if(!legacy)try{Object.values(S.wg||{}).forEach(g=>{(g.cr&&g.cr[p]||[]).forEach(name=>{wheel.push(name);carNames.push(name);let c=carInfo(name);if(c)marks[c[0]]=(marks[c[0]]||0)+1})})}catch(_){}
let km=races.reduce((a,x)=>a+x.km,0),maxStreak=longest(),iron=0,seq=0;for(const x of races){if(x.unord){seq=0;continue}seq=x.dnf?0:seq+1;iron=Math.max(iron,seq)}
let secondNoWin=wins.length===0?seconds.length:0, close=races.some(x=>x.fin.some(n=>n!==p&&x.t[n]!==null&&Math.abs(x.t[n]-x.t[p])<100));let prev=false,comeback=false;races.forEach(x=>{if(x.unord){prev=false;return}if(x.win&&prev)comeback=true;prev=x.dnf});
let types=['Шоссе','Грунт','Автокросс','Улица','Тогэ'].filter(x=>byType.has(x)).length,seas=['весна','зима','лето','осень'].filter(x=>[...bySeason].some(y=>y.includes(x))).length,classes=['D','C','B','A','S1','S2'].filter(x=>byClass.has(x)).length;
let allCarNames=[...new Set(carNames.map(carKey))],brands=Object.keys(marks).length,brandMax=Math.max(0,...Object.values(marks)),countryMax=Math.max(0,...Object.values(winsByMark));
let tkWins=0,tkPts=0;if(!legacy)try{(TK().races||[]).forEach(r=>{let t=ms((r.tm||{})[p]);let all=Object.keys(r.tm||{}).map(n=>[n,ms(r.tm[n])]).filter(x=>x[1]!==undefined&&x[1]!==null).sort((a,b)=>a[1]-b[1]);if(all.length&&all[0][0]===p)tkWins++;tkPts+=+(r.p||{})[p]||0})}catch(_){}
let wheelCount=wheel.length;return {first_win:wins.length?1:0,streak:maxStreak,champion:cmps.length+histT,hattrick:cmps.length+histT,sniper:wins.some(x=>x.fin[1]&&x.t[x.fin[1]]-x.t[p]<1000)?1:0,crush:wins.some(x=>x.fin[1]&&x.t[x.fin[1]]-x.t[p]>30000)?1:0,comeback:comeback?1:0,eternal_second:secondNoWin,photofinish:close?1:0,iron,tank:tankOk(races)?1:0,marathon:km,world:km,universal:types,seasons:seas,classic:classes,garage:allCarNames.length,brand_fan:brandMax,brand_collector:brands,patriot:countryMax,wheel_pick:wheelCount,tachki_win:tkWins,tachki_points:tkPts,drifter:drift,drift_king:drift};}
const LEGACY=ACH.slice(), engine=window.AchievementEngine, tiered=a=>!!(a.th&&a.th.length>1);
ACH.push(...engine.defs);
const rarity={common:'Обычное',rare:'Редкое',epic:'Эпическое',legendary:'Легендарное',mythic:'Мифическое'};
function category(id){let a=ACH.find(a=>a.id===id);return a?.cat||(['champion','hattrick','tank','marathon'].includes(id)?'champ':['garage','brand_fan','brand_collector','patriot'].includes(id)?'cars':id.startsWith('tachki_')?'tachki':id==='wheel_pick'?'wheel':'race')}
window.achCategory=category;
const valFor=(a,x)=>x?.v||0;
function levels(x,a){if(a.target)return engine.level(a,x);let v=valFor(a,x);return a.th?a.th.reduce((n,t)=>n+(v>=t?1:0),0):v?1:0}
function score(p){const lv=S.ach?.[p]?.lv||{};return ACH.reduce((n,a)=>n+engine.reward(a,Number(lv[a.id])||0),0)}
window.achScore=score;
const title=n=>engine.title(n)[1];
const selected=()=>adm()&&S.players.some(p=>p.n===window.achPlayer)?window.achPlayer:S.players.some(p=>p.n===me)?me:S.players[0]?.n;
function values(p,model){
 const out={...Object.fromEntries(Object.entries(window.achLegacyLive(model,p)).map(([k,v])=>[k,{v}])),...engine.evaluate(model,p)};
 const tk=model.comps.find(c=>c.type==='tachki'&&c.players.includes(p)), goal=tk?Math.max(1,Math.ceil(tk.rows.length*tk.players.length*.75)):1, points=tk?engine.scoreOf(tk)[p]||0:0;
 out.tachki_points={v:tk&&engine.done(tk)&&points>=goal?1:0,progress:Math.max(0,points),goal,note:tk?'Цель зависит от числа участников. Учитываются штрафы и завершение ивента.':'Цель станет известна после формирования ивента.'};
 return out
}
// Older awards with no recorded grant can predate the available results.
// Keep them, and keep milestones whose conditions naturally expire after a win.
const reversible=new Set(LEGACY.map(a=>a.id).filter(id=>!['eternal_second','drifter','drift_king','wheel_pick'].includes(id)));
const eventId=(p,aid,k)=>JSON.stringify([p,aid,k]);
function removeEvent(id,p){
 delete S.achEvents[id];
 for(const field of ['achRead','achShown'])if(S[field]?.[p])delete S[field][p][id]
}
let previousInput;
// Opening navigation or a popup does not change the results.
const signature=()=>JSON.stringify([S.players.map(x=>x.n),S.cp,S.tp,S.order,S.picks,S.races,S.tk,S.mw,S.wg,S.jokerDeals,S.achCompleted,S.achResultKeys,S.ach,S.achEvents]);
function process(){
 if(!S?.players?.length||!me||document.readyState!=='complete'||(typeof sRev!=='undefined'&&sRev<0))return;
 if(previousInput===signature()){window.achHubRefresh?.();return}
 const model=window.achSnapshot();let changed=false;
 S.achCompleted||={};
 for(const c of model.active||[]){
  if(engine.done(c)){
   const clean=JSON.parse(JSON.stringify(c));
   if(typeof sEq==='function'?!sEq(S.achCompleted[c.id],clean):JSON.stringify(S.achCompleted[c.id])!==JSON.stringify(clean)){S.achCompleted[c.id]=clean;changed=true}
  }else if(S.achCompleted[c.id]){delete S.achCompleted[c.id];changed=true}
 }
 const keys=Object.fromEntries(model.comps.flatMap(c=>c.rows.filter(Boolean).map(r=>[r.id,true])));
 const oldKeys=S.achResultKeys;
 const added=oldKeys?Object.keys(keys).filter(k=>!oldKeys[k]):[];
 const removed=oldKeys?Object.keys(oldKeys).filter(k=>!keys[k]):[];
 const causal=added.length===1&&!removed.length?added[0]:null;
 const before=causal?{...model,comps:model.comps.map(c=>({...c,rows:c.rows.map(r=>r?.id===causal?null:r)}))}:null;
 if(!oldKeys||added.length||removed.length){S.achResultKeys=keys;changed=true}

 S.ach||={};S.achEvents||={};
 for(const pl of S.players){
 const p=pl.n,old=S.ach[p]||{},vals=values(p,model),oldScore=score(p),baseline=!old.foundationVersion;
 const entry={...old,lv:{...old.lv},at:{...old.at},pin:Array.isArray(old.pin)?old.pin.slice(0,3):[],eraVersion:2,foundationVersion:1,catalogVersion:3};
 if(entry.pin.includes('david')){entry.pin=entry.pin.filter(id=>id!=='david');changed=true}
 if(entry.lv.david!==undefined){delete entry.lv.david;changed=true}
 // New double awards carry their qualifying race and the exact underlying award levels.
 // Preserve historical grants for which the older build did not retain evidence.
 const tracked=!!old.doubleProofs||!old.lv?.secret_double;
 const proofs={...old.doubleProofs};
 if(before){
  const prior=values(p,before),newLegend=ACH.filter(a=>engine.rarityAt(a,levels(vals[a.id],a))==='legendary'&&a.id!=='secret_double'&&levels(vals[a.id],a)>(entry.lv[a.id]||0)&&levels(prior[a.id],a)<levels(vals[a.id],a));
  if(tracked&&newLegend.length>=2){
   proofs[causal]=Object.fromEntries(newLegend.map(a=>[a.id,levels(vals[a.id],a)]));changed=true
  }
 }
 if(tracked&&Object.keys(proofs).length){
  for(const [row,proof] of Object.entries(proofs)){
   const count=ACH.filter(a=>proof[a.id]&&levels(vals[a.id],a)>=proof[a.id]).length;
   if(!keys[row]||count<2){delete proofs[row];changed=true}
  }
  entry.doubleProofs=proofs;
  if(Object.keys(proofs).length)vals.secret_double={v:2};

 }
 for(const a of ACH){
  const prev=+(entry.lv[a.id]||0),live=reversible.has(a.id);
  let lv=levels(vals[a.id],a);
  if(live&&lv<prev){
   for(let k=prev;k>lv;k--){
    if(!entry.at[a.id+'|'+k]&&!S.achEvents[eventId(p,a.id,k)]){lv=k;break}
   }
  }
  if((a.target||live)&&(a.id!=='secret_double'||tracked)&&!vals[a.id]?.blocked&&lv<prev){
   for(let k=lv+1;k<=prev;k++){const id=eventId(p,a.id,k);delete entry.at[a.id+'|'+k];removeEvent(id,p)}
   entry.lv[a.id]=lv;if(!lv)entry.pin=entry.pin.filter(id=>id!==a.id);changed=true;continue
  }
  if(lv<=prev)continue;
  for(let k=prev+1;k<=lv;k++){const id=eventId(p,a.id,k);
   // Legacy awards from before migration keep their dates and don't flood the journal.
   if((a.target||!baseline)&&!S.achEvents[id]){const at=Date.now();entry.at[a.id+'|'+k]=at;S.achEvents[id]={id,p,aid:a.id,k,at,type:'achievement'};}
  }entry.lv[a.id]=lv;changed=true
 }
 if(old.catalogVersion!==3)changed=true;
 S.ach[p]=entry;
 const after=score(p),beforeRank=engine.title(oldScore),afterRank=engine.title(after);
 if(old.catalogVersion===3&&afterRank[0]>beforeRank[0]){const id=eventId(p,'rank',afterRank[0]);if(!S.achEvents[id]){S.achEvents[id]={id,p,aid:'rank',k:1,at:Date.now(),type:'rank',name:afterRank[1],rankXP:afterRank[0],ico:'🏅',r:'common'};changed=true}}
 }
 for(const [id,x] of Object.entries(S.achEvents)){
  if(x?.type==='rank'&&(Number.isFinite(x.rankXP)?score(x.p)<x.rankXP:!engine.RANKS.some(([xp,n])=>n===x.name&&score(x.p)>=xp))){removeEvent(id,x.p);changed=true;continue}
  if(x?.type==='achievement'&&(!ACH.some(a=>a.id===x.aid)||Number(S.ach?.[x.p]?.lv?.[x.aid]||0)<Number(x.k||1))){removeEvent(id,x.p);changed=true}
 }
 previousInput=signature();
 if(changed)save();
 window.achHubRefresh?.()
}
window.achProcess=function(){try{if(!me){window.achHubRefresh?.();return}process()}catch(e){console.error('Achievements:',e)}};
let refreshTimer;
window.achSchedule=()=>{clearTimeout(refreshTimer);refreshTimer=setTimeout(()=>{if(document.readyState==='complete'){window.achProcess();if(me&&(pop==='notifications'||(pop==='ach'&&(!window.achHubTab||window.achHubTab==='mine'))))popR()}},180)};
function toast(name){window.achHubMessage?.(name)}
function progress(a,x,lv){
 const target=a.target?engine.target(a,x):(a.th?.[Math.min(lv,a.th.length-1)]||1),
 goal=Math.max(1,Number(x?.goal??target)||1),full=lv>=(a.th?.length||1);
 if(full)return {v:goal,goal,pct:100};
 const v=Math.min(goal,Math.max(0,Number(x?.progress??valFor(a,x))||0));
 return {v,goal,pct:Math.min(99,Math.floor(v/goal*100))};
}
function card(a,ob,vals){
 const lv=Number(ob.lv?.[a.id]||0),x=vals[a.id]||{},hidden=a.secret&&!lv,pr=progress(a,x,lv),target=a.th?.length||1,complete=lv>=target,dt=lv&&ob.at?.[a.id+'|'+lv]?new Date(ob.at[a.id+'|'+lv]).toLocaleDateString('ru-RU'):'',name=a.names&&lv?a.names[Math.min(lv-1,a.names.length-1)]:a.n,r=engine.rarityAt(a,lv||1),xp=lv?engine.reward(a,lv):engine.xpAt(a,1);
 if(hidden)return '<article class="ach-card ah-secret locked" data-ach-category="secret" data-ach-rarity="hidden"><div class="ach-top"><span class="ach-ico">❔</span><span class="ach-rarity">Секретное</span></div><b>Засекречено</b><p>Условие станет известно после получения.</p><small>Не открыто</small></article>';
 const owned=S.players.filter(p=>(S.ach?.[p.n]?.lv||{})[a.id]>0).length;
 return `<article data-ach-category="${category(a.id)}" data-ach-rarity="${r}" class="ach-card ${lv?'earned':'locked'} ${r}"><button class="ah-card-hit" data-ach-detail="${a.id}" aria-label="Подробнее: ${esc(name)}"><div class="ach-top"><span class="ach-ico">${a.ico}</span><span class="ach-rarity">${rarity[r]}</span></div><b>${esc(name)}</b><p>${esc(a.d)}</p><div class="ah-earned-status">${lv?'✓ Получено · +'+xp+' XP'+(dt?' · '+dt:''):'🔒 Не получено · '+xp+' XP'}</div>${complete?'':`<div class="ach-bar"><i style="width:${pr.pct}%"></i></div><small>${lv?'Уровень '+lv+' из '+target+' · ':''}${x.blocked?'Ожидает подключения':fm(pr.v)+' / '+fm(pr.goal)+(pr.v>=pr.goal?' · Ожидает завершения':' · '+pr.pct+'%')}</small>`}</button><div class="ah-card-foot"><small>Есть у ${owned} из ${S.players.length}</small>${lv&&selected()===me?`<button class="ach-pin" data-ach-pin="${a.id}" title="Закрепить в профиле">${ob.pin?.includes(a.id)?'★':'☆'}</button>`:''}</div></article>`
}
function detail(a,ob,vals){
 const lv=Number(ob.lv?.[a.id]||0);if(a.secret&&!lv)return '';
 const x=vals[a.id]||{},pr=progress(a,x,lv),full=lv>=(a.th?.length||1),earned=lv?ob.at?.[a.id+'|'+lv]:0,r=engine.rarityAt(a,lv||1);
 return `<div class="ah-detail-shade" data-ach-dismiss><section class="ah-detail ${r}" role="dialog" aria-modal="true" aria-label="Прогресс достижения"><div class="row"><span class="ah-detail-icon">${a.ico}</span><div class="sp"><small>${rarity[r]} · ${lv?'Получено '+engine.reward(a,lv)+' XP':engine.xpAt(a,1)+' XP'}</small><h2>${esc(a.n)}</h2></div><button class="btn" data-ach-dismiss aria-label="Закрыть">✕</button></div><p>${esc(a.d)}</p><div class="ah-detail-progress"><b>${pr.pct}%</b><span>${fm(pr.v)} / ${fm(pr.goal)}</span></div><div class="ach-bar"><i style="width:${pr.pct}%"></i></div><p class="mut">${full?'Получено'+(earned?' '+new Date(earned).toLocaleDateString('ru-RU'):' ранее'):x.blocked?'Ожидает подключения':pr.v>=pr.goal?'Ожидает выполнения остальных условий':'Осталось: '+fm(pr.goal-pr.v)}</p>${x.context?'<small>'+esc(x.context)+'</small>':''}${x.note?'<p class="ah-note">'+esc(x.note)+'</p>':''}${x.items?.length?'<div class="ah-checklist">'+x.items.map(i=>'<div><span class="'+(i.ok?'ok':'mut')+'">'+(i.ok?'✓':'○')+'</span><span>'+esc(i.label)+'</span></div>').join('')+'</div>':''}${tiered(a)?'<div class="ah-checklist">'+a.th.map((n,i)=>'<div><span>'+(lv>i?'✓':'○')+'</span><span>Уровень '+(i+1)+' · '+n.toLocaleString('ru-RU')+' · +'+engine.xpAt(a,i+1)+' XP</span></div>').join('')+'</div>':''}</section></div>`;
}
function page(){
 let current=selected();if(!current)return '<p>Нет игроков.</p>';
 let ob=S.ach?.[current]||{lv:{},at:{},pin:[]},sc=score(current),curr=engine.title(sc),next=engine.nextRank(sc),pr=next?Math.floor(100*(sc-curr[0])/(next[0]-curr[0])):100;
 let sel=adm()?'<label class="ach-select">Игрок <select data-ach-player>'+S.players.map(p=>'<option '+(p.n===current?'selected':'')+'>'+esc(p.n)+'</option>').join('')+'</select></label>':'';
 let archive=window.achEra==='archive',heading='<div class="ach-wrap"><div class="ach-head"><div><h2>Достижения</h2><p>Игрок: <b>'+esc(current)+'</b></p></div>'+sel+'</div>'+window.achHubTabs();
 if(['feed','inbox','settings'].includes(window.achHubTab))return heading+window.achHubPanel()+'</div>';
 heading+='<div class="tabs"><button class="btn '+(!archive?'on':'')+'" data-ach-era="current">Forza 6</button><button class="btn '+(archive?'on':'')+'" data-ach-era="archive">История Forza 5</button></div>';
 if(archive){let hist=calc(current,true);const cards=LEGACY.filter(a=>!['wheel_pick','tachki_win','tachki_points'].includes(a.id)&&levels({v:hist[a.id]},a)>0).map(a=>{let lv=levels({v:hist[a.id]},a);return '<article class="ach-card earned '+a.r+'"><div class="ach-top"><span class="ach-ico">'+a.ico+'</span><span class="ach-rarity">Архив</span></div><b>'+esc(a.names?.[lv-1]||a.n)+'</b><p>'+esc(a.d)+'</p></article>'}).join('');return heading+'<p class="mut">История чемпионатов 1–4 не входит в XP Forza 6.</p><div class="ach-grid">'+(cards||'<p>Подтверждённых достижений пока нет.</p>')+'</div></div>'}
 const vals=values(current,window.achSnapshot()),own=ACH.filter(a=>(ob.lv?.[a.id]||0)>0).sort((a,b)=>(ob.at?.[b.id+'|'+ob.lv[b.id]]||0)-(ob.at?.[a.id+'|'+ob.lv[a.id]]||0)),locked=ACH.filter(a=>!ob.lv?.[a.id]),earned=own.length,selectedDef=ACH.find(a=>a.id===window.achDetailId);
 return heading+'<div class="ach-rank"><div class="row"><div class="sp"><small>Текущее звание</small><h2>'+esc(curr[1])+'</h2></div><strong>'+sc+' XP</strong></div><div class="ach-bar"><i style="width:'+pr+'%"></i></div><div class="ah-rank-line"><small>'+earned+' / '+ACH.length+' достижений</small><small>'+(next?esc(next[1])+' · ещё '+(next[0]-sc)+' XP':'Высшее звание')+'</small></div><details class="ah-ranks"><summary>Все звания</summary>'+engine.RANKS.map(([xp,n])=>'<div class="ah-rank-line '+(sc>=xp?'ok':'mut')+'"><span>'+esc(n)+'</span><span>'+xp+' XP</span></div>').join('')+'</details></div>'+window.achHubFilters()+'<section class="ah-owned"><div class="ah-section-title"><b>✓ Получено</b><span>'+earned+' / '+ACH.length+'</span></div>'+(own.length?'<div class="ach-grid">'+own.map(a=>card(a,ob,vals)).join('')+'</div>':'<div class="ah-empty">Пока нет полученных достижений. Первая награда появится здесь.</div>')+'</section><details class="ah-locked" '+(window.achLockedOpen?'open':'')+'><summary><b>Не получено</b><span>'+locked.length+'</span></summary><div class="ach-grid">'+locked.map(a=>card(a,ob,vals)).join('')+'</div></details>'+(selectedDef?detail(selectedDef,ob,vals):'')+'</div>';
}
const oldPop=window.popR;if(oldPop)window.popR=function(){
 if(!me||!['ach','notifications'].includes(pop))return oldPop();
 const list=pop==='notifications'&&document.querySelector('.ah-inbox-list');
 const top=list?.scrollTop||0;
 const rows=list?Array.from(list.children):[];
 const anchor=top>0&&rows.find(row=>row.getBoundingClientRect().bottom>list.getBoundingClientRect().top);
 const offset=anchor?anchor.getBoundingClientRect().top-list.getBoundingClientRect().top:0;
 const current=rows.find(row=>row.classList.contains('ah-current'))?.dataset.ahItem;
 const focus=list?document.activeElement?.closest?.('[data-ah-item]'):null;
 const button=focus?.querySelectorAll('button');
 const index=button?Array.from(button).indexOf(document.activeElement):-1;
 let o=document.getElementById('pop'),html=pop==='notifications'?
 '<div id="pop" class="ah-inbox-pop" role="presentation"><section class="ah-inbox" role="dialog" aria-label="Уведомления">'+window.achInboxHTML()+'</section></div>':
 '<div id="pop"><div class="pw"><div class="row"><b class="sp" style="font-size:18px">🏆 Достижения</b><button class="btn" data-a="pc">✕ Закрыть</button></div>'+page()+'</div></div>';
 if(o)o.outerHTML=html;else document.body.insertAdjacentHTML('beforeend',html);window.achHubApplyFilters?.();
 if(list){
  const next=document.querySelector('.ah-inbox-list');if(!next)return;
  const items=new Map(Array.from(next.children,row=>[row.dataset.ahItem,row]));
  const row=anchor&&items.get(anchor.dataset.ahItem);
  next.scrollTop=row?row.getBoundingClientRect().top-next.getBoundingClientRect().top-offset:top;
  if(current)items.get(current)?.classList.add('ah-current');
  if(index>=0){
   const buttons=items.get(focus.dataset.ahItem)?.querySelectorAll('button');
   const target=buttons&&Array.from(buttons).find(b=>b.dataset.jk===button[index].dataset.jk&&b.dataset.k===button[index].dataset.k&&b.dataset.ahRead===button[index].dataset.ahRead);
   target?.focus({preventScroll:true})
  }
 }
};
document.addEventListener('toggle',ev=>{if(ev.target.matches?.('.ah-locked')&&ev.target.isConnected)window.achLockedOpen=ev.target.open},true);
document.addEventListener('click',ev=>{if(ev.target.classList?.contains('ah-inbox-pop')){pop=null;popR()}});
document.addEventListener('change',ev=>{if(ev.target.matches('[data-ach-player]')&&adm()){window.achPlayer=ev.target.value;window.achLockedOpen=false;window.achDetailId=null;popR()}});
document.addEventListener('click',ev=>{
 let b=ev.target.closest('[data-ach-detail]');if(b){window.achDetailId=b.dataset.achDetail;popR();return}
 let dismiss=ev.target.closest('[data-ach-dismiss]');if(dismiss&&(ev.target===dismiss||dismiss.tagName==='BUTTON')){window.achDetailId=null;popR();return}
 if(ev.target.closest('[data-a="pc"],[data-ah-tab],[data-ah-bell]'))window.achDetailId=null;
 let era=ev.target.closest('[data-ach-era]');if(era){window.achEra=era.dataset.achEra;window.achDetailId=null;popR();return}
 b=ev.target.closest('[data-ach-pin]');if(b&&selected()===me){let p=me,ob=S.ach?.[p],id=b.dataset.achPin;if(!ob?.lv?.[id])return;ob.pin||=[];let ix=ob.pin.indexOf(id);if(ix>=0)ob.pin.splice(ix,1);else if(ob.pin.length<3)ob.pin.push(id);else{toast('Можно закрепить не более 3 достижений');return}save();popR()}
});
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&window.achDetailId&&pop==='ach'){window.achDetailId=null;popR()}else if(ev.key==='Escape'&&pop==='notifications'){pop=null;popR()}});
function profile(p){let ob=S.ach?.[p]||{},pins=(ob.pin||[]).map(id=>ACH.find(a=>a.id===id)).filter(a=>a&&ob.lv?.[a.id]);return '<div class="pl-tip"><b>'+esc(p)+' · '+title(score(p))+'</b><div>'+ (pins.length?pins.map(a=>a.secret&&p!==me&&!S.ach?.[me]?.lv?.[a.id]&&!adm()?'<span>❔ Секретное достижение</span>':'<span>'+a.ico+' '+esc(a.n)+'</span>').join(''):'<small>Пока нет закреплённых достижений</small>')+'</div></div>'}
let tooltip;document.addEventListener('mouseover',ev=>{let el=ev.target;while(el&&el!==document.body){let name=(el.textContent||'').trim();if(name.length<50&&S.players.some(p=>p.n===name)){if(!tooltip){tooltip=document.createElement('div');tooltip.id='ach-player-tip';document.body.appendChild(tooltip)}tooltip.innerHTML=profile(name);tooltip.style.left=Math.max(0,Math.min(ev.clientX+12,innerWidth-250))+'px';tooltip.style.top=Math.max(0,Math.min(ev.clientY+12,innerHeight-130))+'px';tooltip.style.display='block';return}el=el.parentElement}if(tooltip)tooltip.style.display='none'});
window.ACH=ACH;window.achCalc=(p,legacy=false)=>legacy?calc(p,true):Object.fromEntries(Object.entries(values(p,window.achSnapshot())).map(([k,v])=>[k,v.v]));window.achValues=p=>values(p,window.achSnapshot());
window.addEventListener('load',()=>setTimeout(window.achProcess,300));
})();
