// Original station / train / interior / Moon sets for "The Last Train to the Moon",
// built with the starter engine's approach: painted canvas textures, ink edges,
// real warm lights with shadows, fog by distance.
import * as THREE from "three";
import { hash, makeCanvas } from "./anim";

const INK = "#2b1b24";
type Mat = THREE.MeshStandardMaterial;
const std = (color: string, rough = 0.85, metal = 0) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });

function painted(base: string, tones: string[], mode: "brick" | "stone" | "wood" | "moon" | "plain", seed = 1) {
  const [c, g] = makeCanvas(512, 512);
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 260; i++) {
    g.fillStyle = tones[i % tones.length]; g.globalAlpha = 0.10 + hash(i * 3 + seed) * 0.16;
    const w = 30 + hash(i + seed) * 110, h = 14 + hash(i * 7 + seed) * 50;
    g.beginPath(); g.ellipse(hash(i * 11 + seed) * 512, hash(i * 13 + seed) * 512, w, h, hash(i) * 3, 0, 7); g.fill();
  }
  g.globalAlpha = 1;
  g.strokeStyle = "rgba(43,27,36,0.55)"; g.lineWidth = 4;
  if (mode === "brick") {
    for (let y = 0; y <= 512; y += 42) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
    for (let r = 0; r < 13; r++) for (let x = (r % 2) * 64; x <= 512; x += 128) { g.beginPath(); g.moveTo(x, r * 42); g.lineTo(x, r * 42 + 42); g.stroke(); }
  } else if (mode === "stone") {
    for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 512); g.stroke(); g.beginPath(); g.moveTo(0, i * 128); g.lineTo(512, i * 128); g.stroke(); }
  } else if (mode === "wood") {
    for (let x = 0; x <= 512; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
    g.strokeStyle = "rgba(43,27,36,0.25)"; g.lineWidth = 2;
    for (let i = 0; i < 90; i++) { const x = hash(i * 3 + seed) * 512; g.beginPath(); g.moveTo(x, hash(i) * 512); g.lineTo(x + 8, hash(i) * 512 + 70); g.stroke(); }
  } else if (mode === "moon") {
    for (let i = 0; i < 46; i++) {
      const x = hash(i * 17 + seed) * 512, y = hash(i * 19 + seed) * 512, r = 12 + hash(i * 23) * 52;
      g.strokeStyle = "rgba(90,100,130,0.5)"; g.lineWidth = 5; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
      g.fillStyle = "rgba(140,155,190,0.35)"; g.beginPath(); g.arc(x, y, r * 0.82, 0, 7); g.fill();
    }
  }
  const t = new THREE.CanvasTexture(c as HTMLCanvasElement);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  return t;
}
const texMat = (t: THREE.Texture, rx = 1, ry = 1, rough = 0.9) => {
  const tt = t.clone(); tt.needsUpdate = true; tt.repeat.set(rx, ry);
  return new THREE.MeshStandardMaterial({ map: tt, roughness: rough });
};

export function box(parent: THREE.Object3D, w: number, h: number, d: number, m: Mat, x: number, y: number, z: number, ink = true) {
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o);
  if (ink) { const e = new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry), new THREE.LineBasicMaterial({ color: INK })); o.add(e); }
  return o;
}
export function cyl(parent: THREE.Object3D, r0: number, r1: number, h: number, m: Mat, x: number, y: number, z: number, seg = 20) {
  const o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m);
  o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o;
}
export function sph(parent: THREE.Object3D, r: number, m: Mat, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1) {
  const o = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), m);
  o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = o.receiveShadow = true; parent.add(o); return o;
}
function halo(parent: THREE.Object3D, x: number, y: number, z: number, s = 1.6, color = "255,200,130") {
  const [c, g] = makeCanvas(128, 128);
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, `rgba(${color},0.9)`); r.addColorStop(0.35, `rgba(${color},0.25)`); r.addColorStop(1, `rgba(${color},0)`);
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c as HTMLCanvasElement), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  sp.scale.set(s, s, 1); sp.position.set(x, y, z); parent.add(sp); return sp;
}
export function lamp(parent: THREE.Object3D, x: number, z: number, power = 14, h = 3.1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  cyl(g, 0.045, 0.06, h, std("#26343c", 0.5, 0.5), 0, h / 2, 0, 10);
  cyl(g, 0.16, 0.22, 0.12, std("#26343c", 0.5, 0.5), 0, 0.06, 0, 12);
  const bulb = sph(g, 0.17, new THREE.MeshStandardMaterial({ color: "#ffe2a8", emissive: "#ffb84d", emissiveIntensity: 2.6 }), 0, h + 0.12, 0);
  bulb.castShadow = false;
  cyl(g, 0.02, 0.26, 0.2, std("#1d5c55", 0.6, 0.3), 0, h + 0.36, 0, 12);
  halo(g, 0, h + 0.12, 0, 1.9);
  const L = new THREE.PointLight("#ffb066", power, 13, 1.7); L.position.set(0, h + 0.1, 0.25);
  L.castShadow = false; L.shadow.bias = -0.004; L.shadow.radius = 4;
  g.add(L); return g;
}

const brickT = painted("#a8542f", ["#c46a3a", "#8f4023", "#d98a52", "#7c3a26"], "brick", 3);
const stoneT = painted("#b8a894", ["#cbbca4", "#9d8d78", "#d8cbb2"], "stone", 5);
const woodT = painted("#8a5a33", ["#a06c3e", "#6f4525", "#b9834f"], "wood", 7);
const moonT = painted("#c9d2e4", ["#dde6f4", "#aebbd6", "#eef3fb"], "moon", 11);
const roofT = painted("#31556b", ["#3d6a84", "#24404f", "#4d7d99"], "stone", 13);

function poster(parent: THREE.Object3D, x: number, y: number, z: number, color: string, accent: string) {
  box(parent, 0.72, 1.0, 0.05, std("#f3e9d2"), x, y, z);
  box(parent, 0.6, 0.55, 0.06, std(color), x, y + 0.14, z + 0.01, false);
  const moon = cyl(parent, 0.13, 0.13, 0.03, std(accent), x, y + 0.18, z + 0.05, 20); moon.rotation.x = Math.PI / 2;
  for (let i = 0; i < 3; i++) box(parent, 0.44 - i * 0.08, 0.05, 0.06, std("#4a3a30"), x, y - 0.24 - i * 0.12, z + 0.01, false);
}
function bench(parent: THREE.Object3D, x: number, z: number, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
  const m = texMat(woodT, 2, 0.4);
  for (let i = 0; i < 3; i++) box(g, 1.9, 0.07, 0.16, m, 0, 0.46, -0.18 + i * 0.18);
  for (let i = 0; i < 2; i++) box(g, 1.9, 0.14, 0.06, m, 0, 0.78 + i * 0.26, -0.3);
  for (const sx of [-0.8, 0.8]) { box(g, 0.08, 0.46, 0.5, std("#26343c", 0.5, 0.5), sx, 0.23, 0); box(g, 0.08, 0.62, 0.08, std("#26343c", 0.5, 0.5), sx, 0.72, -0.3); }
  for (const sx of [-0.92, 0.92]) { // cast-iron armrests with wood pads + scroll front
    box(g, 0.09, 0.07, 0.62, m, sx, 0.72, -0.02);
    box(g, 0.07, 0.26, 0.07, std("#26343c", 0.45, 0.6), sx, 0.58, 0.22);
    const scroll = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.03, 8, 20), std("#26343c", 0.45, 0.6));
    scroll.position.set(sx, 0.6, 0.3); scroll.rotation.y = Math.PI / 2; scroll.castShadow = true; g.add(scroll);
    sph(g, 0.05, std("#d9a441", 0.3, 0.8), sx, 0.78, 0.28);
  }
  return g;
}
/** Detailed suitcase: shell, lid seam, straps, handle, corner caps, travel label. */
export function suitcase(parent: THREE.Object3D, x: number, y: number, z: number, ry: number, color: string, s = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); parent.add(g);
  const leather = std(color, 0.62), dark = std("#4a3220", 0.7), brass = std("#d9a441", 0.3, 0.8);
  box(g, 0.66, 0.46, 0.26, leather, 0, 0.23, 0);
  box(g, 0.68, 0.05, 0.28, dark, 0, 0.24, 0, false);                    // lid seam
  box(g, 0.68, 0.04, 0.28, dark, 0, 0.455, 0, false);                   // top rim
  for (const sx of [-0.2, 0.2]) {
    box(g, 0.09, 0.47, 0.28, dark, sx, 0.23, 0, false);                 // straps
    box(g, 0.13, 0.1, 0.03, brass, sx, 0.24, 0.145, false);             // buckles
  }
  for (const sx of [-0.31, 0.31]) for (const sy of [0.03, 0.43])
    sph(g, 0.045, brass, sx, sy, 0.12);                                 // corner caps
  const grip = cyl(g, 0.028, 0.028, 0.3, dark, 0, 0.56, 0, 10); grip.rotation.z = Math.PI / 2;
  for (const sx of [-0.15, 0.15]) cyl(g, 0.022, 0.022, 0.1, brass, sx, 0.5, 0, 8);
  const label = box(g, 0.17, 0.12, 0.02, std("#f3e9d2", 0.9), 0.05, 0.33, 0.14, false); label.rotation.z = -0.12;
  box(g, 0.11, 0.03, 0.021, std("#c0392b", 0.9), 0.05, 0.35, 0.141, false);
  return g;
}
function luggage(parent: THREE.Object3D, x: number, z: number, ry: number) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
  suitcase(g, -0.08, 0, 0, 0.08, "#b84a39");
  suitcase(g, 0.14, 0, 0.34, -0.18, "#2e7d8c", 0.92);
  suitcase(g, 0.02, 0.47, 0.08, 0.3, "#d9a441", 0.82);
  suitcase(g, -0.5, 0, 0.42, 0.55, "#6b4a8c", 0.78);
  return g;
}
function planter(parent: THREE.Object3D, x: number, z: number) {
  cyl(parent, 0.34, 0.36, 0.1, std("#9c4a2e", 0.8), x, 0.44, z, 14);      // rim
  cyl(parent, 0.3, 0.24, 0.42, std("#b85c38", 0.8), x, 0.21, z, 14);
  cyl(parent, 0.31, 0.31, 0.05, std("#4a3220", 1), x, 0.47, z, 14);       // soil
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.025, 8, 24), std("#7c3a26", 0.8));
  band.rotation.x = Math.PI / 2; band.position.set(x, 0.18, z); parent.add(band);
  sph(parent, 0.34, std("#2f7d4f", 0.95), x, 0.62, z, 1, 0.85, 1);
  sph(parent, 0.24, std("#3f9d63", 0.95), x + 0.2, 0.78, z + 0.08);
  for (let i = 0; i < 6; i++) sph(parent, 0.045, std(i % 2 ? "#ff8fab" : "#ffd166"), x + Math.cos(i * 2.4) * 0.26, 0.72 + hash(i + x) * 0.18, z + Math.sin(i * 2.4) * 0.26);
}

export function buildStation(scene: THREE.Scene) {
  const g = new THREE.Group(); scene.add(g);
  // platform + ground + tracks
  box(g, 34, 0.5, 7.5, texMat(stoneT, 10, 2.4), 0, -0.25, -0.6);
  box(g, 34, 0.12, 0.5, std("#f2c94c"), 0, 0.03, 2.55, false);
  box(g, 60, 0.2, 26, std("#274d3d", 1), 0, -0.62, 10, false);
  box(g, 60, 0.24, 3.4, std("#5b4a3a", 1), 0, -0.5, 4.6, false);
  for (let x = -16; x <= 16; x += 0.85) box(g, 0.34, 0.1, 2.5, texMat(woodT, 0.4, 1), x, -0.19, 4.6, false);
  // Station rails EXACTLY under the wheels: wheel centres z=+-0.92, wheel bottom y=0
  // (bogie wheel centre y=0.42, r=0.42), so rail top y=0, centre y=-0.07.
  for (const dz of [-0.92, 0.92]) box(g, 60, 0.14, 0.13, std("#c7d2dc", 0.25, 0.9), 0, -0.07, 4.6 + dz, false);
  // station building
  box(g, 17, 5.6, 0.6, texMat(brickT, 7, 2.4), -1, 2.8, -4.4);
  const roof = box(g, 18, 0.35, 3.4, texMat(roofT, 8, 1.4), -1, 5.95, -3.6); roof.rotation.x = 0.16;
  box(g, 17.4, 0.28, 2.6, std("#1d5c55", 0.7), -1, 4.35, -2.95); // canopy
  for (let x = -8.2; x <= 7.2; x += 2.55) cyl(g, 0.045, 0.045, 4.35, std("#26343c", 0.5, 0.5), x, 2.17, -2.35, 10);
  // glowing windows + doors
  for (let i = 0; i < 6; i++) {
    const x = -7.6 + i * 2.65;
    box(g, 1.35, 2.0, 0.14, std("#2b3a44"), x, 2.55, -4.06);
    const win = box(g, 1.16, 1.82, 0.16, new THREE.MeshStandardMaterial({ color: "#ffd98f", emissive: "#ffab4a", emissiveIntensity: 1.15 }), x, 2.55, -4.05, false);
    win.castShadow = false;
    box(g, 0.07, 1.82, 0.18, std("#2b3a44"), x, 2.55, -4.04, false);
    box(g, 1.16, 0.07, 0.18, std("#2b3a44"), x, 2.55, -4.04, false);
    if (i % 2 === 0) { box(g, 0.34, 1.82, 0.17, std("#a63d5c"), x - 0.4, 2.55, -4.03, false); box(g, 0.34, 1.82, 0.17, std("#a63d5c"), x + 0.4, 2.55, -4.03, false); }
  }
  for (const x of [-4.9, 1.8]) { box(g, 1.15, 2.7, 0.16, texMat(woodT, 0.7, 1.6), x, 1.35, -4.05); sph(g, 0.06, std("#d9a441", 0.3, 0.8), x + 0.38, 1.35, -3.9); }
  // clock
  const clock = cyl(g, 0.62, 0.62, 0.14, std("#f7efdc"), -1, 5.0, -3.95, 32); clock.rotation.x = Math.PI / 2;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.055, 10, 36), std(INK)); rim.position.set(-1, 5.0, -3.86); g.add(rim);
  const h1 = box(g, 0.07, 0.42, 0.04, std(INK), -1, 5.14, -3.84, false); h1.rotation.z = -0.7;
  const h2 = box(g, 0.06, 0.52, 0.04, std(INK), -0.88, 4.94, -3.84, false); h2.rotation.z = 1.9;
  poster(g, -6.4, 2.2, -4.02, "#31556b", "#ffd166"); poster(g, 3.4, 2.2, -4.02, "#a63d5c", "#ffe9a8"); poster(g, 6.1, 2.2, -4.02, "#2e7d8c", "#ffd166");
  // timetable board
  box(g, 1.5, 1.9, 0.12, std("#26343c"), 5.0, 1.75, -1.6);
  box(g, 1.3, 1.65, 0.14, std("#f3e9d2"), 5.0, 1.78, -1.59, false);
  for (let i = 0; i < 7; i++) box(g, 1.05 - (i % 3) * 0.18, 0.07, 0.15, std(i === 2 ? "#c0392b" : "#4a5a66"), 4.94, 2.32 - i * 0.19, -1.58, false);
  cyl(g, 0.05, 0.05, 0.85, std("#26343c"), 4.55, 0.42, -1.6, 8); cyl(g, 0.05, 0.05, 0.85, std("#26343c"), 5.45, 0.42, -1.6, 8);
  bench(g, -3.6, -2.9); bench(g, 2.6, -2.9); bench(g, -7.4, -2.9);
  luggage(g, -5.6, -2.4, 0.3); luggage(g, 4.1, -2.5, -0.25); luggage(g, 7.2, -1.8, 0.5);
  planter(g, -6.7, -1.7); planter(g, -2.9, -2.2); planter(g, -0.5, -2.7); planter(g, 6.6, -2.9); // none in boarding foreground
  lamp(g, -5.6, 1.5); lamp(g, 8.6, 1.5, 16); lamp(g, -9.5, 1.5);
  // string lights under canopy
  for (let i = 0; i <= 26; i++) {
    const x = -8.8 + i * 0.62, y = 4.18 - Math.abs(Math.sin(i * 0.9)) * 0.22;
    const b = sph(g, 0.05, new THREE.MeshStandardMaterial({ color: "#ffe2a8", emissive: "#ffb84d", emissiveIntensity: 2.2 }), x, y, -1.8);
    b.castShadow = false;
  }
  // hanging station sign (moon disc + bars, no text) + crates & trolley clutter
  for (const sx of [-3.4, 2.8]) {
    cyl(g, 0.03, 0.03, 0.7, std("#26343c", 0.5, 0.5), sx - 0.7, 4.0, -1.85, 8);
    cyl(g, 0.03, 0.03, 0.7, std("#26343c", 0.5, 0.5), sx + 0.7, 4.0, -1.85, 8);
    box(g, 1.9, 0.62, 0.09, std("#1d5c55", 0.6), sx, 3.55, -1.85);
    const disc = cyl(g, 0.19, 0.19, 0.06, std("#ffd166", 0.4, 0.4), sx - 0.62, 3.55, -1.79, 22); disc.rotation.x = Math.PI / 2;
    for (let i = 0; i < 2; i++) box(g, 0.85 - i * 0.2, 0.09, 0.05, std("#f3e9d2"), sx + 0.28, 3.68 - i * 0.26, -1.79, false);
  }
  for (const [cx, cz, ry] of [[-8.3, -1.2, 0.2], [8.2, -2.2, -0.3], [-2.9, -3.4, 0.1]] as const) {
    const crate = new THREE.Group(); crate.position.set(cx, 0, cz); crate.rotation.y = ry; g.add(crate);
    box(crate, 0.85, 0.7, 0.85, texMat(woodT, 1, 1), 0, 0.35, 0);
    for (const bx of [-0.38, 0.38]) box(crate, 0.09, 0.72, 0.88, texMat(woodT, 0.4, 1), bx, 0.35, 0);
    box(crate, 0.88, 0.09, 0.88, texMat(woodT, 1, 0.4), 0, 0.68, 0);
    box(crate, 0.65, 0.55, 0.65, texMat(woodT, 1, 1), 0.12, 0.98, 0.05);
    for (const bx of [-0.16, 0.4]) box(crate, 0.08, 0.57, 0.68, texMat(woodT, 0.4, 1), bx, 0.98, 0.05);
    sph(crate, 0.16, std("#d64541"), -0.15, 1.38, 0.1); sph(crate, 0.14, std("#f2c94c"), 0.22, 1.36, -0.08);
  }
  { // luggage trolley
    const tr = new THREE.Group(); tr.position.set(6.9, 0, 0.4); tr.rotation.y = -0.35; g.add(tr);
    box(tr, 1.5, 0.09, 0.85, texMat(woodT, 2, 1), 0, 0.42, 0);
    for (const [wx, wz] of [[-0.6, -0.32], [0.6, -0.32], [-0.6, 0.32], [0.6, 0.32]] as const) {
      const w = cyl(tr, 0.19, 0.19, 0.09, std("#26343c", 0.5, 0.6), wx, 0.19, wz, 18); w.rotation.x = Math.PI / 2;
    }
    suitcase(tr, -0.32, 0.47, 0, 0.06, "#2e7d8c", 1.05);
    suitcase(tr, 0.45, 0.47, 0.05, -0.14, "#b84a39", 0.9);
    suitcase(tr, -0.2, 0.96, 0.02, 0.22, "#d9a441", 0.8);
    for (const rz of [-0.4, 0.4]) { const rail = cyl(tr, 0.03, 0.03, 1.5, std("#26343c", 0.45, 0.6), 0, 0.52, rz, 10); rail.rotation.z = Math.PI / 2; }
    const handle = cyl(tr, 0.035, 0.035, 0.95, std("#26343c", 0.5, 0.6), -0.95, 0.75, 0, 10); handle.rotation.z = 0.7;
  }
  // town behind / sides
  for (let i = 0; i < 9; i++) {
    const x = -20 + i * 5.1 + hash(i) * 1.6, h = 3 + hash(i * 3) * 3.4, z = -11 - hash(i * 7) * 5;
    box(g, 3.6, h, 3.2, std(["#7a5a78", "#5a6f8c", "#8c6a4a", "#4f7d74"][i % 4], 0.95), x, h / 2 - 0.5, z);
    const r = cyl(g, 0.01, 2.7, 1.5, std("#3a2f42", 0.9), x, h + 0.25, z, 4); r.rotation.y = Math.PI / 4;
    for (let w = 0; w < 4; w++) if (hash(i * 9 + w) > 0.35)
      box(g, 0.42, 0.55, 0.08, new THREE.MeshStandardMaterial({ color: "#ffd98f", emissive: "#ffab4a", emissiveIntensity: 1.4 }), x - 1 + (w % 2) * 2, 0.8 + Math.floor(w / 2) * 1.5, z + 1.64, false);
  }
  for (let i = 0; i < 10; i++) {
    const x = -19 + i * 4.3, z = -8.8 - (i % 3) * 1.6;
    cyl(g, 0.14, 0.2, 1.8, texMat(woodT, 0.4, 1), x, 0.4, z, 10);
    sph(g, 1.15, std("#27684a", 1), x, 2.2, z); sph(g, 0.85, std("#33855e", 1), x + 0.6, 2.8, z + 0.2); sph(g, 0.7, std("#1f5c40", 1), x - 0.65, 2.7, z - 0.15);
  }
  // moon + stars
  const moon = sph(g, 4.6, new THREE.MeshStandardMaterial({ color: "#f6ecd2", emissive: "#e8d9ae", emissiveIntensity: 0.85 }), 13, 15, -42);
  moon.castShadow = false; halo(g, 13, 15, -41, 17, "240,225,180");
  for (let i = 0; i < 240; i++) {
    const s = sph(g, 0.05 + hash(i) * 0.07, new THREE.MeshBasicMaterial({ color: "#ffffff" }), -42 + hash(i * 3) * 84, 7 + hash(i * 5) * 26, -46 - hash(i * 7) * 18);
    s.castShadow = s.receiveShadow = false;
  }
  // --- Behind-train backdrop (+z, camera looks this way in ticket shots):
  // Railhie: sky must not be empty + no black band at set edge (17s flaw).
  // Layered hills, lit town houses, trees, detailed clouds, stars, moon.
  const hillM = std("#223d5e", 1);
  for (let i = 0; i < 7; i++) {
    const h = sph(g, 6 + hash(i*3) * 4, hillM, -24 + i * 8, -2.5, 24 + (i % 2) * 4, 1.4, 0.55, 0.7);
    h.castShadow = h.receiveShadow = false;
  }
  for (let i = 0; i < 11; i++) {
    const x = -22 + i * 4.4 + hash(i) * 1.4, hh = 2.6 + hash(i * 3) * 2.6, z = 15.5 + (i % 3) * 1.8;
    box(g, 3.0, hh, 2.6, std(["#5a4a72", "#42597a", "#6e5540", "#3d6b62"][i % 4], 0.95), x, hh / 2 - 0.4, z);
    const r = cyl(g, 0.01, 2.2, 1.2, std("#2e2638", 0.9), x, hh + 0.15, z, 4); r.rotation.y = Math.PI / 4;
    for (let w = 0; w < 4; w++) if (hash(i * 9 + w) > 0.3)
      box(g, 0.36, 0.48, 0.08, new THREE.MeshStandardMaterial({ color: "#ffd98f", emissive: "#ffab4a", emissiveIntensity: 1.6 }), x - 0.8 + (w % 2) * 1.6, 0.7 + Math.floor(w / 2) * 1.3, z - 1.34, false);
  }
  for (let i = 0; i < 12; i++) {
    const x = -23 + i * 4.2, z = 12.8 + (i % 3) * 1.4;
    cyl(g, 0.13, 0.19, 1.7, texMat(woodT, 0.4, 1), x, 0.35, z, 10);
    sph(g, 1.05, std("#1f5c40", 1), x, 2.0, z); sph(g, 0.78, std("#2a7a52", 1), x + 0.55, 2.55, z + 0.2);
  }
  // detailed puff clouds with lit undersides across the whole sky
  const cloudM = new THREE.MeshStandardMaterial({ color: "#cdd9f2", emissive: "#7d92c4", emissiveIntensity: 0.35, roughness: 1 });
  const cloudWarm = new THREE.MeshStandardMaterial({ color: "#e8e2f2", emissive: "#9a8fc4", emissiveIntensity: 0.25, roughness: 1 });
  for (let i = 0; i < 14; i++) {
    const cx = -30 + i * 4.8 + hash(i*7) * 2, cy = 8.5 + hash(i*3) * 6, cz = 20 + hash(i*5) * 14;
    for (let k = 0; k < 5; k++) {
      const c = sph(g, 0.9 + hash(i*11+k) * 0.9, k % 2 ? cloudM : cloudWarm, cx + (k-2)*0.95, cy + Math.sin(k*1.7)*0.28, cz, 1.35, 0.55, 0.8);
      c.castShadow = c.receiveShadow = false;
    }
  }
  for (let i = 0; i < 320; i++) {
    const st = sph(g, 0.04 + hash(i+500) * 0.08, new THREE.MeshBasicMaterial({ color: i % 5 ? "#ffffff" : "#ffe9a8" }) as never, -40 + hash(i*3+500) * 80, 6 + hash(i*5+500) * 24, 26 + hash(i*7+500) * 18);
    st.castShadow = st.receiveShadow = false;
  }
  const moon2 = sph(g, 3.4, new THREE.MeshStandardMaterial({ color: "#f6ecd2", emissive: "#e8d9ae", emissiveIntensity: 0.95 }), 16, 13.5, 34);
  moon2.castShadow = false; halo(g, 16, 13.5, 33, 13, "240,225,180");
  return g;
}

export type TrainDoor = {
  group: THREE.Group; left: THREE.Group; right: THREE.Group;
  glowMat: THREE.MeshStandardMaterial; light: THREE.PointLight;
  spillMat: THREE.MeshBasicMaterial; amount: number;
};
/** Slide the pocket doors: amount 0 = closed, 1 = fully open. Pure function of amount. */
export function setDoorOpen(door: TrainDoor, amount: number) {
  const a = Math.max(0, Math.min(1, amount));
  if (Math.abs(a - door.amount) < 0.0005) return;
  door.amount = a;
  door.left.position.x = -(0.4 + 0.72 * a); // wide door: two heads side by side, no overlap
  door.right.position.x = 0.4 + 0.72 * a;
  door.glowMat.emissiveIntensity = 0.25 + a * 1.15;
  door.light.intensity = a * 10;
  door.spillMat.opacity = a * 0.3;
}

export function buildTrain(scene: THREE.Scene) {
  const g = new THREE.Group(); scene.add(g);
  // Silver-blue painted metal with subtle panel mottling
  const silverT = painted("#8fb4d4", ["#a8c6e0", "#739ec4", "#c2d8ec", "#86aacd"], "plain", 21);
  const bodyM = new THREE.MeshStandardMaterial({ color: "#7fb2dc", roughness: 0.42, metalness: 0.28 }); void silverT;
  const deepM = std("#2e5a78", 0.42, 0.5);       // deep blue lower body / doors
  const tealM = std("#1d7a74", 0.45, 0.35);      // teal stripe
  const goldM = std("#e0aa3e", 0.32, 0.75);      // brass/gold trim
  const roofM = std("#46657e", 0.5, 0.45);
  const darkM = std("#26343c", 0.45, 0.65);
  const inkM = new THREE.LineBasicMaterial({ color: INK });
  const glowM = new THREE.MeshStandardMaterial({ color: "#ffdf9e", emissive: "#ffb84d", emissiveIntensity: 1.65 });
  const curtainM = std("#7d4a6b", 0.9);

  // Rounded car body: extruded cross-section (arched roof, rounded shoulders)
  function carBody(len: number) {
    const s = new THREE.Shape();
    const w = 1.25; // half width (z)
    s.moveTo(-w, 0.72);
    s.lineTo(w, 0.72);
    s.lineTo(w, 2.72);
    s.quadraticCurveTo(w, 3.28, 0.62, 3.42);
    s.quadraticCurveTo(0, 3.52, -0.62, 3.42);
    s.quadraticCurveTo(-w, 3.28, -w, 2.72);
    s.lineTo(-w, 0.72);
    const geo = new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: true, bevelThickness: 0.14, bevelSize: 0.12, bevelSegments: 3, curveSegments: 14 });
    const o = new THREE.Mesh(geo, bodyM);
    o.rotation.y = Math.PI / 2; // extrusion z -> x ; shape x -> -z
    o.castShadow = o.receiveShadow = true;
    return o;
  }
  function outline(parent: THREE.Object3D, pts: [number, number, number][]) {
    const geo = new THREE.BufferGeometry().setFromPoints(pts.map((p) => new THREE.Vector3(...p)));
    parent.add(new THREE.LineLoop(geo, inkM));
  }
  // arched window with frame, mullions, curtains. NO passenger silhouettes:
  // only a hanging lamp + luggage-rack line inside, so the carriage reads empty.
  function trainWindow(parent: THREE.Object3D, x: number, side: number, lit = true) {
    const z = side * 1.40, d = side;
    box(parent, 1.02, 1.28, 0.09, darkM, x, 2.28, z);                       // ink frame
    const pane = box(parent, 0.88, 1.14, 0.1, lit ? glowM : std("#33506e", 0.25, 0.5), x, 2.28, z + d * 0.012, false);
    pane.castShadow = false;
    // arched top cap
    const arch = cyl(parent, 0.51, 0.51, 0.09, darkM, x, 2.92, z, 24); arch.rotation.x = Math.PI / 2; arch.scale.set(1, 1, 0.55);
    const archPane = cyl(parent, 0.44, 0.44, 0.1, lit ? glowM : std("#33506e", 0.25, 0.5), x, 2.92, z + d * 0.012, 24);
    archPane.rotation.x = Math.PI / 2; archPane.scale.set(1, 1, 0.55); archPane.castShadow = false;
    box(parent, 1.14, 0.09, 0.16, goldM, x, 1.6, z + d * 0.02, false);      // sill
    box(parent, 0.055, 1.14, 0.11, darkM, x, 2.28, z + d * 0.03, false);    // mullions
    box(parent, 0.88, 0.055, 0.11, darkM, x, 2.42, z + d * 0.03, false);
    box(parent, 0.15, 1.14, 0.11, curtainM, x - 0.37, 2.28, z + d * 0.035, false); // curtains
    box(parent, 0.15, 1.14, 0.11, curtainM, x + 0.37, 2.28, z + d * 0.035, false);
    box(parent, 0.9, 0.16, 0.11, curtainM, x, 2.8, z + d * 0.035, false);   // valance
    if (lit) { // empty-carriage interior hints only: lamp + rack line, never a person
      const lampBall = sph(parent, 0.07, new THREE.MeshStandardMaterial({ color: "#fff2c4", emissive: "#ffd166", emissiveIntensity: 2.2 }), x, 2.62, z + d * 0.04);
      lampBall.scale.z = 0.4; lampBall.castShadow = false;
      box(parent, 0.03, 0.14, 0.03, darkM, x, 2.76, z + d * 0.04, false);
      box(parent, 0.62, 0.035, 0.03, std("#8a5a33", 0.8), x, 1.92, z + d * 0.04, false); // luggage rack edge
      box(parent, 0.2, 0.13, 0.03, std("#b84a39", 0.8), x - 0.18, 2.0, z + d * 0.04, false); // small case on rack
    }
  }
  function bogie(parent: THREE.Object3D, cx: number) {
    box(parent, 1.9, 0.34, 1.9, darkM, cx, 0.52, 0);
    box(parent, 2.05, 0.12, 2.0, std("#1c2b36", 0.5, 0.6), cx, 0.72, 0, false);
    for (const wx of [-0.62, 0.62]) {
      const axle = cyl(parent, 0.07, 0.07, 1.9, darkM, cx + wx, 0.42, 0, 10); axle.rotation.x = Math.PI / 2;
      for (const side of [1, -1]) {
        const w = cyl(parent, 0.42, 0.42, 0.13, std("#33424e", 0.35, 0.75), cx + wx, 0.42, side * 0.92, 28); w.rotation.x = Math.PI / 2;
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.045, 8, 28), goldM);
        rim.position.set(cx + wx, 0.42, side * 1.0); parent.add(rim);
        const hub = cyl(parent, 0.13, 0.13, 0.18, goldM, cx + wx, 0.42, side * 0.95, 16); hub.rotation.x = Math.PI / 2;
        for (let sp = 0; sp < 3; sp++) {
          const spoke = box(parent, 0.07, 0.72, 0.05, std("#5a6d7a", 0.4, 0.7), cx + wx, 0.42, side * 1.0, false);
          spoke.rotation.z = sp * Math.PI / 3;
        }
      }
    }
    // side rod
    for (const side of [1, -1]) box(parent, 1.35, 0.07, 0.05, goldM, cx, 0.42, side * 1.04, false);
  }
  // Sliding pocket double door. Panels are groups so direction.ts can slide them
  // apart smoothly; behind them a warm lit doorway (back wall, lamp, seat edge,
  // threshold) is revealed, with a light spill that grows as it opens.
  function doorUnit(parent: THREE.Object3D, x: number, side: number): TrainDoor {
    const d = side;
    const g = new THREE.Group(); g.position.set(x, 0, side * 1.41); parent.add(g);
    // ink frame as BORDER pieces only (a solid slab here hid the lit interior = black void)
    for (const sx of [-1, 1]) box(g, 0.1, 2.42, 0.1, darkM, sx * 0.83, 1.82, 0);
    box(g, 1.76, 0.12, 0.1, darkM, 0, 2.99, 0);
    box(g, 1.76, 0.1, 0.1, darkM, 0, 0.66, 0);
    // doorway interior (revealed as panels slide): bright warm vestibule.
    // Layered just outside the solid car body: back wall, side jambs, floor, seat, lamp, poster.
    const glowMat = new THREE.MeshStandardMaterial({ color: "#c98a52", emissive: "#ffab5e", emissiveIntensity: 0.85, roughness: 0.9 });
    const back = box(g, 1.56, 2.26, 0.04, glowMat, 0, 1.82, -d * 0.02, false); back.castShadow = false;
    for (let i = 0; i < 6; i++) box(g, 0.035, 2.26, 0.045, std("#8a5a33", 0.9), -0.65 + i * 0.26, 1.82, -d * 0.012, false); // wall planks
    for (const sx of [-1, 1]) { // angled side jambs give real depth into the doorway
      const jamb = box(g, 0.05, 2.26, 0.2, std("#a06a3c", 0.9), sx * 0.76, 1.82, 0, false);
      jamb.rotation.y = sx * d * 0.18;
    }
    box(g, 1.56, 0.06, 0.24, texMat(woodT, 2, 0.6), 0, 0.72, 0, false); // vestibule floor
    box(g, 1.56, 0.14, 0.06, std("#5a3a24", 0.9), 0, 2.86, -d * 0.01, false); // header beam
    // framed poster + window glow on the back wall
    box(g, 0.34, 0.46, 0.03, std("#31556b", 0.8), -0.48, 2.25, -d * 0.008, false);
    box(g, 0.26, 0.38, 0.035, new THREE.MeshStandardMaterial({ color: "#ffe9a8", emissive: "#ffcf6e", emissiveIntensity: 0.9 }), -0.48, 2.25, -d * 0.004, false);
    const lampBall = sph(g, 0.12, new THREE.MeshStandardMaterial({ color: "#fff2c4", emissive: "#ffd166", emissiveIntensity: 3.2 }), 0.42, 2.62, d * 0.03);
    lampBall.castShadow = false; halo(g, 0.42, 2.62, d * 0.07, 1.0);
    box(g, 0.03, 0.2, 0.03, darkM, 0.42, 2.84, d * 0.03, false);
    // teal seat with cushions + gold piping visible inside, right side
    box(g, 0.62, 0.42, 0.07, std("#1d7a74", 0.95), 0.42, 1.12, -d * 0.01, false);
    box(g, 0.62, 0.16, 0.09, std("#25a198", 0.95), 0.42, 0.88, -d * 0.004, false);
    box(g, 0.62, 0.05, 0.08, goldM, 0.42, 1.35, -d * 0.006, false);
    box(g, 0.2, 0.2, 0.06, std("#e8836b", 0.95), 0.3, 1.08, d * 0.01, false); // throw pillow
    box(g, 1.64, 0.1, 0.3, texMat(woodT, 2, 0.5), 0, 0.7, d * 0.08, false);   // threshold
    // pocket trims the panels slide behind
    for (const sx of [-1, 1]) {
      box(g, 0.14, 2.34, 0.14, deepM, sx * 0.9, 1.82, d * 0.03);
      box(g, 0.05, 2.34, 0.15, goldM, sx * 0.83, 1.82, d * 0.035, false);
    }
    // sliding panels (each a group: slab, window, trim, panel, knob, seal)
    const panels: THREE.Group[] = [];
    for (const sx of [-1, 1]) {
      const p = new THREE.Group(); p.position.set(sx * 0.4, 0, d * 0.02); g.add(p); panels.push(p);
      box(p, 0.78, 2.2, 0.1, deepM, 0, 1.82, 0);
      box(p, 0.6, 0.88, 0.11, darkM, 0, 2.44, d * 0.005, false);           // window frame
      const win = box(p, 0.52, 0.8, 0.12, glowM, 0, 2.44, d * 0.01, false); win.castShadow = false;
      box(p, 0.05, 0.8, 0.125, darkM, 0, 2.44, d * 0.015, false);
      box(p, 0.66, 0.07, 0.12, goldM, 0, 1.96, d * 0.01, false);
      box(p, 0.58, 0.66, 0.11, std("#274b63", 0.45, 0.5), 0, 1.28, d * 0.008, false); // lower panel
      box(p, 0.46, 0.5, 0.115, std("#2e5a78", 0.45, 0.5), 0, 1.28, d * 0.01, false);
      box(p, 0.05, 2.2, 0.12, std("#1c2b36", 0.6, 0.4), -sx * 0.375, 1.82, d * 0.01, false); // centre seal
      sph(p, 0.055, goldM, -sx * 0.28, 1.78, d * 0.1);
      const knobStem = cyl(p, 0.02, 0.02, 0.09, goldM, -sx * 0.28, 1.78, d * 0.06, 8); knobStem.rotation.x = Math.PI / 2;
    }
    // warm spill: point light + translucent pool on the platform, scaled by openness
    const light = new THREE.PointLight("#ffb066", 0, 8, 1.7);
    light.position.set(0, 2.0, d * 0.7); g.add(light);
    const spillMat = new THREE.MeshBasicMaterial({ color: "#ffb066", transparent: true, opacity: 0, depthWrite: false });
    const spill = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.9), spillMat);
    spill.rotation.x = -Math.PI / 2; spill.position.set(0, 0.06, d * 1.05); g.add(spill);
    // grab rails + steps with tread strips
    for (const dx of [-1.08, 1.08]) cyl(g, 0.03, 0.03, 1.7, goldM, dx, 1.75, d * 0.16, 10);
    box(g, 1.85, 0.16, 0.66, darkM, 0, 0.52, d * 0.34);
    box(g, 1.85, 0.16, 0.5, darkM, 0, 0.24, d * 0.54);
    for (let i = 0; i < 4; i++) {
      box(g, 1.78, 0.03, 0.07, goldM, 0, 0.61, d * (0.14 + i * 0.14), false);
      box(g, 1.78, 0.03, 0.07, goldM, 0, 0.33, d * (0.38 + i * 0.11), false);
    }
    const door: TrainDoor = { group: g, left: panels[0], right: panels[1], glowMat, light, spillMat, amount: -1 };
    setDoorOpen(door, 0);
    return door;
  }

  let door: TrainDoor | null = null;
  for (let car = 0; car < 2; car++) {
    const cx = car * 7.4;
    const body = carBody(6.9);
    body.position.set(cx - 3.45, 0, 0); // extrusion runs toward +x after rotY
    g.add(body);
    // roof cap strip + vents
    const roofStrip = cyl(g, 0.62, 0.62, 6.7, roofM, cx, 3.38, 0, 20);
    roofStrip.rotation.z = Math.PI / 2; roofStrip.scale.set(1, 1, 1); roofStrip.scale.y = 1;
    roofStrip.scale.set(0.32, 1, 1); // flatten vertically (local x after rotZ is world y)
    for (let i = 0; i < 4; i++) {
      cyl(g, 0.13, 0.17, 0.22, goldM, cx - 2.4 + i * 1.6, 3.58, 0, 14);
      sph(g, 0.16, roofM, cx - 2.4 + i * 1.6, 3.72, 0, 1, 0.55, 1);
    }
    // waist stripes + skirt
    for (const side of [1, -1]) {
      box(g, 7.0, 0.34, 0.06, tealM, cx, 1.42, side * 1.40, false);
      box(g, 7.0, 0.09, 0.06, goldM, cx, 1.63, side * 1.40, false);
      box(g, 7.0, 0.09, 0.06, goldM, cx, 1.21, side * 1.40, false);
      box(g, 7.0, 0.55, 0.06, deepM, cx, 0.92, side * 1.39, false);
      // panel seams + rivets
      for (let i = 0; i < 6; i++) box(g, 0.035, 1.9, 0.05, std("#5d84a6", 0.45, 0.5), cx - 3.0 + i * 1.2, 2.05, side * 1.39, false);
      for (let i = 0; i < 13; i++) { const r = sph(g, 0.04, goldM, cx - 3.3 + i * 0.55, 1.42, side * 1.45); r.castShadow = false; }
    }
    // windows: 4 per side, door replaces one on platform side of each car
    for (const side of [1, -1]) for (let i = 0; i < 4; i++) {
      const x = cx - 2.6 + i * 1.5;
      if (side === -1 && i === 3) continue;
      trainWindow(g, x, side, !(car === 1 && i === 0 && side === 1));
    }
    const dUnit = doorUnit(g, cx + 2.1, -1);
    if (car === 0) door = dUnit;
    bogie(g, cx - 2.35); bogie(g, cx + 2.35);
    // warm interior light spill
    const spill = new THREE.PointLight("#ffb066", 3.5, 7, 1.8);
    spill.position.set(cx, 2.3, -2.1); g.add(spill);
  }
  // coupling bellows between cars
  box(g, 0.55, 2.2, 2.05, std("#2b2f38", 0.95), 3.7, 1.95, 0);
  for (let i = 0; i < 4; i++) box(g, 0.58, 2.24, 0.1, darkM, 3.7, 1.95, -0.78 + i * 0.52, false);
  box(g, 0.7, 0.16, 0.3, darkM, 3.7, 0.72, 0, false);

  // ---- FRONT (x = -3.6): flat rounded face, twin headlamps, windshield, grille ----
  const fx = -3.62;
  const face = box(g, 0.16, 2.55, 2.34, deepM, fx, 2.0, 0);
  outline(g, [[fx - 0.09, 0.78, -1.14], [fx - 0.09, 0.78, 1.14], [fx - 0.09, 3.22, 1.14], [fx - 0.09, 3.22, -1.14]]);
  void face;
  // windshield pair with wipers
  for (const dz of [-0.55, 0.55]) {
    box(g, 0.1, 0.92, 0.92, darkM, fx - 0.06, 2.72, dz);
    const ws = box(g, 0.11, 0.8, 0.8, new THREE.MeshStandardMaterial({ color: "#bfe0f2", emissive: "#7fb2d9", emissiveIntensity: 0.55, roughness: 0.15, metalness: 0.4 }), fx - 0.07, 2.72, dz, false);
    ws.castShadow = false;
    const wiper = box(g, 0.04, 0.62, 0.05, darkM, fx - 0.14, 2.6, dz + 0.14, false); wiper.rotation.x = 0.5;
  }
  box(g, 0.1, 0.14, 2.3, goldM, fx - 0.05, 2.18, 0, false); // gold brow stripe
  // moon emblem disc centre
  const emblem = cyl(g, 0.3, 0.3, 0.09, goldM, fx - 0.1, 2.18, 0, 28); emblem.rotation.z = Math.PI / 2;
  const emblemIn = cyl(g, 0.2, 0.2, 0.1, deepM, fx - 0.11, 2.18, 0, 24); emblemIn.rotation.z = Math.PI / 2;
  const cres = sph(g, 0.13, new THREE.MeshStandardMaterial({ color: "#ffe9a8", emissive: "#ffcf6e", emissiveIntensity: 1.4 }), fx - 0.17, 2.18, 0, 0.35, 1, 1);
  cres.castShadow = false;
  // twin headlamps
  const lampM = new THREE.MeshStandardMaterial({ color: "#fff2c4", emissive: "#ffd166", emissiveIntensity: 3.2 });
  for (const dz of [-0.78, 0.78]) {
    const rim = cyl(g, 0.27, 0.27, 0.16, goldM, fx - 0.1, 1.62, dz, 24); rim.rotation.z = Math.PI / 2;
    const lens = sph(g, 0.21, lampM, fx - 0.2, 1.62, dz, 0.55, 1, 1); lens.castShadow = false;
    halo(g, fx - 0.42, 1.62, dz, 1.25);
  }
  const head = new THREE.PointLight("#ffd9a0", 20, 17, 1.6); head.position.set(fx - 1.1, 1.7, 0); g.add(head);
  // grille slats + buffer beam + buffers + coupler
  for (let i = 0; i < 5; i++) box(g, 0.08, 0.09, 0.95, darkM, fx - 0.08, 1.02 + i * 0.16, 0, false);
  box(g, 0.22, 0.34, 2.5, std("#b84a39", 0.55, 0.3), fx - 0.12, 0.62, 0);
  for (const dz of [-0.85, 0.85]) {
    const buf = cyl(g, 0.11, 0.11, 0.42, darkM, fx - 0.38, 0.62, dz, 16); buf.rotation.z = Math.PI / 2;
    const pad = cyl(g, 0.2, 0.2, 0.09, std("#5a6d7a", 0.35, 0.75), fx - 0.6, 0.62, dz, 20); pad.rotation.z = Math.PI / 2;
  }
  box(g, 0.5, 0.18, 0.24, darkM, fx - 0.35, 0.62, 0, false);
  // chimney + brass dome + whistle on front car roof
  cyl(g, 0.16, 0.24, 0.62, darkM, -3.05, 3.72, 0, 18);
  cyl(g, 0.26, 0.19, 0.18, darkM, -3.05, 4.08, 0, 18);
  sph(g, 0.3, goldM, -2.15, 3.52, 0, 1, 0.72, 1);
  cyl(g, 0.05, 0.05, 0.42, goldM, -1.55, 3.68, 0.22, 10);
  cyl(g, 0.04, 0.04, 0.32, goldM, -1.55, 3.63, -0.22, 10);
  // rear face: red lamps + door window
  const rx = 7.4 + 3.62;
  box(g, 0.16, 2.55, 2.34, deepM, rx, 2.0, 0);
  for (const dz of [-0.78, 0.78]) {
    const rim = cyl(g, 0.2, 0.2, 0.14, goldM, rx + 0.08, 1.62, dz, 20); rim.rotation.z = Math.PI / 2;
    const lens = sph(g, 0.15, new THREE.MeshStandardMaterial({ color: "#ff9a8a", emissive: "#e83a2e", emissiveIntensity: 2 }), rx + 0.16, 1.62, dz, 0.55, 1, 1);
    lens.castShadow = false;
  }
  box(g, 0.1, 0.85, 0.7, glowM, rx + 0.06, 2.6, 0, false);
  box(g, 0.22, 0.34, 2.5, std("#b84a39", 0.55, 0.3), rx + 0.12, 0.62, 0);
  return { group: g, door: door as TrainDoor };
}


export function buildInterior(scene: THREE.Scene) {
  const g = new THREE.Group(); g.position.set(52, 0, 0); scene.add(g);
  const wood = texMat(woodT, 5, 3), woodWall = texMat(woodT, 6, 2.2), darkWood = std("#5a3a24", 0.75);
  const brass = std("#d9a441", 0.3, 0.8), inkIron = std("#26343c", 0.45, 0.6);
  // shell: plank floor, panelled walls, beamed ceiling, skirting
  box(g, 11, 0.3, 6.4, wood, 0, -0.15, 0);
  box(g, 11, 0.25, 6.4, std("#6b4a3a"), 0, 4.15, 0);
  for (let i = 0; i < 5; i++) box(g, 0.28, 0.24, 6.4, darkWood, -4.4 + i * 2.2, 3.98, 0); // ceiling beams
  box(g, 11, 4.3, 0.3, woodWall, 0, 2.0, -3.1);
  box(g, 0.3, 4.3, 6.4, texMat(woodT, 3.4, 2.2), -5.5, 2.0, 0);
  box(g, 0.3, 4.3, 6.4, texMat(woodT, 3.4, 2.2), 5.5, 2.0, 0);
  box(g, 11, 0.32, 0.12, darkWood, 0, 0.16, -2.9, false);                 // skirting
  box(g, 11, 0.14, 0.12, brass, 0, 3.62, -2.9, false);                    // picture rail
  for (let i = 0; i < 7; i++) box(g, 0.12, 3.3, 0.1, darkWood, -4.8 + i * 1.6, 1.95, -2.92, false); // wall stiles
  // big windows to cloud sea (back wall): frame, mullions, curtains with tiebacks
  for (let i = 0; i < 4; i++) {
    const x = -3.9 + i * 2.6;
    box(g, 1.9, 2.5, 0.16, std("#3a2a30"), x, 2.25, -2.92);
    const win = box(g, 1.7, 2.3, 0.17, new THREE.MeshStandardMaterial({ color: "#1d2f5c", emissive: "#27407c", emissiveIntensity: 0.8 }), x, 2.25, -2.91, false);
    win.castShadow = false;
    box(g, 0.07, 2.3, 0.18, std("#3a2a30"), x, 2.25, -2.9, false);
    box(g, 1.7, 0.07, 0.18, std("#3a2a30"), x, 2.25, -2.9, false);
    box(g, 2.05, 0.12, 0.3, darkWood, x, 0.94, -2.82);                    // sill
    const rod = cyl(g, 0.035, 0.035, 2.2, brass, x, 3.62, -2.78, 10); rod.rotation.z = Math.PI / 2;
    sph(g, 0.07, brass, x - 1.12, 3.62, -2.78); sph(g, 0.07, brass, x + 1.12, 3.62, -2.78);
    for (const sx of [-1, 1]) {
      for (let f = 0; f < 3; f++) // pleated curtain folds
        box(g, 0.13, 2.5 - f * 0.12, 0.09, std(f % 2 ? "#8c5578" : "#7d4a6b", 0.95), x + sx * (0.72 + f * 0.1), 2.3, -2.84 + f * 0.02, false);
      const tie = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.035, 8, 20), brass);
      tie.position.set(x + sx * 0.82, 1.75, -2.8); tie.rotation.x = 0.4; g.add(tie);
    }
    sph(g, 0.3, std("#eef3fb"), x + 0.2, 1.55, -2.82, 1.5, 0.55, 0.3);
    sph(g, 0.22, std("#dde6f4"), x - 0.25, 1.42, -2.82, 1.4, 0.5, 0.3);
    for (let s = 0; s < 11; s++) sph(g, 0.035, new THREE.MeshBasicMaterial({ color: "#fff" }), x - 0.6 + hash(i * 9 + s) * 1.2, 2.2 + hash(i + s * 3) * 1.1, -2.84);
  }
  // rug: layered borders, diamond pattern, fringe (not a plain slab)
  box(g, 7.6, 0.05, 3.5, std("#7d3a4a", 1), 0, 0.03, 0.2, false);
  box(g, 7.15, 0.055, 3.05, std("#1d5c55", 1), 0, 0.035, 0.2, false);
  box(g, 6.6, 0.06, 2.55, std("#2e7d8c", 1), 0, 0.04, 0.2, false);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) {
    const d = box(g, 0.2, 0.065, 0.2, std((i + j) % 2 ? "#c9a24a" : "#b8c4b0", 1), -3.0 + i * 0.86, 0.045, -0.65 + j * 0.85, false);
    d.rotation.y = Math.PI / 4; d.castShadow = false;
  }
  for (let i = 0; i < 22; i++) for (const sz of [-1, 1])
    box(g, 0.05, 0.04, 0.22, std("#e8dcc0", 1), -3.65 + i * 0.35, 0.03, 0.2 + sz * 1.86, false);

  // ---- proper bench seats: plinth, legs, segmented cushions, back, arms, pillows, blanket ----
  function seatUnit(x: number, cushion: string, pillowA: string, pillowB: string) {
    const s = new THREE.Group(); s.position.set(x, 0, -1.9); g.add(s);
    const fab = std(cushion, 0.98), fabDark = std("#1d5c55", 0.98);
    box(s, 2.3, 0.18, 1.05, darkWood, 0, 0.2, 0);                        // plinth
    for (const sx of [-1.0, 1.0]) for (const sz of [-0.4, 0.4]) {
      const leg = cyl(s, 0.05, 0.07, 0.22, darkWood, sx, 0.08, sz, 10); void leg;
      sph(s, 0.06, brass, sx, 0.03, sz);
    }
    for (let i = 0; i < 3; i++) {                                        // seat cushions + piping + front roll
      const cx = -0.72 + i * 0.72;
      box(s, 0.68, 0.3, 0.92, fab, cx, 0.62, 0.02);
      const roll = cyl(s, 0.13, 0.13, 0.66, fab, cx, 0.68, 0.46, 16); roll.rotation.z = Math.PI / 2;
      const pipe = cyl(s, 0.028, 0.028, 0.68, std("#f2c94c", 0.8), cx, 0.78, 0.44, 8); pipe.rotation.z = Math.PI / 2;
      sph(s, 0.035, fabDark, cx, 0.78, 0.05);                            // tuft button
    }
    box(s, 2.3, 0.16, 0.14, darkWood, 0, 1.98, -0.48);                   // back top rail
    for (const sx of [-1.08, 1.08]) box(s, 0.13, 1.35, 0.13, darkWood, sx, 1.3, -0.48);
    for (let i = 0; i < 3; i++) {                                        // back cushions
      const cx = -0.72 + i * 0.72;
      const bc = box(s, 0.66, 0.95, 0.24, fab, cx, 1.42, -0.38); bc.rotation.x = -0.1;
      for (const by of [1.22, 1.62]) sph(s, 0.035, fabDark, cx, by, -0.24);
      const pipe = cyl(s, 0.028, 0.028, 0.66, std("#f2c94c", 0.8), cx, 1.88, -0.3, 8); pipe.rotation.z = Math.PI / 2;
    }
    for (const sx of [-1, 1]) {                                          // armrests
      box(s, 0.16, 0.12, 0.95, darkWood, sx * 1.14, 1.08, 0.02);
      box(s, 0.13, 0.42, 0.13, darkWood, sx * 1.14, 0.85, 0.4);
      box(s, 0.13, 0.42, 0.13, darkWood, sx * 1.14, 0.85, -0.36);
      sph(s, 0.09, brass, sx * 1.14, 1.16, 0.46);
      box(s, 0.05, 0.3, 0.7, fabDark, sx * 1.14, 0.82, 0.02, false);     // side panel
    }
    const p1 = box(s, 0.46, 0.46, 0.16, std(pillowA, 0.98), -0.68, 1.02, -0.22); p1.rotation.set(-0.18, 0.15, 0.12);
    const p2 = box(s, 0.42, 0.42, 0.15, std(pillowB, 0.98), 0.7, 1.0, -0.22); p2.rotation.set(-0.15, -0.12, -0.1);
    sph(s, 0.04, brass, -0.68, 1.02, -0.12); sph(s, 0.04, brass, 0.7, 1.0, -0.12);
    // folded blanket draped over right arm
    box(s, 0.34, 0.07, 0.8, std("#b84a39", 1), 1.14, 1.17, 0.02);
    box(s, 0.05, 0.5, 0.8, std("#a63d5c", 1), 1.32, 0.9, 0.02, false);
    box(s, 0.05, 0.38, 0.8, std("#c4523f", 1), 0.97, 0.96, 0.02, false);
    for (let i = 0; i < 5; i++) box(s, 0.04, 0.12, 0.05, std("#f2c94c", 1), 1.32, 0.6, -0.3 + i * 0.16, false);
    return s;
  }
  seatUnit(-3.2, "#2e7d8c", "#d9a441", "#b84a39");
  seatUnit(0, "#2e7d8c", "#b84a39", "#d9a441");
  seatUnit(3.2, "#2e7d8c", "#6b4a8c", "#d9a441");

  // ---- proper tables: rimmed top, turned pedestal, feet, tea set, book, vase ----
  function tableUnit(x: number, withTea: boolean) {
    const t = new THREE.Group(); t.position.set(x, 0, -0.72); g.add(t);
    cyl(t, 0.58, 0.58, 0.07, texMat(woodT, 1.4, 1.4), 0, 0.84, 0, 28);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.035, 10, 36), brass);
    rim.rotation.x = Math.PI / 2; rim.position.y = 0.87; rim.castShadow = true; t.add(rim);
    cyl(t, 0.5, 0.42, 0.09, darkWood, 0, 0.76, 0, 24);                  // apron
    cyl(t, 0.09, 0.13, 0.34, darkWood, 0, 0.55, 0, 14);                 // turned pedestal
    sph(t, 0.16, darkWood, 0, 0.36, 0, 1, 0.75, 1);
    cyl(t, 0.13, 0.09, 0.24, darkWood, 0, 0.18, 0, 14);
    cyl(t, 0.34, 0.38, 0.07, darkWood, 0, 0.045, 0, 24);                // foot disc
    for (let i = 0; i < 3; i++) {
      const foot = box(t, 0.34, 0.06, 0.11, inkIron, Math.cos(i * 2.1) * 0.3, 0.04, Math.sin(i * 2.1) * 0.3);
      foot.rotation.y = -i * 2.1;
    }
    if (withTea) {
      cyl(t, 0.17, 0.13, 0.03, std("#f7efdc", 0.4), 0.22, 0.9, 0.1, 20); // saucer
      cyl(t, 0.11, 0.08, 0.13, std("#f7efdc", 0.4), 0.22, 0.97, 0.1, 18); // cup
      cyl(t, 0.095, 0.095, 0.02, std("#8a5a33", 0.35), 0.22, 1.03, 0.1, 18); // tea surface
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.016, 8, 20), std("#f7efdc", 0.4));
      handle.position.set(0.34, 0.97, 0.1); t.add(handle);
      const spoon = box(t, 0.2, 0.015, 0.04, brass, -0.05, 0.89, 0.28, false); spoon.rotation.y = 0.5;
      sph(t, 0.04, new THREE.MeshStandardMaterial({ color: "#ffd166", emissive: "#ffb84d", emissiveIntensity: 1.5 }), 0.22, 1.12, 0.1);
    }
    const book = box(t, 0.34, 0.07, 0.46, std("#6b3a7d", 0.8), -0.24, 0.92, -0.12); book.rotation.y = 0.35;
    const pages = box(t, 0.3, 0.05, 0.42, std("#f3e9d2", 0.95), -0.24, 0.93, -0.12, false); pages.rotation.y = 0.35;
    box(t, 0.36, 0.02, 0.48, std("#d9a441", 0.5, 0.5), -0.24, 0.965, -0.12, false).rotation.y = 0.35;
    cyl(t, 0.07, 0.1, 0.24, std("#2e7d8c", 0.35), 0.05, 1.0, -0.32, 14); // vase + flower
    cyl(t, 0.015, 0.02, 0.3, std("#4f9d7a"), 0.05, 1.24, -0.32, 8);
    for (let p = 0; p < 6; p++) sph(t, 0.055, std("#ff8fab", 0.9), 0.05 + Math.cos(p * 1.05) * 0.07, 1.42, -0.32 + Math.sin(p * 1.05) * 0.07, 1, 0.5, 1);
    sph(t, 0.045, std("#ffd166", 0.9), 0.05, 1.45, -0.32);
    return t;
  }
  tableUnit(-3.2, true); tableUnit(0, false); tableUnit(3.2, true); // centre cup is the animated tea prop in direction.ts

  // hanging lamps with shades + wall sconces with brackets
  for (const x of [-3.2, 0, 3.2]) {
    cyl(g, 0.025, 0.025, 0.85, inkIron, x, 3.68, -0.4, 8);
    cyl(g, 0.09, 0.34, 0.3, std("#1d5c55", 0.5, 0.4), x, 3.32, -0.4, 22); // shade
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.025, 8, 28), brass);
    rim.rotation.x = Math.PI / 2; rim.position.set(x, 3.18, -0.4); g.add(rim);
    sph(g, 0.17, new THREE.MeshStandardMaterial({ color: "#ffe2a8", emissive: "#ffb84d", emissiveIntensity: 2.4 }), x, 3.12, -0.4);
    halo(g, x, 3.12, -0.4, 1.6);
    const L = new THREE.PointLight("#ffb066", 13, 11, 1.7); L.position.set(x, 3.0, 0.2); L.castShadow = false; g.add(L);
  }
  for (const x of [-2.6, 2.6]) {
    box(g, 0.1, 0.34, 0.08, brass, x, 3.3, -2.9);
    const arm = cyl(g, 0.03, 0.03, 0.34, brass, x, 3.42, -2.74, 8); arm.rotation.x = Math.PI / 2;
    cyl(g, 0.06, 0.17, 0.18, std("#1d5c55", 0.5, 0.4), x, 3.5, -2.6, 16);
    sph(g, 0.1, new THREE.MeshStandardMaterial({ color: "#ffe2a8", emissive: "#ffb84d", emissiveIntensity: 2 }), x, 3.4, -2.6);
    halo(g, x, 3.4, -2.55, 1.0);
  }
  // framed posters on side walls (correctly rotated) + back wall
  const posterAt = (x: number, y: number, z: number, ry: number, c: string, a: string) => {
    const holder = new THREE.Group(); holder.position.set(x, y, z); holder.rotation.y = ry; g.add(holder);
    poster(holder, 0, 0, 0, c, a);
  };
  posterAt(-5.3, 2.4, -0.8, Math.PI / 2, "#31556b", "#ffd166");
  posterAt(5.3, 2.4, -0.8, -Math.PI / 2, "#2e7d8c", "#ffe9a8");
  posterAt(-5.3, 2.4, 1.4, Math.PI / 2, "#7d4a6b", "#ffd166");
  posterAt(5.3, 2.4, 1.4, -Math.PI / 2, "#b84a39", "#ffe9a8");
  // luggage rack: brackets, rails, detailed cases + hatbox (no plain blocks)
  box(g, 4.8, 0.08, 0.66, texMat(woodT, 3, 0.5), 0, 3.7, -2.68);
  for (const bx of [-2.2, -0.75, 0.75, 2.2]) {
    const br = box(g, 0.08, 0.5, 0.08, inkIron, bx, 3.45, -2.88); br.rotation.x = 0.5;
  }
  const rackRail = cyl(g, 0.03, 0.03, 4.8, brass, 0, 3.92, -2.38, 10); rackRail.rotation.z = Math.PI / 2;
  for (const bx of [-2.35, 0, 2.35]) cyl(g, 0.025, 0.025, 0.2, brass, bx, 3.82, -2.38, 8);
  suitcase(g, -1.55, 3.74, -2.68, 0.05, "#b84a39", 0.95);
  suitcase(g, -0.45, 3.74, -2.68, -0.08, "#d9a441", 0.85);
  suitcase(g, 0.85, 3.74, -2.68, 0.12, "#2e7d8c", 1.0);
  cyl(g, 0.3, 0.3, 0.34, std("#7d4a6b", 0.8), 1.95, 3.91, -2.68, 22);     // hatbox
  cyl(g, 0.32, 0.32, 0.07, std("#5f3752", 0.8), 1.95, 4.1, -2.68, 22);
  box(g, 0.08, 0.36, 0.64, std("#f2c94c", 0.8), 1.95, 3.92, -2.68, false);
  // coat hooks with hat + scarf, wall clock, plant in corner
  box(g, 1.3, 0.16, 0.08, darkWood, -4.55, 3.15, -2.9);
  for (let i = 0; i < 4; i++) sph(g, 0.05, brass, -5.05 + i * 0.34, 3.12, -2.82);
  cyl(g, 0.3, 0.3, 0.05, std("#31556b", 0.8), -4.85, 3.02, -2.78, 22);
  sph(g, 0.19, std("#31556b", 0.8), -4.85, 3.1, -2.78, 1, 0.65, 1);
  box(g, 0.16, 0.85, 0.06, std("#b84a39", 1), -4.2, 2.68, -2.84, false);
  box(g, 0.16, 0.12, 0.065, std("#f2c94c", 1), -4.2, 2.32, -2.84, false);
  const clock = cyl(g, 0.4, 0.4, 0.1, std("#f7efdc"), 4.55, 3.25, -2.9, 28); clock.rotation.x = Math.PI / 2;
  const clockRim = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.04, 8, 32), darkWood);
  clockRim.position.set(4.55, 3.25, -2.84); g.add(clockRim);
  const ch1 = box(g, 0.05, 0.28, 0.03, std(INK), 4.55, 3.34, -2.83, false); ch1.rotation.z = -0.6;
  const ch2 = box(g, 0.04, 0.34, 0.03, std(INK), 4.66, 3.2, -2.83, false); ch2.rotation.z = 1.8;
  planter(g, -4.85, 1.9); planter(g, 4.85, 1.9);
  suitcase(g, 4.55, 0, 0.55, -0.3, "#6b4a8c", 1.05);
  suitcase(g, -4.6, 0, 0.5, 0.25, "#2e7d8c", 0.95);
  return g;
}

export function buildMoon(scene: THREE.Scene) {
  const g = new THREE.Group(); g.position.set(-52, 0, 0); scene.add(g);
  const ground = cyl(g, 17, 17, 0.6, texMat(moonT, 7, 7), 0, -0.3, 0, 48);
  ground.receiveShadow = true;
  for (let i = 0; i < 26; i++) {
    const x = -13 + hash(i * 3) * 26, z = -8 + hash(i * 7) * 15;
    if (Math.abs(x) < 3 && Math.abs(z) < 3) continue;
    const r = sph(g, 0.25 + hash(i * 11) * 0.65, std("#9fb0cc", 1), x, 0.12, z, 1, 0.72, 0.9);
    r.rotation.y = hash(i) * 3;
  }
  for (let i = 0; i < 8; i++) {
    const x = -10 + hash(i * 13) * 20, z = -6 + hash(i * 17) * 11;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.7 + hash(i) * 0.8, 0.09, 10, 32), std("#aebbd6", 1));
    ring.rotation.x = Math.PI / 2; ring.position.set(x, 0.05, z); ring.receiveShadow = true; g.add(ring);
  }
  // glowing moon flowers
  const flowers: THREE.Group[] = [];
  for (let i = 0; i < 22; i++) {
    const x = -8 + hash(i * 19) * 16, z = -4.5 + hash(i * 23) * 9;
    const f = new THREE.Group(); f.position.set(x, 0, z); g.add(f); flowers.push(f);
    cyl(f, 0.025, 0.035, 0.5, std("#4f9d7a"), 0, 0.25, 0, 8);
    for (let p = 0; p < 6; p++) sph(f, 0.11, new THREE.MeshStandardMaterial({ color: "#ffffff", emissive: "#fff3c4", emissiveIntensity: 0.9 }), Math.cos(p * 1.05) * 0.14, 0.54, Math.sin(p * 1.05) * 0.14, 1, 0.45, 1);
    sph(f, 0.09, new THREE.MeshStandardMaterial({ color: "#ffd166", emissive: "#ffb84d", emissiveIntensity: 1.2 }), 0, 0.58, 0);
    halo(f, 0, 0.58, 0, 0.65, "255,240,190");
  }
  // Earth + stars
  // Earth + glowing atmosphere, big and clear in the Moon shots (Railhie:
  // Milo looks at Earth atmosphere before picking the flower).
  const earth = sph(g, 1.7, std("#2e6fd8", 0.55), 7.6, 6.6, -18); // smaller/lower: fully in frame, never cropped
  earth.castShadow = false;
  for (let i = 0; i < 9; i++) sph(g, 0.26 + hash(i * 3) * 0.4, std("#3fae6a", 0.8), 7.6 + Math.cos(i * 2.2) * 1.05, 6.6 + Math.sin(i * 1.7) * 1.0, -16.5, 1, 0.75, 0.35);
  for (let i = 0; i < 7; i++) sph(g, 0.3 + hash(i * 7) * 0.45, new THREE.MeshStandardMaterial({ color: "#ffffff", emissive: "#dfeaff", emissiveIntensity: 0.7, roughness: 0.9 }), 7.6 + Math.cos(i * 1.9 + 1) * 1.22, 6.6 + Math.sin(i * 2.3) * 1.12, -16.35, 1.6, 0.35, 0.3); // cloud swirls
  const atmo = sph(g, 1.88, new THREE.MeshBasicMaterial({ color: "#7fc4ff", transparent: true, opacity: 0.18, depthWrite: false }) as never, 7.6, 6.6, -18);
  atmo.castShadow = false;
  const atmo2 = sph(g, 2.1, new THREE.MeshBasicMaterial({ color: "#a8d8ff", transparent: true, opacity: 0.1, depthWrite: false }) as never, 7.6, 6.6, -18);
  atmo2.castShadow = false;
  halo(g, 7.6, 6.6, -17, 5.8, "150,190,255");
  for (let i = 0; i < 260; i++) {
    const s = sph(g, 0.05 + hash(i) * 0.08, new THREE.MeshBasicMaterial({ color: "#ffffff" }), -40 + hash(i * 3) * 80, 5 + hash(i * 5) * 28, -44 - hash(i * 7) * 16);
    s.castShadow = s.receiveShadow = false;
  }
  for (let i = 0; i < 18; i++) { // denser centre dressing
    const x = -6.5 + hash(i * 29) * 13, z = -3.6 + hash(i * 31) * 7.2;
    if (Math.abs(x) < 1.6 && Math.abs(z) < 1.6) continue;
    const r = sph(g, 0.16 + hash(i * 37) * 0.4, std(i % 3 ? "#9fb0cc" : "#b8c6de", 1), x, 0.08, z, 1, 0.7, 0.9);
    r.rotation.y = hash(i * 41) * 3;
  }
  for (let i = 0; i < 10; i++) { // glowing crystals
    const x = -6 + hash(i * 43) * 12, z = -3.4 + hash(i * 47) * 6.8;
    const c = cyl(g, 0.02, 0.11, 0.42 + hash(i) * 0.3, new THREE.MeshStandardMaterial({ color: "#bfe8ff", emissive: "#7fc4e8", emissiveIntensity: 0.9, roughness: 0.3 }), x, 0.22, z, 6);
    c.rotation.z = (hash(i * 53) - 0.5) * 0.5; halo(g, x, 0.4, z, 0.55, "170,220,255");
  }
  for (let i = 0; i < 12; i++) { // footprints trail
    const fp = sph(g, 0.13, std("#a8b8d4", 1), -3.4 + i * 0.55, 0.02, 1.5 + Math.sin(i * 1.4) * 0.35, 1, 0.18, 1.5);
    fp.castShadow = false;
  }
  const flag = new THREE.Group(); flag.position.set(4.6, 0, -2.6); g.add(flag);
  cyl(flag, 0.035, 0.035, 2.2, std("#c7d2dc", 0.35, 0.8), 0, 1.1, 0, 10);
  box(flag, 0.95, 0.6, 0.04, std("#f2c94c"), 0.5, 1.85, 0);
  const fm = cyl(flag, 0.16, 0.16, 0.05, std("#31556b"), 0.5, 1.85, 0.03, 20); fm.rotation.x = Math.PI / 2;
  return { group: g, flowers };
}

export function buildClouds(scene: THREE.Scene) {
  const g = new THREE.Group(); scene.add(g);
  // Layered painted clouds: warm-lit tops, blue shadow bellies, three depth bands
  // (far sea, mid banks beside the track, near foreground wisps for parallax).
  const top = new THREE.MeshStandardMaterial({ color: "#fdf3e3", emissive: "#8a6a4d", emissiveIntensity: 0.28, roughness: 1, transparent: true, opacity: 0.96 });
  const mid = new THREE.MeshStandardMaterial({ color: "#dfe9f8", emissive: "#4d5f8a", emissiveIntensity: 0.22, roughness: 1, transparent: true, opacity: 0.94 });
  const belly = new THREE.MeshStandardMaterial({ color: "#a9bde0", emissive: "#33436e", emissiveIntensity: 0.25, roughness: 1, transparent: true, opacity: 0.92 });
  const mats = [top, mid, belly];
  function cloudBank(cx: number, cy: number, cz: number, scale: number, seed: number) {
    const n = 5 + Math.floor(hash(seed) * 3);
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2;
      const px = cx + Math.cos(a) * scale * (0.55 + hash(seed + k) * 0.7);
      const py = cy + Math.sin(k * 2.3 + seed) * scale * 0.16 + (k % 3 === 0 ? scale * 0.22 : 0);
      const pz = cz + Math.sin(a) * scale * 0.4;
      const s = sph(g, scale * (0.34 + hash(seed * 3 + k) * 0.3), mats[k % 3], px, py, pz, 1.45, 0.72, 1.05);
      s.castShadow = s.receiveShadow = false;
    }
    const cap = sph(g, scale * 0.52, top, cx, cy + scale * 0.3, cz, 1.5, 0.75, 1.1);
    cap.castShadow = cap.receiveShadow = false;
  }
  // far cloud sea below/behind the rising train
  for (let i = 0; i < 16; i++) cloudBank(-30 + hash(i * 3) * 60, 0.8 + hash(i * 5) * 2.4, -24 + hash(i * 7) * 10, 1.0 + hash(i) * 0.9, i * 7 + 1);
  // mid banks flanking the sky track at train height
  for (let i = 0; i < 14; i++) {
    const side = i % 2 ? 1 : -1;
    cloudBank(-18 + i * 2.6 + hash(i * 11) * 2, 2.2 + hash(i * 13) * 5.0, side > 0 ? 14 + hash(i * 17) * 3 : -7 - hash(i * 17) * 4, 0.5 + hash(i * 19) * 0.45, i * 13 + 40);
  }
  // near foreground wisps (camera side, low) for parallax wipes
  for (let i = 0; i < 6; i++) cloudBank(-16 + i * 4.2, -1.6 + hash(i * 23) * 0.8, 17 + hash(i * 29) * 3, 0.3 + hash(i * 31) * 0.25, i * 17 + 90);
  // NOTE: no static sky-track arc here. The old arc lived inside this drifting
  // clouds group, unrelated to the train path, so it crossed overhead while the
  // train floated (Railhie). The light track is now buildSkyTrack(): geometry in
  // train-local axes, transform copied from the train every frame.
  return g;
}

export type SkyTrack = {
  group: THREE.Group;
  railM: THREE.MeshBasicMaterial; haloM: THREE.MeshBasicMaterial; ribbonM: THREE.MeshBasicMaterial;
  rails: THREE.Mesh[]; ties: THREE.Mesh[]; sparkles: THREE.Mesh[];
};
/** Glowing light track in TRAIN-LOCAL axes: x = train length (front -x),
 *  rails at z=+-0.92 (exact wheel centres), rail TOP at y=0 (exact wheel
 *  bottom: wheel centre y=0.42, r=0.42). Copy the train position+quaternion
 *  onto group every frame and every wheel rides on its rail, climb or return. */
export function buildSkyTrack(scene: THREE.Scene): SkyTrack {
  const g = new THREE.Group(); scene.add(g); g.visible = false;
  const [c, ctx] = makeCanvas(256, 16);
  const grad = ctx.createLinearGradient(0, 0, 256, 0);
  grad.addColorStop(0, "rgba(255,255,255,0)"); grad.addColorStop(0.16, "rgba(255,255,255,1)");
  grad.addColorStop(0.84, "rgba(255,255,255,1)"); grad.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 256, 16);
  const fade = new THREE.CanvasTexture(c as HTMLCanvasElement);
  const railM = new THREE.MeshBasicMaterial({ color: "#fff0bc", alphaMap: fade, transparent: true, opacity: 0, depthWrite: false });
  const haloM = new THREE.MeshBasicMaterial({ color: "#ffcf6e", alphaMap: fade, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const ribbonM = new THREE.MeshBasicMaterial({ color: "#ffd98f", alphaMap: fade, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const LEN = 34, CX = 1; // x from -16 (ahead of front) to +18 (behind rear)
  const rails: THREE.Mesh[] = [];
  for (const dz of [-0.92, 0.92]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(LEN, 0.11, 0.14), railM);
    rail.position.set(CX, -0.055, dz); rail.renderOrder = 3; g.add(rail); rails.push(rail);
    const halo = new THREE.Mesh(new THREE.BoxGeometry(LEN, 0.3, 0.42), haloM);
    halo.position.set(CX, -0.08, dz); halo.renderOrder = 2; g.add(halo); rails.push(halo);
  }
  const ribbon = new THREE.Mesh(new THREE.PlaneGeometry(LEN, 1.84), ribbonM);
  ribbon.rotation.x = -Math.PI / 2; ribbon.position.set(CX, -0.13, 0); ribbon.renderOrder = 1; g.add(ribbon); rails.push(ribbon);
  const ties: THREE.Mesh[] = [];
  for (let i = 0; i < 41; i++) {
    const m = new THREE.MeshStandardMaterial({ color: "#ffe9a8", emissive: "#ffcf6e", emissiveIntensity: 0.3, transparent: true, opacity: 0, depthWrite: false });
    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.07, 2.15), m);
    tie.position.set(-16 + i * 0.85, -0.145, 0); tie.renderOrder = 2; g.add(tie); ties.push(tie);
  }
  const sparkles: THREE.Mesh[] = [];
  for (let i = 0; i < 26; i++) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.05 + hash(i) * 0.045, 10, 8),
      new THREE.MeshBasicMaterial({ color: "#fff6d8", transparent: true, opacity: 0, depthWrite: false }));
    s.position.set(-16 + i * 1.3, 0.15 + hash(i * 3) * 0.35, (hash(i * 7) - 0.5) * 2.6);
    s.renderOrder = 4; g.add(s); sparkles.push(s);
  }
  return { group: g, railM, haloM, ribbonM, rails, ties, sparkles };
}
/** amount 0..1 fades the whole track; phase = distance travelled along the
 *  track (ties/sparkles flow backward under the wheels, wrapping + end-faded).
 *  grow 0..1 (Railhie magic rail): the rail visibly EXTENDS out from the train
 *  before it moves — dir -1 grows ahead of the front (-x, climb to the Moon),
 *  dir +1 grows toward the station (+x, coming down). Leading edge sparkles. */
export function setSkyTrack(st: SkyTrack, amount: number, phase: number, grow = 1, dir = -1) {
  const a = Math.max(0, Math.min(1, amount));
  const gr = Math.max(0.02, Math.min(1, grow));
  st.group.visible = a > 0.01;
  if (!st.group.visible) return;
  st.railM.opacity = a; st.haloM.opacity = a * 0.22; st.ribbonM.opacity = a * 0.08;
  // span -16..+18 at grow=1; anchored at the end opposite the growth direction
  const edge = dir < 0 ? 18 - 34 * gr : -16 + 34 * gr; // leading edge x
  st.rails.forEach((m) => { m.scale.x = gr; m.position.x = dir < 0 ? 18 - 17 * gr : -16 + 17 * gr; });
  const grown = (x: number) => { // 0 beyond leading edge, soft 1.5m reveal band
    const d = dir < 0 ? x - edge : edge - x;
    const t = Math.max(0, Math.min(1, d / 1.5)); return t * t * (3 - 2 * t);
  };
  const endFade = (x: number) => {
    const f = Math.min((x + 16) / 5, (18 - x) / 5, 1);
    const t = Math.max(0, f); return t * t * (3 - 2 * t);
  };
  const wrap = (x: number) => -16 + (((x + 16) % 34) + 34) % 34;
  st.ties.forEach((tie, i) => {
    tie.position.x = wrap(-16 + i * 0.85 + phase);
    (tie.material as THREE.MeshStandardMaterial).opacity = a * 0.55 * endFade(tie.position.x) * grown(tie.position.x);
  });
  st.sparkles.forEach((s, i) => {
    s.position.x = wrap(-16 + i * 1.3 + phase * 0.92);
    const lead = gr < 1 ? Math.max(0, 1 - Math.abs(s.position.x - edge) / 2.2) : 0; // magic sparkle at growing tip
    (s.material as THREE.MeshBasicMaterial).opacity =
      a * Math.max(endFade(s.position.x) * grown(s.position.x) * (0.45 + 0.4 * Math.sin(phase * 2.2 + i * 2.4)), lead);
  });
}

export function steamPuffs(parent: THREE.Object3D, n = 14) {
  const puffs: THREE.Mesh[] = [];
  const m = new THREE.MeshStandardMaterial({ color: "#f2f5fa", roughness: 1, transparent: true, opacity: 0.92 });
  for (let i = 0; i < n; i++) { const p = sph(parent, 0.3, m, 0, 0, 0); p.castShadow = false; puffs.push(p); }
  return puffs;
}
export function updateSteam(puffs: THREE.Mesh[], f: number, origin: THREE.Vector3, drift = -1) {
  puffs.forEach((p, i) => {
    const t = ((f * 0.9 + i * 13) % 90) / 90;
    p.position.set(origin.x + drift * t * 2.4 + Math.sin(i * 2.1) * 0.2, origin.y + t * 1.9, origin.z + Math.cos(i * 1.7) * 0.25 * t);
    const s = 0.3 + t * 0.95; p.scale.set(s, s * 0.82, s);
    (p.material as THREE.MeshStandardMaterial).opacity = 0.92 * (1 - t * 0.75);
  });
}
