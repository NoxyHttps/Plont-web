'use strict';
(()=>{
 const el=id=>document.getElementById(id);
 const looks=[
  ['Inferno','Cuernos, máscara, alas de dragón y capa Eclipse.','Cuernos, Fénix, dragón, chispas y brillo.',3,1,4,1,2],
  ['Boreal','Gorro de invierno, alas de ángel y bufanda polar.','Invierno, alas polares, fantasma, hielo y nieve.',5,2,2,2,3],
  ['Sakura','Orejas de zorro, alas de mariposa y pétalos.','Zorro, alas Sakura, gato, pétalos y órbita.',4,3,1,3,1],
  ['Cosmos','Corona astral, visor, alas Umbría y capa Sakura.','Halo, alas Umbría, abeja, estrellas y órbita.',2,4,3,4,1]
 ];
 let set=1,angle=0,start;
 const model=el('rotateModel');
 function spin(n){
  angle=(n%24+24)%24;
  model.style.backgroundPosition=(angle%6*20)+'% '+Math.floor(angle/6)*100/3+'%';
  model.setAttribute('aria-valuenow',angle*15);
  model.setAttribute('aria-valuetext',angle*15+' grados');
 }
 function loadLook(n){
  set=Number(n);group('look',String(set));
  const [name,desc,bed,...icons]=looks[set-1];
  el('outfit').textContent=name;el('pieces').textContent=desc;el('bedpieces').textContent=bed;
  model.style.backgroundImage='url(assets/turn'+set+'.png)';
  el('gear').replaceChildren(...['hat','wing','pet','trail','aura'].map((k,i)=>{
   const im=new Image(36,36);im.alt='';im.src='assets/gear/'+k+icons[i]+'.png';return im;
  }));
 }
 model.onpointerdown=e=>{if(e.button!==0)return;model.setPointerCapture(e.pointerId);start=[e.clientX,angle]};
 model.onpointermove=e=>{if(model.hasPointerCapture(e.pointerId)&&start)spin(start[1]+Math.round((e.clientX-start[0])/9))};
 model.onpointerup=e=>{if(start&&Math.abs(e.clientX-start[0])<4)spin(angle+3);start=null};
 model.onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1,Home:-angle,End:23-angle}[e.key];if(d!=null){spin(angle+d);e.preventDefault()}};
 el('turn').onclick=el('turnHot').onclick=()=>spin(angle+6);
 el('lookHot').onclick=()=>loadLook(set%4+1);
 action('look',loadLook);loadLook(1);spin(0);
 const panel=el('sandbox'),layer=el('widgets'),range=el('zoom'),anchor=el('anchor');
 const samples=[
  ['Teclas','W A S D','W',.045,.12],['Vida','♥ 18 / 20','Vida 18/20',.045,.41],
  ['Velocidad','4.3 b/s','4.3 b/s',.95,.12],['Nivel','Nivel 16','Nivel 16',.95,.69],
  ['Rumbo','NE · 45°','NE',.49,.09],['Saltos','27 saltos','Saltos 27',.95,.4],
  ['Sesión','12:58','12:58',.045,.7],['FPS','144 FPS',null,.5,.82]
 ];
 const states={},sizes=[85,100,125,150],dyes=Array.from(el('dyes').children);
 const reset=()=>({active:samples.map((item,i)=>({enabled:i<3||i===4,z:100,x:item[3],y:item[4]})),i:0,dye:dyes[0].dataset.dye,z:1,pos:1});
 let ed='java',state,drag;
 const bound=x=>Math.max(0,Math.min(1,x)),bed=()=>ed==='bed';
 const pos=(div,x,y)=>{
  div.style.left=(9+Math.max(0,panel.clientWidth-div.offsetWidth-18)*x)+'px';
  div.style.top=(9+Math.max(0,panel.clientHeight-div.offsetHeight-18)*y)+'px';
 };
 function lay(){
  if(bed()){
   const block=layer.firstElementChild;
   if(block){const [x,y]=[[.5,.85],[0,.04],[1,.04],[.5,.04],[0,.5],[1,.5]][state.pos];block.style.fontSize=sizes[state.z]*.165+'px';pos(block,x,y)}
  }else for(const div of layer.children){
   const i=+div.dataset.idx,s=state.active[i];div.style.fontSize=(s.z*.163)+'px';
   div.setAttribute('aria-pressed',String(i===state.i));pos(div,s.x,s.y)
  }
 }
 function sync(){
  const id=state.i,has=id>=0;
  const scale=bed()?sizes[state.z]:has?state.active[id].z:100;
  range.disabled=!has;range.value=bed()?state.z:scale;
  el('scale').textContent=has?scale+' %':'';
  range.setAttribute('aria-valuetext',scale+' %');
  el('which').textContent=!has?'Elegí un indicador':bed()?'Tamaño del grupo':samples[id][0];
  panel.style.setProperty('--ink',state.dye);group('dye',state.dye);
  anchor.value=anchor.options[state.pos].value;anchor.disabled=!has;lay();
 }
 function paint(){
  layer.replaceChildren();
  const parts=[];
  for(const b of el('mods').children){
   const i=+b.dataset.idx,s=state.active[i];
   b.setAttribute('aria-pressed',String(s.enabled));
   if(!s.enabled)continue;
   if(bed()){parts.push(samples[i][2]);continue}
   const block=document.createElement('button');block.type='button';block.dataset.idx=i;
   block.ariaLabel=samples[i][0]+', mover con las flechas';
   block.textContent=samples[i][1];block.className='tile';
   block.onpointerdown=e=>{
    if(e.button!==0)return;
    block.setPointerCapture(e.pointerId);state.i=i;sync();
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:s.x,top:s.y};
   };
   block.onpointermove=e=>{
    if(!drag||!block.hasPointerCapture(e.pointerId)||drag.id!==e.pointerId)return;
    s.x=bound(drag.left+(e.clientX-drag.x)/Math.max(1,panel.clientWidth-block.offsetWidth-18));
    s.y=bound(drag.top+(e.clientY-drag.y)/Math.max(1,panel.clientHeight-block.offsetHeight-18));
    pos(block,s.x,s.y);
   };
   block.onlostpointercapture=()=>drag=null;
   block.onclick=()=>{state.i=i;sync()};
   block.onkeydown=e=>{
    const step={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(step){e.preventDefault();state.i=i;s.x=bound(s.x+step[0]*.025);s.y=bound(s.y+step[1]*.025);sync()}
   };
   layer.append(block)
  }
  if(bed()&&parts.length){
   const block=document.createElement('div');block.className='tile grouped';
   const mark=document.createElement('b');mark.textContent='P ';block.append(mark);
   parts.forEach((text,i)=>{if(i)block.append(i%2?' · ':'\n');block.append(text)});layer.append(block)
  }
  sync();
 }
 function change(next){
  ed=next;group('ed',ed);state=states[ed]??=reset();
  el('hudinfo').textContent=bed()?'En el juego elegís entre 24 indicadores para un panel con 6 posiciones y 4 tamaños. Probá algunas combinaciones.':'Arrastrá un dato para moverlo y ajustá su tamaño. Tocá los nombres para añadir o quitar. El cliente incluye 26 indicadores.';
  range.min=bed()?0:60;range.max=bed()?3:240;range.step=bed()?1:10;
  anchor.hidden=!bed();el('mods').replaceChildren();
  samples.forEach(([name,,sample],i)=>{
   if(bed()&&!sample)return;
   const b=document.createElement('button');b.textContent=name;b.type='button';b.dataset.idx=i;
   b.onclick=()=>{const s=state.active[i];s.enabled=!s.enabled;if(s.enabled)state.i=i;else if(state.i===i)state.i=state.active.findIndex(x=>x.enabled);paint()};
   el('mods').append(b);
  });
  paint()
 }
 dyes.forEach(b=>b.style.backgroundColor=b.dataset.dye);
 action('dye',d=>{state.dye=d;sync()});action('ed',change);
 el('undo').onclick=()=>{states[ed]=reset();change(ed)};
 range.oninput=()=>{if(bed())state.z=+range.value;else if(state.i>=0)state.active[state.i].z=+range.value;sync()};
 anchor.onchange=()=>{state.pos=anchor.selectedIndex;lay()};
 change('java');new ResizeObserver(lay).observe(panel);
 document.fonts.ready.then(lay);
})();