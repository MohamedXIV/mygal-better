// Import the modules used by this WebGL surface to keep the offline bundle small.
import { Engine } from '@babylonjs/core/Engines/engine.js';
import { Scene } from '@babylonjs/core/scene.js';
import { FreeCamera } from '@babylonjs/core/Cameras/freeCamera.js';
import { Camera } from '@babylonjs/core/Cameras/camera.js';
import { Vector3 } from '@babylonjs/core/Maths/math.vector.js';
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color.js';
import { CreatePlane } from '@babylonjs/core/Meshes/Builders/planeBuilder.js';
import { Mesh } from '@babylonjs/core/Meshes/mesh.js';
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial.js';
import { Material } from '@babylonjs/core/Materials/material.js';
import { Texture } from '@babylonjs/core/Materials/Textures/texture.js';
import { DynamicTexture } from '@babylonjs/core/Materials/Textures/dynamicTexture.js';

// B0 compatibility stage: real Babylon meshes; existing baked room art and logical positions.
// B1 live room lab deliberately does not write gameplay state.
export function create(canvas,assets,createLive = null) {
  const W=640,H=360;
  canvas.style.cssText='width:min(100%,calc(100dvh * 16 / 9));height:auto;max-height:100%;aspect-ratio:16/9;image-rendering:pixelated;touch-action:none;';
  const engine=new Engine(canvas,false,{preserveDrawingBuffer:false,stencil:false,adaptToDeviceRatio:false});
  engine.setHardwareScalingLevel(1);engine.setSize(W,H,true);
  const scene=new Scene(engine);scene.clearColor=new Color4(.12,.10,.09,1);
  const camera=new FreeCamera('logical-world',new Vector3(0,0,-10),scene);
  camera.setTarget(Vector3.Zero());camera.mode=Camera.ORTHOGRAPHIC_CAMERA;
  camera.orthoLeft=-W/2;camera.orthoRight=W/2;camera.orthoTop=H/2;camera.orthoBottom=-H/2;camera.minZ=.1;camera.maxZ=30;scene.activeCamera=camera;
  const material=(name,alpha=false)=>{
    const m=new StandardMaterial(name,scene);m.disableLighting=true;m.emissiveColor=Color3.White();m.linkEmissiveWithDiffuse=true;m.specularColor=Color3.Black();m.backFaceCulling=false;
    if(alpha){m.transparencyMode=Material.MATERIAL_ALPHATEST;m.useAlphaFromDiffuseTexture=true;m.alphaCutOff=.5;}
    return m;
  };
  const texture=(uri,name,alpha=false)=>{
    if(!uri)throw Error('Missing experimental texture: '+name);
    const t=new Texture(uri,scene,true,true,Texture.NEAREST_SAMPLINGMODE,undefined,(_message,error)=>console.error('Texture failed',name,error));t.hasAlpha=alpha;t.wrapU=t.wrapV=Texture.CLAMP_ADDRESSMODE;
    return t;
  };
  const plane=(name,width,height,mat)=>{
    const p=CreatePlane(name,{width,height,sideOrientation:Mesh.DOUBLESIDE},scene);p.material=mat;p.isPickable=false;return p;
  };
  const bgMat=material('baked-background'),bg=plane('room',W,H,bgMat);bg.position.z=2;
  const rooms=new Map(), actors=new Map();let bgKey='';
  function place(mesh,x,y,z){mesh.position.set(x-W/2,H/2-y,z);}
  function makeActor(a){
    const mat=material('actor-'+a.id,true),p=plane('actor-'+a.id,32,64,mat);
    const markerMat=material('marker-'+a.id,true),markerTexture=new DynamicTexture('marker-'+a.id,{width:64,height:32},scene,false,Texture.NEAREST_SAMPLINGMODE);
    markerTexture.hasAlpha=true;markerMat.diffuseTexture=markerTexture;
    const marker=plane('marker-'+a.id,32,16,markerMat);marker.setEnabled(false);
    return {p,mat,marker,markerMat,markerTexture,sprite:'',label:null};
  }
  function remove(a){a.p.dispose();a.marker.dispose();a.mat.dispose(false,true);a.markerMat.dispose(false,true);}
  const live = createLive?.(engine, assets);
  let inLiveRoom = false;
  return {
    setQuality: live?.setQuality,
    setCharacter: live?.setCharacter,
    pick(x, y) {
      if (inLiveRoom) return live.pick(x, y);
      return { x: x * W, y: y * H };
    },
    draw(frame){
      const useLive = Boolean(live && frame.room === live.room);
      if (useLive !== inLiveRoom) {
        inLiveRoom = useLive;
        if (!inLiveRoom) engine.setSize(W, H, true);
      }
      if (inLiveRoom) {
        live.draw(frame);
        return;
      }
      const k=frame.room+':'+frame.lighting;
      if(k!==bgKey){
        let t=rooms.get(k);
        if(!t){const uri=assets.rooms[frame.room]?.[frame.lighting];t=texture(uri,k);rooms.set(k,t);
          // Bound cached room textures to three entries, not the entire town.
          if(rooms.size>3){const old=rooms.keys().next().value;rooms.get(old).dispose();rooms.delete(old);}
        }
        bgMat.diffuseTexture=t;bgKey=k;
      }
      const seen=new Set();
      frame.actors.forEach((a,index)=>{
        seen.add(a.id);let obj=actors.get(a.id);if(!obj){obj=makeActor(a);actors.set(a.id,obj);}
        if(obj.sprite!==a.sprite){obj.mat.diffuseTexture?.dispose();const t=texture(assets.sprites[a.sprite],a.sprite,true);t.uScale=t.vScale=.25;obj.mat.diffuseTexture=t;obj.sprite=a.sprite;}
        // Texture invertY=true: the top sheet row maps to the highest V quarter.
        const t=obj.mat.diffuseTexture;t.uOffset=(a.frame%4)*.25;t.vScale=.25;t.vOffset=(3-Math.floor(a.frame/4))*.25;
        const z=1-index*.02;place(obj.p,a.x,a.y-32,z);
        if(obj.label!==a.marker){
          obj.label=a.marker;obj.marker.setEnabled(Boolean(a.marker));
          if(a.marker){const c=obj.markerTexture.getContext();c.clearRect(0,0,64,32);c.fillStyle='#fff1c9';c.fillRect(1,1,62,30);c.fillStyle='#332719';c.font='bold 25px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(a.marker,32,16);obj.markerTexture.update();}
        }
        place(obj.marker,a.x,a.y-76,z-.005);
      });
      for(const [id,obj] of actors)if(!seen.has(id)){remove(obj);actors.delete(id);}
      scene.render();
    },
    dispose(){live?.dispose();scene.dispose();engine.dispose();}
  };
}
