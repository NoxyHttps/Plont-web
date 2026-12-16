"use strict";
(()=>{
  const $=id=>document.getElementById(id);
  const {tabs,groups,options}=window.plontPanel;
  const items=groups.flat();
  const clean=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  const values=[{},{}],bookmarks=new Set(["KEYS","CPS","FLY"]);
  const init=i=>items.forEach(key=>values[i][key]=options[key].defaults[i]);
  init(0);init(1);
  let profile=0,tab=7,page=0,active=false,confirm=false;
  const path=[
    "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
    "M12 1v6m0 10v6M1 12h6m10 0h6M12 4a8 8 0 1 0 .01 0",
    "M2 12h20M12 2c6 4 6 16 0 20-6-4-6-16 0-20M12 2a10 10 0 1 0 .01 0",
    "m8 3-6 3 2 6 3-1v10h10V11l3 1 2-6-6-3a4 4 0 0 1-8 0Z",
    "M3 9v6m4-9v12m5-16v20m5-17v14m4-10v6",
    "M4 20v-6m7 6V8m7 12V3",
    "M12 2a10 10 0 1 0 .01 0M12 11v6M12 7h.01",
    "M14 2 4 14h7l-1 8 10-12h-7l1-8Z",
    "M5 4q0-2 2-2h10q2 0 2 2v17l-7-4-7 4Z"
  ];
  const icon=i=>'<svg viewBox="0 0 24 24" aria-hidden="true" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="currentColor"><path d="'+path[i]+'"/></svg>';
  function button(id,html,fn){
    const b=document.createElement("button");b.type="button";b.innerHTML=html;b.id=id;b.onclick=fn;return b;
  }
  function resetPage(){page=0;confirm=false;draw();}
  [...tabs,"Favoritos"].forEach((text,i)=>{
    const b=button("section"+i,icon(i)+text,()=>{tab=i;active=false;$("finder").value="";resetPage()});
    $("sections").append(b);
    $("pickSection").add(new Option(text,String(i)));
  });
  $("pickSection").onchange=()=>{if($("pickSection").value!=="")$("section"+$("pickSection").value).click()};
  const toggle=(key,step)=>{
    const o=options[key];
    if(o.labels.length===1){
      $("panelTip").textContent=key==="PACK"?"Abre los paquetes de recursos en el juego.":"Abre las opciones de vídeo en el juego.";return;
    }
    values[profile][key]=(values[profile][key]+step+o.labels.length)%o.labels.length;
    confirm=false;draw();
    $("toggle"+key)?.focus({preventScroll:true});
  };
  function draw(){
    const term=clean($("finder").value.trim());
    const state=values[profile],on=items.filter(k=>options[k].module&&state[k]>0);
    const filtered=term?items.filter(k=>clean(k+" "+options[k].title+" "+options[k].info).includes(term)):active?on:tab===8?[...bookmarks]:groups[tab];
    const last=Math.max(0,Math.ceil(filtered.length/6)-1);page=Math.max(0,Math.min(page,last));
    [...$("sections").children].forEach((btn,i)=>btn.setAttribute('aria-pressed',!term&&!active&&tab===i));
    $("pickSection").value=term||active?"":String(tab);
    $("profile").textContent=profile?"Perfil · Clean":"Perfil · Personal";
    $("profile").setAttribute("aria-pressed",!!profile);
    $("activeOnly").textContent=on.length+" / 57 activos";$("activeOnly").setAttribute("aria-pressed",active);
    $("prevPage").disabled=!page;$("nextPage").disabled=page===last;
    $("pageCount").textContent=page+1+" / "+(last+1);
    $("pager").style.visibility=last?"visible":"hidden";
    $("restore").textContent=confirm?"Confirmar reinicio":"Restablecer perfil";
    $("panelTip").textContent=term?filtered.length+" resultados":tab===7&&!active?"Usá las utilidades en mundos propios o con permiso.":"Marcá tus favoritos y probá cada control.";
    const grid=$("modGrid");grid.replaceChildren();
    if(!filtered.length){
      const msg=document.createElement("p");msg.textContent=term?"No hay coincidencias. Probá otra palabra.":active?"No hay módulos activos.":"Usá el marcador de una tarjeta para guardarla aquí.";grid.append(msg);
    }
    for(const key of filtered.slice(page*6,page*6+6)){
      const o=options[key],chosen=state[key],article=document.createElement("article");
      article.className="module"+(chosen?" isOn":"");
      const pin=button("pin"+key,icon(8),()=>{
        if(bookmarks.has(key))bookmarks.delete(key);else bookmarks.add(key);
        draw();$("pin"+key)?.focus({preventScroll:true});
      });
      pin.className="saveMod";pin.setAttribute("aria-pressed",bookmarks.has(key));pin.setAttribute("aria-label","Favorito "+o.title);
      const control=button("toggle"+key,'<b>'+o.title+'</b><span class="'+(o.labels.length===2?"switch":"choice")+'">'+(o.labels.length===2?"":o.labels[chosen]+" ›")+'</span><small>'+o.info+'</small>'+(o.key?'<kbd>'+o.key+'</kbd>':''),()=>toggle(key,1));
      control.className="moduleAction";
      if(o.labels.length===2)control.setAttribute("aria-pressed",!!chosen);
      control.oncontextmenu=e=>{e.preventDefault();toggle(key,-1)};
      article.append(pin,control);grid.append(article);
    }
  }
  $("finder").oninput=()=>{active=false;resetPage()};
  $("profile").onclick=()=>{profile=1-profile;resetPage()};
  $("activeOnly").onclick=()=>{$("finder").value="";active=!active;resetPage()};
  $("prevPage").onclick=()=>{page--;draw()};
  $("nextPage").onclick=()=>{page++;draw()};
  $("restore").onclick=()=>{if(confirm){init(profile);resetPage()}else{confirm=true;draw()}};
  $("foldPanel").onclick=()=>{
    const minimized=document.querySelector(".lab").classList.toggle("mini");
    $("foldPanel").setAttribute("aria-expanded",!minimized);$("foldPanel").textContent=minimized?"+":"−";
    $("foldPanel").setAttribute("aria-label",minimized?"Expandir panel":"Minimizar panel");
    $("foldPanel").title=$("foldPanel").getAttribute("aria-label");
  };
  $("installGuide").onclick=()=>{$("downloads").close();$("cliente").showModal()};
  document.addEventListener("keydown",e=>{
    if(document.querySelector("dialog[open]")||document.body.classList.contains("showing"))return;
    if(e.key==="Insert"){
      e.preventDefault();if(document.querySelector(".lab.mini"))$("foldPanel").click();
      $("panel").scrollIntoView({block:"start"});
    }
    if(e.ctrlKey&&e.key.toLowerCase()==="f"&&document.querySelector(".lab").contains(document.activeElement)){
      e.preventDefault();$("finder").focus();
    }
  });
  draw();
})();
