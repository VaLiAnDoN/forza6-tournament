// Race stewards. Raw results are never overwritten.
const Stewards=(()=>{
const heavy='Разворот, остановка или почти полная потеря скорости, пропуск контрольной точки либо НФ.';
const skid='Машину занесло. Пришлось ловить её рулём, но движение продолжилось без разворота.';
const severe=['Тяжёлая авария',3,heavy],slide=['Потеря контроля',2,skid];
const original=[
['Удар сзади','Передняя машина приняла удар при сближении или торможении.',[
 ['Опасный толчок',0,'Удар ощутимый, но соперник сохранил скорость и линию. Обычное касание пропускаем.'],
 ['Небольшая потеря скорости',.5,'Соперник немного замедлился или сместился. Машина осталась под контролем.'],
 ['Вместо тормозов',1,'Игрок поздно затормозил и погасил скорость о соперника. Тот заметно потерял темп.'],slide,severe]],
['Вытеснение','Игрок давит сбоку на соперника, который уже едет рядом.',[
 ['Опасное давление',0,'После бокового контакта продолжил прижимать. Соперник удержал линию без потерь.'],
 ['Смещение с траектории',.5,'Пришлось уйти с линии или сбросить газ, машина осталась на дороге.'],
 ['Выезд на обочину',1,'Часть колёс ушла за край дороги. Соперник сохранил управление.'],
 ['Полный выезд за пределы дороги',2,'Вся машина оказалась за краем трассы, но продолжила движение. Сюда же относится занос.'],
 ['Критическое вытеснение',3,heavy]]],
['Столкновение в повороте','Защищать свободную линию можно. Нарушение возникает, если места уже не хватает для двух машин и произошёл контакт.',[
 ['Опасная попытка обгона',0,'Полез в слишком узкий просвет и задел соперника без потери темпа.'],
 ['Контакт с небольшими потерями',.5,'Из-за удара соперник прошёл поворот шире или позже начал разгон.'],
 ['Неудачный обгон',1,'Не удержал свою линию и вынудил соперника сильно затормозить.'],slide,severe]],
['Опасное перестроение','Одиночный резкий манёвр перед другой машиной.',[
 ['Небольшая помеха',0,'Подрезал вплотную. Соперник успел уклониться без потерь.'],
 ['Вынужденное торможение',.5,'Соперник нажал на тормоз, чтобы избежать удара.'],
 ['Столкновение',1,'После подрезания произошёл удар с заметной потерей скорости.'],slide,severe]],
['Блокирование','Игрок несколько раз меняет линию вслед за атакующим или специально тормозит перед ним. Одна обычная защита позиции разрешена.',[
 ['Повторное перекрытие',0,'Дважды перекрыл путь при одной попытке обгона без заметных потерь.'],
 ['Потеря скорости',1,'Из-за повторных блоков пришлось прервать разгон и тормозить.'],slide,severe,
 ['Намеренное торможение',2,'Резко ударил по тормозам на свободной прямой специально перед соперником. При умышленной аварии выберите намеренное столкновение.',15]]],
['Небезопасное возвращение','После остановки или вылета игрок вернулся на трассу, не пропустив поток.',[
 ['Небольшая помеха',0,'Выехал слишком близко, но соперник сохранил темп.'],
 ['Опасное возвращение',.5,'Сопернику пришлось уклониться или притормозить.'],
 ['Возвращение со столкновением',1,'Удар заметно замедлил соперника, который сохранил контроль.'],slide,severe]],
['Намеренное столкновение','Только при явном умысле. Одна ошибка на торможении сама по себе его не доказывает.',[
 ['Умышленный толчок',1,'Специально ударил, чтобы сбить темп.',15],
 ['Умышленное вытеснение',2,'Целенаправленно выдавил с дороги без тяжёлой аварии.',25],
 ['Умышленный разворот',3,'Специально ударил в заднее крыло, чтобы развернуть.',25],
 ['Умышленная тяжёлая авария',3,'Направил в стену до остановки или специально лишил контрольной точки.',40],
 ['Умышленный НФ',3,'Из-за намеренного удара соперник не финишировал.',50]]]
];
// Keep persisted sub IDs stable. Archived penalties retain their original rates.
const options=original.map((_,i)=>i===4?[0,1,2,3]:i===6?[0,1,3,4]:[0,2,3,4]);
const rules=original.map(([name,hint,items],i)=>[name,hint,options[i].map(k=>items[k])]);
const light=[
 'Ощутимый толчок с небольшим замедлением или смещением. Машина осталась под контролем.',
 'Соперник был вынужден изменить линию или сбросить газ, но остался на дороге.',
 'При попытке обгона задел соперника. Тот прошёл поворот чуть шире или позже начал разгон.',
 'Подрезал вплотную. Соперник успел уклониться или слегка притормозил.',
 'Несколько раз перекрыл путь при одном обгоне. Соперник слегка потерял темп.',
 'Вернулся слишком близко. Сопернику пришлось изменить линию или немного притормозить.'
];
light.forEach((hint,i)=>{rules[i][2][0]=['Незначительная помеха',0,hint]});
rules[4][1]='Повторное перекрытие траектории. Однократная защита свободной линии разрешена. Умышленное торможение отмечайте в разделе намеренных столкновений.';
rules[6][2][1]=['Вытеснение или торможение',2,'Специально выдавил соперника с дороги или резко затормозил перед ним на свободной прямой.',25];
rules[6][2][2]=['Разворот или тяжёлая авария',3,'Умышленно развернул соперника, остановил его ударом или вынудил пропустить контрольную точку.',40];
function ruleFor(x){
 const i=options[x.cat]?.indexOf(x.sub);
 return i>=0?rules[x.cat][2][i]:original[x.cat]?.[2]?.[x.sub]
}
const entries=r=>Object.values(r.incidents||{}).filter(x=>x?.status==='ok'&&ruleFor(x)).sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id));
const allowed=row=>!/вышибал|crazy\s*8/i.test(row.name);
function raw(r,P,id){
 const times=id===3?Object.fromEntries(P.map(p=>[p,TK().hooligansRuns?.[p]?.tm?.[p]])):id?r.tm:r.times;
 const t=Object.fromEntries(P.map(p=>[p,ms(times?.[p])]));
 const best=Math.min(...Object.values(t).filter(Number.isFinite));
 return {t,best,win:P.filter(p=>t[p]===best).join(' / '),max:id?P.length:30*(P.length-1)+1,done:P.length>1&&P.every(p=>t[p]!==undefined&&(id!==3||t[p]!==null))}
}
function amount(x,b){
 const [,rate,,pct=0]=ruleFor(x),factor=(x.fault??100)/100,loss=(x.loss??0)*1000;
 const discount=x.back&&!pct?({0.5:1,1:.5,2:.25,3:.15}[rate]||0):0;
 const time=rate&&isFinite(b.best)&&b.t[x.p]!=null?Math.round(Math.max(Math.min(15000,Math.max(500,b.best*rate/100)),loss/2)*factor*(1-discount)):0;
 const comp=x.comp&&b.t[x.q]!=null?Math.round(loss*factor):0;
 const points=x.comp&&rate&&b.t[x.q]===null?Math.floor(b.max*.25*factor):0;
 return {time,comp,points,fine:Math.round(b.max*pct*factor/100),discount,warning:!rate}
}
function discipline(rows,p,ch,effects=[]){
 let cards=[],clean=0;const tokens=new Map();const fees={},removed=new Set();
 for(const row of rows){
  const {key,r,players}=row;
  for(const z of effects.filter(z=>z.i===key)){
   let n=z.k===41?1:z.factor===0?Infinity:0;
   cards=cards.filter(id=>{if(n>0&&z.ids.includes(tokens.get(id))){removed.add(id);n--;return false}return true});
   if(!cards.length)clean=0
  }
  if(!allowed(row)||!players.includes(p))continue;
  const b=raw(r,players,ch===7?key:0);
  if(!b.done)continue;
  const xs=entries(r).filter(x=>x.p===p);
  if(xs.length||legacy(r,p))clean=0;
  else if(cards.length&&b.t[p]!=null&&++clean===5){removed.add(cards.shift());clean=0}
  for(const x of xs)if(!ruleFor(x)[1]){
   tokens.set(x.id,x.token||x.id);cards.push(x.id);
   if(cards.length===3){fees[x.id]=Math.round(Math.max(0,x.balance||0)*.05);cards=[];clean=0}
  }
 }
 return {cards,fees,clean,removed}
}
function legacy(r,p){const v=Number(r?.penalties?.[p]);return Number.isSafeInteger(v)&&v>0?v:0}
const mainRows=rs=>rs.map((r,key)=>({r,key,name:r.d||'',players:Object.keys(r.lanes||{})}));
function context(r,rs){
 if(rs)return [5,mainRows(rs)];
 if(S.races.includes(r))return [5,mainRows(S.races)];
 if(S.mw?.races?.includes(r))return [6,mainRows(S.mw.races)];
 return [7,penaltyRows(7)]
}
// Only share projections within one synchronous render, after reward reconciliation.
let frame=null;
function duringRender(draw){
 const previous=frame;
 frame={scores:new Map(),points:new Map(),fines:new Map()};
 try{return draw()}finally{frame=previous}
}
function cachedPoints(r,calc){
 if(!frame)return calc(r);
 if(!frame.points.has(r))frame.points.set(r,calc(r));
 return frame.points.get(r)
}
function result(r,p,memo,rs,timeOnly=false){
 if(!frame||timeOnly||rs||memo)return calculate(r,p,memo||new Map(),rs,timeOnly);
 if(!frame.fines.has(r))frame.fines.set(r,new Map());
 const fines=frame.fines.get(r);
 if(!fines.has(p))fines.set(p,calculate(r,p,frame.scores));
 return fines.get(p)
}
function calculate(r,p,memo,rs,timeOnly=false){
 const old=legacy(r,p),xs=entries(r);
 const out={time:0,comp:0,points:0,fine:old,items:{},old};
 if(!xs.length&&!old)return out;
 const [ch,rows]=context(r,rs),row=rows.find(a=>a.r===r);
 if(!row||!allowed(row))return out;
 const {players,key}=row,b=raw(r,players,ch===7?key:0);
 const effects=ch===5?window.JX?.sanctions?.(p,memo,timeOnly?key:-1)||[]:[];
 const scale=id=>effects.reduce((v,z)=>z.i>key&&z.ids.includes(id)?v*z.factor:v,1);
 out.fine=out.old=Math.ceil(old*scale('old'+key));
 if(!b.done)return out;
 const history=!timeOnly&&xs.some(x=>x.p===p&&!ruleFor(x)[1])?discipline(rows,p,ch,effects):null;
 const fees=history?.fees||{};
 for(const x of xs){
  if(!players.includes(x.p)||!players.includes(x.q))continue;
  const a=amount(x,b);
  if(x.p===p){
   const factor=scale(x.token||x.id),time=Math.round(a.time*factor),fine=Math.ceil((a.fine+(fees[x.id]||0))*factor);
   out.items[x.id]={...a,factor,time,fine,removed:history?.removed.has(x.id),third:x.id in fees};
   out.time+=time;out.fine+=fine
  }
  if(x.q===p){out.comp+=a.comp;out.points+=a.points}
 }
 return out
}
function adjust(r,t,memo,rs){
 const bonuses={};
 if(r.incidents)for(const p in t){
  const a=result(r,p,memo,rs,true);bonuses[p]=a.points;
  if(t[p]!=null)t[p]=Math.max(1,t[p]+a.time-a.comp)
 }
 return bonuses
}
function snapshot(rs,p,i){
 return rs.slice(0,i).flatMap((r,j)=>{const P=Object.keys(r.lanes||{});return raw(r,P).done?[...entries(r).filter(x=>x.p===p).map(x=>x.token||x.id),...(legacy(r,p)?['old'+j]:[])]:[]})
}
const clock=t=>!Number.isFinite(t)?'—':Math.floor(t/60000)+':'+String(Math.floor(t/1000)%60).padStart(2,'0')+','+String(t%1000).padStart(3,'0');
const sec=t=>Number((t/1000).toFixed(3))+' с';
const labels={ok:'Подтверждено',pending:'На рассмотрении',no:'Отклонено',void:'Отменено'};
const btn=(act,name,id='',primary=false)=>`<button type="button" class="btn ${primary?'pri':''}" data-judge="${act}" data-id="${e(id)}">${name}</button>`;
const opts=(list,v)=>list.map(([k,n])=>`<option value="${e(k)}" ${String(v)===String(k)?'selected':''}>${e(n)}</option>`).join('');
const select=(k,title,list,v)=>`<label>${title}<select data-jfield="${k}">${opts(list,v)}</select></label>`;
const tag=(a)=>a[1]?a[1]+'% времени'+(a[3]?' · '+a[3]+'% очков':''):'Предупреждение';
const book=()=>`<details class="card jd-book"><summary>Регламент и примеры</summary><p>Разбираем опасный манёвр или реальные потери. Обычные касания и борьба за свободную линию разрешены. За один манёвр выбирайте одно наиболее подходящее нарушение. Разные эпизоды складываются.</p><p>База штрафа — процент исходного времени лидера от 0,5 до 15 с или половина потери, если она больше. Учитываем долю вины. За возврат позиции скидка 50 / 25 / 15% при ставках 1 / 2 / 3% соответственно. За умысел скидки нет. Очковый штраф считаем от максимума гонки с учётом вины.</p><p>Компенсация возвращает потерянное время с учётом вины. При жёлтой карточке можно вернуть время пострадавшему без добавления секунд нарушителю. При НФ очковая компенсация доступна только для нарушений со штрафом по времени и составляет до 25% максимума очков с округлением вниз, без изменения места. Если нарушитель не финишировал, секунды к НФ не прибавляются.</p><p>Третья жёлтая списывает 5% положительного зачёта на момент утверждения, с округлением до целого. Пять чистых финишей снимают одну жёлтую. НФ не продвигает серию.</p>${rules.map(([name,hint,arr])=>`<details><summary>${name}</summary><p>${hint}</p>${arr.map(a=>`<p><b>${a[0]} · ${tag(a)}</b><br>${a[2]}</p>`).join('')}</details>`).join('')}</details>`;
let draft=null;
const effectsFor=(ch,p)=>ch===5?window.JX?.sanctions?.(p)||[]:[];
const progress=(rows,p,ch)=>discipline(rows,p,ch,effectsFor(ch,p));
const base=(row,ch)=>raw(row.r,row.players,ch===7?row.key:0);
function balance(rows,ch,p){
 return rows.reduce((sum,{r,key,players})=>sum+(players.includes(p)?((ch===7?tkStage(TKR.find(d=>d.id===key)).net[p]:pts(r)?.[p]-penalty(r,p))||0):0),0)
}
function summary(a){
 return [a.warning?(a.removed?'Жёлтая снята':a.third?'Третья жёлтая':'Жёлтая карточка'):'',a.time?'+'+sec(a.time):'',a.fine?'−'+a.fine+' очк.':'',a.comp?'Пострадавшему −'+sec(a.comp):'',a.points?'Пострадавшему +'+a.points+' очк.':'',!a.warning&&a.factor!=null&&a.factor!==1?'Джокер ×'+a.factor:'',a.discount?'Скидка '+Math.round(a.discount*100)+'%':''].filter(Boolean).join(' · ')||'Без списания'
}
function preview(rows,ch,x){
 const row=rows.find(z=>z.key===x.key),b=base(row,ch),a=amount(x,b);
 if(a.warning){
  const copy=rows.map(z=>({...z,r:{...z.r,incidents:{...z.r.incidents}}}));
  if(x.id)for(const z of copy)delete z.r.incidents[x.id];
  const id=x.id||'draft',z=copy.find(z=>z.key===x.key);
  const saved=row.r.incidents?.[id];
  const same=saved?.status==='ok'&&saved.p===x.p&&saved.cat===x.cat&&saved.sub===x.sub;
  z.r.incidents[id]={...x,id,status:'ok',at:same?x.at:Date.now(),balance:same?x.balance:balance(rows,ch,x.p),token:same?x.token:"draft"};
  const {fees}=progress(copy,x.p,ch);a.third=id in fees;a.fine=fees[id]
 }
 return summary(a)
}
function form(rows,ch){
 const list=rows.filter(z=>base(z,ch).done&&isFinite(base(z,ch).best));
 if(draft?.id&&draft.ch===ch&&draft.user===me){
  const saved=list.find(z=>z.key===draft.key)?.r.incidents?.[draft.id];
  if(!saved||saved.status!==draft.status||saved.at!==draft.at||saved.revision!==draft.revision)
   return '<section class="card jd-form">Данные изменились. Откройте протокол заново из журнала.'+btn('reset','Обновить')+'</section>'
 }
 if(!list.length)return '<div class="card">Заполните результаты гонки для всех участников. Нужен хотя бы один финиш.</div>';
 if(!draft||draft.ch!==ch||draft.user!==me||draft.id&&!list.some(z=>z.r.incidents?.[draft.id]))draft={ch,user:me,key:list.at(-1).key,cat:0,sub:0,fault:100,loss:0,back:false,comp:false};
 const x=draft,row=list.find(z=>z.key===x.key)||list.at(-1),P=row.players,b=base(row,ch);
 x.key=row.key;if(!P.includes(x.p))x.p=P[0];if(x.q===x.p||!P.includes(x.q))x.q=P.find(p=>p!==x.p);
 const [,hint,subs]=rules[x.cat],a=ruleFor(x),nf=b.t[x.q]===null;
 if(nf)x.loss=0;
 if(nf||!a[1])x.back=false;
 if(!a[1]&&nf)x.comp=false;
 const retired=!options[x.cat].includes(x.sub);
 const choices=subs.map((v,i)=>[options[x.cat][i],v[0]]);
 if(nf&&x.nfVictim!==x.q){x.comp=false;x.nfVictim=x.q}
 if(!nf)delete x.nfVictim
 if(a[3])x.back=false;
 const players=P.map(p=>[p,p]);
 return `<section class="card jd-form"><h2>${x.id?'Разбор нарушения':adm()?'Новое нарушение':'Предложить нарушение'}</h2>
 ${x.id?'<b>'+e(row.name)+'</b>':select('key','Гонка',list.map(z=>[z.key,z.name]),x.key)}
 <div class="jd-best"><div>Лидер до штрафов<b>${e(b.win)}</b></div><div>Время<b>${clock(b.best)}</b></div><div>Максимум<b>${b.max} очк.</b></div></div>
 <div class="jd-grid">${select('p','Нарушитель',players,x.p)}${select('q','Пострадавший',players.filter(([p])=>p!==x.p),x.q)}
 <div>${select('cat','Манёвр',rules.map((v,i)=>[i,v[0]]),x.cat)}<p>${hint}</p></div>
 <div>${retired?'<b>'+e(a[0])+' · прежние правила</b> '+btn('reclass','Выбрать заново'):select('sub','Последствия',choices,x.sub)}<p>${a[2]}</p></div></div>
 ${a[1]||!nf?`<div class="jd-grid">${select('fault','Доля вины',[25,50,75,100].map(v=>[v,v+'%']),x.fault)}
 ${nf?'<p>НФ · очковая компенсация только при сходе по вине нарушителя.</p>':`<label>Потеря времени, с<div class="jd-slider"><input data-jfield="slide" type="range" min="0" max="15" step=".5" value="${Math.min(15,x.loss)}"><input data-jfield="loss" aria-label="Потеря в секундах" type="number" min="0" step=".1" value="${x.loss}"></div></label>`}</div>
 <div class="row"><label><input data-jfield="comp" type="checkbox" ${x.comp?'checked':''}> Компенсация ${nf?'за НФ':'времени'}</label>
 ${a[1]&&!a[3]&&!nf?'<label><input data-jfield="back" type="checkbox" '+(x.back?'checked':'')+'> Добровольно вернул позицию</label>':''}</div>`:''}
 <div class="jd-preview"><small>${tag(a)}</small><strong aria-live="polite" data-jpreview>${preview(rows,ch,x)}</strong></div>
 <div class="row">${btn('submit',adm()?x.status==='pending'?'Одобрить':'Сохранить нарушение':'Предложить нарушение','',true)}${x.id?btn('reset','Отмена'):''}</div></section>`
}
function raceLine(r,P,ch=5,key){
 if(!entries(r).length)return '';
 const b=raw(r,P,ch===7?key:0);if(!b.done)return '';
 const s=ch===7?tkStage(TKR.find(d=>d.id===key)):window.JX?.score(r),gross=s?.gross||pts(r);
 const old=ch===7?Object.fromEntries(P.map(p=>[p,b.t[p]==null?0:P.length-P.filter(q=>b.t[q]!=null&&b.t[q]<b.t[p]).length])):window.JX?.unjudged?.(r)?.gross||pts({...r,incidents:undefined});
 const times=s?.t||{...b.t};if(!s)adjust(r,times);
 const order=P.slice().sort((a,b)=>(times[a]??Infinity)-(times[b]??Infinity));
 return '<div class="jd-result"><div class="jd-scorehead">Итоги гонки <span>Очки до и после решений</span></div>'+order.map(p=>{
  const a=result(r,p),t=b.t[p],j=t==null?null:Math.max(1,t+a.time-a.comp),end=times[p];
  const initial=old[p]-a.old,final=gross[p]-a.fine,delta=final-initial;
  const place=end==null?'НФ':1+order.filter(q=>times[q]!=null&&times[q]<end).length;
  const adjustments=[a.time?'штраф +'+sec(a.time):'',a.comp?'компенсация −'+sec(a.comp):'',j!==end?'джокеры '+(end>j?'+':'−')+sec(Math.abs(end-j)):'',a.points?'компенсация +'+a.points+' очк.':'',a.fine?'штраф −'+a.fine+' очк.':''].filter(Boolean);
  return `<div class="jd-score"><span class="jd-place">${place}</span><div><b>${e(p)}</b> <span>${t===null?'НФ':clock(t)+(t!==end?' → '+clock(end):'')}</span>${adjustments.length?'<small>'+adjustments.join(' · ')+'</small>':''}</div><div class="jd-pts">${delta?initial+' → ':''}<b>${final}</b> очк. <em class="${delta<0?'down':delta?'up':''}">${delta>0?'+':''}${delta||'—'}</em></div></div>`
 }).join('')+'</div>'
}
function filterLog(root){
 const read=k=>root.querySelector('[data-jfilter="'+k+'"]').value;
 const p=read('player'),status=read('status'),race=read('race');
 let count=0;
 for(const group of root.querySelectorAll('[data-jgroup]')){
  let matches=0;
  for(const item of group.querySelectorAll('[data-jcase]')){
   item.hidden=!!(p&&p!==item.dataset.offender&&p!==item.dataset.victim||status&&item.dataset.jcase!==status||race&&group.dataset.jgroup!==race);
   if(!item.hidden)matches++
  }
  group.hidden=!matches;count+=matches
 }
 root.querySelector('[data-jcount]').textContent=count?'Показано · '+count:'По этим фильтрам записей нет'
}
document.addEventListener('change',ev=>{
 if(!ev.target.dataset?.jfilter)return;
 ev.stopImmediatePropagation();filterLog(ev.target.closest('[data-court]'))
},true);
function view(ch){
 const rows=penaltyRows(ch).filter(allowed),P=[...new Set(rows.flatMap(z=>z.players))];
 const list=rows.flatMap(z=>Object.values(z.r.incidents||{}).map(x=>({x,z}))).sort((a,b)=>(b.x.status==='pending')-(a.x.status==='pending')||b.x.at-a.x.at);
 const groups=[...new Set(list.map(item=>item.z))];
 function item({x,z}){
  const [name,,subs]=rules[x.cat],a=ruleFor(x),v=result(z.r,x.p).items[x.id];
  return `<article class="jd-log ${x.status}" data-jcase="${e(x.status)}" data-offender="${e(x.p)}" data-victim="${e(x.q)}"><div class="row"><strong>${labels[x.status]}</strong><small>Автор · ${e(x.author==='@admin'?'Админ':x.author)}</small></div>
  <h3>${e(x.p)} <span aria-label="против">→</span> ${e(x.q)}</h3><b>${name} · ${a[0]}</b>
  ${v?'<div class="jd-line">'+summary(v)+'</div>':x.status==='ok'?'Ожидаем результаты':''}
  <details><summary>Подробности</summary><p>${a[2]}</p>
  <div>${tag(a)}${a[1]||x.loss?' · вина '+x.fault+'% · потеря '+x.loss+' с'+(x.back?' · позиция возвращена':'')+(x.comp?' · с компенсацией':''):''}</div></details>
  ${adm()&&['ok','pending'].includes(x.status)?'<div class="row">'+btn('edit',x.status==='ok'?'Изменить':'Рассмотреть',x.id,x.status==='pending')+btn(x.status==='ok'?'void':'no',x.status==='ok'?'Отменить решение':'Отклонить',x.id)+'</div>':''}</article>`
 }
 const journal=groups.map(z=>{
  const score=raceLine(z.r,z.players,ch,z.key);
  return `<section class="card jd-group" data-jgroup="${z.key}"><h3>${e(z.name)}</h3>${list.filter(v=>v.z===z).map(item).join('')}${score?'<details class="jd-impact"><summary>Как изменились очки за гонку</summary>'+score+'</details>':''}</section>`
 }).join('');
 const filter=(id,label,options)=>`<select aria-label="${label}" data-jfilter="${id}"><option value="">${label}</option>${opts(options,'')}</select>`;
 const filters=list.length?`<div class="jd-filters">${filter('race','Все гонки',groups.slice().sort((a,b)=>a.key-b.key).map(z=>[z.key,z.name]))}${filter('player','Все участники',P.map(p=>[p,p]))}${filter('status','Все решения',Object.entries(labels))}</div><small aria-live="polite" data-jcount>Показано · ${list.length}</small>`:'';
 const old=penaltyRows(ch).flatMap(z=>z.players.filter(p=>legacy(z.r,p)).map(p=>`<div class="card row">Прежний штраф · ${e(z.name)} · ${e(p)} · −${result(z.r,p).old} очк. ${adm()?btn('clear','Снять',z.key+'|'+p):''}</div>`)).join('');
 return `<div class="jd" data-court="${ch}"><div class="row"><h2 class="sp">Штрафы</h2><b class="jd-badge">${list.filter(z=>z.x.status==='pending').length} на рассмотрении</b></div>
 <div class="jd-drivers">${P.map(p=>{const d=progress(rows,p,ch);return `<div class="card"><b>${e(p)}</b><div><i class="${d.cards.length?'lit':''}"></i><i class="${d.cards.length>1?'lit':''}"></i> ${d.cards.length} / 3</div><small>${d.cards.length?'Чистые финиши · '+d.clean+' / 5':'Нет предупреждений'}</small></div>`}).join('')}</div>
 ${book()}${form(rows,ch)}<h2>Журнал решений</h2>${filters}${journal||old?'':'<p>Нарушений пока нет.</p>'}${journal}${old}
 </div>`
}
function refreshForm(root,rows,ch){
 const f=root.querySelector('.jd-form');if(f)f.outerHTML=form(rows,ch)
}
document.addEventListener('input',ev=>{
 const el=ev.target,k=el.dataset?.jfield,root=el.closest?.('[data-court]');
 if(!root||!draft||!k||!me||k==='key'&&draft.id)return;
 ev.stopImmediatePropagation();
 const ch=+root.dataset.court,rows=penaltyRows(ch).filter(allowed);
 if(k==='loss'||k==='slide'){
  draft.loss=Math.max(0,Number(el.value)||0);
  root.querySelector(k==='loss'?'[data-jfield=slide]':'[data-jfield=loss]').value=k==='loss'?Math.min(draft.loss,15):draft.loss
 }else{
  draft[k]=el.type==='checkbox'?el.checked:['p','q'].includes(k)?el.value:+el.value;
  if(k==='cat')draft.sub=0;
  if(k==='cat'||k==='sub'){
   draft.comp=!!ruleFor(draft)?.[1]&&!draft.nfVictim;
   draft.back=false
  }
  if(['key','p','q'].includes(k)){draft.loss=0;draft.back=false;draft.comp=!!ruleFor(draft)[1];delete draft.nfVictim}
  if(el.tagName==='SELECT'){refreshForm(root,rows,ch);root.querySelector('[data-jfield="'+k+'"]')?.focus?.({preventScroll:true});return}
 }
 root.querySelector('[data-jpreview]').textContent=preview(rows,ch,draft)
},true);
document.addEventListener('change',ev=>{if(ev.target.dataset?.jfield)ev.stopImmediatePropagation()},true);
document.addEventListener('click',ev=>{
 const button=ev.target.closest?.('[data-judge]');if(!button||!me)return;
 ev.stopImmediatePropagation();
 const root=button.closest('[data-court]'),ch=+root.dataset.court,rows=penaltyRows(ch).filter(allowed);
 const {judge:act,id}=button.dataset;
 const find=k=>rows.find(z=>z.r.incidents?.[k]);
 if(act==='reclass'){
  if(!adm()||!draft?.id||draft.user!==me||draft.ch!==ch)return;
  draft.sub=0;draft.back=false;draft.comp=!!ruleFor(draft)[1];refreshForm(root,rows,ch);return
 }
 if(act==='submit'){
  if(!draft||draft.user!==me||draft.ch!==ch||draft.id&&!adm())return;
  const x={...draft},row=rows.find(z=>z.key===x.key),prev=find(x.id),old=prev?.r.incidents[x.id];
  if(x.id&&(!old||prev!==row||old.revision!==x.revision||old.at!==x.at||old.status!==x.status))return notify('Решение изменилось. Откройте его заново.');
  if(!row||!row.players.includes(x.p)||!row.players.includes(x.q)||x.p===x.q)return notify('Проверьте участников');
  const b=base(row,ch);
  if(!b.done||!isFinite(b.best))return notify('Нужны результаты гонки');
  if(!ruleFor(x))return notify('Выберите последствия');
  if(!ruleFor(x)[1]&&b.t[x.q]===null)x.comp=false;
  if(x.cat===6&&x.sub===4&&b.t[x.q]!==null)return notify('У пострадавшего нет НФ');
  if(!Number.isFinite(x.loss)||x.loss<0||x.loss*1000>=(b.t[x.q]??Infinity))return notify('Проверьте потерю времени');
  x.revision=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
  if(!x.id)x.id=x.revision;
  if(old?.status!=='ok'||old.p!==x.p||old.key!==x.key||old.cat!==x.cat||old.sub!==x.sub){
   // Preserve the journal ID for concurrent edits, renew eligibility for future cards.
   if(old?.status==='ok')x.token=x.revision;
   x.at=Date.now();if(adm())x.balance=balance(rows,ch,x.p)
  }
  x.author=old?.author||me;x.status=adm()?'ok':'pending';delete x.user;

  (row.r.incidents||={})[x.id]=x;
 }else if(act!=='reset'){
  if(!adm())return;
  if(act==='clear'){
   const [key,p]=id.split('|'),z=penaltyRows(ch).find(z=>z.key===+key);if(!z?.r.penalties||!confirm('Снять прежний штраф?'))return;z.r.penalties[p]=0
  }else{
   const z=find(id),x=z?.r.incidents[id];if(!x)return;
   if(act==='edit'){
    if(!base(z,ch).done||!Number.isFinite(base(z,ch).best))return notify('Сначала заполните результаты гонки');
    draft={...x,user:me,key:z.key};if(!ruleFor(x)[1]&&!x.loss)draft.comp=false;refreshForm(root,rows,ch);root.querySelector('.jd-form')?.scrollIntoView({block:'center'});return
   }
   if(!['no','void'].includes(act)||!confirm(act==='void'?'Отменить решение и пересчитать результаты?':'Отклонить предложение?'))return;
   x.status=act;x.at=Date.now()
  }
 }
 draft=null;if(act!=='reset')save();render();
 if(act==='submit')notify(adm()?'Решение записано':'Предложение записано и ожидает решения администратора')
},true);
function inbox(p){
 if(!p)return [];
 const all=[...(S.races||[]),...(S.mw?.races||[]),...(S.tk?.races||[])];
 return all.flatMap(r=>Object.values(r.incidents||{})).filter(x=>x.status==='pending'?p==='@admin':[x.author,x.p,x.q].includes(p)&&p!=='@admin').map(x=>({p,id:'court-'+x.id+x.status+(x.revision||x.at),type:'court',at:x.at,name:labels[x.status],ico:'⚑',text:(x.ch===7?'Тачки':'Чемпионат '+x.ch)+' · '+(x.ch===7?'Этап ':'Гонка ')+(x.key+(x.ch===7?0:1))+' · '+x.p+' → '+x.q+' · '+rules[x.cat][0]}))
}
function times(ch,P){
 const rows=penaltyRows(ch).filter(z=>z.r.incidents);
 return Object.fromEntries(P.map(p=>[p,rows.reduce((t,z)=>t+result(z.r,p).time,0)]))
}
return {duringRender,cachedPoints,scoreMemo:()=>frame?.scores,view,result,adjust,snapshot,inbox,raceLine,raw,amount,discipline,rules,times,sec,clock}
})();
function penalty(r,p){return Stewards.result(r,p).fine}
function penaltyView(ch){return Stewards.view(ch)}
function tkStage(r){
 const P=TPN(),rec=TK().races[tkIdx(r)],hool=r.id===3;
 const tm=hool?Object.fromEntries(P.map(p=>[p,TK().hooligansRuns?.[p]?.tm?.[p]])):rec.tm||{};
 const t={},places={},gross={},net={};
 for(const p of P){
  const v=ms(tm[p]);
  if(v!==undefined&&(!hool||v!==null))t[p]=v;
 }
 const complete=P.length>=2&&P.every(p=>Object.hasOwn(t,p));
 const credits=complete?Stewards.adjust(rec,t):{};
 const fin=P.filter(p=>t[p]!=null).sort((a,b)=>t[a]-t[b]);
 // Предварительные очки видны в строке ввода. Общий зачёт учитывает только закрытые этапы.
 for(const p of P){
  if(t[p]===null){gross[p]=credits[p]||0;places[p]=null}
  else if(t[p]!==undefined&&(!hool||complete)){
   places[p]=1+fin.filter(q=>t[q]<t[p]).length;
   gross[p]=P.length-places[p]+1;
  }
  if(Object.hasOwn(gross,p)||penalty(rec,p))net[p]=(gross[p]||0)-penalty(rec,p);
 }
 return {r:rec,t,tm,complete,fin,places,gross,net};
}
function tkStandings(){
 const P=TPN(),stages=TKR.map(tkStage),closed=stages.filter(x=>x.complete);
 const total={},pen={},counts={};
 for(const p of P){
  pen[p]=stages.reduce((s,x)=>s+penalty(x.r,p),0);
  total[p]=closed.reduce((s,x)=>s+x.gross[p],0)-pen[p];
  counts[p]=Array(P.length+1).fill(0);
  for(const x of closed)if(x.places[p])counts[p][x.places[p]]++;
 }
 const compare=(a,b)=>{
  if(total[b]!==total[a])return total[b]-total[a];
  for(let i=1;i<=P.length;i++)if(counts[b][i]!==counts[a][i])return counts[b][i]-counts[a][i];
  return 0;
 };
 const order=P.slice().sort(compare),rank={};
 order.forEach((p,i)=>rank[p]=i&&compare(p,order[i-1])===0?rank[order[i-1]]:i+1);
 return {stages,total,pen,order,rank,compare};
}
function tkTotal(p){return tkStandings().total[p]??0}
function tkCompare(a,b){return tkStandings().compare(a,b)}
function penaltyRows(ch){if(ch===5)return S.races.map((r,i)=>({r,key:i,name:'#'+(i+1)+' '+r.d+(r.track?' · '+r.track:''),players:Object.keys(r.lanes||{})}));if(ch===6)return (mwState().races||[]).map((r,i)=>({r,key:i,name:'#'+(i+1)+' '+(r.d||r.n||'Гонка')+(r.track?' · '+r.track:''),players:Object.keys(r.lanes||{})}));tkEnsure();return TKR.map(d=>({r:TK().races[tkIdx(d)],key:d.id,name:d.n,players:TPN()}))}
function penaltyTotals(ch,players){const rows=penaltyRows(ch);return Object.fromEntries(players.map(p=>[p,rows.reduce((a,x)=>a+(x.players.includes(p)?penalty(x.r,p):0),0)]))}
function penaltySummary(players,tot,pen,ch=5){const ts=Stewards.times(ch,players),has=players.some(p=>ts[p]);if(!has&&!players.some(p=>pen[p]>0))return "";return `<div class="card tbl"><table><tr><th>Игрок</th>${has?'<th>Штрафы во времени</th>':''}<th>Очки за гонки</th><th>Штрафы в очках</th><th>Итого</th></tr>${players.map(p=>`<tr><td>${e(p)}</td>${has?'<td>'+(ts[p]?'+'+Stewards.sec(ts[p]):'—')+'</td>':''}<td>${tot[p]+pen[p]}</td><td>${pen[p]?"−"+pen[p]:"—"}</td><td><b>${tot[p]}</b></td></tr>`).join("")}</table></div>`}
