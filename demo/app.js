"use strict";
const $=s=>document.querySelector(s), E=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const I=(icon,cls="")=>`<svg class="${cls}" aria-hidden="true"><use href="icons.svg#${icon}"></use></svg>`;
const btn=(a,t,i='',cls="btn",v="",extra="")=>`<button type="button" data-a="${a}" data-v="${E(v)}" class="${cls}" ${extra}>${i?I(i):""}${t}</button>`;
const ico=(a,i,t,v="",cls="")=>btn(a,"",i,"ico "+cls,v,`title="${E(t)}" aria-label="${E(t)}"`);
const link=(k,label,i="external-link",c="text")=>btn("link",label,i,c,k);
const go=(page,t,i="",c="btn")=>btn("go",t,i,c,page);
const input=(id,label,v,attr="")=>`<label class="field"><span>${label}</span><input id="${id}" value="${E(v)}" ${attr}></label>`;
const range=(id,label,value,min,max,step=1,unit="")=>`<label class="field"><span>${label}<output>${value}${unit}</output></span><input id="${id}" type="range" data-unit="${unit}" min="${min}" max="${max}" step="${step}" value="${value}"></label>`;
const check=(id,label,on)=>`<label class="check">${label}<input id="${id}" type="checkbox" ${on?"checked":""}></label>`;
const sel=(id,label,items,value)=>`<label class="field"><span>${label}</span><select id="${id}">${items.map(([v,t])=>`<option value="${E(v)}" ${String(v)===String(value)?"selected":""}>${E(t)}</option>`).join("")}</select></label>`;
const title=(t,cap="",extra="")=>`<div class="title"><div><h1>${t}</h1>${cap?`<p>${cap}</p>`:""}</div><div class="right">${extra}</div></div>`;
const meta=(t,s="")=>`<span class="meta"><strong class="clip">${E(t)}</strong>${s?`<small class="clip">${E(s)}</small>`:""}</span>`;
const row=(i,t,s,tail="")=>`<div class="row"><span class="round">${I(i)}</span>${meta(t,s)}${tail}</div>`;
const empty=(t,s,b="")=>`<div class="empty"><h2>${t}</h2><p>${s}</p>${b}</div>`;
const val=id=>$("#"+id).value.trim(), num=id=>+val(id), on=id=>$("#"+id).checked;
const sky={
 stars:["Noche Plont","art/stars.png"],
 dusk:["Ocaso","art/dusk.png"],neon:["Neón","sky/sky-neonsky.jpg"],blue:["Aire","sky/sky-light_blue.jpg"],gray:["Niebla","sky/Chill_gray.png"],
 pink:["Rosa","sky/sky-light_pink.jpg"],night:["Medianoche","sky/sky-grimnight.jpg"],void:["Violeta","sky/sky-purplevoid.jpg"],
 pandora:["Pandora","sky/sky-pandora.jpg"],mine:["Cúmulos","sky/Minesky.png"],retro:["2006","sky/sky2006.png"],
 ruby:["Granate","radial-gradient(circle at 70% 36%,#ffae91 0 7%,transparent 7.3%),linear-gradient(174deg,#1c0b25,#ab2d49 58%,#e68e73 65%,#301630 76%)"],
 lagoon:["Laguna","radial-gradient(ellipse at 75% 80%,#79faea44,transparent 65%),linear-gradient(#07121e,#155579 54%,#77eac8 65%,#0d243c 66%)"]
};
const bg=id=>{let t=(sky[id]||sky.dusk)[1];return t.includes("gradient")?t:"url('"+t+"')"};
const themes=["#ff485f","#78df87","#82b4ff","#d1a1ff","#ffd066","#eeeeee"];
const pages={play:["Inicio","grid-2x2"],instances:["Instancias","box"],mods:["Mods","puzzle"],video:["Rendimiento","sliders-horizontal"],accounts:["Vestidor","user-round"],skies:["Paisajes","cloud-moon"],music:["Música","music-2"],settings:["Ajustes","settings"],opti:["OptiFine","bolt"]};
let state,c,view="play",trail=[],timer,filter="discover",searchText="",pageNum=0,results=null,activePlan="",serial=0,saving=Promise.resolve(),busy=false,sort="relevance";
const dialog=$("#dialog"),page=$("#page"),audio=$("#audio");
const inst=()=>state.instances.find(i=>i.ID===c.Selected)||state.instances[0];
const mcLabel=i=>i?i.Version+"   ·   "+i.Loader[0].toUpperCase()+i.Loader.slice(1):"Sin instancia";
const count=i=>i.Mods.filter(x=>x.endsWith(".jar")).length;
const modLabel=i=>count(i)===1?"1 mod":count(i)+" mods";
const addInstance=()=>btn("new","Nueva instancia","plus","btn primary");
const instMissing=()=>empty("Creá una instancia","Elegí Plont o una versión de Java Edition.",addInstance());
const tile=(a,v,p,t,s)=>btn(a,`<span class="cover" style="background-image:${bg(p)}"></span>${meta(t,s)}`,"","tile",v);
const poseBtn=(id,label,icon)=>`<button data-pose="${id}" type="button" title="${label}" aria-label="${label}" class="ico">${I(icon)}</button>`;
const mannequin=()=>`<canvas id="model" tabindex="0" width="440" height="530" aria-label="Vista 3D de la skin. Arrastrá para girar o usá las flechas izquierda y derecha."></canvas>`;
const posebar=()=>`<div class="poses">${poseBtn("spin","Rotación automática","refresh-cw")+poseBtn("walk","Animar pasos","move")+poseBtn("back","Ver el otro lado","undo-2")+poseBtn("reset","Reiniciar pose","focus")}</div>`;

async function api(Action,payload={}){
 if(window.plontDemo)return window.plontDemo(Action,payload);
 const r=await fetch("api",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({Action,...payload})});
 if(!r.ok)throw Error("No se pudo comunicar con PlontLauncher.");
 const rep=await r.json();if(rep.error)throw Error(rep.error);return rep.result;
}
function update(data){state=data;c=data.data;theme()}
function theme(){
 snow();
 document.body.classList.toggle("compact",c.Compact);document.body.classList.toggle("quiet",c.Quiet);
 document.documentElement.style.setProperty("--accent",themes.includes(c.Accent)?c.Accent:themes[0]);
}
function save(patch){
 const next={...c,...patch};let nextJob=saving.then(async()=>{await api("save",{Data:next});c=state.data=next;theme()});saving=nextJob.catch(()=>{});return nextJob
}
function notify(s,bad=false){
 if(bad&&dialog.open){$("#problem").textContent=s;return}
 let n=$("#notice");clearTimeout(timer);n.hidden=false;n.textContent=s;n.className=bad?"err":"";timer=setTimeout(()=>n.hidden=true,bad?6200:3300)
}
function modal(t,body){
 dialog.innerHTML=`<div class="split"><h2>${t}</h2>${ico("close","x","Cerrar")}</div><div class="fields">${body}</div><div id="problem" class="error"></div>`;
 if(!dialog.open)dialog.showModal()
}
function navigate(next,ignored,remember=true){
 if(!pages[next])return;
 serial++;
 if(remember&&next!==view){trail.push(view);if(trail.length>24)trail.shift()}
 view=next;dialog.close();page.scrollTop=0;render();snow()
}
function topBar(){
 const user=c.Profile||"Elegir nombre";
 $("#top").innerHTML=`<button class="brand" data-a="home"><img src="art/plont.png" alt=""><span>PlontLauncher</span></button><div class="sep"></div>${ico("back","chevron-left","Volver")}<span class="crumb">${pages[view][0]}</span><div class="spacer"></div>${ico("refresh","refresh-cw","Actualizar") +ico("help","circle-help","Ayuda")}<button class="avatar" data-a="go" data-v="accounts"><canvas class="portrait" width="8" height="8"></canvas><span>${E(user)}</span></button>`;
 const rail=id=>btn("go",`<span>${pages[id][0]}</span>`,pages[id][1],"rail "+(view===id?"on":""),id,`title="${pages[id][0]}" aria-label="${pages[id][0]}"`);
 $("#rail").innerHTML='<small>JUEGO</small>'+["play","instances","mods","video","opti"].map(rail).join("")+'<small>PERSONALIZAR</small>'+["accounts","skies","music"].map(rail).join("")+'<div class="spacer"></div>'+btn("link","<span>Discord</span>","headset","rail","discord",'title="Unirse a Lyros" aria-label="Discord"')+rail("settings")
}
function play(){
 const i=inst();if(!i)return instMissing();
 return `<div class="launchgrid"><div class="stack"><div class="hero ${c.MCSky==="stars"?"stars":""}" style="--picture:${bg(c.MCSky)}">
 <button type="button" data-a="appearance" data-v="${E(i.ID)}" class="herobadge" title="Interfaz y contenido"><img src="art/plont.png" alt="">${i.Latest?"PLONT CLIENT 6.0":i.Plont?"ACTUALIZAR PLONT":"INTERFAZ Y CONTENIDO"} ${I("chevron-right")}</button>${ico("go","palette","Elegir paisaje","skies","tint")}
 <div class="heroMain"><h1 class="clip">${E(i.Name)}</h1><p>${E(mcLabel(i))} <span>·</span> ${modLabel(i)} <span>·</span> ${i.RAM} MiB</p>
 <div class="actions">${btn("launch","Jugar","play","launch")}${btn("switcher","Cambiar instancia"+I("chevron-down"),"","btn switch")}</div></div></div>
 <div class="split quicktitle"><h2>Mis instancias</h2>${go("instances","Ver todas","layers","text")}</div>
 <div class="quickgrid">${[i,...state.instances.filter(x=>x!==i)].slice(0,2).map(x=>tile("use",x.ID,x.Plont?"stars":x.Loader==="vanilla"?"blue":"mine",x.Name,mcLabel(x))).join("")}
 ${btn("new","Nueva","plus","tile add")}</div>
 </div>
 <div class="stack side"><div class="panel player"><div class="split"><span class="eyebrow">PERFIL LOCAL</span>${ico("go","user-round","Editar perfil","accounts")}</div>
 <div class="stage">${mannequin()}</div>
 <strong class="clip">${E(c.Profile||"Tu personaje")}</strong>
 ${go("accounts",c.Profile?"Editar skin":"Elegir nombre","palette","btn plain")}</div>
 <div class="panel pocket">${row("puzzle","Modrinth",modLabel(i)+(count(i)===1?" activo":" activos"),ico("go","chevron-right","Ver mods","mods"))}${row("headset","Lyros","Comunidad de Discord",ico("link","external-link","Unirse a Lyros","discord"))}</div></div></div>`
}
function instances(){
 return title("Instancias","Cada instalación conserva sus mundos, mods y ajustes.",addInstance())+`<div class="panel list">${state.instances.map(i=>`<div class="item"><span class="square" style="background-image:${bg(i.Plont?"stars":i.Loader==="forge"?"ruby":"mine")}"></span>${meta(i.Name,mcLabel(i)+"   ·   "+i.RAM+" MiB   ·   "+modLabel(i)) }${ico("appearance","palette","Interfaz y contenido",i.ID)+ico("folder","folder-open","Abrir carpeta",i.ID)+ico("edit","sliders-horizontal","Configurar",i.ID)+btn("use",i===inst()?"Actual":"Elegir",i===inst()?"check":null,"btn "+(i===inst()?"primary":""),i.ID)}</div>`).join("")}</div>`
}
const shots=[["Utilidades","panel-7"],["HUD","panel-0"],["PvP","panel-1"],["Mundo","panel-2"],["Audio","panel-4"],["Información","panel-6"]];
function appearance(id){
 const item=state.instances.find(x=>x.ID===id);if(!item)throw Error("Elegí una instancia.");
 const ok=item.Loader==="forge"&&["1.8.8","1.8.9"].includes(item.Version);
 const stats=[["saves","Mundos",item.Worlds],["resourcepacks","Packs",item.Packs],["shaderpacks","Shaders",item.Shaders]];
 const card=`<div class="previewpane">
 ${ok?`<img class="demogame" data-version="${E(item.Version)}" src="screens/panel-7.png" alt="Vista del panel de utilidades"><div class="screenNav">${shots.map(([label],j)=>btn("showshot",label,"","shot "+(!j?"sel":""),j)).join("")}</div>`:`<div class="panorama"><img src="art/plont.png" alt=""><strong>Plont Noche</strong><span>Java Edition   ·   ${E(item.Version)}</span></div>`}
 <div class="storageline">${stats.map(([key,n,num])=>btn("contentfolder",`<b>${num}</b>${n}`,"","stat",item.ID,`data-folder="${key}"`)).join("")}</div></div>`;
 const launch=ok?`<section><h3>Plont Client 6.0</h3>${item.Latest?`<p>Abrí los 57 módulos con <kbd>Insert</kbd>. En Utilidades tenés los seis atajos. Las vistas usan valores de ejemplo.</p>${btn("splash",item.Splash?"Desactivar carga Plont":"Activar carga Plont","power","btn",item.ID)}`:`<p>Instalá los menús, el HUD y los cosméticos. Se guarda una copia de la carga previa y se desactiva el JAR anterior de Plont.</p>${btn("client",item.Plont?"Actualizar a 6.0":"Instalar Plont 6.0","download","btn primary",item.ID)}`}</section>`:"";
 modal("Interfaz y contenido",`<div class="showcase">${card}<div class="showcontrols">
 <div class="which">${meta(item.Name,mcLabel(item))}</div>
 ${launch}
 <section><h3>Tema Noche</h3><p>${ok?"Pack opcional para el fondo y la portada del juego base.":"Cambia el panorama y la portada. Para Fabric 1.21.4 instalá el JAR de Plont y Fabric API manualmente."}</p>
 ${btn("theme",item.Theme?"Desactivar tema":"Activar tema",item.Theme?"check":"moon","btn "+(!ok&&!item.Theme?"primary":""),item.ID)}</section>
 </div></div>`);
 dialog.scrollTop=0
}
function newInstance(){
 const versions=[...new Set(state.choices.filter(o=>o.Kind.includes("/")).map(o=>o.Version))];
 modal("Nueva instancia",sel("version","Versión de Minecraft",[["plont","Plont 6.0 · 1.8.8"],["plont89","Plont 6.0 · 1.8.9"],...versions.map(v=>[v,v])],"plont")+
 '<div id="loaders"></div>'+input("name","Nombre","",'maxlength="49"')+'<p id="estimate"></p>'+btn("create","Crear instancia","plus","btn primary"));
 versionLoaders()
}
function versionLoaders(){
 const v=val("version"),items=state.choices.filter(o=>v.startsWith("plont")?!o.Kind.includes("/")&&o.Version===(v==="plont89"?"1.8.9":"1.8.8"):o.Version===v&&o.Kind.includes("/"));
 $("#loaders").innerHTML=sel("kind",v.startsWith("plont")?"Perfil":"Cargador",items.map(o=>[o.Kind,o.Label]),items[0].Kind);templateInfo()
}
function templateInfo(){
 const k=state.choices.find(x=>x.Kind===val("kind"));let name=k.Label;
 for(let j=2;state.instances.some(i=>i.Name.toLowerCase()===name.toLowerCase());j++)name=k.Label+" "+j;
 $("#name").value=name;$("#estimate").textContent=k.RAM+" MiB de RAM · "+(!k.Kind.includes("/")?"Incluye los menús, el HUD y el vestidor de Plont.":k.Loader==="vanilla"?"Sin mods.":"Admite mods de "+k.Loader+".")+" El primer inicio descarga Java y los archivos necesarios."
}
function opti(){
 const i=inst();if(!i)return instMissing();
 const valid=i.Loader==="forge"&&i.Version==="1.8.8";
 return title("OptiFine",E(i.Name)+" · "+E(mcLabel(i)),btn("switcher","Cambiar instancia","box"))+`<div class="grid"><div class="panel fields"><h2>OptiFine HD U I7</h2><p>Importación para Forge 1.8.8. Descargá el JAR del autor y elegilo acá. Plont comprueba la huella antes de copiarlo a la instancia.</p>
 ${valid?link("optifine","1. Abrir descarga oficial","external-link","btn")+btn("optipick","2. Importar JAR","upload","btn primary"):'<p>Elegí una instancia Forge 1.8.8 para habilitar este importador.</p>'+btn("switcher","Elegir instancia","box")}
 <p>El archivo esperado es OptiFine_1.8.8_HD_U_I7.jar.</p></div><div class="stack"><div class="panel fields"><h2>Otras versiones</h2><p>Revisá en el sitio del autor los requisitos del cargador y la versión. Evitá tener dos ediciones de OptiFine activas.</p>${link("opticatalog","Ver versiones oficiales","external-link","btn plain") +btn("folder","Carpeta de mods","folder-open","btn","mods")}</div></div></div>`
}
$("#optiFile").onchange=async e=>{
 try{
  const file=e.target.files[0];e.target.value="";
  if(!file)return;if(file.size!==2015763)throw Error("Revisá que sea el JAR oficial de OptiFine 1.8.8 I7.");
  const v=new Uint8Array(await file.arrayBuffer());let raw="";
  for(let offset=0;offset<v.length;offset+=16384)raw+=String.fromCharCode(...v.subarray(offset,offset+16384));
  update(await api("importOpti",{ID:inst().ID,Value:btoa(raw)}));filter="local";navigate("mods");notify("OptiFine instalado")
 }catch(err){notify(err.message,true)}
};

function video(){
 const i=inst();if(!i)return instMissing();
 return title("Rendimiento",E(i.Name)+"   ·   "+E(mcLabel(i)),btn("switcher","Cambiar instancia","box"))+`<div class="grid"><div class="panel fields"><h2>Memoria y video</h2>${range("ram","RAM máxima",Math.min(32768,Math.max(512,i.RAM)),512,Math.max(8192,i.RAM),128," MiB")+range("fps","Límite de FPS",Math.min(260,i.FPS),20,260,5)+range("chunks","Distancia",Math.min(32,i.Chunks),2,32,1," chunks")}<div class="fieldline">${input("width","Ancho",i.Width,'type="number"')+input("height","Alto",i.Height,'type="number"')}</div><div class="actions">${btn("preset","Ligero","","btn","lite")+btn("preset","Equilibrado","","btn","normal")}</div><p>Guardá con Minecraft cerrado. Se respalda el archivo original.</p>${btn("video","Guardar cambios","check","btn primary")}</div><div class="stack"><div class="panel fields"><h2>Archivos</h2>${btn("prepare","Descargar o verificar","download")}${[["mods","Mods"],["saves","Mundos"],["resourcepacks","Texturas"],["screenshots","Capturas"],["logs","Registros"]].map(([v,t])=>btn("folder",t,"folder-open","btn plain",v)).join("")}</div><div class="panel fields"><h2>Ventana del juego</h2>${btn("restore","Recuperar ventana","focus")+btn("resetwindow","Volver a 854 × 480","monitor")}</div></div></div>`
}
let skinDraft="";
function accounts(){
 skinDraft=c.Skin||"";
 return title("Vestidor","Configurá el perfil local de Minecraft Java.")+`<div class="grid wardrobegrid"><div class="panel skinScene" style="--picture:${bg(c.MCSky)}"><div class="split"><strong id="skinName"></strong><small>Vista 3D</small></div><div class="stage">${mannequin()}</div>${posebar()}<small>Arrastrá para girar</small></div>
 <div class="panel fields">${input("profile","Nombre de jugador",c.Profile,'maxlength="16" placeholder="Tu nombre" autocomplete="off" spellcheck="false"')}<div><div class="actions">${btn("skin","Elegir PNG","upload")+btn("resetSkin","Quitar","undo-2","text")}</div><p>PNG de 64 × 64. El pack local también reemplaza otras skins predeterminadas en tu vista.</p></div>
 ${btn("winter","Usar traje Plont","sparkles","btn plain")}
 ${check("autoSpin","Girar la vista automáticamente",c.AutoSpin)}
 ${!c.Profile?check("rpcFirst","Compartir actividad en Discord",c.RPC):""}
 ${btn("account",c.Profile?"Guardar perfil":"Guardar y continuar","check","btn primary")}
 <p>Usá tu licencia de Minecraft. Este perfil local no inicia sesión en Microsoft y no accede a servidores que exigen autenticación.</p>${link("eula","Acuerdo de Minecraft")}</div></div>`
}
function wardrobe(){
 $("#skinName").textContent=skinDraft?(skinDraft===sampleSkin?"Traje Plont":"Skin personal"):"Ejemplo · Traje Plont";
 $("[data-a=resetSkin]").style.visibility=skinDraft?"visible":"hidden";
 mountAvatar(skinDraft)
}

function displaySkin(src,selector){
 const nodes=document.querySelectorAll(selector);
 if(!nodes.length||!src)return;
 const img=new Image();
 img.onload=()=>nodes.forEach(el=>{
  const g=el.getContext("2d");g.imageSmoothingEnabled=false;g.clearRect(0,0,16,32);
  const paint=(sx,sy,w,h,x,y)=>g.drawImage(img,sx,sy,w,h,x,y,w,h);
  const body=el.width===16;
  paint(8,8,8,8,body?4:0,0);paint(40,8,8,8,body?4:0,0);
  if(body){
   for(const [x,y,w,dx,dy,ox,oy] of [[20,20,8,4,8,20,36],[44,20,4,0,8,44,36],[36,52,4,12,8,52,52],[4,20,4,4,20,4,36],[20,52,4,8,20,4,52]]){
    paint(x,y,w,12,dx,dy);paint(ox,oy,w,12,dx,dy)
   }
  }
 });
 img.src="data:image/png;base64,"+src
}
$("#skinFile").onchange=async e=>{
 let file=e.target.files[0];e.target.value="";
 if(!file)return;
 try{
  if(file.size>65536||file.type!=="image/png")throw Error();
  const bytes=new Uint8Array(await file.arrayBuffer()),head=new DataView(bytes.buffer);
  if(head.getUint32(0)!==0x89504e47||head.getUint32(16)!==64||head.getUint32(20)!==64)throw Error();
  const bitmap=await createImageBitmap(file);bitmap.close();
  if(view!=="accounts")return;skinDraft=btoa(String.fromCharCode(...bytes));wardrobe()
 }catch{notify("Elegí una skin PNG válida de 64 × 64 y hasta 64 KiB.",true)}
};
function settings(){
 return title("Ajustes","PlontLauncher 6.0 · Minecraft Java",btn("look","Guardar ajustes","check","btn primary"))+`<div class="grid"><div class="panel fields"><h2>Apariencia</h2><small>Color de acento</small><div class="actions">${themes.map(col=>btn("color",c.Accent===col?I("check"):"","","swatch "+(c.Accent===col?"on":""),col,`aria-label="${col}" style="background:${col}"`)).join("")}</div>${check("compact","Menú compacto",c.Compact)+check("snow","Copos de nieve",c.Snow)+check("quiet","Reducir animaciones",c.Quiet)}<p>El modo reducido pausa los copos y el giro automático del personaje.</p><div class="line"></div>${check("windowed","Abrir Minecraft en ventana",c.Windowed)}<p>Si el juego suena pero no aparece, usá Recuperar ventana con el juego abierto.</p>${btn("restore","Recuperar ventana","focus")}</div>
 <div class="stack"><div class="panel fields"><h2>Discord</h2>${check("rpc","Mostrar actividad en Discord",c.RPC)}
 <p>Comparte la sección que estás usando o si estás jugando. Tu nombre y tus mundos quedan en este equipo.</p><small id="rpcStatus">${E(c.RPC?(state.rpc||"Esperando a Discord"):"Desactivado")}</small>${link("discord","Unirme a Lyros","headset","btn plain")}</div>
 <div class="panel fields"><h2>Almacenamiento</h2><p>Java y los recursos se comparten entre instancias.</p>${btn("storage","Abrir datos de Plont","folder-open")}</div></div></div>`
}
function skies(){
 let i=inst();
 let detail=i?.Plont?`<div class="panel fields"><div class="split"><h2>Dentro de Minecraft</h2><small>${E(i.Name)}</small></div><div class="grid">${sel("profileKind","Perfil de Plont",[[0,"Personal"],[1,"Clean"]],+i.Clean)+sel("worldSky","Cielo del mundo",[[0,"Normal"],[1,"Vacío"],[2,"Ocaso"]],i.Sky)+check("clouds","Mostrar nubes",i.Clouds)+btn("applySky","Guardar en la instancia","check","btn primary")}</div></div>`:"";
 return title("Paisajes","Elegí una imagen para el inicio de Plont y el vestidor.")+`<div class="stack"><div class="gallery">${Object.entries(sky).map(([k,[t]])=>btn("sky",E(t)+(c.MCSky===k?I("check"):""),"","sky "+(c.MCSky===k?"on":""),k,`style="background-image:${bg(k)}"`)).join("")}</div>${detail}</div>`
}

const tabs=()=>`<div class="tabset">${btn("tab","Explorar","",""+(filter==="discover"?"on":""),"discover")+btn("tab","Instalados","",""+(filter==="local"?"on":""),"local")}</div>`;
function mods(){
 const i=inst();if(!i)return instMissing();
 return title("Mods",E(i.Name)+"   ·   "+E(mcLabel(i)),tabs()+ico("switcher","box","Cambiar instancia"))+(i.Loader==="vanilla"?empty("Esta instancia es Vanilla","Elegí Forge, Fabric o Quilt para instalar mods.",go("instances","Ver instancias","box")):
 filter==="local"?`<div class="stack"><div class="split"><span>${count(i)} ${count(i)===1?"activo":"activos"} de ${i.Mods.length}</span>${btn("folder","Abrir carpeta","folder-open","btn","mods")}</div><div class="panel list">${i.Mods.map(n=>`<div class="item">${I("puzzle")+meta(n.replace(/\.disabled$/,""),n.endsWith(".jar")?"Activo":"Desactivado")+btn("toggle",n.endsWith(".jar")?"Desactivar":"Activar","","btn",n)}</div>`).join("")||empty("Sin mods instalados","Explorá el catálogo de Modrinth.")}</div></div>`:
 `<div class="stack"><div class="fieldline modsearch"><select id="sorting" aria-label="Ordenar mods">${[["relevance","Relevancia"],["downloads","Más descargados"],["updated","Actualizados"],["newest","Nuevos"]].map(([v,t])=>`<option value="${v}" ${v===sort?"selected":""}>${t}</option>`).join("")}</select><input placeholder="Buscar en Modrinth" id="search" maxlength="80" value="${E(searchText)}">${btn("search","Buscar","search","btn primary")}</div><div id="results"></div></div>`)
}
function showSearch(){
 const box=$("#results");if(!box)return;
 if(!results){box.innerHTML=`<div class="loading">${I("refresh-cw","spin")} Consultando Modrinth…</div>`;return}
 const {hits,total_hits}=results;
 box.innerHTML=`<div class="stack"><div class="split"><small>Modrinth · ${total_hits} resultados</small><div class="actions">${btn("prevPage","","chevron-left","ico","",pageNum?"":"disabled")}<small>${pageNum+1} / ${Math.max(1,Math.ceil(total_hits/12))}</small>${btn("nextPage","","chevron-right","ico","",(pageNum+1)*12<total_hits?"":"disabled")}</div></div><div class="panel list">${hits.map(h=>`<div class="item">${h.icon_url?.startsWith("https://cdn.modrinth.com/")?`<img class="square" alt="" loading="lazy" src="${E(h.icon_url)}">`:I("box")}<div class="meta"><h3>${E(h.title)} <small> · ${E(h.author)}</small></h3><p>${E(h.description.slice(0,160))}</p></div>${ico("project","external-link","Ver en Modrinth",h.project_id)+btn("resolve","Revisar","download","btn",h.project_id)}</div>`).join("")||empty("Sin resultados","Probá otra búsqueda para esta versión.")}</div></div>`
}
async function query(){
 let id=++serial;results=null;showSearch();
 try{let data=await api("search",{ID:inst().ID,Value:searchText,Page:pageNum,Kind:sort});if(id===serial){results=data;showSearch()}}
 catch(e){if(id===serial&&$("#results"))$("#results").innerHTML=empty("No se cargó el catálogo",E(e.message),btn("search","Reintentar","refresh-cw"))}
}
const tracks=[["Ceniza","Plont Originals","music/ceniza.mp3","night"],["Neón","Plont Originals","music/neon.mp3","neon"],["Deriva","Plont Originals","music/deriva.mp3","blue"],["Escarcha","Plont Originals","music/escarcha.mp3","gray"],["Umbral","Plont Originals","music/umbral.mp3","ruby"],["Órbita","Plont Originals","music/orbita.mp3","void"],["Eclipse","Plont Originals","music/eclipse.mp3","dusk"],["Hielo","Plont Originals","music/hielo.mp3","pandora"]];
let index=0,shuffle=false,repeat=false;
const stamp=s=>Number.isFinite(s)?Math.floor(s/60)+":"+String(Math.floor(s%60)).padStart(2,"0"):"0:00";
function dock(){
 $("#dock").innerHTML=`<button class="now" data-a="go" data-v="music"></button><div class="deck">${ico("shuffle","shuffle","Aleatorio","","hide-sm")+ico("previous","skip-back","Anterior")+btn("playMusic","","play","play","","aria-label='Reproducir o pausar'")+ico("next","skip-forward","Siguiente")+ico("repeat","repeat","Repetir","","hide-sm")}</div><span class="time" id="now">0:00</span><input type="range" min="0" max="1000" value="0" aria-label="Posición" id="seek"><span class="time" id="duration">0:00</span><button class="ico" id="mute" data-a="mute" aria-label="Silenciar">${I("volume-2")}</button><input type="range" id="volume" min="0" max="100" value="${c.Volume}" aria-label="Volumen">${ico("go","list-music","Ver lista de reproducción","music")}`;
 audio.volume=c.Volume/100;syncMusic();audio.ontimeupdate()
}
function syncMusic(){
 const t=tracks[index];
 $(".now").innerHTML=`<span class="album" style="background-image:${bg(t[3])}"></span>${meta(t[0],t[1])}`;
 $("#dock .play").innerHTML=I(audio.paused?"play":"pause");
 $("#mute").innerHTML=I(audio.muted||!audio.volume?"volume-x":"volume-2");
 $("#dock [data-a=repeat]").classList.toggle("on",repeat);$("#dock [data-a=shuffle]").classList.toggle("on",shuffle);
 if(view==="music")page.innerHTML=music()
}
function music(){
 let t=tracks[index];
 return title("Música","Ocho instrumentales de Plont y tus archivos locales.",btn("addMusic","Añadir canciones","plus","btn primary"))+
 `<div class="grid"><div class="panel fields"><div class="albumlarge" style="background-image:${bg(t[3])}"><div><h2>${E(t[0])}</h2><small>${E(t[1])}</small></div></div>${btn("playMusic",audio.paused?"Reproducir":"Pausar",audio.paused?"play":"pause")+link("spotify","Freddie Dredd en Spotify","external-link","btn plain")}<p>Los temas originales funcionan sin conexión. Los archivos que agregues duran esta sesión.</p></div><div class="panel"><div class="split"><h2>Cola de reproducción</h2><small>${tracks.length} pistas</small></div>${tracks.map(([n,who,url,b],j)=>btn("track",`<span class="album" style="background-image:${bg(b)}"></span>${meta(n,who)}${I(j===index&&!audio.paused?"audio-lines":"play")}`,"","track "+(j===index?"on":""),j)).join("")}</div></div>`
}
function startTrack(n){
 index=(n+tracks.length)%tracks.length;audio.src=tracks[index][2];audio.play().catch(()=>notify("No se pudo reproducir ese formato de audio.",true));syncMusic()
}
function nextTrack(){startTrack(shuffle?index+1+Math.floor(Math.random()*(tracks.length-1)):index+1)}
audio.onended=()=>repeat?startTrack(index):nextTrack();audio.onpause=audio.onplay=syncMusic;
audio.ontimeupdate=audio.onloadedmetadata=()=>{if(!$("#seek"))return;$("#now").textContent=stamp(audio.currentTime);$("#duration").textContent=stamp(audio.duration);$("#seek").value=audio.duration?audio.currentTime*1000/audio.duration:0};
$("#files").onchange=e=>{for(const file of e.target.files)tracks.push([file.name.replace(/\.[^.]+$/,""),"Mi música",URL.createObjectURL(file),"ruby"]);e.target.value="";syncMusic()};
function render(){
 avatarStop();topBar();
 const draw={play,instances,video,settings,music,accounts,skies,mods,opti}[view];
 page.innerHTML='<div class="frame">'+draw()+'</div>';
 displaySkin(c.Skin||sampleSkin,".portrait");
 if(view==="accounts"){wardrobe();if(!c.Profile)$("#profile").focus()}
 if(view==="play")mountAvatar(c.Skin);
 if(view==="mods"&&$("#results"))query();
 api("section",{Value:view}).then(status=>{state.rpc=status;if(view==="settings"&&c.RPC&&status)$("#rpcStatus").textContent=status}).catch(()=>{});
 updatePlay()
}
function updatePlay(){
 let el=$('[data-a=launch],[data-a=recoverGame]');if(!el)return;
 let j=state.job||{},running=j.Busy&&j.Stage==="Minecraft en ejecución";
 el.dataset.a=running?"recoverGame":"launch";
 el.innerHTML=running?I("focus")+"Ver juego":j.Busy?I("download")+"Preparando":I("play")+"Jugar";
 el.disabled=j.Busy&&!running
}
setInterval(()=>{if(view==="settings"&&c?.RPC&&!document.hidden)api("section",{Value:"settings"}).then(status=>{if($("#rpcStatus"))$("#rpcStatus").textContent=status||"Esperando a Discord"}).catch(()=>{})},4000);
async function action(a,v,b){
 const i=inst(),ID=i?.ID;
 switch(a){
  case"home":navigate("play");break;
  case"appearance":appearance(v);break;
  case"showshot":{
   let pic=$(".demogame"),version=pic.dataset.version;
   pic.src="screens/"+shots[+v][1]+".png";pic.alt="Vista previa de "+shots[+v][0];
   document.querySelectorAll(".shot").forEach(el=>el.classList.toggle("sel",el===b));break}
  case"contentfolder":await api("folder",{ID:v,Value:b.dataset.folder});break;
  case"client":case"theme":case"splash":{
   const item=state.instances.find(x=>x.ID===v);if(!item)break;
   const enabled=a==="theme"?item.Theme:item.Splash;
   b.disabled=true;
   try{update(await api(a,{ID:v,Value:enabled?"off":"on"}));render();appearance(v)}
   finally{b.disabled=false}
   break}
  case"back":navigate(trail.pop()||"play",null,false);break;
  case"go":navigate(v);break;
  case"close":dialog.close();break;
  case"help":modal("PlontLauncher 6.0",`<p>En Vestidor guardá un nombre. Elegí una instancia y tocá Jugar. La primera vez se descargan Java y los recursos del juego.</p><p>Si escuchás el juego y no aparece, tocá Ver juego. En Rendimiento podés volver a 854 × 480 con Minecraft cerrado.</p><p>Tocá la insignia sobre Jugar para ver los menús o actualizar tu instancia. En Plont 6.0 usá Insert para abrir los módulos. F8 en el inicio recupera el menú original.</p>${link("discord","Unirme a Lyros","headset","btn")+btn("close","Entendido","check","btn primary")}`);break;
  case"recoverGame":case"restore":await api("restore");notify("Ventana de Minecraft recuperada");break;
  case"resetwindow":update(await api("resetwindow",{ID}));render();notify("Se activó el modo ventana de 854 × 480");break;
  case"optipick":$("#optiFile").click();break;
  case"winter":skinDraft=sampleSkin;wardrobe();break;
  case"refresh":update(await api("state"));render();notify("Actualizado");break;
  case"link":await api("link",{Value:v});break;
  case"mcProfile":navigate("accounts","mc");break;
  case"storage":await api("storage");break;
  case"color":document.querySelectorAll(".swatch").forEach(el=>{el.classList.toggle("on",el===b);el.innerHTML=el===b?I("check"):""});break;
  case"look":await save({RPC:on("rpc"),Windowed:on("windowed"),Compact:on("compact"),Snow:on("snow"),Quiet:on("quiet"),Accent:$(".swatch.on").dataset.v});render();notify("Apariencia guardada");break;
  case"new":newInstance();break;
  case"create":{const id=val("name");update(await api("create",{ID:id,Kind:val("kind")}));navigate("play","mc");notify("Instancia creada. Usá Jugar para completar la instalación.");break}
  case"switcher":if(!i){newInstance();break}
   modal("Elegí una instancia",state.instances.map(o=>btn("use",meta(o.Name,mcLabel(o)),o===i?"check":"box","item",o.ID)).join("")+addInstance());break;
  case"use":case"edit":await save({Selected:v});dialog.close();if(a==="edit")navigate("video");else if(view==="instances")navigate("play");else render();break;
  case"preset":{let x=v==="lite"?[1024,60,4,854,480]:[2048,100,8,1280,720];["ram","fps","chunks","width","height"].forEach((id,k)=>{let el=$("#"+id);el.value=x[k];el.dispatchEvent(new Event("input",{bubbles:true}))});break}
  case"video":case"applySky":{
   const data=a==="video"?{RAM:num("ram"),FPS:num("fps"),Chunks:num("chunks"),Width:num("width"),Height:num("height")}:{Clean:!!num("profileKind"),Sky:num("worldSky"),Clouds:on("clouds")};
   update(await api("configure",{Instance:{ID,...data},Kind:a==="video"?"video":"plont"}));render();notify("Ajustes guardados para el próximo inicio");break
  }
  case"folder":await api("folder",v===ID||state.instances.some(o=>o.ID===v)?{ID:v}:{ID,Value:v});break;
  case"skin":$("#skinFile").click();break;
  case"resetSkin":skinDraft="";wardrobe();break;
  case"account":if(!/^[a-zA-Z0-9_]{3,16}$/.test(val("profile")))throw Error("Ingresá un nombre de juego de 3 a 16 caracteres.");
   await save({Profile:val("profile"),Skin:skinDraft,AutoSpin:on("autoSpin"),RPC:$("#rpcFirst")?on("rpcFirst"):c.RPC});update(await api("state"));navigate("play","mc");notify("Perfil guardado");break;
  case"launch":case"prepare":if(state.job?.Busy){watch(state.job);break}if(!c.Profile&&a==="launch"){navigate("accounts","mc");break}
   watch(await api(a,{ID}));break;
  case"cancel":await api("cancel");break;
  case"dismiss":$("#transfer").hidden=true;break;
  case"logFolder":await api("folder",{ID:v,Value:"logs"});break;
  case"tab":filter=v;render();break;
  case"search":case"prevPage":case"nextPage":pageNum=a==="search"?0:pageNum+(a==="prevPage"?-1:1);searchText=val("search");query();break;
  case"project":await api("link",{ID:v,Value:"mod"});break;
  case"resolve":{
   modal("Revisar descarga",'<p>Comprobando versión, cargador y dependencias…</p>');
   let plan=await api("resolve",{ID,Value:v});if(!dialog.open)break;
   activePlan=plan.key;
   modal("Instalar desde Modrinth",`<p>${E(i.Name)} · ${E(mcLabel(i))}. Se incluyen las dependencias obligatorias.</p><div class="stack">${plan.files.map(f=>`<div style="overflow-wrap:anywhere">${E(f.Name)} <small>${(f.Size/1048576).toFixed(2)} MiB</small></div>`).join("")}</div><p>Los mods ejecutan código de terceros. Revisá los proyectos y las versiones que ya tenés. Cerrá el juego antes de instalar.</p>${btn("install","Instalar y verificar","download","btn primary")}`);break
  }
  case"install":{b.textContent="Verificando archivos…";const r=await api("install",{ID,Value:activePlan});update(r.state);dialog.close();filter="local";render();notify(r.count?r.count+" archivos instalados":"Ya estaban instalados");break}
  case"toggle":update(await api("toggle",{ID,Value:v}));render();break;
  case"sky":await save({MCSky:v});render();notify("Paisaje guardado");break;
  case"addMusic":$("#files").click();break;
  case"track":startTrack(+v);break;
  case"playMusic":if(audio.paused){if(!audio.getAttribute("src"))startTrack(index);else await audio.play()}else audio.pause();break;
  case"next":nextTrack();break;
  case"previous":startTrack(index-1);break;
  case"repeat":repeat=!repeat;syncMusic();break;
  case"shuffle":shuffle=!shuffle;syncMusic();break;
  case"mute":audio.muted=!audio.muted;syncMusic();break
 }
}
document.addEventListener("click",async e=>{
 const b=e.target.closest("button[data-a]");if(!b||b.disabled||busy)return;
 const a=b.dataset.a;if(dialog.open)$("#problem").textContent="";
 busy=true;b.disabled=true;
 try{await saving;await action(a,b.dataset.v||"",b)}
 catch(err){notify(err.message,true);if(a==="install")b.textContent="Revisá el mod de nuevo"}
 finally{busy=false;b.disabled=false;updatePlay()}
});
document.addEventListener("change",e=>{
 const el=e.target;
 if(el.id==="kind")templateInfo();
 if(el.id==="version")versionLoaders();
 if(el.id==="sorting"){sort=el.value;searchText=val("search");pageNum=0;query()}
 if(el.id==="snow")snow(el.checked);if(el.id==="quiet")snow(on("snow"));
 if(el.id==="volume")save({Volume:+el.value}).catch(err=>notify(err.message,true))
});
document.addEventListener("input",e=>{
 const el=e.target;
 if(el.type==="range"&&el.dataset.unit!==undefined)el.parentNode.querySelector("output").textContent=el.value+el.dataset.unit;
 if(el.id==="volume"){audio.muted=false;audio.volume=+el.value/100;$("#mute").innerHTML=I(audio.volume?"volume-2":"volume-x")}
 if(el.id==="seek"&&audio.duration)audio.currentTime=+el.value/1000*audio.duration
});
document.addEventListener("keydown",e=>{
 if(!c||busy)return;
 if(e.key==="Enter"&&e.target.id==="profile"){$('[data-a="account"]').click();return}
 if(e.key==="Enter"&&e.target.id==="search"){$('[data-a="search"]').click();return}
 if(dialog.open||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;
 if(e.key==="Escape")$('[data-a="back"]').click();
 if(e.altKey&&"12345678".includes(e.key))navigate(["play","instances","mods","video","opti","accounts","skies","music"][+e.key-1])
});
api("state").then(data=>{update(data);dock();render();if(state.job?.Busy)watch(state.job)}).catch(e=>page.textContent=e.message);

// Stay readable when Modrinth's optional image CDN is unavailable.
document.addEventListener("error",e=>{
 if(e.target instanceof HTMLImageElement&&e.target.closest("#results")){
  const node=document.createElement("span");node.className="square";node.innerHTML=I("puzzle");e.target.replaceWith(node)
 }
},true);

let poll;
function watch(j){
 state.job=j;updatePlay();
 clearTimeout(poll);
 const el=$("#transfer");
 el.hidden=false;
 el.classList.toggle("failed",!!j.Error);
 const msg=j.Total?j.Stage+" · "+j.Done+" / "+j.Total:j.Stage;
 el.innerHTML=`<div class="split">${meta(j.ID,msg)}${j.CanCancel?ico("cancel","pause","Pausar instalación"):ico("dismiss","x","Ocultar")}</div>${j.Total?`<progress value="${j.Done}" max="${j.Total}"></progress>`:""}${j.Stage==="Minecraft en ejecución"?btn("restore","Recuperar ventana","focus","text"):""}${j.Error?`<p>${E(j.Error)}</p>${btn("logFolder","Ver registros","folder-open","text",j.ID)}`:""}`;
 if(j.Busy){
  const status=j.Stage;
  poll=setTimeout(async()=>{
   try{
    const next=await api("progress");
    if(el.hidden&&status===next.Stage) {watch(next);el.hidden=true}else watch(next)
   }catch(e){notify(e.message,true)}
  },j.CanCancel?600:2500)
 }else if(!j.Error)poll=setTimeout(()=>el.hidden=true,4600);
}
// Single capped, transparent surface. The star sprite is rasterized once.
const storm=$("#flakes"), flakes=storm.getContext("2d"), reduced=matchMedia("(prefers-reduced-motion: reduce)");
const sprite=document.createElement("canvas");sprite.width=sprite.height=32;
const paint=sprite.getContext("2d");paint.translate(16,16);paint.lineWidth=2;paint.strokeStyle="white";paint.lineCap="round";
for(let i=0;i<6;i++){
 paint.rotate(Math.PI/3);paint.beginPath();paint.moveTo(0,0);paint.lineTo(0,14);paint.moveTo(-4,9);paint.lineTo(0,6);paint.lineTo(4,9);paint.stroke()
}
let frame,last=0,stars=[];
function fall(t){
 frame=requestAnimationFrame(fall);
 if(t-last<40)return;
 const delta=Math.min(0.12,(t-last)/1000);last=t;
 const {width:w,height:h}=storm;
 flakes.clearRect(0,0,w,h);
 for(const p of stars){
  p.y+=delta*p.speed;
  if(p.y>h+12){p.y=-12;p.x=Math.random()*w}
  flakes.globalAlpha=p.alpha;
  const x=p.x+12*Math.sin(p.phase+t*.00066);
  if(p.sz<5){flakes.fillStyle="white";flakes.fillRect(x,p.y,2,2)}
  else flakes.drawImage(sprite,x,p.y,p.sz,p.sz)
 }
}
function snow(enabled=c?.Snow){
 cancelAnimationFrame(frame);
 const quiet=view==="settings"&&$("#quiet")?on("quiet"):c?.Quiet;
 const stop=!enabled||document.hidden||quiet||reduced.matches;
 storm.hidden=stop;
 if(stop){storm.width=storm.height=1;return}
 const scale=Math.min(1,1440/innerWidth,900/innerHeight);
 storm.width=Math.round(innerWidth*scale);storm.height=Math.round(innerHeight*scale);
 stars=Array.from({length:Math.min(46,Math.max(20,Math.round(storm.width*storm.height/19000)))},(_,k)=>({
  x:Math.random()*storm.width,y:Math.random()*storm.height,speed:14+Math.random()*26,
  phase:Math.random()*6.28,alpha:.18+Math.random()*.5,sz:k%3===1?8+5*Math.random():3
 }));
 last=performance.now();frame=requestAnimationFrame(fall)
}
const resnow=()=>snow(view==="settings"&&$("#snow")?on("snow"):c?.Snow);
document.addEventListener("visibilitychange",resnow);
window.addEventListener("resize",resnow);reduced.addEventListener("change",resnow);

