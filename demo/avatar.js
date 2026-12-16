// Orthographic cuboids, textured from Minecraft Java's 64x64 player atlas.
// No external textures, GPU context or network calls are required.
function winterSkin(){
 const t=document.createElement("canvas");t.width=t.height=64;const p=t.getContext("2d");
 const block=(x,y,w,h,col)=>{p.fillStyle=col;p.fillRect(x,y,w,h)};
 const hair="#251f2a",ink="#191922",black="#282839",dark="#8c1d31",red="#db3340",cream="#fff7df",skin="#d49a77";
 block(0,0,32,16,hair);block(8,9,8,7,skin);
 block(8,8,8,2,hair);block(8,10,1,3,hair);block(9,10,2,1,hair);block(14,10,2,2,hair);
 for(const x of [9,13]){block(x,12,2,1,cream);block(x+Number(x===9),12,1,1,ink)}
 block(10,14,4,1,"#a95b50");block(8,14,8,2,ink);
 block(32,8,32,2,cream);block(32,7,32,1,red);block(40,0,16,8,red);block(32,8,32,1,dark);
 block(44,8,2,2,ink);block(45,8,1,1,cream);
 block(16,16,24,16,red);block(16,28,24,4,dark);
 block(23,20,2,12,ink);block(16,20,24,2,black);block(20,22,1,6,dark);block(27,22,1,6,dark);
 block(16,36,24,1,cream);block(21,38,1,3,cream);block(26,38,1,3,cream);
 block(33,23,6,1,cream);block(33,24,1,5,cream);block(38,24,1,2,cream);block(34,26,4,1,cream);
 for(let [x,y] of [[40,16],[32,48]]){block(x,y,16,16,dark);block(x,y+4,16,5,red);block(x,y+9,16,2,cream);block(x,y+13,16,3,ink)}
 for(let [x,y] of [[0,16],[16,48]]){block(x,y,16,16,black);block(x,y+7,16,2,"#363648");block(x,y+12,16,3,ink);block(x,y+15,16,1,cream);block(x+4,y+12,4,1,red)}
 return t.toDataURL("image/png").split(",")[1]
}
const sampleSkin=winterSkin();
let avatarStop=()=>{};
function mountAvatar(src){
 avatarStop();
 const el=document.querySelector("#model");
 if(!el)return;
 const ctx=el.getContext("2d"),img=new Image(),still=matchMedia("(prefers-reduced-motion: reduce)").matches||c.Quiet;
 let yaw=-.43,tilt=.14,spin=c.AutoSpin&&!still,frame=0,last=0,walk=false,zoom=1,grab=null,ready=false,disposed=false,visible=true;
 const render=()=>{
  if(!ready||disposed||!visible||document.hidden)return;
  const w=el.width,h=el.height,scale=h/38*zoom,cos=Math.cos(yaw),sin=Math.sin(yaw),ct=Math.cos(tilt),st=Math.sin(tilt);
  const movement=walk?Math.sin(performance.now()/165)*.43:0;
  const batch=[];
  function box(x,y,z,W,H,D,u,v,extra,lean=0){
   function vert(a,b,d){
    let xx=x+a*(W/2+extra),dy=b*(H/2+extra)+H/2,dz=d*(D/2+extra);
    let yy=y-H/2+dy*Math.cos(lean)-dz*Math.sin(lean);
    let zz=z+dy*Math.sin(lean)+dz*Math.cos(lean);
    const depth=zz*cos-xx*sin;
    return [w/2+scale*(xx*cos+zz*sin),h/2+scale*(yy*ct+depth*st),depth*ct-yy*st]
   }
   const pt=[vert(-1,-1,1),vert(1,-1,1),vert(1,1,1),vert(-1,1,1),vert(-1,-1,-1),vert(1,-1,-1),vert(1,1,-1),vert(-1,1,-1)];
   function face(a,b,d,tx,ty,tw,th,shade){
    let A=pt[a],B=pt[b],C=pt[d];
    const m=[(B[0]-A[0])/tw,(B[1]-A[1])/tw,(C[0]-A[0])/th,(C[1]-A[1])/th,A[0],A[1]];
    if(m[0]*m[3]-m[1]*m[2]<=.01)return;
    batch.push({depth:(B[2]+C[2])/2,m,tx:u+tx,ty:v+ty,tw,th,shade,extra})
   }
   face(0,1,3,D,D,W,H,.01);
   face(5,4,6,2*D+W,D,W,H,.13);
   face(4,0,7,0,D,D,H,.14);
   face(1,5,2,D+W,D,D,H,.24);
   face(4,5,0,D,0,W,D,0);
   face(3,2,7,D+W,0,W,D,.30)
  }
  for(const coat of [false,true]){
   const a=coat?.24:0;
   box(0,-12,0,8,8,8,coat?32:0,0,coat?.44:0);
   box(0,-2,0,8,12,4,16,coat?32:16,a);
   box(-6,-2,0,4,12,4,40,coat?32:16,a,movement);
   box(6,-2,0,4,12,4,coat?48:32,48,a,-movement);
   box(-2,10,0,4,12,4,0,coat?32:16,a,-movement);
   box(2,10,0,4,12,4,coat?0:16,48,a,movement)
  }
  ctx.resetTransform();ctx.clearRect(0,0,w,h);ctx.imageSmoothingEnabled=false;
  for(const f of batch.sort((a,b)=>a.depth-b.depth)){
   ctx.setTransform(...f.m);
   ctx.drawImage(img,f.tx,f.ty,f.tw,f.th,-.012,-.012,f.tw+.024,f.th+.024);
   if(!f.extra&&f.shade){ctx.fillStyle="rgba(10,8,23,"+f.shade+")";ctx.fillRect(0,0,f.tw,f.th)}
  }
 };
 function tick(now){
  frame=0;
  if(disposed||document.hidden||!visible||!ready)return;
  if(now-last>40){
   if(spin&&!grab)yaw+=Math.min(80,now-last)*.00046;
   last=now;render()
  }
  if(spin||walk)frame=requestAnimationFrame(tick)
 }
 function repaint(){cancelAnimationFrame(frame);render();if((spin||walk)&&visible&&!document.hidden&&!disposed)frame=requestAnimationFrame(tick)}
 const watch=new IntersectionObserver(([e])=>{visible=e.isIntersecting;repaint()});watch.observe(el);
 document.addEventListener("visibilitychange",repaint);
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);grab={x:e.clientX,y:e.clientY};spin=false;icons()};
 el.onpointermove=e=>{if(!grab)return;yaw+=(e.clientX-grab.x)*.021;tilt=Math.min(.75,Math.max(-.65,tilt+(e.clientY-grab.y)*.013));grab={x:e.clientX,y:e.clientY};repaint()};
 el.onlostpointercapture=()=>grab=null;
 el.onkeydown=e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();spin=false;yaw+=e.key==="ArrowLeft"?-.24:.24;icons();repaint()}};
 const icons=()=>document.querySelectorAll("[data-pose]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.pose==="spin"?spin:b.dataset.pose==="walk"?walk:false));
 document.querySelectorAll("[data-pose]").forEach(b=>b.onclick=()=>{
  switch(b.dataset.pose){
   case "spin":spin=!spin;break;case "walk":walk=!walk;break;
   case "back":spin=false;yaw+=Math.PI;break;
   case "reset":yaw=-.43;tilt=.14;walk=spin=false;break;
  }
  icons();repaint()
 });
 img.onload=()=>{ready=true;icons();repaint()};
 img.src="data:image/png;base64,"+(src||sampleSkin);
 avatarStop=()=>{disposed=true;cancelAnimationFrame(frame);watch.disconnect();document.removeEventListener("visibilitychange",repaint)}
}

