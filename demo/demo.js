"use strict";
(()=>{
 const choices=window.plontChoices;
 const demo=(Id,kind)=>{
  const {Version,Loader,RAM}=choices.find(x=>x.Kind===kind);
  const Plont=["lite","normal","lite89","normal89"].includes(kind);
  return {ID:Id,Name:Id,Version,Loader,RAM,Width:854,Height:480,Chunks:kind==="lite"?4:8,FPS:60,Plont,Lite:kind.startsWith("lite"),Latest:Plont,Splash:Plont,Theme:false,Packs:3,Shaders:0,Worlds:1,Sky:0,Clean:false,Clouds:true,Mods:Plont?["Plont-"+Version+"-6.0.0.jar"]:[]}
 };
 const store={data:{Profile:"Noxy",Skin:sampleSkin,Snow:!matchMedia("(prefers-reduced-motion: reduce)").matches,MCSky:"dusk",Windowed:true,RPC:false,Compact:false,Quiet:false,AutoSpin:true,Volume:24,Selected:"Plont 6.0",Accent:"#ff485f"},choices,instances:[demo("Plont 6.0","normal"),demo("Fabric 1.21.1","1.21.1/fabric"),demo("Plont Lite","lite"),demo("Vanilla 26.4","26.4/vanilla")],job:{},rpc:"Vista previa"};
 const snap=()=>JSON.parse(JSON.stringify(store));
 const catalog=[
  ["indicadores","Indicadores","Mostrá FPS y teclas en el HUD."],
  ["texturas","Texturas nítidas","Un ejemplo de ajustes de texturas para el juego."],
  ["bruma","Bruma","Probá distintos colores de niebla."],
  ["notas","Notas","Marcá tus lugares favoritos del mundo."]
 ].map(([project_id,title,description])=>({project_id,title,description,author:"Ejemplo de la demo"}));
 const links={eula:"https://www.minecraft.net/es-es/eula",mod:"https://modrinth.com/mods",discord:"https://discord.gg/lyros",spotify:"https://open.spotify.com/search/Freddie%20Dredd",optifine:"https://optifine.net/downloads",opticatalog:"https://optifine.net/downloads"};
 const signal=data=>{if(parent!==window) parent.postMessage(data,"*")};
 const select=s=>{if(/^(play|instances|video|accounts|mods|opti|settings|skies|music)$/.test(s))document.querySelector('#rail [data-v="'+s+'"]')?.click()};
 addEventListener("message",e=>{
  if(e.source===window.parent&&typeof e.data?.section==="string"&&e.data.type==="plont-view")select(e.data.section)
 });
 window.plontDemo=async(action,q={})=>{
  const id=q.ID||q.Instance?.ID;
  const entry=store.instances.find(x=>x.ID===id);
  switch(action){
   case "state":return snap();
   case "section":signal({type:"plont-section",value:q.Value});return "Demo web · Discord desconectado";
   case "save":store.data={...q.Data};return true;
   case "create":
    if(!id||id.length>49||/[\\/:*?"<>|]/.test(id)||store.instances.some(x=>x.ID.toLowerCase()===id.toLowerCase()))throw Error("Elegí otro nombre para la instancia.");
    store.instances.unshift(demo(id,q.Kind));store.data.Selected=id;return snap();
   case "configure":
    if(q.Kind==="video"&&(q.Instance.Width<640||q.Instance.Width>7680||q.Instance.Height<360||q.Instance.Height>4320))throw Error("Revisá la resolución.");
    Object.assign(entry,q.Instance);return snap();
   case "client":entry.Latest=entry.Plont=true;entry.Mods=["Plont-"+entry.Version+"-6.0.0.jar",...entry.Mods.filter(m=>!m.startsWith("Plont-"))];return snap();
   case "theme":entry.Theme=q.Value==="on";return snap();
   case "splash":entry.Splash=q.Value==="on";return snap();
   case "resetwindow":Object.assign(entry,{Width:854,Height:480});return snap();
   case "toggle":
    entry.Mods=entry.Mods.map(f=>f!==q.Value?f:f.endsWith(".jar")?f+".disabled":f.replace(/\.disabled$/,""));
    entry.Plont=entry.Mods.some(f=>f.startsWith("Plont-")&&f.endsWith(".jar"));return snap();
   case "search":{
    let hits=catalog.filter(h=>(h.title+" "+h.description).toLowerCase().includes(q.Value.toLowerCase()));
    if(q.Kind!=="relevance")hits.reverse();
    return {hits,total_hits:hits.length}
   }
   case "resolve":return {key:q.Value,files:[{Name:"demo-"+q.Value+".jar",Size:524288}]};
   case "install":{
    const file="demo-"+q.Value+".jar";
    const count=entry.Mods.some(f=>f.startsWith(file))?0:1;
    if(count)entry.Mods.push(file);
    return {state:snap(),count}
   }
   case "link":if(Object.hasOwn(links,q.Value))window.open(links[q.Value],"_blank","noopener,noreferrer");return true;
   case "prepare":case "launch":signal({type:"plont-get"});throw Error("Descargá PlontLauncher en Windows para jugar.");
   default:throw Error("Esta acción se realiza en la aplicación para Windows.")
  }
 };
 addEventListener("DOMContentLoaded",()=>{
  document.addEventListener("click",e=>{
   if(e.target.closest('[data-a="optipick"]')){e.stopImmediatePropagation();notify("La importación del JAR se realiza en la aplicación de Windows.")}
  },true);
  if(parent===window)document.title="Demo · PlontLauncher";
 })
})();
addEventListener("keydown",e=>{if(e.key==="Escape"&&!document.querySelector("dialog[open]")&&parent!==window)parent.postMessage({type:"plont-close"},"*")})
