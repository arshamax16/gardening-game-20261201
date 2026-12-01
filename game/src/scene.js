// The 3D garden: soil beds, crops at every growth stage, the watering can
// held in the player's hand, and the valley around it. Built with Three.js.

import * as THREE from 'three';
import { CROPS } from './crops.js';

const BED_COLS = 4;
const BED_ROWS = 3;

function mat(color, rough = 0.9) {
  return new THREE.MeshLambertMaterial({ color, roughness: rough });
}

function box(w, h, d, color, x, y, z) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color));
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function cone(r, h, color, x, y, z) {
  const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6), mat(color));
  m.position.set(x, y, z);
  m.castShadow = true;
  return m;
}

function ball(r, color, x, y, z, squash = 1) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), mat(color));
  m.scale.y = squash;
  m.position.set(x, y, z);
  m.castShadow = true;
  return m;
}

let readyTexture = null;

/** Shared "READY!" label texture: gold pill, dark brown text. */
function readyLabelTexture() {
  if (readyTexture) return readyTexture;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 96;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ffc107';
  ctx.beginPath();
  ctx.moveTo(48, 4);
  ctx.lineTo(208, 4);
  ctx.arcTo(252, 4, 252, 48, 44);
  ctx.arcTo(252, 92, 208, 92, 44);
  ctx.lineTo(48, 92);
  ctx.arcTo(4, 92, 4, 48, 44);
  ctx.arcTo(4, 4, 48, 4, 44);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#b35c00';
  ctx.stroke();
  ctx.fillStyle = '#4e342e';
  ctx.font = '900 46px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('READY!', 128, 52);
  readyTexture = new THREE.CanvasTexture(c);
  return readyTexture;
}

/**
 * Unmistakable ripe marker: a golden glow ring flat on the bed, a floating
 * "READY!" label above the plant, and gold sparkles circling it. The label
 * is a sprite, so it always faces the camera and reads in a still frame.
 */
function buildRipeMarker(labelY) {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.75, 0.92, 40),
    new THREE.MeshBasicMaterial({ color: 0xffc107, transparent: true, opacity: 0.85, side: THREE.DoubleSide }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.06;
  g.add(ring);
  const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: readyLabelTexture(), transparent: true, depthTest: false }));
  label.scale.set(2.2, 0.83, 1);
  label.position.y = labelY;
  g.add(label);
  const sparkles = new THREE.Group();
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    const s = new THREE.Mesh(
      new THREE.SphereGeometry(0.05, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0xffd54f }),
    );
    s.position.set(Math.cos(a) * 0.62, labelY - 0.28, Math.sin(a) * 0.62);
    sparkles.add(s);
  }
  g.add(sparkles);
  return { group: g, ring, label, sparkles, labelY, phase: 0 };
}

/** One plant mesh for a crop at a growth stage (0 sprout → ripe). */
export function buildPlant(cropId, stage, maxStage) {
  const g = new THREE.Group();
  const crop = CROPS[cropId];
  const t = maxStage === 0 ? 0 : stage / maxStage; // 0..1 ripeness
  if (stage === 0) {
    // Fresh sprout: two tiny leaves poking out of the soil.
    g.add(cone(0.09, 0.22, 0x4caf50, -0.07, 0.12, 0));
    g.add(cone(0.09, 0.22, 0x66bb6a, 0.07, 0.12, 0.02));
    return g;
  }
  if (cropId === 'carrot') {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.5 + t * 0.3, 6), mat(0x43a047));
    stem.position.y = 0.3;
    g.add(stem);
    for (let k = 0; k < 3; k++) {
      const leaf = cone(0.09, 0.45, 0x66bb6a, Math.cos(k * 2.1) * 0.12, 0.6 + t * 0.15, Math.sin(k * 2.1) * 0.12);
      leaf.rotation.z = Math.cos(k * 2.1) * 0.5;
      g.add(leaf);
    }
    if (stage >= maxStage) g.add(cone(0.14, 0.3, 0xed6c02, 0, 0.05, 0.12)); // orange shoulder poking out
    return g;
  }
  if (cropId === 'tomato') {
    const bush = ball(0.34 + t * 0.12, 0x2e7d32, 0, 0.34, 0, 0.85);
    g.add(bush);
    if (stage >= maxStage) {
      // Big red fruit riding high on the bush so it reads from above.
      g.add(ball(0.17, 0xff3b30, 0.24, 0.5, 0.14));
      g.add(ball(0.16, 0xe53935, -0.24, 0.46, 0.18));
      g.add(ball(0.17, 0xff3b30, 0.02, 0.58, -0.16));
      g.add(ball(0.15, 0xe53935, 0.3, 0.4, -0.2));
      g.add(ball(0.15, 0xff3b30, -0.3, 0.42, -0.12));
    } else if (stage >= 1) {
      g.add(ball(0.07, 0xffeb3b, 0.2, 0.4, 0.1)); // little yellow flowers
    }
    return g;
  }
  if (cropId === 'sunflower') {
    const h = 0.9 + t * 0.9;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, h, 6), mat(0x558b2f));
    stem.position.y = h / 2;
    g.add(stem);
    const leaf = cone(0.12, 0.4, 0x66bb6a, 0.16, h * 0.5, 0);
    leaf.rotation.z = -0.6;
    g.add(leaf);
    // Flower head: brown disc ringed with yellow petals. A ripe sunflower
    // stands tall with a big deep-gold head; an unripe one is a smaller,
    // paler bud, so the two can never be confused.
    const ripe = stage >= maxStage;
    const head = new THREE.Group();
    head.position.y = h + 0.12;
    head.add(ball(ripe ? 0.26 : 0.22, ripe ? 0x8d6e00 : 0x6d4c41, 0, 0, 0, 0.55));
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2;
      const petal = cone(0.09, 0.3, ripe ? 0xffb300 : 0xffd54f, Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3);
      petal.rotation.x = Math.PI / 2 + Math.sin(a) * 0.4;
      petal.rotation.z = -Math.cos(a) * 0.4;
      head.add(petal);
    }
    head.scale.setScalar(ripe ? 1.25 : 0.45 + t * 0.45); // bud opens as it grows
    g.add(head);
    return g;
  }
  // pumpkin
  const vine = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.4, 6), mat(0x33691e));
  vine.position.y = 0.2;
  g.add(vine);
  for (let k = 0; k < 3; k++) {
    const leaf = ball(0.2, 0x43a047, Math.cos(k * 2.2) * 0.3, 0.14, Math.sin(k * 2.2) * 0.3, 0.4);
    g.add(leaf);
  }
  if (stage >= maxStage) {
    const p = ball(0.42, 0xed6c02, 0.1, 0.3, 0.05, 0.82);
    g.add(p);
    g.add(box(0.08, 0.16, 0.08, 0x33691e, 0.1, 0.62, 0.05)); // stem
  } else if (stage >= 2) {
    g.add(ball(0.2, 0x9ccc65, 0.1, 0.16, 0.05, 0.85)); // green baby pumpkin
  }
  return g;
}

/** The watering can the player holds: a little tin can with a rose spout. */
export function buildWateringCan() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.3, 12), mat(0x78909c, 0.5));
  body.castShadow = true;
  g.add(body);
  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.42, 8), mat(0x607d8b, 0.5));
  spout.position.set(0.28, 0.08, 0);
  spout.rotation.z = -0.9;
  g.add(spout);
  const rose = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.06, 8), mat(0x546e7a, 0.5));
  rose.position.set(0.45, 0.24, 0);
  rose.rotation.z = -0.9;
  g.add(rose);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.025, 8, 16, Math.PI), mat(0x455a64, 0.5));
  handle.position.set(-0.16, 0.08, 0);
  handle.rotation.z = Math.PI / 2;
  g.add(handle);
  return g;
}

export class GardenScene {
  constructor(canvas) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x87ceeb);
    this.scene.fog = new THREE.Fog(0x87ceeb, 30, 60);
    this.camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    this.camera.position.set(0, 13.5, 15.5);
    this.camera.lookAt(0, 0, -0.5);

    const sun = new THREE.DirectionalLight(0xfff2cc, 1.6);
    sun.position.set(8, 16, 6);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -14;
    sun.shadow.camera.right = 14;
    sun.shadow.camera.top = 14;
    sun.shadow.camera.bottom = -14;
    this.scene.add(sun);
    this.scene.add(new THREE.AmbientLight(0xbfe3ff, 0.7));

    this.buildValley();
    this.buildBeds();
    this.buildCan();
    this.buildDroplets();
    this.ripeMarkers = [];
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  buildValley() {
    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(34, 40),
      new THREE.MeshLambertMaterial({ color: 0x7cc24a }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);
    // Dirt path to the garden gate.
    const path = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 12), mat(0xc9a06a));
    path.rotation.x = -Math.PI / 2;
    path.position.set(0, 0.01, 11);
    path.receiveShadow = true;
    this.scene.add(path);
    // Fence around the beds.
    const fenceMat = mat(0x8d6e63);
    for (let x = -7; x <= 7; x += 2) {
      for (const z of [-5.4, 5.4]) {
        const post = box(0.16, 0.9, 0.16, 0x8d6e63, x, 0.45, z);
        this.scene.add(post);
      }
    }
    for (const z of [-5.4, 5.4]) {
      const rail = box(14.4, 0.12, 0.12, 0x8d6e63, 0, 0.62, z);
      this.scene.add(rail);
    }
    // Scarecrow watching over the beds.
    const sc = new THREE.Group();
    sc.add(box(0.12, 2.2, 0.12, 0x6d4c41, 0, 1.1, 0));
    sc.add(box(1.4, 0.12, 0.12, 0x6d4c41, 0, 1.5, 0));
    sc.add(ball(0.28, 0xffcc80, 0, 1.95, 0));
    sc.add(cone(0.34, 0.4, 0xffd54f, 0, 2.25, 0));
    sc.add(box(0.9, 0.7, 0.1, 0x5d4037, 0, 1.45, 0.08));
    sc.position.set(-8.6, 0, -3.5);
    this.scene.add(sc);
    // Round trees at the edges.
    for (const [x, z] of [[-11, -6], [11, -7], [-12, 4], [12, 3], [9, -10]]) {
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 1.8, 8), mat(0x6d4c41));
      trunk.position.y = 0.9;
      trunk.castShadow = true;
      tree.add(trunk);
      tree.add(ball(1.3, 0x388e3c, 0, 2.6, 0));
      tree.add(ball(0.8, 0x43a047, 0.8, 2.0, 0.3));
      tree.position.set(x, 0, z);
      this.scene.add(tree);
    }
    // Puffy clouds drifting overhead.
    this.clouds = [];
    for (let i = 0; i < 5; i++) {
      const c = new THREE.Group();
      c.add(ball(1.2, 0xffffff, 0, 0, 0, 0.6));
      c.add(ball(0.9, 0xffffff, 1.1, -0.1, 0.2, 0.6));
      c.add(ball(0.8, 0xffffff, -1.1, -0.1, -0.1, 0.6));
      c.position.set(-18 + i * 9, 11 + (i % 2), -14 - (i % 3) * 4);
      this.scene.add(c);
      this.clouds.push(c);
    }
    // The sun.
    const sunBall = ball(1.4, 0xffeb3b, 14, 14, -18);
    sunBall.material = new THREE.MeshBasicMaterial({ color: 0xffeb3b });
    this.scene.add(sunBall);
  }

  buildBeds() {
    this.bedMeshes = [];
    this.plantGroups = [];
    const xs = [-4.5, -1.5, 1.5, 4.5];
    const zs = [-3.4, 0, 3.4];
    for (let r = 0; r < BED_ROWS; r++) {
      for (let c = 0; c < BED_COLS; c++) {
        const x = xs[c];
        const z = zs[r];
        const bed = new THREE.Group();
        bed.add(box(2.4, 0.35, 2.4, 0x8d6e63, 0, 0.17, 0));
        const soilMat = new THREE.MeshLambertMaterial({ color: 0x6d4c41 });
        const soil = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.12, 2.1), soilMat);
        soil.position.y = 0.36;
        soil.receiveShadow = true;
        bed.add(soil);
        bed.position.set(x, 0, z);
        this.scene.add(bed);
        this.bedMeshes.push({ group: bed, soil, soilMat, x, z });
        const plant = new THREE.Group();
        plant.position.set(x, 0.42, z);
        this.scene.add(plant);
        this.plantGroups.push(plant);
      }
    }
  }

  buildCan() {
    // The can rides with the camera, low and right, like a hand-held tool.
    this.can = buildWateringCan();
    this.can.scale.setScalar(0.7);
    this.can.position.set(0.6, -0.5, -2.2);
    this.can.rotation.set(0.15, -0.7, 0.12);
    this.camera.add(this.can);
    this.scene.add(this.camera);
    this.canRest = this.can.rotation.clone();
    this.canTilt = 0;
  }

  buildDroplets() {
    const n = 90;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    this.drops = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0x4fc3f7, size: 0.09 }));
    this.drops.visible = false;
    this.scene.add(this.drops);
    this.dropState = null;
  }

  /** Rebuild the plants + soil colours from the game state. */
  sync(state) {
    this.ripeMarkers = [];
    for (let i = 0; i < this.bedMeshes.length; i++) {
      const plot = state.plots[i];
      const bed = this.bedMeshes[i];
      const group = this.plantGroups[i];
      while (group.children.length > 0) group.remove(group.children[0]);
      if (plot.crop) {
        const crop = CROPS[plot.crop];
        const plant = buildPlant(plot.crop, plot.stage, crop.growDays);
        plant.scale.setScalar(1.3);
        group.add(plant);
        if (plot.stage >= crop.growDays) {
          // Unmistakable ripe marker: gold ring + READY! label + sparkles.
          const marker = buildRipeMarker(plot.crop === 'sunflower' ? 2.6 : 1.25);
          marker.phase = i * 1.1;
          group.add(marker.group);
          this.ripeMarkers.push(marker);
        }
      }
      bed.soilMat.color.set(plot.watered ? 0x4e342e : 0x6d4c41);
    }
  }

  /** Pour water over one bed: tilt the can, rain droplets, then settle. */
  pourAt(index) {
    const bed = this.bedMeshes[index];
    this.canTilt = 1;
    this.dropState = { x: bed.x, z: bed.z, t: 0 };
    this.drops.visible = true;
  }

  update(dt, time) {
    for (const c of this.clouds) {
      c.position.x += dt * 0.25;
      if (c.position.x > 24) c.position.x = -24;
    }
    // Can eases back to rest after a pour.
    if (this.canTilt > 0) this.canTilt = Math.max(0, this.canTilt - dt * 1.4);
    this.can.rotation.z = this.canRest.z - this.canTilt * 0.85;
    this.can.rotation.x = this.canRest.x - this.canTilt * 0.3;
    if (this.dropState) {
      const s = this.dropState;
      s.t += dt;
      const pos = this.drops.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const fall = ((s.t * 3 + i * 0.13) % 1);
        pos.setXYZ(
          i,
          s.x + Math.sin(i * 7.3) * 0.45,
          1.6 - fall * 1.2,
          s.z + Math.cos(i * 5.1) * 0.45,
        );
      }
      pos.needsUpdate = true;
      if (s.t > 2.6) {
        this.dropState = null;
        this.drops.visible = false;
      }
    }
    // Ripe markers bob, twinkle and pulse so they read in a still frame too.
    for (const m of this.ripeMarkers) {
      m.label.position.y = m.labelY + Math.sin(time * 2.2 + m.phase) * 0.08;
      m.sparkles.rotation.y += dt * 1.4;
      m.ring.material.opacity = 0.7 + Math.sin(time * 3 + m.phase) * 0.25;
    }
    // Gentle idle sway so the valley feels alive.
    this.camera.position.y = 13.5 + Math.sin(time * 0.4) * 0.08;
  }

  resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }
}
