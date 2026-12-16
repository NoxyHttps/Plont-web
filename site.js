"use strict";
const c={AutoSpin:true,Quiet:false};
const get=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const group=(name,id)=>all("[data-"+name+"]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset[name]===id)));
const action=(name,f)=>all("[data-"+name+"]").forEach(b=>b.addEventListener("click",()=>f(b.dataset[name])));
const q=get("iframe"),theater=get("#theater"),win=get(".window"),bar=get("#large");
function resize(){
 const small=document.body.classList.contains("showing")&&matchMedia("(max-width:590px)").matches;
 q.classList.toggle("mobile",small);
 q.style.transform=small?"none":"scale("+win.clientWidth/1120+")";
 try{q.contentDocument?.body?.classList.toggle("mobile",small)}catch{}
}
new ResizeObserver(resize).observe(win);resize();
function expand(show){
 document.body.classList.toggle("showing",show);resize();
 for(const el of all("header,footer,main>section:not(.demo),.demo>.bar,.demo>.hint"))el.inert=show;
 if(show){get("#shrink").focus()}else bar.focus({preventScroll:true});
}
bar.onclick=()=>expand(true);get("#shrink").onclick=()=>expand(false);
function closeMenu(){get("#links").classList.remove("open");get("#menu").setAttribute("aria-expanded",false)}
get("#menu").onclick=()=>get("#menu").setAttribute("aria-expanded",String(get("#links").classList.toggle("open")));
document.addEventListener("click",e=>{if(!e.target.closest("#menu"))closeMenu()});
addEventListener("keydown",e=>{if(e.key==="Escape"){closeMenu();if(!get("dialog[open]")&&document.body.classList.contains("showing"))expand(false)}});
function modal(name){let d=get("#"+name);document.body.classList.add("locked");d.showModal()}
action("modal",modal);
for(const d of all("dialog")){
 d.onclose=()=>document.body.classList.remove("locked");
 d.onclick=e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}}
}
let pending;
function choose(section){pending=section;q.contentWindow.postMessage({type:"plont-view",section},"*")}
action("page",choose);
action("jump",section=>{get("#demo").scrollIntoView();choose(section)});
q.onload=()=>{resize();if(pending)choose(pending)};
addEventListener("message",e=>{
 if(e.source!==q.contentWindow)return;
 if(e.data?.type==="plont-section"){group("page",e.data.value);pending=null}
 if(e.data?.type==="plont-get")modal("install");
 if(e.data?.type==="plont-close")expand(false);
});
action("status",id=>{group("status",id);get("#detail").textContent=["Navegando por las instancias","Personalizando la skin","Jugando Minecraft Java"][id]});
const notes={vanilla:"Juego base en las 13 versiones disponibles.",fabric:"Para jugar con mods de Fabric. Revisá las dependencias en Modrinth antes de instalarlos.",forge:"Para versiones clásicas. En 1.8.8 y 1.8.9 también podés elegir Plont Lite o Plont 6.0 e importar OptiFine HD U I7 en 1.8.8.",quilt:"Para mods compatibles con Quilt. Cada instancia tiene su propia carpeta de mods."};
function versions(loader){
 group("loader",loader);get("#loaderHelp").textContent=notes[loader];get("#versions").replaceChildren();
 window.plontChoices.filter(x=>x.Kind.includes("/")&&x.Loader===loader).forEach((x,i)=>{
  const item=document.createElement("span");item.textContent=x.Version;item.style.animationDelay=i*17+"ms";get("#versions").append(item)
 })
}
action("loader",versions);versions("vanilla");
const landscape=[["Ocaso","assets/dusk.png"],["Medianoche","demo/sky/sky-grimnight.jpg"],["Pandora","demo/sky/sky-pandora.jpg"]];
action("scene",s=>{
 group("scene",s);const [label,path]=landscape[s];const target=get(".vista");
 target.style.backgroundImage="url("+path+")";get("#skyLabel").textContent=label;
 if(!matchMedia("(prefers-reduced-motion: reduce)").matches)target.animate([{opacity:.45},{opacity:1}],{duration:400})
});
if(!matchMedia("(prefers-reduced-motion: reduce)").matches){
 for(let i=0;i<31;i++){
  let flake=document.createElement("b");
  flake.style.cssText=`left:${(i*41.257)%100}%;height:${1+i%3}px;width:${1+i%3}px;opacity:${.24+i%6*.07};animation-duration:${10+i%13}s;animation-delay:-${(i*7.21)%(10+i%13)}s`;get(".snow").append(flake)
 }
 new IntersectionObserver(([entry])=>all(".snow b").forEach(f=>f.style.animationPlayState=entry.isIntersecting?"running":"paused")).observe(get(".hero"))
}
addEventListener("DOMContentLoaded",()=>mountAvatar(sampleSkin));
