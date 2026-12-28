/* Manufacturer Wars. All animation and hit testing run in galaxy.js.
   This optional backend sends quads to WebGL 2 in batches. */
window.GalaxyGPU=(()=>{
'use strict';
const vs=`#version 300 es
layout(location=0) in vec2 p;
layout(location=1) in vec2 tex;
layout(location=2) in vec4 colour;
uniform vec2 viewport;
out vec2 uv;
flat out vec4 shade;
void main(){
 uv=tex;
 gl_Position=vec4((p/viewport*2.-1.)*vec2(1.,-1.),0.,1.);
 shade=colour;
}`;
const fs=`#version 300 es
precision highp float;
in vec2 uv;
flat in vec4 shade;
uniform sampler2D src;
out vec4 pixel;
void main(){pixel=texture(src,uv)*shade;}
`;
const full=[0,0,1,1],white=[1,1,1],tints=new Map([['#fff',white],['#ffffff',white]]);
function rgb(key){
 let v=tints.get(key);
 if(!v){
  v=key[0]==='#'?[1,3,5].map(i=>parseInt(key.slice(i,i+2),16)/255):key.match(/\d+/g).slice(0,3).map(x=>x/255);
  if(tints.size>128)tints.clear();
  tints.set(key,v)
 }
 return v
}
function surface(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h;return c
}
const side=2048,capacity=8192,stride=32;
const region=(x,y,w,h)=>[x/side,y/side,w/side,h/side];
const halo=region(2,2,128,128),star=region(139,2,64,64),panel=region(210,2,216,116),thin=region(436,2,10,16);
const cells=Array.from({length:100},(_,k)=>[(k%10)/10,Math.floor(k/10)/10,.1,.1]);
class Screen {
 constructor(gl){
  this.limit=Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE),gl.getParameter(gl.MAX_RENDERBUFFER_SIZE));
  this.gl=gl;this.batch=true;this.sources=new Map();this.maps=new Map();
  const program=this.program=gl.createProgram();
  for(const [type,shader] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
   const sh=gl.createShader(type);gl.shaderSource(sh,shader);gl.compileShader(sh);
   gl.attachShader(program,sh);gl.deleteShader(sh)
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  this.uniform=gl.getUniformLocation(program,'viewport');
  this.data=new Float32Array(stride*capacity);
  this.buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.buffer);
  gl.bufferData(gl.ARRAY_BUFFER,this.data.byteLength,gl.DYNAMIC_DRAW);
  for(let i=0;i<3;i++){
   gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===2?4:2,gl.FLOAT,false,32,i*8)
  }
  const indices=new Uint16Array(capacity*6);
  for(let k=0;k<capacity;k++){
   const j=k*4,i=k*6;
   indices[i]=j;indices[i+1]=j+1;indices[i+2]=j+2;
   indices[i+3]=j+1;indices[i+4]=j+3;indices[i+5]=j+2
  }
  this.elements=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,this.elements);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  gl.disable(gl.DEPTH_TEST);gl.disable(gl.DITHER);
  this.n=0;this.bound=null
 }
 upload(key,src,mips=false){
  const gl=this.gl;
  let map=this.maps.get(key);
  if(!map){map=gl.createTexture();this.maps.set(key,map)}
  gl.bindTexture(gl.TEXTURE_2D,map);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mips?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
  if(mips)gl.generateMipmap(gl.TEXTURE_2D);
  this.sources.set(key,src);return map
 }
 buildAtlas(list){
  const atlas=surface(side,side),c=atlas.getContext('2d',{willReadFrequently:true});
  let g=c.createRadialGradient(66,66,0,66,66,64);
  g.addColorStop(0,'#fff');g.addColorStop(.34,'#ffffff84');g.addColorStop(1,'#ffffff00');
  c.fillStyle=g;c.fillRect(2,2,128,128);
  g=c.createRadialGradient(171,34,0,171,34,32);
  g.addColorStop(0,'#fff');g.addColorStop(.62,'#fff');g.addColorStop(1,'#ffffff00');
  c.fillStyle=g;c.fillRect(139,2,64,64);
  c.fillStyle='#070c1edd';c.shadowColor='#03071c';c.shadowBlur=9;c.beginPath();
  if(c.roundRect)c.roundRect(222,14,192,92,20);else c.rect(222,14,192,92);c.fill();c.shadowBlur=0;
  g=c.createLinearGradient(0,2,0,18);
  g.addColorStop(0,'#ffffff00');g.addColorStop(.5,'#fff');g.addColorStop(1,'#ffffff00');
  c.fillStyle=g;c.fillRect(436,2,10,16);
  this.labels=new Map();this.labelX=0;this.labelY=136;
  this.type=surface(1024,64).getContext('2d',{willReadFrequently:true});
  this.type.font='700 38px system-ui, Arial, sans-serif';this.type.textBaseline='middle';
  this.type.fillStyle='#fff';this.type.shadowColor='#010313';this.type.shadowBlur=6;
  // Labels are painted into one atlas at startup, before the first flight.
  for(const {b} of list){
   this.label(b,c);if(b.length>16)this.label(b.split(' ')[0],c)
  }
  this.label('Пока нет марок',c);
  this.atlas=this.upload('atlas',atlas);this.sources.delete('atlas')
 }
 label(str,base){
  let result=this.labels.get(str);if(result)return result;
  const c=this.type,gl=this.gl;
  const width=Math.min(994,Math.ceil(c.measureText(str).width)),cell=width+24;
  if(this.labelX+cell>=side){this.labelX=0;this.labelY+=64}
  if(this.labelY+64>side){
   this.flush();this.labels.clear();this.labelX=0;this.labelY=136
  }
  c.clearRect(0,0,1024,64);c.fillText(str,12,32,994);
  if(base)base.drawImage(c.canvas,0,0,cell,64,this.labelX,this.labelY,cell,64);
  else{
   gl.bindTexture(gl.TEXTURE_2D,this.atlas);
   gl.texSubImage2D(gl.TEXTURE_2D,0,this.labelX,this.labelY,cell,64,gl.RGBA,gl.UNSIGNED_BYTE,c.canvas)
  }
  result={uv:region(this.labelX,this.labelY,cell,64),width};
  this.labelX+=cell;this.labels.set(str,result);
  return result
 }
 start(s,cam,marks,spiral){
  const gl=this.gl;
  this.w=s.w;this.h=s.h;this.cam=cam;
  if(!this.atlas)this.buildAtlas(s.data.list);
  this.n=0;this.bound=null;
  gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);
  gl.uniform2f(this.uniform,this.w,this.h);
  if(this.sources.get('sky')!==s.sky)this.sky=this.upload('sky',s.sky);
  if(marks?.naturalWidth&&this.sources.get('marks')!==marks)this.marks=this.upload('marks',marks,true);
  if(spiral&&this.sources.get('disc')!==spiral)this.spiral=this.upload('disc',spiral,true);
  this.quad(this.sky,this.w/2,this.h/2,this.w/2,0,0,this.h/2,full,white,1)
 }
 flush(){
  if(!this.n)return;
  const gl=this.gl;
  gl.bindTexture(gl.TEXTURE_2D,this.bound);
  gl.bufferSubData(gl.ARRAY_BUFFER,0,this.data,0,this.n*stride);
  gl.drawElements(gl.TRIANGLES,6*this.n,gl.UNSIGNED_SHORT,0);
  this.n=0
 }
 quad(map,x,y,xx,xy,yx,yy,uv,col,a,add=false){
  if(a<.001||!map)return;
  const rx=Math.abs(xx)+Math.abs(yx),ry=Math.abs(xy)+Math.abs(yy);
  if(x+rx<0||x-rx>this.w||y+ry<0||y-ry>this.h)return;
  if(map!==this.bound||this.n===capacity){this.flush();this.bound=map}
  const b=this.data;let i=this.n++*stride;
  const r=col[0]*a,g=col[1]*a,blue=col[2]*a,alpha=add?0:a;
  for(let j=0;j<4;j++){
   const u=j&1,v=j>>1;
   b[i++]=x+(u?xx:-xx)+(v?yx:-yx);b[i++]=y+(u?xy:-xy)+(v?yy:-yy);
   b[i++]=uv[0]+u*uv[2];b[i++]=uv[1]+v*uv[3];
   b[i++]=r;b[i++]=g;b[i++]=blue;b[i++]=alpha
  }
 }
 sprite(uv,x,y,rx,ry,color,a,map=this.atlas){
  const f=this.cam,k=f.scale;
  this.quad(map,x*k+f.dx,y*k+f.dy,rx*k,0,0,ry*k,uv,rgb(color),a)
 }
 mark(b,x,y,r,a){
  if(this.marks&&cells[b.id])this.sprite(cells[b.id],x,y,r,r,'#fff',a,this.marks);
  else if(b.id<0)this.text(x,y,b.b.slice(0,3),r*.72,'#fff',a,r*2)
 }
 text(x,y,str,size,color,a,max){
  const {uv,width}=this.label(str),q=size/38;
  this.sprite(uv,x,y,Math.min(max,width*q)*.5*(width+24)/width,32*q,color,a)
 }
 box(x,y,w,h,a){this.sprite(panel,x,y,w*.563,h*.63,'#fff',a)}
 glow(x,y,r,color,a,ry=r){this.sprite(halo,x,y,r,ry,color,a)}
 dot(x,y,r,color,a){this.sprite(star,x,y,r*1.22,r*1.22,color,a)}
 spark(x,y,r,color,a){this.quad(this.atlas,x,y,r,0,0,r,star,rgb(color),a)}
 dust(x,y,a,b,co,si,power,radiance,color){
  this.quad(this.atlas,x,y,a*1.07,0,0,b*1.07,halo,rgb(color),.28*power);
  this.quad(this.spiral,x,y,a*co,b*si,-a*si,b*co,full,white,radiance,true)
 }
 line(x,y,ex,ey,color,a,width){
  const {dx,dy,scale:k}=this.cam;
  const u=(ex-x)*k*.5,v=(ey-y)*k*.5;
  const length=Math.sqrt(u*u+v*v);if(length<.03)return;
  const half=Math.max(1,width*k);
  this.quad(this.atlas,x*k+u+dx,y*k+v+dy,u,v,-v*half/length,u*half/length,thin,rgb(color),a*Math.min(1,k*width))
 }
 arc(x,y,rx,ry,tilt,begin,end,color,a,width){
  const {dx,dy,scale:k}=this.cam;
  if(x*k+dx+rx*k<0||x*k+dx-rx*k>this.w||y*k+dy+ry*k<0||y*k+dy-ry*k>this.h)return;
  const ct=Math.cos(tilt),st=Math.sin(tilt);
  const count=Math.min(190,Math.ceil((end-begin)*Math.sqrt(Math.max(rx,ry)*k)*.79)+1);
  const delta=(end-begin)/count,c=Math.cos(delta),s=Math.sin(delta);
  let u=Math.cos(begin),v=Math.sin(begin),px=x+rx*u*ct-ry*v*st,py=y+rx*u*st+ry*v*ct;
  for(let i=0;i<count;i++){
   const next=u*c-v*s;v=u*s+v*c;u=next;
   const xx=x+rx*u*ct-ry*v*st,yy=y+rx*u*st+ry*v*ct;
   this.line(px,py,xx,yy,color,a,width);px=xx;py=yy
  }
 }
 destroy(){
  const gl=this.gl;
  for(const map of this.maps.values())gl.deleteTexture(map);
  gl.deleteBuffer(this.elements);gl.deleteBuffer(this.buffer);gl.deleteProgram(this.program);
  this.sources.clear();this.maps.clear();this.labels.clear();
  if(!gl.isContextLost())gl.getExtension('WEBGL_lose_context')?.loseContext()
 }
}
return canvas=>{
 if(typeof WebGL2RenderingContext==='undefined')return null;
 const gl=canvas.getContext('webgl2',{failIfMajorPerformanceCaveat:true,alpha:false,premultipliedAlpha:false,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:false});
 if(!gl)return null;
 // Some browsers allow WebGL even with CPU-only emulation. Canvas is
 // considerably faster than emulating the GPU for this full-screen scene.
 const info=gl.getExtension('WEBGL_debug_renderer_info');
 const software=info&&/swiftshader|llvmpipe|software|microsoft basic render/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
 if(software||gl.getParameter(gl.MAX_TEXTURE_SIZE)<4096){
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return false
 }
 return new Screen(gl)
}
})();
