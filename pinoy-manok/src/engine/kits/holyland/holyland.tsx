// ENGINE kit "holyland": an ancient Middle-East world for the flat-character / 3D-toon look (David at Goliath).
//   Outside: sky with painted clouds, sand + dry-grass ground, rolling hills (olive / sand), olive trees, rocks, bushes,
//            a hill town of flat-roofed stone houses (Bethlehem), army tents, a stream with smooth stones, army cut-out rows.
//   Inside:  royal tent (striped cloth walls, rug, throne, armour stand).
//   Props:   shepherd staff, sling (spinning), stones, spear, round shield, bread bundle, dropped helmet; animal + effect cards.
// Sizes in metres for the short-legged cast (adult head top ~1.35 m, David ~1.0 m, Goliath ~2.45 m).
import React from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import * as P from './paint';
export type V3 = [number, number, number];

const MC = new Map<string, THREE.Material>();
const mat = (k: string, f: () => THREE.Material) => { let m = MC.get(k); if (!m) { m = f(); MC.set(k, m); } return m; };
export const toon = (k: string, o: THREE.MeshToonMaterialParameters) => mat(k, () => lookToon({side: THREE.DoubleSide, ...o}));
export const basic = (k: string, o: THREE.MeshBasicMaterialParameters) => mat(k, () => new THREE.MeshBasicMaterial({side: THREE.DoubleSide, ...o}));
const texRep = (t: THREE.Texture, x: number, y: number) => { const c = t.clone(); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(x, y); c.needsUpdate = true; return c; };
const tm = (k: string, t: () => THREE.Texture, x: number, y: number, color = '#ffffff') => toon(`${k}:${x}:${y}:${color}`, {map: texRep(t(), x, y), color});
export const col = (c: string) => toon('c' + c, {color: c});
const G = {box: new THREE.BoxGeometry(1, 1, 1), cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 14), plane: new THREE.PlaneGeometry(1, 1), sph: new THREE.SphereGeometry(0.5, 20, 14), hill: new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), circ: new THREE.CircleGeometry(0.5, 32), cone: new THREE.ConeGeometry(0.5, 1, 16)};
export const Box: React.FC<{p: V3; s: V3; m: THREE.Material; r?: V3; shadow?: boolean}> = ({p, s, m, r, shadow}) => <mesh geometry={G.box} material={m} position={p} scale={s} rotation={r ?? [0, 0, 0]} castShadow={shadow} receiveShadow />;
export const Pole: React.FC<{a: V3; b: V3; r: number; m: THREE.Material}> = ({a, b, r, m}) => {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(); if (L < 1e-5) return null; const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return <mesh geometry={G.cyl} material={m} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={q} scale={[r * 2, L, r * 2]} castShadow />;
};
export const yawTo = (p: V3, cam: THREE.Vector3) => Math.atan2(cam.x - p[0], cam.z - p[2]);
/** camera-facing card (optionally mirrored, rotated in its plane, anchored at the bottom edge) */
export const Card: React.FC<{p: V3; w: number; h: number; t: THREE.Texture; cam: THREE.Vector3; k?: number; flip?: boolean; rot?: number; op?: number; bottom?: boolean; add?: boolean}> = ({p, w, h, t, cam, k = 1, flip, rot = 0, op = 1, bottom, add}) => {
  if (k <= 0.001 || op <= 0.01) return null;
  const o = Math.round(op * 20) / 20;
  const m = basic('hcard' + t.uuid + o + (add ? 'a' : ''), {map: t, alphaTest: o < 1 || add ? 0 : 0.5, transparent: o < 1 || !!add, opacity: o, toneMapped: false, depthWrite: !(o < 1 || add), blending: add ? THREE.AdditiveBlending : THREE.NormalBlending});
  return <group position={p} rotation={[0, yawTo(p, cam), 0]}><group rotation={[0, 0, rot]} position={[0, bottom ? h * k / 2 : 0, 0]}><mesh geometry={G.plane} material={m} scale={[w * k * (flip ? -1 : 1), h * k, 1]} /></group></group>;
};
export const Glow: React.FC<{p: V3; s: number; col?: string; op?: number}> = ({p, s, col: c = '255,236,180', op = 1}) => {
  if (op <= 0.01) return null;
  const o = Math.round(op * 20) / 20, m = mat('hglowS' + c + o, () => new THREE.SpriteMaterial({map: P.glow(c), transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false})) as THREE.SpriteMaterial;
  return <sprite material={m} position={p} scale={[s, s, 1]} />;
};

// ---------------- world ----------------
/** sky dome around the camera; tint multiplies (dusk / evening) */
export const Sky: React.FC<{at: V3; tint?: string}> = ({at, tint = '#ffffff'}) => {
  const t = P.skyTex('#3f7ccc', '#8cbce6', '#f0e6cc');
  return <mesh position={at} scale={[140, 140, 140]} material={basic('hsky' + tint, {map: t, side: THREE.BackSide, toneMapped: false, fog: false, color: tint})}><sphereGeometry args={[1, 32, 16]} /></mesh>;
};
export const Ground: React.FC<{at: V3; size?: number; kind?: 'sand' | 'grass'}> = ({at, size = 300, kind = 'grass'}) =>
  <mesh geometry={G.plane} material={kind === 'sand' ? tm('hsand', () => P.sand(), size / 2.5, size / 2.5) : tm('hgrass', () => P.dryGrass(), size / 2.5, size / 2.5)} rotation={[-Math.PI / 2, 0, 0]} position={[at[0], 0, at[2]]} scale={[size, size, 1]} receiveShadow />;
export const Patch: React.FC<{p: V3; w: number; d: number; kind?: 'sand' | 'grass'; ry?: number}> = ({p, w, d, kind = 'sand', ry = 0}) =>
  <mesh geometry={G.circ} material={kind === 'sand' ? tm('hsandp', () => P.sand('#d6c094'), w / 5, d / 5) : tm('hgrassp', () => P.dryGrass('#8f9a50'), w / 5, d / 5)} rotation={[-Math.PI / 2, 0, ry]} position={[p[0], 0.006 + p[1], p[2]]} scale={[w, d, 1]} receiveShadow />;
/** rolling hill: half ellipsoid (w, h, d), olive or sand */
export const Hill: React.FC<{p: V3; s: V3; c?: string; kind?: 'sand' | 'grass'}> = ({p, s, c = '#ffffff', kind = 'grass'}) =>
  <mesh geometry={G.hill} material={kind === 'sand' ? tm('hhs' + c, () => P.sand('#c8b080'), 6, 2, c) : tm('hhg' + c, () => P.dryGrass('#9a9a58'), 6, 2, c)} position={p} scale={s} receiveShadow />;
export const OliveTree: React.FC<{p: V3; s?: number; ry?: number}> = ({p, s = 1, ry = 0}) => (<group position={p} scale={[s, s, s]} rotation={[0, ry, 0]}>
  <Pole a={[0, 0, 0]} b={[0.15, 1.1, 0]} r={0.12} m={col('#6a523a')} /><Pole a={[0.15, 1.0, 0]} b={[-0.35, 1.6, 0.1]} r={0.07} m={col('#6a523a')} /><Pole a={[0.15, 1.0, 0]} b={[0.6, 1.55, -0.1]} r={0.07} m={col('#6a523a')} />
  {([[0, 1.85, 0, 1.0], [-0.55, 1.65, 0.2, 0.7], [0.65, 1.7, -0.1, 0.75], [0.1, 2.25, -0.1, 0.7], [-0.2, 1.6, -0.4, 0.6]] as number[][]).map(([x, y, z, r], i) =>
    <mesh key={i} geometry={G.sph} material={col(i % 2 ? '#7d8a56' : '#8c9a62')} position={[x, y, z]} scale={[r * 1.3, r * 0.9, r * 1.2]} castShadow />)}
</group>);
export const Rock: React.FC<{p: V3; s: V3; c?: string; ry?: number}> = ({p, s, c = '#b4a88e', ry = 0}) => <mesh geometry={G.sph} material={col(c)} position={p} scale={s} rotation={[0, ry, 0.1]} castShadow receiveShadow />;
export const Bush: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => (<group position={p} scale={[s, s, s]}>
  {[[0, 0.22, 0, 0.5], [0.3, 0.16, 0.1, 0.36], [-0.28, 0.15, 0.05, 0.34]].map(([x, y, z, r], i) => <mesh key={i} geometry={G.sph} material={col(i ? '#7a8a4a' : '#6f7e44')} position={[x, y, z]} scale={[r, r * 0.8, r]} castShadow />)}
</group>);
/** flat-roofed stone house (Bethlehem) */
export const House: React.FC<{p: V3; s?: V3; ry?: number; c?: string}> = ({p, s = [2.4, 1.8, 2], ry = 0, c = '#e2d2ae'}) => (<group position={p} rotation={[0, ry, 0]}>
  <Box p={[0, s[1] / 2, 0]} s={s} m={tm('hhouse' + c, P.stoneWall, s[0] / 1.5, s[1] / 1.5, c)} shadow />
  <Box p={[0, s[1] + 0.06, 0]} s={[s[0] + 0.15, 0.12, s[2] + 0.15]} m={col('#c8b48c')} />
  <mesh geometry={G.plane} material={col('#5a3a24')} position={[-s[0] * 0.2, 0.55, s[2] / 2 + 0.01]} scale={[0.5, 1.1, 1]} />
  <mesh geometry={G.plane} material={col('#4a3a3a')} position={[s[0] * 0.25, s[1] * 0.65, s[2] / 2 + 0.01]} scale={[0.35, 0.3, 1]} />
</group>);
/** army tent: ridge tent (triangular prism) with striped cloth */
export const Tent: React.FC<{p: V3; ry?: number; s?: number; a?: string; b?: string}> = ({p, ry = 0, s = 1, a = '#e8dcc0', b = '#a8643a'}) => {
  const geo = React.useMemo(() => { const g = new THREE.CylinderGeometry(1, 1, 1, 3, 1); g.rotateZ(Math.PI / 2); g.rotateX(Math.PI / 6); return g; }, []);
  return (<group position={p} rotation={[0, ry, 0]} scale={[s, s, s]}>
    <mesh geometry={geo} material={tm('htent' + a + b, () => P.tentCloth(a, b), 3, 1)} position={[0, 0.62, 0]} scale={[2.6, 1.25, 1.25]} castShadow receiveShadow />
    <mesh geometry={G.plane} material={col('#3a2a20')} position={[1.31, 0.45, 0]} rotation={[0, Math.PI / 2, 0]} scale={[0.7, 0.85, 1]} />
    <Pole a={[1.35, 0, 0]} b={[1.35, 1.35, 0]} r={0.03} m={col('#6a4a2a')} /><Pole a={[-1.35, 0, 0]} b={[-1.35, 1.35, 0]} r={0.03} m={col('#6a4a2a')} />
  </group>);
};
export const Campfire: React.FC<{p: V3; f: number; cam: THREE.Vector3}> = ({p, f, cam}) => (<group position={p}>
  {[0, 1.2, 2.4, 3.6, 4.8].map((a, i) => <Rock key={i} p={[Math.cos(a) * 0.32, 0.06, Math.sin(a) * 0.32]} s={[0.16, 0.1, 0.14]} c="#8a8070" />)}
  <Pole a={[-0.25, 0.03, 0]} b={[0.25, 0.12, 0.05]} r={0.04} m={col('#5a3a22')} /><Pole a={[0, 0.03, -0.25]} b={[0.05, 0.12, 0.25]} r={0.04} m={col('#5a3a22')} />
  <mesh geometry={G.cone} material={basic('hfire', {color: '#ffb040', toneMapped: false})} position={[0, 0.3 + 0.02 * Math.sin(f * 0.7), 0]} scale={[0.32, 0.45 + 0.06 * Math.sin(f * 0.9), 0.32]} />
  <mesh geometry={G.cone} material={basic('hfire2', {color: '#fff0a0', toneMapped: false})} position={[0, 0.25, 0]} scale={[0.16, 0.28 + 0.05 * Math.sin(f * 1.3), 0.16]} />
  <Glow p={[0, 0.4, 0]} s={1.6} col="255,180,90" op={0.6} />
  {void cam}
</group>);
/** stream running along z (centre x, width w, from z0 to z1) with smooth stones on its bed and banks */
export const Stream: React.FC<{x: number; w: number; z0: number; z1: number; seed?: number}> = ({x, w, z0, z1}) => (<group>
  <mesh geometry={G.plane} material={tm('hwater', P.water, w / 2, (z1 - z0) / 3)} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.02, (z0 + z1) / 2]} scale={[w, z1 - z0, 1]} />
  {[-1, 1].map((s) => <mesh key={s} geometry={G.plane} material={tm('hbank', () => P.sand('#c2aa7e'), 1, (z1 - z0) / 3)} rotation={[-Math.PI / 2, 0, 0]} position={[x + s * (w / 2 + 0.35), 0.012, (z0 + z1) / 2]} scale={[0.8, z1 - z0, 1]} />)}
  {Array.from({length: 26}, (_, i) => { const z = z0 + 0.5 + i * (z1 - z0 - 1) / 25, s = i % 2 ? 1 : -1, xx = x + s * (w / 2 + 0.2 + (i % 3) * 0.18);
    return <Rock key={i} p={[xx, 0.05, z]} s={[0.22 + (i % 4) * 0.05, 0.1, 0.18]} c={i % 3 ? '#a89e8a' : '#bcb2a0'} ry={i} />; })}
</group>);
/** a smooth stone (hero prop) */
const INKM = new THREE.MeshBasicMaterial({color: '#241726', side: THREE.BackSide});
export const Stone: React.FC<{p: V3; r?: number; glint?: boolean}> = ({p, r = 0.06, glint}) => (<group position={p}>
  <mesh geometry={G.sph} material={INKM} scale={[r * 2.55, r * 1.95, r * 2.25]} />
  <mesh geometry={G.sph} material={col('#9c9282')} scale={[r * 2.2, r * 1.6, r * 1.9]} castShadow />
  {glint && <mesh geometry={G.sph} material={basic('hglint', {color: '#ffffff', toneMapped: false})} position={[-r * 0.4, r * 0.45, r * 0.6]} scale={[r * 0.5, r * 0.3, r * 0.3]} />}
</group>);
/** shepherd's staff (crook) standing at the hand: bottom on the ground at (x, z) */
export const Staff: React.FC<{hand: V3; h?: number; lean?: number}> = ({hand, h = 1.25, lean = 0}) => {
  const top: V3 = [hand[0] + lean, h, hand[2]], m = col('#7a5232');
  return (<group><Pole a={[hand[0] - lean * 0.3, 0, hand[2]]} b={top} r={0.022} m={m} />
    <mesh position={[top[0] + 0.09, top[1], top[2]]} rotation={[0, 0, 0]} material={m}><torusGeometry args={[0.09, 0.022, 8, 16, Math.PI * 1.1]} /></mesh></group>);
};
/** Goliath's spear held upright in the hand */
export const Spear: React.FC<{hand: V3; s?: number; tilt?: number}> = ({hand, s = 1, tilt = 0}) => {
  const a: V3 = [hand[0] - 0.9 * s * Math.sin(tilt), hand[1] - 0.9 * s * Math.cos(tilt), hand[2]], b: V3 = [hand[0] + 1.7 * s * Math.sin(tilt), hand[1] + 1.7 * s * Math.cos(tilt), hand[2]];
  return (<group><Pole a={a} b={b} r={0.035 * s} m={col('#6a4a2a')} />
    <mesh geometry={G.cone} material={col('#b8b8b0')} position={[b[0] + 0.15 * s * Math.sin(tilt), b[1] + 0.15 * s * Math.cos(tilt), b[2]]} rotation={[0, 0, -tilt]} scale={[0.12 * s, 0.34 * s, 0.05 * s]} /></group>);
};
export const Shield: React.FC<{p: V3; r?: number; cam: THREE.Vector3; c?: string}> = ({p, r = 0.45, cam, c = '#c48a3a'}) => (<group position={p} rotation={[0, yawTo(p, cam), 0]}>
  <mesh geometry={new THREE.CylinderGeometry(1, 1, 0.06, 28)} material={col(c)} rotation={[Math.PI / 2, 0, 0]} scale={[r, 1, r]} castShadow />
  <mesh geometry={new THREE.CylinderGeometry(1, 1, 0.07, 28)} material={col('#8a5a22')} rotation={[Math.PI / 2, 0, 0]} scale={[r * 0.28, 1, r * 0.28]} position={[0, 0, 0.01]} />
  <mesh rotation={[0, 0, 0]} material={col('#8a5a22')} position={[0, 0, 0.035]}><torusGeometry args={[r * 0.75, 0.018, 6, 30]} /></mesh>
</group>);
/** the sling: cord from the hand to a pouch circling above the hand (spin 0..1 = speed), or hanging */
export const Sling: React.FC<{hand: V3; f: number; spin: number; cam: THREE.Vector3; stone?: boolean}> = ({hand, f, spin, cam, stone = true}) => {
  const yaw = yawTo(hand, cam), r = 0.32, a = f * 0.9 * spin;
  const right = [Math.cos(yaw), -Math.sin(yaw)];
  const c: V3 = [hand[0], hand[1] + (spin > 0.05 ? 0.28 : 0), hand[2]];
  const pouch: V3 = spin > 0.05 ? [c[0] + right[0] * Math.cos(a) * r, c[1] + Math.sin(a) * r * 0.55, c[2] + right[1] * Math.cos(a) * r] : [hand[0], hand[1] - 0.3, hand[2] + 0.02];
  return (<group>
    <Pole a={hand} b={pouch} r={0.006} m={col('#5a3a22')} />
    <mesh geometry={G.sph} material={col('#7a4a24')} position={pouch} scale={[0.07, 0.05, 0.07]} />
    {stone && <Stone p={[pouch[0], pouch[1] + 0.015, pouch[2]]} r={0.025} />}
    {spin > 0.3 && <Card p={c} w={r * 2.3} h={r * 1.3} t={P.ringTex()} cam={cam} rot={a} op={0.85} />}
  </group>);
};
export const Bread: React.FC<{hand: V3; cam: THREE.Vector3}> = ({hand, cam}) => <Card p={[hand[0], hand[1] - 0.12, hand[2] + 0.02]} w={0.36} h={0.29} t={P.breadTex()} cam={cam} />;
/** a soldier block cut-out (background army) standing on the ground at p, facing the camera */
export const Army: React.FC<{p: V3; w: number; side: 'isra' | 'phil'; cam: THREE.Vector3; seed?: number; flip?: boolean; dy?: number}> = ({p, w, side, cam, seed = 1, flip, dy = 0}) =>
  <Card p={[p[0], p[1] + dy, p[2]]} w={w} h={w * 640 / 2048} t={P.armyTex(side, seed)} cam={cam} flip={flip} bottom />;

// ---------------- royal tent interior (centre c, open toward +z) ----------------
export const RoyalTent: React.FC<{c: V3}> = ({c}) => {
  const W = 8, D = 6, H = 3.2, cl = tm('hroyal', () => P.tentCloth('#e8d8b4', '#8a2e3a'), 6, 1);
  return (<group position={c}>
    <Box p={[0, H / 2, -D / 2]} s={[W, H, 0.06]} m={cl} /><Box p={[-W / 2, H / 2, 0]} s={[0.06, H, D]} m={cl} /><Box p={[W / 2, H / 2, 0]} s={[0.06, H, D]} m={cl} />
    <mesh geometry={G.plane} material={tm('hroof', () => P.tentCloth('#e0cca4', '#b8643a'), 4, 1)} position={[0, H + 0.4, -0.2]} rotation={[-Math.PI / 2 + 0.12, 0, 0]} scale={[W + 0.4, D + 1, 1]} />
    <mesh geometry={G.plane} material={tm('hfloor', () => P.sand('#b89c70'), 3, 3)} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]} scale={[W, D + 2, 1]} receiveShadow />
    <mesh geometry={G.plane} material={toon('hrug', {map: P.rug()})} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -0.4]} scale={[3.4, 2.6, 1]} receiveShadow />
    {/* throne */}
    <Box p={[0, 0.3, -2.4]} s={[1.0, 0.6, 0.7]} m={col('#8a5a2e')} shadow /><Box p={[0, 1.0, -2.72]} s={[1.0, 1.4, 0.12]} m={col('#7a4a26')} shadow />
    <Box p={[0, 0.64, -2.35]} s={[0.9, 0.08, 0.6]} m={col('#7a2f5a')} />
    {[-0.5, 0.5].map((x) => <mesh key={x} geometry={G.sph} material={col('#e8b83a')} position={[x, 1.75, -2.7]} scale={[0.14, 0.14, 0.14]} />)}
    {/* oil lamps on stands */}
    {[-2.6, 2.6].map((x) => <group key={x}><Pole a={[x, 0, -2.2]} b={[x, 1.3, -2.2]} r={0.03} m={col('#8a6a3a')} /><mesh geometry={G.cyl} material={col('#c8a050')} position={[x, 1.35, -2.2]} scale={[0.22, 0.08, 0.22]} />
      <Glow p={[x, 1.5, -2.2]} s={0.9} col="255,200,120" op={0.75} /></group>)}
    {/* banners */}
    {[-1.9, 1.9].map((x) => <mesh key={x} geometry={G.plane} material={col('#2f5a7a')} position={[x, 2.0, -2.95]} scale={[0.7, 1.6, 1]} />)}
  </group>);
};
/** armour stand with Saul's armour + helmet (before David tries it) */
export const ArmorStand: React.FC<{p: V3; on?: boolean}> = ({p, on = true}) => (<group position={p}>
  <Pole a={[0, 0, 0]} b={[0, 1.3, 0]} r={0.03} m={col('#6a4a2a')} /><Pole a={[-0.3, 1.05, 0]} b={[0.3, 1.05, 0]} r={0.025} m={col('#6a4a2a')} />
  {on && <><mesh geometry={G.cyl} material={col('#c9a24a')} position={[0, 0.82, 0]} scale={[0.5, 0.5, 0.3]} castShadow /><mesh geometry={G.sph} material={col('#b98a44')} position={[0, 1.38, 0]} scale={[0.3, 0.26, 0.3]} castShadow /></>}
  <mesh geometry={G.cyl} material={col('#6a4a2a')} position={[0, 0.02, 0]} scale={[0.5, 0.04, 0.5]} />
</group>);
/** a helmet lying on the ground (dropped) */
export const GroundHelmet: React.FC<{p: V3; s?: number; c?: string; crest?: string}> = ({p, s = 1, c = '#b98a44', crest}) => (<group position={p} scale={[s, s, s]} rotation={[0.3, 0.5, 0.25]}>
  <mesh geometry={new THREE.SphereGeometry(0.5, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2)} material={col(c)} scale={[0.32, 0.3, 0.32]} castShadow />
  <mesh material={col('#8a5a22')} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.16, 0.02, 6, 24]} /></mesh>
  {crest && <mesh material={col(crest)} position={[0, 0.13, -0.02]} rotation={[0, Math.PI / 2, 0]} scale={[1, 1, 0.25]}><torusGeometry args={[0.1, 0.035, 6, 16, Math.PI]} /></mesh>}
</group>);
