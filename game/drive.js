import * as T from './vendor/three.module.min.js';
const color=(v)=>new T.Color(v);
export function garage(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
 const scene=new T.Scene(), camera=new T.PerspectiveCamera(58,1,.1,390);
 scene.fog=new T.FogExp2(0xc76847,.010);
 const sky=new T.Mesh(new T.SphereGeometry(320,36,24),new T.ShaderMaterial({
   side:T.BackSide, depthWrite:false,
   uniforms:{top:{value:color(0x1c2840)},low:{value:color(0xff7433)}},
   vertexShader:'varying vec3 dir; void main(){ dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
   fragmentShader:`varying vec3 dir;
   uniform vec3 top,low;
   void main(){
    vec3 d=normalize(dir);
    float h=max(0.,d.y);
    float r=length(d.xy-vec2(.045,.144));
    vec3 c=mix(low,top,smoothstep(.04,.47,h));
    c+=vec3(.62,.18,.02)*exp(-r*7.);
    if(r<.096 && (d.y>.135 || fract(d.y*68.)>.17)) c=vec3(1.,.83,.26);
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`
 }));
 scene.add(sky);
 const basic=c=>new T.MeshBasicMaterial({color:c});
 const paint=c=>new T.MeshStandardMaterial({color:c,metalness:.35,roughness:.4});
 const cube=new T.BoxGeometry();
 function box(parent,m,x,y,z,w,h,d){
   const obj=new T.Mesh(cube,m);obj.position.set(x,y,z);obj.scale.set(w,h,d);parent.add(obj);return obj;
 }
 const city=new T.Group(),road=new T.Group(),car=new T.Group();
 scene.add(city,road,car,new T.HemisphereLight(0xffdfb9,0x557aff,2.25));
 const sun=new T.DirectionalLight(0xffa03c,3.6);sun.position.set(3,6,-4);scene.add(sun);
 const rim=new T.DirectionalLight(0x3fbfff,1.4);rim.position.set(-4,1,3);scene.add(rim);
 let seed=451;
 function random(){seed=(seed*16807)%2147483647;return seed/2147483647}
 const black=basic(0x080d14),white=basic(0xffe3a1),neon=basic(0x4dffcf),red=basic(0xff3310),amber=basic(0xff8c2b),steel=paint(0x233445);
 function facade(index){
   const sheet=document.createElement('canvas');sheet.width=128;sheet.height=256;
   const ctx=sheet.getContext('2d');ctx.fillStyle=['#102139','#10192a','#081720'][index];ctx.fillRect(0,0,128,256);
   for(let y=4;y<256;y+=9)for(let x=4;x<128;x+=8){
     ctx.fillStyle=random()<.28?['#58dec8','#ffc670','#81badd'][index]:'#253344';
     ctx.fillRect(x,y,random()<.7?5:3,4);
   }
   const tex=new T.CanvasTexture(sheet);tex.colorSpace=T.SRGBColorSpace;
   return new T.MeshBasicMaterial({map:tex});
 }
 const mats=[0,1,2].map(facade);
 function blocks(group,material,coords){
   const inst=new T.InstancedMesh(cube,material,coords.length),dummy=new T.Object3D();
   coords.forEach(([x,y,z,w,h,d],i)=>{dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.updateMatrix();inst.setMatrixAt(i,dummy.matrix)});
   group.add(inst);
 }
 const towers=[[],[],[]],dark=[],pale=[],gold=[],teal=[],rails=[];
 for(const s of [-1,1]){
   for(let i=0;i<34;i++){
     const z=35-i*7;
     for(let k=0;k<2;k++){
       const h=8+random()*(k?60:31),x=s*(14+random()*6+14*k);
       towers[Math.floor(random()*3)].push([x,h/2-4,z,6+random()*5,h,6.9]);
       dark.push([x,h-4,z,4,2,4],[x,h-2,z,.12,6,.12]);
       if(i%3===0)teal.push([x-s*5,h*.4,z,.18,h*.8,.18]);
     }
   }
   for(let i=0;i<26;i++)pale.push([s*1.6,.014,16-8*i,.11,.02,3]);
   for(let i=0;i<13;i++){
     const z=24-i*16;
     rails.push([s*5.7,3,z,.12,6,.15],[s*4.9,6,z,1.7,.14,.15]);
     gold.push([s*4.6,5.9,z,1.2,.08,.22],[s*5.48,.48,z,.07,.13,5]);
   }
   box(scene,steel,s*5.7,.26,-90,.38,.55,210);
   box(scene,amber,s*5.1,.025,-90,.09,.03,210);
 }
 towers.forEach((list,i)=>blocks(city,mats[i],list));
 blocks(city,black,dark);blocks(city,neon,teal);
 blocks(road,steel,rails);blocks(road,white,pale);blocks(road,amber,gold);
 box(scene,basic(0x1b202b),0,-.06,-87,12,.12,205);
 // Hand-modelled coupe. Rings describe roofline and fenders front to rear.
 const body=paint(0x125562),glass=paint(0x122136);
 function shell(rows,material){
   const xyz=[],idx=[];
   for(const [z,w,y,h,t] of rows)xyz.push(-w,y,z,-w*t,h,z,w*t,h,z,w,y,z);
   for(let i=0;i<rows.length-1;i++)for(let j=0;j<4;j++){
     const a=i*4+j,b=i*4+(j+1)%4;idx.push(a,b,b+4,a,b+4,a+4);
   }
   idx.push(0,1,2,0,2,3);
   const a=(rows.length-1)*4;idx.push(a,a+1,a+2,a,a+2,a+3);
   const mesh=new T.BufferGeometry();mesh.setAttribute('position',new T.Float32BufferAttribute(xyz,3));mesh.setIndex(idx);mesh.computeVertexNormals();
   material.side=T.DoubleSide;car.add(new T.Mesh(mesh,material));
 }
 shell([[-2.2,1,.22,.64,.9],[-1.45,1.06,.18,.84,.98],[.8,1.07,.18,.92,.98],[2.1,1.04,.23,.86,.94]],body);
 shell([[-1.18,.95,.75,.8,1],[-.45,.96,.8,1.35,.8],[.48,.96,.8,1.35,.8],[1.38,.96,.8,.88,.94]],glass);
 box(car,body,0,1.36,0,1.59,.045,.97);
 box(car,black,0,.68,2.11,2,.35,.08);
 box(car,black,0,.22,2.11,2.1,.14,.14);
 box(car,black,0,1.23,1.91,2.22,.07,.33);
 box(car,amber,0,1.234,2.08,2.2,.023,.015);
 // Light falloff is baked into one shared sprite texture.
 const glowMap=document.createElement('canvas');glowMap.width=glowMap.height=96;
 const brush=glowMap.getContext('2d'),gradient=brush.createRadialGradient(48,48,0,48,48,48);
 for(const [at,alpha] of [[0,1],[.15,.55],[.48,.12],[1,0]])gradient.addColorStop(at,'rgba(255,255,255,'+alpha+')');
 brush.fillStyle=gradient;brush.fillRect(0,0,96,96);
 const map=new T.CanvasTexture(glowMap);
 function glow(parent,c,x,y,z,w,h,opacity,ground=false){
   const mat=new T.MeshBasicMaterial({map,color:c,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending});
   const light=new T.Mesh(new T.PlaneGeometry(w,h),mat);parent.add(light);light.position.set(x,y,z);
   if(ground)light.rotation.x=-Math.PI/2;
 }
 const wheels=[];
 for(const s of [-1,1]){
   box(car,steel,s*.73,1.02,1.93,.06,.4,.16);
   box(car,black,s*1.07,.25,0,.07,.12,3.25);
   box(car,red,s*.74,.39,2.13,.42,.04,.03);
   for(const z of [-1.35,1.37]){
     const tire=new T.Mesh(new T.CylinderGeometry(.36,.36,.29,20),black);
     tire.rotation.z=Math.PI/2;tire.position.set(s*.977,.36,z);car.add(tire);
     const hub=new T.Mesh(new T.CylinderGeometry(.245,.245,.3,12),steel);
     tire.add(hub);wheels.push(tire);
   }
   for(const x of [.49,.82]){
     glow(car,0xff2200,s*x,.69,2.2,1.05,.86,.8);
     glow(car,0xff3105,s*x,.047,2.68,.42,2.6,.55,true);
     const lamp=new T.Mesh(new T.TorusGeometry(.108,.031,8,22),red);
     lamp.position.set(x*s,.69,2.17);car.add(lamp);
     const bulb=new T.Mesh(new T.CircleGeometry(.072,18),amber);bulb.position.set(x*s,.69,2.18);car.add(bulb);
   }
   const exhaust=new T.Mesh(new T.TorusGeometry(.079,.025,6,14),steel);exhaust.position.set(.73*s,.21,2.21);car.add(exhaust);
 }
 const badge=document.createElement('canvas');badge.width=256;badge.height=78;
 const ctx=badge.getContext('2d');ctx.fillStyle='#ffda80';ctx.fillRect(0,0,256,78);ctx.fillStyle='#080e18';ctx.font='bold 58px monospace';ctx.fillText('SRM.SH',20,59);
 const plate=new T.Mesh(new T.PlaneGeometry(.55,.17),new T.MeshBasicMaterial({map:new T.CanvasTexture(badge)}));
 plate.position.set(0,.57,2.18);car.add(plate);
 const shadow=new T.Mesh(new T.CircleGeometry(1,32),basic(0x070912));shadow.rotation.x=-Math.PI/2;shadow.position.y=.03;shadow.scale.set(1.38,2.7,1);car.add(shadow);
 // Different landmarks for the four stages of the run.
 const bridge=new T.Group(),tunnel=new T.Group(),dock=new T.Group(),tower=new T.Group();
 const landmarks=[dock,tunnel,bridge,tower];
 for(const group of landmarks)scene.add(group);
 const violet=basic(0xf659c1);
 const mintRails=[],violetRails=[],spans=[],tubes=[],cranes=[];
 for(const s of [-1,1]){
   for(let i=0;i<26;i++){
     const z=16-i*8;
     tubes.push([s*5.96,3.8,z,.25,7.6,.45]);
     mintRails.push([s*5.78,3.8,z,.07,7.5,.18]);
     if(s===1){
       mintRails.push([0,7.5,z,11.6,.1,.17]);
       tubes.push([0,7.7,z,12.5,.4,.46]);
     }
   }
   for(let i=0;i<8;i++){
     const z=25-i*32;
     spans.push([s*6.5,7,z,.82,16,1.3]);
     violetRails.push([s*6.05,7,z,.1,16,.25]);
     if(s===1)spans.push([0,13,z,13,1,1]);
     for(let k=0;k<8;k++)violetRails.push([s*6.2,6-k*.62,z-k*2,.08,12-k*1.24,.09]);
   }
   for(let i=0;i<5;i++){
     const z=20-i*48;
     cranes.push([s*9,8,z,1.2,17,1.3],[s*6,14,z,12,.68,1.4],[s*3,11,z,.1,6,.1],[s*3,8,z,1.7,1,1]);
   }
 }
 blocks(tunnel,neon,mintRails);blocks(tunnel,steel,tubes);blocks(bridge,black,spans);blocks(bridge,violet,violetRails);
 blocks(dock,steel,cranes);
 for(const s of [-1,1]){
   box(tunnel,black,s*6.3,4,-95,.4,8,230);
   box(bridge,violet,s*5.6,.67,-90,.09,.11,210);
   box(tower,mats[0],s*8,15,0,6,30,9);
   box(tower,neon,s*4.91,15,4.6,.15,30,.2);
 }
 box(tunnel,black,0,8,-95,13,.3,230);
 box(tower,mats[2],0,32,0,15,42,8);
 box(tower,amber,0,11,4.4,12,.3,.3);
 box(tower,neon,0,56,0,.6,15,.6);
 const gate=new T.Group();scene.add(gate);
 for(const s of [-1,1])box(gate,neon,s*1.53,1.55,0,.13,3.1,.13);
 box(gate,neon,0,3.11,0,3.19,.13,.13);
 const gem=new T.Mesh(new T.OctahedronGeometry(.52),new T.MeshBasicMaterial({color:0x80ffed,wireframe:true}));gate.add(gem);gem.position.y=1.85;
 let oldW,oldH,oldLeg=-1;
 return function draw(elapsed,x,turn,leg,target,distance){
   const w=innerWidth,h=innerHeight;
   if(w!==oldW||h!==oldH){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();oldW=w;oldH=h}
   if(leg!==oldLeg){
     sky.material.uniforms.low.value.setHex([0xff742f,0xfd4361,0x784895,0xff9622][leg]);
     scene.fog.color.setHex([0xba6649,0x874557,0x573d71,0xc47e49][leg]);landmarks.forEach((obj,i)=>obj.visible=i===leg);oldLeg=leg;
   }
   const speed=elapsed*31;
   road.position.z=speed%16;
   city.position.z=speed%21;
   dock.position.z=speed%48;tunnel.position.z=speed%8;bridge.position.z=speed%32;
   tower.position.z=speed-245;
   car.position.x=x*3.2;car.rotation.y=-turn*.18;car.rotation.z=-turn*.05;car.position.y=.012*Math.sin(elapsed*23);
   wheels.forEach(wheel=>wheel.rotation.y=speed/.36);
   gate.visible=distance>-4;gate.position.set(target*3.2,0,-distance);gem.rotation.y=elapsed*4;
   const wide=camera.aspect>1;
   camera.position.set(x*2.25,wide?2.65:3.3,wide?8.75:9.6);
   camera.lookAt(x*1.7,wide ? .9 : .75,-6);sky.position.copy(camera.position);
   renderer.render(scene,camera);
   canvas.classList.add('ready');
 };
}
