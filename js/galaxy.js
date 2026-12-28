/* Manufacturer Wars — presentation only. The draft, jokers and garage filters
   continue to be owned by manufacturer.js / events.js. */
window.MWGalaxy=(()=>{
'use strict';
const TAU=Math.PI*2, clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), lerp=(a,b,t)=>a+(b-a)*t;
const ease=t=>(t=clamp(t))*t*(3-2*t);
const ink='#77dfff', violet='#ad8afc', palette=[ink,violet,'#8cb1ff','#49f4d1','#ef96ed'];
function random(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
function plural(n){return n+' '+(n%10===1&&n%100!==11?'марка':[2,3,4].includes(n%10)&&![12,13,14].includes(n%100)?'марки':'марок')}
const btn=(key,label,cls='',attrs='')=>`<button type="button" data-gx="${key}" class="gx-btn ${cls}" ${attrs}>${label}</button>`;
const path={search:'M15.5 15.5 21 21M17.5 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z',expand:'M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6',reduce:'M3 9h6V3m6 0v6h6M3 15h6v6m6 0v-6h6',close:'m6 6 12 12M18 6 6 18',back:'M20 12H4m7-7-7 7 7 7',play:'m7 4 12 8-12 8Z',pause:'M8 5v14m8-14v14',next:'M4 12h16m-6-6 6 6-6 6',menu:'M4 6h16M4 12h16M4 18h16M9 4v4m6 2v4m-7 2v4'};
const icon=k=>`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path[k]}"/></svg>`;
const tool=(k,p,title)=>btn(k,icon(p),'gx-tool',`title="${title}" aria-label="${title}"`);
let scene=null,sprite,art,ambient;
const motion=window.matchMedia?.('(prefers-reduced-motion: reduce)');
function panel(){
 return '<section id="gx-slot" aria-label="Галактика марок"></section>'
}
function read(){
 const m=mwState(), byName=new Map(), list=mwBrands().map((b,i)=>{
  const item={b,i,n:0,owner:m.picks[b]||'',id:Nations.badgeIndex(b),classes:{},cars:[]};
  byName.set(b,item);return item
 });
 for(const c of mwCars()){const o=byName.get(c[0]);o.cars.push(c);o.n++;o.classes[c[5]]=(o.classes[c[5]]||0)+1}
 const started=!!m.order.length, names=[...new Set([...(started?m.order:CPN()),...Object.values(m.picks).filter(Boolean)])];
 const players=names.map((p,i)=>{
  const items=Object.keys(m.picks).filter(b=>m.picks[b]===p&&byName.has(b)).map(b=>byName.get(b));
  return {p,i,items,n:items.reduce((n,v)=>n+v.n,0),color:Nations.color(p)}
 });
 const turn=mwTurn(), free=list.filter(v=>!v.owner);
 return {started,players,turn,list,free,byName,snake:m.snake,count:list.length-free.length,
  total:list.reduce((n,v)=>n+v.n,0),tone:players.find(g=>g.p===turn)?.color||ink}
}

/* Weighted disc packing. Equal seeds keep the waiting field stable on re-renders. */
function cloud(items,cx,cy,rx,ry,idle,prev){
 const points=[],rand=random(1667),n=items.length;
 if(!n)return points;
 const area=items.reduce((s,b)=>s+(1+Math.sqrt(b.n)*.36)**2,0);
 const scale=Math.min(idle?21:16,Math.sqrt(rx*ry*(idle ? .66:.54)/area));
 const phi=2.39996323;
 for(let i=0;i<n;i++){
  const item=items[i],a=phi*i+.35,t=Math.sqrt((i+.35)/n);
  const radius=scale*(1+.36*Math.sqrt(item.n));
  const x=idle?(rand()-.5)*2:Math.cos(a)*t,y=idle?(rand()-.5)*2:Math.sin(a)*t;
  const last=prev?.get(item.b);
  points.push({item,x:last?last.x-cx:x*rx,y:last?last.y-cy:y*ry,r:Math.min(rx*.75,ry*.75,radius)})
 }
 const bound=q=>{
  const mx=Math.max(rx-q.r,1),my=Math.max(ry-q.r,1);
  if(idle){q.x=clamp(q.x,-mx,mx);q.y=clamp(q.y,-my,my)}
  else {const d=Math.hypot(q.x/mx,q.y/my);if(d>1){q.x/=d;q.y/=d}}
 };
 for(let pass=0;pass<60;pass++){
  let change=0;
  for(let i=0;i<n;i++){
   const a=points[i];
   for(let j=0;j<i;j++){
    const b=points[j],dx=a.x-b.x,dy=a.y-b.y,min=a.r+b.r,dd=dx*dx+dy*dy;
    if(dd>=min*min)continue;
    const d=Math.sqrt(dd)||.0001,f=(min-d)*.51/d;
    a.x+=dx*f;a.y+=dy*f;b.x-=dx*f;b.y-=dy*f;change+=min-d
   }
   bound(a)
  }
  if(change<.05)break
 }
 for(const q of points){q.x+=cx;q.y+=cy;q.r*=.79}
 return points
}
function homeLayout(w,h,n){
 const portrait=w<h*1.12;
 const W=portrait?h:w,H=portrait?w:h;
 const hubs=[];
 const pentagon=n===5&&!portrait&&W/H>1.63;
 const positions=[[.15,.258],[.5,.16],[.85,.258],[.85,.745],[.15,.745]];
 for(let i=0;i<n;i++){
  const left=i<Math.ceil(n/2),num=left?Math.ceil(n/2):Math.floor(n/2);
  const f=((left?i:n-1-i)+.5)/num;
  const inset=.026+Math.min(.028,12/H);
  let x,y,u,v;
  if(pentagon){
   x=W*positions[i][0];y=H*positions[i][1];
   u=W*(i===1 ? .155:.12);v=H*(i===1 ? .118:.184)
  }else{
   const arch=.141+.03*Math.abs(f*2-1);
   x=W*(left?arch:1-arch);y=H*(inset+f*(1-2*inset));
   u=Math.min(.102*W,H*.38);v=Math.min(.37,(.45-inset)/num)*H
  }
  hubs.push(portrait?{x:y,y:x,rx:v,ry:u}:{x,y,rx:u,ry:v})
 }
 const cx=W*.5,cy=H*(pentagon ? .616:.5),rx=W*(pentagon ? .208:.214),ry=H*(pentagon ? .296:.458);
 return {hubs,core:portrait?[cy,cx,ry,rx]:[cx,cy,rx,ry]}
}
function satellites(g,hub){
 const {x,y,rx,ry}=hub,n=g.items.length,rows=n<=7?1:n<=22?2:n<=43?3:4;
 const sum=rows*(rows+1)/2;
 let used=0,points=[];
 for(let j=1;j<=rows;j++){
  const count=j===rows?n-used:Math.round(n*j/sum),d=rows===1 ? .8:.57+.37*(j-1)/(rows-1);
  const space=Math.min(rx,ry)*Math.min(rows===1 ? .223:.169/(rows-1),Math.PI*d/Math.max(count,1)*.85);
  for(let k=0;k<count;k++){
   const a=(k+.25*(j%2))*TAU/count-.3+g.i*.36;
   const item=g.items[used++];
   points.push({x:x+Math.cos(a)*rx*d,y:y+Math.sin(a)*ry*d,r:clamp(space*(.78+Math.sqrt(item.n)*.036),2,26),item})
  }
 }
 return points
}
function closeup(g,w,h){
 const n=g.items.length;if(!n)return [];
 const W=Math.min(w*.93,1200),H=h*.87,cols=clamp(Math.round(Math.sqrt(n*W/H*.86)),1,n);
 const rows=Math.ceil(n/cols),dx=Math.min(W/cols,210),dy=Math.min(H/rows,158);
 const big=dx>84&&dy>62, caption=dx>53&&dy>46;
 return g.items.map((item,i)=>{
  const row=Math.floor(i/cols),nr=Math.min(cols,n-row*cols),c=i%cols-(nr-1)/2;
  const x=w*.5+dx*c,y=h*.5+dy*(row-(rows-1)/2)-(caption?10:0);
  const r=Math.max(3,Math.min(dx*.39,(dy-(caption?19:0))*.455,52)*(.7+Math.sqrt(item.n)*.043));
  return {x,y,r,item,label:caption,limit:dx-5,font:big?13:10}
 })
}
function offscreen(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h;return c
}
function dot(ctx,x,y,r,color,a=1){
 ctx.globalAlpha=a;ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill()
}
function glow(ctx,x,y,r,color,a){
 if(a<=0||r<=0)return;
 const g=ctx.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,color);g.addColorStop(.34,color+'84');g.addColorStop(1,color+'00');
 ctx.globalAlpha=a;ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
}
function texture(){
 // A transparent spiral of dust with irregular lanes. Reused at different scales.
 const tile=offscreen(840,840),c=tile.getContext('2d'),rand=random(143);
 c.translate(420,420);glow(c,0,0,400,'#8ab3ff',.25);
 for(let i=0;i<14200;i++){
  const d=Math.pow(rand(),.75),angle=d*4.8+Math.floor(rand()*3)*TAU/3+(.04+rand()**3)*(rand()-.5)*2.8;
  const r=d*360,x=r*Math.cos(angle),y=r*Math.sin(angle);
  const k=(1-d)**.7,shade=palette[i%palette.length];
  if(i%26===0)glow(c,x,y,rand()*48+8,shade,k*.09);
  else dot(c,x,y,rand()*1.46+.26,i%4?shade:'#ffffff',k*(rand()*.65+.12))
 }
 return tile
}
function backdrop(w,h,pr){
 const sky=offscreen(Math.round(w*pr),Math.round(h*pr)),c=sky.getContext('2d'),rand=random(156);
 c.scale(pr,pr);
 const band=(x,y,width,height,r,color,a)=>{
  c.save();c.translate(x,y);c.rotate(r);c.scale(width,height);glow(c,0,0,1,color,a);c.restore()
 };
 band(w*.37,h*.54,w*.68,h*.44,-.31,'#5540ce',.21);
 band(w*.72,h*.38,w*.56,h*.28,-.21,'#107ba6',.2);
 for(let i=0;i<170;i++){
  const u=rand(),k=rand(),x=(u-.5)*1.24,y=-x*.64+Math.sin(u*8)*.07+(rand()-.5)*.48;
  band(w*(x+.5),h*(y+.51),w*(.04+k*.23),h*(.02+.21*k),-.26,k>.49?'#8550ea':'#3e90ef',.013+rand()*.027)
 }
 for(let i=0;i<w*h/234;i++){
  const x=w*rand(),y=h*rand(),r=rand()**4*1.11+.19,color=palette[i%5];
  dot(c,x,y,r,i%3===0?color:'#d4edff',.1+rand()*.52);
  if(i%61===0){
   glow(c,x,y,12,color,.34);
   c.globalAlpha=.48;c.fillStyle='#c3e6ff';c.fillRect(x-.42,y-4,.84,8);c.fillRect(x-3.5,y-.4,7,.8)
  }
 }
 return sky
}
function launchAssets(){
 if(!sprite){
  sprite=new Image();sprite.onload=()=>{if(scene){scene.paintOnce();scene.refreshList()}};
  sprite.src='img/galaxy-brands.webp?v=20261228-g1'
 }
 if(!art)art=texture()
}
function mark(c,item,x,y,r,a){
 if(a<.008||r<=0)return;
 c.globalAlpha=a;
 const i=item.id;
 if(i>=0&&sprite.complete&&sprite.naturalWidth){
  c.drawImage(sprite,i%10*96,Math.floor(i/10)*96,96,96,x-r,y-r,r*2,r*2)
 }else{
  c.fillStyle='#ecf4ff';c.font='bold '+Math.max(8,r*.63)+'px system-ui';c.fillText(item.b.slice(0,3).toUpperCase(),x,y,r*2.3)
 }
}
function text(c,x,y,str,size,color,opacity,max=250){
 c.globalAlpha=opacity;c.font='700 '+size+'px system-ui, Arial, DejaVu Sans, sans-serif';c.fillStyle=color;
 c.fillText(str,x,y,Math.max(1,max))
}
function orbit(c,x,y,rx,ry,tilt,from,to,color,alpha,width=1){
 c.globalAlpha=alpha;c.strokeStyle=color;c.lineWidth=width;
 c.beginPath();c.ellipse(x,y,rx,ry,tilt,from,to);c.stroke()
}
function dust(c,x,y,rx,ry,color,t,strength){
 if(strength<.01)return;
 c.save();c.translate(x,y);c.scale(rx,ry);
 glow(c,0,0,1.22,color,.28*strength);
 c.rotate(t);c.globalAlpha=.89*strength;c.drawImage(art,-1.33,-1.33,2.66,2.66);c.restore()
}
function flare(c,x,y,r,color,a){
 if(a<=0)return;
 glow(c,x,y,r,color,a*.79);
 c.save();c.translate(x,y);c.scale(1,.07);glow(c,0,0,r*1.72,color,a);c.restore();
 dot(c,x,y,clamp(r*.045,1,6),'#f4fcff',a)
}
function links(c,points,color,alpha,limit){
 if(alpha<.01)return;
 c.beginPath();c.globalAlpha=alpha;c.strokeStyle=color;c.lineWidth=.86;
 for(let i=1;i<points.length;i++){
  const a=points[i];let d=limit*limit,b;
  for(let j=0;j<i;j++){
   const q=points[j],s=(a.x-q.x)**2+(a.y-q.y)**2;
   if(s<d){d=s;b=q}
  }
  if(b){c.moveTo(a.x,a.y);c.lineTo(b.x,b.y)}
 }
 c.stroke()
}
const typeName=(n)=>n+' авто';
function chips(classes,brand){
 return '<div class="mw-classes">'+CL.filter(k=>classes[k]).map(k=>brand?garageLink(k+' · '+classes[k],{brands:[brand]},k,'cl cl-'+k):`<span class="cl cl-${k}">${k} · ${classes[k]}</span>`).join('')+'</div>'
}
const badge=b=>b.id<0?`<i>${e(b.b[0])}</i>`:`<i class="gx-logo" style="background-position:${b.id%10*100/9}% ${Math.floor(b.id/10)*100/9}%"></i>`;
const jump=(label,brands)=>garageLink(label,{brands},'','gx-jump');
function shell(){
 const el=document.createElement('div');el.className='gx-stage';
 el.innerHTML=`<div class="gx-bar"><div class="gx-context"></div>
  <div class="gx-actions">${tool('motion','pause','Приостановить анимацию')}${tool('expand','expand','На весь экран')}${tool('settings','menu','Параметры драфта')}</div></div>
  <div class="gx-space"><canvas aria-label="Марки автомобилей и гаражи игроков. Для поиска по названию откройте список марок."></canvas>
  <div class="gx-tip" hidden></div><div class="gx-notice" aria-live="polite"></div></div>
  <div class="gx-foot"></div><div class="gx-float" hidden></div>`;
 return el
}
class Galaxy{
 constructor(){
  this.el=shell();this.$=sel=>this.el.querySelector(sel);
  this.canvas=this.$('canvas');this.ctx=this.canvas.getContext('2d');
  if(!this.ctx)throw Error('Canvas 2D unavailable');
  this.tip=this.$('.gx-tip');this.popup=this.$('.gx-float');this.notice=this.$('.gx-notice');
  this.clock=0;this.frame=0;this.last=0;this.paused=!!motion?.matches;
  this.full=false;this.visible=true;this.panel='';this.hits=[];this.flights=[];this.group='';
  this.transition=null;this.origin=new Map();this.current=new Map();this.selection='';this.hover=null;
  this.tick=t=>{this.frame=0;if(!this.active())return;
   if(!this.last||t-this.last>=1000/(this.ambient?12:this.transition||this.flights.length?62:33)){
    this.clock+=Math.min(80,this.last?t-this.last:16);this.last=t;this.draw()
   }
   this.start()
  };
  this.handleVis=()=>{this.last=0;if(this.active())this.start();else this.stop()};
  this.onSize=()=>this.size();
  this.onKey=ev=>{
   if(this.ambient||pop||mo||ev.defaultPrevented||ev.key!=='Escape')return;
   if(this.panel)this.dismiss();else if(this.selection)this.select('');else if(this.group)this.zoom('');else if(this.full)this.expand()
  };
  this.reduce=ev=>{if(ev.matches&&!this.paused)this.move()};
  this.el.addEventListener('click',ev=>this.click(ev));
  this.el.addEventListener('input',ev=>{if(ev.target.matches('[data-gx-find]'))this.refreshList()});
  this.canvas.addEventListener('pointermove',ev=>{if(ev.pointerType!=='touch')this.point(ev)});
  this.canvas.addEventListener('pointerleave',()=>this.unpoint());
  this.el.addEventListener('change',ev=>{if(ev.target.matches('[data-gx-zoom]'))this.zoom(ev.target.value)});
  document.addEventListener('visibilitychange',this.handleVis);
  document.addEventListener('keydown',this.onKey);
  window.addEventListener('resize',this.onSize);
  motion?.addEventListener?.('change',this.reduce);
  if(window.ResizeObserver){this.ro=new ResizeObserver(this.onSize);this.ro.observe(this.canvas)}
  if(window.IntersectionObserver){this.io=new IntersectionObserver(([v])=>{this.visible=v.isIntersecting;this.handleVis()});this.io.observe(this.el)}
 }
 destroy(){
  this.stop();this.ro?.disconnect();this.io?.disconnect();
  document.removeEventListener('visibilitychange',this.handleVis);document.removeEventListener('keydown',this.onKey);
  window.removeEventListener('resize',this.onSize);motion?.removeEventListener?.('change',this.reduce);
  document.body.classList.remove('gx-immersive');this.el.remove()
 }
 active(){return this.visible&&!document.hidden&&this.el.isConnected&&!this.paused}
 start(){if(this.active()&&!this.frame)this.frame=requestAnimationFrame(this.tick)}
 stop(){if(this.frame)cancelAnimationFrame(this.frame);this.frame=0;this.last=0}
 move(){
  this.paused=!this.paused;
  if(this.paused){this.stop();this.flights=[];this.transition=null;this.paintOnce()}
  else this.start();
  this.tools()
 }
 expand(){
  this.full=!this.full;document.body.classList.toggle('gx-immersive',this.full);
  this.el.classList.toggle('gx-full',this.full);this.tools();this.size()
 }
 tools(){
  this.$('.gx-actions').innerHTML=tool('motion',this.paused?'play':'pause',this.paused?'Включить анимацию':'Приостановить анимацию')+
   tool('expand',this.full?'reduce':'expand',this.full?'Свернуть':'На весь экран')+tool('settings','menu','Параметры драфта')
 }
 size(){
  if(!this.data||!this.el.isConnected)return;
  const w=this.canvas.clientWidth,h=this.canvas.clientHeight;
  if(!w||!h)return;
  const pr=clamp(Math.sqrt(3500000/(w*h)),1,Math.min(2,window.devicePixelRatio||1));
  if(this.w===w&&this.h===h&&this.pr===pr)return;
  this.w=w;this.h=h;this.pr=pr;
  this.canvas.width=Math.round(w*pr);this.canvas.height=Math.round(h*pr);
  this.ctx.setTransform(pr,0,0,pr,0,0);this.ctx.textAlign='center';this.ctx.textBaseline='middle';
  this.sky=backdrop(w,h,pr);this.layout();this.unpoint();
  this.paintOnce()
 }
 layout(){
  if(!this.w)return;
  const {w,h,data:d}=this,pad=Math.min(w,h)*.04;
  const outline=homeLayout(w,h,d.players.length);
  const core=outline.core;
  const stable=this.core&&core.every((x,i)=>x===this.core[i])&&d.started&&this.wasStarted;
  this.core=core;this.wasStarted=d.started;
  this.hubs=d.players.map((g,i)=>({...outline.hubs[i],...g}));
  const view=this.hubs.find(g=>g.p===this.group);
  this.field=d.started?cloud(d.free,...core,false,stable?new Map(this.field.map(q=>[q.item.b,q])):null):cloud(d.list,w/2,h/2,w/2-pad,h/2-pad,true);
  this.satellites=this.hubs.map(g=>satellites(g,g));
  this.zoomed=view?closeup(view,w,h):[];
  this.view=view;
 }
 paintOnce(){if(this.w&&this.data)this.draw()}
 connect(slot){
  const bg=slot===ambient;
  if(bg!==this.ambient){
   this.ambient=bg;
   if(bg){
    this.dismiss();this.unpoint();
    if(this.full)this.expand();
    if(this.group)this.zoom('');
    if(this.selection)this.select('')
   }
  }
  if(this.el.parentElement!==slot)slot.appendChild(this.el);
  const d=read(),old=this.data,stamp=JSON.stringify([d.started,d.turn,d.snake,d.players.map(g=>[g.p,g.color,g.items.map(b=>b.b)])]);
  if(stamp===this.stamp){this.size();this.start();return}
  this.stamp=stamp;this.data=d;
  const launch=old&&!old.started&&d.started&&!d.count;
  const delta=old?.started&&d.started&&old.count<d.count&&old.list.every(v=>!v.owner||d.byName.get(v.b)?.owner===v.owner)?
    d.list.filter(v=>v.owner&&!old.byName.get(v.b)?.owner):[];
  this.dismiss();this.unpoint();this.selection='';
  if(!d.started||delta.length||!d.players.some(g=>g.p===this.group))this.group='';
  this.flights=[];this.transition=null;this.notice.textContent='';
  if(!this.paused&&old&&(launch||delta.length||d.started!==old.started)){
   this.origin=new Map(this.current);
   this.transition={t:this.clock,duration:launch?5300:delta.length?1850:930,launch,reset:!d.started};
   if(delta.length<=4)this.flights=delta.map((item,i)=>({item,t:this.clock+125*i,from:this.origin.get(item.b)}));
  }
  if(!this.ambient&&(launch||delta.length===1))window.fzSound?.('capture');
  if(delta.length===1){
   const b=delta[0];
   this.notice.textContent=b.b+'  →  '+b.owner+'   ·   +'+b.n+' авто';
   this.notice.style.setProperty('--glow',Nations.color(b.owner));
   this.notice.classList.remove('gx-show');void this.notice.offsetWidth;this.notice.classList.add('gx-show')
  }
  this.renderBar();this.tools();this.layout();this.size();this.paintOnce();this.start()
 }
 zoom(player){
  if(player&&!this.data.players.some(g=>g.p===player))return;
  this.dismiss();this.unpoint();
  this.selection='';this.group=player;this.notice.classList.remove('gx-show');
  this.origin=new Map(this.current);this.flights=[];
  this.transition=this.paused?null:{t:this.clock,duration:820,zoom:true};
  this.layout();this.renderBar();this.paintOnce()
 }
 select(brand){
  this.dismiss();this.unpoint();this.selection=brand;this.renderBar();this.paintOnce()
 }
 renderBar(){
  const d=this.data,g=d.players.find(v=>v.p===this.group),b=d.byName.get(this.selection);
  const header=this.$('.gx-context'),footer=this.$('.gx-foot');
  const people=d.players.map(p=>`<option value="${e(p.p)}" ${p.p===this.group?'selected':''}>${e(p.p)} · ${p.n} авто</option>`).join('');
  const dropdown=d.started?`<select data-gx-zoom aria-label="Приблизить гараж игрока"><option value="">Все галактики</option>${people}</select>`:'';
  this.el.style.setProperty('--gx-hue',g?.color||d.tone);
  header.innerHTML=(g?btn('back',icon('back')+' Обзор','gx-quiet'):'<span class="gx-tag">Драфт марок</span>')+dropdown;
  const find=btn('find',icon('search')+' Марки','gx-find');
  const info=(name,sub)=>`<div class="gx-info"><strong>${name}</strong><span>${sub}</span></div>`;
  if(b){
   const pick=!b.owner&&d.turn?`<button type="button" class="gx-btn gx-go" data-a="mw-pick" data-k="${e(b.b)}" data-turn="${e(d.turn)}">Выбрать · ${e(d.turn)} ${icon('next')}</button>`:'';
   footer.innerHTML=tool('clear','close','Отменить выбор')+badge(b)+info(e(b.b),typeName(b.n)+' · '+e(b.owner||'Свободна'))+chips(b.classes,b.b)+jump('Авто ↗',[b.b])+pick
  }else if(g){
   footer.innerHTML=info(e(g.p),plural(g.items.length)+' · '+typeName(g.n))+(g.n?jump('Весь гараж ↗',g.items.map(b=>b.b)):'')+find
  }else{
   const n=d.list.length;
   const status=d.started?(d.turn?'<i class="gx-light"></i>Выбирает '+e(d.turn):'Драфт завершён'):plural(n)+' · '+typeName(d.total);
   const summary=d.started?`<span class="gx-track"><i style="width:${100*d.count/Math.max(n,1)}%"></i></span> ${d.count} из ${n}`:
     d.players.length?'Участников · '+d.players.length+'  /  '+(d.snake?'Змейка':'По кругу'):'Добавьте участников в настройках';
   const start=!d.started?`<button type="button" class="gx-btn gx-go" data-a="mw-start" ${d.players.length?'':'disabled'}>Начать драфт ${icon('next')}</button>`:'';
   footer.innerHTML=info(status,summary)+find+start
  }
  footer.classList.toggle('gx-chosen',!!b)
 }
 dismiss(){this.panel='';this.popup.hidden=true;this.popup.innerHTML=''}
 open(mode){
  if(this.panel===mode)return this.dismiss();
  this.unpoint();this.panel=mode;
  const d=this.data,p=this.popup;
  p.hidden=false;
  p.innerHTML=`<div class="gx-row"><strong>${mode==='settings'?'Параметры драфта':'Марки'}</strong>${tool('dismiss','close','Закрыть')}</div>`;
  if(mode==='settings'){
   p.innerHTML+=`<button class="gx-btn" data-a="mw-snake" ${d.count?'disabled':''}>Порядок · ${d.snake?'Змейка':'По кругу'}</button>
    <p>${d.snake?'В каждом новом круге очередь разворачивается.':'Каждый круг начинается с первого игрока.'} ${d.count?'Порядок закреплён после первого пика.':'Порядок участников определяется случайно на старте.'}</p>
    <div class="gx-order">${d.players.map(g=>`<b style="--gx-hue:${g.color}"><i class="gx-light"></i>${e(g.p)}</b>`).join('')}</div>
    ${d.started?'<button class="gx-btn gx-reset" data-a="mw-reset">Сбросить драфт</button>':''}`;
  }else{
   p.innerHTML+=`<input type="search" data-gx-find placeholder="Найти марку" aria-label="Поиск марки" autocomplete="off">
    <div class="gx-results"></div>`;
   this.refreshList();this.$('[data-gx-find]').focus({preventScroll:true})
  }
 }
 refreshList(){
  if(this.panel!=='find')return;
  const input=this.$('[data-gx-find]'),q=input.value.trim().toLowerCase(),d=this.data;
  const source=this.group?d.players.find(g=>g.p===this.group).items:[...d.free,...d.list.filter(b=>b.owner)];
  const list=source.filter(b=>!q||b.b.toLowerCase().includes(q)||(typeof carSearch==='function'&&b.cars.some(c=>carSearch(c,q))));
  this.$('.gx-results').innerHTML=list.map(b=>btn('choose',badge(b)+`<span>${e(b.b)}<small>${e(b.owner||'Свободна')}</small></span><b>${b.n}</b>`,'gx-option',`data-index="${b.i}"`)).join('')||'<p>Марок нет</p>'
 }
 openCars(item){
  const link=document.createElement('button');link.type='button';link.hidden=true;
  link.dataset.a='garage-cars';link.dataset.scope=JSON.stringify({brands:[item.b]});
  this.el.appendChild(link);link.click();link.remove()
 }
 click(ev){
  const target=ev.target,control=target.closest('[data-gx]'),k=control?.dataset.gx;
  if(k==='expand')this.expand();
  else if(k==='motion')this.move();
  else if(k==='settings'||k==='find')this.open(k);
  else if(k==='dismiss')this.dismiss();
  else if(k==='back')this.zoom('');
  else if(k==='clear')this.select('');
  else if(k==='choose'){
   const b=this.data.list[Number(control.dataset.index)];
   if(this.group){this.dismiss();this.openCars(b)}else this.select(b.b)
  }else if(target===this.canvas){
   if(this.panel)return this.dismiss();
   const hit=this.hit(ev);
   if(hit?.player)this.zoom(hit.player.p);
   else if(hit?.item){
    if(this.group||(!this.data.turn&&!this.data.started)||hit.item.owner)this.openCars(hit.item);
    else this.select(hit.item.b)
   }else if(this.group)this.zoom('');
   else if(this.selection)this.select('')
  }
 }
 hit(ev){
  const box=this.canvas.getBoundingClientRect(),x=ev.clientX-box.left,y=ev.clientY-box.top;
  let best=1,res;
  for(const h of this.hits){
   const distance=((h.x-x)/h.rx)**2+((h.y-y)/h.ry)**2;
   if(distance<=best){best=distance;res=h}
  }
  return res
 }
 unpoint(){
  this.hover=null;this.tip.hidden=true;this.canvas.style.cursor='';
  if(this.paused)this.paintOnce()
 }
 point(ev){
  if(this.panel)return;
  const h=this.hit(ev),k=h?.item?.b||h?.player?.p;
  if(!h)return this.hover&&this.unpoint();
  if(k===this.hover)return;
  this.canvas.style.cursor='pointer';this.hover=k;
  const b=h.item,g=h.player,t=this.tip;
  t.innerHTML=b?`<strong>${e(b.b)}</strong><span>${typeName(b.n)}${b.owner?' · '+e(b.owner):''}</span>${chips(b.classes)}`:
   `<strong>${e(g.p)}</strong><span>${plural(g.items.length)} · ${typeName(g.n)}</span><small>Нажмите, чтобы приблизить</small>`;
  t.hidden=false;
  t.style.left=clamp(h.x-t.offsetWidth/2,4,this.w-t.offsetWidth-4)+'px';
  const above=h.y-Math.min(h.ry,45)-12-t.offsetHeight;
  t.style.top=clamp(above>=0?above:h.y+Math.min(h.ry,45)+12,4,this.h-t.offsetHeight-4)+'px';
  if(this.paused)this.paintOnce()
 }
 draw(){
  const {ctx:c,w,h,data:d,clock:now,transition:tr,view}=this,t=now/1000;
  const u=tr?clamp((now-tr.t)/tr.duration):1,launch=tr?.launch,enter=launch?ease((u-.37)/.5):tr?.reset?1-ease(u):d.started?1:0;
  const zoom=tr?.zoom?(view?ease(u):1-ease(u)):view?1:0;
  const [cx,cy,rx,ry]=this.core;
  const tx=lerp(cx,w*.5,zoom),ty=lerp(cy,h*.5,zoom);
  const mix=tr?ease((now-tr.t)/(tr.zoom?820:tr.duration*.68)):1;
  const smooth=(point,from,factor=mix)=>from?{...point,x:lerp(from.x,point.x,factor),y:lerp(from.y,point.y,factor),r:lerp(from.r,point.r,factor)}:point;
  this.hits=[];this.current.clear();
  c.globalAlpha=1;c.clearRect(0,0,w,h);
  const push=launch ? .17*(1-ease((u-.31)/.65))*ease(u/.33):0;
  c.drawImage(this.sky,-w*push/2,-h*push/2,w*(1+push),h*(1+push));
  for(let i=0;i<64;i++){
   const x=w*(.5+.49*Math.sin(t*.009+i*43.12)),y=h*(.5+.49*Math.cos(t*.009+i*11.32));
   dot(c,x,y,.6+i%3*.37,palette[i%5],.32+.29*Math.sin(i*13+t*.82))
  }
  if(!d.started&&!tr?.reset){
   dust(c,w*.5,h*.52,w*.54,h*.64,violet,.05*t,.32)
  }else{
   dust(c,tx,ty,lerp(rx,w*.45,zoom),lerp(ry,h*.54,zoom),view?.color||'#7f79ff',.058*t+(launch?ease(u)*1.9:0),.43+.51*(1-d.count/d.list.length));
   if(!view){
    for(let i=0;i<3;i++)orbit(c,cx,cy,rx*(1.04+i*.056),ry*(.98+i*.057),-.02+i*.014,.09*t+i*2,.09*t+i*2+2.9,i===0?ink:violet,.17*enter,.87)
   }
   if(launch){
    const flash=Math.sin(Math.PI*clamp((u-.23)/.44));
    flare(c,cx,cy,Math.min(w,h)*.55,'#9bcfff',flash);
    orbit(c,cx,cy,rx*(u+.25),ry*(u+.25),0,0,TAU,ink,flash*.4,1.6)
   }
  }
  const drifting=(q,amount)=>{
   const b=q.item,i=b.i;
   return {...q,x:q.x+Math.sin(i*2.3+t*(.33+i%4*.048))*amount,y:q.y+Math.cos(i*4.186+t*.448)*amount*.88}
  };
  const fields=[],arrivals=new Map();
  const normal=!(tr&&u<(tr.launch ? .8:.67));
  for(const q of this.field){
   const b=q.item,from=this.origin.get(b.b),a=drifting(q,q.r*(d.started ? .14:.26));
   let p=a;
   if(launch&&from){
    const phase=(u-(b.i%9)*.008)/.93,k=ease(phase/.4),v=ease((phase-.39)/.59);
    const ang=k*.53,dx=from.x-cx,dy=from.y-cy;
    const x=cx+(dx*Math.cos(ang)-dy*Math.sin(ang))*(1-k*.84),y=cy+(dy*Math.cos(ang)+dx*Math.sin(ang))*(1-k*.84);
    p={...a,x:lerp(x,a.x,v),y:lerp(y,a.y,v),r:lerp(from.r*(1-k*.68),a.r,v)}
   }else if(tr&&!tr.zoom)p=smooth(a,from);
   this.current.set(b.b,p);fields.push(p)
  }
  const visibility=1-zoom;
  if(visibility>0){
   links(c,fields,ink,(d.started ? .18:.11)*visibility,Math.min(w,h)*(d.started ? .13:.21));
   for(const p of fields){
    const {item:b,x,y,r}=p,i=b.i,hot=b.b===this.hover||b.b===this.selection;
    const light=hot?1:(d.started ? .94:clamp(.74+.095*Math.sin(i*12.44+t*.4)+.22*Math.sqrt(b.n/50)));
    if(r>11||hot)glow(c,x,y,r*(hot?2.5:1.95),hot?d.tone:palette[i%5],(hot ? .45:.11)*visibility);
    if(b.b===this.selection)orbit(c,x,y,r*1.39,r*1.39,0,t,t+5.5,d.tone,.87*visibility,1.9);
    if(!hot)mark(c,b,x,y,r,visibility*light);
    if(normal&&!view)this.hits.push({item:b,x,y,rx:Math.max(12,r*1.1),ry:Math.max(12,r*1.1)})
   }
   for(const p of fields)if([this.selection,this.hover].includes(p.item.b))mark(c,p.item,p.x,p.y,Math.max(p.r*1.22,22),visibility);
  }
  if(d.started&&enter>0){
   for(const g of this.hubs){
    const delay=launch?ease((u-.38-.027*g.i)/.34):1;
    const strength=delay*visibility,hot=this.hover===g.p,on=d.turn===g.p;
    const x=lerp(cx,g.x,delay),y=lerp(cy,g.y,delay);
    const size=(hot?1.06:1)*(.72+.28*Math.sqrt(g.n/Math.max(1,...this.hubs.map(g=>g.n))));
    const a=g.rx*size,b=g.ry*size;
    if(strength>0){
     dust(c,x,y,a*1.1,b*1.1,g.color,t*.092+g.i,(hot||on?1.16:.79)*strength);
     glow(c,x,y,Math.max(24,Math.min(a,b)*.92),g.color,(on||hot ? .52:.29)*strength);
     for(let i=0;i<3;i++){
      const f=t*(i%2?-.23:.18)+g.i*3+i*2;
      const dx=a*(1+i*.073),dy=b*(.77+i*.106);
      orbit(c,x,y,dx,dy,0,f,f+3.9,g.color,strength*(on ? .4:.23)/(1+i*.65),i?1:1.4);
      dot(c,x+dx*Math.cos(f),y+dy*Math.sin(f),on?2.3:1.45,g.color,.95*strength)
     }
     if(normal&&!view)this.hits.push({player:g,x,y,rx:Math.max(41,g.rx*1.02),ry:Math.max(36,g.ry*1.02)})
    }
    const points=[];
    for(const q of this.satellites[g.i]){
     const p=drifting({...q,x:x+(q.x-g.x)*(hot?1.08:1),y:y+(q.y-g.y)*(hot?1.08:1)},q.r*.17);
     const fly=this.flights.find(v=>v.item===q.item);
     if(fly){arrivals.set(fly,p);continue}
     if(view?.p===g.p)continue;
     const pos=tr?smooth(p,this.origin.get(p.item.b)):p;
     points.push(pos);this.current.set(p.item.b,pos)
    }
    if(strength>0){
     links(c,points,g.color,.38*strength,Math.max(a,b)*.95);
     for(const p of points)mark(c,p.item,p.x,p.y,p.r,strength*(hot?1:.94));
     const fs=clamp(Math.min(g.rx*.16,g.ry*.21),10,17);
     const tw=Math.min(g.rx*1.46,Math.max(g.p.length*fs*.64+10,65));
     c.save();c.shadowColor='#040818';c.shadowBlur=6;
     c.globalAlpha=.74*strength;c.fillStyle='#070c1e';c.beginPath();
     if(c.roundRect)c.roundRect(x-tw/2,y-fs*1.4,tw,fs*2.8,fs*.62);
     else c.rect(x-tw/2,y-fs*1.4,tw,fs*2.8);
     c.fill();
     text(c,x,y-fs*.47,g.p,fs,'#f6f8ff',strength,tw-6);
     text(c,x,y+fs*.65,typeName(g.n),Math.max(9,fs*.72),g.color,strength,tw-6);c.restore();
     if(on){
      flare(c,x,y-fs*1.44,Math.min(tw*.49,35),g.color,strength*(.83+.15*Math.sin(t*2)));
      dot(c,x,y-fs*1.44,2.6,g.color,strength)
     }
    }
   }
  }
  if(view){
   const points=this.zoomed.map(q=>smooth(drifting(q,2),this.origin.get(q.item.b)));
   links(c,points,view.color,.24*zoom,Math.max(w,h)*.42);
   for(const p of points){
    const {item:b,x,y,r}=p,hot=this.hover===b.b;
    glow(c,x,y,r*2.09,view.color,hot ? .38:.18);
    mark(c,b,x,y,r*(hot?1.14:1),1);
    this.current.set(b.b,p);
    if(p.label)text(c,x,y+r+10,b.b,p.font,hot?view.color:'#d7e6fb',zoom,p.limit);
    if(normal)this.hits.push({item:b,x,y,rx:Math.max(15,r*1.2),ry:Math.max(15,r+12)})
   }
   if(!points.length)text(c,w/2,h/2,'Здесь появятся марки игрока',15,'#c3cae2',zoom,w-20)
  }
  for(const [f,p] of arrivals){
   const elapsed=clamp((now-f.t)/1440),origin=f.from||{x:cx,y:cy,r:16};
   const dx=p.x-origin.x,dy=p.y-origin.y,color=Nations.color(f.item.owner);
   const path=v=>{
    const k=ease(v),lift=Math.sin(Math.PI*k)*.23;
    return [origin.x+dx*k-dy*lift,origin.y+dy*k+dx*lift]
   };
   const v=clamp((elapsed-.1)/.78),[x,y]=path(v),stretch=Math.sin(v*Math.PI);
   if(stretch>0){
    for(let i=32;i>0;i--){
     const [sx,sy]=path(v-i*.012),a=(1-i/33)*stretch;
     dot(c,sx,sy,(1-i/42)*5,color,a*.58);
     dot(c,sx+Math.sin(i*37)*i*.54,sy+Math.cos(i*4)*i*.42,1.55,color,a)
    }
    flare(c,x,y,64,color,stretch)
   }
   const landing=clamp((elapsed-.73)/.27);
   if(landing>0){
    const a=Math.sin(landing*Math.PI);
    orbit(c,p.x,p.y,landing*60,landing*60,0,0,TAU,color,a*.8,2);
    flare(c,p.x,p.y,77,color,a)
   }
   const r=lerp(origin.r,p.r,ease(v))+stretch*Math.min(40,h*.08);
   mark(c,p.item,x,y,r,1);this.current.set(f.item.b,{x,y,r})
  }
  if(d.started&&!d.turn&&!view&&normal&&!d.free.length){
   const large=Math.min(rx*.162,ry*.29,32),cap=Math.min(2*rx,280);
   text(c,cx,cy-large*.49,'Драфт завершён',Math.max(13,large),'#edf5ff',visibility,cap);
   text(c,cx,cy+large*.65,plural(d.count)+'  ·  '+typeName(d.total),Math.max(10,large*.55),ink,visibility,cap)
  }
  if(tr&&u===1){this.transition=null;this.flights=[];this.origin.clear()}
  c.globalAlpha=1
 }
}
function update(open){
 document.body.classList.toggle('gx-active',!!open);
 let slot=open&&document.getElementById('gx-slot');
 if(open&&!slot&&mwTab!=='draft'&&typeof Image!=='undefined'){
  if(!ambient){
   ambient=document.createElement('div');ambient.className='gx-ambient';
   ambient.setAttribute('aria-hidden','true');ambient.inert=true;document.body.appendChild(ambient)
  }
  slot=ambient
 }else if(ambient){ambient.remove();ambient=null}
 if(!slot){
  scene?.destroy();scene=null;return
 }
 try{
  launchAssets();
  if(!scene)scene=new Galaxy();
  scene.connect(slot)
 }catch(err){
  console.warn('Галактика марок',err);
  scene?.destroy();scene=null;if(slot!==ambient)slot.innerHTML=mwDraftList(mwState(),mwTurn(),mwBrands())
 }
}
return {panel,update}
})();
