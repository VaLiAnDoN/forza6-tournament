/* Shared event journal, personal inbox and UI. Existing achievement rules remain in achievements.js. */
(function(){
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rar={hidden:'Секретное',common:'Обычное',rare:'Редкое',epic:'Эпическое',legendary:'Легендарное',mythic:'Мифическое'}, eng=window.AchievementEngine;
const cats={all:'Все категории',race:'Гоночное мастерство',champ:'Чемпионаты',cars:'Автомобили',tachki:'Тачки',joker:'Джокеры',wheel:'Колесо фортуны',secret:'Секретные'};
let cat='all',rarity='all',player='all',kind='all',queue=[],busy=0,queued=new Set(),owner=null;
const events=()=>Object.values(S.achEvents||{}).filter(x=>x&&x.id&&x.p&&x.aid!=='david'&&(x.type!=='achievement'||((S.ach?.[x.p]?.lv?.[x.aid]||0)>=Number(x.k||1)&&(window.ACH||[]).some(a=>a.id===x.aid)))).sort((a,b)=>b.at-a.at||a.id.localeCompare(b.id));
const mine=()=>events().filter(x=>x.p===me), read=()=>((S.achRead||{})[me]||{}), seen=()=>((S.achShown||{})[me]||{});
const prefs=()=>({popup:true,sound:true,animation:true,...((S.achPrefs||{})[me]||{})});
function mark(field,ids){if(!me)return;S[field]||={};S[field][me]||={};let changed=false;ids.forEach(id=>{if(!S[field][me][id]){S[field][me][id]=true;changed=true}});if(changed)save()}
function info(x){const a=(window.ACH||[]).find(a=>a.id===x.aid);if(a?.secret&&x.p!==me&&!((S.ach||{})[me]?.lv||{})[a.id]&&!adm())return{name:'Секретное достижение',ico:'❔',r:'hidden',d:'',xp:0};return {name:x.name||a?.names?.[x.k-1]||a?.n||x.aid,ico:x.ico||a?.ico||'🏆',r:a?eng.rarityAt(a,x.k||1):x.r||'common',d:a?.d||'',xp:a?eng.xpAt(a,x.k||1):0}}
function card(x,personal=false){const a=info(x);return `<article class="ah-event ${a.r}${personal&&!read()[x.id]?' unread':''}"><span class="ah-icon">${esc(a.ico)}</span><div><small>${esc(x.p)} · ${x.type==='rank'?'Новое звание':x.type==='champ'?'Чемпионство':'Достижение'} · ${new Date(x.at).toLocaleString('ru-RU')}</small><b>${esc(a.name)}${x.k>1?' · уровень '+x.k:''}</b><small>${esc(rar[a.r])}${x.type==='achievement'?((a.xp?' · +'+a.xp+' XP':'')+(a.d?' · '+esc(a.d):'')):''}</small></div>${personal&&!read()[x.id]?`<button class="btn" data-ah-read="${esc(x.id)}" aria-label="Отметить прочитанным" title="Отметить прочитанным">✓</button>`:''}</article>`}
const options=(obj,val)=>Object.entries(obj).map(([k,v])=>`<option value="${esc(k)}" ${k===val?'selected':''}>${esc(v)}</option>`).join('');
window.achHubTabs=()=>`<div class="ah-tabs">${Object.entries({mine:'Мои достижения',feed:'Лента Палаты',settings:'Настройки'}).map(([k,v])=>`<button class="btn ${(window.achHubTab||'mine')===k?'on':''}" data-ah-tab="${k}">${v}</button>`).join('')}</div>`;
window.achHubFilters=()=>`<div class="ah-tabs"><select data-ah-filter="cat">${options(cats,cat)}</select><select data-ah-filter="rarity">${options({all:'Все редкости',...Object.fromEntries(Object.entries(rar).filter(([k])=>k!=='hidden'))},rarity)}</select></div>`;
function filterCards(){document.querySelectorAll('[data-ach-category]').forEach(el=>el.hidden=!(cat==='all'||el.dataset.achCategory===cat)||!(rarity==='all'||el.dataset.achRarity===rarity))}
window.achHubApplyFilters=filterCards;
window.achHubPanel=()=>{let t=window.achHubTab;if(t==='settings')return `<div class="ah-settings">${Object.entries({popup:'Всплывающие награды',sound:'Звуки',animation:'Особые анимации'}).map(([k,v])=>`<label><input type="checkbox" data-ah-pref="${k}" ${prefs()[k]?'checked':''}> ${v}</label>`).join('')}</div>`;let list=t==='inbox'?mine():events().filter(x=>(player==='all'||x.p===player)&&(kind==='all'||x.type===kind)&&(rarity==='all'||info(x).r===rarity));return `<div class="ah-tabs">${t==='inbox'?'<button class="btn" data-ah-all>Прочитать все</button>':`<select data-ah-filter="player">${options({all:'Все игроки',...Object.fromEntries(S.players.map(p=>[p.n,p.n]))},player)}</select><select data-ah-filter="kind">${options({all:'Все события',achievement:'Достижения',rank:'Звания',champ:'Чемпионства'},kind)}</select><select data-ah-filter="rarity">${options({all:'Все редкости',...Object.fromEntries(Object.entries(rar).filter(([k])=>k!=='hidden'))},rarity)}</select>`}</div><div class="ah-list">${list.map(x=>card(x,t==='inbox')).join('')||'<p class="mut">Новых событий пока нет. Ранее полученные награды сохранены в профиле.</p>'}</div>`};
window.achHubResetFilters=()=>{cat='all';rarity='all';player='all';kind='all'};
window.achInboxHTML=()=>{
 const list=mine(),n=list.filter(x=>!read()[x.id]).length;
 return `<div class="ah-inbox-head"><div><h2>Уведомления</h2><small>${n?'Новых: '+n:'Нет непрочитанных'}</small></div><button class="btn" data-a="pc" aria-label="Закрыть уведомления">✕</button></div>${n?'<div class="ah-inbox-actions"><button class="btn" data-ah-all>Прочитать все</button></div>':''}<div class="ah-inbox-list ah-list">${list.map(x=>card(x,true)).join('')||'<div class="ah-empty">Здесь будут новые награды и звания.</div>'}</div><div class="ah-inbox-footer"><button class="btn" data-ah-open="mine">🏆 Мои достижения</button><button class="btn" data-ah-open="feed">Лента Палаты</button></div>`
};
function open(t){
 window.achDetailId=null;
 if(t==='inbox'){pop='notifications'}else{
  if(t==='mine'&&pop!=='ach'){window.achLockedOpen=false;window.achPlayer=me;window.achEra='current';window.achHubResetFilters()}
  window.achHubTab=t;pop='ach'
 }
 if(mo){mo=false;render()}else popR();
 filterCards()
}
function sound(r){if(!prefs().sound)return;try{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;const c=new A();if(c.state!=='running'){c.resume().catch(()=>c.close());}const notes={common:[440],rare:[440,660],epic:[392,523,659],legendary:[392,523,659,784],mythic:[392,523,659,784,1047]}[r]||[440];notes.forEach((f,i)=>{const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+i*.12;o.frequency.value=f;g.gain.setValueAtTime(.06,t);g.gain.exponentialRampToValueAtTime(.001,t+.22);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+.23)});setTimeout(()=>c.close(),1200)}catch(_){}}
function next(){
 if(busy>=3||!queue.length)return;
 const x=queue.shift();if(x.p!==me||seen()[x.id]||!events().some(e=>e.id===x.id&&e.at===x.at)){next();return}
 mark('achShown',[x.id]);if(!prefs().popup){next();return}
 let stack=document.querySelector('.ah-toast-stack');if(!stack){stack=document.createElement('div');stack.className='ah-toast-stack';stack.setAttribute('aria-live','polite');document.body.append(stack)}
 const a=info(x),el=document.createElement('div');busy++;
 el.className='ah-toast '+a.r+(prefs().animation?' animated':'');el.dataset.ahEvent=x.id;el.innerHTML=card(x);
 let closed=false;function remove(){if(closed)return;closed=true;el.remove();if(owner===x.p)busy=Math.max(0,busy-1);if(!stack.children.length)stack.remove();next()}
 el.ahRemove=remove;el.onclick=()=>{if(events().some(e=>e.id===x.id)){mark('achRead',[x.id]);open('inbox')}remove()};stack.append(el);sound(a.r);setTimeout(remove,6500);next();
}
window.achHubMessage=name=>{const el=document.createElement('div');el.className='ah-toast common';el.textContent=name;document.body.append(el);setTimeout(()=>el.remove(),4000)};
window.achHubRefresh=()=>{
 if(!me){owner=null;queue=[];queued.clear();busy=0;document.querySelector('.ah-toast-stack')?.remove();return}
 if(owner!==me){owner=me;queue=[];queued.clear();document.querySelector('.ah-toast-stack')?.remove();busy=0}
 const b=document.querySelector('#app [data-ah-bell]'),all=events(),own=all.filter(x=>x.p===me);
 const valid=new Set(own.map(x=>x.id));document.querySelectorAll('.ah-toast[data-ah-event]').forEach(el=>{if(!valid.has(el.dataset.ahEvent))el.ahRemove?.()});
 if(b){const n=own.filter(x=>!read()[x.id]).length;b.innerHTML='<span aria-hidden="true" class="ah-gauge"><i></i></span><span class="palata-nav-label">Уведомления</span>'+(n?'<b class="ah-badge">'+(n>99?'99+':n)+'</b>':'');b.title='Уведомления';b.setAttribute('aria-label','Уведомления'+(n?' · '+n+' новых':''));b.setAttribute('aria-expanded',String(pop==='notifications'))}
 if(view==='home'){let el=document.getElementById('ah-home');if(!el){el=document.createElement('aside');el.id='ah-home';document.getElementById('app')?.append(el)}el.innerHTML='<b>Лента Палаты</b>'+(all.slice(0,3).map(x=>`<div>${esc(x.p)} · ${esc(info(x).name)}</div>`).join('')||'<div class="mut">Пока нет событий</div>')+'<button class="btn" data-ah-open="feed">Вся активность</button>'}
 own.slice().reverse().forEach(x=>{const key=x.id+'|'+x.at;if(!seen()[x.id]&&!queued.has(key)){queued.add(key);queue.push(x)}});next();setTimeout(filterCards,0)
};
document.addEventListener('click',e=>{let b=e.target.closest('[data-ah-tab],[data-ah-bell],[data-ah-open],[data-ah-read],[data-ah-all]');if(!b)return;if(b.hasAttribute('data-ah-read')){mark('achRead',[b.dataset.ahRead]);open('inbox')}else if(b.hasAttribute('data-ah-all')){mark('achRead',mine().map(x=>x.id));open('inbox')}else if(b.hasAttribute('data-ah-bell')&&pop==='notifications'){pop=null;popR()}else open(b.dataset.ahTab||b.dataset.ahOpen||'inbox');window.achHubRefresh()});
document.addEventListener('change',e=>{const b=e.target;if(b.dataset.ahFilter){const v=b.value;switch(b.dataset.ahFilter){case 'cat':cat=v;break;case 'rarity':rarity=v;break;case 'player':player=v;break;case 'kind':kind=v;break}if(window.achHubTab==='feed')popR();filterCards()}if(b.dataset.ahPref&&me){S.achPrefs=S.achPrefs||{};S.achPrefs[me]={...prefs(),[b.dataset.ahPref]:b.checked};save()}});
})();
