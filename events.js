/* Обработчики кликов/изменений/наведения */
document.addEventListener('keydown',ev=>{if(ev.key=='Enter'&&ev.target.id=='cd')document.querySelector('[data-a=in]').click()});
document.addEventListener('keydown',ev=>{const b=ev.target.closest&&ev.target.closest('.plate[role=button], .board-plate[role=button]');if(b&&(ev.key==='Enter'||ev.key===' ')){ev.preventDefault();b.click()}});
window.addEventListener('error',x=>{alert('Ошибка: '+x.message)});
document.addEventListener('click',ev=>{const el=ev.target.closest('[data-a]');if(!el)return;const a=el.dataset.a;
if(a==='garage-cars'){ev.preventDefault();ev.stopPropagation();const scope=JSON.parse(el.dataset.scope||'{}');cf={so:'4',dir:'-1',cl:el.dataset.k||'',...scope};ciOpen=-1;pop='cars';mo=false;popR();return}
if(a==='garage-clear'){cf={so:'4',dir:'-1'};render();return}
if(a==='sound-settings'){soundPanel();return}
if(a=='in'){const c=document.getElementById('cd').value.replace(/\s/g,'');const p=S.players.find(p=>p.c==c);me=c.toUpperCase()==S.admin?'@admin':p?p.n:null;if(!me)return alert('Код не найден');workshopLoginTransition();view='home';tab='t';mo=false;pop=null;try{localStorage.setItem('nc5me',me)}catch(x){}}
if(a=='out'){pgQuery='';pgEdit=null;me=null;view='home';tab='t';pend=null;mo=false;pop=null;try{localStorage.removeItem('nc5me')}catch(x){}}
if(['start','rd','rr','reset','yes','gen'].includes(a)&&!adm())return;
if((a==='rd'||a==='rr')&&JX.live(5))return notify('Сначала сбросьте официальную раздачу в разделе «Джокеры».');
if(a==='gen'&&S.races.length)return;
if(a==='start'&&S.order.length)return;
if(a.startsWith('mw-')){if(!adm())return;mwAct(a,el)}
if(a=='tab')tab=el.dataset.k;
if(a=='start'&&jokerPendingAny(5))return alert(JX.blocker(5));
if(a=='start'){S.order=dord().slice();S.picks={}}
if(a=='pick'){const c=turn();if(c&&(adm()||c===me)&&TM(el.dataset.k)&&!S.picks[el.dataset.k]){S.picks[el.dataset.k]=c}}
if(a=='rr'||a=='rd'||a=='reset'){pend=a;render();scrollTo(0,0);return}
if(a=='no')pend=null;
if(a=='yes'){if(pend=='rr')S.races=[];if(pend=='rd'){S.order=[];S.picks={};S.races=[]}if(pend=='reset'){S=init();migrate()}pend=null}
if(a=='spin'){spin2(+el.dataset.i,el.dataset.k||'t');return}
if(a=='cl'){const o=document.getElementById('ov');if(o)o.remove()}
if(a=='up'||a=='dn'){const L=dord(),i=+el.dataset.i,j=a=='up'?i-1:i+1;if(L[j]){[L[i],L[j]]=[L[j],L[i]];S.dorder=L}}
if(a=='shuf')S.dorder=dord().sort(()=>Math.random()-.5);
if(a=='v'){const k=el.dataset.k;if(k==='champ6'&&!adm())return;if(view!=k){wipe();setTimeout(()=>{view=k;mo=false;render()},420);return}view=k;mo=false}
if(a=='mn')mo=!mo;if(a=='pop'){if(el.dataset.k==='ach'){window.achHubTab='mine';window.achDetailId=null;window.achLockedOpen=false;window.achPlayer=me;window.achEra='current';window.achHubResetFilters?.()}if(el.dataset.k==='cars')cf={so:'4',dir:'-1'};pop=el.dataset.k;mo=false}if(a=='pc')pop=null;
if(a=='tkt')tkTab=el.dataset.k;if(a=='tkadd'){const n=document.getElementById('tkn').value.trim();if(n)TK().races.push({n,t:document.getElementById('tkt').value,l:document.getElementById('tkl').value,code:document.getElementById('tkc').value.trim(),p:{}})}
if(a=='tkdel')TK().races.splice(+el.dataset.i,1);
if(a==='gen'){
 const n=Number(document.getElementById('nr').value);
 if(!Number.isInteger(n)||n<1||n>60)return alert('Укажите от 1 до 60 гонок целым числом.');
 if(!Object.keys(S.picks).length)return alert('Сначала проведите драфт');
 if(!prepareSchedule(n))return;
 S.nr=n
}
if(a=='addp'){const n=document.getElementById('np').value.trim();if(n){if(S.players.some(p=>p.n.toLowerCase()===n.toLowerCase()))alert('Игрок с таким именем уже есть');else S.players.push({n,c:code()})}}
if(window.tkAct)tkAct(a,el);
if(a!='wgdel')wgDel=null;if(a.slice(0,2)=='wg')wgAct(a,el);if(a=='ci'){const k=+el.dataset.k;ciOpen=ciOpen===k?-1:k}if(a=='cisave'&&me){const tr=el.closest('tr'),c=CARS[+el.dataset.k];if(tr&&c){S.cs=S.cs||{};const o=S.cs[c[1]+' '+c[2]]=S.cs[c[1]+' '+c[2]]||{};tr.querySelectorAll('[data-ci]').forEach(i=>{o[i.dataset.ci.split('|')[1]]=i.value.trim()});ciOpen=-1;notify('Сохранено')}}
if(!['in','out','tab','v','mn','pop','pc','tkt','ci','cl','no','tkheat','tkcopy','tkgear','tkgc','chr','chc','chprev','chnext','mw-tab'].includes(a))save();
render()});

document.addEventListener('mouseover',ev=>{const t=ev.target,m=t.closest&&t.closest('[data-hl]'),c=t.closest&&t.closest('#map')&&t.dataset&&t.dataset.c,tp=document.getElementById('tip');
if(m){hl(m.dataset.hl.split(','));tp.textContent=''}else if(c){hl([c]);tp.textContent=CN[c]}else{hl([]);tp.textContent=''}});
document.addEventListener('change',ev=>{const el=ev.target;
if(el.disabled||!el.matches?.('[data-cpart],[data-sp],[data-wgn],[data-wgs],[data-wgx],[data-wgk],[data-wgtrack],[data-wglaps],[data-wr],[data-wm],[data-ci],[data-tkpool],[data-tkpi],[data-tktrack],[data-tktune],[data-tkpg],[data-tkf],[data-car],[data-tkc],[data-tkm],[data-tk],[data-sn],[data-code],[data-cf],#nr,[data-c],[data-tr],[data-cp],[data-cc]'))return;
if(el.matches('[data-tkm]')&&!tkCanEditTime(el.dataset.p))return;
if(el.matches('[data-c],[data-car],[data-tkc]')&&(!me||!adm()&&me!==el.dataset.p))return;
if((el.matches('[data-c],[data-tkm],[data-wm]')||el.dataset.wr?.endsWith('|v')&&WT[el.dataset.wr.split('|')[1]]==='time')&&el.value.trim()&&ms(el.value)===undefined){notify('Проверьте время');render();return}
if(['cd','tkn','tkt','tkl','tkc','np','chsel'].includes(el.id)||/^(wg[pc]|tkassign)_/.test(el.id))return;
if(el.dataset.cpart){const[k,i]=el.dataset.cpart.split('|'),pl=S.players[+i];if(pl){if(k==='c'&&(JX.live(5)||JX.live(6))){el.checked=!!S.cp?.[pl.n];return notify('Для изменения состава сначала сбросьте раздачу.')}const o=k=='c'?(S.cp=S.cp||{}):(S.tp=S.tp||{});o[pl.n]=el.checked?1:0;if(k=='c')S.dorder=dord()}save();if(!ev.rtDefer)render();return}
if(el.dataset.sp){S.sp=el.value;save();if(!ev.rtDefer)render();return}
if(el.dataset.wgn){const g=(S.wg||{})[el.dataset.wgn];if(g&&adm())g.n=el.value.trim()||g.n;save();return}
if(el.dataset.wgs){const g=S.wg[el.dataset.wgs];g.sn=el.checked?1:0;save();if(!ev.rtDefer)render();return}
if(el.dataset.wgx){const[id,d]=el.dataset.wgx.split('|'),g=S.wg[id];g.ex=g.ex||[];const k=g.ex.indexOf(+d);if(el.checked){if(k>=0)g.ex.splice(k,1)}else if(k<0)g.ex.push(+d);save();return}
if(el.dataset.wgk){const g=S.wg[el.dataset.wgk];g.k=Math.max(1,Math.min(16,+el.value||1));save();if(!ev.rtDefer)render();return}
if(el.dataset.wgtrack||el.dataset.wglaps){const isTrack=!!el.dataset.wgtrack,[id,d]=(el.dataset.wgtrack||el.dataset.wglaps).split('|'),g=(S.wg||{})[id];if(!g||!me)return;g.rc=g.rc||{};const r=g.rc[d]=g.rc[d]||{};if(isTrack){const dd=wgTrackDisc(+d);if(el.value&&!trackPool(dd).some(x=>x.n===el.value))return;r.track=el.value}else{const n=Number(el.value);r.laps=Number.isInteger(n)&&n>0&&n<=999?n:0}save();if(!ev.rtDefer)render();return}
if(el.dataset.wr){const[id,d,pi,f]=el.dataset.wr.split('|'),g=S.wg[id];if(!g||!me)return;const p=g.pl[+pi];g.rc=g.rc||{};const r=g.rc[d]=g.rc[d]||{},m=r[f]=r[f]||{};m[p]=el.value.trim();save();if(!ev.rtDefer)render();return}
if(el.dataset.wm){const[id,i,sd]=el.dataset.wm.split('|'),g=S.wg[id];if(!g||!me)return;g.rc=g.rc||{};const r=g.rc[7]=g.rc[7]||{};r.m=r.m||{};(r.m[i]=r.m[i]||{})[sd]=el.value.trim();save();if(!ev.rtDefer)render();return}
if(el.dataset.ci!==undefined&&me){const[k,f]=el.dataset.ci.split('|'),c=CARS[+k],K=c[1]+' '+c[2];S.cs=S.cs||{};const o=S.cs[K]=S.cs[K]||{};o[f]=el.value.trim();save();return}
if(el.dataset.tkpool!==undefined){const r=TKR.find(x=>String(x.id)===el.dataset.tkpool),ix=Number(el.value);if(r&&tkCanTune()&&Number.isInteger(ix)&&CARS[ix]){const pg=tkPg()[r.id]||(tkPg()[r.id]={}),c=CARS[ix],k='pool_'+r.id+'_'+ix;pg.poolCars=pg.poolCars||[];if(!pg.poolCars.some(x=>x.k===k))pg.poolCars.push({k,n:c[0]+' '+c[1]+' '+c[2],who:c[2],pi:+c[4]});save();render()}return}
if(el.dataset.tkpi!==undefined){const[id,k]=el.dataset.tkpi.split('|');if(!tkCanTune())return;const n=Number(el.value);if(Number.isInteger(n)&&n>=0&&n<=9999){const pg=tkPg()[id]||(tkPg()[id]={});pg.pi=pg.pi||{};pg.pi[k]=n;save();render()}return}
if(el.dataset.tktrack){const r=TKR.find(x=>String(x.id)===el.dataset.tktrack),v=el.value;if(!r||!tkCanTune()||(v&&!trackPool().some(t=>t.d+'|'+t.n===v)))return;const pg=tkPg();(pg[r.id]=pg[r.id]||{}).trackRef=v;save();if(!ev.rtDefer)render();return}
if(el.dataset.tktune){const [id,k]=el.dataset.tktune.split('|');if(!tkCanTune()||!TKR.some(r=>String(r.id)===id&&r.cars.some(c=>c[0]===k)))return;const g=tkPg(),pg=g[id]=g[id]||{},codes=pg.tuning=pg.tuning||{};codes[k]=el.value.trim();save();return}
if(el.dataset.tkpg){const[i,f]=el.dataset.tkpg.split('|'),g=tkPg();(g[i]=g[i]||{})[f]=el.value.trim();save();return}
if(el.dataset.tkf){const[i,f]=el.dataset.tkf.split('|');TK().races[i][f]=el.value;save();return}
if(el.dataset.car!==undefined){const r=S.races[el.dataset.car];const person=el.dataset.p;if(!r?.lanes?.[person])return;const blind=JX.blindFor(r,person);if(blind){el.value=blind.car||'';return notify('Машину определяет «Пик вслепую».')}const v=JX.perPlayer(r,person);
 if(el.value.trim()&&(v.required||v.bans.length)&&!CARS.some(c=>JX.carName(c)===el.value.trim()&&v.allowed(c))){el.value=r.cars?.[person]||'';return notify('Проверьте ограничения джокеров и выберите доступную модель из списка.')}
 r.cars=r.cars||{};r.cars[person]=el.value.trim();save();return}
if(el.dataset.tkc!==undefined){const r=TK().races[el.dataset.tkc];r.c=r.c||{};r.c[el.dataset.p]=el.value;save();return}
if(el.dataset.tkm!==undefined){const r=TK().races[el.dataset.tkm];if(!r||Number(r.rid)===3||!TPN().includes(el.dataset.p))return;r.tm=r.tm||{};r.tm[el.dataset.p]=el.value;save();if(!ev.rtDefer)render();return}
if(el.dataset.tk!==undefined){const r=TK().races[el.dataset.tk];r.p=r.p||{};r.p[el.dataset.p]=el.value;save();if(!ev.rtDefer)render();return}
if(el.dataset.sn){S.snake=el.checked;save();return}
if(el.dataset.code!==undefined){S.races[el.dataset.code].code=el.value.trim();save();return}
if(el.dataset.cf){cf[el.dataset.cf]=el.value;render();return}
if(el.id=='nr'){S.nr=+el.value;save();return}
if(el.dataset.c!==undefined){const r=S.races[el.dataset.c];if(!r||!Object.hasOwn(r.lanes||{},el.dataset.p))return;
const pick=window.JX?.blindFor?.(r,el.dataset.p);
if(pick&&!pick.car){el.value=r.times?.[el.dataset.p]||'';return notify('Сначала откройте машину в разделе «Джокеры».')}
if(pick&&el.value.trim())(r.cars||={})[el.dataset.p]=pick.car;
(r.times||={})[el.dataset.p]=el.value.trim()}
if(el.dataset.tr)S.tracks[el.dataset.tr]=el.value.split('\n').map(s=>s.trim()).filter(Boolean);
if(el.dataset.cp){const[t,d]=el.dataset.cp.split('|');S.compat[t][d]=el.checked}
if(el.dataset.cc){const[t,c]=el.dataset.cc.split('|');S.compatC[t][c]=el.checked}
save();if(!ev.rtDefer)render()});
