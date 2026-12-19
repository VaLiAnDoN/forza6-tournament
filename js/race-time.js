/* Compact segmented race-time editor. Original inputs retain persistence handlers. */
(()=>{
const selector='input[data-c],input[data-tkm],input[data-hooltime],input[data-wm],input[data-wr]';
const eligible=e=>e.matches(selector)&&(!e.hasAttribute('data-wr')||(/\|v$/.test(e.dataset.wr)&&WT[Number(e.dataset.wr.split('|')[1])]==='time'));
const key=e=>['c','tkm','hooltime','wm','wr'].map(k=>e.dataset[k]??'').join(';')+';'+(e.dataset.p||'');
const nf=s=>/^(н\/?ф|dnf|nf)$/i.test(s.trim());
function parse(s){let m=s.trim().match(/^(\d+):(\d{1,2})[.,](\d{1,3})$/);return m?[m[1].padStart(2,'0'),m[2].padStart(2,'0'),m[3].padEnd(3,'0')]:null}
let repaint=false,pressed=false,timer;
function requestPaint(){
 repaint=true;
 clearTimeout(timer);
 timer=setTimeout(()=>{
  if(!repaint||pressed||/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName))return;
  repaint=false;render();
 },0)
}
document.addEventListener('pointerdown',()=>{pressed=true},true);
for(const t of ['pointerup','pointercancel'])document.addEventListener(t,()=>{pressed=false;if(repaint)requestPaint()},true);
document.addEventListener('focusout',()=>{if(repaint)requestPaint()},true);
const app=document.getElementById('app');
function decorate(){document.querySelectorAll(selector).forEach(el=>{
if(!eligible(el)||el.dataset.segmented)return;el.dataset.segmented='1';const w=document.createElement('span');w.className='rt-editor';el.before(w);w.append(el);el.hidden=true;el.style.setProperty('display','none','important');
const group=document.createElement('span');group.className='rt-digits';w.append(group);const parts=[];let dirty=false;const initial=parse(el.value)||['','',''];
function display(){const d=nf(el.value);group.classList.toggle('rt-nf',d);parts.forEach(p=>p.disabled=el.disabled||d);button.classList.toggle('rt-active',d);button.setAttribute('aria-pressed',String(d));}
function commit(value,defer=false){if(el.disabled)return false;if(value===undefined){if(!dirty)return;const a=parts.map(p=>p.value);if(a.every(x=>!x))value='';else if(a.some(x=>!x)||+a[1]>59||a.every(x=>+x===0)){notify('Укажите ненулевое время целиком, секунды от 00 до 59');const old=parse(el.value)||['','',''];parts.forEach((p,i)=>p.value=old[i]);dirty=false;return;}else value=Number(a[0])+':'+a[1].padStart(2,'0')+','+a[2].padEnd(3,'0');}dirty=false;if(value===el.value||el.hasAttribute('data-hooltime')&&nf(value))return;el.value=value;const ev=new Event('change',{bubbles:true});ev.rtDefer=defer;el.dispatchEvent(ev);display();if(defer)requestPaint();return true;}
function focus(p){if(p){p.focus();p.select();}}
function nextEditor(){const list=[...document.querySelectorAll(selector)].filter(x=>eligible(x)&&!x.disabled&&!nf(x.value));const n=list[list.indexOf(el)+1];const k=n&&key(n);commit();decorate();if(k){const target=[...document.querySelectorAll(selector)].find(x=>key(x)===k);focus(target?.closest('.rt-editor')?.querySelector('.rt-part'));}}
for(let i=0;i<3;i++){if(i){const sep=document.createElement('span');sep.className='rt-sep';sep.textContent=i===1?':':'.';group.append(sep);}const p=document.createElement('input');p.type='text';p.className='rt-part rt-part-'+i;p.inputMode='numeric';p.autocomplete='off';p.maxLength=i===0?4:i===1?2:3;p.placeholder=i===2?'000':'00';p.value=initial[i];p.setAttribute('aria-label',['Минуты','Секунды','Миллисекунды'][i]+' '+(el.dataset.p||el.placeholder||''));group.append(p);parts.push(p);
p.addEventListener('change',ev=>ev.stopPropagation());p.addEventListener('focus',()=>p.select());p.addEventListener('input',()=>{p.value=p.value.replace(/\D/g,'');dirty=true;if(p.value.length===(i===2?3:2)&&i<2)focus(parts[i+1]);});
p.addEventListener('keydown',ev=>{if(ev.key==='Enter'){ev.preventDefault();nextEditor();}else if(ev.key===':'||ev.key==='.'||ev.key===','){ev.preventDefault();focus(parts[i+1]);}else if(ev.key==='ArrowRight'&&p.selectionEnd===p.value.length&&i<2){ev.preventDefault();focus(parts[i+1]);}else if((ev.key==='ArrowLeft'||ev.key==='Backspace')&&p.selectionStart===0&&p.selectionEnd===0&&i>0){ev.preventDefault();focus(parts[i-1]);}else if(ev.key==='ArrowUp'||ev.key==='ArrowDown'){ev.preventDefault();adjust(ev.key==='ArrowUp'?1:-1);}});
function adjust(delta){const max=[9999,59,999][i];p.value=String(Math.max(0,Math.min(max,Number(p.value)+delta))).padStart(i===2?3:2,'0');dirty=true;}
p.addEventListener('wheel',ev=>{if(document.activeElement!==p)return;ev.preventDefault();adjust(ev.deltaY<0?1:-1);},{passive:false});
p.addEventListener('paste',ev=>{const s=ev.clipboardData.getData('text').trim();let a=parse(s);if(!a&&/^\d{6,9}$/.test(s))a=[s.slice(0,-5),s.slice(-5,-3),s.slice(-3)];if(a){ev.preventDefault();parts.forEach((x,j)=>x.value=a[j]);dirty=true;}else if(nf(s)){ev.preventDefault();commit('НФ');}});
}
const button=document.createElement('button');button.type='button';button.className='rt-dnf';button.textContent='НФ';button.title='Не финишировал / очистить';button.disabled=el.disabled;if(!el.hasAttribute('data-hooltime'))w.append(button);button.addEventListener('pointerdown',ev=>ev.preventDefault());button.addEventListener('click',()=>commit(nf(el.value)?'':'НФ'));display();
w.addEventListener('focusout',ev=>{if(w.contains(ev.relatedTarget))return;commit(undefined,true)});
});}
new MutationObserver(decorate).observe(app,{childList:true,subtree:true});decorate();
})();
