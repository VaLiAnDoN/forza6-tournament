/* Stable card indices 0–33 are shared with the old catalogue. */
JOKER_RULES.push(
 ['Домашнее поле',3,'Перед гонкой','Выбери другую доступную трассу той же дисциплины и класса. Финалы защищены.'],
 ['Режим доминирования',3,'Перед гонкой','У каждого соперника −20 PI.'],
 ['Пролонгированная терапия',3,'Перед гонкой','+30 PI в этой и следующей гонке. Обе занимают слот основной карты.'],
 ['Переобувание',2,'Перед гонкой','Выбранному сопернику запрещены гладкие гоночные слики.'],
 ['Как с завода',1,'Перед гонкой','Соперник сохраняет заводской тип привода.'],
 ['Небольшая фора',1,'Перед гонкой','Финишируй и получи ещё 5 очков.'],
 ['Подстраховка',0,'Перед гонкой','Финишируй и получи ещё 1 очко.'],
 ['Санитарный день',3,'Перед гонкой','Верни половину ранее накопленных штрафных очков.'],
 ['Не догонят',3,'Перед гонкой','Победа приносит ещё 30 очков.'],
 ['Палатный налог',2,'Перед гонкой','У соперника −25% базовых очков.'],
 ['Мелочь, а приятно',0,'Перед гонкой','Финиш в тройке приносит ещё 3 очка.'],
 ['Драг-диагноз',4,'Перед гонкой','+80 PI. Только драговые шины.'],
 ['Стеклянная пушка',4,'Перед гонкой','+60 PI. При поражении 0 очков.'],
 ['Без права на ошибку',4,'Перед гонкой','При победе твои очки ×3. При поражении очки всех соперников ×2.'],
 ['Ва-банк: летальный исход',4,'Перед гонкой','При победе +100 очков. При поражении итог −50 вместо заработанных очков.'],
 ['Побег из Палаты',4,'Перед гонкой','Любая страна или марка и +40 PI. При поражении +20 секунд. Разрыв до тебя считается без лимита.'],
 ['Чистая история болезни',4,'Перед гонкой','Победа списывает остаток прежних штрафов. Поражение его удваивает.'],
 ['Краш-терапия',4,'Перед гонкой','+50 PI. Включи симуляцию повреждений в игре.'],
 ['Массовое обострение',4,'Перед гонкой','Каждому сопернику −55 PI. Тебе +10 секунд при любом результате.'],
 ['Туз из рукава',4,'Перед гонкой','Сыграй ещё две немифические карты с руки. Победа даёт две новые карты. При поражении остаток руки сгорает.']
);
const jokerRarity=['Обычная','Редкая','Эпическая','Легендарная','Мифическая'];
const JX=(()=>{
'use strict';
const cards=JOKER_RULES, odds=[40,30,15,10,5], initialOnly=[8,10,14,15,19,22], before=[14,15,19,22], defense=[1,2,25];
const hostile=[4,6,9,10,11,13,17,18,30,31,32,33,37,38,43], massive=[35,52], targets=[...hostile,5];
const limits={D:400,C:500,B:600,A:700,S1:800,S2:900,R:998,X:999};
const delta={26:10,27:20,28:30,29:40,30:-10,31:-20,32:-30,33:-40,35:-20,36:30,45:80,46:60,49:40,51:50,52:-55};
const handAttacks=[13,17,18],clone=x=>JSON.parse(JSON.stringify(x)),ids=cards.map((_,i)=>i);
const name=k=>cards[k]?.[0]||'Карта',rar=k=>cards[k]?.[1],uid=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,11);
const races=ch=>ch===5?S.races:S.mw?.races||[],state=ch=>ch===5?S:S.mw||{},started=ch=>!!(state(ch).order?.length||Object.keys(state(ch).picks||{}).length||races(ch).length);
const get=ch=>S.jokerDeals?.[ch],modern=d=>!!(d?.version===2&&d.id&&Array.isArray(d.events)),live=ch=>modern(get(ch))&&get(ch).official?get(ch):null;
const participants=r=>Object.keys(r?.lanes||{}),complete=r=>participants(r).length>1&&participants(r).every(p=>ms(r.times?.[p])!==undefined);
const current=ch=>races(ch).findIndex(r=>!complete(r)),map=(a,f)=>Object.fromEntries(a.map(x=>[x,f(x)]));
const active=x=>!x.void&&!x.canceled&&!x.invalid,plays=d=>(d?.events||[]).filter(x=>x.type==='play'&&active(x));
const key=x=>x.as??x.k,phase=ch=>races(ch).length?(current(ch)<0?'end':'race'):started(ch)?'draft':'initial';
const check=(ok,msg)=>{if(!ok)throw Error(msg)},pick=a=>a[Math.floor(Math.random()*a.length)];
function at(d,i){
 const xs=plays(d),off=xs.find(x=>x.i===i&&key(x)===24);
 return off?[off]:xs.filter(x=>x.i===i||x.i>=0&&x.i<i&&(key(x)===11&&i<x.i+3||key(x)===36&&i===x.i+1))
}
const locked=r=>!r||participants(r).some(p=>ms(r.times?.[p])!==undefined);
const affected=x=>x.aim.flatMap(p=>{const reply=x.answers?.[p];return reply===1||reply===3?[]:reply===25?[x.p]:[p]});
const against=(x,p)=>affected(x).includes(p)&&(hostile.includes(key(x))||massive.includes(key(x)));
const detail=k=>cards[k]?.[3]||'';
const carName=c=>c[1]+' '+c[2];
const getCar=val=>CARS.find(c=>carName(c)===val);
const owned=(ch,p)=>Object.entries(state(ch).picks||{}).filter(([t,n])=>n===p).flatMap(([t])=>ch===5?nationCars(t):brandCars(t));
function draw(d,amount,first=false,exclude=[],common=false){
 const used=new Set([...Object.values(d.initial).flat(),...Object.values(d.received||{}).flat(),...Object.values(d.pending||{}).flat(),...(d.reserved||[])].filter(i=>rar(i)===4));
 const pool=ids.filter(i=>!used.has(i)&&!exclude.includes(i)&&(first||!initialOnly.includes(i))&&(!common||rar(i)===0)),result=[];
 for(let n=0;n<amount;n++){
  const groups=odds.map((w,j)=>pool.filter(i=>rar(i)===j)),total=groups.reduce((v,g,j)=>v+(g.length?odds[j]:0),0);
  check(total>0,'Нет доступных карт для выдачи');
  let t=Math.random()*total,j=0;while(j<4&&(t-=groups[j].length?odds[j]:0)>=0)j++;
  const k=pick(groups[j]);result.push(k);pool.splice(pool.indexOf(k),1);
 }
 return result;
}
function create(ch,count=3,extra=2){
 check([5,6].includes(ch)&&!started(ch)&&CPN().length>1,'До драфта нужно выбрать хотя бы двух участников.');
 check(Number.isInteger(count)&&count>=1&&count<=10&&Number.isInteger(extra)&&extra>=0&&extra<=10,'Проверь количество карт.');
 const d={version:2,id:uid(),at:Date.now(),ch,count,extra,official:false,initial:{},events:[],pending:{},reserved:[]};
 for(const p of CPN())d.initial[p]=draw(d,count,true);
 d.received=clone(d.initial);d.hands=clone(d.initial);d.used=map(CPN(),()=>[]);return d;
}
function event(d,type,p,k,i,props={}){
 const x={id:uid(),at:Date.now(),p,k,i,type,aim:[],...props};
 x.phrase=window.jokerLine?.(x,d.events)||'';d.events.push(x);return x;
}
function spend(d,p,k){
 const h=d.hands[p],pos=h.indexOf(k);check(pos>=0,'Карты уже нет на руках.');h.splice(pos,1);d.used[p].push(k);
}
function give(d,p,arr){d.hands[p].push(...arr);d.received[p].push(...arr)}
function acts(d,p){return d.events.filter(x=>x.p===p&&!x.void&&['play','reaction'].includes(x.type))}
function validRoster(d){return Object.keys(d.initial).length===CPN().length&&CPN().every(p=>Object.hasOwn(d.hands,p))}
function dealAction(ch,a,count,extra){
 check(adm()&&[5,6].includes(ch),'Только для администратора.');
 const all=S.jokerDeals||={},d=get(ch);
 if(a==='trial'){check(!d,'Сначала сбросьте предыдущую раздачу.');all[ch]=create(ch,count,extra)}
 if(a==='confirm'){check(modern(d)&&!d.official&&!started(ch)&&validRoster(d),'Проверьте состав и повторите раздачу.');d.official=true;d.confirmedAt=Date.now()}
 if(a==='reset'){
  check(d,'Нет раздачи.');
  if(modern(d)){
   for(const x of [...plays(d)].reverse())if(x.previous)restoreTrack(x,ch);
   for(const field of ['achRead','achShown'])for(const row of Object.values(S[field]||{}))for(const id of Object.keys(row))if(id.startsWith('jk.'+d.id+'.'))delete row[id];
  }
  delete all[ch]
 }
}
function queue(ch){
 const m=state(ch),o=m.order||[],n=o.length,N=ch===5?T.length:mwBrands().length;
 if(!n)return [];
 const q=Array.from({length:N},(_,i)=>o[m.snake&&Math.floor(i/n)%2?n-1-i%n:i%n]);
 for(const x of plays(live(ch)).filter(x=>x.i===-1)){
  const j=x.pos,end=Math.min(q.length,(Math.floor(j/n)+1)*n);
  if(key(x)===8){const k=q.indexOf(x.p,end);if(k>=0)q.splice(j+1,0,q.splice(k,1)[0])}
  if(key(x)===10){const k=q.indexOf(affected(x)[0],j);if(k>=j&&k<end)q.splice(end-1,0,q.splice(k,1)[0])}
 }
 return q;
}
function tracks(r,i){
 return trackPool(r.d).filter(t=>!t.fin&&t.n!==r.track&&rouletteTrack(r.d,t.n)&&!S.races.some((z,j)=>j!==i&&z.track===t.n)&&
  (!trackData(t.d,t.n)?.cl||trackData(t.d,t.n).cl.includes(r.c))&&(!CIRC(r.d)||lapsFor(t.km,r.c).length));
}
function replaceTrack(x,r){
 const k=key(x),i=x.i;
 check(!r.fin,'Финальная трасса защищена.');
 const fields=['d','c','lanes','track','km','laps','code'];
 x.previous=map(fields,f=>r[f]??(f==='laps'||f==='km'?0:''));
 let t;
 if(k===0){
  const opts=[];
  for(const d of D.filter(d=>d!=='Тогэ'&&d!==r.d))for(const c of ACL(d).filter(c=>c!==r.c)){
   const lanes={};
   for(const p of participants(r)){
    const ids=Object.keys(S.picks).filter(z=>S.picks[z]===p&&S.compat[z]?.[d]&&S.compatC[z]?.[c]);
    if(ids.length)lanes[p]=pick(ids)
   }
   if(Object.keys(lanes).length===participants(r).length){
    const list=tracks({d,c,track:r.track},i);if(list.length)opts.push({d,c,lanes,list})
   }
  }
  check(opts.length,'Нет другой подходящей гонки для всех участников.');
  const o=pick(opts);t=pick(o.list);Object.assign(r,{d:o.d,c:o.c,lanes:o.lanes});
 }else t=tracks(r,i).find(t=>t.n===x.track);
 check(t,'Эта трасса недоступна.');
 const laps=CIRC(r.d)?pick(lapsFor(t.km,r.c)):0;
 Object.assign(r,{track:t.n,laps,km:+((laps||1)*(t.km||0)).toFixed(2),code:S.trackPhotos?.[r.d+'|'+t.n]?.code||''});
 x.track=t.n;x.after=r.track;
}
function restoreTrack(x,ch){
 const r=races(ch)[x.i];if(r&&x.previous&&r.track===x.after)Object.assign(r,clone(x.previous))
}
function score(r,memo=new Map()){
 if(memo.has(r))return memo.get(r);
 const i=S.races.indexOf(r),d=live(5);
 if(!d||i<0||!complete(r))return null;
 const xs=at(d,i),P=participants(r),t=map(P,p=>ms(r.times[p])),raw={...t};
 const has=(p,k)=>xs.some(x=>x.p===p&&key(x)===k);
 const won=p=>t[p]!=null&&P.every(q=>q===p||t[q]==null||t[p]<t[q]);
 for(const p of P)if(t[p]!=null&&has(p,52))t[p]+=10000;
 const late=P.filter(p=>has(p,49)&&t[p]!=null&&!won(p));
 for(const p of late)t[p]+=20000;
 const base=map(P,p=>t[p]==null?0:P.reduce((a,q)=>a+(q===p?0:t[q]===null?30:Math.min(late.includes(q)?Infinity:30,Math.floor(Math.max(0,t[q]-t[p])/1000))),won(p)?1:0));
 const order=map(P,p=>t[p]===null?null:1+P.filter(q=>t[q]!==null&&t[q]<t[p]).length);
 const accum=map(P,p=>0),gross={},tax={},mult={},bonus={},credit={};
 for(const p of P){
  tax[p]=Math.round(base[p]*(.75**xs.filter(x=>key(x)===43&&against(x,p)).length));
  bonus[p]=(won(p)&&has(p,48)?100:0)+(won(p)&&has(p,42)?30:0)+(t[p]!==null?5*Number(has(p,39))+Number(has(p,40))+(order[p]<=3&&has(p,44)?3:0):0);
  mult[p]=(has(p,7)?2:1)*(has(p,47)&&won(p)?3:1)*(xs.some(x=>key(x)===47&&x.p!==p&&!won(x.p))?2:1);
  if(has(p,41)||has(p,50)){
   for(let j=0;j<i;j++){
    const a=S.races[j],effects=at(d,j).filter(x=>x.p===p);
    if(complete(a)&&effects.some(x=>[41,50].includes(key(x)))){
     const v=score(a,memo);accum[p]-=v.credit[p];
    }
    accum[p]+=penalty(a,p);
   }
  }
  credit[p]=has(p,50)?(won(p)?accum[p]:-accum[p]):has(p,41)?Math.floor(accum[p]/2):0;
  gross[p]=!won(p)&&has(p,48)?-50:!won(p)&&has(p,46)?0:(tax[p]+bonus[p])*mult[p]+credit[p];
 }
 const result={t,raw,base,gross,order,tax,mult,bonus,credit,xs,winner:P.find(won)||null};memo.set(r,result);return result;
}
function perPlayer(r,p){
 const i=S.races.indexOf(r),d=live(5),xs=d&&i>=0?at(d,i):[],own=xs.filter(x=>x.p===p),neg=xs.filter(x=>against(x,p)),sum=own.filter(x=>delta[key(x)]>0).reduce((s,x)=>s+delta[key(x)],0)+neg.reduce((s,x)=>s+(delta[key(x)]||0)*affected(x).filter(q=>q===p).length,0);
 const max=Math.max(0,Math.min(999,(limits[r.c]||999)+sum));
 const bans=neg.filter(x=>[4,6,9].includes(key(x)));
 const required=xs.find(x=>key(x)===6&&affected(x).length&&(x.answers?.[x.aim[0]]===25?x.aim.includes(p):x.p===p)||key(x)===5&&x.p===p);
 const any=own.some(x=>[21,49].includes(key(x)));
 const allowed=c=>(any||required?(!required||carName(c)===required.car):TM(r.lanes[p])?.f.some(f=>CN[f]===c[6]))&&!bans.some(x=>key(x)===9?c[0]===x.brand:x.car===carName(c));
 const notes=[...own.flatMap(x=>({45:['Только драговые шины'],51:['Симуляция повреждений'],49:['Любая страна · +20 с при поражении'],52:['+10 с к результату'],21:['Любая страна'],3:['Защита · '+x.car]})[key(x)]||[]),
 ...neg.flatMap(x=>({37:['Без гладких сликов'],38:['Заводской привод'],11:['Джокеры заморожены'],4:['Запрещено · '+x.car],6:['Угнано · '+(x.car||'нужно сообщить модель')],9:['Запрещена марка · '+x.brand]})[key(x)]||[])];
 if(required)notes.push('Выбрано · '+required.car);
 return {sum,max,allowed,notes,any,required,bans};
}


// Hands are projections of the initial deal and its ordered journal. Replaying never rerolls a reward.
function rebuild(d){
 d.hands=clone(d.initial);d.used=map(Object.keys(d.initial),()=>[]);d.received=clone(d.initial);d.pending={};d.loss={};
 for(const x of d.events){
  delete x.invalid;
  if(x.void)continue;
  if(x.parent&&d.events.some(y=>y.id===x.parent&&!active(y))&&x.type!=='reaction'){x.invalid=true;continue}
  if(x.type==='play'||x.type==='reaction'){
   if(!d.hands[x.p]?.includes(x.k)){x.invalid=true;continue}
   spend(d,x.p,x.k);
  }
  if(x.canceled)continue;
  if(x.type==='wave'||x.type==='outcome'){
   if(!x.enabled)continue;
   if(x.burn)d.hands[x.p]=[];
   for(const [p,arr] of Object.entries(x.gifts||{}))give(d,p,arr);
  }
  if(x.type==='play'){
   if(x.options&&!Number.isInteger(x.selected))d.pending[x.p]=x.options;
   if(x.options&&Number.isInteger(x.selected))give(d,x.p,[x.options[x.selected]]);
   if(x.gifts)give(d,x.p,x.gifts);
   if(x.restore!=null)d.hands[x.p].push(x.restore);
   if(x.moves?.length&&x.moves.every(m=>d.hands[m.from]?.includes(m.card))){
    for(const m of x.moves)d.hands[m.from].splice(d.hands[m.from].indexOf(m.card),1);
    for(const m of x.moves){d.hands[m.to].push(m.card);d.loss[m.from]=(d.loss[m.from]||0)+1}
   }
  }
 }
}
function auto(){
 const d=live(5);if(!d||!S.races.length||typeof sRev!=='undefined'&&sRev<0)return false;
 const N=S.races.length,done=current(5)<0?N:current(5);
 let dirty=false;
 // A pending hand effect expires into acceptance when the first result is recorded.
 for(const x of plays(d).filter(x=>x.wait&&locked(S.races[x.i]))){
  const q=x.aim[0];x.answers[q]='accept';
  if(key(x)===18||d.hands[q]?.length&&(key(x)!==17||d.hands[x.p]?.length))move(d,x,x.p,q);
  else{x.wait=false;x.failed=true}
  event(d,'accept',q,null,x.i,{parent:x.id,aim:[x.p],source:x.k});dirty=true;rebuild(d)
 }
 for(const x of d.events.filter(x=>x.type==='play'&&active(x)&&[20,53].includes(key(x)))){
  const result=score(S.races[x.i]),won=!!result&&result.winner===x.p;
  let y=d.events.find(y=>y.type==='outcome'&&y.parent===x.id);
  if(!y&&!result)continue;
  if(!y){y=event(d,'outcome',x.p,x.k,x.i,{parent:x.id,enabled:false});dirty=true}
  const enabled=!!result;
  if(enabled!==y.enabled||won!==y.won){
   Object.assign(y,{enabled,won,burn:enabled&&!won&&key(x)===53});
   if(won&&!y.prize){y.prize=draw(d,key(x)===53?2:1);d.reserved.push(...y.prize.filter(k=>rar(k)===4))}
   y.gifts=won?{[x.p]:y.prize}:{};
   y.phrase=window.jokerLine?.(y,d.events)||'';dirty=true;rebuild(d)
  }
 }
 if(d.extra)for(let n=1;n<=2;n++){
  const offset=Math.ceil(N*n/3),eligible=offset<N&&done>=offset;
  let w=d.events.find(y=>y.type==='wave'&&y.n===n);
  if(!w&&eligible){
   const gifts={};for(const p of Object.keys(d.initial)){gifts[p]=draw(d,d.extra);d.reserved.push(...gifts[p].filter(k=>rar(k)===4))}
   w=event(d,'wave','',null,offset-1,{gifts,n,enabled:false})
  }
  if(w&&w.enabled!==eligible){w.enabled=eligible;dirty=true;rebuild(d)}
 }
 return dirty;
}
function blocker(ch){
 const d=get(ch);
 return d&&(!modern(d)||!d.official)?'Подтвердите или сбросьте пробную раздачу в разделе «Джокеры».':d&&!validRoster(d)?'Состав участников изменился. Сбросьте раздачу и раздайте карты заново.':Object.keys(d?.pending||{}).length?'Завершите выбор Коллекционера.':'';
}
const last=d=>[...d.events].reverse().find(x=>!x.void&&['play','reaction'].includes(x.type));
const age=(d,x)=>x.i===-2?phase(d.ch)==='initial':x.i===-1?phase(d.ch)==='draft'&&x.pos===Object.keys(state(d.ch).picks||{}).length:x.i===current(d.ch)&&!locked(races(d.ch)[x.i]);
const response=(d,x,p)=>x?.type==='play'&&active(x)&&age(d,x)&&x.aim.includes(p)&&!Object.hasOwn(x.answers||{},p)&&key(x)!==5&&(!handAttacks.includes(key(x))||x.wait);
function reactOpts(d,x,p){
 if(!response(d,x,p))return [];
 return [...new Set(d.hands[p])].filter(k=>k===1||k===25&&(![13,17].includes(key(x))||d.hands[x.p].length&&(key(x)!==17||d.hands[p].length>1))||k===2&&last(d)===x||k===3&&[4,6].includes(key(x)));
}
function move(d,x,p,q){
 const as=key(x);
 if(as===18)x.scan={owner:p,cards:d.hands[q].slice()};
 if([13,17].includes(as)){
  const available=d.hands[p].slice();if(x.answers?.[p]===25){const pos=available.indexOf(25);if(pos!==-1)available.splice(pos,1)}
  const b=pick(d.hands[q]),a=pick(available);check(b!=null&&(as===13||a!=null),'Недостаточно карт для обмена.');
  x.moves=[{from:q,to:p,card:b}];if(as===17)x.moves.push({from:p,to:q,card:a});
 }
 x.wait=false;
}
function reaction(d,p,id,k){
 const x=d.events.find(x=>x.id===id);check(d.official&&x&&active(x)&&age(d,x),'Окно ответа закрыто.');
 if(k===2){
  check(x.type==='play'&&last(d)===x&&x.p!==p&&d.hands[p].includes(k),'Аннулировать можно только последнюю активацию.');
  x.canceled=true;if(x.previous)restoreTrack(x,d.ch);
  if(key(x)===24)for(const y of d.events)if(y.void===x.id){delete y.void;if(y.afterData)Object.assign(races(d.ch)[x.i],clone(y.afterData))}
  if(key(x)===53)for(const y of d.events.filter(y=>y.parent===x.id)){y.void=x.id;if(y.previous)restoreTrack(y,d.ch)}
 }else{
  check(response(d,x,p)&&(!Number.isInteger(k)||reactOpts(d,x,p).includes(k)),'Нет доступного ответа.');
  (x.answers||={})[p]=k??'accept';
  if(x.wait){if(k===25)move(d,x,p,x.p);else if(k==null)move(d,x,x.p,p);else x.wait=false}
 }
 event(d,k==null?'accept':'reaction',p,k,x.i,{parent:x.id,aim:[x.p],source:x.k});
 rebuild(d)
}
function revivePool(d,p){return [...new Set(d.used[p])].filter(k=>rar(k)<4&&!initialOnly.includes(k)&&![16,0].includes(k)&&!d.events.some(x=>active(x)&&x.p===p&&x.restore===k))}
function can(d,p,k,child=false){
 if(!d?.official||!d.hands[p]||!d.hands[p].includes(k))return 'Карта недоступна';
 if(d.pending[p])return 'Сначала завершите выбор карты';
 const ch=d.ch,ph=phase(ch),i=current(ch),r=races(ch)[i];
 if(defense.includes(k))return 'Ответ на чужой джокер';
 if(ph==='end')return 'Чемпионат завершён';
 if(before.includes(k))return ph==='initial'?'':'Только до драфта';
 if(k===8||k===10){
  if(ph!=='draft')return 'Только при выборе стран или марок';
  const q=queue(ch),pos=Object.keys(state(ch).picks||{}).length;
  if(!q[pos])return 'Драфт завершён';
  if(k===8&&(q[pos]!==p||q.indexOf(p,(Math.floor(pos/state(ch).order.length)+1)*state(ch).order.length)<0))return 'Нужен свой ход и ещё один ход впереди';
  if(plays(d).some(x=>x.pos===pos&&x.p===p))return 'Карта уже сыграна на этом ходу';
  return '';
 }
 if(ph!=='race'||ch!==5)return 'После формирования расписания';
 if(locked(r))return 'Ввод результатов уже начался';
 if(!participants(r).includes(p))return 'Вы не участвуете в этой гонке';
 if(at(d,i).some(x=>key(x)===24))return 'В этой гонке действует Блэкаут';
 if(at(d,i).some(x=>key(x)===11&&against(x,p)))return 'На вас действует Заморозка';
 if(!child&&at(d,i).some(x=>x.p===p))return 'Основная карта уже сыграна';
 if(child&&(rar(k)===4||[12,16,17,18,13,23,24,0].includes(k)))return 'Выберите совместимую карту гонки';
 if(k===11&&!S.races.every(z=>z.track))return 'Дождитесь выбора всех трасс';
 if(k===13&&i<10)return 'Только после 10-й гонки';
 if([0,34].includes(k)&&(r.fin||at(d,i).some(x=>[0,34].includes(key(x)))||Object.values(r.times||{}).some(Boolean)))return 'Менять трассу уже нельзя';
 if(k===0&&S.races.every(x=>x.track))return 'Пик трасс завершён';
 if(k===34&&!tracks(r,i).length)return 'Нет альтернативных трасс';
 if(k===36&&i+1>=races(ch).length)return 'Нужны две гонки';
 if(k===12&&!copyable(d,p))return 'Нет доступного джокера для копирования';
 if(k===16&&!revivePool(d,p).length)return 'Нет доступных карт для возврата';
 if(k===53&&new Set(d.hands[p].filter(c=>!canChild(d,p,c))).size<2)return 'Нужно две совместимые карты гонки';
 return '';
}
function canChild(d,p,k){return rar(k)===4||initialOnly.includes(k)||defense.includes(k)||!!can(d,p,k,true)}
function copyable(d,p){
 const x=last(d);return x&&x.i>=0&&x.type==='play'&&age(d,x)&&active(x)&&x.p!==p&&rar(x.k)!==4&&![12,24,0,34,8,10].includes(x.k)?x:null;
}
function play(d,p,k,args={},parent=null){
 check(d.official&&validRoster(d),'Правила доступны после подтверждения раздачи с текущим составом.');
 const reason=can(d,p,k,!!parent);check(!reason,reason);
 const ch=d.ch,i=before.includes(k)?-2:[8,10].includes(k)?-1:current(ch),r=races(ch)[i],as=k===12?key(copyable(d,p)):k;
 const P=r?participants(r):Object.keys(d.hands),q=args.to;
 if(targets.includes(as))check(q&&q!==p&&P.includes(q)&&d.hands[q],'Выберите другого участника.');
 const props={as,parent,aim:massive.includes(as)?P.filter(n=>n!==p):targets.includes(as)?[q]:[],answers:{}};
 if(i===-1){
  props.pos=Object.keys(state(ch).picks||{}).length;
  if(as===10){const t=queue(ch),o=state(ch).order.length,end=(Math.floor(props.pos/o)+1)*o;check(t.slice(props.pos,end-1).includes(q),'Игрок уже выбрал или идёт последним в круге.')}
 }
 if(as===3||as===4||as===5||as===6){
  const list=as===5?owned(ch,q):CARS;
  check(list.some(c=>carName(c)===args.car),'Выберите машину из списка.');
  props.car=args.car;
  if(as===6)props.tune=String(args.tune||'').trim().slice(0,60);
  if([4,6].includes(as)&&at(d,i).some(x=>key(x)===3&&x.p===q&&x.car===props.car))throw Error('Эта машина защищена.');
 }
 if(as===5||as===6){
  const v=perPlayer(r,p);
  check(!v.required&&v.bans.every(y=>key(y)===9?getCar(props.car)?.[0]!==y.brand:y.car!==props.car),'У вас уже действует ограничение на эту машину.');
 }
 if(as===9){check(CARS.some(c=>c[0]===args.brand),'Выберите производителя.');props.brand=args.brand}
 if(as===34)props.track=args.track;
 if(as===13||as===17)check(d.hands[q].length&&(as===13||d.hands[p].length>1),'У игроков недостаточно карт.');
 if(as===16){check(revivePool(d,p).includes(args.choice),'Эту карту вернуть нельзя.');props.restore=args.choice}
 if(as===23){check(ids.includes(args.choice)&&rar(args.choice)<2&&!initialOnly.includes(args.choice),'Выберите обычную или редкую карту.');props.gifts=[args.choice]}
 if(as===36)check(i+1<races(ch).length,'Нужны ещё две гонки.');
 if(as===11)check(S.races.every(z=>z.track),'Сначала завершите пик трасс.');
 if(as===12||as===13&&i<10)throw Error('Нельзя скопировать эту карту сейчас.');
 if(as===8)check(queue(ch).indexOf(p,props.pos+1)>=0,'Нет следующего хода.');
 if(as===53){
  check(args.pair?.length===2,'Выберите две карты.');const hand=d.hands[p].slice();
  for(const b of args.pair){const pos=hand.indexOf(b.k);check(pos>=0&&!canChild(d,p,b.k),'Нужны две карты с руки.');hand.splice(pos,1)}
  check(args.pair[0].k!==args.pair[1].k,'Выберите две разные карты.');
 }
 if(as===4||as===6||as===9){
  const victim=perPlayer(r,q);
  if(victim.required)check(as===9?getCar(victim.required.car)?.[0]!==props.brand:victim.required.car!==props.car,'Эта карта оставит игрока без разрешённой машины.');
  if(!victim.any&&!victim.required&&TM(r.lanes[q])){
   const pool=nationCars(r.lanes[q]);
   check(pool.some(c=>victim.allowed(c)&&(as===9?c[0]===props.brand:carName(c)===props.car)),'Выберите доступную сопернику марку или модель.');
   check(pool.some(c=>victim.allowed(c)&&(as===9?c[0]!==props.brand:carName(c)!==props.car)),'У соперника должна остаться хотя бы одна машина.')
  }
 }
 const x=event(d,'play',p,k,i,props);spend(d,p,k);
 if(as===0||as===34){replaceTrack(x,r);x.afterData=map(Object.keys(x.previous),f=>r[f])}
 if(before.includes(as)){
  const gift=draw(d,as===14?2:as===15?1:3,false,[k],as===14);
  if(as===19)x.options=gift;else{x.gifts=gift;d.reserved.push(...gift.filter(j=>rar(j)===4))}
 }
 if(as===24){
  for(const y of [...d.events].reverse())if(y!==x&&y.i===i&&['play','accept','reaction'].includes(y.type)&&!y.void){
   if(active(y)&&y.previous)restoreTrack(y,ch);y.void=x.id;
  }
 }
 if(handAttacks.includes(as)){
  x.wait=true;if(!reactOpts(d,x,q).length)move(d,x,p,q);
 }
 if(as===53)for(const b of args.pair)play(d,p,b.k,b,x.id);
 rebuild(d);return x;
}
function transact(ch,fn){
 const old=get(ch),backup=old&&clone(old),rows=clone(races(ch));
 let res;
 try{res=fn(old)}
 catch(err){if(backup)S.jokerDeals[ch]=backup;else if(S.jokerDeals)delete S.jokerDeals[ch];if(races(ch).length)state(ch).races=rows;notify(err.message);return false}
 save();render();return res
}


const colors=['common','rare','epic','legendary','mythic'];
const kind=k=>defense.includes(k)||k===3?'Защита':hostile.includes(k)||massive.includes(k)?'Атака':initialOnly.includes(k)?'Драфт':delta[k]?'Техника':[0,34].includes(k)?'Трасса':[5,21,49].includes(k)?'Гараж':[12,16,20,23,53].includes(k)?'Рука':'Гонка';
const paths={
 'Защита':'M12 2L21 6V11Q21 17 12 22Q3 17 3 11V6Z M8 12L11 15L17 9',
 'Атака':'M12 1V7M12 17V23M1 12H7M17 12H23M12 4A8 8 0 1 1 11.99 4 M11 12H13',
 'Драфт':'M3 20V4M3 5Q7 1 12 5T21 5V15Q17 19 12 15T3 15',
 'Техника':'M2 17A10 10 0 1 1 22 17H2M12 14L18 8M5 11L7 12M10 6L11 8M15 6L14 8',
 'Трасса':'M3 20L9 4H15L21 20H3 M12 7V10M12 14V17',
 'Гараж':'M2 20V9L12 3L22 9V20H2 M6 20V11H18V20 M7 15H17',
 'Рука':'M3 18L1 5L8 4M6 18L5 3L13 2M8 20L11 4L23 6L20 22Z M15 10L13 13L15 16L18 13Z',
 'Гонка':'M6 3H18V8Q18 15 12 15Q6 15 6 8Z M6 5H2Q2 11 7 11 M18 5H22Q22 11 17 11 M12 15V21M7 21H17'
};
const art=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${paths[kind(k)]}"/></svg>`;
let section={},who={},opened=null,filter={};
const posText=x=>x.i===-2?'До драфта':x.i===-1?'Драфт':'Гонка '+(x.i+1);
const desc=x=>x.type==='wave'?'Довыдача '+x.n:x.type==='outcome'?(x.won?'Победа · награда получена':x.burn?'Поражение · рука сгорела':'Без награды'):x.type==='accept'?'Без защиты':name(x.k)+(x.k===12?' · '+name(key(x)):'');
const pairText=x=>[x.p,...x.aim.length?[x.aim.join(', ')]:[]].join(' → ');
const action=(d,a,p,k,txt,id='',cls='')=>`<button type="button" class="btn ${cls}" data-jk="${a}" data-ch="${d.ch}" data-deal="${e(d.id||'')}" data-p="${e(p)}" data-k="${e(k)}" data-event="${e(id)}">${e(txt)}</button>`;
function tile(k,foot=''){
 return `<article class="jk-tile jk-${rar(k)}"><div class="jk-top"><span>${jokerRarity[rar(k)]}</span><span>${String(k+1).padStart(2,'0')} / 54</span></div><div class="jk-art">${art(k)}<span>${kind(k)}</span></div><h3>${e(name(k))}</h3><p>${e(detail(k))}</p><footer>${foot||e(cards[k][2])}</footer></article>`
}
const opts=(list,val)=>list.map(([k,t])=>`<option value="${e(k)}" ${k===val?'selected':''}>${e(t)}</option>`).join('');
const select=(key,label,list)=>`<label>${label}<select data-param="${key}"><option value="">Выберите…</option>${opts(list)}</select></label>`;
function fields(d,p,k){
 const i=current(d.ch),r=races(d.ch)[i],as=k===12?key(copyable(d,p)||{}):k;
 let out=k===12?'<p>Копия · '+e(name(as))+'</p>':'';
 if(targets.includes(as))out+=select('to','Игрок',(as===10?Object.keys(d.hands):participants(r)).filter(q=>q!==p).map(q=>[q,q]));
 if([3,4,5,6].includes(as))out+=`<label>Модель<input data-param="car" list="jk-models" placeholder="Год и модель" autocomplete="off"></label>`;
 if(as===6)out+='<label>Код тюнинга, если известен<input data-param="tune" maxlength="60" placeholder="XXX XXX XXX"></label>';
 if(as===9)out+=select('brand','Производитель',mwBrands().map(b=>[b,b]));
 if(as===34)out+=select('track','Трасса',tracks(r,i).map(t=>[t.n,t.n]));
 if(as===16||as===23)out+=select('choice','Карта',(as===16?revivePool(d,p):ids.filter(j=>rar(j)<2&&!initialOnly.includes(j))).map(j=>[j,name(j)]));
 if(as===53)out+=[1,2].map(n=>`<fieldset><label>Карта ${n}<select data-jk-child><option value="">Выберите…</option>${opts([...new Set(d.hands[p])].filter(j=>!canChild(d,p,j)).map(j=>[j,name(j)]))}</select></label><div data-nested></div></fieldset>`).join('');
 return out
}
const collect=el=>{
 const out={};
 for(const x of el.querySelectorAll('[data-param]'))if(x.closest('fieldset')===el.closest('fieldset'))out[x.dataset.param]=x.dataset.param==='choice'&&x.value!==''?Number(x.value):x.value;
 if(!el.closest('fieldset'))out.pair=Array.from(el.querySelectorAll('[data-jk-child]'),x=>({k:x.value===''?-1:Number(x.value),...collect(x.closest('fieldset'))}));
 return out
};
function reactions(d,x,p){
 const a=reactOpts(d,x,p);
 if(!a.length&&!x.wait)return '';
 return `<div class="jk-flex">${a.map(k=>action(d,'react',p,k,name(k),x.id,'jk-primary')).join('')}${action(d,'react',p,'','Принять',x.id)}</div>`;
}
function status(x,p){
 if(x.failed)return 'Недостаточно карт';if(x.void)return 'Карта возвращена';
 if(x.canceled)return 'Аннулировано';
 if(x.invalid)return 'Отменено после исправления';
 const k=x.answers?.[p];if(k!=null)return k==='accept'?'Принято':name(k);
 return x.wait?'Ждёт ответа':'';
}
const attack=x=>x.type==='play'&&(hostile.includes(key(x))||massive.includes(key(x)));
const incoming=(d,p)=>d.events.filter(x=>attack(x)&&x.aim.includes(p)).reverse();
const message=x=>[detail(key(x)),x.car,x.brand,x.track].filter(Boolean).join(' · ');
function attacks(d,p,all=false){
 const xs=incoming(d,p).filter(x=>all||active(x)&&age(d,x));
 const y=last(d),cancel=y&&y.type==='play'&&y.p!==p&&active(y)&&age(d,y)&&d.hands[p].includes(2)&&!response(d,y,p);
 return `<div class="jk-attacks"><div class="jk-flex"><h3>Атаки на меня · ${xs.length}</h3>${all?'':action(d,'section',p,'hits','Все атаки →')}</div>
 ${xs.map(x=>`<article><small>${posText(x)} · ${e(status(x,p))}</small><b>${e(x.p)} → ${e(p)} · ${e(desc(x))}</b><p>${e(message(x))}</p>${response(d,x,p)?reactions(d,x,p):''}</article>`).join('')||'<p>Пока спокойно. Можно заняться машиной.</p>'}
 ${cancel?`<article>${e(y.p)} · ${e(desc(y))} ${action(d,'react',p,2,'Аннулировать',y.id)}</article>`:''}</div>`
}
function hand(d,p){
 const pending=d.events.find(x=>active(x)&&x.p===p&&x.options&&!Number.isInteger(x.selected)),i=current(d.ch);
 let out=attacks(d,p);
 if(d.ch===5&&i>=0){
  const r=S.races[i],fx=perPlayer(r,p),own=at(d,i).filter(x=>x.p===p),going=own.filter(attack);
  const limit=fx.sum?' · лимит '+fx.max+' PI':'';
  out=`<div class="jk-race"><small>${e(r.d)} · ${e(r.c)}${limit}</small><b>${e(r.track||'Трасса ещё не выбрана')}</b>
  <p>${e([locked(r)?'Ввод результатов начался':!participants(r).includes(p)?'Вы пропускаете эту гонку':own.length?'В игре · '+own.map(desc).join(', '):'Основной ход свободен',...fx.notes].join(' · '))}</p>
  ${going.map(x=>'<div>Ваша атака · '+e(desc(x))+' → '+e(x.aim.map(q=>q+' ('+(status(x,q)||'действует')+')').join(', '))+'</div>').join('')}</div>`+out
 }
 if(pending)return out+'<h2>Коллекционер · выберите одну карту</h2><div class="jk-grid">'+pending.options.map((k,j)=>tile(k,action(d,'choose',p,j,'Забрать',pending.id,'jk-primary'))).join('')+'</div>';
 for(const x of plays(d))if(x.scan?.owner===p&&x.i===i)out+='<p>Рентген · '+e(x.scan.cards.map(name).join(', ')||'Рука пуста')+'</p>';
 const k=opened?.k;
 if(opened?.d===d.id&&opened.p===p&&!can(d,p,k)){
  out+=`<section class="jk-form" data-owner="${e(p)}" data-ch="${d.ch}"><h3>${e(name(k))}</h3><p>${e(detail(k))}</p>${fields(d,p,k)}<datalist id="jk-models">${CARS.map(c=>'<option value="'+e(carName(c))+'">').join('')}</datalist><div class="jk-flex">${action(d,'play',p,k,'Разыграть',opened.stamp,'jk-primary')}${action(d,'close',p,k,'Отмена')}</div></section>`
 }
 return out+`<h2>На руках · ${d.hands[p].length}</h2><div class="jk-grid">${d.hands[p].map(k=>{
 const reason=can(d,p,k);return tile(k,reason?e(reason):action(d,'open',p,k,'Выбрать','', 'jk-primary'))
 }).join('')||'<p>Рука пуста.</p>'}</div>`
}
function journal(d){
 return '<div class="jk-log">'+d.events.slice().reverse().filter(x=>x.enabled!==false).map(x=>`<article class="jk-${rar(x.k)??1}"><small>${posText(x)} · ${new Date(x.at).toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'})} ${e(status(x))}</small><b>${e(pairText(x))} ${e(desc(x))}${x.source!=null?' · ответ на «'+e(name(x.source))+'»':''}</b>${x.track||x.car||x.brand?'<span>'+e(x.track||x.car||x.brand)+'</span>':''}<p>${e(x.phrase)}</p></article>`).join('')+'</div>'+(d.events.length?'':'<p>Здесь появятся розыгрыши и ответы на них.</p>')
}
function view(ch){
 const raw=get(ch),d=live(ch),admin=adm(),P=Object.keys(d?.hands||{}),p=admin&&P.length?(P.includes(who[ch])?who[ch]:P[0]):me;
 const t=section[ch]||'hand',b=(a,k,l,cl='')=>action({ch,id:raw?.id},a,p,k,l,'',cl),i=current(ch);
 const stage={initial:'До драфта',draft:'Драфт',race:'Гонка '+(i+1)+' / '+races(ch).length,end:'Итоги'}[phase(ch)];
 let html=`<section class="card jk"><div class="jk-head"><div><small>FORZA ПАЛАТА　 /　${stage}</small><h2>Джокеры</h2></div><div>${d?'Официальная раздача':raw?'Пробная раздача':'До раздачи'}</div></div>`;
 if(admin){
  if(!raw&&!started(ch))html+=`<div class="jk-flex"><label>На старте<input type="number" id="jk-count" value="3" min="1" max="10"></label><label>После каждой трети<input type="number" id="jk-extra" value="2" min="0" max="10"></label>${b('trial','','Раздать пробно','jk-primary')}</div>`;
  else if(raw)html+=`<div class="jk-flex">${modern(raw)&&!d?b('confirm','','Подтвердить раздачу','jk-primary'):''}${b('reset','','Сбросить раздачу')}${d?`<label>Игрок <select data-jk-owner="${ch}">${opts(P.map(q=>[q,q]),p)}</select></label>`:''}</div>`;
 }
 if(!d)html+=`<p>${raw?'Эти карты не влияют на гонки, достижения и XP. '+(!modern(raw)?'Старую раздачу можно сбросить.':''):started(ch)?'Чемпионат идёт без карт.':'Раздача доступна администратору перед драфтом.'}</p>`;
 if(d)html+=`<p>Старт · ${d.count}　После каждой трети · ${d.extra}　Одна основная карта на гонку. Защита сверх лимита. Сыграйте карты и ответьте на атаки до ввода первого времени или НФ.</p>`;
 html+='<div class="jk-flex jk-nav">'+Object.entries({hand:'Мои карты',hits:'Атаки на меня',log:'Журнал',catalog:'Каталог'}).map(([k,l])=>b('section',k,l,t===k?'jk-primary':'')).join('')+'</div>';
 if(t==='catalog'){
  const f=filter[ch]??-1;
  html+='<div class="jk-flex">'+['Все',...jokerRarity].map((s,n)=>b('filter',n-1,s+(n?' · '+odds[n-1]+'%':''),n-1===f?'on':'')).join('')+'</div><p>Шансы для доступных редкостей. Каждый вид мифической карты выпадает один раз за чемпионат.</p><div class="jk-grid">'+ids.filter(k=>f<0||rar(k)===f).map(k=>tile(k)).join('')+'</div>';
 }else if(d&&t==='log')html+=journal(d);
 else if(d?.hands[p])html+=t==='hits'?attacks(d,p,true):hand(d,p);
 else if(t==='hand'&&modern(raw)&&!raw.official)for(const q of Object.keys(raw.initial))if(q===me||admin)html+='<h3>'+e(q)+'</h3><div class="jk-grid">'+raw.initial[q].map(k=>tile(k,'Пробная')).join('')+'</div>';
 return html+'</section>'
}


function inbox(p){
 const out=[];
 for(const ch of [5,6]){
  const d=live(ch);if(!d?.hands[p]||ch===6&&!adm())continue;
  for(const x of d.events){
   if(x.void||x.invalid||x.enabled===false)continue;
   if(x.aim.includes(p)||x.gifts?.[p]||x.type==='outcome'&&x.p===p||x.type==='play'&&x.p!==p&&[0,24,34].includes(key(x)))out.push({type:'joker',id:'jk.'+d.id+'.'+x.id,at:x.at,p,x,ch,r:colors[rar(x.k)||0]});
  }
 }
 return out
}
function notification(v,personal,seen){
 const {x,p,ch}=v,d=live(ch);
 const tx=x.type==='wave'?x.gifts[p].map(name).join(' · '):x.source!=null?'Ответ на «'+name(x.source)+'»':x.gifts?.[p]?x.gifts[p].map(name).join(' · '):x.type==='outcome'?x.phrase:message(x);
 return `<article class="ah-event ${v.r} ${personal&&!seen?'unread':''}"><span class="ah-icon">♠</span><div><small>Чемпионат ${ch} · ${posText(x)} · ${e(pairText(x))}</small><b>${e(desc(x))}</b><p>${e(tx)} ${e(status(x,p))}</p>${x.tune?'<p>Тюнинг · '+e(x.tune)+'</p>':''}${personal&&d&&response(d,x,p)?reactions(d,x,p):''}</div>${personal&&!seen?'<button class="btn" data-ah-read="'+e(v.id)+'">Прочитано</button>':''}</article>`
}
function raceHTML(r,i){
 const d=live(5);if(!d)return '';
 const xs=at(d,i),s=score(r),currentRace=i===current(5);
 if(!xs.length&&!currentRace)return '';
 const fmt=t=>t===null?'НФ':Math.floor(t/60000)+':'+String(Math.floor(t/1000)%60).padStart(2,'0')+','+String(t%1000).padStart(3,'0');
 return `<aside class="jk-effects"><div class="jk-flex"><b>Джокеры · ${xs.length}</b>${currentRace?'<button class="btn" data-a="tab" data-k="j">Мои карты →</button>':''}</div>
 ${xs.map(x=>'<small>'+e(pairText(x))+' · '+e(desc(x))+' '+e(x.track||'')+'</small>').join('')}
 ${!xs.length?'':participants(r).sort((p,q)=>(s?.order[p]??99)-(s?.order[q]??99)).map(p=>{
  const v=perPlayer(r,p),notes=v.notes.join(' · ');
  const tune=xs.find(x=>x.tune&&key(x)===6&&(x.p===p||x.aim.includes(p))&&affected(x).length);
  return `<div><b>${e(p)}</b> ${v.sum?'PI '+(v.sum>0?'+':'')+v.sum+' · максимум '+v.max+' ':''}${e(notes)} ${tune&&(p===me||adm())?' · Тюнинг '+e(tune.tune):''}
  ${s?`<details><summary>${s.order[p]?'№'+s.order[p]:'НФ'} · ${fmt(s.raw[p])} ${s.t[p]!==s.raw[p]?' → '+fmt(s.t[p]):''} · ${s.gross[p]-penalty(r,p)} очк.</summary>База ${s.base[p]} · после налога ${s.tax[p]} · бонус +${s.bonus[p]} · ×${s.mult[p]} · коррекция штрафов ${s.credit[p]} · за гонку ${s.gross[p]} · штраф −${penalty(r,p)}</details>`:''}</div>`
 }).join('')}</aside>`
}
function facts(d,p){
 const values={};
 const ok=(a,b=true)=>{if(b)values['joker_'+a]=1};
 for(const x of acts(d,p)){
  if(!active(x))continue;
  if(x.type==='reaction'){ok('immunity',x.k===1);ok('annul',x.k===2&&rar(x.source)===3);ok('reverse',x.k===25)}
  if(d.ch!==5||x.i<0||x.type!=='play')continue;
  const r=S.races[x.i],v=score(r);if(!v)continue;
  const win=v.winner===p,k=key(x);
  ok('allin',win&&k===7);ok('allin_dnf',v.t[p]===null&&k===7);ok('pi',win&&k===29);
  if(x.car&&r.cars?.[p]===x.car&&affected(x).includes(x.aim[0])){
   ok('theft',win&&k===6);ok('rent',win&&k===5);
   ok('beatowner',k===6&&v.t[p]!=null&&(v.t[x.aim[0]]===null||v.t[p]<v.t[x.aim[0]]))
  }
 }
 if(d.ch===5)for(const [i,r] of S.races.entries()){
  const xs=at(d,i).filter(attack);
  ok('target3',xs.filter(x=>x.aim.includes(p)).length>=3);
  ok('spite',xs.filter(x=>against(x,p)).length>=2&&score(r)?.winner===p)
 }
 values.joker_lost3=d.loss?.[p]||0;return values
}
// Concurrent independent main plays are commutative. Never splice projections of hands.
function merge(base,left,right,equal){
 if(![base,left,right].every(modern)||!base.official||base.id!==left.id||base.id!==right.id)return null;
 const n=base.events.length;
 if(![left,right].every(d=>equal(d.initial,base.initial)&&equal(d.events.slice(0,n),base.events)))return null;
 const L=left.events.slice(n),R=right.events.slice(n),all=[...L,...R];
 const simple=[4,5,6,7,9,11,20,21,26,27,28,29,30,31,32,33,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52];
 if(!L.length||!R.length||!all.every(x=>x.type==='play'&&x.i>=0&&x.i===all[0].i&&simple.includes(x.k)&&!x.parent&&active(x)))return null;
 if(new Set(all.map(x=>x.p)).size!==all.length)return null;
 const merged=clone(right);merged.events.push(...clone(L));rebuild(merged);
 return merged.events.some(x=>x.invalid)?null:merged
}
function uncertain(d,i,N){
 if(!d)return false;
 if(d.extra&&[1,2].some(n=>Math.ceil(N*n/3)<N&&i+1<Math.ceil(N*n/3)))return true;
 const risk=[7,12,16,20,23,39,40,41,42,44,47,48,49,50,53];
 return Object.values(d.hands).flat().some(k=>risk.includes(k))||plays(d).some(x=>x.i>i&&risk.includes(key(x)))
}
const stamp=d=>[phase(d.ch),current(d.ch),Object.keys(state(d.ch).picks||{}).length,d.events.at(-1)?.id].join('|');
document.addEventListener('change',ev=>{
 const el=ev.target;if(el.dataset?.jkOwner){who[+el.dataset.jkOwner]=el.value;opened=null;render();return}
 if(!el.matches?.('[data-jk-child],[data-param="to"]'))return;
 const f=el.closest('.jk-form');if(!f)return;
 if(el.dataset.jkChild!==undefined){el.closest('fieldset').querySelector('[data-nested]').innerHTML=el.value?fields(live(+f.dataset.ch),f.dataset.owner,+el.value):'';return}
 const area=el.closest('fieldset')||f,ch=+f.dataset.ch,d=live(ch),r=races(ch)[current(ch)];
 if(!d||!r)return;
 const k=+(area.querySelector('[data-jk-child]')?.value??opened?.k),as=k===12?key(copyable(d,f.dataset.owner)||{}):k;
 const cars=as===5?owned(ch,el.value):CARS.filter(perPlayer(r,el.value).allowed);
 const car=area.querySelector('[data-param="car"]'),brand=area.querySelector('[data-param="brand"]');
 if(car){
  car.value='';let list=area.querySelector('datalist[data-choice-list]');
  if(!list){list=document.createElement('datalist');list.id=uid();list.dataset.choiceList='';area.append(list)}
  list.innerHTML=cars.map(c=>'<option value="'+e(carName(c))+'">').join('');car.setAttribute('list',list.id)
 }
 if(brand)brand.innerHTML='<option value="">Выберите…</option>'+opts([...new Set(cars.map(c=>c[0]))].sort().map(n=>[n,n]));
});
document.addEventListener('click',ev=>{
 const b=ev.target.closest?.('[data-jk]');if(!b||!me)return;
 const {jk:a,p,k:raw,event:id,deal}=b.dataset,ch=+b.dataset.ch,k=+raw,d=get(ch);
 if(![5,6].includes(ch)||ch===6&&!adm()||!adm()&&p!==me)return;
 if((d?.id||'')!==deal)return notify('Раздача изменилась. Откройте карты ещё раз.');
 if(['section','filter','open','close'].includes(a)){
  opened=null;if(a==='section')section[ch]=raw;if(a==='filter')filter[ch]=k;
  if(a==='open'&&d&&!can(d,p,k))opened={d:d.id,p,k,stamp:stamp(d)};
  render();if(opened)document.querySelector('.jk-form')?.scrollIntoView({block:'center'});return
 }
 if(a==='reset'&&(!adm()||!confirm('Отменить раздачу, все её эффекты и награды? Результаты пересчитаются, введённые времена сохранятся.')))return;
 if(a==='confirm'&&(!adm()||!confirm('Зачесть эту раздачу? Она повлияет на достижения участников.')))return;
 const res=transact(ch,d=>{
  if(['reset','trial','confirm'].includes(a)){dealAction(ch,a,Number(document.getElementById('jk-count')?.value),Number(document.getElementById('jk-extra')?.value));section[ch]='hand'}
  else{
   check(live(ch)&&d.hands[p],'Игрок не участвует в раздаче.');
   if(a==='react')reaction(d,p,id,raw===''?null:k);
   if(a==='play'){check(stamp(d)===id,'Ситуация изменилась. Выберите карту ещё раз.');play(d,p,k,collect(b.closest('.jk-form')))}
   if(a==='choose'){
    const x=d.events.find(y=>y.id===id&&y.p===p&&active(y)&&y.options&&!Number.isInteger(y.selected));
    check(x&&x.options[k]!=null,'Карта уже выбрана.');x.selected=k;if(rar(x.options[k])===4)d.reserved.push(x.options[k]);rebuild(d)
   }
  }
  opened=null;return true
 });
 if(res&&a!=='reset'&&!(a==='react'&&raw===''))window.fzSound?.(['confirm','trial'].includes(a)?'jokerDeal':a==='react'?'jokerReply':'joker'+(rar(k)||0))
});
return {merge,view,score,perPlayer,raceHTML,inbox,notification,queue,blocker,auto,modern,live,facts,uncertain,dealAction,play,reaction,rebuild,can,draw,tracks,transact,carName,getCar};
})();
window.JX=JX;
function jokerCatalog(ch=5){return JX.view(ch)}
function jokerPendingAny(ch){return !!JX.blocker(ch)}

