'use strict';
const byId = id => document.getElementById(id);
const sizes = {landscape:[1200,628], square:[1200,1200], portrait:[720,900]};
const palettes = {lime:['#102f26','#ddfe70','#4b7860'],blue:['#0e2359','#90cfff','#355a9f'],coral:['#462133','#ff987d','#a74e58']};
const ns = 'http://www.w3.org/2000/svg';
const canvas = byId('canvas');
let format = 'landscape';
const measure = document.createElement('canvas').getContext('2d');
function node(parent, tag, attrs, value) {
  const el = document.createElementNS(ns,tag);
  for (const [k,v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  if (value !== undefined) el.textContent = value;
  parent.append(el);
  return el;
}
function fit(text,width,maxSize,minSize,maxLines) {
  for (let n=maxSize;n>=minSize;n-=2) {
    measure.font = 'bold '+n+'px Arial';
    let lines=[],line='';
    for (const word of text.split(/\s+/)) {
      const next = line ? line+' '+word : word;
      if (line && measure.measureText(next).width>width) {lines.push(line);line=word;}
      else line=next;
    }
    lines.push(line);
    if (lines.length<=maxLines && lines.every(s=>measure.measureText(s).width<=width)) return {n,lines};
  }
  return null;
}
function render() {
  canvas.replaceChildren();
  const [w,h]=sizes[format],wide=format==='landscape',p=format==='portrait';
  const [ink,accent,shade]=palettes[byId('edit').elements.palette.value];
  const brand=byId('brand').value.trim(),headline=byId('headline').value.trim(),action=byId('action').value.trim();
  const words=fit(headline,wide?650:p?624:1060,wide?92:p?76:115,wide?46:p?44:64,wide?3:4);
  const signature=fit(brand,w*.7,p?28:34,18,1);
  const cta=fit(action,wide?518:p?510:900,p?23:28,17,1);
  const error=!(brand&&headline&&action)?'Fill in the brand, headline and call to action.':!words?'Shorten the headline or break up a long word.':!signature?'Shorten the brand name.':!cta?'Shorten the call to action.':'';
  byId('notice').textContent=error;
  byId('size').textContent=w+' × '+h+' px';
  byId('device').textContent=p?'Mobile only':'Desktop and mobile';
  byId('svg').disabled=byId('png').disabled=!!error;
  if(error){canvas.textContent='Preview paused';return;}
  const svg=node(canvas,'svg',{width:w,height:h,viewBox:'0 0 '+w+' '+h,role:'img','aria-label':brand+' — '+headline});
  const pad=p?44:64;
  node(svg,'rect',{id:'Background',width:w,height:h,fill:ink});
  function type(parent,id,x,y,copy,size,color){
    return node(parent,'text',{id,x,y,'font-family':'Arial, sans-serif','font-weight':'700','font-size':size,fill:color},copy);
  }
  type(svg,'Brand',pad,p?68:89,signature.lines[0],signature.n,accent);
  const title=node(svg,'g',{id:'Headline'});
  const center=wide?306:p?258:369;
  const first=center+words.n*(.33-(words.lines.length-1)*.52);
  words.lines.forEach((line,i)=>type(title,'Line-'+(i+1),pad,first+i*words.n*1.04,line,words.n,'#ffffff'));
  const c=node(svg,'g',{id:'Action',transform:'translate('+pad+' '+(h-pad)+')'});
  const label=type(c,'Action-label',0,0,cta.lines[0],cta.n,accent);
  const x=label.getComputedTextLength()+20,y=-cta.n*.36;
  node(c,'path',{d:'M'+x+' '+y+'h32m-12 -12 12 12 -12 12',stroke:accent,'stroke-width':3.5,fill:'none','stroke-linecap':'round','stroke-linejoin':'round'});
  const chart=node(svg,'g',{id:'Journey',transform:wide?'translate(760 94) scale(.9)':p?'translate(116 442) scale(1.15 .68)':'translate(159 636) scale(2.1 .85)'});
  const ratio=wide ? 1 : p ? 0.68/1.15 : 0.85/2.1;
  const dot=(cx,cy,r,fill,stroke,width)=>node(chart,'ellipse',{cx,cy,rx:r*ratio,ry:r,fill,stroke,'stroke-width':width});
  for(let i=0;i<7;i++){
    const fy=34+i*69, end=112+i*43;
    node(chart,'path',{d:'M20 '+fy+' H86 C 216 '+fy+' 183 '+end+' 307 '+end+' H398',stroke:i===3?accent:shade,'stroke-width':i===3?9:4,fill:'none'});
    dot(20,fy,11,i===3?accent:ink,i===3?accent:shade,3);
    dot(398,end,9,i===3?accent:shade,'none',0);
  }
  dot(398,241,25,'none',accent,3);
  dot(149,241,16,accent,'none',0);
}
function download(blob,ext,name){
  const url=URL.createObjectURL(blob),a=document.createElement('a');
  a.download='linkedin-'+name+'.'+ext;a.href=url;a.click();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function exportFile(ext){
  const name=format,svg=canvas.querySelector('svg');
  if(!svg)return;
  const blob=new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml;charset=utf-8'});
  if(ext==='svg'){download(blob,ext,name);return;}
  const img=new Image(), url=URL.createObjectURL(blob);
  img.onload=()=>{
    const c=document.createElement('canvas');[c.width,c.height]=sizes[name];
    c.getContext('2d').drawImage(img,0,0);URL.revokeObjectURL(url);
    c.toBlob(b=>{if(b)download(b,ext,name);else byId('notice').textContent='PNG export failed. Try SVG instead.';});
  };
  img.onerror=()=>{URL.revokeObjectURL(url);byId('notice').textContent='Cannot export this image. Try SVG instead.';};
  img.src=url;
}
byId('edit').addEventListener('submit',e=>e.preventDefault());
byId('edit').addEventListener('input',render);
byId('edit').addEventListener('reset',()=>requestAnimationFrame(render));
const buttons=document.querySelectorAll('[data-size]');
for(const b of buttons)b.addEventListener('click',()=>{
  format=b.dataset.size;
  for(const other of buttons)other.setAttribute('aria-pressed',String(other===b));
  render();
});
for(const ext of ['svg','png'])byId(ext).addEventListener('click',()=>exportFile(ext));
render();
