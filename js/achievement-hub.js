/* Shared event journal, personal inbox and UI. Existing achievement rules remain in achievements.js. */
(function(){
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rar={hidden:'Секретное',common:'Обычное',rare:'Редкое',epic:'Эпическое',legendary:'Легендарное',mythic:'Мифическое'}, eng=window.AchievementEngine;
const cats={all:'Все категории',race:'Гоночное мастерство',champ:'Чемпионаты',cars:'Автомобили',tachki:'Тачки',joker:'Джокеры',wheel:'Колесо фортуны',secret:'Секретные'};
let cat='all',rarity='all',player='all',kind='all',queue=[],busy=0,queued=new Set(),owner=null;
const events=()=>Object.values(S.achEvents||{}).filter(x=>x&&x.id&&x.p&&x.aid!=='david'&&(x.type!=='achievement'||((S.ach?.[x.p]?.lv?.[x.aid]||0)>=Number(x.k||1)&&(window.ACH||[]).some(a=>a.id===x.aid)))).concat(window.JX?.inbox(me)||[],Stewards.inbox(me)).sort((a,b)=>b.at-a.at||a.id.localeCompare(b.id));
const mine=()=>events().filter(x=>x.p===me), read=()=>((S.achRead||{})[me]||{}), seen=()=>((S.achShown||{})[me]||{});
const prefs=()=>({popup:true,sound:true,animation:true,...((S.achPrefs||{})[me]||{})});
function mark(field,ids){if(!me)return;S[field]||={};S[field][me]||={};let changed=false;ids.forEach(id=>{if(!S[field][me][id]){S[field][me][id]=true;changed=true}});if(changed)save()}
function info(x){const a=(window.ACH||[]).find(a=>a.id===x.aid);if(a?.secret&&x.p!==me&&!((S.ach||{})[me]?.lv||{})[a.id]&&!adm())return{name:'Секретное достижение',ico:'❔',r:'hidden',d:'',xp:0};return {name:x.name||a?.names?.[x.k-1]||a?.n||x.aid,ico:x.ico||a?.ico||'🏆',r:a?eng.rarityAt(a,x.k||1):x.r||'common',d:a?.d||'',xp:a?eng.xpAt(a,x.k||1):0}}
function card(x,personal=false){if(x.type==='court')return '<article class="ah-event common '+(personal&&!read()[x.id]?'unread':'')+'"><span class="ah-icon">⚑</span><div><small>Штрафы · '+esc(x.name)+'</small><br>'+esc(x.text)+'</div></article>';if(x.type==='joker')return JX.notification(x,personal,!!read()[x.id]);const a=info(x);return `<article class="ah-event ${a.r}${personal&&!read()[x.id]?' unread':''}"><span class="ah-icon">${esc(a.ico)}</span><div><small>${esc(x.p)} · ${x.type==='rank'?'Новое звание':x.type==='champ'?'Чемпионство':'Достижение'} · ${new Date(x.at).toLocaleString('ru-RU')}</small><b>${esc(a.name)}${x.k>1?' · уровень '+x.k:''}</b><small>${esc(rar[a.r])}${x.type==='achievement'?((a.xp?' · +'+a.xp+' XP':'')+(a.d?' · '+esc(a.d):'')):''}</small></div>${personal&&!read()[x.id]?`<button class="btn" data-ah-read="${esc(x.id)}" aria-label="Отметить прочитанным" title="Отметить прочитанным">✓</button>`:''}</article>`}
const options=(obj,val)=>Object.entries(obj).map(([k,v])=>`<option value="${esc(k)}" ${k===val?'selected':''}>${esc(v)}</option>`).join('');
window.achHubTabs=()=>`<div class="ah-tabs">${Object.entries({mine:'Мои достижения',feed:'Лента Палаты',settings:'Настройки'}).map(([k,v])=>`<button class="btn ${(window.achHubTab||'mine')===k?'on':''}" data-ah-tab="${k}">${v}</button>`).join('')}</div>`;
window.achHubFilters=()=>`<div class="ah-tabs"><select data-ah-filter="cat">${options(cats,cat)}</select><select data-ah-filter="rarity">${options({all:'Все редкости',...Object.fromEntries(Object.entries(rar).filter(([k])=>k!=='hidden'))},rarity)}</select></div>`;
function filterCards(){document.querySelectorAll('[data-ach-category]').forEach(el=>el.hidden=!(cat==='all'||el.dataset.achCategory===cat)||!(rarity==='all'||el.dataset.achRarity===rarity))}
window.achHubApplyFilters=filterCards;
window.achHubPanel=()=>{let t=window.achHubTab;if(t==='settings')return `<div class="ah-settings">${Object.entries({popup:'Всплывающие награды',animation:'Особые анимации'}).map(([k,v])=>`<label><input type="checkbox" data-ah-pref="${k}" ${prefs()[k]?'checked':''}> ${v}</label>`).join('')}</div>`;let list=t==='inbox'?mine():events().filter(x=>x.type!=='joker'&&x.type!=='court'&&(player==='all'||x.p===player)&&(kind==='all'||x.type===kind)&&(rarity==='all'||info(x).r===rarity));return `<div class="ah-tabs">${t==='inbox'?'<button class="btn" data-ah-all>Прочитать все</button>':`<select data-ah-filter="player">${options({all:'Все игроки',...Object.fromEntries(S.players.map(p=>[p.n,p.n]))},player)}</select><select data-ah-filter="kind">${options({all:'Все события',achievement:'Достижения',rank:'Звания',champ:'Чемпионства'},kind)}</select><select data-ah-filter="rarity">${options({all:'Все редкости',...Object.fromEntries(Object.entries(rar).filter(([k])=>k!=='hidden'))},rarity)}</select>`}</div><div class="ah-list">${list.map(x=>card(x,t==='inbox')).join('')||'<p class="mut">Новых событий пока нет. Ранее полученные награды сохранены в профиле.</p>'}</div>`};
window.achHubResetFilters=()=>{cat='all';rarity='all';player='all';kind='all'};
window.achInboxHTML=()=>{
 const list=mine(),n=list.filter(x=>!read()[x.id]).length;
 return `<div class="ah-inbox-head"><div><h2>Уведомления</h2><small>${n?'Новых: '+n:'Нет непрочитанных'}</small></div><button class="btn" data-a="pc" aria-label="Закрыть уведомления">✕</button></div>${n?'<div class="ah-inbox-actions"><button class="btn" data-ah-all>Прочитать все</button></div>':''}<div class="ah-inbox-list ah-list">${list.map(x=>'<div class="ah-item" data-ah-item="'+esc(x.id)+'">'+card(x,true)+'</div>').join('')||'<div class="ah-empty">Здесь появятся атаки, ответы игроков и новые достижения.</div>'}</div><div class="ah-inbox-footer"><button class="btn" data-ah-open="mine">🏆 Мои достижения</button><button class="btn" data-ah-open="feed">Лента Палаты</button></div>`
};
function showNotice(id){
 const list=document.querySelector('.ah-inbox-list');
 const row=Array.from(list?.children||[]).find(n=>n.dataset.ahItem===id);
 if(!row)return;
 const offset=row.getBoundingClientRect().top-list.getBoundingClientRect().top;
 list.scrollTop+=offset-Math.max(0,(list.clientHeight-row.offsetHeight)/2);
 row.classList.add('ah-current');
 row.querySelector('button')?.focus({preventScroll:true})
}
function open(t){
 window.achDetailId=null;
 if(t==='inbox'){pop='notifications'}else{
  if(t==='mine'&&pop!=='ach'){window.achLockedOpen=false;window.achPlayer=me;window.achEra='current';window.achHubResetFilters()}
  window.achHubTab=t;pop='ach'
 }
 if(mo){mo=false;render()}else popR();
 filterCards()
}
function sound(r){if(prefs().sound)window.fzSound?.('award'+({common:0,rare:1,epic:2,legendary:3,mythic:4}[r]??0))}
function next(){
 if(busy>=3||!queue.length)return;
 const x=queue.shift();if(x.p!==me||seen()[x.id]||!events().some(e=>e.id===x.id&&e.at===x.at)){next();return}
 mark('achShown',[x.id]);if(!prefs().popup){next();return}
 let stack=document.querySelector('.ah-toast-stack');if(!stack){stack=document.createElement('div');stack.className='ah-toast-stack';stack.setAttribute('aria-live','polite');document.body.append(stack)}
 const a=info(x),el=document.createElement('div');busy++;
 el.className='ah-toast '+a.r+(prefs().animation?' animated':'');el.dataset.ahEvent=x.id;el.innerHTML=card(x);
 let closed=false;function remove(){if(closed)return;closed=true;el.remove();if(owner===x.p)busy=Math.max(0,busy-1);if(!stack.children.length)stack.remove();next()}
 el.ahRemove=remove;el.setAttribute('role','button');el.tabIndex=0;
 el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();el.click()}};
 el.onclick=()=>{if(me===x.p&&mine().some(e=>e.id===x.id)){mark('achRead',[x.id]);open('inbox');showNotice(x.id);window.achHubRefresh()}remove()};stack.append(el);if(x.type!=='joker')sound(a.r);setTimeout(remove,6500);next();
}
window.achHubMessage=name=>{const el=document.createElement('div');el.className='ah-toast common';el.textContent=name;document.body.append(el);setTimeout(()=>el.remove(),4000)};
window.achHubRefresh=()=>{
 if(!me){owner=null;queue=[];queued.clear();busy=0;document.querySelector('.ah-toast-stack')?.remove();return}
 if(owner!==me){owner=me;queue=[];queued.clear();document.querySelector('.ah-toast-stack')?.remove();busy=0}
 const b=document.querySelector('#app [data-ah-bell]'),all=events(),own=all.filter(x=>x.p===me);
 const valid=new Set(own.map(x=>x.id));document.querySelectorAll('.ah-toast[data-ah-event]').forEach(el=>{if(!valid.has(el.dataset.ahEvent))el.ahRemove?.()});
 if(b){const n=own.filter(x=>!read()[x.id]).length;b.innerHTML='<span aria-hidden="true" class="ah-gauge"><i></i></span>'+(n?'<b class="ah-badge">'+(n>9?'9+':n)+'</b>':'');b.title='Уведомления';b.setAttribute('aria-label','Уведомления'+(n?' · '+n+' новых':''));b.setAttribute('aria-expanded',String(pop==='notifications'))}
 own.slice().reverse().forEach(x=>{const key=x.id+'|'+x.at;if(!seen()[x.id]&&!queued.has(key)){queued.add(key);queue.push(x)}});next();setTimeout(filterCards,0)
};
document.addEventListener('click',e=>{let b=e.target.closest('[data-ah-tab],[data-ah-bell],[data-ah-open],[data-ah-read],[data-ah-all]');if(!b)return;if(b.hasAttribute('data-ah-read')){mark('achRead',[b.dataset.ahRead]);open('inbox')}else if(b.hasAttribute('data-ah-all')){mark('achRead',mine().map(x=>x.id));open('inbox')}else if(b.hasAttribute('data-ah-bell')&&pop==='notifications'){pop=null;popR()}else open(b.dataset.ahTab||b.dataset.ahOpen||'inbox');window.achHubRefresh()});
document.addEventListener('change',e=>{const b=e.target;if(b.dataset.ahFilter){const v=b.value;switch(b.dataset.ahFilter){case 'cat':cat=v;break;case 'rarity':rarity=v;break;case 'player':player=v;break;case 'kind':kind=v;break}if(window.achHubTab==='feed')popR();filterCards()}if(b.dataset.ahPref&&me){S.achPrefs=S.achPrefs||{};S.achPrefs[me]={...prefs(),[b.dataset.ahPref]:b.checked};save()}});
})();
