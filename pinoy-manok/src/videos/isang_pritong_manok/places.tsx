// Detailed buildings and streets for the generator sets.
import React from 'react';
import * as THREE from 'three';
type V3 = [number, number, number];
const box = new THREE.BoxGeometry(1, 1, 1), cyl = new THREE.CylinderGeometry(0.5, 0.5, 1, 14), ball = new THREE.SphereGeometry(0.5, 16, 12);
const cache = new Map<string, THREE.Material>();
const mat = (c: string) => cache.get(c) ?? (cache.set(c, new THREE.MeshStandardMaterial({color: c, roughness: 0.85})), cache.get(c)!);
const B = ({p, s, c, r}: {p: V3; s: V3; c: string; r?: V3}) => <mesh geometry={box} material={mat(c)} position={p} scale={s} rotation={r ?? [0, 0, 0]} castShadow receiveShadow />;
const C = ({p, s, c, r}: {p: V3; s: V3; c: string; r?: V3}) => <mesh geometry={cyl} material={mat(c)} position={p} scale={s} rotation={r ?? [0, 0, 0]} castShadow />;
const O = ({p, s, c}: {p: V3; s: V3; c: string}) => <mesh geometry={ball} material={mat(c)} position={p} scale={s} castShadow />;
const range = (n: number) => Array.from({length: n}, (_, i) => i);
const canvas = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
export const Sign = ({p, w, h, text, bg, fg = '#fff'}: {p: V3; w: number; h: number; text: string; bg: string; fg?: string}) => {
  const m = React.useMemo(() => new THREE.MeshBasicMaterial({toneMapped: false, map: canvas(1024, Math.round(1024 * h / w), (g) => {
    const H = g.canvas.height; g.fillStyle = bg; g.fillRect(0, 0, 1024, H); g.strokeStyle = fg; g.lineWidth = H * 0.06; g.strokeRect(H * 0.08, H * 0.08, 1024 - H * 0.16, H * 0.84);
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `bold ${H * 0.55}px Arial`; g.fillText(text, 512, H * 0.54, 940); })}), [text]);
  return <mesh material={m} position={p}><planeGeometry args={[w, h]} /></mesh>;
};
const Win = ({p, w = 0.9, h = 0.8, grill = true}: {p: V3; w?: number; h?: number; grill?: boolean}) => <group position={p}>
  <B p={[0, 0, 0]} s={[w + 0.12, h + 0.12, 0.06]} c="#f4ead6" /><B p={[0, 0, 0.035]} s={[w, h, 0.02]} c="#35546e" />
  {range(5).map((i) => <B key={i} p={[0, -h / 2 + (i + 0.5) * h / 5, 0.06]} s={[w, 0.025, 0.04]} c="#a9c6d6" r={[0.5, 0, 0]} />)}
  <B p={[0, 0, 0.085]} s={[0.035, h, 0.02]} c="#f4ead6" />
  {grill && range(5).map((i) => <B key={'g' + i} p={[-w / 2 + (i + 0.5) * w / 5, 0, 0.11]} s={[0.018, h, 0.018]} c="#2b2b30" />)}
  <B p={[0, -h / 2 - 0.09, 0.09]} s={[w + 0.24, 0.07, 0.2]} c="#cfc6b4" />
</group>;
const TinRoof = ({p, w, d, tilt, c, dark}: {p: V3; w: number; d: number; tilt: number; c: string; dark: string}) => <group position={p} rotation={[tilt, 0, 0]}>
  <B p={[0, 0, 0]} s={[w, 0.08, d]} c={c} />{range(Math.floor(w / 0.22)).map((i) => <B key={i} p={[-w / 2 + 0.11 + i * 0.22, 0.055, 0]} s={[0.06, 0.04, d]} c={dark} />)}</group>;
const Pot = ({p}: {p: V3}) => <group position={p}><C p={[0, 0.12, 0]} s={[0.24, 0.24, 0.24]} c="#b4552f" />{[[0, 0.34, 0], [-0.09, 0.28, 0.04], [0.09, 0.28, -0.03]].map((q, i) => <O key={i} p={q as V3} s={[0.2, 0.2, 0.2]} c={i ? '#5c9a34' : '#3f7a2c'} />)}</group>;

export const School = () => <group>
  <B p={[0, 2.15, -0.3]} s={[8.6, 4.3, 1.8]} c="#efdfae" /><B p={[0, 0.3, 0.62]} s={[8.65, 0.6, 0.06]} c="#2f6f4f" />
  {[0, 2.15].map((y) => <group key={y}>
    {[-3.4, -1.95, 1.95, 3.4].map((x) => <Win key={x} p={[x, y + 1.2, 0.63]} w={1.05} />)}
    {[-0.62, 0.62].map((x, i) => <group key={x}><B p={[x, y + 0.85, 0.63]} s={[0.72, 1.55, 0.06]} c="#2c6f9a" /><O p={[x + 0.24, y + 0.85, 0.69]} s={[0.07, 0.07, 0.07]} c="#f2c230" />
      <Sign p={[x, y + 1.78, 0.68]} w={0.7} h={0.22} text={`BAITANG ${y ? i + 3 : i + 1}`} bg="#5a3a22" /></group>)}</group>)}
  <B p={[0, 2.12, 1.05]} s={[9, 0.14, 0.95]} c="#cfc6b4" />
  {range(46).map((i) => <B key={i} p={[-4.4 + i * 0.196, 2.45, 1.46]} s={[0.035, 0.55, 0.035]} c="#2f6f4f" />)}<B p={[0, 2.75, 1.46]} s={[9, 0.07, 0.08]} c="#f4ead6" />
  {[-4.4, -2.65, -1.2, 1.2, 2.65, 4.4].map((x) => <group key={x}><B p={[x, 2.1, 1.45]} s={[0.16, 4.2, 0.16]} c="#f4ead6" /><B p={[x, 0.1, 1.45]} s={[0.3, 0.2, 0.3]} c="#9b958a" /></group>)}
  <TinRoof p={[0, 4.65, 0.55]} w={9.4} d={2} tilt={0.4} c="#b3452f" dark="#8a3222" /><TinRoof p={[0, 4.65, -1.05]} w={9.4} d={1.8} tilt={-0.4} c="#b3452f" dark="#8a3222" />
  <Sign p={[0, 4.22, 1.56]} w={4.6} h={0.5} text="PAARALANG ELEMENTARYA NG SAN ISIDRO" bg="#1f4f7a" />
  {range(9).map((i) => <B key={i} p={[4.75, 0.12 + i * 0.24, 1.6 - i * 0.2]} s={[0.7, 0.1, 0.24]} c="#b9b3a8" />)}
  <Sign p={[-3.4, 0.95, 1.55]} w={1.3} h={0.55} text="BALITA NG KLASE" bg="#3f7d5a" />{[-3.95, -2.85].map((x) => <B key={x} p={[x, 0.4, 1.55]} s={[0.07, 0.8, 0.07]} c="#5a3a22" />)}
  {[-2, -1.6, 1.6, 2].map((x) => <Pot key={x} p={[x, 0, 1.75]} />)}
  <C p={[-4.9, 2.5, 2]} s={[0.09, 5, 0.09]} c="#c9c9cf" /><O p={[-4.9, 5.05, 2]} s={[0.18, 0.18, 0.18]} c="#f2c230" /><B p={[-4.45, 4.75, 2]} s={[0.85, 0.24, 0.02]} c="#1f4fa8" /><B p={[-4.45, 4.51, 2]} s={[0.85, 0.24, 0.02]} c="#c4332e" />
  <B p={[0, 0.06, 1.9]} s={[2.4, 0.12, 1]} c="#b9b3a8" />
</group>;

const SHOPS = [['SARI-SARI STORE', '#c8432a', '#3f9a8c'], ['PANADERIA', '#a8641e', '#e8c07a'], ['BOTIKA', '#1f7a4a', '#dfe9df'], ['KARINDERYA', '#1f5f9a', '#e9a06a']];
export const Shop = ({kind}: {kind: number}) => { const k = ((kind % 4) + 4) % 4, [name, accent, wall] = SHOPS[k], goods = ['#e8456a', '#ffd23f', '#2e8fc4', '#3fae5a', '#f4ead6'];
  return <group>
    <B p={[0, 1.9, 0]} s={[3, 3.8, 1.6]} c={wall} /><B p={[0, 3.85, 0.05]} s={[3.15, 0.12, 1.8]} c="#8d8780" />
    {[-0.7, 0.7].map((x) => <Win key={x} p={[x, 3.05, 0.82]} w={0.85} h={0.75} />)}<Pot p={[0, 2.55, 0.95]} />
    <Sign p={[0, 2.35, 0.9]} w={2.6} h={0.42} text={name} bg={accent} />
    <B p={[0, 1.35, 0.81]} s={[2.4, 1.2, 0.04]} c="#2a1c18" />
    {[0.95, 1.35, 1.72].map((y) => <group key={y}><B p={[0, y, 0.86]} s={[2.3, 0.035, 0.1]} c="#7a4a28" />{range(12).map((i) => <C key={i} p={[-1.05 + i * 0.19, y + 0.12, 0.88]} s={[0.12, 0.2 + (i % 3) * 0.03, 0.12]} c={goods[(i + Math.round(y * 7)) % 5]} />)}</group>)}
    <TinRoof p={[0, 2.02, 1.18]} w={3.2} d={0.8} tilt={0.32} c={accent} dark="#4a2a22" />
    {range(6).map((i) => <group key={i}>{range(5).map((j) => <B key={j} p={[-1.25 + i * 0.5, 1.78 - j * 0.11, 1.45]} s={[0.1, 0.09, 0.015]} c={goods[(i + j) % 5]} />)}</group>)}
    <B p={[0, 0.72, 1]} s={[2.5, 0.09, 0.4]} c="#7a4a28" /><B p={[0, 0.36, 0.87]} s={[2.4, 0.66, 0.1]} c={accent} />
    {[0, 1].map((n) => <group key={n} position={[1.2, n * 0.3, 1.35]}><B p={[0, 0.14, 0]} s={[0.55, 0.26, 0.4]} c="#c4332e" />{[-0.16, 0, 0.16].map((x) => <C key={x} p={[x, 0.34, 0]} s={[0.09, 0.2, 0.09]} c="#3a6a3a" />)}</group>)}
    <Sign p={[-1.15, 0.45, 1.25]} w={0.55} h={0.4} text="YELO" bg="#f4ead6" fg="#1f4fa8" />
  </group>; };

export const TownHouse = ({wall, roof}: {wall: string; roof: string}) => <group>
  <B p={[0, 1.9, 0]} s={[3.6, 3.8, 2]} c={wall} />{range(9).map((i) => <B key={i} p={[0, 0.2 + i * 0.2, 1.01]} s={[3.6, 0.015, 0.01]} c="#8d8780" />)}
  <B p={[-0.9, 0.85, 1.03]} s={[0.85, 1.7, 0.06]} c="#6b3f22" /><Win p={[0.8, 1.1, 1.03]} w={1.2} />
  <B p={[0, 2.02, 1.35]} s={[3.8, 0.12, 0.8]} c="#cfc6b4" />{range(20).map((i) => <B key={i} p={[-1.8 + i * 0.19, 2.33, 1.72]} s={[0.035, 0.52, 0.035]} c="#2b2b30" />)}<B p={[0, 2.6, 1.72]} s={[3.75, 0.06, 0.07]} c="#2b2b30" />
  {[-0.8, 0.8].map((x) => <Win key={x} p={[x, 2.9, 1.03]} />)}<B p={[1.62, 3.35, 1.12]} s={[0.5, 0.34, 0.24]} c="#e8e8e8" />
  {[-1.3, 0, 1.3].map((x) => <Pot key={x} p={[x, 2.08, 1.5]} />)}
  <TinRoof p={[0, 4.15, 0.55]} w={4} d={1.4} tilt={0.42} c={roof} dark="#5a2a22" /><TinRoof p={[0, 4.15, -0.65]} w={4} d={1.4} tilt={-0.42} c={roof} dark="#5a2a22" />
  {range(17).map((i) => <B key={'f' + i} p={[-2 + i * 0.25, 0.4, 1.9]} s={[0.04, 0.8, 0.04]} c="#3a3a40" />)}<B p={[0, 0.8, 1.9]} s={[4.1, 0.06, 0.07]} c="#3a3a40" />
  {[-2.05, 2.05].map((x) => <B key={x} p={[x, 0.45, 1.9]} s={[0.24, 0.9, 0.24]} c="#cfc6b4" />)}
</group>;

export const Street = () => <group>
  <B p={[0, 0.02, 0]} s={[44, 0.04, 3.4]} c="#4c4d55" />{range(20).map((i) => <B key={i} p={[-20 + i * 2.1, 0.045, 0]} s={[1.1, 0.01, 0.12]} c="#f2d14a" />)}
  {range(8).map((i) => <B key={'x' + i} p={[0, 0.047, -1.4 + i * 0.4]} s={[1.8, 0.01, 0.2]} c="#f4f1ea" />)}
  {[-1.95, 1.95].map((z) => <group key={z}><B p={[0, 0.06, z]} s={[44, 0.12, 0.5]} c="#b9b3a8" />{range(60).map((i) => <group key={i}><B p={[-21 + i * 0.7, 0.125, z]} s={[0.02, 0.01, 0.5]} c="#8d8780" />
    <B p={[-21 + i * 0.7, 0.07, z - Math.sign(z) * 0.26]} s={[0.35, 0.14, 0.04]} c={i % 2 ? '#e8c23a' : '#2b2b30'} /></group>)}</group>)}
  {[-6, 5].map((x) => <group key={x}>{range(5).map((i) => <B key={i} p={[x + i * 0.1, 0.05, 1.5]} s={[0.05, 0.02, 0.3]} c="#222228" />)}</group>)}
  {[-8, -2.8, 2.8, 8].map((x) => <group key={x}><C p={[x, 1.9, -2]} s={[0.14, 3.8, 0.14]} c="#6b625a" /><B p={[x, 3.6, -2]} s={[0.9, 0.07, 0.07]} c="#4a3a2a" /><B p={[x + 0.16, 2.9, -1.92]} s={[0.28, 0.4, 0.2]} c="#8d9096" /><O p={[x, 3.25, -1.75]} s={[0.24, 0.18, 0.24]} c="#ffe9a0" /></group>)}
  {[3.72, 3.55, 3.35].map((y, i) => <B key={y} p={[0, y, -2 + i * 0.06]} s={[20, 0.012, 0.012]} c="#222228" r={[0, 0, (i - 1) * 0.008]} />)}
  <Sign p={[-2.8, 2.3, -1.9]} w={1} h={0.28} text="RIZAL ST." bg="#1f6a3a" />
</group>;

export const Jeepney = () => <group>
  <B p={[0, 0.62, 0]} s={[3.2, 0.55, 1.3]} c="#c8432a" /><B p={[1.95, 0.55, 0]} s={[0.75, 0.42, 1.05]} c="#d8d8de" />
  {range(6).map((i) => <B key={i} p={[2.34, 0.55, -0.35 + i * 0.14]} s={[0.03, 0.34, 0.04]} c="#55565e" />)}
  <B p={[-0.25, 1.2, 0]} s={[2.6, 0.6, 1.24]} c="#e8e4da" />{[-1.25, -0.65, -0.05, 0.55].map((x) => <B key={x} p={[x, 1.22, 0.64]} s={[0.46, 0.38, 0.02]} c="#2d4a66" />)}<B p={[1.07, 1.22, 0]} s={[0.04, 0.42, 1.1]} c="#2d4a66" />
  <B p={[-0.1, 1.58, 0]} s={[3, 0.12, 1.42]} c="#f4ead6" />{range(9).map((i) => <B key={'r' + i} p={[-1.4 + i * 0.33, 1.76, 0]} s={[0.04, 0.2, 1.3]} c="#9a9aa2" />)}
  {['#ffd23f', '#1f5fa8'].map((c, i) => <B key={c} p={[0, 0.72 - i * 0.2, 0.66]} s={[3.2, 0.08, 0.02]} c={c} />)}
  <Sign p={[-0.4, 0.62, 0.68]} w={1.5} h={0.22} text="QUIAPO - CUBAO" bg="#1f4f7a" />
  {[-1.05, 1.5].map((x) => [-0.66, 0.66].map((z) => <group key={x + ':' + z}><C p={[x, 0.32, z]} s={[0.66, 0.18, 0.66]} c="#222228" r={[Math.PI / 2, 0, 0]} /><C p={[x, 0.32, z * 1.16]} s={[0.3, 0.03, 0.3]} c="#c9c9cf" r={[Math.PI / 2, 0, 0]} /></group>))}
  {[-0.38, 0.38].map((z) => <O key={z} p={[2.34, 0.68, z * 1.3]} s={[0.1, 0.17, 0.17]} c="#ffe9a0" />)}
</group>;

export const Skyline = () => { const walls = ['#d9d2c4', '#d99a7e', '#8fb4c4', '#dcc57e', '#b9a6c4'], ads = ['KAPE TAYO', 'LOAD DITO', 'UKAY-UKAY', 'PIZZA', 'BANGKO'];
  return <group>{range(22).map((i) => { const row = i % 2, h = 6 + ((i * 37) % 11) * 0.7, w = 3.6, x = -20 + Math.floor(i / 2) * 4 + row * 2, z = -17 - row * 8, c = walls[i % 5];
    return <group key={i} position={[x, 0, z]}><B p={[0, h / 2, 0]} s={[w, h, 3]} c={c} /><B p={[0, h + 0.14, 0]} s={[w + 0.25, 0.28, 3.25]} c="#77716a" />
      {range(Math.floor((h - 2) / 1.3)).map((j) => <group key={j} position={[0, 2.5 + j * 1.3, 1.52]}><B p={[0, -0.55, 0.04]} s={[w, 0.1, 0.16]} c="#8d8780" />
        {[-1.15, 0, 1.15].map((wx, n) => <group key={wx}><B p={[wx, 0, 0]} s={[0.8, 0.82, 0.04]} c="#f4efe6" /><B p={[wx, 0, 0.03]} s={[0.68, 0.7, 0.02]} c={(i + j + n) % 4 ? '#3c5a76' : '#ffd98a'} /><B p={[wx, 0, 0.05]} s={[0.04, 0.7, 0.02]} c="#f4efe6" />
          {(i + j + n) % 5 === 0 && <B p={[wx, -0.38, 0.14]} s={[0.4, 0.22, 0.22]} c="#e8e8e8" />}</group>)}</group>)}
      {!row && <><Sign p={[0, 1.62, 1.56]} w={3.1} h={0.45} text={ads[(i / 2) % 5]} bg={['#c8432a', '#1f5fa8', '#1f7a4a'][(i / 2) % 3]} /><B p={[0, 0.65, 1.52]} s={[3, 1.3, 0.04]} c="#2a3a4a" />
        {[-1.5, -0.5, 0.5, 1.5].map((dx) => <B key={dx} p={[dx, 0.65, 1.56]} s={[0.08, 1.3, 0.04]} c="#c9c9cf" />)}</>}
      <C p={[-0.8, h + 0.75, 0]} s={[0.9, 0.9, 0.9]} c="#9a9aa2" /><B p={[0.9, h + 0.9, 0]} s={[0.05, 1.3, 0.05]} c="#4a4a52" /></group>; })}</group>; };

/** one landmark per place, kept behind the actors */
export const Landmark = ({ground}: {ground: string}) => {
  if (ground === 'lawn') return <group position={[2.6, 0, -11]}><C p={[0, 0.2, 0]} s={[3.4, 0.4, 3.4]} c="#cfc6b4" />{range(6).map((i) => <C key={i} p={[Math.cos(i * 1.047) * 1.45, 1.5, Math.sin(i * 1.047) * 1.45]} s={[0.16, 2.3, 0.16]} c="#f4ead6" />)}
    <mesh material={mat('#b3452f')} position={[0, 3.2, 0]} castShadow><coneGeometry args={[2.1, 1.2, 6]} /></mesh><O p={[0, 3.9, 0]} s={[0.25, 0.25, 0.25]} c="#f2c230" /><Sign p={[0, 2.5, 1.62]} w={1.9} h={0.36} text="PLAZA RIZAL" bg="#1f6a3a" /></group>;
  if (ground === 'sand') return <group position={[-2, 0, -8.6]} rotation={[0, 0.3, 0]}><B p={[0, 0.55, 0]} s={[2.2, 1.1, 0.9]} c="#c9a45e" />{range(14).map((i) => <B key={i} p={[-1.02 + i * 0.157, 0.55, 0.47]} s={[0.04, 1.1, 0.03]} c="#8a6830" />)}
    {[-1.05, 1.05].map((x) => <C key={x} p={[x, 1.55, 0.4]} s={[0.1, 1.1, 0.1]} c="#7a5530" />)}<TinRoof p={[0, 2.2, 0.2]} w={2.6} d={1.4} tilt={0.25} c="#cfae68" dark="#9a7436" /><Sign p={[0, 1.82, 0.9]} w={1.7} h={0.34} text="HALO-HALO" bg="#c8432a" />
    {[-0.6, -0.2, 0.2, 0.6].map((x, i) => <C key={x} p={[x, 1.26, 0.2]} s={[0.22, 0.32, 0.22]} c={['#e8456a', '#ffd23f', '#8a4fc4', '#3fae5a'][i]} />)}</group>;
  if (ground === 'dirt') return <group position={[-1.4, 0, -12]} rotation={[0, 0.25, 0]}><B p={[0, 1.2, 0]} s={[3, 2.4, 2]} c="#f0ead8" /><TinRoof p={[0, 2.75, 0.55]} w={3.4} d={1.4} tilt={0.5} c="#b3452f" dark="#8a3222" /><TinRoof p={[0, 2.75, -0.6]} w={3.4} d={1.4} tilt={-0.5} c="#b3452f" dark="#8a3222" />
    <B p={[0, 2.2, 1.05]} s={[1.1, 4.4, 0.5]} c="#f0ead8" /><mesh material={mat('#b3452f')} position={[0, 4.9, 1.05]} rotation={[0, Math.PI / 4, 0]} castShadow><coneGeometry args={[0.85, 1, 4]} /></mesh><B p={[0, 5.65, 1.05]} s={[0.07, 0.6, 0.07]} c="#5a3a22" /><B p={[0, 5.75, 1.05]} s={[0.35, 0.07, 0.07]} c="#5a3a22" />
    <B p={[0, 0.75, 1.32]} s={[0.66, 1.5, 0.05]} c="#6b3f22" /><O p={[0, 2.5, 1.3]} s={[0.55, 0.55, 0.08]} c="#4a7aa8" />{[-1, 1].map((x) => <Win key={x} p={[x, 1.2, 1.02]} w={0.45} h={0.9} grill={false} />)}</group>;
  return null;
};

/** neighbours around every place */
export const Neighbors = ({ground}: {ground: string}) => {
  const z = ground === 'yard' ? -7.5 : -11.5, x = ground === 'yard' ? 7.4 : 5.6;
  return <group>{[-1, 1].map((s) => <React.Fragment key={s}>
    <group position={[s * x, 0, z]} rotation={[0, -s * 0.45, 0]} scale={0.85}><TownHouse wall={s < 0 ? '#e9c9a0' : '#b9d6b0'} roof={s < 0 ? '#2f6f4f' : '#b3452f'} /></group>
    <group position={[s * (x + 3.6), 0, z + 2.5]} rotation={[0, -s * 0.8, 0]} scale={0.8}><TownHouse wall={s < 0 ? '#a9cbd8' : '#e9a06a'} roof="#8a3222" /></group></React.Fragment>)}</group>;
};

const PINK = '#e8647a', TEAL = '#1f8f9c', ORANGE = '#f29a38', LIME = '#a8c64a', DARK = '#2a2630';
const Wheel = ({x, z, R, roll}: {x: number; z: number; R: number; roll: number}) => <group position={[x, R, z]} rotation={[0, 0, roll]}>
  <mesh material={mat(PINK)} castShadow><torusGeometry args={[R - 0.06, 0.065, 10, 28]} /></mesh><C p={[0, 0, 0]} s={[R * 0.55, 0.09, R * 0.55]} c="#f4f1ea" r={[Math.PI / 2, 0, 0]} />
  {range(4).map((i) => <B key={i} p={[0, 0, 0]} s={[R * 1.7, 0.028, 0.028]} c="#c9c9cf" r={[0, 0, i * Math.PI / 4]} />)}</group>;
/** open sidecar: the passenger is drawn between the back wall and the low front sill */
export const Tricycle = ({roll}: {roll: number}) => <group>
  <B p={[0.3, 0.27, 0]} s={[1.35, 0.12, 0.9]} c={DARK} /><B p={[0.3, 0.95, -0.44]} s={[1.25, 1.35, 0.07]} c={TEAL} /><B p={[0.3, 1.2, -0.39]} s={[0.85, 0.5, 0.02]} c="#bfe4ff" />
  <B p={[0.3, 0.52, -0.22]} s={[0.95, 0.12, 0.36]} c={DARK} />
  <B p={[-0.34, 0.68, 0.02]} s={[0.3, 0.72, 0.94]} c={LIME} r={[0, 0, -0.22]} /><Sign p={[-0.32, 0.72, 0.52]} w={0.34} h={0.3} text="TODA 63" bg={LIME} />
  <B p={[0.93, 0.66, 0]} s={[0.14, 0.72, 0.94]} c={ORANGE} /><B p={[0.93, 1.3, -0.12]} s={[0.1, 0.6, 0.66]} c={PINK} />
  <B p={[0.38, 0.33, 0.45]} s={[1.1, 0.14, 0.07]} c={ORANGE} />
  {[-0.3, 0.92].map((x) => <B key={x} p={[x, 1.35, 0.42]} s={[0.09, 0.72, 0.09]} c={PINK} />)}
  <B p={[0.3, 1.74, 0]} s={[1.5, 0.1, 1.08]} c={PINK} /><B p={[0.3, 1.83, 0]} s={[1.3, 0.09, 0.92]} c={TEAL} />
  <Wheel x={0.62} z={0.53} R={0.3} roll={roll} />
  <B p={[-1.05, 0.55, -0.05]} s={[0.75, 0.24, 0.3]} c={ORANGE} /><B p={[-0.85, 0.74, -0.05]} s={[0.5, 0.12, 0.26]} c={DARK} /><O p={[-1.2, 0.76, -0.05]} s={[0.4, 0.28, 0.32]} c={PINK} />
  <B p={[-1.55, 0.66, -0.05]} s={[0.08, 0.75, 0.08]} c="#c9c9cf" r={[0, 0, -0.45]} /><B p={[-1.4, 1.03, -0.05]} s={[0.07, 0.07, 0.6]} c={DARK} /><O p={[-1.56, 0.92, -0.05]} s={[0.17, 0.17, 0.17]} c="#ffe9a0" />
  <B p={[-0.92, 1.06, -0.05]} s={[0.26, 0.55, 0.34]} c={TEAL} r={[0, 0, 0.18]} /><O p={[-1, 1.5, -0.05]} s={[0.32, 0.32, 0.32]} c="#a8714a" /><O p={[-0.99, 1.6, -0.05]} s={[0.36, 0.24, 0.36]} c={PINK} />
  <B p={[-1.15, 1.08, 0.12]} s={[0.42, 0.09, 0.09]} c="#a8714a" r={[0, 0, 0.25]} /><B p={[-0.98, 0.72, 0.12]} s={[0.36, 0.14, 0.12]} c="#3d5a8a" r={[0, 0, 0.3]} />
  <B p={[-0.95, 1.98, -0.05]} s={[1.05, 0.08, 0.7]} c={TEAL} />{[-1.4, -0.5].map((x) => <B key={x} p={[x, 1.4, -0.32]} s={[0.045, 1.16, 0.045]} c={DARK} />)}
  <Wheel x={-1.68} z={-0.05} R={0.36} roll={roll} /><Wheel x={-0.68} z={-0.18} R={0.36} roll={roll} />
</group>;

/** inside the house */
export const Room = () => <group scale={0.68}>
  <B p={[0, 7, -2.4]} s={[18, 14, 0.2]} c="#e6c68e" /><B p={[0, 0.7, -2.27]} s={[18, 1.4, 0.06]} c="#9a6a3a" />{range(45).map((i) => <B key={i} p={[-9 + i * 0.4, 0.7, -2.22]} s={[0.04, 1.4, 0.02]} c="#6b4426" />)}
  <B p={[0, 0.06, 12.5]} s={[18, 0.04, 30]} c="#b07a44" />{range(30).map((i) => <B key={'f' + i} p={[-9 + i * 0.6, 0.085, 12.5]} s={[0.025, 0.005, 30]} c="#7a4a28" />)}
  <B p={[0, 4.6, -2.15]} s={[18, 0.28, 0.3]} c="#6b4426" />{[-4.2, 0, 4.2].map((x) => <B key={x} p={[x, 3, -2.2]} s={[0.24, 6, 0.2]} c="#6b4426" />)}
  <Win p={[-2.1, 2.5, -2.25]} w={1.6} h={1.2} /><B p={[-2.1, 2.5, -2.12]} s={[1.6, 1.2, 0.01]} c="#bfe4ff" />{[-0.4, 0, 0.4].map((o) => <B key={o} p={[-2.1 + o, 2.5, -2.1]} s={[0.04, 1.2, 0.02]} c="#f4ead6" />)}{[-3.05, -1.15].map((x) => <B key={x} p={[x, 2.45, -2.08]} s={[0.36, 1.55, 0.08]} c="#c4332e" />)}
  {[1.3, 2.2, 3.1].map((x, i) => <group key={x}><B p={[x, 3 - (i % 2) * 0.25, -2.25]} s={[0.66, 0.8, 0.05]} c="#5a3a1e" /><B p={[x, 3 - (i % 2) * 0.25, -2.2]} s={[0.52, 0.66, 0.02]} c={['#8fb4c4', '#e9d596', '#d99a7e'][i]} /><O p={[x, 3 - (i % 2) * 0.25, -2.18]} s={[0.22, 0.28, 0.03]} c="#8a5a34" /></group>)}
  <Sign p={[-0.55, 3.2, -2.24]} w={0.8} h={0.7} text="HUNYO" bg="#f4ead6" fg="#c4332e" />
  <group position={[-2.3, 0, -1.5]}><B p={[0, 0.45, 0]} s={[2.2, 0.35, 0.8]} c="#3f7d5a" /><B p={[0, 0.95, -0.32]} s={[2.2, 0.8, 0.22]} c="#356a4c" />{[-1.15, 1.15].map((x) => <B key={x} p={[x, 0.68, 0]} s={[0.22, 0.6, 0.85]} c="#5a3a22" />)}{[-0.6, 0.6].map((x) => <B key={x} p={[x, 0.82, -0.1]} s={[0.5, 0.45, 0.18]} c="#f2b234" r={[-0.25, 0, 0.1]} />)}</group>
  <group position={[2.4, 0, -1.5]}><B p={[0, 0.5, 0]} s={[2, 1, 0.6]} c="#7a4a28" />{[-0.5, 0.5].map((x) => <O key={x} p={[x, 0.55, 0.32]} s={[0.08, 0.08, 0.05]} c="#f2c230" />)}<B p={[-0.3, 1.45, 0]} s={[1.1, 0.72, 0.16]} c="#222228" /><B p={[-0.3, 1.45, 0.09]} s={[0.98, 0.6, 0.01]} c="#5a8ac0" /><Pot p={[0.7, 1.02, 0]} />
    <C p={[1.45, 0.6, 0.2]} s={[0.07, 1.2, 0.07]} c="#c9c9cf" /><C p={[1.45, 1.35, 0.2]} s={[0.7, 0.1, 0.7]} c="#8fb4c4" r={[Math.PI / 2, 0, 0]} /></group>
</group>;
