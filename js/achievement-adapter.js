/* Adapter: use complete, authoritative results only, preserve schedule gaps. */
(function(){
const eng=window.AchievementEngine,carMap=new Map();
const norm=x=>String(x??'').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ');
CARS.forEach(c=>{carMap.set(norm(c[1]+' '+c[2]),c);const k=norm(c[2]);if(!carMap.has(k))carMap.set(k,c);else if(carMap.get(k)!==c)carMap.set(k,null)});
const car=x=>carMap.get(norm(x))||null;
const map=(ps,fn)=>Object.fromEntries(ps.map(p=>[p,fn(p)]));
const valid=x=>x===null||Number.isSafeInteger(x)&&x>0;
const readTime=ms;
const pClass=x=>eng.classes.includes(x)?x:'';
const positive=x=>Number.isFinite(Number(x))&&Number(x)>0?Number(x):0;
const actual=(r,p)=>{const v=r.actualPI?.[p];return Number.isInteger(v)&&v>=100&&v<=999?v:null};
const clsFrom=(r,p,fallback='')=>actual(r,p)!==null?pClass(pgClass(actual(r,p))):pClass(r.actualClass?.[p]||fallback);
const tkClass=(d,r,p)=>{
 if(d.id===3)return 'A';
 const key=Object.keys(S.tk?.pk?.[d.id]||{}).find(k=>S.tk.pk[d.id][k]===p&&d.cars.some(c=>c[0]===k))||
  d.cars.find(c=>car(tkResultCar(d,p,r.c?.[p]))&&tkCarRef(d,c[0])===car(tkResultCar(d,p,r.c?.[p])))?.[0];
 const configured=key?S.tk?.pg?.[d.id]?.pi?.[key]:undefined;
 const fallback=(d.id===2?'A':d.id===4?'S1':d.id===1?'B':'');
 return clsFrom(r,p,configured!==undefined&&configured!==''&&Number.isInteger(+configured)&&+configured>=100&&+configured<=999?pgClass(+configured):fallback);
};
const tkDistance=d=>{
 const pg=S.tk?.pg?.[d.id]||{},ref=pg.trackRef;
 if(!ref)return 0;
 const [disc,track]=String(ref).split('|'),len=positive(trackData(disc,track)?.km);
 const laps=positive(pg.laps);
 return CIRC(disc)?len*laps:len;
};
function row({id,label,players,time={},place={},gross={},net={},dnf={},pen={},cars={},cls={},pi={},...rest}){return{id,label,players,time,place,gross,net,dnf,pen,cars,cls,pi,...rest}}
function mainRow(r,i,id){
 const P=Object.keys(r?.lanes||{});if(P.length<2)return null;
 const judged=window.JX?.score(r),t=judged?.t||map(P,p=>readTime(r.times?.[p]));if(!judged&&r.incidents)Stewards.adjust(r,t);if(!P.every(p=>valid(t[p])))return null;
 const gross=pts(r);if(!gross)return null;
 const fin=P.filter(p=>t[p]!==null),place=map(P,p=>t[p]===null?null:1+fin.filter(q=>t[q]<t[p]).length),pen=map(P,p=>penalty(r,p));
 return row({id:id+':'+i,label:'#'+(i+1)+' '+(r.track||r.d||'Гонка'),players:P,time:t,place,gross,timed:map(P,p=>r.incidents?Stewards.result(r,p).time:0),net:map(P,p=>gross[p]-pen[p]),dnf:map(P,p=>t[p]===null),pen,cars:map(P,p=>car(r.cars?.[p])),cls:map(P,p=>clsFrom(r,p,r.c)),pi:map(P,p=>actual(r,p)),discipline:r.d,weather:r.w,season:r.s,km:positive(r.km)})
}
function tachki(){
 const P=TPN(),t=S.tk;if(!t||P.length<2)return null;
 const rows=eng.stageIds.map(id=>{
 const d=TKR.find(x=>x.id===id),r=(t.races||[]).find(x=>Number(x.rid)===id||(!x.rid&&x.n===d.n));if(!d||!r)return null;
 const tm=id===3?map(P,p=>t.hooligansRuns?.[p]?.tm?.[p]):r.tm||{},time=map(P,p=>readTime(tm[p]));
 if(!P.every(p=>valid(time[p])&&(id!==3||time[p]!==null)))return null;
 const s=tkStage(d);if(!s.complete)return null;
 const cars=map(P,p=>id===3?car('2014 Mercedes-Benz Unimog U5023'):car(tkResultCar(d,p,r.c?.[p])));
 const cls=map(P,p=>tkClass(d,r,p));
 const pi=map(P,p=>actual(r,p));
 const runs=id===3?{extraCars:map(P,p=>P.filter(q=>q!==p).map(q=>t.hooligansRuns?.[q]?.picks?.[p]).filter(Boolean).map(k=>tkCarRef(d,k)).filter(Boolean))}:{};
 return row({...runs,id:'tk:'+id,label:d.n,players:P,time:s.t,place:s.places,timed:map(P,p=>r.incidents?Stewards.result(r,p).time:0),gross:s.gross,net:s.net,dnf:map(P,p=>time[p]===null),pen:map(P,p=>penalty(r,p)),cars,cls,pi,stage:id,discipline:id===1||id===4||id===5||id===7?'Шоссе Круг':id===8?'Грунт':id===3?'Шоссе Спринт':'',weather:r.w,season:r.s,km:tkDistance(d)});
 });
 return {id:'tk',type:'tachki',label:'Тачки',players:P,rows}
}
const strictToge=v=>Number.isSafeInteger(readTime(v))&&readTime(v)>0;
function wheel(g){const P=g.pl||[];if(P.length<2||wgPhase(g)!==2)return null;return {id:g.id,type:'wheel',label:g.n||'Колесо фортуны',createdAt:g.t||0,players:P,rows:wgPool(g).map(d=>{
 const x=wgRes(g,d);if(!x.done)return null;
 const r=g.rc?.[d]||{},kind=WT[d];if(!P.every(p=>x.res[p]&&Number.isFinite(x.res[p].pts)))return null;
 // Ranking-only disciplines require a valid integer place; no invented NF.
 if(kind==='rank'&&!P.every(p=>/^\d+$/.test(String(r.pl?.[p]||''))&&x.res[p].v>=1&&x.res[p].v<=P.length))return null;
 if(kind==='time'&&!P.every(p=>valid(readTime(r.v?.[p]))))return null;
 if(kind==='toge'&&x.M.some((_,i)=>!valid(readTime(r.m?.[i]?.a))||!valid(readTime(r.m?.[i]?.b))))return null;
 if(kind!=='toge'&&kind!=='time'&&!P.every(p=>x.res[p].v===null||Number.isFinite(x.res[p].v)))return null;
 // Toge: no unique first place on exact equal match scores and equal best times.
 let place=map(P,p=>x.res[p].place),dnf=map(P,p=>kind==='toge'?x.res[p].best===Infinity:x.res[p].v===null);
 if(kind==='toge')place=map(P,p=>dnf[p]?null:1+P.filter(q=>!dnf[q]&&(x.res[q].tp>x.res[p].tp||x.res[q].tp===x.res[p].tp&&x.res[q].best<x.res[p].best)).length);
 const gross=map(P,p=>x.res[p].pts),time=kind==='time'?map(P,p=>x.res[p].v):{};
 const disc=wgTrackDisc(d),length=disc&&r.track?positive(trackData(disc,r.track)?.km):0,km=kind==='time'?(CIRC(disc||'')?length*positive(r.laps):length):0;
 const kmBy=kind==='toge'?map(P,p=>length*x.M.filter(([a,b],i)=>a===p&&strictToge(r.m?.[i]?.a)||b===p&&strictToge(r.m?.[i]?.b)).length):null;
 const drift=d===14?map(P,p=>dnf[p]?0:positive(x.res[p].v)):null;
 return row({id:g.id+':'+d,label:DISC[d][0],players:P,time,place,gross,net:gross,dnf,cars:map(P,p=>car(r.c?.[p])),cls:map(P,p=>clsFrom(r,p,[4,9].includes(d)?car(r.c?.[p])?.[5]:'')),pi:map(P,p=>actual(r,p)),wheelDisc:d,discipline:disc||DISC[d][0],km,kmBy,drift})
 })}}
// Keep the roster even where the times have not been entered yet.
const schedule=races=>races.map(r=>Object.keys(r?.lanes||{}).sort());
const racers=(races,fallback)=>{const actual=[...new Set(schedule(races).flat())];return actual.length?actual:fallback};
const schedulePen=races=>races.map(r=>map(Object.keys(r?.lanes||{}),p=>penalty(r,p)));
function snapshot(){
 const comps=[];
 if(S.races?.length)comps.push({id:'5',type:'champ',label:'Чемпионат 5 · Страны',players:racers(S.races,CPN()),schedule:schedule(S.races),schedulePen:schedulePen(S.races),rows:S.races.map((r,i)=>mainRow(r,i,'5'))});
 if(S.mw?.races?.length)comps.push({id:'6',type:'champ',label:'Чемпионат 6 · Марки',players:racers(S.mw.races,S.mw.order?.length?S.mw.order:CPN()),schedule:schedule(S.mw.races),schedulePen:schedulePen(S.mw.races),rows:S.mw.races.map((r,i)=>mainRow(r,i,'6'))});
 Object.values(S.wg||{}).sort((a,b)=>(a.t||0)-(b.t||0)||String(a.id).localeCompare(String(b.id))).forEach(g=>{const c=wheel(g);if(c)comps.push(c)});
 const tk=tachki();if(tk)comps.push(tk);
 // A pre-draft distribution is provisional. Do not fabricate receipt history from hands.
 const deals=Object.entries(S.jokerDeals||{}).filter(([comp,d])=>['5','6'].includes(comp)&&d&&typeof d==='object').map(([comp,d])=>{
  const valid=ids=>Array.isArray(ids)&&ids.every(i=>Number.isInteger(i)&&i>=0&&i<JOKER_RULES.length);
  const initial={},received={},used={};
  if(window.JX?.modern(d)&&d.official===true&&Number(d.confirmedAt)>0&&+comp===d.ch&&Number.isFinite(d.at)&&d.at>0)for(const [p,ids] of Object.entries(d.initial||{})){
   if(!valid(ids)||!ids.length||ids.length!==d.count||!valid(d.received?.[p]))continue;
   const remaining=d.received[p].slice();
   if(!ids.every(i=>{const k=remaining.indexOf(i);if(k<0)return false;remaining.splice(k,1);return true}))continue;
   initial[p]=ids;received[p]=d.received[p];used[p]=valid(d.used?.[p])?JX.visibleUses(d,p):[];
  }
  return {...d,comp,official:Object.keys(initial).length>0,received,initial,used};
 });
 const ev=CARS.filter(c=>/\b(?:Evija|Taycan|Nevera|IONIQ 5 N|HUMMER EV|Lucid Air|Mission R|RS e-tron GT|BMW iX xDrive50|Rivian R1T|Ford F-150 Lightning|Honda e)\b/i.test(c[2])).map(c=>c[1]+' '+c[2]);
 const activeIds=new Set(comps.map(c=>c.id));
 // Retain completed competitions removed from the visible list; active edits take precedence.
 const archived=Object.values(S.achCompleted||{}).filter(c=>c&&Array.isArray(c.rows)&&!activeIds.has(c.id));
 const order={champ:0,wheel:1,tachki:2};
 const all=[...comps,...archived].sort((a,b)=>order[a.type]-order[b.type]||(a.type==='champ'?Number(a.id)-Number(b.id):a.type==='wheel'?(a.createdAt||0)-(b.createdAt||0):0));
 return {comps:all,active:comps,deals,jokers:JOKER_RULES,ev,disciplines:DISC.map(d=>d?.[0]||'')};
}
function legacy(model,p){
 const cs=model.comps.filter(c=>c.players.includes(p)),rs=cs.flatMap(c=>c.rows.filter(r=>r?.players.includes(p))),w=rs.filter(r=>eng.win(r,p)),f=rs.filter(r=>!r.dnf[p]),titles=cs.filter(c=>eng.done(c)&&eng.positions(c)[p]===1&&c.players.filter(q=>eng.positions(c)[q]===1).length===1).length;
 const by=(a,k)=>[...new Set(a.map(k).filter(Boolean))],max=a=>Math.max(0,...a),streak=fn=>max(cs.map(c=>{let n=0,m=0;for(const r of c.rows){n=r?.players.includes(p)&&fn(r)?n+1:0;m=Math.max(m,n)}return m}));
 const gap=r=>r.time[p]-Math.min(...r.players.filter(q=>q!==p&&Number.isFinite(r.time[q])).map(q=>r.time[q]));
 const timed=w.filter(r=>Number.isFinite(r.time[p])&&r.players.some(q=>q!==p&&Number.isFinite(r.time[q])));
 const distance=r=>positive(r.kmBy?.[p]??r.km),km=f.reduce((s,r)=>s+distance(r),0),cars=by(rs,r=>r.cars[p]&&r.cars[p][1]+' '+r.cars[p][2]),brands=by(rs,r=>r.cars[p]?.[0]),countries=by(w,r=>r.cars[p]?.[6]),tk=cs.find(c=>c.type==='tachki'),drift=f.reduce((s,r)=>s+positive(r.drift?.[p]),0);
 return {first_win:w.length,streak:streak(r=>eng.win(r,p)),champion:titles,hattrick:titles,sniper:timed.some(r=>gap(r)<0&&gap(r)>-1000)?1:0,crush:timed.some(r=>gap(r)<-30000)?1:0,comeback:cs.some(c=>c.rows.some((r,i)=>i&&eng.win(r,p)&&c.rows[i-1]?.dnf[p]))?1:0,eternal_second:w.length?0:f.filter(r=>r.place[p]===2).length,photofinish:f.some(r=>Number.isFinite(r.time[p])&&r.players.some(q=>q!==p&&Number.isFinite(r.time[q])&&Math.abs(r.time[p]-r.time[q])<100))?1:0,iron:streak(r=>!r.dnf[p]),tank:cs.some(c=>eng.done(c)&&c.rows.length>=5&&c.rows.some(r=>r.players.includes(p))&&c.rows.filter(r=>r.players.includes(p)).every(r=>!r.dnf[p]))?1:0,marathon:max(cs.map(c=>c.rows.reduce((s,r)=>s+(r?.players.includes(p)&&!r.dnf[p]?distance(r):0),0))),world:km,universal:by(w,r=>['Шоссе','Грунт','Автокросс','Улица','Тогэ'].find(x=>String(r.discipline||'').toLowerCase().includes(x==='Улица'?'улиц':x.toLowerCase()))).length,seasons:by(w,r=>['Весна','Лето','Осень','Зима'].find(s=>String(r.season||'').toLowerCase().includes(s.toLowerCase()))).length,classic:by(w,r=>eng.classes.slice(0,6).includes(r.cls[p])?r.cls[p]:'').length,garage:cars.length,brand_fan:max(brands.map(b=>rs.filter(r=>r.cars[p]?.[0]===b).length)),brand_collector:brands.length,patriot:max(countries.map(b=>w.filter(r=>r.cars[p]?.[6]===b).length)),wheel_pick:Object.values(S.wg||{}).reduce((s,g)=>s+(g.cr?.[p]?.length||0),0),tachki_win:tk?tk.rows.filter(r=>eng.win(r,p)).length:0,tachki_points:tk?eng.scoreOf(tk)[p]:0,drifter:drift,drift_king:drift};
}

window.achSnapshot=snapshot;window.achLegacyLive=legacy;
})();
