/* Derived stage scoring and administrator penalties. */
function penalty(r,p){const v=Number(r?.penalties?.[p]);return Number.isSafeInteger(v)&&v>0?v:0}
function tkStage(r){
 const P=TPN(),rec=TK().races[tkIdx(r)],hool=r.id===3;
 const tm=hool?Object.fromEntries(P.map(p=>[p,TK().hooligansRuns?.[p]?.tm?.[p]])):rec.tm||{};
 const t={},places={},gross={},net={};
 for(const p of P){
  const v=ms(tm[p]);
  if(v!==undefined&&(!hool||v!==null))t[p]=v;
 }
 const complete=P.length>=2&&P.every(p=>Object.hasOwn(t,p));
 const fin=P.filter(p=>t[p]!=null).sort((a,b)=>t[a]-t[b]);
 // Предварительные очки видны в строке ввода. Общий зачёт учитывает только закрытые этапы.
 for(const p of P){
  if(t[p]===null){gross[p]=0;places[p]=null}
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
function penaltyRows(ch){if(ch===5)return S.races.map((r,i)=>({r,key:i,name:'#'+(i+1)+' '+r.d+(r.track?' · '+r.track:''),players:Object.keys(r.lanes||{})}));if(ch===6)return (mwState().races||[]).map((r,i)=>({r,key:i,name:'#'+(i+1)+' '+(r.d||r.n||'Гонка'),players:Object.keys(r.lanes||{})}));tkEnsure();return TKR.map(d=>({r:TK().races[tkIdx(d)],key:d.id,name:d.n,players:TPN()}))}
function penaltyView(ch){if(!adm())return '';const rows=penaltyRows(ch);return '<h2>Штрафы</h2><p class="mut">Введите количество снимаемых очков. 0 — отмена штрафа. Сохраняется автоматически.</p>'+(!rows.length?'<div class="card">Расписание гонок пока не создано.</div>':rows.map(({r,key,name,players})=>`<div class="card"><b>${e(name)}</b>${players.map(p=>`<div class="row" style="margin-top:6px"><span class="sp">${e(p)}</span><span class="mut">−</span><input type="number" min="0" step="1" inputmode="numeric" style="width:84px" data-penalty="${ch}|${key}" data-player="${e(p)}" value="${penalty(r,p)}" aria-label="Штраф ${e(p)}"></div>`).join('')}</div>`).join(''))}
document.addEventListener('change',ev=>{const el=ev.target;if(!el.matches('[data-penalty]'))return;ev.stopImmediatePropagation();if(!adm())return;const [ch,key]=el.dataset.penalty.split('|').map(Number),row=penaltyRows(ch).find(x=>x.key===key),p=el.dataset.player,v=Number(el.value);if(!row||!row.players.includes(p)||!Number.isSafeInteger(v)||v<0){notify('Введите целое неотрицательное число');render();return}row.r.penalties=row.r.penalties||{};row.r.penalties[p]=v;save();render()},true);

function penaltyTotals(ch,players){const rows=penaltyRows(ch);return Object.fromEntries(players.map(p=>[p,rows.reduce((a,x)=>a+(x.players.includes(p)?penalty(x.r,p):0),0)]))}
function penaltySummary(players,tot,pen){if(!players.some(p=>pen[p]>0))return "";return `<div class="card tbl"><table><tr><th>Игрок</th><th>Очки</th><th>Штрафы</th><th>Итого</th></tr>${players.map(p=>`<tr><td>${e(p)}</td><td>${tot[p]+pen[p]}</td><td>${pen[p]?"−"+pen[p]:"—"}</td><td><b>${tot[p]}</b></td></tr>`).join("")}</table></div>`}
