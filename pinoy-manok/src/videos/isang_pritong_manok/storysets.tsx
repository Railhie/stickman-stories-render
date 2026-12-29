// Original set backdrops for Isang Pritong Manok Part 1 (quarantine only).
// Hapag-kainan, construction site, tindahan ng manok (whole chickens hanging,
// fully in frame), palengke, bayarin wall, pagod-na-uwi interior.
import React from 'react';
import * as THREE from 'three';
import {Sign} from './places';
type V3 = [number, number, number];
const box = new THREE.BoxGeometry(1, 1, 1), cyl = new THREE.CylinderGeometry(0.5, 0.5, 1, 14), ball = new THREE.SphereGeometry(0.5, 20, 14);
const cache = new Map<string, THREE.Material>();
const mat = (c: string) => cache.get(c) ?? (cache.set(c, new THREE.MeshStandardMaterial({color: c, roughness: 0.88})), cache.get(c)!);
const B = ({p, s, c, r}: {p: V3; s: V3; c: string; r?: V3}) => <mesh geometry={box} material={mat(c)} position={p} scale={s} rotation={r ?? [0, 0, 0]} castShadow receiveShadow />;
const C = ({p, s, c, r}: {p: V3; s: V3; c: string; r?: V3}) => <mesh geometry={cyl} material={mat(c)} position={p} scale={s} rotation={r ?? [0, 0, 0]} castShadow receiveShadow />;
const O = ({p, s, c, r}: {p: V3; s: V3; c: string; r?: V3}) => <mesh geometry={ball} material={mat(c)} position={p} scale={s} rotation={r ?? [0, 0, 0]} castShadow receiveShadow />;
const Stick = ({a, b, r, c}: {a: V3; b: V3; r: number; c: string}) => {
  const A = new THREE.Vector3(...a), Bv = new THREE.Vector3(...b), d = Bv.clone().sub(A);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  return <mesh geometry={cyl} material={mat(c)} position={A.add(Bv).multiplyScalar(0.5)} quaternion={q} scale={[r * 2, d.length(), r * 2]} castShadow />;
};
const range = (n: number) => Array.from({length: n}, (_, i) => i);

/** Whole roasted chicken on a platter — the hero prop, always fully visible. */
export const RoastChicken = ({p, s = 1}: {p: V3; s?: number}) => <group position={p} scale={s}>
  <C p={[0, 0.02, 0]} s={[0.95, 0.05, 0.72]} c="#f4f1ea" />
  <C p={[0, 0.06, 0]} s={[0.8, 0.04, 0.58]} c="#e2d8c4" />
  {range(9).map((i) => <O key={i} p={[Math.cos(i * 0.7) * 0.34, 0.09, Math.sin(i * 0.7) * 0.24]} s={[0.13, 0.05, 0.09]} c={i % 2 ? '#5c9a34' : '#d94f3a'} />)}
  <O p={[0, 0.3, 0]} s={[0.66, 0.5, 0.52]} c="#b85a1e" />
  <O p={[0, 0.42, 0.1]} s={[0.5, 0.34, 0.36]} c="#d07a2a" />
  <O p={[-0.3, 0.3, 0.05]} s={[0.2, 0.34, 0.3]} c="#9a4a16" r={[0, 0, 0.5]} />
  <O p={[0.3, 0.3, 0.05]} s={[0.2, 0.34, 0.3]} c="#9a4a16" r={[0, 0, -0.5]} />
  {[-1, 1].map((sg) => <group key={sg}>
    <O p={[sg * 0.17, 0.2, 0.26]} s={[0.2, 0.2, 0.24]} c="#c8662a" />
    <Stick a={[sg * 0.17, 0.2, 0.34]} b={[sg * 0.2, 0.34, 0.44]} r={0.028} c="#f4ead6" />
    <O p={[sg * 0.2, 0.36, 0.45]} s={[0.09, 0.09, 0.09]} c="#f4ead6" />
  </group>)}
  <O p={[0, 0.52, -0.08]} s={[0.24, 0.14, 0.2]} c="#8a3f1c" />
</group>;

/** Whole lechon/pritong manok hanging from a rod inside the tindahan. */
const HangingChicken = ({p, s = 1}: {p: V3; s?: number}) => <group position={p} scale={s}>
  <Stick a={[0, 0.62, 0]} b={[0, 0.34, 0]} r={0.014} c="#5a3a22" />
  <O p={[0, 0, 0]} s={[0.44, 0.62, 0.42]} c="#b85a1e" />
  <O p={[0, 0.08, 0.1]} s={[0.34, 0.46, 0.3]} c="#d07a2a" />
  <O p={[-0.22, 0.02, 0.04]} s={[0.13, 0.3, 0.22]} c="#9a4a16" r={[0, 0, 0.35]} />
  <O p={[0.22, 0.02, 0.04]} s={[0.13, 0.3, 0.22]} c="#9a4a16" r={[0, 0, -0.35]} />
  <O p={[0, 0.4, 0.02]} s={[0.2, 0.22, 0.2]} c="#c8662a" />
  <O p={[0, 0.53, 0.02]} s={[0.1, 0.12, 0.06]} c="#d0392f" />
  <mesh geometry={new THREE.ConeGeometry(0.06, 0.16, 10)} material={mat('#f2b234')} position={[0, 0.38, 0.16]} rotation={[Math.PI / 2, 0, 0]} castShadow />
  {[-1, 1].map((sg) => <group key={sg}>
    <Stick a={[sg * 0.1, -0.28, 0.05]} b={[sg * 0.13, -0.46, 0.08]} r={0.026} c="#c8662a" />
    <O p={[sg * 0.13, -0.48, 0.08]} s={[0.09, 0.06, 0.12]} c="#f2b234" />
  </group>)}
</group>;

const Bulbs = ({y, z, n = 9, w = 4.4}: {y: number; z: number; n?: number; w?: number}) => <group>
  {range(n).map((i) => { const x = -w / 2 + (i / (n - 1)) * w, sag = y - Math.sin((i / (n - 1)) * Math.PI) * 0.14;
    return <group key={i}><Stick a={[x - w / (n - 1) / 2, sag + 0.05, z]} b={[x + w / (n - 1) / 2, sag + 0.05, z]} r={0.008} c="#33261f" />
      <O p={[x, sag - 0.05, z]} s={[0.09, 0.12, 0.09]} c="#ffd98a" /></group>; })}
</group>;

const Tindahan = ({name, pasko}: {name: string; pasko?: boolean}) => <group>
  <B p={[0, 2.0, -3.55]} s={[7.6, 4.0, 0.35]} c="#e9a06a" />
  <B p={[0, 0.45, -3.35]} s={[7.6, 0.9, 0.1]} c="#b3452f" />
  <B p={[0, 1.95, -3.32]} s={[4.6, 2.3, 0.08]} c="#3a2418" />
  <B p={[0, 1.95, -3.26]} s={[4.3, 2.0, 0.04]} c="#5a3a22" />
  {[-2.85, 2.85].map((x) => <group key={x}>
    <B p={[x, 2.5, -3.3]} s={[1.15, 1.1, 0.08]} c="#f4ead6" /><B p={[x, 2.5, -3.24]} s={[0.95, 0.9, 0.04]} c="#35546e" />
    <B p={[x, 1.15, -3.3]} s={[1.15, 0.85, 0.08]} c="#7a4a28" />
    {range(4).map((i) => <C key={i} p={[x - 0.36 + i * 0.24, 1.68, -3.22]} s={[0.13, 0.24, 0.13]} c={['#e8456a', '#ffd23f', '#3fae5a', '#2e8fc4'][i]} />)}
  </group>)}
  {/* awning stripes */}
  {range(10).map((i) => <B key={i} p={[-2.7 + i * 0.6, 3.28, -2.95]} s={[0.6, 0.07, 1.15]} c={i % 2 ? '#f4ead6' : '#c8432a'} r={[0.38, 0, 0]} />)}
  <Sign p={[0, 3.66, -3.3]} w={2.9} h={0.52} text={name} bg="#a8321f" />
  {/* hanging whole chickens — rod + 3 birds, all inside the opening */}
  <Stick a={[-1.9, 2.62, -3.05]} b={[1.9, 2.62, -3.05]} r={0.025} c="#8d9096" />
  {[-0.92, 0, 0.92].map((x) => <HangingChicken key={x} p={[x, 1.92, -3.05]} s={0.98} />)}
  <Bulbs y={2.98} z={-2.95} />
  {/* counter + glass case */}
  <B p={[0, 0.52, -2.75]} s={[4.6, 1.04, 0.55]} c="#8a5a34" />
  <B p={[0, 1.08, -2.75]} s={[4.7, 0.08, 0.65]} c="#f4ead6" />
  {[-1.18, 1.18].map((x) => <group key={x}><RoastChicken p={[x, 1.12, -2.75]} s={0.62} /></group>)}
  {pasko && <group>
    {[-2.5, 2.5].map((x) => <group key={x} position={[x, 3.05, -2.9]}>
      {range(5).map((i) => { const a = i / 5 * Math.PI * 2 - Math.PI / 2;
        return <mesh key={i} geometry={new THREE.ConeGeometry(0.11, 0.42, 6)} material={mat(i % 2 ? '#ffd23f' : '#e8456a')}
          position={[Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0]} rotation={[0, 0, a - Math.PI / 2]} castShadow />; })}
      <O p={[0, 0, 0.03]} s={[0.2, 0.2, 0.08]} c="#fff3c4" />
      <Stick a={[0, 0.42, 0]} b={[0, 0.72, 0]} r={0.01} c="#33261f" />
    </group>)}
    {range(13).map((i) => <O key={i} p={[-2.4 + i * 0.4, 3.32 - Math.sin((i / 12) * Math.PI) * 0.16, -2.88]} s={[0.11, 0.11, 0.06]} c={['#3fae5a', '#e8456a', '#ffd23f'][i % 3]} />)}
  </group>}
</group>;

const Hapag = ({manok}: {manok?: boolean}) => <group>
  <B p={[0, 2.3, -3.5]} s={[10, 4.6, 0.3]} c="#e6c68e" />
  <B p={[0, 0.65, -3.32]} s={[10, 1.3, 0.06]} c="#9a6a3a" />
  {range(25).map((i) => <B key={i} p={[-4.8 + i * 0.4, 0.65, -3.28]} s={[0.04, 1.3, 0.02]} c="#6b4426" />)}
  <B p={[0, 0.03, 2.2]} s={[12, 0.06, 12]} c="#b07a44" />
  {range(17).map((i) => <B key={'f' + i} p={[-4.8 + i * 0.6, 0.07, -0.6]} s={[0.03, 0.01, 6.2]} c="#7a4a28" />)}
  {/* window with curtains */}
  <group position={[-1.62, 2.55, -3.3]}>
    <B p={[0, 0, 0]} s={[1.7, 1.5, 0.08]} c="#f4ead6" /><B p={[0, 0, 0.05]} s={[1.45, 1.25, 0.04]} c="#bfe4ff" />
    {[-0.36, 0, 0.36].map((x) => <B key={x} p={[x, 0, 0.08]} s={[0.05, 1.25, 0.02]} c="#f4ead6" />)}
    <B p={[0, 0, 0.08]} s={[1.45, 0.05, 0.02]} c="#f4ead6" />
    {[-0.95, 0.95].map((x) => <B key={x} p={[x, -0.05, 0.1]} s={[0.42, 1.75, 0.06]} c="#c4332e" />)}
    <Stick a={[-1.25, 0.88, 0.1]} b={[1.25, 0.88, 0.1]} r={0.025} c="#6b4426" />
    <O p={[0.35, 0.32, 0.07]} s={[0.34, 0.34, 0.03]} c="#ffe9a0" />
  </group>
  {/* family picture frames + shelf */}
  {[1.35, 2.1, 2.85].map((x, i) => <group key={x} position={[x, 2.9 - (i % 2) * 0.3, -3.32]}>
    <B p={[0, 0, 0]} s={[0.68, 0.84, 0.05]} c="#5a3a1e" /><B p={[0, 0, 0.04]} s={[0.54, 0.7, 0.02]} c={['#8fb4c4', '#e9d596', '#d99a7e'][i]} />
    <O p={[0, 0.08, 0.07]} s={[0.24, 0.3, 0.03]} c="#8a5a34" /><B p={[0, -0.26, 0.07]} s={[0.36, 0.18, 0.02]} c={['#1f8f9c', '#4f6f8a', '#f2b234'][i]} />
  </group>)}
  <B p={[2.0, 1.95, -3.25]} s={[1.9, 0.07, 0.35]} c="#7a4a28" />
  {range(6).map((i) => <C key={i} p={[1.28 + i * 0.3, 2.14, -3.25]} s={[0.17, 0.3, 0.17]} c={['#e8456a', '#ffd23f', '#3fae5a', '#2e8fc4', '#f4ead6', '#d94f3a'][i]} />)}
  {/* hanging lamp */}
  <Stick a={[0, 4.4, -1.9]} b={[0, 3.25, -1.9]} r={0.015} c="#33261f" />
  <mesh geometry={new THREE.ConeGeometry(0.42, 0.34, 18, 1, true)} material={mat('#2f6f4f')} position={[0, 3.12, -1.9]} castShadow />
  <O p={[0, 2.98, -1.9]} s={[0.2, 0.24, 0.2]} c="#ffd98a" />
  {/* hapag table */}
  <group position={[0, 0, -1.55]}>
    <B p={[0, 0.72, 0]} s={[2.5, 0.09, 1.05]} c="#8a5a34" />
    <B p={[0, 0.78, 0]} s={[2.3, 0.03, 0.9]} c="#f4ead6" />
    {[-1.1, 1.1].map((x) => [-0.4, 0.4].map((z) => <B key={x + ':' + z} p={[x, 0.36, z]} s={[0.1, 0.72, 0.1]} c="#6b4426" />))}
    {[-1.55, 1.55].map((x) => <group key={x} position={[x, 0, 0]}>
      <B p={[0, 0.45, 0]} s={[0.48, 0.07, 0.46]} c="#7a4a28" /><B p={[Math.sign(x) * 0.22, 0.85, 0]} s={[0.07, 0.85, 0.46]} c="#7a4a28" />
      {[-0.18, 0.18].map((z) => <B key={z} p={[0, 0.22, z]} s={[0.42, 0.45, 0.06]} c="#6b4426" />)}
    </group>)}
    {manok ? <RoastChicken p={[-0.45, 0.8, 0]} s={1.18} /> : <group>
      <C p={[0, 0.82, 0]} s={[0.62, 0.09, 0.62]} c="#8d9096" />
      <O p={[0, 0.9, 0]} s={[0.5, 0.16, 0.5]} c="#f4f1ea" />
      <O p={[0.14, 0.94, 0.08]} s={[0.3, 0.1, 0.24]} c="#b08850" />
    </group>}
    {[-0.85, 0.85].map((x) => <group key={x}>
      <C p={[x, 0.81, 0.28]} s={[0.42, 0.04, 0.42]} c="#f4f1ea" />
      <O p={[x, 0.86, 0.28]} s={[0.3, 0.09, 0.3]} c="#ffffff" />
      <C p={[x + Math.sign(x) * 0.38, 0.88, -0.18]} s={[0.13, 0.2, 0.13]} c="#2e8fc4" />
    </group>)}
    <C p={[0, 0.81, 0.42]} s={[0.42, 0.04, 0.42]} c="#f4f1ea" />
    <O p={[0, 0.86, 0.42]} s={[0.3, 0.09, 0.3]} c="#ffffff" />
  </group>
</group>;

const Construction = () => <group>
  {/* unfinished building frame */}
  {[-2.6, -0.9, 0.9, 2.6].map((x) => <B key={x} p={[x, 2.1, -3.8]} s={[0.42, 4.2, 0.42]} c="#b9b3a8" />)}
  {[1.9, 3.7].map((y) => <B key={y} p={[0, y, -3.8]} s={[6.2, 0.4, 0.45]} c="#a8a29a" />)}
  <B p={[0, 4.05, -3.8]} s={[6.4, 0.22, 1.4]} c="#9b958a" />
  {range(9).map((i) => <Stick key={i} a={[-2.8 + i * 0.7, 4.16, -3.8]} b={[-2.8 + i * 0.7, 4.75, -3.8]} r={0.022} c="#7a4a28" />)}
  {/* hollow-block wall, left bay */}
  <group position={[-1.75, 0, -3.55]}>
    <B p={[0, 0.85, 0]} s={[1.55, 1.7, 0.18]} c="#c4beb4" />
    {range(6).map((i) => <B key={i} p={[0, 0.14 + i * 0.28, 0.1]} s={[1.55, 0.025, 0.02]} c="#8d8780" />)}
    {range(5).map((i) => <B key={'v' + i} p={[-0.62 + i * 0.31, 0.85, 0.1]} s={[0.025, 1.7, 0.02]} c="#8d8780" />)}
  </group>
  {/* scaffolding, right bay */}
  <group position={[1.75, 0, -3.3]}>
    {[-0.75, 0.75].map((x) => [-0.3, 0.3].map((z) => <Stick key={x + ':' + z} a={[x, 0, z]} b={[x, 3.4, z]} r={0.035} c="#8d9096" />))}
    {[1.15, 2.3, 3.35].map((y) => <group key={y}>
      <B p={[0, y, 0]} s={[1.7, 0.07, 0.75]} c="#c9a45e" />
      <Stick a={[-0.75, y - 1.1, 0.32]} b={[0.75, y, 0.32]} r={0.022} c="#8d9096" />
      <Stick a={[0.75, y - 1.1, 0.32]} b={[-0.75, y, 0.32]} r={0.022} c="#8d9096" />
    </group>)}
    <C p={[-0.4, 2.5, 0]} s={[0.34, 0.34, 0.34]} c="#2e5a8a" />
    <B p={[0.45, 2.52, 0]} s={[0.55, 0.3, 0.36]} c="#d8cdb8" />
  </group>
  <Sign p={[-1.3, 2.95, -3.3]} w={1.4} h={0.38} text="CONSTRUCTION" bg="#e8a51c" fg="#2a2630" />
  {/* sand + gravel piles, cement bags, wheelbarrow, cones, blocks */}
  <mesh geometry={new THREE.ConeGeometry(0.95, 0.75, 22)} material={mat('#e0c28a')} position={[-2.5, 0.37, -2.2]} castShadow receiveShadow />
  <mesh geometry={new THREE.ConeGeometry(0.8, 0.6, 22)} material={mat('#9b958a')} position={[2.75, 0.3, -2.1]} castShadow receiveShadow />
  {range(6).map((i) => <group key={i} position={[2.15 + (i % 2) * 0.62, 0.16 + Math.floor(i / 2) * 0.3, -1.55]} rotation={[0, (i % 3) * 0.12, 0]}>
    <B p={[0, 0, 0]} s={[0.6, 0.28, 0.42]} c="#d8cdb8" /><Sign p={[0, 0, 0.22]} w={0.5} h={0.2} text="SEMENTO" bg="#d8cdb8" fg="#5a4a3a" /></group>)}
  <group position={[-2.35, 0, -1.15]} rotation={[0, 0.5, 0]}>
    <B p={[0, 0.48, 0]} s={[1.05, 0.34, 0.62]} c="#3f7d5a" r={[0, 0, 0.06]} />
    <O p={[0, 0.66, 0]} s={[0.85, 0.24, 0.48]} c="#e0c28a" />
    <C p={[-0.55, 0.2, 0]} s={[0.4, 0.09, 0.4]} c="#2a2630" r={[Math.PI / 2, 0, 0]} />
    {[-0.22, 0.22].map((z) => <Stick key={z} a={[0.25, 0.42, z]} b={[0.95, 0.55, z]} r={0.03} c="#7a4a28" />)}
    {[-0.22, 0.22].map((z) => <Stick key={'l' + z} a={[0.35, 0.36, z]} b={[0.4, 0, z]} r={0.03} c="#5a5a60" />)}
  </group>
  {[-1.55, 1.7].map((x) => <group key={x} position={[x, 0, -1.3]}>
    <mesh geometry={new THREE.ConeGeometry(0.2, 0.52, 16)} material={mat('#e8641e')} position={[0, 0.26, 0]} castShadow />
    <C p={[0, 0.3, 0]} s={[0.27, 0.1, 0.27]} c="#f4f1ea" /><B p={[0, 0.025, 0]} s={[0.44, 0.05, 0.44]} c="#c44a14" />
  </group>)}
  {range(8).map((i) => <B key={i} p={[-3.1 + (i % 4) * 0.46, 0.13 + Math.floor(i / 4) * 0.27, -3.0]} s={[0.42, 0.24, 0.2]} c="#c4beb4" />)}
  {/* sun disc high right */}
  <O p={[3.4, 4.3, -6]} s={[1.1, 1.1, 0.2]} c="#ffd23f" />
</group>;

const Stall = ({p, awn, sign}: {p: V3; awn: string; sign: string}) => <group position={p}>
  <B p={[0, 1.15, -0.5]} s={[2.5, 2.3, 0.25]} c="#e9dcc2" />
  {[-1.15, 1.15].map((x) => <Stick key={x} a={[x, 0, 0.55]} b={[x, 2.35, 0.55]} r={0.045} c="#7a4a28" />)}
  {range(7).map((i) => <B key={i} p={[-1.32 + i * 0.44, 2.5, 0.05]} s={[0.44, 0.06, 1.7]} c={i % 2 ? '#f4ead6' : awn} r={[0.3, 0, 0]} />)}
  <Sign p={[0, 2.18, 0.62]} w={1.7} h={0.36} text={sign} bg={awn} />
  <B p={[0, 0.72, 0.25]} s={[2.4, 0.1, 1.0]} c="#8a5a34" />
  {[-1.05, 1.05].map((x) => <B key={x} p={[x, 0.36, 0.25]} s={[0.12, 0.72, 0.9]} c="#6b4426" />)}
  {range(4).map((i) => <group key={i} position={[-0.87 + i * 0.58, 0.82, 0.25]}>
    <B p={[0, 0.1, 0]} s={[0.52, 0.2, 0.62]} c="#a8763e" />
    {range(6).map((j) => <O key={j} p={[-0.16 + (j % 3) * 0.16, 0.26, -0.14 + Math.floor(j / 3) * 0.28]} s={[0.17, 0.15, 0.17]}
      c={[['#d94f3a', '#e8641e'], ['#5c9a34', '#8fbf4a'], ['#ffd23f', '#f2a03a'], ['#8a4fc4', '#b07fd4']][i][j % 2]} />)}
  </group>)}
  <Stick a={[0.85, 2.05, 0.45]} b={[0.85, 1.62, 0.45]} r={0.012} c="#33261f" />
  <C p={[0.85, 1.55, 0.45]} s={[0.42, 0.07, 0.42]} c="#c9c9cf" />
  <O p={[0.85, 1.62, 0.45]} s={[0.22, 0.13, 0.22]} c="#d94f3a" />
</group>;

const Palengke = () => <group>
  <Sign p={[0, 3.55, -3.6]} w={3.4} h={0.6} text="PALENGKE" bg="#1f6a3a" />
  <B p={[-2.05, 1.7, -3.65]} s={[0.16, 3.4, 0.16]} c="#7a4a28" /><B p={[2.05, 1.7, -3.65]} s={[0.16, 3.4, 0.16]} c="#7a4a28" />
  <Stall p={[-2.2, 0, -2.9]} awn="#c8432a" sign="GULAY" />
  <Stall p={[2.2, 0, -2.9]} awn="#1f7a8a" sign="PRUTAS" />
  <Stall p={[0, 0, -4.6]} awn="#e8a51c" sign="ISDA" />
  <Bulbs y={3.15} z={-2.6} w={5.6} n={11} />
  {[-1.75, 1.75].map((x) => <group key={x} position={[x, 0, -1.35]}>
    <C p={[0, 0.24, 0]} s={[0.62, 0.48, 0.62]} c="#c9a45e" />
    {range(5).map((i) => <O key={i} p={[Math.cos(i * 1.26) * 0.17, 0.52, Math.sin(i * 1.26) * 0.17]} s={[0.2, 0.17, 0.2]} c={x < 0 ? '#5c9a34' : '#f2a03a'} />)}
  </group>)}
  <B p={[0, 0.02, -1.9]} s={[5.6, 0.04, 2.6]} c="#a89880" />
</group>;

const Bayarin = () => <group>
  <B p={[0, 2.3, -3.5]} s={[10, 4.6, 0.3]} c="#dcc7a0" />
  <B p={[0, 0.03, 2.2]} s={[12, 0.06, 12]} c="#a8763e" />
  {range(17).map((i) => <B key={i} p={[-4.8 + i * 0.6, 0.07, -0.6]} s={[0.03, 0.01, 6.2]} c="#7a4a28" />)}
  <B p={[0, 1.95, -3.3]} s={[4.1, 2.5, 0.08]} c="#8a5a34" />
  <B p={[0, 1.95, -3.24]} s={[3.85, 2.2, 0.04]} c="#c9a86a" />
  {([['KURYENTE', '#f2b234', -1.05], ['TUBIG', '#2e8fc4', -0.35], ['RENTA', '#c8432a', 0.35], ['PAGKAIN', '#3fae5a', 1.05]] as [string, string, number][]).map(([label, col, x]) => <group key={label} position={[x, 2.05, -3.18]}>
    <B p={[0, 0, 0]} s={[0.76, 1.35, 0.03]} c="#fffdf4" r={[0, 0, x * 0.02]} />
    <O p={[0, 0.62, 0.04]} s={[0.1, 0.1, 0.04]} c="#d0392f" />
    <Sign p={[0, 0.38, 0.04]} w={0.72} h={0.26} text={label} bg={col} />
    {range(4).map((i) => <B key={i} p={[0, 0.02 - i * 0.2, 0.04]} s={[0.72 - (i % 2) * 0.18, 0.045, 0.02]} c="#9a958c" />)}
  </group>)}
  {/* table with papers + calculator (no numbers shown) */}
  <group position={[0, 0, -1.7]}>
    <B p={[0, 0.7, 0]} s={[2.2, 0.09, 0.95]} c="#7a4a28" />
    {[-0.95, 0.95].map((x) => [-0.35, 0.35].map((z) => <B key={x + ':' + z} p={[x, 0.35, z]} s={[0.1, 0.7, 0.1]} c="#5a3a22" />))}
    {[-0.55, -0.1, 0.35].map((x, i) => <B key={x} p={[x, 0.77 + i * 0.012, 0.05]} s={[0.5, 0.015, 0.68]} c="#fffdf4" r={[0, i * 0.22 - 0.2, 0]} />)}
    <group position={[0.78, 0.78, 0.08]} rotation={[0, -0.3, 0]}>
      <B p={[0, 0, 0]} s={[0.34, 0.05, 0.5]} c="#2a2630" /><B p={[0, 0.035, -0.16]} s={[0.26, 0.02, 0.12]} c="#bfe4c8" />
      {range(9).map((i) => <B key={i} p={[-0.09 + (i % 3) * 0.09, 0.035, -0.02 + Math.floor(i / 3) * 0.1]} s={[0.06, 0.02, 0.06]} c="#f4ead6" />)}
    </group>
    <C p={[-0.9, 0.85, -0.2]} s={[0.14, 0.22, 0.14]} c="#c4332e" />
  </group>
  <Stick a={[0, 4.4, -1.9]} b={[0, 3.35, -1.9]} r={0.015} c="#33261f" />
  <O p={[0, 3.22, -1.9]} s={[0.22, 0.26, 0.22]} c="#ffd98a" />
</group>;

const Uwi = () => <group>
  <B p={[0, 2.3, -3.5]} s={[10, 4.6, 0.3]} c="#7a6a8a" />
  <B p={[0, 0.03, 2.2]} s={[12, 0.06, 12]} c="#8a5f36" />
  {range(17).map((i) => <B key={i} p={[-4.8 + i * 0.6, 0.07, -0.6]} s={[0.03, 0.01, 6.2]} c="#6b4426" />)}
  {/* open door with warm light */}
  <group position={[-1.22, 0, -3.3]}>
    <B p={[0, 1.25, 0]} s={[1.15, 2.5, 0.1]} c="#5a3a22" />
    <B p={[0, 1.25, 0.06]} s={[0.95, 2.3, 0.04]} c="#ffcf8a" />
    <B p={[0.72, 1.25, 0.28]} s={[0.85, 2.35, 0.07]} c="#7a4a28" r={[0, -0.65, 0]} />
    <O p={[0.42, 1.25, 0.52]} s={[0.09, 0.09, 0.09]} c="#f2c230" />
  </group>
  <group position={[1.28, 0, -3.3]}>
    <B p={[0, 2.35, 0]} s={[1.5, 1.25, 0.08]} c="#f4ead6" /><B p={[0, 2.35, 0.05]} s={[1.25, 1.0, 0.04]} c="#2c4468" />
    <O p={[0.32, 2.62, 0.09]} s={[0.3, 0.3, 0.03]} c="#f6efdc" />
    {range(8).map((i) => <O key={i} p={[-0.45 + (i % 4) * 0.28, 2.15 + Math.floor(i / 4) * 0.45, 0.09]} s={[0.05, 0.05, 0.02]} c="#ffffff" />)}
    {[-0.85, 0.85].map((x) => <B key={x} p={[x, 2.3, 0.08]} s={[0.36, 1.5, 0.06]} c="#8a4a6a" />)}
  </group>
  {/* banig mat, bag, slippers, lamp */}
  <B p={[0.4, 0.075, -1.5]} s={[2.4, 0.03, 1.15]} c="#d8b978" />
  {range(6).map((i) => <B key={i} p={[-0.6 + i * 0.4, 0.095, -1.5]} s={[0.18, 0.012, 1.15]} c={i % 2 ? '#c8432a' : '#3fae5a'} />)}
  <group position={[1.35, 0, -1.7]}>
    <B p={[0, 0.3, 0]} s={[0.55, 0.6, 0.3]} c="#4f6f8a" /><B p={[0, 0.52, 0.16]} s={[0.4, 0.22, 0.04]} c="#d0532f" />
    <Stick a={[-0.18, 0.6, 0]} b={[-0.18, 0.85, 0]} r={0.03} c="#2a2630" /><Stick a={[0.18, 0.6, 0]} b={[0.18, 0.85, 0]} r={0.03} c="#2a2630" />
  </group>
  {[-0.35, 0.05].map((x) => <O key={x} p={[x, 0.06, -0.95]} s={[0.16, 0.07, 0.34]} c="#2e8fc4" />)}
  <group position={[1.72, 0, -2.1]}>
    <Stick a={[0, 0, 0]} b={[0, 1.55, 0]} r={0.035} c="#5a3a22" />
    <mesh geometry={new THREE.ConeGeometry(0.4, 0.42, 16, 1, true)} material={mat('#e8a51c')} position={[0, 1.72, 0]} castShadow />
    <O p={[0, 1.58, 0]} s={[0.2, 0.24, 0.2]} c="#ffd98a" />
  </group>
</group>;

const Daan = () => <group>
  <B p={[0, 0.02, -1.6]} s={[16, 0.04, 2.2]} c="#8d8578" />
  {range(9).map((i) => <B key={i} p={[-6.4 + i * 1.6, 0.045, -1.6]} s={[0.8, 0.012, 0.12]} c="#f2d14a" />)}
  {[-3.4, 3.6].map((x) => <group key={x} position={[x, 0, -2.9]}>
    <Stick a={[0, 0, 0]} b={[0, 3.1, 0]} r={0.055} c="#5a4a3a" />
    <Stick a={[0, 3.05, 0]} b={[-Math.sign(x) * 0.55, 3.2, 0]} r={0.04} c="#5a4a3a" />
    <O p={[-Math.sign(x) * 0.62, 3.12, 0]} s={[0.2, 0.24, 0.2]} c="#ffd98a" />
  </group>)}
</group>;

// ---- Sapatos ni Bunso sets (Lata locked style: detailed lit 3D, original) ----
export const Shoe = ({p, c = '#3a3a42', butas, s = 1, ry = 0}: {p: V3; c?: string; butas?: boolean; s?: number; ry?: number}) => <group position={p} scale={s} rotation={[0, ry, 0]}>
  <B p={[0, 0.05, 0]} s={[0.24, 0.09, 0.62]} c="#f4f1ea" />
  <O p={[0, 0.16, -0.05]} s={[0.24, 0.2, 0.58]} c={c} />
  <O p={[0, 0.13, 0.24]} s={[0.22, 0.14, 0.22]} c={c} />
  <B p={[0, 0.24, -0.22]} s={[0.2, 0.16, 0.18]} c={c} />
  {range(3).map((i) => <B key={i} p={[0, 0.25 - i * 0.015, -0.02 + i * 0.11]} s={[0.16, 0.025, 0.045]} c="#ffffff" />)}
  {butas && <group><O p={[0.02, 0.2, 0.3]} s={[0.13, 0.1, 0.1]} c="#f4f1ea" /><O p={[0.02, 0.23, 0.33]} s={[0.09, 0.07, 0.06]} c="#e8b08a" /></group>}
</group>;
const Rain = () => <group>{range(70).map((i) => { const x = -3.4 + (i * 0.37) % 6.8, y = 0.6 + ((i * 1.31) % 3.4);
  return <Stick key={i} a={[x, y, -1.6 - (i % 5) * 0.35]} b={[x - 0.06, y - 0.34, -1.6 - (i % 5) * 0.35]} r={0.008} c="#bfe4ff" />; })}
  {[-2.2, -0.9, 0.6, 1.9].map((x) => <C key={x} p={[x, 0.03, -0.9]} s={[1.15, 0.025, 0.55]} c="#7fb6d9" />)}</group>;
const EskwelaUlan = () => <group>
  <B p={[0, 2.2, -4.2]} s={[9, 4.4, 0.35]} c="#f2d8a0" />
  <B p={[0, 4.15, -4.0]} s={[9.2, 0.35, 0.9]} c="#2f6f4f" />
  {[-3.1, -1.05, 1.05, 3.1].map((x) => <group key={x}><B p={[x, 2.75, -3.98]} s={[1.35, 1.35, 0.08]} c="#f4ead6" />
    <B p={[x, 2.75, -3.92]} s={[1.12, 1.12, 0.04]} c="#9fc8e8" />
    <B p={[x, 2.75, -3.88]} s={[0.05, 1.12, 0.02]} c="#f4ead6" /><B p={[x, 2.75, -3.88]} s={[1.12, 0.05, 0.02]} c="#f4ead6" /></group>)}
  <Sign p={[0, 3.62, -3.95]} w={3.6} h={0.58} text="ESKWELA" bg="#1f6a3a" />
  {[-2.15, 2.15].map((x) => <group key={x}><B p={[x, 1.25, -3.1]} s={[0.34, 2.5, 0.34]} c="#c9a45e" />
    <O p={[x, 2.62, -3.1]} s={[0.34, 0.34, 0.34]} c="#ffd98a" /></group>)}
  <B p={[0, 2.42, -3.1]} s={[4.65, 0.16, 0.2]} c="#7a4a28" />
  {range(11).map((i) => <B key={i} p={[-2.0 + i * 0.4, 1.05, -3.18]} s={[0.07, 2.1, 0.07]} c="#8d9096" />)}
  <B p={[0, 0.55, -3.18]} s={[4.3, 0.09, 0.09]} c="#8d9096" />
  <Rain />
  </group>;
const Classroom = () => <group>
  <B p={[0, 2.3, -3.6]} s={[10, 4.6, 0.3]} c="#e8dcc0" />
  <B p={[0, 0.03, 2.2]} s={[12, 0.06, 12]} c="#b07a44" />
  {range(17).map((i) => <B key={i} p={[-4.8 + i * 0.6, 0.07, -0.6]} s={[0.03, 0.01, 6.2]} c="#7a4a28" />)}
  <B p={[0, 2.75, -3.4]} s={[5.2, 2.1, 0.1]} c="#7a4a28" /><B p={[0, 2.75, -3.32]} s={[4.85, 1.8, 0.05]} c="#24503c" />
  <Sign p={[-1.1, 3.25, -3.26]} w={2.2} h={0.42} text="ABC 123" bg="#24503c" fg="#ffffff" />
  {range(4).map((i) => <B key={i} p={[-1.7 + (i % 2) * 1.9, 2.55 - Math.floor(i / 2) * 0.45, -3.26]} s={[1.55 - (i % 2) * 0.4, 0.06, 0.02]} c="#e8f2e8" />)}
  {[-3.3, 3.3].map((x) => <group key={x} position={[x, 2.8, -3.4]}><B p={[0, 0, 0]} s={[1.25, 1.5, 0.08]} c="#f4ead6" />
    <B p={[0, 0, 0.05]} s={[1.0, 1.25, 0.04]} c="#bfe4ff" /><B p={[0, 0, 0.08]} s={[0.05, 1.25, 0.02]} c="#f4ead6" /></group>)}
  {[-2.45, 2.45].map((x) => <group key={x} position={[x, 0, -1.95]}>
    <B p={[0, 0.72, 0]} s={[1.35, 0.09, 0.75]} c="#c9a45e" />
    {[-0.55, 0.55].map((lx) => <B key={lx} p={[lx, 0.36, 0]} s={[0.09, 0.72, 0.65]} c="#7a4a28" />)}
    <B p={[-0.3, 0.82, 0]} s={[0.5, 0.07, 0.36]} c="#d94f3a" /><B p={[0.32, 0.82, 0.05]} s={[0.42, 0.06, 0.3]} c="#2e8fc4" />
    <C p={[0.05, 0.86, -0.2]} s={[0.12, 0.18, 0.12]} c="#ffd23f" /></group>)}
  
</group>;
const Kwarto = ({gabi, kahon, bago}: {gabi?: boolean; kahon?: boolean; bago?: boolean}) => <group>
  <B p={[0, 2.3, -3.5]} s={[10, 4.6, 0.3]} c={gabi ? '#6a5a7a' : '#e6c68e'} />
  <B p={[0, 0.65, -3.32]} s={[10, 1.3, 0.06]} c="#9a6a3a" />
  {range(25).map((i) => <B key={i} p={[-4.8 + i * 0.4, 0.65, -3.28]} s={[0.04, 1.3, 0.02]} c="#6b4426" />)}
  <B p={[0, 0.03, 2.2]} s={[12, 0.06, 12]} c="#a8763e" />
  {range(17).map((i) => <B key={'f' + i} p={[-4.8 + i * 0.6, 0.07, -0.6]} s={[0.03, 0.01, 6.2]} c="#7a4a28" />)}
  <group position={[1.85, 2.65, -3.32]}><B p={[0, 0, 0]} s={[1.6, 1.4, 0.08]} c="#f4ead6" />
    <B p={[0, 0, 0.05]} s={[1.35, 1.15, 0.04]} c={gabi ? '#2c4468' : '#bfe4ff'} />
    {gabi ? <O p={[0.32, 0.28, 0.09]} s={[0.32, 0.32, 0.03]} c="#f6efdc" /> : <O p={[0.35, 0.3, 0.07]} s={[0.34, 0.34, 0.03]} c="#ffe9a0" />}
    {[-0.9, 0.9].map((x) => <B key={x} p={[x, -0.05, 0.09]} s={[0.38, 1.65, 0.06]} c="#c4332e" />)}</group>
  {/* banig higaan */}
  <B p={[-0.9, 0.09, -1.75]} s={[3.1, 0.1, 1.35]} c="#d8b978" />
  {range(8).map((i) => <B key={i} p={[-2.25 + i * 0.39, 0.15, -1.75]} s={[0.18, 0.02, 1.35]} c={i % 2 ? '#c8432a' : '#3fae5a'} />)}
  <B p={[-2.15, 0.24, -1.75]} s={[0.62, 0.22, 0.85]} c="#f4ead6" />
  <B p={[-0.55, 0.2, -1.75]} s={[1.7, 0.14, 1.2]} c="#2e8fc4" />
  {gabi && <group>{/* tali panukat sa paa + lampara */}
    <Stick a={[-0.15, 0.34, -1.35]} b={[0.55, 0.3, -1.15]} r={0.022} c="#ffd23f" />
    {range(6).map((i) => <B key={i} p={[-0.02 + i * 0.11, 0.34, -1.31 + i * 0.035]} s={[0.025, 0.05, 0.025]} c="#c4332e" />)}
    <group position={[2.35, 0, -2.0]}><Stick a={[0, 0, 0]} b={[0, 1.5, 0]} r={0.035} c="#5a3a22" />
      <mesh geometry={new THREE.ConeGeometry(0.4, 0.42, 16, 1, true)} material={mat('#e8a51c')} position={[0, 1.66, 0]} castShadow />
      <O p={[0, 1.52, 0]} s={[0.2, 0.24, 0.2]} c="#ffd98a" /></group></group>}
  {(kahon || bago) && <group position={[1.05, 0, -1.25]} scale={1.02}>
    <B p={[0, 0.26, 0]} s={[1.15, 0.52, 0.8]} c="#e8456a" />
    <B p={[0, 0.56, -0.42]} s={[1.15, 0.08, 0.55]} c="#c4335e" r={[-0.7, 0, 0]} />
    <Sign p={[0, 0.28, 0.42]} w={0.85} h={0.3} text="SAPATOS" bg="#e8456a" fg="#ffffff" />
    {bago && <group><Shoe p={[-0.34, 0.52, 0.12]} c="#e8456a" s={1.55} ry={0.18} /><Shoe p={[0.36, 0.52, 0.18]} c="#e8456a" s={1.55} ry={-0.12} />
      {range(8).map((i) => <O key={i} p={[-0.6 + i * 0.17, 0.95 + (i % 3) * 0.14, 0.25]} s={[0.07, 0.07, 0.03]} c="#ffd23f" />)}</group>}
  </group>}
  {!kahon && !bago && <group><Shoe p={[1.35, 0.02, -0.75]} butas s={1.25} ry={0.3} /><Shoe p={[1.95, 0.02, -0.65]} butas s={1.25} ry={-0.2} /></group>}
</group>;
const Resibo = () => <group>
  <B p={[0, 2.3, -3.5]} s={[10, 4.6, 0.3]} c="#e6c68e" />
  <B p={[0, 0.03, 2.2]} s={[12, 0.06, 12]} c="#a8763e" />
  <group position={[0.55, 0.95, -0.35]} rotation={[0, -0.18, 0.08]} scale={1.05}>
    <B p={[0, 0, 0]} s={[1.05, 1.75, 0.04]} c="#fffdf4" />
    <Sign p={[0, 0.66, 0.04]} w={0.9} h={0.32} text="RESIBO" bg="#fffdf4" fg="#2a2630" />
    {range(6).map((i) => <B key={i} p={[0, 0.3 - i * 0.19, 0.04]} s={[0.82 - (i % 2) * 0.22, 0.05, 0.02]} c="#9a958c" />)}
    <O p={[0.3, -0.68, 0.04]} s={[0.3, 0.3, 0.03]} c="#d0392f" />
  </group>
  <group position={[-1.55, 0, -1.3]}><B p={[0, 0.26, 0]} s={[1.15, 0.52, 0.8]} c="#e8456a" />
    <Shoe p={[-0.32, 0.52, 0.12]} c="#e8456a" s={1.5} ry={0.18} /><Shoe p={[0.34, 0.52, 0.18]} c="#e8456a" s={1.5} ry={-0.12} /></group>
</group>;

export const Backdrop = ({kind}: {kind: string}) => {
  if (kind === 'tindahan_lechon') return <Tindahan name="LECHON MANOK" />;
  if (kind === 'tindahan_prito') return <Tindahan name="PRITONG MANOK" />;
  if (kind === 'tindahan_pasko') return <Tindahan name="PRITONG MANOK" pasko />;
  if (kind === 'hapag') return <Hapag />;
  if (kind === 'hapag_manok') return <Hapag manok />;
  if (kind === 'construction') return <Construction />;
  if (kind === 'palengke') return <Palengke />;
  if (kind === 'bayarin') return <Bayarin />;
  if (kind === 'uwi') return <Uwi />;
  if (kind === 'daan') return <Daan />;
  if (kind === 'eskwela_ulan') return <EskwelaUlan />;
  if (kind === 'classroom') return <Classroom />;
  if (kind === 'kwarto_gabi') return <Kwarto gabi />;
  if (kind === 'kwarto_umaga') return <Kwarto />;
  if (kind === 'kwarto_kahon') return <Kwarto kahon />;
  if (kind === 'kwarto_bago') return <Kwarto bago />;
  if (kind === 'resibo') return <Resibo />;
  return null;
};
export const INTERIOR_SETS = new Set(['hapag', 'hapag_manok', 'bayarin', 'uwi', 'classroom', 'kwarto_gabi', 'kwarto_umaga', 'kwarto_kahon', 'kwarto_bago', 'resibo']);
