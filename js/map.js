/* Карта мира из точек */
const PP=s=>s.split(' ').map(p=>p.split(',').map(Number)),JPN='130,31 135,34 141,36 142,43 140,41 132,35',AUS='114,-22 130,-12 142,-11 153,-27 150,-38 140,-38 130,-32 115,-34',GBR='-6,50 1,51 2,53 -2,58 -6,58 -4,54';
const LAND=['-168,66 -140,70 -95,72 -65,62 -55,50 -67,44 -76,35 -81,25 -97,26 -105,22 -95,16 -83,9 -78,8 -90,14 -105,20 -118,32 -125,42 -125,50 -140,60 -165,60','-80,10 -60,10 -50,0 -35,-6 -40,-22 -58,-38 -68,-55 -74,-50 -72,-20 -81,-5','-17,21 -6,36 10,37 32,31 43,12 51,12 40,-15 32,-28 20,-35 12,-17 9,4 -8,4 -17,14','-10,36 -9,43 0,50 8,58 12,66 25,71 60,70 100,77 140,72 180,68 165,60 140,53 135,43 126,36 122,30 110,20 105,10 100,2 95,15 88,22 80,10 73,20 67,25 57,25 50,30 43,13 35,28 35,36 27,37 26,40 20,40 16,38 10,44 3,43 -5,36',GBR,JPN,AUS].map(PP);
const CT={gb:GBR,dk:'7,54 13,54 13,58 7,58',at:'10,46.5 17,46.5 17,50 10,50',hr:'12,43.5 19,43.5 19,46.5 12,46.5',fr:'-5,43 7,43 8,50 -4,49',de:'6,47 15,47 15,55 6,55',it:'8,46 13,46 14,43 19,39 16,36 12,40 8,44',se:'11,56 18,56 24,66 18,69 12,62',kr:'125,34 130,34 130,38 125,38',cn:'74,38 80,45 90,48 120,53 135,48 122,40 122,30 110,20 98,22 90,28 78,32',jp:JPN,us:'-125,49 -95,49 -83,46 -67,45 -76,35 -81,25 -97,26 -106,31 -117,32 -125,42',ca:'-141,60 -140,70 -95,72 -65,62 -55,50 -67,47 -83,47 -95,50 -125,50 -135,56',au:AUS};
LAND.push(PP('100,4 111,-7 115,-8 105,-7'),PP('109,6 119,6 117,-4 109,-3'),PP('130,-3 141,-2 150,-8 138,-8'),PP('121,19 125,9 123,6 119,15'),PP('47,-14 50,-15 46,-25 43,-23'));
CT.jp='129,33 132,34 136,35 140,39 141,42 140,44 145,44 144,42 142,41 141,36 137,34 134,34 131,31';
for(const k in CT)CT[k]=PP(CT[k]);
const CN={us:'США',ca:'Канада',gb:'Великобритания',de:'Германия',fr:'Франция',it:'Италия',se:'Швеция',dk:'Дания',at:'Австрия',hr:'Хорватия',kr:'Корея',cn:'Китай',jp:'Япония',au:'Австралия'};
// Nations Cup • the map reads the same picks on local and synced renders.
const Nations=(()=>{
const colors={'Влад':'#b18cff','Максим':'#52caff','Богдан':'#ff9953','Женя':'#47e4a5'};
const color=p=>Object.hasOwn(colors,p)?colors[p]:['#ff75ac','#fada66','#7c96ff','#61dcca','#de9cff','#fe777b'][Math.max(0,CPN().filter(q=>!colors[q]).indexOf(p))%6];
const neutral='#54e1dd',anchors={us:[-99,38],ca:[-108,58],gb:[-2,54],fr:[2,46],de:[10,51],it:[13,43],at:[13,48],hr:[16,45],dk:[10,56],se:[16,62],jp:[138,36],kr:[128,36],cn:[103,36],au:[134,-26]};
const xy=([x,y])=>[Math.round((180+x)/.36),Math.round((90-y)/.36)],pt=c=>xy(anchors[c]);
const path=p=>'M'+p.map(xy).join('L')+'Z';
const land=LAND.map(path).join('')+path(PP('-73,77 -45,83 -18,78 -25,67 -44,60 -55,68'))+path(PP('166,-46 173,-39 178,-37 175,-42 169,-47'))+path(PP('43,-14 50,-12 47,-25 43,-23'));
const ids=Object.keys(CT),owner=c=>S.picks[T.find(t=>t.f.includes(c))?.id];
const pending=()=>S.order.length?turn():null;
const activeRace=()=>S.races.find(r=>Object.keys(r.lanes||{}).some(p=>ms(r.times?.[p])===undefined));
const geo=r=>new Set(Object.values(r?.lanes||{}).flatMap(id=>TM(id)?.f||[]));
const board=(id,focus=null,actor=null)=>{
 const race=focus?new Set(focus.f):geo(activeRace()),groups=new Map(),routes=[];
 for(const k of Object.keys(S.picks)){
  const t=TM(k),p=S.picks[k];if(!t||!p)continue;
  const a=groups.get(p)||[];a.push(...t.f);groups.set(p,a)
 }
 for(const [p,cs] of groups){
  for(let j=1;j<cs.length;j++){
   const [x,y]=pt(cs[j-1]),[u,v]=pt(cs[j]);
   routes.push(`<path stroke="${color(p)}" d="M${x},${y} Q${(x+u)/2},${Math.max(16,Math.min(y,v)-Math.hypot(x-u,y-v)*.16)} ${u},${v}"/>`)
  }
 }
 return `<svg class="nc-atlas" viewBox="0 0 1000 440" aria-hidden="true"><defs>
 <pattern id="${id}dots" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3.5" cy="3.5" r="2.15" fill="#65799d"/></pattern>
 <pattern id="${id}grid" width="83.33" height="83.33" patternUnits="userSpaceOnUse"><path d="M0 83V0H83" stroke="#a4d1ff" stroke-opacity=".085" fill="none"/></pattern></defs>
 <rect width="1000" height="440" fill="url(#${id}grid)"/><path d="${land}" fill="url(#${id}dots)" opacity=".62"/>
 <g class="nc-routes">${routes.join('')}</g>
 ${ids.map(c=>{
 const p=focus?.f.includes(c)?actor:owner(c),[x,y]=pt(c);
 return `<g data-geo="${c}" class="nc-zone ${p?'claimed':'free'} ${race.has(c)?'racing':''}" style="color:${p?color(p):neutral}">
 <path d="${path(CT[c])}"/><circle class="beacon" cx="${x}" cy="${y}" r="7"/><circle class="pin" cx="${x}" cy="${y}" r="3"/></g>`
 }).join('')}</svg>`
};
let cache='',previous=null,queue=[],timer=0,shown=false,ready=false;
function highlight(cs){
 if(!previous)return;
 document.querySelectorAll('.nc-zone').forEach(g=>g.classList.toggle('hot',cs.includes(g.dataset.geo)));
 const hint=document.getElementById('nc-hint');if(!hint)return;
 const t=T.find(t=>cs.length&&t.f.includes(cs[0]));
 hint.innerHTML=t&&cs.length<=t.f.length?tf(t)+e(t.n):''
}
function stop(){
 clearTimeout(timer);queue=[];shown=false;document.getElementById('nc-show')?.remove()
}
function update(open){
 const current={...S.picks},synced=typeof sRev!=='undefined'&&sRev>=0;
 const changed=open&&previous&&(!synced||ready)&&S.order.length&&Object.keys(previous).every(k=>previous[k]===current[k]);
 if(!open||!S.order.length)stop();
 if(changed)for(const k of Object.keys(current))if(!previous[k]&&TM(k))queue.push([TM(k),current[k]]);
 previous=open?current:null;ready=synced;
 if(!open)return;
 const bg=document.getElementById('map');if(!bg)return;
 const c=pending(),r=activeRace(),tone=c?color(c):neutral;
 document.body.style.setProperty('--nc',tone);
 const key=JSON.stringify([current,r?.lanes,S.order,CPN()]);
 if(key!==cache){bg.innerHTML=board('back');cache=key}
 const root=document.getElementById('nc-panel');
 if(root){
 const n=Object.keys(current).length;
 root.innerHTML=`<div class="nc-copy"><small><i></i> ${c?'Сейчас выбирает':n===T.length?'Драфт завершён':'Драфт стран'}</small>
 <strong>${c?e(c):n===T.length?'Все страны выбраны':'Карта мира'}</strong>
 <div class="nc-meter">${Array.from({length:T.length},(_,i)=>`<i style="background:${i<n?color(Object.values(current)[i]):'#293248'}"></i>`).join('')}</div>
 <span>Выбрано ${n} из ${T.length}</span>
 <div class="nc-legend">${(S.order.length?S.order:CPN()).map(p=>`<b style="--team:${color(p)}">${e(p)}</b>`).join('')}</div></div>
 <div class="nc-field">${board('draft')}<div id="nc-hint"></div></div>`;
 }
 document.querySelectorAll('.tm[data-hl]').forEach(el=>{
  const p=owner(el.dataset.hl.split(',')[0]);if(p)el.style.setProperty('--team',color(p))
 });
 document.querySelectorAll('.mw-garages>.card').forEach((el,i)=>el.style.setProperty('--team',color(CPN()[i])));
 if(queue.length&&!shown)next()
}
// Local thumbnail sheet. Index is tied to the manufacturer name, never to catalog sort order.
// Brand identification only. Trademarks belong to their respective owners.
// Base artwork includes filippofilip95/car-logos-dataset (optimized and thumb),
// individual emblems and ten local typographic marks for specialist builders.
const badges=["Abarth","Acura","Alfa Romeo","Alumicraft","AMG Transport Dynamics","Apollo","Ariel","Aston Martin","Audi","Austin-Healey","Autozam","BAC","Bentley","BMW","Buick","Cadillac","Can-Am","Casey Currie Motorsports","Chevrolet","Citroën","Datsun","De Tomaso","DeBerti","DeLorean","Dodge","Eunos","Exomotive","Ferrari","Ford","Formula Drift","Funco Motorsports","Ginetta","GMC","Gordon Murray Automotive","GR","Hennessey","Holden","Honda","HSV","Hyundai","Jaguar","Jeep","Jimco","Koenigsegg","KTM","Lamborghini","Lancia","Land Rover","Lexus","Lincoln","Lotus","Lucid","Maserati","Mazda","McLaren","Mercedes-AMG","Mercedes-Benz","Meyers","MG","MINI","Mitsubishi","Nissan","Noble","Opel","Pagani","Peel","Penhall","Peugeot","Plymouth","Polaris","Pontiac","Porsche","Radical","Ram","Reliant","Renault","Rimac","Rivian","RJ Anderson","Saleen","Schuppan","Shelby","SIERRA Cars","SRT","Subaru","Toyota","TVR","Ultima","Vauxhall","Volkswagen","Volvo","Wuling","Zenvo"];
function next(){
 if(!queue.length){shown=false;return}
 shown=true;
 const [t,p]=queue.shift(),cars=nationCars(t.id),brands=[...new Map(cars.map(c=>[c[0],t.f.find(k=>CN[k]===c[6])||t.f[0]]))];
 const el=document.createElement('div');el.id='nc-show';el.style.setProperty('--nc',color(p));
 const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const duration=reduced?2200:2150+Math.min(850,brands.length*30);
 el.style.setProperty('--span',duration+'ms');
 const count=brands.length,word=count%10===1&&count%100!==11?'марка':[2,3,4].includes(count%10)&&![12,13,14].includes(count%100)?'марки':'марок';
 el.innerHTML=`<div class="nc-cinema"><div class="nc-field">${board('capture',t,p)}
 ${t.f.map(k=>{const [x,y]=pt(k);return `<i class="nc-wave" style="left:${x/10}%;top:${y/4.4}%"></i>`}).join('')}
 ${brands.map(([name,k],i)=>{
 const [x,y]=pt(k),index=badges.indexOf(name);
 const angle=count===1?(x>500?Math.PI:0):2*Math.PI*(i+.28)/count;
 const u=50+44*Math.cos(angle),v=50+46*Math.sin(angle);
 const delay=90+((i*37)%count)/count*(duration-1420);
 const icon=index<0?e(name.slice(0,3)):`<i style="background-position:${index%10*100/9}% ${Math.floor(index/10)*100/9}%"></i>`;
 return `<span class="nc-logo" aria-hidden="true" title="${e(name)}" style="--sx:${u}%;--sy:${v}%;--tx:${x/10}%;--ty:${y/4.4}%;--mx:${(u+x/10)/2+Math.sin(angle)*9}%;--my:${(v+y/4.4)/2-Math.cos(angle)*13}%;animation-delay:${delay}ms">${icon}</span>`
 }).join('')}</div>
 <div class="nc-caption" role="status"><small>${e(p)} · Выбор страны</small>
 <strong>${tf(t)} ${e(t.n)}</strong><span>+${cars.length} авто &nbsp;·&nbsp; ${count} ${word}</span>
 <div>${CL.map(k=>{const n=cars.filter(c=>c[5]===k).length;return n?`<b class="cl cl-${k}">${k} · ${n}</b>`:''}).join('')}</div></div></div>`;
 document.body.appendChild(el);
 window.fzSound?.('capture');
 timer=setTimeout(()=>{el.remove();next()},duration)
}
document.body.insertAdjacentHTML('afterbegin','<div id="map" aria-hidden="true"></div><div id="tip"></div>');
document.addEventListener('focusin',ev=>highlight(ev.target.closest?.('[data-hl]')?.dataset.hl?.split(',')||[]));
document.addEventListener('focusout',()=>highlight([]));
return {update,highlight}
})();
function paint(){Nations.update(true)}
function hl(cs){Nations.highlight(cs)}
