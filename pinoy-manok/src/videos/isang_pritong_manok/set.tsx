import {Props} from './props';
// Barrio outdoor map: painted sky, layered horizon, muddy ground with puddles, big tree, huts, palms.
import React from 'react';
import * as THREE from 'three';
import {Reflector} from 'three/examples/jsm/objects/Reflector.js';
import {useThree} from '@react-three/fiber';
import {continueRender, delayRender, staticFile} from 'remotion';
import type {Tod} from '../../engine/look/look';
import {lookToon} from '../../engine/look/look';
import {Fence, Clothesline} from '../../engine/kits/barrio/barrio';
import {CAP_WORDS, CAP_CARDS} from './captions';
import SCENE from './scene.json';
import {rideX, RIDE_Z, paradeAt, dustAt, wheelRoll, rideDoor} from './ride';
import {Vehicle2D} from './flat';
import {stage, TREE, type Stage} from './stage';
import {shotAt} from '../../engine/core/clock';
import {Backdrop, INTERIOR_SETS} from './storysets';
import {School, Shop, Street, TownHouse, Jeepney, Skyline, Landmark, Neighbors, Room} from './places';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};  // Fe frames v2 only: NO voice, NO background music (Railhie: no BGM for this video), no credits
export const useSetData = () => null;
type V3 = [number, number, number];
type P = {d: unknown; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
const rng = (s: number) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
const tex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
const skyT = tex(2048, 1024, (g) => {
  const r = rng(7), gr = g.createLinearGradient(0, 0, 0, 560);
  gr.addColorStop(0, SCENE.sky[0]); gr.addColorStop(0.6, SCENE.sky[1]); gr.addColorStop(1, SCENE.sky[2]);
  g.fillStyle = gr; g.fillRect(0, 0, 2048, 1024);
  for (let n = 0; n < 46; n++) {
    const x = r() * 2048, y = 230 + r() * 250, s = 30 + r() * 70;
    for (const [dy, col] of [[10, 'rgba(120,130,180,.55)'], [0, SCENE.cloud]] as [number, string][]) {
      const q = rng(n + 11); g.fillStyle = col;
      for (let i = 0; i < 11; i++) { g.beginPath(); g.ellipse(x + (i - 5) * s * 0.34, y + dy - q() * s * 0.35, s * (0.35 + q() * 0.3), s * (0.16 + q() * 0.2), 0, 0, 7); g.fill(); }
    }
  }
});
const groundT = tex(2048, 2048, (g) => {
  const r = rng(19); g.fillStyle = '#9c7a52'; g.fillRect(0, 0, 2048, 2048);
  const blob = (n: number, cols: string[], a: number, b: number) => { for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; g.beginPath(); g.ellipse(r() * 2048, r() * 2048, a + r() * b, (a + r() * b) * 0.6, r() * 3, 0, 7); g.fill(); } };
  blob(500, ['rgba(104,80,54,.4)', 'rgba(188,158,110,.4)'], 10, 50);
  blob(160, ['rgba(108,132,52,.55)', 'rgba(140,150,60,.45)'], 14, 55);
  blob(5000, ['rgba(80,48,28,.45)', 'rgba(232,188,128,.45)'], 1, 4);
});
const PUDS = [[2.3, 0.4, 1.9, 1.0], [-3.2, -2.6, 2.4, 1.4], [4.4, -3, 1.8, 1.1], [-1.9, 2.8, 1.6, 0.8], [0.4, -8, 3.0, 1.6], [6, 2, 2.6, 1.3], [1.5, 3.4, 1.3, 0.7], [-5, 0.5, 2.2, 1.2]];
// ground spans 90 x 90 units; canvas pixel = (world + 45) * 2048 / 90
const holePath = (g: CanvasRenderingContext2D, x: number, z: number, w: number, d: number, i: number, grow: number) => { const k = 2048 / 90; g.beginPath();
  for (let j = 0; j <= 80; j++) { const a = j / 80 * Math.PI * 2, R = (0.45 + 0.08 * Math.sin(3 * a + i) + 0.05 * Math.sin(7 * a + i * 2) + 0.02 * Math.sin(17 * a)) * grow;
    const px = (x + Math.cos(a) * R * w + 45) * k, py = (z + Math.sin(a) * R * d + 45) * k; j ? g.lineTo(px, py) : g.moveTo(px, py); } g.closePath(); };
const groundFull = tex(2048, 2048, (g) => {
  const r = rng(61), k = 2048 / 90; g.drawImage(groundT.image as HTMLCanvasElement, 0, 0);
  for (let i = 0; i < 26000; i++) { const x = r() * 2048, y = r() * 2048, a = r() * 3; g.fillStyle = ['rgba(60,40,24,.5)', 'rgba(222,190,138,.5)', 'rgba(130,120,60,.45)'][i % 3]; g.fillRect(x, y, 1 + a, 1 + a * 0.5); }
  g.lineWidth = 1.5; g.strokeStyle = 'rgba(62,40,22,.5)';
  for (let i = 0; i < 700; i++) { let x = r() * 2048, y = r() * 2048; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 4; j++) { x += (r() - 0.5) * 24; y += (r() - 0.5) * 24; g.lineTo(x, y); } g.stroke(); }
  for (const off of [-0.55, 0.55]) for (const [c, w] of [['rgba(72,48,28,.55)', 0.28], ['rgba(190,160,112,.35)', 0.08]] as [string, number][]) { g.strokeStyle = c; g.lineWidth = w * k; g.beginPath();
    for (let z = -30; z < 14; z += 1) { const px = (-3.2 + off + Math.sin(z * 0.17) * 1.6 + 45) * k, py = (z + 45) * k; z === -30 ? g.moveTo(px, py) : g.lineTo(px, py); } g.stroke(); }
  PUDS.forEach(([x, z, w, d], i) => { g.fillStyle = 'rgba(70,45,26,.55)'; holePath(g, x, z, w, d, i, 1.3); g.fill(); g.fillStyle = 'rgba(52,32,18,.85)'; holePath(g, x, z, w, d, i, 1.09); g.fill(); });
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000';
  PUDS.forEach(([x, z, w, d], i) => { holePath(g, x, z, w, d, i, 1); g.fill(); }); g.globalCompositeOperation = 'source-over';
});
const puddleT = tex(256, 256, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#ffe6c2'); gr.addColorStop(0.5, '#86b4e6'); gr.addColorStop(1, '#5a80bc');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(255,255,255,.6)';
  for (let i = 0; i < 7; i++) g.fillRect(30 + i * 23, 50 + (i * 53) % 150, 44, 4);
});
const toon = (c: string) => new THREE.MeshStandardMaterial({color: c, roughness: 0.92, side: THREE.DoubleSide}) as any;
const M = {bark: toon('#8a5a34'), bark2: toon('#6b4226'), leaf: toon('#4f8f3a'), leaf2: toon('#6fa83f'), leaf3: toon('#3b7434'), rice: toon('#9bb844'),
  stone: toon('#9b8f86'), bamboo: toon('#c9a45e'), sand: toon('#d8c29a'), wire: toon('#33261f'), vol: toon('#6f7fb0'), far: toon('#7d9170'), red: toon('#c8432a'), wood: toon('#7a4a28')};
const flat = (map: THREE.Texture) => new THREE.MeshBasicMaterial({map, side: THREE.DoubleSide, toneMapped: false, fog: false});
const skyM = flat(skyT), puddleM = flat(puddleT), rimM = toon('#6e4426'), groundM = new THREE.MeshStandardMaterial({map: groundFull, bumpMap: groundFull, bumpScale: 2.5, roughness: 1, alphaTest: 0.5});
const G = {box: new THREE.BoxGeometry(1, 1, 1), cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 10), trunk: new THREE.CylinderGeometry(0.3, 0.5, 1, 14),
  ico: new THREE.IcosahedronGeometry(0.5, 1), circ: new THREE.CircleGeometry(0.5, 28), sky: new THREE.SphereGeometry(220, 48, 24), ground: new THREE.PlaneGeometry(90, 90),
  field: new THREE.CircleGeometry(230, 48), cone: new THREE.CylinderGeometry(0.07, 0.5, 1, 40)};
const pud = (seed: number) => { const q = rng(seed), k = [q() * 6, q() * 6], s = new THREE.Shape();
  for (let i = 0; i <= 64; i++) { const a = i / 64 * Math.PI * 2, R = 0.42 + 0.09 * Math.sin(3 * a + k[0]) + 0.05 * Math.sin(5 * a + k[1]);
    i ? s.lineTo(Math.cos(a) * R, Math.sin(a) * R) : s.moveTo(Math.cos(a) * R, Math.sin(a) * R); }
  const g = new THREE.ShapeGeometry(s), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) + 0.5, p.getY(i) + 0.5); return g; };
const PUD = [3, 9, 17, 23, 31, 47].map(pud);
const Mesh: React.FC<{g: THREE.BufferGeometry; m: THREE.Material; p: V3; s?: V3; r?: V3; shadow?: boolean}> = ({g, m, p, s = [1, 1, 1], r = [0, 0, 0], shadow = true}) =>
  <mesh geometry={g} material={m} position={p} scale={s} rotation={r} castShadow={shadow} receiveShadow={shadow} />;
const Stick: React.FC<{a: V3; b: V3; r: number; m: THREE.Material; g?: THREE.BufferGeometry}> = ({a, b, r, m, g = G.cyl}) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  return <mesh geometry={g} material={m} position={A.add(B).multiplyScalar(0.5)} quaternion={q} scale={[r * 2, d.length(), r * 2]} castShadow receiveShadow />;
};
const Mirror = () => { const m = React.useMemo(() => { const o = new Reflector(new THREE.PlaneGeometry(22, 22), {textureWidth: 1024, textureHeight: 1024, color: 0x56606e, clipBias: 0.003});
  o.rotation.x = -Math.PI / 2; o.position.set(0, -0.02, -2); return o; }, []); return <primitive object={m} />; };
const barkT = tex(512, 1024, (g) => { const r = rng(77); g.fillStyle = '#8b6038'; g.fillRect(0, 0, 512, 1024);
  for (let i = 0; i < 420; i++) { let x = r() * 512, y = r() * 1024; g.strokeStyle = ['rgba(52,30,16,.75)', 'rgba(188,142,92,.6)', 'rgba(70,44,24,.5)'][i % 3]; g.lineWidth = 1.5 + r() * 5; g.beginPath(); g.moveTo(x, y);
    for (let j = 0; j < 7; j++) { x += (r() - 0.5) * 16; y += 22 + r() * 20; g.lineTo(x, y); } g.stroke(); }
  for (let i = 0; i < 9; i++) { const x = r() * 512, y = r() * 1024; for (let q = 4; q > 0; q--) { g.strokeStyle = 'rgba(46,26,14,.8)'; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y, q * 7, q * 15, 0, 0, 7); g.stroke(); } } });
M.bark = new THREE.MeshStandardMaterial({map: barkT, bumpMap: barkT, bumpScale: 4, roughness: 1}) as any; M.bark2 = new THREE.MeshStandardMaterial({map: barkT, bumpMap: barkT, bumpScale: 3, color: '#a89080', roughness: 1}) as any;
const leafT = tex(256, 256, (g) => { const r = rng(91); for (let i = 0; i < 150; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 108, x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d, t = r() * 6.28;
  g.save(); g.translate(x, y); g.rotate(t); g.fillStyle = ['#3f7a2c', '#5c9a34', '#7fb23c', '#2f6228'][i % 4]; g.beginPath(); g.ellipse(0, 0, 19, 8, 0, 0, 7); g.fill();
  g.strokeStyle = 'rgba(214,236,140,.7)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-15, 0); g.lineTo(15, 0); g.stroke(); g.restore(); } });
const leafM = new THREE.MeshLambertMaterial({map: leafT, alphaTest: 0.5, side: THREE.DoubleSide, emissive: '#ffffff', emissiveMap: leafT, emissiveIntensity: 0.22});
const leafG = new THREE.PlaneGeometry(1, 1);
const Leaves: React.FC<{seed: number; n: number; c: V3; rad: V3; s: number; shadow?: boolean}> = ({seed, n, c, rad, s, shadow = true}) => {
  const mesh = React.useMemo(() => { const r = rng(seed), m = new THREE.InstancedMesh(leafG, leafM, n), o = new THREE.Object3D();
    for (let i = 0; i < n; i++) { const th = r() * 6.28, u = r() * 2 - 1, q = Math.cbrt(0.3 + r() * 0.7), h = Math.sqrt(1 - u * u);
      o.position.set(c[0] + Math.cos(th) * h * q * rad[0], c[1] + u * q * rad[1], c[2] + Math.sin(th) * h * q * rad[2]);
      o.rotation.set((r() - 0.5) * 1.6, r() * 6.28, (r() - 0.5) * 1.6); o.scale.setScalar(s * (0.7 + r() * 0.6)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }
    m.castShadow = shadow; m.computeBoundingSphere(); return m; }, []);
  return <primitive object={mesh} />; };
const Cart: React.FC<{p: V3; ry: number}> = ({p, ry}) => (<group position={p} rotation={[0, ry, 0]}>
  {[-0.55, 0.55].map((z) => <group key={z} position={[0, 0.5, z]}><mesh material={M.wire} castShadow><torusGeometry args={[0.46, 0.05, 8, 28]} /></mesh>
    {[0, 1, 2, 3, 4, 5].map((i) => <Stick key={i} a={[0, 0, 0]} b={[Math.cos(i * 1.047) * 0.45, Math.sin(i * 1.047) * 0.45, 0]} r={0.025} m={M.wood} />)}</group>)}
  {[-0.4, -0.2, 0, 0.2, 0.4].map((z) => <Stick key={z} a={[-0.7, 0.62, z]} b={[0.7, 0.62, z]} r={0.07} m={M.bamboo} />)}
  {[-0.45, 0.45].map((z) => <group key={z}><Stick a={[-0.7, 0.9, z]} b={[0.7, 0.9, z]} r={0.035} m={M.wood} />{[-0.65, -0.2, 0.25, 0.65].map((x) => <Stick key={x} a={[x, 0.6, z]} b={[x, 0.92, z]} r={0.03} m={M.wood} />)}
    <Stick a={[0.6, 0.62, z * 0.7]} b={[1.9, 0.12, z * 0.5]} r={0.045} m={M.wood} /></group>)}</group>);
const Jar: React.FC<{p: V3; s: number}> = ({p, s}) => (<group position={p} scale={s}><mesh material={M.red} position={[0, 0.3, 0]} scale={[0.6, 0.62, 0.6]} castShadow receiveShadow><sphereGeometry args={[0.5, 24, 18]} /></mesh>
  <Mesh g={G.cyl} m={M.red} p={[0, 0.63, 0]} s={[0.28, 0.14, 0.28]} /><Mesh g={G.cyl} m={M.wood} p={[0, 0.71, 0]} s={[0.34, 0.04, 0.34]} /></group>);
const Motes: React.FC<{f: number}> = ({f}) => { const r = rng(123); return <group>{Array.from({length: 45}, (_, i) => { const x = (r() - 0.5) * 12, y = 0.3 + r() * 4, z = (r() - 0.6) * 12, p = r() * 6;
  return <mesh key={i} material={M.rice} position={[x + Math.sin(f * 0.02 + p) * 0.5, (y - f * 0.004 + 4) % 4, z]} rotation={[f * 0.05 + p, p, f * 0.03]} scale={[0.06, 0.012, 0.03]}><boxGeometry /></mesh>; })}</group>; };
// ---------- instancing helper ----------
type It = {a: V3; b: V3; r: number; c?: string};
const UP = new THREE.Vector3(0, 1, 0);
const Sticks: React.FC<{items: It[]; m: THREE.Material; g?: THREE.BufferGeometry}> = ({items, m, g = G.cyl}) => {
  const mesh = React.useMemo(() => { const im = new THREE.InstancedMesh(g, m, items.length), o = new THREE.Object3D();
    items.forEach((it, i) => { const A = new THREE.Vector3(...it.a), B = new THREE.Vector3(...it.b), d = B.clone().sub(A), L = d.length() * (m === M.bark ? 1.14 : 1);
      o.position.copy(A).add(B).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(UP, d.normalize()); o.scale.set(it.r * 2, L, it.r * 2); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
      if (it.c) im.setColorAt(i, new THREE.Color(it.c)); });
    im.castShadow = im.receiveShadow = true; im.computeBoundingSphere(); return im; }, []);
  return <primitive object={mesh} />; };
const limbG = new THREE.CylinderGeometry(0.42, 0.5, 1, 14, 1, true);
// ---------- real branching tree ----------
const grow = (seed: number, base: V3, h: number, R: number, depth: number) => {
  const r = rng(seed), wood: It[] = [], tips: V3[] = [];
  const branch = (p: THREE.Vector3, dir: THREE.Vector3, len: number, rad: number, lv: number) => {
    let cur = p.clone(); const d = dir.clone();
    for (let k = 0; k < 3; k++) { d.add(new THREE.Vector3(r() - 0.5, (r() - 0.3) * 0.5, r() - 0.5).multiplyScalar(0.35)).normalize();
      const nx = cur.clone().addScaledVector(d, len / 3); wood.push({a: cur.toArray() as V3, b: nx.toArray() as V3, r: rad * (1 - k * 0.14)}); cur = nx; }
    if (lv <= 0) { tips.push(cur.toArray() as V3); return; }
    const n = 3, a0 = r() * 6.28;
    for (let i = 0; i < n; i++) { const a = a0 + i / n * 6.28; branch(cur, new THREE.Vector3(Math.cos(a) * 0.9, 0.35 + r() * 0.7, Math.sin(a) * 0.9).normalize(), len * (0.72 + r() * 0.14), rad * 0.52, lv - 1); }
    if (lv > 1) tips.push(cur.toArray() as V3);
  };
  branch(new THREE.Vector3(...base), UP.clone(), h, R, depth); return {wood, tips};
};
const TreeR: React.FC<{seed: number; p: V3; h: number; R: number; depth: number; leaves: number; ls: number; clump: number; shadow?: boolean}> = ({seed, p, h, R, depth, leaves, ls, clump, shadow = true}) => {
  const t = React.useMemo(() => grow(seed, p, h, R, depth), []);
  return <group><Sticks items={t.wood} m={M.bark} g={limbG} />{t.tips.map((c, i) => <Leaves key={i} seed={seed * 31 + i} n={leaves} c={c} rad={[clump, clump * 0.65, clump]} s={ls} shadow={shadow} />)}</group>;
};
// ---------- bahay kubo ----------
const strawM = new THREE.MeshStandardMaterial({color: '#ffffff', roughness: 1});
const caneM = new THREE.MeshStandardMaterial({color: '#ffffff', roughness: 0.7});
const Kubo: React.FC<{p: V3; ry: number; seed: number}> = ({p, ry, seed}) => {
  const d = React.useMemo(() => { const r = rng(seed), cane: It[] = [], straw: It[] = [];
    const C = () => ['#c9a45e', '#b58d4a', '#d8b773', '#a9824a'][Math.floor(r() * 4)], S = () => ['#b8924c', '#9a7436', '#cfae68', '#7f5f2e'][Math.floor(r() * 4)];
    for (const x of [-1.5, 0, 1.5]) for (const z of [-1.1, 1.1]) cane.push({a: [x, 0, z], b: [x, 1.0, z], r: 0.1, c: '#6b4a2a'});
    for (let x = -1.6; x <= 1.6; x += 0.13) cane.push({a: [x, 1.0, -1.2], b: [x, 1.0, 1.85], r: 0.065, c: C()});
    for (let x = -1.55; x <= 1.56; x += 0.11) for (const z of [-1.2, 1.2]) {
      if (z > 0 && x > -1.15 && x < -0.35) continue;             // door
      if (z > 0 && x > 0.25 && x < 1.15) { cane.push({a: [x, 1.0, z], b: [x, 1.55, z], r: 0.055, c: C()}); cane.push({a: [x, 2.15, z], b: [x, 2.5, z], r: 0.055, c: C()}); continue; }
      cane.push({a: [x, 1.0, z], b: [x, 2.5, z], r: 0.055, c: C()}); }
    for (let z = -1.1; z <= 1.11; z += 0.11) for (const x of [-1.6, 1.6]) cane.push({a: [x, 1.0, z], b: [x, 2.5, z], r: 0.055, c: C()});
    for (const y of [1.05, 1.75, 2.45]) for (const x of [-1.66, 1.66]) cane.push({a: [x, y, -1.25], b: [x, y, 1.25], r: 0.045, c: '#7a5530'});
    for (const [y, x0, x1] of [[1.55, 0.2, 1.2], [2.15, 0.2, 1.2]]) cane.push({a: [x0, y, 1.27], b: [x1, y, 1.27], r: 0.045, c: '#5a3a1e'});
    for (let x = 0.25; x <= 1.15; x += 0.1) cane.push({a: [x, 2.17, 1.28], b: [x, 1.88, 1.85], r: 0.04, c: C()});   // propped shutter
    cane.push({a: [1.1, 1.57, 1.3], b: [1.1, 1.9, 1.8], r: 0.02, c: '#5a3a1e'});
    for (const x of [-1.6, -0.1, 1.6]) { cane.push({a: [x, 1.0, 1.82], b: [x, 1.65, 1.82], r: 0.05, c: '#7a5530'}); }
    cane.push({a: [-0.1, 1.65, 1.82], b: [1.6, 1.65, 1.82], r: 0.045, c: '#a9824a'});
    for (const x of [-1.2, -0.45]) cane.push({a: [x, 0, 2.55], b: [x, 1.05, 1.85], r: 0.055, c: '#7a5530'});           // ladder
    for (let i = 1; i < 6; i++) cane.push({a: [-1.2, i * 0.175, 2.55 - i * 0.117], b: [-0.45, i * 0.175, 2.55 - i * 0.117], r: 0.04, c: '#a9824a'});
    // hip roof made of straw, laid in rows from eave to ridge
    const E = [[-2.15, 2.3, 1.75], [2.15, 2.3, 1.75], [2.15, 2.3, -1.75], [-2.15, 2.3, -1.75]].map((v) => new THREE.Vector3(...(v as V3)));
    const Rl = new THREE.Vector3(-0.8, 3.9, 0), Rr = new THREE.Vector3(0.8, 3.9, 0);
    for (const [e0, e1, t0, t1] of [[E[0], E[1], Rl, Rr], [E[1], E[2], Rr, Rr], [E[2], E[3], Rr, Rl], [E[3], E[0], Rl, Rl]])
      for (let row = 0; row < 11; row++) { const v = row / 11, a = e0.clone().lerp(t0, v), b = e1.clone().lerp(t1, v), n = Math.max(4, Math.round(a.distanceTo(b) / 0.04));
        for (let i = 0; i < n; i++) { const u = (i + r()) / n, q = a.clone().lerp(b, u), top = t0.clone().lerp(t1, u), dir = top.sub(q).normalize();
          const lo = q.clone().addScaledVector(dir, -0.08 - r() * 0.14), hi = q.clone().addScaledVector(dir, 0.33); lo.y += 0.03; hi.y += 0.06;
          straw.push({a: lo.toArray() as V3, b: hi.toArray() as V3, r: 0.022, c: S()}); } }
    cane.push({a: [-0.85, 3.94, 0], b: [0.85, 3.94, 0], r: 0.09, c: '#6b4a2a'});
    return {cane, straw}; }, []);
  return <group position={p} rotation={[0, ry, 0]}><Sticks items={d.cane} m={caneM} /><Sticks items={d.straw} m={strawM} />
    <Mesh g={G.box} m={M.wire} p={[-0.75, 1.75, 1.05]} s={[0.8, 1.5, 0.05]} /><Mesh g={G.box} m={M.wire} p={[0.7, 1.85, 1.05]} s={[0.95, 0.65, 0.05]} /></group>;
};
const sawaliT = tex(256, 256, (g) => { const r = rng(55), n = 16, c = 256 / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const h = ((i + j) >> 1) % 2; g.fillStyle = h ? '#c29a58' : '#a37c40'; g.fillRect(i * c, j * c, c, c);
    g.fillStyle = 'rgba(60,36,14,.45)'; h ? g.fillRect(i * c, j * c + c - 3, c, 3) : g.fillRect(i * c + c - 3, j * c, 3, c);
    g.fillStyle = 'rgba(255,230,170,.25)'; g.fillRect(i * c + r() * 8, j * c + r() * 8, h ? c * 0.6 : 2, h ? 2 : c * 0.6); } });
sawaliT.wrapS = sawaliT.wrapT = THREE.RepeatWrapping; sawaliT.repeat.set(2, 1);
const sawaliM = new THREE.MeshStandardMaterial({map: sawaliT, bumpMap: sawaliT, bumpScale: 3, roughness: 0.9});
const capizM = new THREE.MeshStandardMaterial({color: '#f3ead2', emissive: '#6a5a38', roughness: 0.4});
const glowM = new THREE.MeshBasicMaterial({color: '#ffd27a', toneMapped: false});
/** details layered on a Kubo (same local coordinates) */
const Dress: React.FC<{p: V3; ry: number; seed: number}> = ({p, ry, seed}) => {
  const d = React.useMemo(() => { const r = rng(seed * 7), w: It[] = [], fr: It[] = [];
    const rod = (a: V3, b: V3, rr: number, c = '#5a3a1e') => w.push({a, b, r: rr, c});
    for (const x of [-1.66, -1.18, -0.32, 0.2, 1.2, 1.66]) rod([x, 1.0, 1.29], [x, 2.5, 1.29], 0.05);
    for (const y of [1.03, 2.46]) rod([-1.66, y, 1.3], [1.66, y, 1.3], 0.05);
    for (let i = 0; i <= 6; i++) { const x = 0.25 + i * 0.15; rod([x, 1.55, 1.3], [x, 2.15, 1.3], 0.012); }           // window grille
    for (let x = -1.55; x <= 1.6; x += 0.22) rod([x, 1.02, 1.82], [x, 1.62, 1.82], 0.022, '#a9824a');                  // porch rail
    for (const x of [-1.6, 1.6]) rod([x, 1.65, 1.82], [x, 2.32, 1.72], 0.045);
    for (const z of [-1.1, 1.1]) { rod([-1.5, 0.15, z], [0, 0.9, z], 0.035, '#7a5530'); rod([0, 0.9, z], [1.5, 0.15, z], 0.035, '#7a5530'); }
    for (const [x0, z0, x1, z1] of [[-2.15, 1.75, 2.15, 1.75], [2.15, 1.75, 2.15, -1.75], [-2.15, -1.75, -2.15, 1.75]])
      for (let i = 0; i < 90; i++) { const t = i / 90, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t;
        fr.push({a: [x, 2.33, z], b: [x + (r() - 0.5) * 0.06, 2.08 + r() * 0.14, z], r: 0.016, c: ['#b8924c', '#8a6830', '#cfae68'][i % 3]}); }
    for (let x = -0.85; x <= 0.86; x += 0.1) rod([x, 3.82, 0.2], [x, 3.82, -0.2], 0.05, '#8a6830');                    // ridge cap
    return {w, fr}; }, []);
  return <group position={p} rotation={[0, ry, 0]}><Sticks items={d.w} m={caneM} /><Sticks items={d.fr} m={strawM} />
    <Mesh g={G.box} m={sawaliM} p={[-1.42, 1.75, 1.245]} s={[0.46, 1.45, 0.03]} /><Mesh g={G.box} m={sawaliM} p={[-0.06, 1.75, 1.245]} s={[0.5, 1.45, 0.03]} />
    <Mesh g={G.box} m={sawaliM} p={[1.43, 1.75, 1.245]} s={[0.44, 1.45, 0.03]} />
    {[0.02, 1.38].map((x) => <group key={x}><Mesh g={G.box} m={capizM} p={[x, 1.85, 1.33]} s={[0.32, 0.6, 0.03]} />
      {[1.65, 1.85, 2.05].map((y) => <Mesh key={y} g={G.box} m={M.wood} p={[x, y, 1.35]} s={[0.32, 0.02, 0.02]} />)}
      {[-0.05, 0.05].map((o) => <Mesh key={o} g={G.box} m={M.wood} p={[x + o, 1.85, 1.35]} s={[0.018, 0.6, 0.02]} />)}</group>)}
    <Mesh g={G.ico} m={glowM} p={[-0.2, 2.12, 1.6]} s={[0.16, 0.22, 0.16]} shadow={false} /><Stick a={[-0.2, 2.22, 1.6]} b={[-0.2, 2.5, 1.6]} r={0.008} m={M.wire} />
    <Jar p={[1.3, 1.07, 1.6]} s={0.55} /><Jar p={[0.85, 1.07, 1.6]} s={0.4} />
    {[-1.45, -0.75, 0, 0.75, 1.45].map((x) => [-1.1, 1.1].map((z) => <Mesh key={x + ':' + z} g={G.ico} m={M.stone} p={[x, 0.03, z]} s={[0.38, 0.18, 0.38]} />))}
  </group>;
};
// ---------- garden life ----------
const bananaT = tex(256, 512, (g) => { g.fillStyle = '#5f9a32'; g.beginPath(); g.ellipse(128, 256, 112, 250, 0, 0, 7); g.fill();
  g.strokeStyle = '#3f7a26'; g.lineWidth = 4; for (let y = 30; y < 500; y += 17) { g.beginPath(); g.moveTo(128, y + 30); g.lineTo(8, y); g.moveTo(128, y + 30); g.lineTo(248, y); g.stroke(); }
  g.strokeStyle = '#c4d870'; g.lineWidth = 11; g.beginPath(); g.moveTo(128, 6); g.lineTo(128, 506); g.stroke();
  g.globalCompositeOperation = 'destination-out'; g.lineWidth = 5; for (const [x, y] of [[20, 180], [236, 300], [30, 350]]) { g.beginPath(); g.moveTo(x < 128 ? 0 : 256, y - 30); g.lineTo(x < 128 ? 100 : 156, y); g.stroke(); } });
const bananaM = new THREE.MeshStandardMaterial({map: bananaT, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.6, emissive: '#ffffff', emissiveMap: bananaT, emissiveIntensity: 0.12});
const bananaG = (() => { const g = new THREE.PlaneGeometry(0.6, 1.7, 4, 14), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const t = (p.getY(i) + 0.85) / 1.7, x = p.getX(i); p.setXYZ(i, x, t * 1.5 - t * t * 0.5, t * 0.5 + t * t * 0.8 - Math.abs(x) * 0.35); }
  g.computeVertexNormals(); return g; })();
const Banana: React.FC<{p: V3; s: number; seed: number}> = ({p, s, seed}) => { const r = rng(seed); return <group position={p} scale={s}>
  <Stick a={[0, 0, 0]} b={[0, 1.5, 0]} r={0.11} m={M.rice} />
  {Array.from({length: 9}, (_, i) => <group key={i} position={[0, 1.15 + r() * 0.4, 0]} rotation={[0, i * 0.72 + r() * 0.4, 0]}>
    <mesh geometry={bananaG} material={bananaM} rotation={[r() * 0.5 - 0.1, 0, 0]} scale={0.8 + r() * 0.45} castShadow /></group>)}</group>; };
const Chicken: React.FC<{p: V3; ry: number; c: string; f: number; k: number}> = ({p, ry, c, f, k}) => { const m = React.useMemo(() => toon(c), [c]), peck = Math.max(0, Math.sin(f * 0.25 + k)) * 0.7;
  return <group position={p} rotation={[0, ry, 0]}>
    <Mesh g={G.ico} m={m} p={[0, 0.24, 0]} s={[0.36, 0.26, 0.24]} />
    {[0, 1, 2].map((i) => <Stick key={i} a={[-0.13, 0.27, 0]} b={[-0.33, 0.42 + i * 0.04, (i - 1) * 0.06]} r={0.025} m={m} />)}
    <group position={[0.12, 0.3, 0]} rotation={[0, 0, -peck]}><Mesh g={G.ico} m={m} p={[0.08, 0.12, 0]} s={[0.14, 0.17, 0.13]} />
      <Mesh g={G.ico} m={M.red} p={[0.09, 0.22, 0]} s={[0.07, 0.07, 0.03]} /><Stick a={[0.13, 0.13, 0]} b={[0.21, 0.11, 0]} r={0.018} m={M.sand} /></group>
    {[-0.05, 0.05].map((z) => <Stick key={z} a={[0, 0.14, z]} b={[0.01, 0, z]} r={0.012} m={M.bamboo} />)}</group>; };
const Pump: React.FC<{p: V3}> = ({p}) => <group position={p}><Mesh g={G.cyl} m={M.stone} p={[0, 0.05, 0]} s={[1.1, 0.1, 1.1]} />
  <Stick a={[0, 0, 0]} b={[0, 0.85, 0]} r={0.09} m={M.wire} /><Stick a={[0, 0.65, 0]} b={[0.36, 0.55, 0]} r={0.04} m={M.wire} />
  <Stick a={[0, 0.85, 0]} b={[-0.5, 1.12, 0]} r={0.028} m={M.wire} /><Mesh g={G.cyl} m={M.wood} p={[0.4, 0.22, 0]} s={[0.36, 0.3, 0.36]} /></group>;
const Shrubs = () => { const fl = React.useMemo(() => ['#e8456a', '#ffd23f', '#ffffff'].map(toon), []), r = rng(404);
  return <group>{([[-3.4, -4.4], [-2.6, -5.3], [3.2, -5.6], [4.3, -5.9], [-6.8, -3.4], [6.6, -3.2], [-3, -1.9], [3.5, -1.2], [5, -6.8], [-7.4, -7.5]] as number[][]).map(([x, z], i) => <group key={i}>
    <Leaves seed={700 + i} n={70} c={[x, 0.28, z]} rad={[0.5, 0.3, 0.42]} s={0.24} />
    {Array.from({length: 9}, (_, j) => <Mesh key={j} g={G.ico} m={fl[i % 3]} p={[x + (r() - 0.5) * 0.85, 0.38 + r() * 0.24, z + 0.2 + r() * 0.25]} s={[0.07, 0.07, 0.07]} shadow={false} />)}</group>)}</group>; };
// ---------- coconut palm ----------
const Coco: React.FC<{p: V3; h: number; lean: number; seed: number}> = ({p, h, lean, seed}) => {
  const d = React.useMemo(() => { const r = rng(seed), trunk: It[] = [], rib: It[] = [], leaf: It[] = [], at = (t: number): V3 => [p[0] + lean * h * 0.3 * t * t, t * h, p[2]];
    for (let i = 0; i < 26; i++) trunk.push({a: at(i / 26), b: at((i + 1.12) / 26), r: 0.19 - i * 0.004});
    const T = at(1);
    for (let k = 0; k < 11; k++) { const a = k / 11 * 6.28 + r(), up = 0.5 + r() * 0.9, L = 2.2 + r() * 0.7; let prev = new THREE.Vector3(...T);
      const side = new THREE.Vector3(-Math.sin(a), 0, Math.cos(a));
      for (let j = 1; j <= 12; j++) { const t = j / 12, q = new THREE.Vector3(T[0] + Math.cos(a) * L * t, T[1] + up * t * 1.6 - t * t * (1.6 + up * 0.4), T[2] + Math.sin(a) * L * t);
        rib.push({a: prev.toArray() as V3, b: q.toArray() as V3, r: 0.03 * (1 - t * 0.7)});
        for (const sg of [-1, 1]) for (const off of [0, 0.5]) { const s0 = prev.clone().lerp(q, off), e = s0.clone().addScaledVector(side, sg * 0.55 * Math.sin(Math.PI * (t * 0.8 + 0.1))); e.y -= 0.22;
          e.addScaledVector(q.clone().sub(prev), 1.2); leaf.push({a: s0.toArray() as V3, b: e.toArray() as V3, r: 0.028}); }
        prev = q; } }
    return {trunk, rib, leaf, T}; }, []);
  return <group><Sticks items={d.trunk} m={M.bark2} /><Sticks items={d.rib} m={M.leaf2} /><Sticks items={d.leaf} m={M.leaf} g={bladeG} />
    {[0, 1, 2, 3].map((i) => <Mesh key={i} g={G.ico} m={M.wood} p={[d.T[0] + Math.cos(i * 1.6) * 0.2, d.T[1] - 0.22, d.T[2] + Math.sin(i * 1.6) * 0.2]} s={[0.3, 0.36, 0.3]} />)}</group>;
};
const bladeG = new THREE.ConeGeometry(0.5, 1, 4).scale(1.6, 1, 0.25);
const Meadow = () => { const items = React.useMemo(() => { const r = rng(321), out: It[] = [];
  for (let c = 0; c < 900; c++) { const x = (r() - 0.5) * 34, z = (r() - 0.6) * 34;
    if ((Math.abs(x) < 1.2 && z > -4.5) || PUDS.some(([px, pz, w, d]) => ((x - px) / (w * 0.6)) ** 2 + ((z - pz) / (d * 0.6)) ** 2 < 1)) continue;
    for (let i = 0; i < 9; i++) { const bx = x + (r() - 0.5) * 0.35, bz = z + (r() - 0.5) * 0.35, h = 0.1 + r() * 0.24;
      out.push({a: [bx, 0, bz], b: [bx + (r() - 0.5) * 0.16, h, bz + (r() - 0.5) * 0.16], r: 0.016, c: ['#6f9a34', '#8fb23e', '#557d2c', '#b0a84a'][c % 4]}); } }
  return out; }, []);
  return <Sticks items={items} m={strawM} g={bladeG} />; };
const Soft = () => { const {gl} = useThree(); React.useMemo(() => { gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.shadowMap.needsUpdate = true; }, [gl]); return null; };
const BigTree = () => { const [x, , z] = TREE; return (<group>
  <Stick g={G.trunk} a={[x, 0, z]} b={[x, 2.1, z]} r={0.5} m={M.bark} />
  {Array.from({length: 9}, (_, i) => { const a = i / 9 * 6.28; return <Stick key={'r' + i} g={G.trunk} a={[x + Math.cos(a) * 1.25, -0.05, z + Math.sin(a) * 1.0]} b={[x, 0.7, z]} r={0.13} m={M.bark} />; })}
  <TreeR seed={5} p={[x, 1.9, z]} h={1.35} R={0.31} depth={3} leaves={75} ls={0.34} clump={0.72} />
</group>); };
// ---------- ground per place (scene.json "ground"); "dirt" is the barrio ----------
const floorT = (base: string, specks: string[], tile: number, line: string) => { const t = tex(1024, 1024, (g) => { const r = rng(88); g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 16000; i++) { g.fillStyle = specks[i % specks.length]; const a = 1 + r() * 4; g.fillRect(r() * 1024, r() * 1024, a, a * 0.7); }
  if (tile) { g.strokeStyle = line; g.lineWidth = 4; for (let p = 0; p <= 1024; p += tile) { g.beginPath(); g.moveTo(p, 0); g.lineTo(p, 1024); g.moveTo(0, p); g.lineTo(1024, p); g.stroke(); } } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 10); return t; };
const FLOORS: Record<string, () => [THREE.Texture, string]> = {
  lawn: () => [floorT('#5f9238', ['#79ab45', '#48782c', '#96b95a'], 0, ''), '#5f8a3c'],
  yard: () => [floorT('#c9bfa8', ['#b5aa92', '#dcd3bd'], 256, '#9d937e'), '#7d9170'],
  city: () => [floorT('#a9a7a4', ['#98969a', '#bdbab6'], 128, '#7f7d7c'), '#77777c'],
  earth: () => [floorT('#b7925f', ['#9c7848', '#d0ad76', '#8a7350', '#cdbb92'], 0, ''), '#7d9170'],
  sand: () => [floorT('#e6cd94', ['#d4b577', '#f6e2b0', '#c6a86c'], 0, ''), '#2f8fb8'],
};
const Floor = () => { const [map, far] = React.useMemo(() => FLOORS[SCENE.ground](), []);
  const m = React.useMemo(() => new THREE.MeshStandardMaterial({map, bumpMap: map, bumpScale: 1.5, roughness: 1}), []);
  return <group><Mesh g={G.field} m={React.useMemo(() => toon(far), [])} p={[0, -0.05, 0]} r={[-Math.PI / 2, 0, 0]} shadow={false} /><mesh geometry={G.ground} material={m} rotation={[-Math.PI / 2, 0, 0]} receiveShadow /></group>; };
const Sea = ({f}: {f: number}) => <group><mesh material={puddleM} position={[0, 0.03, -34]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[120, 42]} /></mesh>
  {[0, 1, 2, 3].map((i) => <mesh key={i} material={M.sand} position={[Math.sin(f * 0.04 + i) * 0.6, 0.05, -13.4 - i * 2.6 + Math.sin(f * 0.07 + i * 2) * 0.25]}><boxGeometry args={[60, 0.02, 0.14]} /></mesh>)}</group>;
const Ground = () => { if (SCENE.ground !== 'dirt') return <Floor />; const r = rng(31); return (<group>
  <Mesh g={G.field} m={M.far} p={[0, -0.05, 0]} r={[-Math.PI / 2, 0, 0]} shadow={false} />
  <mesh geometry={G.ground} material={groundM} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />
  <Mirror />
  {Array.from({length: 260}, (_, i) => { const x = (r() - 0.5) * 30, z = (r() - 0.55) * 30, s = 0.08 + r() * 0.16;
    return Math.abs(x) < 1.4 && z > -4 ? null : <group key={'g' + i}>{[-0.5, 0, 0.5].map((t) => <Stick key={t} a={[x, 0, z]} b={[x + t * s, s * 1.7, z]} r={0.014} m={i % 2 ? M.leaf2 : M.rice} />)}</group>; })}
  {Array.from({length: 70}, (_, i) => { const x = (r() - 0.5) * 24, z = (r() - 0.6) * 24, s = 0.05 + r() * 0.16;
    return Math.abs(x) < 1.2 && z > -4 ? null : <Mesh key={'s' + i} g={G.ico} m={M.stone} p={[x, s * 0.2, z]} s={[s * 1.4, s, s]} r={[r(), r(), 0]} />; })}
  {Array.from({length: 11}, (_, i) => <Mesh key={'st' + i} g={G.ico} m={M.stone} p={[Math.sin(i * 0.9) * 0.35, 0.005, 4 - i * 0.7]} r={[0, i * 1.7, 0]} s={[0.6, 0.09, 0.42]} />)}
</group>); };
const Far = () => { const r = rng(43); return (<group>
  {Array.from({length: 26}, (_, i) => <Mesh key={i} g={G.ico} m={i % 2 ? M.far : M.vol} p={[-90 + i * 7.2, 0, -70 - r() * 12]} s={[16, 6 + r() * 8, 8]} shadow={false} />)}
  {Array.from({length: 26}, (_, i) => { const x = -34 + i * 2.7 + (r() - 0.5) * 2, z = -16 - r() * 22;
    return <TreeR key={'t' + i} seed={900 + i} p={[x, 0, z]} h={1 + r() * 1.3} R={0.18} depth={2} leaves={16} ls={0.62} clump={0.85} shadow={false} />; })}
  {Array.from({length: 320}, (_, i) => <Stick key={'rc' + i} a={[-13 + (i % 20) * 0.32, 0, -8 - Math.floor(i / 20) * 0.45]} b={[-13 + (i % 20) * 0.32, 0.25, -8 - Math.floor(i / 20) * 0.45]} r={0.07} m={M.rice} />)}
</group>); };
const Poles = () => (<group>{[0, 1, 2, 3].map((i) => { const x = 6.5 + i * 0.4, z = 1 - i * 6.5; return (<group key={i}>
  <Stick a={[x, 0, z]} b={[x, 4.2, z]} r={0.09} m={M.wood} /><Stick a={[x - 0.45, 3.95, z]} b={[x + 0.45, 3.95, z]} r={0.05} m={M.wood} />
  {[-0.4, 0.4].map((o) => <Stick key={o} a={[x + o, 4.0, z]} b={[x + o + 0.4, 4.0, z - 6.5]} r={0.01} m={M.wire} />)}</group>); })}</group>);
const Bench: React.FC<{p: V3}> = ({p}) => (<group position={p}>{[-0.18, -0.06, 0.06, 0.18].map((z) => <Stick key={z} a={[-0.7, 0.34, z]} b={[0.7, 0.34, z]} r={0.055} m={M.bamboo} />)}
  {[-0.55, 0.55].map((x) => [-0.14, 0.14].map((z) => <Stick key={x + '' + z} a={[x, 0, z]} b={[x, 0.32, z]} r={0.05} m={M.bamboo} />))}</group>);
const Fog = () => { const {scene} = useThree(); scene.fog = React.useMemo(() => new THREE.Fog(SCENE.fog, 35, 140), []); return null; };
// ---------- item library: scene.json lists which of these to place ----------
const Firewood = () => <group>{Array.from({length: 12}, (_, i) => <Stick key={i} a={[0, 0.09 + Math.floor(i / 4) * 0.16, (i % 4) * 0.17]} b={[1, 0.09 + Math.floor(i / 4) * 0.16, (i % 4) * 0.17]} r={0.08} m={M.bark} />)}</group>;
type Item = {type: string; p?: V3; ry?: number; s?: number};
const signT = (text: string, bg: string) => tex(512, 128, (g) => { g.fillStyle = bg; g.fillRect(0, 0, 512, 128); g.fillStyle = '#fff'; g.font = 'bold 66px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 68); });
const Sign: React.FC<{p: V3; w: number; text: string; bg: string}> = ({p, w, text, bg}) => { const m = React.useMemo(() => new THREE.MeshBasicMaterial({map: signT(text, bg), toneMapped: false}), []); return <mesh material={m} position={p}><planeGeometry args={[w, w / 4]} /></mesh>; };
const B: React.FC<{p: V3; s: V3; c: string; r?: V3}> = ({p, s, c, r}) => { const m = React.useMemo(() => toon(c), [c]); return <Mesh g={G.box} m={m} p={p} s={s} r={r} />; };
const Playground = () => (<group>
  {[-1, 1].map((x) => <group key={x}><Stick a={[x, 0, -0.5]} b={[x, 2, 0]} r={0.06} m={M.red} /><Stick a={[x, 0, 0.5]} b={[x, 2, 0]} r={0.06} m={M.red} /></group>)}<Stick a={[-1, 2, 0]} b={[1, 2, 0]} r={0.06} m={M.red} />
  {[-0.45, 0.45].map((x) => <group key={x}>{[-0.2, 0.2].map((o) => <Stick key={o} a={[x + o, 2, 0]} b={[x + o, 0.55, 0]} r={0.012} m={M.wire} />)}<B p={[x, 0.55, 0]} s={[0.48, 0.07, 0.24]} c="#f2b234" /></group>)}
  <group position={[3, 0, 0]}><B p={[0, 0.75, 0]} s={[2, 0.08, 0.6]} c="#2e8fc4" r={[0, 0, -0.6]} /><B p={[-1, 1.3, 0]} s={[0.6, 0.08, 0.65]} c="#f2b234" />
    {[-0.25, 0.25].map((z) => <Stick key={z} a={[-1.6, 0, z]} b={[-1.25, 1.3, z]} r={0.04} m={M.red} />)}{[1, 2, 3, 4].map((i) => <Stick key={i} a={[-1.6 + i * 0.07, i * 0.26, -0.25]} b={[-1.6 + i * 0.07, i * 0.26, 0.25]} r={0.03} m={M.wood} />)}</group>
</group>);
const Vehicle: React.FC<{p: V3; c: string; long?: boolean}> = ({p, c, long}) => { const L = long ? 3.4 : 2.2; return <group position={p}>
  <B p={[0, 0.62, 0]} s={[L, 0.55, 1.3]} c={c} /><B p={[-0.15, 1.15, 0]} s={[L * (long ? 0.78 : 0.55), 0.55, 1.24]} c={c} /><B p={[-0.15, 1.45, 0]} s={[L * (long ? 0.85 : 0.6), 0.1, 1.4]} c="#f4ead6" />
  {(long ? [-1.1, -0.45, 0.2, 0.85] : [-0.5, 0.2]).map((x) => <B key={x} p={[x, 1.17, 0.63]} s={[0.5, 0.34, 0.03]} c="#2d4a66" />)}
  {[-L * 0.32, L * 0.32].map((x) => [-0.66, 0.66].map((z) => <Stick key={x + ':' + z} a={[x, 0.32, z - 0.09]} b={[x, 0.32, z + 0.09]} r={0.32} m={M.wire} />))}
  <B p={[L / 2 + 0.02, 0.66, 0]} s={[0.06, 0.16, 1]} c="#ffe9a0" /></group>; };
const Umbrella: React.FC<{p: V3; c: string}> = ({p, c}) => { const m = React.useMemo(() => toon(c), [c]); return <group position={p}><Stick a={[0, 0, 0]} b={[0, 1.9, 0]} r={0.035} m={M.wood} />
  <mesh material={m} position={[0, 1.95, 0]} castShadow><coneGeometry args={[1.1, 0.45, 10, 1, true]} /></mesh><B p={[0.3, 0.05, 0.6]} s={[1.3, 0.04, 0.7]} c={c} /></group>; };
const Boat: React.FC<{p: V3}> = ({p}) => <group position={p}><B p={[0, 0.3, 0]} s={[2.6, 0.35, 0.65]} c="#2e8fc4" /><B p={[0, 0.5, 0]} s={[2.7, 0.07, 0.7]} c="#f4ead6" />
  {[-0.95, 0.95].map((z) => <group key={z}><Stick a={[-1.3, 0.35, z]} b={[1.3, 0.35, z]} r={0.06} m={M.bamboo} />{[-0.7, 0.7].map((x) => <Stick key={x} a={[x, 0.5, 0]} b={[x, 0.35, z]} r={0.035} m={M.bamboo} />)}</group>)}</group>;
const ITEMS: Record<string, (o: Required<Item>, f: number) => React.ReactNode> = {
  house: (o) => <><Kubo p={o.p} ry={o.ry} seed={11 + Math.round(o.p[0] * 3)} /><Dress p={o.p} ry={o.ry} seed={11 + Math.round(o.p[0] * 3)} /></>,
  big_tree: () => <BigTree />,
  palm: (o) => <Coco p={o.p} h={5.5 * o.s} lean={o.ry || 0.35} seed={4 + Math.round(o.p[0])} />,
  banana: (o) => <Banana p={o.p} s={o.s} seed={3 + Math.round(o.p[0] * 5)} />,
  flowers: () => <Shrubs />,
  pump: (o) => <Pump p={o.p} />,
  chicken: (o, f) => <Chicken p={o.p} ry={o.ry} c="#b85a2a" f={f} k={o.p[0] * 3} />,
  cart: (o) => <Cart p={o.p} ry={o.ry} />,
  jar: (o) => <Jar p={o.p} s={o.s} />,
  firewood: (o) => <group position={o.p}><Firewood /></group>,
  bench: (o) => <Bench p={o.p} />,
  fence: (o) => <group position={o.p} rotation={[0, o.ry, 0]}><Fence a={[-1.8, 0, 0]} b={[1.8, 0, 0]} /></group>,
  clothesline: (o, f) => <group position={o.p}><Clothesline a={[-1.5, 1.5, 0]} b={[1.5, 1.5, -0.4]} f={f} /></group>,
  poles: () => <Poles />,
  grass: () => <Meadow />,
  leaves: (_o, f) => <Motes f={f} />,
  jeepney: (o) => <group position={o.p}><Jeepney /></group>,
  townhouse: (o) => <group position={o.p} rotation={[0, o.ry, 0]} scale={o.s}><TownHouse wall={o.p[0] < 0 ? '#e9c9a0' : '#a9cbd8'} roof={o.p[0] < 0 ? '#b3452f' : '#2f6f4f'} /></group>,
  car: (o) => <Vehicle p={o.p} c="#2f74c0" />,
  umbrella: (o) => <Umbrella p={o.p} c={o.p[0] < 0 ? '#e8456a' : '#f2b234'} />,
  boat: (o) => <Boat p={o.p} />,
  school: (o) => <group position={o.p} rotation={[0, o.ry, 0]} scale={o.s}><School /></group>,
  playground: (o) => <group position={o.p} rotation={[0, o.ry, 0]}><Playground /></group>,
  street: (o) => <group position={o.p}><Street /></group>,
  store: (o) => <group position={o.p} rotation={[0, o.ry, 0]}><Shop kind={Math.round(o.p[0] / 3.8) + 1} /></group>,
};
// ---------- per-place detail ----------
const Disc: React.FC<{x: number; z: number; w: number; d: number; c: string; y?: number; a?: number}> = ({x, z, w, d, c, y = 0.012, a = 0}) => { const m = React.useMemo(() => toon(c), [c]); return <Mesh g={G.circ} m={m} p={[x, y, z]} r={[-Math.PI / 2, 0, a]} s={[w, d, 1]} shadow={false} />; };
const Flat: React.FC<{x: number; z: number; w: number; d: number; c: string}> = ({x, z, w, d, c}) => <B p={[x, 0.012, z]} s={[w, 0.012, d]} c={c} />;
const Planter: React.FC<{p: V3; seed: number; tree?: boolean}> = ({p, seed, tree}) => <group position={p}><B p={[0, 0.22, 0]} s={[0.8, 0.44, 0.8]} c="#8d8780" /><B p={[0, 0.45, 0]} s={[0.9, 0.08, 0.9]} c="#c4beb4" />
  {tree ? <><Stick a={[0, 0.4, 0]} b={[0, 1.8, 0]} r={0.08} m={M.bark} /><Leaves seed={seed} n={130} c={[0, 2.25, 0]} rad={[0.8, 0.65, 0.8]} s={0.3} /></> : <Leaves seed={seed} n={45} c={[0, 0.62, 0]} rad={[0.4, 0.22, 0.4]} s={0.22} />}</group>;
const Lamp: React.FC<{p: V3}> = ({p}) => <group position={p}><Stick a={[0, 0, 0]} b={[0, 2.6, 0]} r={0.05} m={M.wire} /><Mesh g={G.ico} m={glowM} p={[0, 2.72, 0]} s={[0.28, 0.34, 0.28]} shadow={false} /><B p={[0, 2.95, 0]} s={[0.4, 0.06, 0.4]} c="#33261f" /></group>;
const Banderitas: React.FC<{z: number; y: number}> = ({z, y}) => <group>{Array.from({length: 44}, (_, i) => { const x = -9 + i * 0.42, sag = y - Math.sin(((i % 11) / 11) * Math.PI) * 0.3;
  return <group key={i}><B p={[x, sag - 0.13, z]} s={[0.22, 0.24, 0.015]} c={['#e8456a', '#ffd23f', '#2e8fc4', '#3fae5a', '#f4ead6'][i % 5]} /><Stick a={[x - 0.21, sag, z]} b={[x + 0.21, sag, z]} r={0.006} m={M.wire} /></group>; })}</group>;
const Decor = () => { const r = rng(909), g = SCENE.ground, scatter = (n: number) => Array.from({length: n}, () => ({x: (r() - 0.5) * 16, z: r() * 12 - 7, q: r()}));
  if (g === 'yard') return <group>
    <Flat x={0} z={-6} w={2.4} d={8} c="#a8503c" />{[-1.2, 1.2].map((x) => <Flat key={x} x={x} z={-6} w={0.12} d={8} c="#f4ead6" />)}
    {[[-4.2, -1.5], [4.2, -1.5]].map(([x, z]) => <group key={x}><Flat x={x} z={z} w={3.4} d={4.4} c="#5f8f52" /><Flat x={x} z={z} w={3.1} d={0.08} c="#f4ead6" /><Disc x={x} z={z} w={1.4} d={1.4} c="#d8a04a" y={0.022} /></group>)}
    {[0, 1, 2, 3, 4].map((i) => <group key={i}><Flat x={2} z={1.6 - i * 0.55} w={0.5} d={0.5} c={['#e8456a', '#ffd23f', '#2e8fc4'][i % 3]} /></group>)}
    {[-7, -5.6, -4.2, 4.2, 5.6, 7].map((x, i) => <Planter key={x} p={[x, 0, -8]} seed={820 + i} tree={i % 2 === 0} />)}
    {[[-2.3, -2.4, '#2e8fc4'], [-2.7, -2.2, '#e8456a'], [3, -2.6, '#3fae5a']].map(([x, z, c]) => <group key={String(x)}><B p={[x as number, 0.2, z as number]} s={[0.3, 0.38, 0.18]} c={c as string} /><B p={[x as number, 0.32, (z as number) + 0.1]} s={[0.22, 0.1, 0.03]} c="#f4ead6" /></group>)}
    {Array.from({length: 46}, (_, i) => { const x = -9 + i * 0.4; return Math.abs(x) < 1.4 ? null : <Stick key={i} a={[x, 0, -7]} b={[x, 0.75, -7]} r={0.025} m={M.wire} />; })}
    {[-1.4, 1.4].map((x) => <B key={x} p={[x, 0.7, -7]} s={[0.32, 1.4, 0.32]} c="#c9a35a" />)}<Banderitas z={-6.9} y={1.75} /></group>;
  if (g === 'lawn') return <group>
    {Array.from({length: 26}, (_, i) => <Disc key={i} x={Math.sin(i * 0.33) * 1.1} z={4 - i * 0.42} w={1.5} d={0.9} c={i % 2 ? '#cdb184' : '#c4a676'} y={0.014 + (i % 3) * 0.002} />)}
    <Disc x={4.6} z={-1.4} w={4.2} d={3} c="#8d8780" y={0.02} /><mesh material={puddleM} position={[4.6, 0.035, -1.4]} rotation={[-Math.PI / 2, 0, 0]} scale={[3.8, 2.6, 1]} geometry={G.circ} />
    {scatter(14).map((o, i) => <Disc key={'lp' + i} x={4.6 + (o.q - 0.5) * 3} z={-1.4 + (o.x / 16) * 2} w={0.25} d={0.22} c="#4f9a3c" y={0.045} />)}
    {scatter(260).map((o, i) => Math.abs(o.x) < 1.6 ? null : <Mesh key={i} g={G.ico} m={[M.red, M.sand, M.rice][i % 3]} p={[o.x, 0.09, o.z]} s={[0.07, 0.05, 0.07]} shadow={false} />)}
    <Flat x={-3.4} z={0.2} w={1.6} d={1.2} c="#c8432a" />{[-0.4, 0, 0.4].map((o) => <Flat key={o} x={-3.4 + o} z={0.2} w={0.08} d={1.22} c="#f4ead6" />)}<Jar p={[-3.7, 0.02, 0]} s={0.45} />
    <Lamp p={[-2.2, 0, -4.6]} /><Lamp p={[3.6, 0, -4.8]} /><Lamp p={[-6, 0, -3]} /><Banderitas z={-8.8} y={3.6} /></group>;
  if (g === 'city') return <group>
    {Array.from({length: 9}, (_, i) => <Flat key={i} x={-1.8 + i * 0.45} z={-5.6} w={0.24} d={3} c="#f4f1ea" />)}
    {[-6.4, -4.4, 4.4, 6.4].map((x, i) => <Planter key={x} p={[x, 0, -3.1]} seed={840 + i} tree />)}
    {[-2.8, 2.6].map((x) => <Lamp key={x} p={[x, 0, -3.4]} />)}
    <Stick a={[1.9, 0, -3.7]} b={[1.9, 2.4, -3.7]} r={0.05} m={M.wire} /><B p={[1.9, 2.6, -3.7]} s={[0.26, 0.66, 0.2]} c="#222228" />
    {['#e0483a', '#f2c230', '#3fc86a'].map((c, i) => <Disc key={c} x={0} z={0} w={0} d={0} c={c} y={i} />)}
    {['#e0483a', '#f2c230', '#3fc86a'].map((c, i) => <B key={c} p={[1.9, 2.8 - i * 0.2, -3.58]} s={[0.13, 0.13, 0.04]} c={c} />)}
    {[[-3.6, -2.2], [3.7, -2]].map(([x, z]) => <group key={x}><B p={[x, 0.36, z]} s={[0.42, 0.72, 0.42]} c="#3f7d5a" /><B p={[x, 0.76, z]} s={[0.48, 0.08, 0.48]} c="#2c5a40" /></group>)}
    {[[2.6, -0.4], [-2.6, 0.8], [0.9, -2.6]].map(([x, z]) => <group key={x}><Disc x={x} z={z} w={0.7} d={0.7} c="#5c5a5c" /><Disc x={x} z={z} w={0.54} d={0.54} c="#7d7a78" y={0.018} /></group>)}
    {[[-3.2, 0.6], [3.2, 0.8], [-3.4, 2.6], [3.4, 2.8]].map(([x, z], i) => <Planter key={x * 10 + z} p={[x, 0, z]} seed={870 + i} />)}<Bench p={[3.1, 0, -1]} />
    <Flat x={-4.4} z={0} w={0.3} d={9} c="#e8c23a" /><Flat x={4.4} z={0} w={0.3} d={9} c="#e8c23a" />
    <Banderitas z={-7.6} y={3.7} /></group>;
  if (g === 'sand') return <group>
    {scatter(160).map((o, i) => <Mesh key={i} g={G.ico} m={[M.stone, M.wood, M.red, M.sand][i % 4]} p={[o.x, 0.02, o.z]} s={[0.05 + o.q * 0.09, 0.04, 0.05 + o.q * 0.07]} r={[0, o.q * 6, 0]} shadow={false} />)}
    {[[-5.5, -9], [-4.8, -9.6], [6.4, -8.6], [7.2, -9.4]].map(([x, z], i) => <Mesh key={x} g={G.ico} m={M.stone} p={[x, 0.3, z]} s={[1.3, 0.9, 1.1]} r={[0, i, 0.2]} />)}
    <group position={[2.4, 0, -1.8]}><B p={[0, 0.16, 0]} s={[0.8, 0.32, 0.6]} c="#d8b978" />{[-0.34, 0.34].map((x) => [-0.24, 0.24].map((z) => <group key={x + ':' + z}><Stick a={[x, 0, z]} b={[x, 0.55, z]} r={0.11} m={M.sand} /></group>))}<Stick a={[0, 0.3, 0]} b={[0, 0.85, 0]} r={0.012} m={M.wood} /><B p={[0.13, 0.78, 0]} s={[0.24, 0.15, 0.01]} c="#e8456a" /></group>
    <Mesh g={G.ico} m={M.red} p={[-2.2, 0.2, -1.4]} s={[0.4, 0.4, 0.4]} />
    <Kubo p={[-6.4, 0, -7]} ry={0.5} seed={44} />{[3.4, 4.6, 5.8].map((x) => <Stick key={x} a={[x, 0, -7]} b={[x, 1.2, -7]} r={0.05} m={M.wood} />)}
    {Array.from({length: 40}, (_, i) => <Disc key={'w' + i} x={-12 + i * 0.62} z={-13.1 + Math.sin(i * 1.7) * 0.18} w={0.9} d={0.35} c="#f6fbff" y={0.04} />)}</group>;
  return <group>
    <group position={[-3, 0, 0.3]} rotation={[0, 0.5, 0]}><B p={[0, 0.55, 0]} s={[1.3, 0.1, 0.8]} c="#7a4a28" />{[-0.55, 0.55].map((x) => <B key={x} p={[x, 0.27, 0]} s={[0.1, 0.55, 0.7]} c="#5a3a22" />)}
      {Array.from({length: 14}, (_, i) => <Mesh key={i} g={G.ico} m={[M.red, M.rice, M.sand][i % 3]} p={[-0.5 + (i % 7) * 0.17, 0.68, i < 7 ? -0.18 : 0.18]} s={[0.17, 0.16, 0.17]} />)}</group>
    <Planter p={[3, 0, 0.6]} seed={863} /><Planter p={[-3.2, 0, 2.2]} seed={864} /><Bench p={[3.2, 0, 2]} />
    <Banderitas z={-4} y={3.3} /><Banderitas z={-7.6} y={3.6} />
    <Planter p={[-4.6, 0, -3]} seed={860} tree /><Planter p={[4.8, 0, -3.2]} seed={861} tree /><Planter p={[-2.4, 0, -8]} seed={862} />
    {scatter(120).map((o, i) => <Mesh key={i} g={G.ico} m={M.stone} p={[o.x, 0.02, o.z]} s={[0.06 + o.q * 0.1, 0.05, 0.07]} r={[0, o.q * 6, 0]} shadow={false} />)}
    <Cart p={[4.2, 0, -1.6]} ry={2.4} /><Jar p={[-3.4, 0, -2]} s={0.8} /><Chicken p={[-2.4, 0, 0.4]} ry={0.5} c="#b85a2a" f={0} k={1} /><Flat x={0} z={-3.6} w={20} d={0.25} c="#8d8780" /></group>;
};
const JOURNEY = !!(SCENE as any).journey;
const Ride = ({f}: {f: number}) => { const x = rideX(f - 90);
  return <group position={[x, 0, RIDE_Z]}><Vehicle2D kind="tricycle" roll={wheelRoll(x)} door={rideDoor(f - 90)} /></group>; };
const dustM = new THREE.MeshBasicMaterial({color: '#f0e2c4', transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false});
const Dust = ({f}: {f: number}) => <group>{dustAt(f).map(([x, z, t], i) => <group key={i} position={[x, 0.06, z + 0.08]}>
  {[-3, -2, -1, 1, 2, 3].map((k) => { const s = 0.09 * Math.max(0, 1 - t / 12) * (1 + 0.15 * Math.abs(k));
    return <mesh key={k} material={dustM} position={[k * (0.08 + t * 0.02), t * 0.012 * (4 - Math.abs(k)), 0]} scale={s}><circleGeometry args={[1, 14]} /></mesh>; })}</group>)}</group>;
const Parade = ({f}: {f: number}) => { const v = paradeAt(f);
  return <group><group key={v.kind} position={[v.x, v.y, -2]}><Vehicle2D kind={v.kind} roll={wheelRoll(v.x)} door={v.door} /></group><Dust f={f} /></group>; };
export const SetBefore: React.FC<P> = ({f}) => {
  const i = Number(shotAt(f).name.slice(1)), kind = (SCENE.beats[i] as any).set as string;
  const interior = INTERIOR_SETS.has(kind);
  const items = (SCENE.items as Item[]).filter((it) => interior ? false
    : kind.startsWith('tindahan') || kind === 'construction' || kind === 'palengke'
      ? ['grass', 'flowers'].includes(it.type)
      : true);
  return (<group>
  <Fog /><Soft /><mesh geometry={G.sky} material={skyM} />
  <Ground />{!interior && <Far />}
  {items.map((it, j) => <React.Fragment key={j}>{ITEMS[it.type]?.({p: [0, 0, 0], ry: 0, s: 1, ...it} as Required<Item>, f)}</React.Fragment>)}
  <Backdrop kind={kind} />
</group>); };
export const SetAfter: React.FC<P> = ({f}) => <Props f={f} />;

// ---------------- captions: short 2-4 word phrase cards, Anton, yellow active word ----------------
// Full narration text (captions.ts, timed to existing Pedro word timings).
// Whole card shown at once on ONE line, auto-sized to fit safe width — no
// word-by-word build, no awkward line splits, no layout shift.
let fontReady = false;
const useFont = () => {
  const [h] = React.useState(() => (fontReady ? null : delayRender('caption font')));
  React.useEffect(() => { if (!h) return; const ff = new FontFace('CapFont', `url(${staticFile('fonts/Anton-Regular.ttf')})`);
    ff.load().then((x) => { (document as any).fonts.add(x); fontReady = true; continueRender(h); }).catch(() => continueRender(h)); }, [h]);
};
export const Caption: React.FC<{f: number; width: number; height: number}> = ({f, width, height}) => {
  useFont();
  const t = f / 30; let ci = -1;
  for (let i = 0; i < CAP_CARDS.length; i++) if (CAP_WORDS[CAP_CARDS[i][0]][1] <= t + 0.02) ci = i;
  if (ci < 0) return null;
  const [a, b] = CAP_CARDS[ci], end = CAP_WORDS[b][2] + 0.45, next = CAP_CARDS[ci + 1] ? CAP_WORDS[CAP_CARDS[ci + 1][0]][1] : 1e9;
  if (t > Math.min(end, next)) return null;
  const k = width / 1080, words = CAP_WORDS.slice(a, b + 1), split = stage(f).call === 'split';
  const chars = words.map((w) => w[0]).join(' ').length;
  // Anton avg glyph ~0.46em + stroke; fit inside 88% of frame width, cap size for short cards.
  const fontSize = Math.min(118 * k, (width * 0.88) / (chars * 0.5));
  return <div style={{position: 'absolute', left: 0, right: 0, top: height * (split ? 0.5 : 0.78), transform: 'translateY(-50%)',
    display: 'flex', justifyContent: 'center', alignItems: 'baseline', flexWrap: 'nowrap', whiteSpace: 'nowrap',
    padding: `0 ${40 * k}px`, lineHeight: 1.05}}>
    {words.map((w, i) => {
      const act = t + 0.02 >= w[1] && (i === words.length - 1 || t + 0.02 < words[i + 1][1]);
      return <span key={i} style={{margin: `0 ${9 * k}px`, fontFamily: 'CapFont, Impact, "Arial Black", sans-serif', fontSize,
        color: act ? '#ffe14a' : '#ffffff', WebkitTextStroke: `${Math.max(6 * k, fontSize * 0.16)}px #000`, paintOrder: 'stroke fill',
        textShadow: `0 ${6 * k}px 0 rgba(0,0,0,.85)`, letterSpacing: 1 * k}}>{w[0]}</span>; })}
  </div>;
};
