import { AssetContainer } from '@babylonjs/core/assetContainer.js';
import '@babylonjs/core/Culling/ray.js';
import { Scene } from '@babylonjs/core/scene.js';
import { FreeCamera } from '@babylonjs/core/Cameras/freeCamera.js';
import { Space } from '@babylonjs/core/Maths/math.axis.js';
import { Matrix, Vector3 } from '@babylonjs/core/Maths/math.vector.js';
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color.js';
import { CreatePlane } from '@babylonjs/core/Meshes/Builders/planeBuilder.js';
import { CreateGround } from '@babylonjs/core/Meshes/Builders/groundBuilder.js';
import { Mesh } from '@babylonjs/core/Meshes/mesh.js';
import { TransformNode } from '@babylonjs/core/Meshes/transformNode.js';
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
import { LoadAssetContainerAsync } from '@babylonjs/core/Loading/sceneLoader.js';
import '@babylonjs/loaders/glTF/glTFFileLoader.js';
import '@babylonjs/loaders/glTF/2.0/glTFLoader.js';
import '@babylonjs/loaders/glTF/2.0/Extensions/KHR_materials_unlit.js';
import { create } from './compat.js';
import { HOME_LIVING, floorZone, fromFloor, toFloor } from '../../src/world/home-floor.js';
import { sampleHomeLighting } from '../../src/presentation/home-lighting.js';

const PROFILES = {
  low: [320, 180, 0],
  balanced: [480, 270, 512],
  high: [640, 360, 1024],
};
const ROTATIONS = [Math.PI, -Math.PI / 2, Math.PI / 2, 0];
const ACTOR_HEIGHT = 1.45;

function createFloor(engine, assets) {
  const data = assets.homeFloor;
  const scene = new Scene(engine);
  scene.clearColor = new Color4(.08, .075, .07, 1);
  const camera = new FreeCamera('home-cutaway', Vector3.FromArray(data.camera.eye), scene);
  camera.setTarget(Vector3.FromArray(data.camera.target));
  camera.fov = data.camera.fov * Math.PI / 180;
  camera.minZ = .1;
  camera.maxZ = 35;
  camera.layerMask = 0x0fffffff;

  function texture(uri, alpha = false) {
    const map = new Texture(uri, scene, true, true, Texture.NEAREST_SAMPLINGMODE);
    map.hasAlpha = alpha;
    map.wrapU = map.wrapV = Texture.CLAMP_ADDRESSMODE;
    return map;
  }
  function material(name, map = null, lit = true) {
    const mat = new StandardMaterial(name, scene);
    mat.diffuseTexture = map;
    mat.specularColor = Color3.Black();
    mat.backFaceCulling = false;
    mat.disableLighting = !lit;
    mat.maxSimultaneousLights = 4;
    if (!lit) {
      mat.emissiveColor = Color3.White();
      mat.linkEmissiveWithDiffuse = true;
    }
    return mat;
  }
  function mesh(name, mat) {
    const source = data.meshes[name];
    const vertices = new VertexData();
    vertices.positions = source.positions;
    vertices.normals = source.normals;
    vertices.uvs = source.uvs;
    vertices.uvs2 = source.uvs2;
    vertices.indices = source.indices;
    const obj = new Mesh(name, scene);
    vertices.applyToMesh(obj);
    obj.material = mat;
    obj.isPickable = false;
    return obj;
  }
  const atlas = texture(data.atlas);
  const room = mesh('room', material('home-atlas', atlas));
  room.receiveShadows = true;
  const glazing = material('window-glazing', atlas, false);
  mesh('window', glazing);
  const skyMat = material('window view', null, false);
  const sky = makeTimeTexture('window view', data.sky, scene);
  const windowPane = mesh('sky', skyMat);
  windowPane.setEnabled(false);
  const occluders = mesh('occluder', room.material);
  occluders.layerMask = 0x10000000;

  const ambient = new HemisphericLight('indoor ambient', Vector3.Up(), scene);
  ambient.groundColor = new Color3(.34, .28, .24);
  const sun = new DirectionalLight('direct sunlight', new Vector3(0, -.5, -1), scene);
  sun.position.set(-1.4, 4.3, 6);
  sun.shadowMinZ = .1;
  sun.shadowMaxZ = 20;
  sun.shadowOrthoScale = .25;
  const windowLight = new SpotLight('localized window light', new Vector3(-.64, 1.72, -.13), sun.direction.clone(), 1.42, 3, scene);
  windowLight.range = 5;
  const lamp = new PointLight('floor lamp', new Vector3(1.02, 1.52, -.36), scene);
  lamp.diffuse.set(1, .65, .32);
  lamp.range = 3.5;
  const kitchen = new PointLight('kitchen light', new Vector3(2.50, 2.45, -1.37), scene);
  kitchen.diffuse.set(1, .83, .60);
  kitchen.range = 3.0;

  const contactMap = new DynamicTexture('contact shadow', { width: 32, height: 32 }, scene, false);
  contactMap.hasAlpha = true;
  const context = contactMap.getContext();
  const fade = context.createRadialGradient(16, 16, 0, 16, 16, 16);
  fade.addColorStop(0, 'rgba(16,12,10,.65)');
  fade.addColorStop(1, 'rgba(16,12,10,0)');
  context.fillStyle = fade;
  context.fillRect(0, 0, 32, 32);
  contactMap.update();
  const contactMat = material('actor contact', contactMap, false);
  contactMat.transparencyMode = Material.MATERIAL_ALPHABLEND;
  contactMat.useAlphaFromDiffuseTexture = true;
  contactMat.disableDepthWrite = true;
  let quality = 'balanced', appliedQuality = null, shadows = null, lighting = null;
  let lastFrame = null, showModel = Boolean(data.model), modelStatus = data.model ? 'pending' : 'absent', model = null;

  const actors = new Map();
  function createActor(actor) {
    const spriteMap = texture(assets.sprites[actor.sprite], true);
    spriteMap.uScale = spriteMap.vScale = .25;
    const mat = material('actor ' + actor.id, spriteMap);
    mat.transparencyMode = Material.MATERIAL_ALPHATEST;
    mat.useAlphaFromDiffuseTexture = true;
    mat.alphaCutOff = .5;
    const plane = CreatePlane(actor.id, { width: .73, height: ACTOR_HEIGHT, sideOrientation: Mesh.DOUBLESIDE }, scene);
    plane.isPickable = false;
    plane.material = mat;
    plane.receiveShadows = true;
    const contact = CreateGround('feet ' + actor.id, { width: .75, height: .45 }, scene);
    contact.material = contactMat;
    contact.isPickable = false;

    const labelMap = new DynamicTexture('label ' + actor.id, { width: 64, height: 40 }, scene, false, Texture.NEAREST_SAMPLINGMODE);
    labelMap.hasAlpha = true;
    const labelMat = material('marker ' + actor.id, labelMap, false);
    labelMat.useAlphaFromDiffuseTexture = true;
    labelMat.transparencyMode = Material.MATERIAL_ALPHABLEND;
    const label = CreatePlane('marker ' + actor.id, { width: .46, height: .30, sideOrientation: Mesh.DOUBLESIDE }, scene);
    label.material = labelMat;
    label.isPickable = false;
    return { plane, contact, label, labelMap, sprite: actor.sprite, marker: null };
  }
  function removeActor(id, actor) {
    actor.plane.material.dispose(false, true);
    actor.label.material.dispose(false, true);
    actor.plane.dispose();
    actor.contact.dispose();
    actor.label.dispose();
    actors.delete(id);
  }
  function updateActor(actor) {
    let entry = actors.get(actor.id);
    if (entry && entry.sprite !== actor.sprite) {
      removeActor(actor.id, entry);
      entry = null;
    }
    if (!entry) {
      entry = createActor(actor);
      actors.set(actor.id, entry);
    }
    const { x, depth } = toFloor(actor.x, actor.y);
    const hasModel = model && showModel && actor.id === 'player' && actor.sprite === 'milo';
    entry.plane.setEnabled(!hasModel);
    entry.plane.position.set(x, ACTOR_HEIGHT * ((data.feet[actor.sprite]?.[actor.frame] ?? 1) - .5), -depth);
    entry.plane.material.diffuseTexture.uOffset = (actor.frame % 4) * .25;
    entry.plane.material.diffuseTexture.vOffset = (3 - Math.floor(actor.frame / 4)) * .25;
    entry.contact.position.set(x, .026, -depth);
    entry.label.position.set(x, ACTOR_HEIGHT + .16, -depth);
    if (hasModel) model.place(x, depth, actor.frame);
    if (entry.marker !== actor.marker) {
      entry.marker = actor.marker;
      entry.label.setEnabled(Boolean(actor.marker));
      if (actor.marker) {
        const ctx = entry.labelMap.getContext();
        ctx.clearRect(0, 0, 64, 40);
        ctx.fillStyle = '#fff1c9';
        ctx.fillRect(3, 2, 58, 36);
        ctx.fillStyle = '#332719';
        ctx.font = 'bold 29px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(actor.marker, 32, 21);
        entry.labelMap.update();
      }
    }
  }

  async function loadModel() {
    try {
      const bytes = Uint8Array.from(atob(data.model), character => character.charCodeAt(0));
      const imported = await LoadAssetContainerAsync(bytes, scene, { pluginExtension: '.glb' });
      if (!(imported instanceof AssetContainer) || imported.meshes.length < 2) throw new Error('GLB has no character meshes');
      const pivot = new TransformNode('VRoid fixture', scene);
      pivot.setEnabled(false);
      imported.addAllToScene();
      for (const root of imported.rootNodes) root.parent = pivot;
      pivot.rotation.y = Math.PI;
      pivot.scaling.setAll(.95);
      const upperArms = [];
      for (const side of ['L', 'R']) {
        const arm = imported.transformNodes.find(node => new RegExp(`^J_Bip_${side}_UpperArm_\\d+$`).test(node.name));
        const elbow = imported.transformNodes.find(node => new RegExp(`^J_Bip_${side}_LowerArm_\\d+$`).test(node.name));
        if (!arm || !elbow) continue;
        const sign = Math.sign(elbow.getAbsolutePosition().x - arm.getAbsolutePosition().x);
        arm.rotate(new Vector3(0, 0, 1), -sign * 1.15, Space.WORLD);
        upperArms.push({ arm, rest: arm.rotationQuaternion?.clone(), sign });
      }
      const kinematicLegs = imported.transformNodes.filter(node => /^J_Bip_[LR]_UpperLeg_\d+$/.test(node.name))
        .map(node => ({ node, rest: node.rotationQuaternion?.clone(), sign: node.name.includes('_L_') ? 1 : -1 }));
      for (const mesh of imported.meshes) {
        mesh.receiveShadows = true;
        mesh.isPickable = false;
      }
      for (const mat of imported.materials) {
        if ('unlit' in mat) mat.unlit = false;
        if ('metallic' in mat) {
          mat.metallic = 0;
          mat.roughness = 1;
        }
      }
      model = {
        pivot,
        place(x, depth, frame) {
          pivot.setEnabled(true);
          pivot.position.set(x, 0, -depth);
          pivot.rotation.y = ROTATIONS[Math.floor(frame / 4)];
          const swing = [0, .20, 0, -.20][frame % 4];
          for (const { node, rest, sign } of kinematicLegs) {
            if (!rest) continue;
            node.rotationQuaternion.copyFrom(rest);
            node.rotate(Vector3.Right(), swing * sign, Space.LOCAL);
          }
          for (const { arm, rest, sign } of upperArms) {
            if (!rest) continue;
            arm.rotationQuaternion.copyFrom(rest);
            arm.rotate(Vector3.Right(), -swing * sign * .65, Space.LOCAL);
          }
        },
      };
      modelStatus = 'ready';
    } catch (error) {
      modelStatus = 'fallback';
      console.warn('VRoid fixture unavailable; using the existing sprite', error);
    }
  }

  function applyQuality() {
    const [width, height, size] = PROFILES[quality];
    if (engine.getRenderWidth() !== width || engine.getRenderHeight() !== height) {
      engine.setSize(width, height, true);
    }
    if (quality === appliedQuality) return;
    shadows?.dispose();
    shadows = size ? new ShadowGenerator(size, sun) : null;
    if (shadows) {
      shadows.bias = .001;
      shadows.normalBias = .02;
      shadows.forceBackFacesOnly = false;
      shadows.addShadowCaster(room);
      shadows.addShadowCaster(occluders);
      shadows.getShadowMap().forceLayerMaskCheck = false;
    }
    appliedQuality = quality;
    lighting = null;
  }

  const baked = data.lightmaps ? makeTimeTexture('baked indirect', {
    width: data.lightmaps.size, height: data.lightmaps.size, samples: data.lightmaps.samples,
  }, scene) : null;
  if (baked) {
    baked.texture.coordinatesIndex = 1;
    baked.texture.level = .65;
  }
  function applyLighting(frame) {
    if (lighting?.minutes === frame.minutes && lighting?.lampOn === frame.lampOn &&
        lighting?.kitchenLightOn === frame.kitchenLightOn) return;
    const sample = sampleHomeLighting(frame.minutes);
    lighting = { ...sample, minutes: frame.minutes, lampOn: frame.lampOn, kitchenLightOn: frame.kitchenLightOn };
    ambient.diffuse.set(...sample.sky);
    baked?.blend(frame.minutes);
    if (baked?.active) room.material.lightmapTexture = baked.texture;
    ambient.intensity = sample.ambient * (baked?.active ? .79 : 1);
    const direction = Vector3.FromArray(sample.direction).normalize();
    sun.direction = direction;
    windowLight.direction = direction.clone();
    sun.diffuse.set(...sample.color);
    windowLight.diffuse.set(...sample.color);
    sun.setEnabled(Boolean(shadows) && sample.sun > .01);
    windowLight.setEnabled(!shadows && sample.sun > .01);
    sun.intensity = sample.sun;
    windowLight.intensity = sample.sun * .82;
    lamp.intensity = frame.lampOn ? 1.28 : 0;
    kitchen.intensity = frame.kitchenLightOn ? .78 : 0;
    sky.blend(frame.minutes);
    if (sky.active) {
      skyMat.diffuseTexture = sky.texture;
      windowPane.setEnabled(true);
    }
    glazing.diffuseColor.set(...sample.sky.map(channel => channel * (.67 + .33 * sample.sun)));
  }

  function floorPick(u, v) {
    const ray = scene.createPickingRay(u * engine.getRenderWidth(), v * engine.getRenderHeight(), Matrix.Identity(), camera);
    if (Math.abs(ray.direction.y) < .00001) return null;
    const distance = -ray.origin.y / ray.direction.y;
    if (distance < 0) return null;
    const hit = ray.origin.add(ray.direction.scale(distance));
    const [left, right, back, front] = data.bounds;
    if (hit.x < left || hit.x > right || -hit.z < back || -hit.z > front) return null;
    return fromFloor(hit.x, -hit.z);
  }

  if (data.model) loadModel();
  window.MYGAL_HOME_FLOOR = {
    inspect() {
      const actor = lastFrame?.actors.find(a => a.id === 'player');
      const point = actor && toFloor(actor.x, actor.y);
      return {
        zone: point && floorZone(point.x, point.depth), point,
        clock: lighting?.minutes, ambient: lighting?.ambient, sun: lighting?.sun,
        lamp: lighting?.lampOn, kitchenLight: lighting?.kitchenLightOn,
        shadow: PROFILES[quality][2], model: modelStatus,
        usingModel: Boolean(model?.pivot.isEnabled()),
        baked: Boolean(baked?.active),
      };
    },
    project(x, depth) {
      const width = engine.getRenderWidth(), height = engine.getRenderHeight();
      const pixel = Vector3.Project(new Vector3(x, 0, -depth), Matrix.Identity(), scene.getTransformMatrix(),
        camera.viewport.toGlobal(width, height));
      return { u: pixel.x / width, v: pixel.y / height };
    },
  };

  return {
    room: HOME_LIVING,
    pick: floorPick,
    setQuality(value) {
      if (Object.hasOwn(PROFILES, value)) quality = value;
      return quality;
    },
    setCharacter(value) {
      if (typeof value === 'boolean') showModel = value;
      return showModel;
    },
    draw(frame) {
      lastFrame = frame;
      applyQuality();
      if (sky.ready !== sky.active || (baked && baked.ready !== baked.active)) lighting = null;
      applyLighting(frame);
      const visible = new Set(frame.actors.map(actor => actor.id));
      model?.pivot.setEnabled(false);
      for (const actor of frame.actors) updateActor(actor);
      for (const [id, actor] of actors) if (!visible.has(id)) removeActor(id, actor);
      scene.render();
    },
    dispose() { scene.dispose(); },
  };
}

// Bake data is optional in developer builds. A missing or corrupt lightmap
// falls back to the same clock-derived indoor ambient.
function makeTimeTexture(name, { width, height, samples: sources }, scene) {
  const map = new DynamicTexture(name, { width, height }, scene, false, Texture.NEAREST_SAMPLINGMODE);
  map.wrapU = map.wrapV = Texture.CLAMP_ADDRESSMODE;
  const context = map.getContext();
  const images = sources.map(sample => {
    const image = new Image();
    return { minute: sample.minute, image, uri: sample.uri };
  });
  const [night, day, dusk] = images;
  const samples = [
    night, { ...night, minute: 330 }, day, { ...day, minute: 780 },
    dusk, { ...night, minute: 1200 }, { ...night, minute: 1440 },
  ];
  const mixer = {
    texture: map,
    ready: false,
    active: false,
    blend(minutes) {
      if (!mixer.ready) return false;
      const minute = Number.isFinite(minutes) ? ((minutes % 1440) + 1440) % 1440 : 510;
      const next = samples.findIndex(sample => sample.minute > minute);
      const from = samples[next - 1], to = samples[next];
      const weight = (minute - from.minute) / (to.minute - from.minute);
      context.globalAlpha = 1;
      context.globalCompositeOperation = 'source-over';
      context.fillStyle = '#000';
      context.fillRect(0, 0, width, height);
      context.globalCompositeOperation = 'lighter';
      context.globalAlpha = 1 - weight;
      context.drawImage(from.image, 0, 0);
      context.globalAlpha = weight;
      context.drawImage(to.image, 0, 0);
      context.globalAlpha = 1;
      map.update();
      mixer.active = true;
      return true;
    },
  };
  Promise.all(images.map(sample => {
    sample.image.src = sample.uri;
    return sample.image.decode();
  })).then(() => { mixer.ready = true; }).catch(() => {});
  return mixer;
}

window.MYGAL_BABYLON = { create: (canvas, assets) => create(canvas, assets, createFloor) };
