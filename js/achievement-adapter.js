/* Adapter: use complete, authoritative results only, preserve schedule gaps. */
(function(){
const eng=window.AchievementEngine,carMap=new Map();
const norm=x=>String(x??'').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ');
CARS.forEach(c=>{carMap.set(norm(c[1]+' '+c[2]),c);const k=norm(c[2]);if(!carMap.has(k))carMap.set(k,c);else if(carMap.get(k)!==c)carMap.set(k,null)});
const car=x=>carMap.get(norm(x))||null;
const map=(ps,fn)=>Object.fromEntries(ps.map(p=>[p,fn(p)]));
const valid=x=>x===null||Number.isSafeInteger(x)&&x>0;
const readTime=x=>{const str=String(x??'').trim();if(/^(н\/?ф|dnf|nf)$/i.test(str))return null;const m=str.match(/^(\d+):(\d{1,2})[.,](\d{1,3})$/);return m&&Number(m[2])<60?ms(str):undefined};
const pClass=x=>eng.classes.includes(x)?x:'';
const actual=(r,p)=>{const v=r.actualPI?.[p];return Number.isInteger(v)&&v>=100&&v<=999?v:null};
const clsFrom=(r,p,fallback='')=>actual(r,p)!==null?pClass(pgClass(actual(r,p))):pClass(r.actualClass?.[p]||fallback);
function row({id,label,players,time={},place={},gross={},net={},dnf={},pen={},cars={},cls={},pi={},...rest}){return{id,label,players,time,place,gross,net,dnf,pen,cars,cls,pi,...rest}}
function mainRow(r,i,id){
 const P=Object.keys(r?.lanes||{});if(P.length<2)return null;
 const t=map(P,p=>readTime(r.times?.[p]));if(!P.every(p=>valid(t[p])))return null;
 const gross=pts(r);if(!gross)return null;
 const fin=P.filter(p=>t[p]!==null),place=map(P,p=>t[p]===null?null:1+fin.filter(q=>t[q]<t[p]).length),pen=map(P,p=>penalty(r,p));
 return row({id:id+':'+i,label:'#'+(i+1)+' '+(r.track||r.d||'Гонка'),players:P,time:t,place,gross,net:map(P,p=>gross[p]-pen[p]),dnf:map(P,p=>t[p]===null),pen,cars:map(P,p=>car(r.cars?.[p])),cls:map(P,p=>clsFrom(r,p,r.c)),pi:map(P,p=>actual(r,p)),discipline:r.d,weather:r.w,season:r.s,km:r.km||0})
}
function tachki(){
 const P=TPN(),t=S.tk;if(!t||P.length<2)return null;
 const rows=eng.stageIds.map(id=>{
 const d=TKR.find(x=>x.id===id),r=(t.races||[]).find(x=>Number(x.rid)===id||(!x.rid&&x.n===d.n));if(!d||!r)return null;
 const tm=id===3?map(P,p=>t.hooligansRuns?.[p]?.tm?.[p]):r.tm||{},time=map(P,p=>readTime(tm[p]));
 if(!P.every(p=>valid(time[p])&&(id!==3||time[p]!==null)))return null;
 const s=tkStage(d);if(!s.complete)return null;
 const cars=map(P,p=>id===3?car('2014 Mercedes-Benz Unimog U5023'):car(tkResultCar(d,p,r.c?.[p])));
 const cls=map(P,p=>clsFrom(r,p,id===3||id===2?'A':id===4?'S1':''));
 const pi=map(P,p=>actual(r,p));
 return row({id:'tk:'+id,label:d.n,players:P,time,place:s.places,gross:s.gross,net:s.net,dnf:map(P,p=>time[p]===null),pen:map(P,p=>penalty(r,p)),cars,cls,pi,stage:id,discipline:id===5||id===7?'Шоссе Круг':id===8?'Грунт':'',weather:r.w,season:r.s});
 });
 return {id:'tk',type:'tachki',label:'Тачки',players:P,rows}
}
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
 return row({id:g.id+':'+d,label:DISC[d][0],players:P,time,place,gross,net:gross,dnf,cars:map(P,p=>car(r.c?.[p])),cls:map(P,p=>clsFrom(r,p)),pi:map(P,p=>actual(r,p)),wheelDisc:d,discipline:DISC[d][0]})
 })}}
function snapshot(){
 const comps=[];
 if(S.races?.length)comps.push({id:'5',type:'champ',label:'Чемпионат 5 · Страны',players:CPN(),rows:S.races.map((r,i)=>mainRow(r,i,'5'))});
 if(S.mw?.races?.length)comps.push({id:'6',type:'champ',label:'Чемпионат 6 · Марки',players:S.mw.order?.length?S.mw.order:CPN(),rows:S.mw.races.map((r,i)=>mainRow(r,i,'6'))});
 Object.values(S.wg||{}).sort((a,b)=>(a.t||0)-(b.t||0)||String(a.id).localeCompare(String(b.id))).forEach(g=>{const c=wheel(g);if(c)comps.push(c)});
 const tk=tachki();if(tk)comps.push(tk);
 const deals=Object.entries(S.jokerDeals||{}).map(([comp,d])=>{
 const initial={...d.initial},received={...d.received};
 for(const [p,h] of Object.entries(d.hands||{})){
  if(!received[p])received[p]=[...h,...(d.used?.[p]||[])];
  if(!initial[p]&&!(d.used?.[p]||[]).length&&!d.pending?.[p]&&h.length===d.count)initial[p]=h.slice();
 }
 return {...d,comp,received,initial}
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
 const km=f.reduce((s,r)=>s+(r.km||0),0),cars=by(f,r=>r.cars[p]&&r.cars[p][1]+' '+r.cars[p][2]),brands=by(f,r=>r.cars[p]?.[0]),countries=by(w,r=>r.cars[p]?.[6]),tk=cs.find(c=>c.type==='tachki');
 return {first_win:w.length,streak:streak(r=>eng.win(r,p)),champion:titles,hattrick:titles,sniper:timed.some(r=>gap(r)<0&&gap(r)>-1000)?1:0,crush:timed.some(r=>gap(r)<-30000)?1:0,comeback:cs.some(c=>c.rows.some((r,i)=>i&&eng.win(r,p)&&c.rows[i-1]?.dnf[p]))?1:0,eternal_second:w.length?0:f.filter(r=>r.place[p]===2).length,photofinish:f.some(r=>Number.isFinite(r.time[p])&&r.players.some(q=>q!==p&&Number.isFinite(r.time[q])&&Math.abs(r.time[p]-r.time[q])<100))?1:0,iron:streak(r=>!r.dnf[p]),tank:cs.some(c=>eng.done(c)&&c.rows.length>=5&&c.rows.every(r=>r.players.includes(p)&&!r.dnf[p]))?1:0,marathon:max(cs.map(c=>c.rows.reduce((s,r)=>s+(r?.players.includes(p)&&!r.dnf[p]?r.km||0:0),0))),world:km,universal:by(w,r=>['Шоссе','Грунт','Автокросс','Улица','Тогэ'].find(x=>String(r.discipline||'').toLowerCase().includes(x==='Улица'?'улиц':x.toLowerCase()))).length,seasons:by(w,r=>r.season).length,classic:by(w,r=>eng.classes.slice(0,6).includes(r.cls[p])?r.cls[p]:'').length,garage:cars.length,brand_fan:max(brands.map(b=>f.filter(r=>r.cars[p]?.[0]===b).length)),brand_collector:brands.length,patriot:max(countries.map(b=>w.filter(r=>r.cars[p]?.[6]===b).length)),wheel_pick:Object.values(S.wg||{}).reduce((s,g)=>s+(g.cr?.[p]?.length||0),0),tachki_win:tk?tk.rows.filter(r=>eng.win(r,p)).length:0,tachki_points:tk?eng.scoreOf(tk)[p]:0,drifter:0,drift_king:0};
}

function source(id){if(id.startsWith('tk:')){const n=Number(id.slice(3));return S.tk?.races?.find(r=>Number(r.rid)===n)}
 const k=id.lastIndexOf(':'),comp=id.slice(0,k),i=Number(id.slice(k+1));return comp==='5'?S.races[i]:comp==='6'?S.mw?.races?.[i]:S.wg?.[comp]?.rc?.[i]}
window.achFactView=()=>{
 const model=snapshot();
 const list=model.active.flatMap(c=>c.rows.filter(Boolean).map(r=>({c,r})));
 const allowed=adm()?list:list.filter(({r})=>r.players.includes(me));
 if(!allowed.length)return '<p class="mut">Завершённых гонок для уточнения PI пока нет.</p>';
 return '<details class="ah-facts"><summary>Фактический PI в гонках</summary><p class="mut">Необязательно: заполните реальный PI использованного тюнинга. Это уточняет класс и позволяет получить «Давид против Голиафа». Стоковые показатели не подставляются.</p>'+allowed.map(({c,r})=>'<details class="ah-race-facts"><summary>'+e(c.label+' · '+r.label)+'</summary>'+r.players.filter(p=>adm()||p===me).map(p=>'<label class="row"><span class="sp">'+e(p)+'</span><input type="number" min="100" max="999" step="1" placeholder="PI" aria-label="PI '+e(p)+'" data-ah-actual="'+e(r.id)+'" data-ah-p="'+e(p)+'" value="'+(r.pi[p]??'')+'"></label>').join('')+'</details>').join('')+'</details>'
};
document.addEventListener('change',ev=>{
 const el=ev.target;if(!el.matches?.('[data-ah-actual]'))return;
 const p=el.dataset.ahP,id=el.dataset.ahActual;
 if(!me||(!adm()&&p!==me))return;
 const model=snapshot(),row=model.comps.flatMap(c=>c.rows.filter(Boolean)).find(r=>r.id===id);
 const r=source(id),raw=el.value.trim(),v=Number(raw);
 if(!r||!row?.players.includes(p)||raw&&(!Number.isInteger(v)||v<100||v>999)){notify('PI: целое число 100–999 или пустое поле');return}
 r.actualPI||={};if(raw)r.actualPI[p]=v;else delete r.actualPI[p];save();
});
window.achSnapshot=snapshot;window.achLegacyLive=legacy;
})();
