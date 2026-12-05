// Import the modules used by this WebGL surface to keep the offline bundle small.
import { Engine } from '@babylonjs/core/Engines/engine.js';
import { Scene } from '@babylonjs/core/scene.js';
import { FreeCamera } from '@babylonjs/core/Cameras/freeCamera.js';
import { Vector3 } from '@babylonjs/core/Maths/math.vector.js';
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color.js';
import { CreatePlane } from '@babylonjs/core/Meshes/Builders/planeBuilder.js';
import { CreateGround } from '@babylonjs/core/Meshes/Builders/groundBuilder.js';
import { Mesh } from '@babylonjs/core/Meshes/mesh.js';
import { VertexData } from '@babylonjs/core/Meshes/mesh.vertexData.js';
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial.js';
import { Material } from '@babylonjs/core/Materials/material.js';
import { Texture } from '@babylonjs/core/Materials/Textures/texture.js';
import { DynamicTexture } from '@babylonjs/core/Materials/Textures/dynamicTexture.js';
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight.js';
import { DirectionalLight } from '@babylonjs/core/Lights/directionalLight.js';
import { PointLight } from '@babylonjs/core/Lights/pointLight.js';
import { SpotLight } from '@babylonjs/core/Lights/spotLight.js';
import { ShadowGenerator } from '@babylonjs/core/Lights/Shadows/shadowGenerator.js';
import { SceneInstrumentation } from '@babylonjs/core/Instrumentation/sceneInstrumentation.js';
const PROFILES=Object.freeze({low:{w:320,h:180,shadow:0},balanced:{w:480,h:270,shadow:512},high:{w:640,h:360,shadow:1024}});
const data=window.MYGAL_BABYLON_ROOM;
const $=id=>document.getElementById(id);
function start(){
 const canvas=$('stage'),engine=new Engine(canvas,false,{preserveDrawingBuffer:false,stencil:false,adaptToDeviceRatio:false});
 const scene=new Scene(engine);scene.clearColor=new Color4(.08,.075,.07,1);
 const instrumentation=new SceneInstrumentation(scene);
 const times=[];
 const camera=new FreeCamera('original-camera',Vector3.FromArray(data.camera.eye),scene);
 camera.setTarget(Vector3.FromArray(data.camera.target));camera.fov=data.camera.fov*Math.PI/180;camera.minZ=.1;camera.maxZ=35;camera.layerMask=0x0fffffff;scene.activeCamera=camera;
 const material=(name,texture,lit=true)=>{const m=new StandardMaterial(name,scene);m.diffuseTexture=texture;m.backFaceCulling=false;m.specularColor=Color3.Black();m.disableLighting=!lit;
  if(!lit){m.emissiveColor=Color3.White();m.linkEmissiveWithDiffuse=true;}return m;};
 const load=(uri,alpha=false)=>{const t=new Texture(uri,scene,true,true,Texture.NEAREST_SAMPLINGMODE,undefined,(m,e)=>{$('error').textContent=m||String(e);});t.hasAlpha=alpha;t.wrapU=t.wrapV=Texture.CLAMP_ADDRESSMODE;return t;};
 const atlas=load(data.atlas);
 const makeMesh=(name,mat)=>{const d=data.meshes[name],m=new Mesh(name,scene),v=new VertexData();v.positions=d.positions;v.normals=d.normals;v.uvs=d.uvs;v.indices=d.indices;v.applyToMesh(m);m.material=mat;m.isPickable=false;return m;};
 const room=makeMesh('room',material('room-atlas',atlas));room.receiveShadows=true;
 const glazing=material('glazing-atlas',atlas,false);const windowMesh=makeMesh('window',glazing);
 const ceiling=makeMesh('occluder',material('occluder',atlas));ceiling.layerMask=0x10000000; // camera ignores it; explicit shadow render list does not.
 const hemi=new HemisphericLight('interior bounce approximation',new Vector3(0,1,0),scene);
 hemi.groundColor=new Color3(.35,.32,.29);
 const sun=new DirectionalLight('window sun',new Vector3(.12,-.55,-1).normalize(),scene);sun.position=new Vector3(-1.4,4.3,6);sun.diffuse=new Color3(1,.92,.80);sun.shadowMinZ=.1;sun.shadowMaxZ=20;
 const windowLight=new SpotLight('low quality window approximation',new Vector3(-.64,1.75,-.12),new Vector3(.12,-.55,-1).normalize(),1.4,4,scene);windowLight.diffuse=new Color3(1,.94,.84);windowLight.range=5;
 const lamp=new PointLight('warm floor lamp',new Vector3(1.02,1.52,-.36),scene);lamp.diffuse=new Color3(1,.65,.32);lamp.range=3.5;
 // Alpha-tested plane, not an unlit Babylon Sprite. Feet and shadow share one position.
 const actorTexture=load(data.sprite,true),actorMat=material('lit-milo',actorTexture);
 actorMat.alphaCutOff=.5;actorMat.transparencyMode=Material.MATERIAL_ALPHATEST;actorMat.useAlphaFromDiffuseTexture=true;actorMat.diffuseColor=new Color3(.88,.88,.88);
 actorTexture.uScale=actorTexture.vScale=.25;
 const actorHeight=1.44;
 const actor=CreatePlane('lit-character',{width:.72,height:actorHeight,sideOrientation:Mesh.DOUBLESIDE},scene);
 actor.material=actorMat;actor.receiveShadows=true;actor.isPickable=false;
 // Tilt the shading normal slightly upward without changing the plane geometry.
 const normals=actor.getVerticesData('normal');
 if(normals){for(let i=0;i<normals.length;i+=3){normals[i]=0;normals[i+1]=.65;normals[i+2]=-.76;}actor.setVerticesData('normal',normals);}
 const contactTex=new DynamicTexture('contact-falloff',{width:64,height:64},scene,false,Texture.NEAREST_SAMPLINGMODE);
 const c=contactTex.getContext(),g=c.createRadialGradient(32,32,1,32,32,31);g.addColorStop(0,'rgba(20,15,13,.63)');g.addColorStop(.45,'rgba(20,15,13,.34)');g.addColorStop(1,'rgba(20,15,13,0)');c.fillStyle=g;c.fillRect(0,0,64,64);contactTex.update();contactTex.hasAlpha=true;
 const contactMat=material('contact-shadow',contactTex,false);contactMat.useAlphaFromDiffuseTexture=true;contactMat.transparencyMode=Material.MATERIAL_ALPHABLEND;contactMat.disableDepthWrite=true;
 const contact=CreateGround('grounding-shadow',{width:.72,height:.45},scene);contact.material=contactMat;contact.isPickable=false;
 let x=-2.55,y=3.9,dir=0,tick=0,shadows=null,activeSize=-1;
 function canWalk(a,b){const [x0,x1,y0,y1]=data.bounds,r=.18;return a>=x0+r&&a<=x1-r&&b>=y0+r&&b<=y1-r&&!data.colliders.some(([l,h,t,bot])=>a>l-r&&a<h+r&&b>t-r&&b<bot+r);}
 if(!canWalk(x,y)){let found=false;for(let b=.3;b<4.4&&!found;b+=.25)for(let a=-3.4;a<3.4;a+=.25)if(canWalk(a,b)){x=a;y=b;found=true;break;}if(!found)throw Error('No walkable spawn');}
 const apply=()=>{
  const profile=PROFILES[$('quality').value],night=$('night').checked,closed=$('roof').checked;
  times.length=0;
  engine.setHardwareScalingLevel(1);engine.setSize(profile.w,profile.h,true);
  if(activeSize!==profile.shadow){shadows?.dispose();shadows=null;activeSize=profile.shadow;
   if(profile.shadow){shadows=new ShadowGenerator(profile.shadow,sun);shadows.bias=.001;shadows.normalBias=.02;shadows.usePercentageCloserFiltering=false;shadows.forceBackFacesOnly=false;shadows.addShadowCaster(room);shadows.addShadowCaster(actor);shadows.addShadowCaster(ceiling);const map=shadows.getShadowMap();map.forceLayerMaskCheck=false;}}
  if(shadows){const list=shadows.getShadowMap().renderList;const i=list.indexOf(ceiling);if(closed&&i<0)list.push(ceiling);else if(!closed&&i>=0)list.splice(i,1);}
  sun.setEnabled(!night&&Boolean(shadows));sun.intensity=.85;
  // Low deliberately uses localized window illumination, not an unrestricted outdoor sun.
  windowLight.setEnabled(!night&&!shadows);windowLight.intensity=.72;
  hemi.intensity=night?.27:.72;hemi.diffuse=night?new Color3(.50,.62,.94):new Color3(.96,.95,.90);
  lamp.intensity=$('lamp').checked?1.45:0;
  glazing.diffuseColor=night?new Color3(.35,.46,.72):Color3.White();
  $('mode').textContent=profile.w+' × '+profile.h+(profile.shadow?' · '+profile.shadow+' shadow map':' · localized window light (no shadow map)');
 };
 for(const id of ['quality','night','lamp','roof'])$(id).addEventListener('input',apply);
 const held=new Set();const keys={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down'};
 window.addEventListener('keydown',e=>{if(keys[e.code]&&!['SELECT','INPUT','BUTTON'].includes(e.target.tagName)){held.add(keys[e.code]);e.preventDefault();}});window.addEventListener('keyup',e=>held.delete(keys[e.code]));window.addEventListener('blur',()=>held.clear());
 document.addEventListener('visibilitychange',()=>held.clear());
 for(const b of document.querySelectorAll('[data-dir]')){b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);held.add(b.dataset.dir);});for(const evt of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(evt,()=>held.delete(b.dataset.dir));}
 let report=0,frame=0;
 window.MYGAL_BABYLON_LAB={inspect:()=>({x,y,dir,frame,drawCalls:instrumentation.drawCallsCounter.current,
  shadowSize:activeSize,blockers:shadows?.getShadowMap().renderList.includes(ceiling)??false})};
 apply();
 engine.runRenderLoop(()=>{
  const ms=engine.getDeltaTime(),dt=Math.min(ms,50)/1000;
  const dx=Number(held.has('right'))-Number(held.has('left')),dy=Number(held.has('down'))-Number(held.has('up'));
  if(dx||dy){const step=1.7*dt/Math.hypot(dx,dy);if(canWalk(x+dx*step,y))x+=dx*step;if(canWalk(x,y+dy*step))y+=dy*step;dir=Math.abs(dx)>Math.abs(dy)?(dx<0?1:2):(dy<0?3:0);tick+=dt*7;}else tick=0;
  const column=Math.floor(tick)%4;
  frame=dir*4+column;
  actor.position.set(x,actorHeight*(data.spriteFeet[frame]-.5),-y);contact.position.set(x,.025,-y);
  actorTexture.uOffset=column*.25;actorTexture.vOffset=(3-dir)*.25;
  scene.render();
  if(!document.hidden&&ms>0){times.push(ms);if(times.length>180)times.shift();}
  if(performance.now()-report>1000&&times.length){report=performance.now();const s=[...times].sort((a,b)=>a-b);$('stats').textContent=(1000/(times.reduce((a,b)=>a+b,0)/times.length)).toFixed(1)+' FPS · p95 '+s[Math.floor((s.length-1)*.95)].toFixed(1)+' ms · '+instrumentation.drawCallsCounter.current+' draw calls · '+data.stats.triangles+' room triangles';}
 });
}
try{start();}catch(e){$('error').textContent=String(e);console.error(e);}
