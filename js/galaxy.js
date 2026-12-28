/* Manufacturer Wars — presentation only. The draft, jokers and garage filters
   continue to be owned by manufacturer.js / events.js. */
window.MWGalaxy=(()=>{
'use strict';
const TAU=Math.PI*2, clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), lerp=(a,b,t)=>a+(b-a)*t;
const ease=t=>(t=clamp(t))*t*(3-2*t);
const ink='#77dfff', violet='#ad8afc', palette=[ink,violet,'#8cb1ff','#49f4d1','#ef96ed'];
// Keep a player's actual paint on the galaxy. Lift only low-contrast label colours.
function readable(color){
 const [r,g,b]=color.slice(1).match(/../g).map(v=>parseInt(v,16));
 const brightness=.213*r+.715*g+.072*b;
 if(brightness>=152)return color;
 return 'rgb('+[r,g,b].map(v=>Math.round(lerp(v,255,(152-brightness)/(255-brightness)))).join(',')+')'
}
function random(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
function plural(n){return n+' '+(n%10===1&&n%100!==11?'марка':[2,3,4].includes(n%10)&&![12,13,14].includes(n%100)?'марки':'марок')}
const btn=(key,label,cls='',attrs='')=>`<button type="button" data-gx="${key}" class="gx-btn ${cls}" ${attrs}>${label}</button>`;
const path={search:'M15.5 15.5 21 21M17.5 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z',expand:'M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6',reduce:'M3 9h6V3m6 0v6h6M3 15h6v6m6 0v-6h6',close:'m6 6 12 12M18 6 6 18',back:'M20 12H4m7-7-7 7 7 7',next:'M4 12h16m-6-6 6 6-6 6',menu:'M4 6h16M4 12h16M4 18h16M9 4v4m6 2v4m-7 2v4'};
const icon=k=>`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path[k]}"/></svg>`;
const tool=(k,p,title)=>btn(k,icon(p),'gx-tool',`title="${title}" aria-label="${title}"`);
let scene=null,sprite,art,ambient,fallback=false;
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
  const color=Nations.color(p);
  return {p,i,items,n:items.reduce((n,v)=>n+v.n,0),color,label:readable(color)}
 });
 const turn=mwTurn(), free=list.filter(v=>!v.owner);
 return {started,players,turn,list,free,byName,snake:m.snake,count:list.length-free.length,
  total:list.reduce((n,v)=>n+v.n,0),tone:players.find(g=>g.p===turn)?.color||ink}
}

/* Weighted disc packing. Equal seeds keep the waiting field stable on re-renders. */
function cloud(items,cx,cy,rx,ry,idle,prev,magnification=1){
 const points=[],rand=random(1667),n=items.length;
 if(!n)return points;
 const area=items.reduce((s,b)=>s+(1+Math.sqrt(b.n)*.36)**2,0);
 const scale=Math.min((idle?21:16)*magnification,Math.sqrt(rx*ry*(idle ? .66:.54)/area));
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
function homeLayout(w,h,n,aspect=clamp(w/h*.66,1.16,1.58)){
 const portrait=w<h*1.12;
 const W=portrait?h:w,H=portrait?w:h;
 const hubs=[];
 const pentagon=n===5&&!portrait&&W/H>1.63;
 const positions=[[.15,.246],[.5,.18],[.85,.246],[.85,.748],[.15,.748]];
 for(let i=0;i<n;i++){
  const left=i<Math.ceil(n/2),num=left?Math.ceil(n/2):Math.floor(n/2);
  const f=((left?i:n-1-i)+.5)/num;
  const inset=.026+Math.min(.028,12/H);
  let x,y,u,v;
  if(pentagon){
   x=W*positions[i][0];y=H*positions[i][1];
   u=W*.12;v=H*(i===1 ? .153:.185)
  }else{
   const arch=.141+.03*Math.abs(f*2-1);
   x=W*(left?arch:1-arch);y=H*(inset+f*(1-2*inset));
   u=Math.min(.102*W,H*.38);v=Math.min(.37,(.45-inset)/num)*H
  }
  // Fit the same elliptical disc in every slot. The top slot is shorter,
  // so it gets a smaller disc with exactly the same aspect ratio.
  const radius=Math.min((portrait?v:u)/aspect,portrait?u:v);
  hubs.push({x:portrait?y:x,y:portrait?x:y,rx:radius*aspect,ry:radius})
 }
 const cx=W*.5,cy=H*(pentagon ? .644:.5),rx=W*(pentagon ? .208:.214),ry=H*(pentagon ? .278:.458);
 return {hubs,core:portrait?[cy,cx,ry,rx]:[cx,cy,rx,ry]}
}

function satellites(g,hub,magnification=1){
 const {x,y,rx,ry}=hub,n=g.items.length,rows=n<=7?1:n<=22?2:n<=43?3:4;
 const sum=rows*(rows+1)/2;
 let used=0,points=[];
 for(let j=1;j<=rows;j++){
  const count=j===rows?n-used:Math.round(n*j/sum),d=rows===1 ? .8:.57+.37*(j-1)/(rows-1);
  const space=Math.min(rx,ry)*Math.min(rows===1 ? .223:.169/(rows-1),Math.PI*d/Math.max(count,1)*.85);
  for(let k=0;k<count;k++){
   const a=(k+.25*(j%2))*TAU/count-.3+g.i*.36;
   const item=g.items[used++];
   points.push({x:x+Math.cos(a)*rx*d,y:y+Math.sin(a)*ry*d,r:clamp(space*(.78+Math.sqrt(item.n)*.036),2,26*magnification),item})
  }
 }
 return points
}
// This track outlives the logo flight. If two actions overlap, interpolate
// from the frame on the screen, including a partially collapsed cluster.
function orbitFrame(s){
 const {w,h,clock,data,shift,core}=s;
 const from=shift?.from,elapsed=shift?clock-shift.t:0;
 const span=shift?.span||1,rate=from?clamp(elapsed/span):1;
 const start=shift?.start,reset=shift?.reset;
 const k=from?ease(rate):1;
 const depth=lerp(from?.depth||0,+data.started,k);
 const base=data.started?[core[0]/w,core[1]/h,Math.min(core[2],core[3]*1.51)/w,Math.min(core[3],core[2]*1.23)/h]:[.5,.52,Math.min(.51,.91*h/w),Math.min(.59,.64*w/h)];
 const disc=base.map((v,i)=>lerp(from?.disc[i]??v,v,k));
 const remaining=data.free.length/Math.max(1,data.list.length);
 const light=lerp(from?.light??.49,data.started ? .43+.30*remaining:.49,k);
 const dt=clamp((clock-(s.lastOrbit??clock))/230);
 const nodes=new Map();
 for(const hub of s.hubs){
  const key=hub.p,old=from?.nodes.get(key),existing=old&&old.gate>.00001;
  const offset=start&&!existing ? .36+hub.i*.024:0;
  const entry=start&&!existing?ease((rate-offset)/.39):reset?ease(rate/.81):k;
  const gate=lerp(old?.gate||0,+data.started,entry);
  const gx=hub.x/w,gy=hub.y/h;
  const angle=s.orbits?.nodes.get(key)?.angle??(hub.i*1.628+.37);
  const gx0=existing?old.x:core[0]/w,gy0=existing?old.y:core[1]/h;
  const x=reset?lerp(gx0,.5,entry*.27):lerp(gx0,gx,entry);
  const y=reset?lerp(gy0,.52,entry*.27):lerp(gy0,gy,entry);
  const rx=lerp(existing?old.rx:hub.rx/w,hub.rx/w,reset?0:entry);
  const ry=lerp(existing?old.ry:hub.ry/h,hub.ry/h,reset?0:entry);
  // An opponent taking a large marque must not shrink every other garage.
  const target=.73+.29*(1-Math.exp(-hub.n/42));
  const weight=from&&shift.pick?ease((rate-.33)/.64):entry;
  const size=lerp(existing?old.size:target,target,weight);
  const active=lerp(old?.active||0,+(data.turn===key),weight);
  const hover=lerp(s.orbits?.nodes.get(key)?.hover||0,+(s.hover===key),1-(1-dt)**3);
  const info=reset&&existing?old.info:hub;
  nodes.set(key,{x,y,rx,ry,angle,size,gate,active,hover,info})
 }
 s.lastOrbit=clock;
 if(rate>=1)s.shift=null;
 return s.orbits={nodes,depth,disc,light}
}
function travel(s,to){
 const from=s.camera?.k>0?s.camera.g?.p:'';
 const level=from?s.camera.k:0;
 if(!from&&!to){s.trip=null;return}
 const swap=!!from&&!!to&&from!==to;
 const span=swap?2150:to?1480*(1-level):1120*level;
 s.trip={from,to,level,swap,t:s.clock,span:Math.max(120,span)}
}
function lens(scene,frame){
 const {w,view,trip}=scene,midX=w/2,midY=scene.top+scene.available/2;
 let name=view?.p||'',k=name?1:0;
 if(trip){
  const {from,to,swap,level,t,span}=trip,u=clamp((scene.clock-t)/span);
  if(swap){
   name=u<.5?from:to;
   k=u<.5?level*(1-ease(2*u)):ease(2*u-1)
  }else{
   name=to||from;k=lerp(level,to?1:0,ease(u))
  }
  if(u>=1)scene.trip=null
 }
 const target=frame.nodes.get(name);
 if(!target)k=0;
 const g=target?.info;
 const pan=ease(k*1.19),z=ease(k);
 const sx=g?Math.min(.392/target.rx,scene.available*.394/(target.ry*scene.h)):1,sy=sx;
 const scale=Math.pow(Math.max(1,Math.min(sx,sy)*1.03),z);
 const dx=midX-lerp(midX,(target?.x||0)*w,pan)*scale;
 const dy=midY-lerp(midY,(target?.y||0)*scene.h,pan)*scale;
 return scene.camera={g,k,scale,dx,dy,midX,midY,sx,sy,detail:ease((k-.46)/.54)}
}

function inside(c,scene,cam,points,g,focus,x,y,fs,normal){
 const {scale,dx,dy,detail}=cam;
 const radius=Math.min(60*scene.mag,scene.w*.087,scene.available*.133);
 const labels=[],marks=[];
 const projected=points.map(p=>({...p,x:p.x*scale+dx,y:p.y*scale+dy}));
 for(const a of projected){
  let distance=Infinity,room=170;
  for(const b of projected)if(a!==b){
   const deltaY=Math.abs(a.y-b.y),deltaX=Math.abs(a.x-b.x);
   distance=Math.min(distance,Math.hypot(deltaX,deltaY));
   if(deltaY<38)room=Math.min(room,deltaX-6)
  }
  const b=a.item;
  const maxR=Math.min(radius,distance*.34,Math.max(6,a.x-5),Math.max(6,scene.w-a.x-5));
  const hot=scene.hover===b.b, r=lerp(a.r*scale,Math.min(maxR,radius*(.69+.045*Math.sqrt(b.n))),detail);
  const rw=r/scale;
  glow(c,a.x/scale-dx/scale,(a.y-dy)/scale,rw*1.98,g.color,(hot ? .53:.27)*detail);
  const xx=(a.x-dx)/scale,yy=(a.y-dy)/scale;
  marks.push({b,xx,yy,r:rw*(hot?1.1:1)});
  if(normal&&scene.view?.p===g.p)scene.hits.push({item:b,x:a.x,y:a.y,rx:Math.max(14,r*1.18),ry:Math.max(14,r+13)});
  const labelSpace=Math.min(room,2*(Math.min(a.x,scene.w-a.x)-4));
  if(detail>.01&&distance>48&&labelSpace>44){
   const size=clamp(scene.w/87,10,15*scene.mag);
   const name=b.b.length>16&&labelSpace<103?b.b.split(' ')[0]:b.b;
   labels.push({x:xx,y:yy+rw+(size*.85+3)/scale,name,size:size/scale,color:hot?'#fff':'#dae9ff',width:labelSpace/scale})
  }
 }
 for(const q of marks)mark(c,q.b,q.xx,q.yy,q.r,1);
 if(labels.length){
  if(!c.batch){c.save();c.shadowColor='#03061e';c.shadowBlur=3}
  for(const q of labels)text(c,q.x,q.y,q.name,q.size,q.color,detail,q.width);
  if(!c.batch)c.restore()
 }
 if(!points.length&&detail>.1){
  text(c,x,y+(fs*1.45+24/scale),'Пока нет марок',14/scale,'#dbe4fc',detail,200/scale)
 }
}

function offscreen(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h;return c
}
function dot(ctx,x,y,r,color,a=1){
 if(ctx.batch)return ctx.dot(x,y,r,color,a);
 ctx.globalAlpha=a;ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill()
}
const halos=new Map();
function glow(ctx,x,y,r,color,a){
 if(a<=0||r<=0)return;
 if(ctx.batch)return ctx.glow(x,y,r,color,a);
 let spot=halos.get(color);
 if(!spot){
  if(halos.size>=40)halos.clear();
  spot=offscreen(128,128);
  const p=spot.getContext('2d',{willReadFrequently:true});
  const g=p.createRadialGradient(64,64,0,64,64,64);
 g.addColorStop(0,color);g.addColorStop(.34,color+'84');g.addColorStop(1,color+'00');
 p.fillStyle=g;p.fillRect(0,0,128,128);
  halos.set(color,spot)
 }
 ctx.globalAlpha=a;ctx.drawImage(spot,x-r,y-r,2*r,2*r)
}
// The only image is a continuous radiance field. Stars have a separate,
// screen-space footprint, including when the camera is inside a spiral.
function texture(){
 const img=new Image(),levels=[],sparks=[],rand=random(714);
 for(let i=0;i<1260;i++){
  const r=.035+.90*Math.sqrt(rand()),scatter=rand()<.28?1.3:.32;
  const a=3.05*Math.log(1+7.4*r)-.4+r*.48+(rand()>.5?Math.PI:0)
   +(rand()+rand()+rand()-1.5)*scatter+(rand()<.19?-1.1:0);
  sparks.push({x:r*Math.cos(a),y:r*Math.sin(a),mag:rand()**4,phase:rand()*TAU})
 }
 const result={levels,sparks,at:null};
 result.prepare=()=>{
  if(levels.length!==1)return;
  let source=img,n=img.naturalWidth;
  while(n>256){
   n>>=1;
   const small=offscreen(n,n),ctx=small.getContext('2d',{willReadFrequently:true});
   ctx.drawImage(source,0,0,n,n);
   levels.push(small);source=small
  }
 };
 img.onload=()=>{
  levels.push(img);
  if(!scene?.ctx?.batch)result.prepare();
  result.at=scene?scene.clock-30:-1000;
  scene?.paintOnce()
 };
 img.src='img/galaxy-spiral.webp?v=20261228-g12';
 return result
}
function backdrop(w,h,pr){
 const sky=offscreen(Math.round(w*pr),Math.round(h*pr)),c=sky.getContext('2d',{alpha:false,willReadFrequently:true}),rand=random(156);
 c.scale(pr,pr);
 const fill=c.createLinearGradient(0,h*.08,w,h*.84);
 fill.addColorStop(0,'#050914');fill.addColorStop(.47,'#090e20');fill.addColorStop(1,'#040713');
 c.fillStyle=fill;c.fillRect(0,0,w+1,h+1);
 const band=(x,y,width,height,r,color,a)=>{
  c.save();c.translate(x,y);c.rotate(r);c.scale(width,height);glow(c,0,0,1,color,a);c.restore()
 };
 band(w*.37,h*.54,w*.63,h*.44,-.35,'#513cbb',.125);
 band(w*.74,h*.44,w*.48,h*.29,-.31,'#106cb2',.115);
 for(let i=0;i<100;i++){
  const u=rand(),k=rand(),x=(u-.5)*1.24,y=-x*.64+Math.sin(u*8)*.07+(rand()-.5)*.48;
  band(w*(x+.5),h*(y+.51),w*(.04+k*.23),h*(.02+.21*k),-.26,k>.49?'#8550df':'#3996d7',.012+rand()*.022)
 }
 for(let i=0;i<w*h/230;i++){
  const x=w*rand(),y=h*rand(),r=rand()**6*.82+.21,color=palette[i%5];
  dot(c,x,y,r,i%3===0?color:'#dbe5ff',.13+.55*rand());
  if(i%103===0){
   glow(c,x,y,8,color,.25);dot(c,x,y,.84,'#edfbff',.85);
   c.globalAlpha=.36;c.fillStyle=color;c.fillRect(x-.3,y-3,.6,6);c.fillRect(x-3,y-.3,6,.6)
  }
 }
 c.globalAlpha=1;
 const edge=c.createLinearGradient(0,0,0,h);
 edge.addColorStop(0,'#0408145e');edge.addColorStop(.24,'#04081400');
 edge.addColorStop(.85,'#04081400');edge.addColorStop(1,'#04081436');
 c.fillStyle=edge;c.fillRect(0,0,w,h);
 return sky
}

function launchAssets(){
 if(!sprite){
  sprite=new Image();sprite.onload=()=>{if(scene){scene.paintOnce();scene.refreshList()}};
  sprite.src='img/galaxy-brands.webp?v=20261228-g11'
 }
 if(!art)art=texture()
}
function mark(c,item,x,y,r,a){
 if(a<.008||r<=0)return;
 if(c.batch)return c.mark(item,x,y,r,a);
 c.globalAlpha=a;
 const i=item.id;
 if(i>=0&&sprite.complete&&sprite.naturalWidth){
  const cell=sprite.naturalWidth/10;
  c.drawImage(sprite,i%10*cell,Math.floor(i/10)*cell,cell,cell,x-r,y-r,r*2,r*2)
 }else{
  c.fillStyle='#ecf4ff';c.font='bold '+Math.max(8,r*.63)+'px system-ui';c.fillText(item.b.slice(0,3).toUpperCase(),x,y,r*2.3)
 }
}
function text(c,x,y,str,size,color,opacity,max=250){
 if(c.batch)return c.text(x,y,str,size,color,opacity,max);
 c.globalAlpha=opacity;c.font='700 '+size+'px system-ui, Arial, DejaVu Sans, sans-serif';c.fillStyle=color;
 c.fillText(str,x,y,Math.max(1,max))
}
function orbit(c,x,y,rx,ry,tilt,from,to,color,alpha,width=1){
 if(c.batch)return c.arc(x,y,rx,ry,tilt,from,to,color,alpha,width);
 c.globalAlpha=alpha;c.strokeStyle=color;c.lineWidth=width;
 c.beginPath();c.ellipse(x,y,rx,ry,tilt,from,to);c.stroke()
}
function dust(c,x,y,rx,ry,color,angle,power,scene,cam,phase=0){
 if(power<.001)return;
 const {scale,dx,dy}=cam,px=x*scale+dx,py=y*scale+dy;
 const a=rx*scale*1.18,b=ry*scale*1.18;
 if(px+a<0||py+b<0||px-a>scene.w||py-b>scene.h)return;
 const pr=scene.pixels||scene.pr,{levels,sparks,at}=art;
 const radiance=power*(at===null?0:ease((scene.clock-at)/720));
 const co=Math.cos(angle),si=Math.sin(angle);
 if(c.batch)c.dust(px,py,a,b,co,si,power,radiance,color);
 else{
  c.save();
  c.setTransform(pr,0,0,pr,px*pr,py*pr);
  c.save();c.scale(a,b);
  glow(c,0,0,1.07,color,.28*power);
  if(radiance>0&&levels.length){
   const footprint=2*Math.max(a,b)*pr;
   const lod=clamp(Math.log2(4096/footprint)-.16,0,levels.length-1);
   const i=Math.floor(lod),fade=ease((lod-i-.27)/.46);
   c.rotate(angle);c.globalCompositeOperation='lighter';
   if(fade<1){c.globalAlpha=clamp(radiance*(1-fade));c.drawImage(levels[i],-1,-1,2,2)}
   if(fade>0){c.globalAlpha=clamp(radiance*fade);c.drawImage(levels[i+1],-1,-1,2,2)}
  }
  c.restore()
 }
 const count=Math.min(sparks.length,100+Math.sqrt(a*b)*(c.batch?2:.67));
 const tail=scene.clock*.0012+phase;
 const intensity=power*clamp(Math.sqrt(a*b)/240,.45,1);
 for(let i=0;i<count;i++){
  const s=sparks[i],xx=a*(co*s.x-si*s.y),yy=b*(si*s.x+co*s.y);
  const alpha=intensity*(.8+.2*Math.sin(tail+s.phase))*(.32+.65*s.mag)*Math.min(1,(count-i)/32);
  const r=1/pr*.46+.24+.78*s.mag;
  if(i%83===3){
   if(c.batch){c.spark(px+xx,py+yy,2.2,color,.8*alpha);c.spark(px+xx,py+yy,1.1,'#ecf6ff',alpha)}
   else dot(c,xx,yy,1.05,'#ecf6ff',alpha)
  }else{
   const tint=i%6===1?color:i%8===3?'#adbaff':'#eef7ff';
   if(c.batch)c.spark(px+xx,py+yy,r*.73,tint,alpha);
   else{c.fillStyle=tint;c.globalAlpha=clamp(alpha);c.fillRect(xx-r*.5,yy-r*.5,r,r)}
  }
 }
 if(!c.batch)c.restore()
}

function flare(c,x,y,r,color,a){
 if(a<=0)return;
 glow(c,x,y,r,color,a*.79);
 if(c.batch)c.glow(x,y,r*1.72,color,a,r*.12);
 else{c.save();c.translate(x,y);c.scale(1,.07);glow(c,0,0,r*1.72,color,a);c.restore()}
 dot(c,x,y,clamp(r*.045,1,6),'#f4fcff',a)
}
function links(c,points,color,alpha,limit){
 if(alpha<.01)return;
 if(!c.batch){c.beginPath();c.globalAlpha=alpha;c.strokeStyle=color;c.lineWidth=.86}
 for(let i=1;i<points.length;i++){
  const a=points[i];let d=limit*limit,b;
  for(let j=0;j<i;j++){
   const q=points[j],s=(a.x-q.x)**2+(a.y-q.y)**2;
   if(s<d){d=s;b=q}
  }
  if(b){if(c.batch)c.line(a.x,a.y,b.x,b.y,color,alpha,.86);else{c.moveTo(a.x,a.y);c.lineTo(b.x,b.y)}}
 }
 if(!c.batch)c.stroke()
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
  <div class="gx-actions">${tool('expand','expand','На весь экран')}${tool('settings','menu','Параметры драфта')}</div></div>
  <div class="gx-space"><canvas aria-label="Марки автомобилей и гаражи игроков. Для поиска по названию откройте список марок."></canvas>
  <div class="gx-tip" hidden></div><div class="gx-notice" aria-live="polite"></div></div>
  <div class="gx-foot"></div><div class="gx-float" hidden></div>`;
 return el
}
class Galaxy{
 constructor(){
  this.el=shell();this.$=sel=>this.el.querySelector(sel);
  this.canvas=this.$('canvas');
  if(!fallback&&window.GalaxyGPU){
   try{this.ctx=window.GalaxyGPU(this.canvas)}
   catch(error){console.warn('Графика драфта',error);this.ctx=false}
   // A canvas that has already created a GL context cannot switch to 2D.
   if(this.ctx===false){
    const fresh=this.canvas.cloneNode(false);
    this.canvas.replaceWith(fresh);this.canvas=fresh;fallback=true
   }
  }
  if(!this.ctx)this.ctx=this.canvas.getContext('2d',{alpha:false,willReadFrequently:true});
  this.onLoss=ev=>{
   ev.preventDefault();
   if(scene!==this)return;
   fallback=true;const selected=this.group,full=this.full;
   this.destroy();scene=null;update(true);
   if(full&&scene&&!scene.ambient)scene.expand();
   if(selected&&scene&&!scene.ambient){scene.group=selected;scene.layout();scene.renderBar();scene.paintOnce()}
  };
  if(this.ctx?.batch)this.canvas.addEventListener('webglcontextlost',this.onLoss);
  if(!this.ctx)throw Error('Canvas 2D unavailable');
  if(!this.ctx.batch)art.prepare();
  this.tip=this.$('.gx-tip');this.popup=this.$('.gx-float');this.notice=this.$('.gx-notice');
  this.clock=0;this.frame=0;this.last=0;
  this.full=false;this.panel='';this.hits=[];this.flights=[];this.group='';
  this.transition=null;this.origin=new Map();this.current=new Map();this.selection='';this.hover=null;
  this.tick=t=>{this.frame=0;if(!this.active())return;
   if(!this.last||!this.ambient||t-this.last>=1000/12){
    const delta=this.last?t-this.last:16;
    if(!this.ambient&&this.last&&!this.fast){
     this.cost=this.cost*.85+Math.min(75,delta)*.15
    }
    this.clock+=Math.min(160,delta);this.last=t;this.draw()
   }
   this.start()
  };
  this.handleVis=()=>{this.last=0;if(this.active())this.start();else this.stop()};
  this.onSize=()=>this.size();
  this.onKey=ev=>{
   if(this.ambient||pop||mo||ev.defaultPrevented||ev.key!=='Escape')return;
   if(this.panel)this.dismiss();else if(this.selection)this.select('');else if(this.group)this.zoom('');else if(this.full)this.expand()
  };
  this.el.addEventListener('click',ev=>this.click(ev));
  this.el.addEventListener('input',ev=>{if(ev.target.matches('[data-gx-find]'))this.refreshList()});
  this.canvas.addEventListener('pointermove',ev=>{if(ev.pointerType!=='touch')this.point(ev)});
  this.canvas.addEventListener('pointerleave',()=>this.unpoint());
  this.el.addEventListener('change',ev=>{if(ev.target.matches('[data-gx-zoom]'))this.zoom(ev.target.value)});
  document.addEventListener('visibilitychange',this.handleVis);
  document.addEventListener('keydown',this.onKey);
  window.addEventListener('resize',this.onSize);

  if(window.ResizeObserver){this.ro=new ResizeObserver(this.onSize);this.ro.observe(this.canvas);this.ro.observe(this.$(".gx-bar"));this.ro.observe(this.$(".gx-foot"));this.ro.observe(this.el)}
 }
 destroy(){
  this.stop();this.ro?.disconnect();
  if(this.ctx?.batch){this.canvas.removeEventListener('webglcontextlost',this.onLoss);this.ctx.destroy()}
  document.removeEventListener('visibilitychange',this.handleVis);document.removeEventListener('keydown',this.onKey);
  window.removeEventListener('resize',this.onSize);
  document.body.classList.remove('gx-immersive');this.el.remove()
 }
 active(){return !document.hidden&&this.el.isConnected}
 start(){if(this.active()&&!this.frame)this.frame=requestAnimationFrame(this.tick)}
 stop(){if(this.frame)cancelAnimationFrame(this.frame);this.frame=0;this.last=0}
 expand(){
  this.full=!this.full;document.body.classList.toggle('gx-immersive',this.full);
  this.el.classList.toggle('gx-full',this.full);this.tools();this.size()
 }
 tools(){
  this.$('.gx-actions').innerHTML=tool('expand',this.full?'reduce':'expand',this.full?'Свернуть':'На весь экран')+tool('settings','menu','Параметры драфта')
 }
 size(){
  if(!this.data||!this.el.isConnected)return;
  const w=this.canvas.clientWidth,h=this.canvas.clientHeight;
  if(!w||!h)return;
  const pr=Math.min(this.ctx.batch?this.ctx.limit/Math.max(w,h):Infinity,
   clamp(Math.sqrt(8400000/(w*h)),1,Math.min(2,window.devicePixelRatio||1)));
  const bar=this.$('.gx-bar').getBoundingClientRect?.(),foot=this.$('.gx-foot').getBoundingClientRect?.();
  // Reuse the draft's composition behind every other tab. Hidden controls
  // have zero-height bounds there, which must not stretch the entire world.
  const saved=this.draftSpace;
  const reuse=this.ambient&&saved&&Math.abs(saved.width-w)<=26&&saved.height===h;
  const top=reuse?saved.top:clamp(this.ambient?(w<761?188:170):Math.ceil((bar?.bottom||0)+4),0,h*.42);
  const floor=reuse?saved.floor:clamp(this.ambient?h-86:Math.floor((foot?.top||h)-6),h*.57,h);
  if(!this.ambient&&!this.full)this.draftSpace={width:w,height:h,top,floor};
  const safe=Math.max(1,floor-top);

  if(this.w===w&&this.h===h&&this.pr===pr){
   if(this.top!==top||this.available!==safe){
    if(!this.shift&&this.orbits)this.shift={from:this.orbits,t:this.clock,span:350};
    this.top=top;this.available=safe;this.layout();this.unpoint();this.paintOnce()
   }
   return
  }
  if(this.w&&this.available&&this.transition&&!this.transition.zoom){
   const moved=new Set([...this.origin.values(),...this.flights.map(f=>f.from)]);
   for(const p of moved)if(p){
    p.x*=w/this.w;
    p.y=top+(p.y-this.top)*safe/this.available;
    p.r*=Math.min(w/this.w,safe/this.available)
   }
  }
  this.top=top;this.available=safe;
  this.w=w;this.h=h;this.pr=pr;
  this.sky=backdrop(w,h,pr);this.smallSky=null;
  this.pixels=0;this.fast=false;this.cost=16;
  this.resolution(false);this.layout();this.unpoint();
  this.paintOnce()
 }
 // Keep the coordinate system in CSS pixels. Only the drawing buffer
 // can shrink temporarily on software renderers and slow devices.
 resolution(moving){
  const {w,h,pr,ctx:c,canvas}=this;
  const fast=moving&&(this.fast||!c.batch||this.cost>26);
  const ratio=fast?Math.min(pr,Math.sqrt((c.batch?1600000:990000)/(w*h))):pr;
  if(ratio===this.pixels)return;
  this.fast=ratio<pr;this.pixels=ratio;
  canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
  if(!c.batch){
   c.setTransform(ratio,0,0,ratio,0,0);c.textAlign='center';c.textBaseline='middle';
   if(this.fast&&!this.smallSky){
    const small=this.smallSky=offscreen(canvas.width,canvas.height);
    small.getContext('2d',{alpha:false,willReadFrequently:true}).drawImage(this.sky,0,0,small.width,small.height)
   }
  }
 }
 layout(){
  if(!this.w)return;
  const {w,available:h,top,data:d}=this,pad=Math.min(w,h)*.025;
  // Scale marks, captions and flight envelopes together on larger displays.
  this.mag=clamp(Math.min(w/1920,this.h/1080),1,1.55);
  const outline=homeLayout(w,h,d.players.length,clamp(w/this.h*.78,1.16,1.58));
  const core=outline.core;core[1]+=top;for(const hub of outline.hubs)hub.y+=top;
  const stable=this.core&&core.every((x,i)=>x===this.core[i])&&d.started&&this.wasStarted;
  this.core=core;this.wasStarted=d.started;
  this.hubs=d.players.map((g,i)=>({...outline.hubs[i],...g}));
  const view=this.hubs.find(g=>g.p===this.group);
  this.field=d.started?cloud(d.free,...core,false,stable?new Map(this.field.map(q=>[q.item.b,q])):null,this.mag):cloud(d.list,w/2,top+h/2,w/2-pad,h/2-pad,true,null,this.mag);
  this.satellites=this.hubs.map(g=>satellites(g,g,this.mag));

  this.view=view;
 }
 paintOnce(){if(this.w&&this.data&&!this.frame)this.draw()}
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
  this.stamp=stamp;this.data=d;const was=this.group;
  const launch=old&&!old.started&&d.started&&!d.count;
  const delta=old?.started&&d.started&&old.count<d.count&&old.list.every(v=>!v.owner||d.byName.get(v.b)?.owner===v.owner)?
    d.list.filter(v=>v.owner&&!old.byName.get(v.b)?.owner):[];
  this.dismiss();this.unpoint();this.selection='';
  if(!d.started||delta.length||!d.players.some(g=>g.p===this.group))this.group='';
  if(was!==this.group)travel(this,this.group);
  if(old&&this.orbits){
   const reset=old.started&&!d.started,pick=delta.length>0;
   this.shift={from:this.orbits,t:this.clock,start:launch,reset,pick,span:launch?5150:reset?1950:pick?1720:650}
  }
  this.flights=[];this.transition=null;this.notice.classList.remove('gx-show');this.notice.textContent='';
  if(old&&(launch||delta.length||d.started!==old.started)){
   this.origin=new Map(this.current);
   this.transition={t:this.clock,duration:launch?5300:delta.length?1850:1950,launch,reset:!d.started};
   if(delta.length<=4)this.flights=delta.map((item,i)=>({item,t:this.clock+125*i,from:this.origin.get(item.b)}));
  }
  if(!this.ambient&&(launch||delta.length===1))window.fzSound?.(launch?'galaxyStart':'galaxyPick');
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
  const from=this.group;
  if(player===from)return;
  this.selection='';travel(this,player);this.group=player;this.notice.classList.remove('gx-show');
  this.origin=new Map(this.current);this.flights=[];
  this.transition={t:this.clock,duration:this.trip?.span||120,zoom:true,from};
  if(!this.ambient&&player)window.fzSound?.('galaxyFocus');
  this.view=this.hubs.find(g=>g.p===player);this.renderBar();this.paintOnce()
 }
 select(brand){
  this.dismiss();this.unpoint();this.selection=brand;this.renderBar();this.paintOnce()
 }
 renderBar(){
  const d=this.data,g=d.players.find(v=>v.p===this.group),b=d.byName.get(this.selection);
  const header=this.$('.gx-context'),footer=this.$('.gx-foot');
  const people=d.players.map(p=>`<option value="${e(p.p)}" ${p.p===this.group?'selected':''}>${e(p.p)} · ${p.n} авто</option>`).join('');
  const dropdown=d.started?`<select data-gx-zoom aria-label="Приблизить гараж игрока"><option value="">Все галактики</option>${people}</select>`:'';
  this.el.style.setProperty('--gx-hue',g?.label||readable(d.tone));
  header.innerHTML=(g?btn('back',icon('back')+' Обзор','gx-quiet'):'<span class="gx-tag">Драфт марок</span>')+dropdown;
  const find=btn('find',icon('search')+' Марки','gx-find');
  const info=(name,sub)=>`<div class="gx-info"><strong>${name}</strong><span>${sub}</span></div>`;
  if(b){
   const pick=!b.owner&&d.turn?`<button type="button" class="gx-btn gx-go" data-a="mw-pick" data-k="${e(b.b)}" data-turn="${e(d.turn)}">Выбрать · ${e(d.turn)} ${icon('next')}</button>`:'';
   footer.innerHTML=tool('clear','close','Отменить выбор')+badge(b)+info(e(b.b),typeName(b.n)+' · '+e(b.owner||'Свободна'))+chips(b.classes,b.b)+jump('Авто',[b.b])+pick
  }else if(g){
   footer.innerHTML=info(e(g.p),plural(g.items.length)+' · '+typeName(g.n))+(g.n?jump('Весь гараж',g.items.map(b=>b.b)):'')+find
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
  const box=this.canvas.getBoundingClientRect(),x=(ev.clientX-box.left)*this.w/(box.width||this.w),y=(ev.clientY-box.top)*this.h/(box.height||this.h);
  let best=1,res;
  for(const h of this.hits){
   const distance=((h.x-x)/h.rx)**2+((h.y-y)/h.ry)**2;
   if(distance<=best){best=distance;res=h}
  }
  return res
 }
 unpoint(){
  this.hover=null;this.tip.hidden=true;this.canvas.style.cursor='';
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
 }
 draw(){
  const {ctx:c,w,h,data:d,clock:now,transition:tr,view}=this,t=now/1000;
  const u=tr?clamp((now-tr.t)/tr.duration):1,launch=tr?.launch;
  const frame=orbitFrame(this),enter=frame.depth;
  const cam=lens(this,frame),zoom=cam.k;
  this.resolution(!!this.trip||!!(tr&&!tr.zoom&&(launch||tr.reset)&&u<1));
  const [cx,cy,rx,ry]=this.core;
  const mix=tr?ease((now-tr.t)/(tr.duration*.68)):1;
  const smooth=(point,from,factor=mix)=>from?{...point,x:lerp(from.x,point.x,factor),y:lerp(from.y,point.y,factor),r:lerp(from.r,point.r,factor)}:point;
  this.hits=[];this.current.clear();
  if(c.batch)c.start(this,cam,sprite,art.levels[0]);
  else{
   c.globalAlpha=1;
   c.save();c.resetTransform();c.drawImage(this.fast?this.smallSky:this.sky,0,0);c.restore();
   c.save();c.translate(cam.dx,cam.dy);c.scale(cam.scale,cam.scale)
  }
  for(let i=0;i<64;i++){
   const x=w*(.5+.49*Math.sin(t*.009+i*43.12)),y=h*(.5+.49*Math.cos(t*.009+i*11.32));
   dot(c,x,y,(.6+i%3*.37)/Math.sqrt(cam.scale),palette[i%5],.32+.29*Math.sin(i*13+t*.82))
  }
  const [nx,ny,nw,nh]=frame.disc;
  const fx=w*nx,fy=h*ny,fw=w*nw,fh=h*nh;
  const spin=t*.024+frame.depth*.84;
  dust(c,fx,fy,fw,fh,'#7265eb',spin,frame.light*(1-zoom),this,cam);
  glow(c,fx,fy,Math.min(fw,fh)*.44,'#0b1025',(.23+.34*enter*frame.light/.73)*(1-zoom));
  if(enter>0&&zoom<1){
   for(let i=0;i<3;i++)orbit(c,fx,fy,fw*(1.04+i*.056),fh*(.98+i*.057),-.02+i*.014,.09*t+i*2,.09*t+i*2+2.9,i===0?ink:violet,.17*enter*(1-zoom),.87)
  }
  if(launch){
   const flash=Math.sin(Math.PI*clamp((u-.23)/.44));
   flare(c,fx,fy,Math.min(w,h)*.44,'#9bcfff',flash*.8);
   orbit(c,fx,fy,fw*(u+.25),fh*(u+.25),0,0,TAU,ink,flash*.4,1.6)
  }

  const drifting=(q,amount)=>{
   const b=q.item,i=b.i;
   return {...q,x:q.x+Math.sin(i*2.3+t*(.33+i%4*.048))*amount,y:q.y+Math.cos(i*4.186+t*.448)*amount*.88}
  };
  const fields=[],arrivals=new Map();
  const normal=!this.trip&&!(tr&&u<(tr.zoom ? .96:tr.launch ? .8:.67));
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
  const visibility=1-ease((zoom-.14)/.71);
  if(visibility>0){
   links(c,fields,ink,lerp(.11,.18,enter)*visibility,Math.min(w,h)*lerp(.21,.13,enter));
   for(const p of fields){
    const {item:b,x,y,r}=p,i=b.i,hot=b.b===this.hover||b.b===this.selection;
    const light=hot?1:lerp(clamp(.74+.095*Math.sin(i*12.44+t*.4)+.22*Math.sqrt(b.n/50)),.94,enter);
    if(r>11||hot)glow(c,x,y,r*(hot?2.5:1.95),hot?d.tone:palette[i%5],(hot ? .45:.11)*visibility);
    if(b.b===this.selection)orbit(c,x,y,r*1.39,r*1.39,0,t,t+5.5,d.tone,.87*visibility,1.9);
    p.light=light;
    if(normal&&!view)this.hits.push({item:b,x,y,rx:Math.max(12,r*1.1),ry:Math.max(12,r*1.1)})
   }
   for(const p of fields)if(p.item.b!==this.selection&&p.item.b!==this.hover)mark(c,p.item,p.x,p.y,p.r,visibility*p.light);
   for(const p of fields)if(p.item.b===this.selection||p.item.b===this.hover)mark(c,p.item,p.x,p.y,Math.max(p.r*1.22,22),visibility);
  }
  if(d.started||this.shift||enter>0){
   for(const g of this.hubs){
    const body=frame.nodes.get(g.p);
    const {gate,hover,active,angle}=body;
    const focus=cam.g?.p===g.p&&zoom>0;
    const strength=gate*(focus?1:visibility);
    const ax=focus?lerp(1,cam.sx/cam.scale,cam.detail):1,ay=focus?lerp(1,cam.sy/cam.scale,cam.detail):1;
    const x=w*body.x,y=h*body.y;
    const expansion=lerp(body.size*(1+hover*.045),1,focus?zoom:0);
    const a=body.rx*w*expansion*ax,b=body.ry*h*expansion*ay;
    const hot=Math.max(hover,active),light=lerp(hot,.56,zoom);
    if(strength>.0001){
     dust(c,x,y,a*1.1,b*1.1,g.color,t*.045+angle,(.58+.18*light)*strength,this,cam,angle);
     glow(c,x,y,Math.max(24,Math.min(a,b)*.92),g.color,(.26+.22*light)*strength);
     for(let i=0;i<3;i++){
      const f=t*(i%2?-.23:.18)+angle+i*2;
      const dx=a*(1+i*.073),dy=b*(.77+i*.106);
      orbit(c,x,y,dx,dy,0,f,f+3.9,g.color,strength*(.23+.17*active)/(1+i*.65),(i?1:1.4)/cam.scale);
      dot(c,x+dx*Math.cos(f),y+dy*Math.sin(f),(1.45+.85*active)/cam.scale,g.color,.95*strength)
     }
     if(d.started&&normal&&!view&&gate>.85)this.hits.push({player:g,x,y,rx:Math.max(41,g.rx*1.02),ry:Math.max(36,g.ry*1.02)})
    }

    const points=[];
    for(const q of this.satellites[g.i]){
     const p=drifting({...q,x:x+(q.x-g.x)*ax,y:y+(q.y-g.y)*ay},q.r*.17);
     const fly=this.flights.find(v=>v.item===q.item);
     if(fly){arrivals.set(fly,p);continue}
     const pos=tr&&!tr.zoom?smooth(p,this.origin.get(p.item.b)):p;
     points.push(pos);this.current.set(p.item.b,pos)
    }
    if(strength>0){
     links(c,points,g.color,.38*strength/cam.scale,Math.max(a,b)*.95);
     const base=clamp(Math.min(g.rx*.16,g.ry*.21),10,17*this.mag);
     const fs=focus?lerp(base,clamp(w/60,14,25*this.mag)/cam.scale,zoom):base;
     const cap=focus?1/cam.scale:1;
     if(focus)inside(c,this,cam,points,g,focus,x,y,fs,normal);
     else for(const p of points)mark(c,p.item,p.x,p.y,p.r,strength*(.94+.06*hover));
     const tw=Math.min(g.rx*1.46,Math.max(g.p.length*fs*.64+14*cap,72*cap*this.mag));
     if(c.batch)c.box(x,y,tw,fs*2.8,strength);
     else{
     c.save();c.shadowColor='rgba(4,8,24,'+strength+')';c.shadowBlur=6;
     c.globalAlpha=.84*strength;c.fillStyle='#070c1e';c.beginPath();
     if(c.roundRect)c.roundRect(x-tw/2,y-fs*1.4,tw,fs*2.8,fs*.62);
     else c.rect(x-tw/2,y-fs*1.4,tw,fs*2.8);
     c.fill()
     }
     text(c,x,y-fs*.47,g.p,fs,'#f6f8ff',strength,tw-6*cap);
     text(c,x,y+fs*.65,typeName(body.info.n),Math.max(9*cap,fs*.72),g.label,strength,tw-6*cap);if(!c.batch)c.restore();
     if(active>0&&zoom<1){
      flare(c,x,y-fs*1.44,Math.min(tw*.49,35),g.color,strength*active*(1-zoom)*(.83+.15*Math.sin(t*2)));
      dot(c,x,y-fs*1.44,2.6,g.color,strength*active*(1-zoom))
     }
    }
   }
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
   const r=lerp(origin.r,p.r,ease(v))+stretch*Math.min(40*this.mag,h*.08);
   mark(c,p.item,x,y,r,1);this.current.set(f.item.b,{x,y,r})
  }
  if(d.started&&!d.turn&&!view&&normal&&!d.free.length){
   const large=Math.min(rx*.162,ry*.29,32*this.mag),cap=Math.min(2*rx,280);
   text(c,cx,cy-large*.49,'Драфт завершён',Math.max(13,large),'#edf5ff',visibility,cap);
   text(c,cx,cy+large*.65,plural(d.count)+'  ·  '+typeName(d.total),Math.max(10,large*.55),ink,visibility,cap)
  }
  if(c.batch)c.flush();else c.restore();
  if(tr&&u===1){this.transition=null;this.flights=[];this.origin.clear()}
  if(!c.batch)c.globalAlpha=1
 }
}
function update(open){
 document.body.classList.toggle('gx-active',!!open);
 let slot=open&&document.getElementById('gx-slot');
 document.body.classList.toggle('gx-draft',!!slot);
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
  console.warn('Галактика марок',err);document.body.classList.remove('gx-draft');
  scene?.destroy();scene=null;if(slot!==ambient)slot.innerHTML=mwDraftList(mwState(),mwTurn(),mwBrands())
 }
}
return {panel,update}
})();
