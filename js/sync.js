/* Синхронизация с Supabase: опрос раз в 4 с, слияние одновременных правок */
const SB_URL='https://sxjrldbxqrgszhmpzrak.supabase.co/rest/v1/app_state?id=eq.main',
SB_KEY='sb_publishable_FlcsmTdHbSu0laI_kZPlTQ_vAObuZba',
SB_H={apikey:SB_KEY,'Content-Type':'application/json'};
let sRev=-1,sBase=null,sDirty=false,sBusy=false,sTm=0,sOk=null,sConflict=false,sJokerConflict=false,sStorage=true,sRedraw=false;
const sJ=JSON.stringify,sClone=x=>JSON.parse(sJ(x)),isO=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
function sEq(a,b){
 if(a===b)return true;
 if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;
 const k=Object.keys(a);
 return k.length===Object.keys(b).length&&k.every(x=>Object.hasOwn(b,x)&&sEq(a[x],b[x]));
}
const pendingKey='nc5.pending.v1';
try{
 const old=JSON.parse(localStorage.getItem(pendingKey));
 if(isO(old?.base)&&Array.isArray(old.local?.players)){
  S=old.local;sBase=old.base;sDirty=true;migrate();
 }
}catch(_){sStorage=false}
if(!sBase)sBase=sClone(S);
function sRemember(){
 try{
  if(sDirty)localStorage.setItem(pendingKey,sJ({base:sBase,local:S}));
  else localStorage.removeItem(pendingKey);
  localStorage.setItem('nc5',sJ(S));sStorage=true;
 }catch(_){sStorage=false}
}
// If both clients changed the same field, keep the accepted server value and warn.
function sMerge(b,l,r,path=''){
 if(sEq(l,b)||sEq(l,r))return r;
 if(sEq(r,b))return l;
 if(/^jokerDeals[.][56]$/.test(path)){
  const together=window.JX?.merge(b,l,r,sEq);if(together)return together;
  sConflict=true;return r
 }
 // A verdict is indivisible. Different incident IDs still merge independently.
 if(/\.incidents\.[^.]+$/.test(path)){sConflict=true;return r}
 if(isO(l)&&isO(r)){
  const keys=new Set([...Object.keys(r),...Object.keys(l)]);
  const pairs=[];
  for(const k of keys){
   const v=sMerge(b?.[k],l[k],r[k],path?path+'.'+k:k);
   if(v!==undefined)pairs.push([k,v]);
  }
  return Object.fromEntries(pairs)
 }
 if(Array.isArray(l)&&Array.isArray(r)){
  if(path==='tk.races'){
   const key=x=>x.rid?'id:'+x.rid:('id:'+(TKR.find(d=>d.n===x.n)?.id||'name:'+x.n));
   const keyed=a=>new Map((a||[]).map(x=>[key(x),x]));
   const B=keyed(b),L=keyed(l),R=keyed(r);
   if(L.size===l.length&&R.size===r.length&&B.size===(b?.length||0)){
    return Array.from(new Set([...R.keys(),...L.keys()]),k=>sMerge(B.get(k),L.get(k),R.get(k),path+'.'+k)).filter(x=>x!==undefined)
   }
  }else if(Array.isArray(b)&&l.length===b.length&&r.length===b.length){
   // Never splice results into a different schedule or a different player.
   const identity=x=>path==='players'?x.n:[x.track,x.d,x.c,x.lanes];
   if(!['races','mw.races','players'].includes(path)||b.every((x,i)=>sEq(identity(x),identity(l[i]))&&sEq(identity(x),identity(r[i]))))
    return b.map((x,i)=>sMerge(x,l[i],r[i],path+'.'+i));
  }else if(path==='players'&&Array.isArray(b)&&l.length>=b.length&&r.length>=b.length&&b.every((x,i)=>x.n===l[i].n&&x.n===r[i].n)){
   const extra=l.slice(b.length).filter(x=>!r.some(y=>x.n===y.n));
   return b.map((x,i)=>sMerge(x,l[i],r[i],path+'.'+i)).concat(r.slice(b.length),extra);
  }
 }
 if(!/^ach(Completed|ResultKeys|Events)?\./.test(path))sConflict=true;
 return r
}
function sSt(s){
 sOk=s;let el=document.getElementById('sy');
 if(!el){
  el=document.createElement('div');el.id='sy';el.setAttribute('role','status');
  el.style.cssText='position:fixed;left:10px;bottom:8px;z-index:1100;font-size:11px;max-width:90vw;padding:4px 7px;border-radius:6px;background:#101626ed;color:#cfd3e6';
  el.onclick=()=>{sConflict=sJokerConflict=false;sSt(sOk)};document.body.appendChild(el)
 }
 el.textContent=(s===1?'☁ синхронизировано':s===2?'☁ сохранение…':sDirty?'⚠ нет связи · ожидает отправки':'⚠ нет связи с облаком')+
 (!sStorage?' · локальная копия не сохранена':'')+(sJokerConflict?' · Ход с джокером не принят. Проверьте руку и журнал. ×':sConflict?' · Совпали правки. Проверьте данные сервера. ×':'');
 el.style.pointerEvents=sConflict?'auto':'none';
}
async function sFetch(u,o){
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),12000);
 try{const r=await fetch(u,{...o,signal:ctrl.signal,cache:'no-store'});if(!r.ok)throw new Error(r.status);return await r.json()}
 finally{clearTimeout(timer)}
}
const sGet=async sel=>(await sFetch(SB_URL+'&select='+sel,{headers:SB_H}))[0];
const sEditing=()=>/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName);
function sRefresh(){
 if(sEditing()){sRedraw=true;window.achProcess?.();return}
 sRedraw=false;if(window.JX?.refresh)JX.refresh();else render()
}
function sTrack(to,from){
 for(const k of ['track','d','c','lanes','km','code','laps'])if(k in from)to[k]=sClone(from[k]);else delete to[k]
}
async function sApply(){
 const first=sRev<0,r=await sGet('rev,data');
 if(!Number.isSafeInteger(r?.rev)||r.rev<sRev)throw Error('Нет актуальной версии main');
 if(r.data==null||isO(r.data)&&!Object.keys(r.data).length){
  if(!first)throw Error('Облачная запись пуста');
  sRev=r.rev;sDirty=true;sRemember();return
 }
 if(!Array.isArray(r.data.players))throw Error('Некорректное состояние');
 let local=r.data;
 if(sDirty){
  const base=sBase?.jokerDeals?.[5],pending=S.jokerDeals?.[5],accepted=r.data.jokerDeals?.[5];
  const same=window.JX?.modern(base)&&base.official&&pending?.id===base.id;
  const changes=same?pending.events.slice(base.events.length):[];
  // A swap touches two positions, including when canceled by Veto or Blackout.
  const trackEdits=[...changes,...(same?base.events.filter((x,i)=>x.previous&&!sEq(pending.events[i],x)):[])].filter(x=>x.previous);
  const affected=new Set(trackEdits.flatMap(x=>x.otherBefore?[x.i,x.other]:[x.i]));
  const trackConflict=[...affected].some(i=>{
   const before=sBase.races?.[i],remote=r.data.races?.[i];
   return !before||!remote||['track','d','c','lanes','km','code','laps','times','fin'].some(k=>!sEq(before[k],remote[k])&&!sEq(S.races?.[i]?.[k],remote[k]))
  });
  const stale=trackConflict||changes.some(x=>x.i>=0&&['play','reaction','accept'].includes(x.type)&&
    (!r.data.races?.[x.i]||!sEq(r.data.races[x.i].times,sBase.races?.[x.i]?.times)&&Object.values(r.data.races[x.i].times||{}).some(v=>ms(v)!==undefined)));
  const collision=same&&!sEq(base,pending)&&!sEq(base,accepted)&&!sEq(pending,accepted);
  if(collision||stale){
   const outcome=stale?null:JX.replay(base,pending,accepted,sEq,r.data);
   const localCopy=sClone(S);
   localCopy.jokerDeals[5]=base;
   // Remove speculative track edits before merging unrelated times/penalties.
   for(const i of affected)if(localCopy.races[i]&&sBase.races[i])sTrack(localCopy.races[i],sBase.races[i]);
   local=sClone(sMerge(sBase,localCopy,r.data));
   if(outcome){
    (local.jokerDeals||={})[5]=outcome.deal;
    for(const i of outcome.touched)if(local.races[i])sTrack(local.races[i],outcome.rows[i])
   }else if(changes.some(x=>['play','reaction','accept'].includes(x.type))||!changes.length){
    sConflict=true;sJokerConflict=true
   }
  }else local=sClone(sMerge(sBase,S,r.data));
 }
 S=sClone(local);sBase=r.data;sRev=r.rev;migrate();
 sDirty=sDirty&&!sEq(S,sBase);
 sRemember();liveCheck(S.live,first);sRefresh()
}
async function sPush(){
 for(let i=0;i<4&&sDirty;i++){
  const snap=sClone(S),rev=sRev+1;
  const a=await sFetch(SB_URL+'&rev=eq.'+sRev+'&select=rev',{method:'PATCH',headers:{...SB_H,Prefer:'return=representation'},body:sJ({data:snap,rev,updated_at:new Date().toISOString()})});
  if(!Array.isArray(a)||a.length>1||a.length&&a[0].rev!==rev)throw Error('Нет подтверждения записи');
  if(!a.length){await sApply();continue}
  sRev=rev;sBase=snap;sDirty=!sEq(S,snap);sRemember()
 }
}
// Run each interactive joker action against a private snapshot. Only a successful
// revision-checked write may publish the result or trigger a local success cue.
let jokerSending=false;
window.commitJoker=async function(change){
 if(jokerSending)throw Error('Предыдущий ход ещё сохраняется.');
 jokerSending=true;
 let owned=false;
 try{
  while(sBusy)await new Promise(resolve=>setTimeout(resolve,40));
  sBusy=owned=true;
  if(sRev<0)try{await sApply()}catch(_){sSt(0);throw Error("Сначала подключитесь к чемпионату. Ход не отправлен.")}
  for(let attempt=0;attempt<5;attempt++){
   if(sDirty)try{await sPush()}catch(_){sSt(0);throw Error("Не удалось сохранить предыдущие изменения. Ход не отправлен.")}
   if(sDirty)break;
   const before=S,rev=sRev+1;
   let result,next;
   try{
    S=sClone(before);
    result=change();
    next=S
   }finally{S=before}
   const body=sJ({data:next,rev,updated_at:new Date().toISOString()});
   sSt(2);
   let rows;
   try{
    rows=await sFetch(SB_URL+'&rev=eq.'+sRev+'&select=rev',{method:'PATCH',headers:{...SB_H,Prefer:'return=representation'},body});
    if(!Array.isArray(rows)||rows.length>1||rows.length&&rows[0].rev!==rev)throw Error('revision');
   }catch(_){
    // Never resubmit a possibly committed draw, reaction or reset.
    try{
     await sApply();sSt(sDirty?2:1);
     if(sRev>=rev&&sEq(sBase.jokerDeals,next.jokerDeals))return result
    }catch(_){sSt(0)}
    throw Error('Нет подтверждения хода. Проверьте связь, руку и журнал перед повтором.')
   }
   if(!rows.length){
    try{await sApply();sSt(sDirty?2:1)}catch(_){sSt(0);throw Error("Не удалось обновить гонку. Ход не принят.")}
    continue
   }
   // Keep independent edits (e.g. a time entered during the request).
   const accepted=JSON.parse(body).data;
   const updated=sDirty?sMerge(sBase,S,accepted):accepted;
   sBase=accepted;sRev=rev;S=sClone(updated);sDirty=!sEq(S,sBase);
   sRemember();sSt(sDirty?2:1);
   return result
  }
  throw Error('Другие игроки изменили данные. Проверьте гонку и повторите ход.')
 }finally{
  if(owned){sBusy=false;if(sDirty)setTimeout(sPoll,0)}
  jokerSending=false
 }
};

async function sPoll(){
 if(sBusy)return;sBusy=true;
 try{
  if(sRedraw&&!sEditing())sRefresh();
  if(sRev<0)await sApply();
  else if(!sDirty){
   const r=await sGet('rev');
   if(!Number.isSafeInteger(r?.rev))throw Error('Нет версии main');
   if(r.rev!==sRev&&!sEditing())await sApply();
   else if(r.rev!==sRev&&me&&view==='champ'){const q=await sGet('l:data->live');if(q?.l)liveCheck(q.l,false)}
  }
  if(sDirty){sSt(2);await sPush()}
  sSt(sDirty?2:1)
 }catch(e){sSt(0)}
 finally{sBusy=false}
}
window.syncKick=()=>{
 sDirty=sBusy||!sEq(S,sBase);sRemember();
 if(sDirty){sSt(2);clearTimeout(sTm);sTm=setTimeout(sPoll,400)}
};
setInterval(()=>{if(!document.hidden||sDirty)sPoll()},2000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden||sDirty)sPoll()});
window.addEventListener('online',sPoll);
sPoll();
