// Mouse + keyboard input: raycast clicks onto the 12 soil beds and the
// keyboard shortcuts for tools, seeds and ending the day.

import * as THREE from 'three';
import { CROP_ORDER } from './crops.js';

export class Input {
  constructor(canvas, camera, bedMeshes, callbacks) {
    this.canvas = canvas;
    this.camera = camera;
    this.bedMeshes = bedMeshes;
    this.cb = callbacks;
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    canvas.addEventListener('click', (e) => this.onClick(e));
    window.addEventListener('keydown', (e) => this.onKey(e));
  }

  onClick(e) {
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(
      this.bedMeshes.map((b) => b.group),
      true,
    );
    if (hits.length === 0) return;
    let obj = hits[0].object;
    while (obj && !obj.userData.bedIndex && obj.userData.bedIndex !== 0) obj = obj.parent;
    const index = obj ? obj.userData.bedIndex : undefined;
    if (index !== undefined) this.cb.onBedClick(index);
  }

  onKey(e) {
    if (e.repeat) return;
    const k = e.key.toLowerCase();
    if (k === ' ') { e.preventDefault(); this.cb.onEndDay(); return; }
    if (k === 'w') { this.cb.onTool('can'); return; }
    if (k === 'h') { this.cb.onTool('harvest'); return; }
    const n = Number.parseInt(k, 10);
    if (n >= 1 && n <= CROP_ORDER.length) {
      this.cb.onTool(`seed-${CROP_ORDER[n - 1]}`);
    }
  }
}

/** Tag each bed group with its plot index so clicks resolve to a bed. */
export function tagBeds(bedMeshes) {
  bedMeshes.forEach((bed, i) => { bed.group.userData.bedIndex = i; });
}
