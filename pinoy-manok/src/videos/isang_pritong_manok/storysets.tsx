// Fe del Mundo sets v3: BASKET ONLY fix (Railhie named the basket).
// v2 sets/signs/backgrounds unchanged; basket rebuilt + moved front-center,
// cast to the sides on basket beats (stage.ts).
// - Signs are hanging banners placed for the consistent +9deg camera (takes.ts),
//   inside the visible cone, above cast heads, never cropped/blocked.
// - Basket incubator is a CUTAWAY: outer basket front is open in the upper half
//   so inner basket + amber hot-water bottles in the gap + baby read instantly.
// - Detailed 3D depth: side walls, back wall, window, shelf jars, lampara FG,
//   banig FG, contact shadows, props at FG/MG/BG depths.
// NO background music for this video (Railhie) - frames only anyway; AUDIO null in set.tsx.
import React from 'react';
import * as THREE from 'three';
import {Sign} from './places';
type V3 = [number, number, number];
const box = new THREE.BoxGeometry(1, 1, 1), cyl = new THREE.CylinderGeometry(0.5, 0.5, 1, 18), ball = new THREE.SphereGeometry(0.5, 20, 14);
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
const Torus = ({p, rad, tube, c, s, r}: {p: V3; rad: number; tube: number; c: string; s?: V3; r?: V3}) =>
  <mesh geometry={new THREE.TorusGeometry(rad, tube, 10, 40)} material={mat(c)} position={p} scale={s ?? [1, 1, 1]} rotation={r ?? [Math.PI / 2, 0, 0]} castShadow />;
const range = (n: number) => Array.from({length: n}, (_, i) => i);
const Shadow = ({p, w, d}: {p: V3; w: number; d: number}) =>
  <C p={[p[0], 0.072, p[2]]} s={[w, 0.015, d]} c="#5a3a20" />;

/* ---------- hero prop v3: realistic woven bamboo basket incubator ----------
   Railhie named ONLY the basket. Fix: basket moves to the FRONT-CENTER between
   the cast (cast pushed to the sides in stage.ts for basket beats), baby lies
   INSIDE the inner basket (no floating giant head behind the cast), bottles sit
   in the visible gap between inner and outer walls through a woven cutaway. */
const frontGap = (a: number) => { // front sector (+z, a=PI/2) opened in cutaway
  let d = Math.abs(((a - Math.PI / 2) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI);
  return d < 0.86;
};
const RingSeg = ({y, r, tone, cut, thick = 0.02}: {y: number; r: number; tone: string; cut?: boolean; thick?: number}) => <group>
  {range(48).map((i) => {
    const a0 = i / 48 * Math.PI * 2, a1 = (i + 1) / 48 * Math.PI * 2;
    if (cut && frontGap((a0 + a1) / 2)) return null;
    // over-under weave: alternate segments sit slightly in/out
    const rr = r + (i % 2 ? 0.012 : -0.012);
    return <Stick key={i} r={thick} c={tone}
      a={[Math.cos(a0) * rr, y, Math.sin(a0) * rr * 0.76]} b={[Math.cos(a1) * rr, y, Math.sin(a1) * rr * 0.76]} />;
  })}
</group>;
/* One woven bamboo basket: tapered oval, dense vertical stakes, horizontal
   weft rings alternating bamboo tones, double-thick bound rim, base ring,
   side handles. cut=true opens the front-upper wall (diagram cutaway) so the
   inner basket + bottles + baby inside can be seen. */
const Woven = ({p, rTop, rBot, h, tone = '#c8955a', dark = '#9a6836', cut}: {p: V3; rTop: number; rBot: number; h: number; tone?: string; dark?: string; cut?: boolean}) => <group position={p}>
  {/* inner body shadow so weave never reads hollow; cutaway keeps back only via stakes/rings */}
  {!cut && <mesh geometry={new THREE.CylinderGeometry(rTop * 0.94, rBot * 0.94, h, 28, 1, true)}
    material={mat('#a8743c')} position={[0, h / 2, 0]} scale={[1, 1, 0.76]} castShadow />}
  {cut && <mesh geometry={new THREE.CylinderGeometry(rTop * 0.94, rBot * 0.94, h, 28, 1, true, Math.PI * 0.42, Math.PI * 1.16)}
    material={mat('#6b4426')} position={[0, h / 2, 0]} scale={[1, 1, 0.76]} castShadow />}
  <C p={[0, 0.025, 0]} s={[rBot * 2, 0.05, rBot * 1.52]} c="#7a4e26" />{/* woven base */}
  <RingSeg y={0.05} r={rBot} tone="#6b4426" thick={0.03} />{/* base ring */}
  {range(9).map((i) => { const t = i / 8, r = rBot + (rTop - rBot) * t;
    return <RingSeg key={i} y={0.06 + t * (h - 0.1)} r={r} tone={i % 2 ? tone : dark} cut={cut && i >= 3} thick={0.021} />; })}
  {range(44).map((i) => { const a = i / 44 * Math.PI * 2, isFront = frontGap(a);
    const topY = cut && isFront ? h * 0.3 : h; // front stakes stop low = cut edge
    const rT = rBot + (rTop - rBot) * (topY / h);
    return <Stick key={'v' + i} a={[Math.cos(a) * rBot, 0.02, Math.sin(a) * rBot * 0.76]}
      b={[Math.cos(a) * rT, topY, Math.sin(a) * rT * 0.76]} r={0.015} c={i % 2 ? '#e0b878' : '#a8743c'} />; })}
  {/* double bound rim */}
  <RingSeg y={h} r={rTop} tone="#6b4426" cut={cut} thick={0.034} />
  <RingSeg y={h - 0.055} r={rTop - 0.012} tone="#8a5a2e" cut={cut} thick={0.024} />
  {cut && [-0.86, 0.86].map((da) => { const a = Math.PI / 2 + da; // cut-edge posts
    return <Stick key={da} a={[Math.cos(a) * rBot, 0, Math.sin(a) * rBot * 0.76]}
      b={[Math.cos(a) * rTop, h, Math.sin(a) * rTop * 0.76]} r={0.036} c="#6b4426" />; })}
  {/* side handles */}
  {[-1, 1].map((sx) => <Torus key={sx} p={[sx * (rTop + 0.015), h - 0.04, 0]} rad={0.11} tube={0.022} c="#7a4e26" r={[0, Math.PI / 2, 0]} />)}
</group>;
/* Amber glass hot-water bottle: rounded shoulders, neck, cap, label, highlight */
const Bottle = ({p, s = 1}: {p: V3; s?: number}) => <group position={p} scale={s}>
  <C p={[0, 0.13, 0]} s={[0.15, 0.26, 0.15]} c="#c96a1e" />
  <O p={[0, 0.26, 0]} s={[0.15, 0.1, 0.15]} c="#d9822e" />
  <C p={[0, 0.32, 0]} s={[0.07, 0.09, 0.07]} c="#a85418" />
  <C p={[0, 0.385, 0]} s={[0.085, 0.045, 0.085]} c="#5a3a22" />
  <C p={[0, 0.12, 0]} s={[0.158, 0.13, 0.158]} c="#f4ead6" />
  <B p={[0, 0.12, 0.076]} s={[0.07, 0.055, 0.015]} c="#d0392f" />
  <B p={[-0.04, 0.16, 0.068]} s={[0.028, 0.18, 0.015]} c="#ffe9c4" />
</group>;
const Steam = ({p, c = '#fff3d6', n = 4}: {p: V3; c?: string; n?: number}) => <group position={p}>
  {range(n).map((i) => <O key={i} p={[Math.sin(i * 1.7) * 0.045, i * 0.075, 0]} s={[0.04 + i * 0.01, 0.07, 0.028]} c={c} />)}
</group>;
/* Baby LYING inside the basket: head on a pillow at left, blanket body to the
   right, tiny hand out. Sized to fit the inner basket, never floating. */
const Baby = ({p, s = 1, warm}: {p: V3; s?: number; warm?: boolean}) => <group position={p} scale={s}>
  <O p={[-0.24, -0.02, 0]} s={[0.34, 0.14, 0.34]} c="#f4ead6" />{/* pillow */}
  <O p={[0.1, -0.02, 0]} s={[0.72, 0.25, 0.46]} c={warm ? '#e05a84' : '#4a86c4'} />{/* blanket body */}
  <O p={[0.1, 0.05, 0.02]} s={[0.62, 0.17, 0.4]} c={warm ? '#f08aa8' : '#7ab0dc'} />
  {[-0.06, 0.12, 0.3].map((x, i) => <O key={x} p={[x, -0.03, 0.17]} s={[0.06, 0.18, 0.18]} c={i % 2 ? '#f4ead6' : (warm ? '#c23a64' : '#5a94cc')} />)}
  <O p={[-0.08, 0.12, 0.2]} s={[0.09, 0.09, 0.09]} c="#c08a5e" />{/* tiny hand */}
  {/* head resting on pillow */}
  <O p={[-0.26, 0.11, 0.06]} s={[0.39, 0.39, 0.36]} c="#c08a5e" />
  <O p={[-0.26, 0.27, 0.02]} s={[0.34, 0.15, 0.31]} c="#2a1a12" />
  {[-1, 1].map((sg) => <group key={sg}>
    <O p={[-0.26 + sg * 0.17, 0.09, 0.06]} s={[0.06, 0.08, 0.05]} c="#c08a5e" />
    <B p={[-0.26 + sg * 0.075, 0.12, 0.225]} s={[0.07, 0.022, 0.015]} c="#241726" r={[0, 0, sg * -0.18]} />
    <B p={[-0.26 + sg * 0.075, 0.18, 0.22]} s={[0.06, 0.016, 0.015]} c="#4a2c1a" r={[0, 0, sg * 0.15]} />
    <O p={[-0.26 + sg * 0.12, 0.03, 0.21]} s={[0.085, 0.055, 0.025]} c="#e88a7a" />
  </group>)}
  <O p={[-0.26, 0.06, 0.23]} s={[0.035, 0.045, 0.025]} c="#a8714a" />
  <O p={[-0.26, -0.015, 0.22]} s={[0.06, 0.035, 0.025]} c="#8a3a2e" />
</group>;
const Table = ({p, w = 2.15}: {p: V3; w?: number}) => <group position={p}>
  <B p={[0, 0.58, 0]} s={[w, 0.09, 0.68]} c="#8a5a32" />
  <B p={[0, 0.64, 0]} s={[w - 0.08, 0.03, 0.6]} c="#c8432a" />
  {[-0.3, 0, 0.3].map((x) => <B key={x} p={[x * w / 2, 0.66, 0]} s={[0.09, 0.015, 0.6]} c="#f2b234" />)}
  {[-1, 1].map((sx) => [-1, 1].map((sz) =>
    <B key={sx + ',' + sz} p={[sx * (w / 2 - 0.13), 0.29, sz * 0.24]} s={[0.11, 0.58, 0.11]} c="#5a3a22" />))}
  <B p={[0, 0.18, 0.24]} s={[w - 0.3, 0.07, 0.05]} c="#6b4426" />
</group>;
/* Low bamboo stand the incubator sits on, front-center between the cast */
const Stand = () => <group>
  <B p={[0, 0.4, 0]} s={[1.62, 0.07, 0.86]} c="#8a5a32" />
  <B p={[0, 0.445, 0]} s={[1.54, 0.025, 0.78]} c="#c9a868" />
  {range(6).map((i) => <B key={i} p={[-0.65 + i * 0.26, 0.46, 0]} s={[0.07, 0.012, 0.78]} c={i % 2 ? '#a8503c' : '#5c7a3a'} />)}
  {[-1, 1].map((sx) => [-1, 1].map((sz) =>
    <B key={sx + ',' + sz} p={[sx * 0.68, 0.19, sz * 0.32]} s={[0.1, 0.38, 0.1]} c="#5a3a22" />))}
  <B p={[0, 0.12, 0.32]} s={[1.3, 0.06, 0.05]} c="#6b4426" />
</group>;
/** mode: nested cutaway hero / two separate / covered / pagasa / plain crib.
    Placed FRONT-CENTER (z ~ -0.1 in scenes); cast stands at the sides behind it. */
export const BasketIncubator = ({p, mode = 'nested'}: {p: V3; mode?: string}) => <group position={p} scale={0.92}>
  <Shadow p={[0, 0, 0.12]} w={2.0} d={0.95} />
  <Stand />
  {mode === 'two' ? <group>
    {/* malaki (left, empty) + maliit (right, baby inside), both LARGE in front */}
    <Woven p={[-0.44, 0.46, 0]} rTop={0.42} rBot={0.33} h={0.5} tone="#c8955a" />
    <Woven p={[0.46, 0.46, 0.02]} rTop={0.34} rBot={0.26} h={0.42} tone="#e8c084" dark="#c8955a" />
    <Baby p={[0.46, 0.9, 0.08]} s={0.82} />
    <Bottle p={[0.02, 0.46, 0.3]} s={1.05} />
  </group> : mode === 'crib' ? <group>
    <Woven p={[0, 0.46, 0]} rTop={0.58} rBot={0.45} h={0.5} />
    <Baby p={[0.02, 1.02, 0.04]} s={1.04} />
  </group> : <group>
    {/* OUTER malaking basket, front-upper wall cut away */}
    <Woven p={[0, 0.46, 0]} rTop={0.62} rBot={0.48} h={0.54} tone="#b07a3e" dark="#8a5a2e" cut />
    {/* INNER maliit na basket nested inside, rim just above outer rim */}
    <Woven p={[0, 0.62, -0.06]} rTop={0.45} rBot={0.35} h={0.44} tone="#e8c084" dark="#c8955a" />
    {/* hot-water bottles in the GAP between the walls, front row + sides */}
    {[-0.31, 0, 0.31].map((x) => <Bottle key={x} p={[x, 0.56, 0.31]} s={1.12} />)}
    {[-0.52, 0.52].map((x) => <Bottle key={x} p={[x, 0.56, 0.08]} s={1.12} />)}
    {/* baby lying INSIDE the inner basket */}
    <Baby p={[0.03, 1.14, 0.02]} s={1.06} warm={mode !== 'nested'} />
    {mode === 'covered' && <group>{/* cloth draped over the back half, baby face clear */}
      <O p={[0.02, 1.16, -0.3]} s={[1.15, 0.62, 0.55]} c="#2f6f73" />
      <O p={[0.02, 1.24, -0.24]} s={[1.0, 0.5, 0.46]} c="#3f8a8e" />
      {[-0.55, 0.59].map((x) => <B key={x} p={[x, 0.86, -0.12]} s={[0.14, 0.52, 0.4]} c="#2f6f73" />)}
    </group>}
    {mode === 'pagasa' && <group>
      {range(5).map((i) => <O key={i} p={[-0.52 + i * 0.26, 1.34 + (i % 2) * 0.09, 0.02]} s={[0.07, 0.13, 0.035]} c="#ffd98a" />)}
    </group>}
  </group>}
</group>;

/* ---------- shared set pieces ---------- */
const Floor = ({c = '#a8763e'}: {c?: string}) => <group>
  <B p={[0, 0.03, 1.6]} s={[13, 0.06, 13]} c={c} />
  {range(15).map((i) => <B key={i} p={[-4.2 + i * 0.6, 0.065, -0.4]} s={[0.035, 0.012, 7]} c="#6b4426" />)}
  {range(6).map((i) => <B key={'x' + i} p={[0, 0.064, -2.6 + i * 1.05]} s={[8, 0.01, 0.03]} c="#7a5230" />)}
  {/* banig foreground mat: fills bottom of frame, FG depth */}
  <group position={[-0.08, 0, 0.68]}>
    <B p={[0, 0.075, 0]} s={[2.7, 0.03, 1.35]} c="#c9a868" />
    {range(7).map((i) => <B key={i} p={[-1.05 + i * 0.35, 0.095, 0]} s={[0.1, 0.015, 1.35]} c={i % 2 ? '#a8503c' : '#5c7a3a'} />)}
    {range(3).map((i) => <B key={'r' + i} p={[0, 0.096, -0.38 + i * 0.38]} s={[2.7, 0.012, 0.05]} c="#f4ead6" />)}
  </group>
</group>;
/** hanging banner sign, placed for +9deg camera: fully in frame, above heads */
const Banner = ({text, bg, p = [-0.1, 2.34, -1.72], w = 1.46}: {text: string; bg: string; p?: V3; w?: number}) => <group position={p}>
  <B p={[0, 0, -0.04]} s={[w + 0.08, 0.38, 0.05]} c="#5a3a22" />
  <Sign p={[0, 0, 0]} w={w} h={0.32} text={text} bg={bg} />
  {[-1, 1].map((sx) => <Stick key={sx} a={[sx * (w / 2 - 0.08), 0.17, -0.02]} b={[sx * (w / 2 + 0.12), 0.85, -0.1]} r={0.014} c="#33261f" />)}
</group>;
const BahayWall = ({night, sunrise}: {night?: boolean; sunrise?: boolean}) => <group>
  {/* back wall */}
  <B p={[-0.3, 2.1, -3.15]} s={[9, 4.4, 0.3]} c={night ? '#7a6248' : '#e0b878'} />
  {range(22).map((i) => <B key={i} p={[-4.4 + i * 0.4, 2.1, -2.97]} s={[0.05, 4.4, 0.03]} c={night ? '#5f4a34' : '#b98a4e'} />)}
  <B p={[-0.3, 2.62, -2.95]} s={[9, 0.22, 0.42]} c="#6b4426" />
  {/* SIDE WALLS (3D depth) */}
  <B p={[-2.05, 2.0, -1.55]} s={[3.6, 4.2, 0.2]} c={night ? '#6b543c' : '#cfa15e'} r={[0, 1.12, 0]} />
  <B p={[1.95, 2.0, -1.85]} s={[3.6, 4.2, 0.2]} c={night ? '#5f4a34' : '#bd9252'} r={[0, -1.12, 0]} />
  {range(5).map((i) => <B key={'l' + i} p={[-1.72 - i * 0.16, 0.75 + i * 0.62, -0.72 - i * 0.42]} s={[0.07, 0.09, 1.15]} c="#8a6238" r={[0, 1.12, 0]} />)}
  {range(5).map((i) => <B key={'r' + i} p={[1.62 + i * 0.16, 0.75 + i * 0.62, -1.05 - i * 0.42]} s={[0.07, 0.09, 1.15]} c="#7a5230" r={[0, -1.12, 0]} />)}
  {/* window left-back: night / sunrise / day */}
  <group position={[-1.08, 1.66, -2.96]}>
    <B p={[0, 0, 0]} s={[1.1, 1.2, 0.08]} c="#f4ead6" />
    <B p={[0, 0, 0.05]} s={[0.92, 1.02, 0.04]} c={night ? '#1e2c4a' : sunrise ? '#ffb36a' : '#bfe4ff'} />
    {night ? <group><O p={[0.24, 0.28, 0.09]} s={[0.3, 0.3, 0.03]} c="#f6efdc" />
      {range(8).map((i) => <O key={i} p={[-0.36 + (i * 0.23) % 0.75, 0.38 - (i % 3) * 0.34, 0.09]} s={[0.045, 0.045, 0.02]} c="#ffffff" />)}</group>
      : <O p={[0.2, sunrise ? -0.22 : 0.24, 0.08]} s={[0.44, 0.44, 0.03]} c="#ffe9a0" />}
    <B p={[0, 0, 0.09]} s={[0.05, 1.02, 0.02]} c="#f4ead6" /><B p={[0, 0, 0.09]} s={[0.92, 0.05, 0.02]} c="#f4ead6" />
    {[-0.66, 0.66].map((x) => <B key={x} p={[x, -0.04, 0.08]} s={[0.26, 1.42, 0.06]} c="#c8432a" />)}
    <B p={[0, -0.68, 0.12]} s={[1.3, 0.08, 0.24]} c="#8a5a32" />
  </group>
  {/* shelf with jars right-back + framed picture */}
  <group position={[0.48, 1.42, -2.92]}>
    <B p={[0, -0.34, 0]} s={[1.35, 0.08, 0.42]} c="#7a4a28" />
    <B p={[0, 0.34, 0]} s={[1.35, 0.08, 0.42]} c="#7a4a28" />
    {[-0.48, -0.16, 0.16, 0.48].map((x, i) => <group key={x}>
      <C p={[x, -0.1, 0]} s={[0.21, 0.4, 0.21]} c={['#2e8fc4', '#d94f3a', '#3fae5a', '#f2b234'][i]} />
      <C p={[x, 0.15, 0]} s={[0.1, 0.1, 0.1]} c="#5a3a22" /></group>)}
    {[-0.4, 0, 0.4].map((x, i) => <group key={'u' + x}>
      <C p={[x, 0.55, 0]} s={[0.18, 0.34, 0.18]} c={['#e8456a', '#f4ead6', '#2f6f73'][i]} />
      <C p={[x, 0.76, 0]} s={[0.09, 0.09, 0.09]} c="#5a3a22" /></group>)}
  </group>
  {/* hanging unlit bulb (walang kuryente) left */}
  <Stick a={[-1.55, 2.7, -2.2]} b={[-1.55, 2.08, -2.2]} r={0.015} c="#33261f" />
  <O p={[-1.55, 1.95, -2.2]} s={[0.17, 0.23, 0.17]} c={night ? '#8d9096' : '#ffd98a'} />
  {/* folded blankets + jar, MG sides */}
  <group position={[0.92, 0, -0.85]}>
    {range(3).map((i) => <B key={i} p={[0, 0.16 + i * 0.17, 0]} s={[0.62, 0.16, 0.46]} c={['#2f6f73', '#e8456a', '#f2b234'][i]} r={[0, i * 0.14, 0]} />)}
  </group>
  <group position={[-1.02, 0, -1.15]}>
    <O p={[0, 0.3, 0]} s={[0.52, 0.62, 0.52]} c="#b4552f" />
    <C p={[0, 0.64, 0]} s={[0.3, 0.14, 0.3]} c="#8a3a22" />
  </group>
  <Shadow p={[-0.46, 0, -0.26]} w={0.85} d={0.5} />
  <Shadow p={[0.46, 0, -0.4]} w={0.85} d={0.5} />
</group>;
const Lampara = ({p}: {p: V3}) => <group position={p}>
  <B p={[0, 0.26, 0]} s={[0.56, 0.52, 0.56]} c="#6b4426" />
  <C p={[0, 0.66, 0]} s={[0.3, 0.28, 0.3]} c="#8a4a1e" />
  <O p={[0, 0.92, 0]} s={[0.21, 0.32, 0.21]} c="#ffd98a" />
  <O p={[0, 0.92, 0.06]} s={[0.1, 0.18, 0.08]} c="#fff3d6" />
  <mesh geometry={new THREE.ConeGeometry(0.32, 0.36, 16, 1, true)} material={mat('#c8955a')} position={[0, 1.14, 0]} castShadow />
  <Stick a={[0.14, 0.78, 0]} b={[0.32, 1.0, 0]} r={0.02} c="#5a3a22" />
  <Shadow p={[0, 0, 0.1]} w={0.8} d={0.55} />
</group>;
const Cross = ({p, s = 1}: {p: V3; s?: number}) => <group position={p} scale={s}>
  <B p={[0, 0, 0]} s={[0.34, 1.0, 0.08]} c="#d0392f" /><B p={[0, 0, 0]} s={[1.0, 0.34, 0.08]} c="#d0392f" />
</group>;
const Tree = ({p, s = 1}: {p: V3; s?: number}) => <group position={p} scale={s}>
  <Stick a={[0, 0, 0]} b={[0.12, 1.7, 0]} r={0.13} c="#6b4426" />
  {[[0, 2.25, 0, 1.7], [-0.65, 1.9, 0.1, 1.15], [0.7, 2.0, -0.1, 1.25]].map((q, i) =>
    <O key={i} p={[q[0], q[1], q[2]] as V3} s={[q[3], q[3] * 0.85, q[3] * 0.8]} c={i ? '#3f7a2c' : '#5c9a34'} />)}
  <Shadow p={[0, 0, 0.15]} w={1.1} d={0.6} />
</group>;
const Tears = () => <group>
  {/* nanay at x=-0.42, head centre y~1.29: tears on both cheeks, falling */}
  {[[-1.12, 1.08], [-1.14, 0.88], [-0.68, 1.02], [-0.66, 0.8]].map(([x, y], i) => <group key={i} position={[x, y, -0.02]}>
    <O p={[0, 0, 0]} s={[0.065, 0.1, 0.04]} c="#5aa8d9" />
    <mesh geometry={new THREE.ConeGeometry(0.033, 0.09, 12)} material={mat('#5aa8d9')} position={[0, 0.1, 0]} castShadow />
    <O p={[-0.02, 0.02, 0.03]} s={[0.03, 0.05, 0.02]} c="#dff2ff" />
  </group>)}
</group>;

/* ---------- scenes ---------- */
const HookBasket = () => <group><Floor /><BahayWall />
  <BasketIncubator p={[0, 0, -0.38]} />
  <Lampara p={[-1.32, 0, -0.55]} />
  <Banner text="BASKET = INCUBATOR?" bg="#7a4a22" />
</group>;
const BarrioGabi = ({iyak}: {iyak?: boolean}) => <group><Floor c="#8a6238" /><BahayWall night />
  <BasketIncubator p={[0, 0, -0.38]} mode="crib" />
  <Lampara p={[-1.32, 0, -0.55]} />
  <Tears />
  <Banner text={iyak ? 'UMIIYAK ANG NANAY' : 'WALANG KURYENTE'} bg="#2c4468" />
</group>;
const FeIntro = () => <group><Floor /><BahayWall />
  <BasketIncubator p={[0, 0, -0.38]} mode="crib" />
  <Cross p={[-1.02, 1.82, -2.35]} s={0.4} />
  {/* doctor bag FG right, fully visible */}
  <group position={[0.98, 0, -0.3]} scale={0.85}><B p={[0, 0.26, 0]} s={[0.74, 0.52, 0.44]} c="#5a3a22" />
    <B p={[0, 0.55, 0]} s={[0.76, 0.09, 0.46]} c="#7a4a28" /><Cross p={[0, 0.26, 0.24]} s={0.32} />
    <Torus p={[0, 0.68, 0]} rad={0.19} tube={0.032} c="#33261f" r={[0, 0, 0]} />
    <Shadow p={[0, 0, 0.1]} w={0.95} d={0.55} /></group>
  <Banner text="DOKTOR FE DEL MUNDO" bg="#24585c" w={1.62} />
</group>;
const BasketScene = ({mode, sign}: {mode: string; sign: string}) => <group>
  <Floor /><BahayWall sunrise={mode === 'pagasa'} />
  <BasketIncubator p={[0, 0, -0.38]} mode={mode} />
  <Lampara p={[-1.32, 0, -0.55]} />
  <Banner text={sign} bg="#24585c" w={sign.length > 17 ? 1.62 : 1.46} />
</group>;
const BahayBenta = () => <group>
  <B p={[0, 0.03, 1.6]} s={[13, 0.06, 13]} c="#7a9a4a" />
  {range(16).map((i) => <O key={i} p={[-3.6 + i * 0.5, 0.09, -1.7 - (i % 3) * 0.55]} s={[0.36, 0.17, 0.32]} c={i % 2 ? '#5c9a34' : '#3f7a2c'} />)}
  {/* stone path foreground */}
  {range(5).map((i) => <C key={'p' + i} p={[-0.12 + (i % 2) * 0.16, 0.07, 1.15 - i * 0.42]} s={[0.78, 0.03, 0.5]} c="#c9b896" />)}
  {/* Fe's house with side depth */}
  <group position={[-0.1, 0, -2.85]}>
    <B p={[0, 1.3, 0]} s={[4.4, 2.6, 0.5]} c="#f2d8a0" />
    <B p={[-2.35, 1.25, 0.55]} s={[2.2, 2.5, 0.4]} c="#e2c48c" r={[0, 0.85, 0]} />
    <B p={[2.35, 1.25, 0.55]} s={[2.2, 2.5, 0.4]} c="#d8b978" r={[0, -0.85, 0]} />
    {range(11).map((i) => <B key={i} p={[-1.9 + i * 0.38, 1.3, 0.28]} s={[0.04, 2.6, 0.03]} c="#d8b978" />)}
    <mesh geometry={new THREE.ConeGeometry(3.5, 1.45, 4)} material={mat('#b4552f')} position={[0, 3.3, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1, 1, 0.55]} castShadow />
    <B p={[-0.42, 0.92, 0.3]} s={[0.92, 1.84, 0.08]} c="#6b4426" /><O p={[-0.12, 0.92, 0.38]} s={[0.09, 0.09, 0.05]} c="#ffd23f" />
    {[0.55, 1.45].map((x) => <group key={x} position={[x, 1.7, 0.3]}>
      <B p={[0, 0, 0]} s={[0.82, 0.92, 0.06]} c="#f4ead6" /><B p={[0, 0, 0.04]} s={[0.66, 0.76, 0.03]} c="#9fc8e8" />
      <B p={[0, 0, 0.07]} s={[0.04, 0.76, 0.02]} c="#f4ead6" /></group>)}
    <B p={[0, 0.18, 0.55]} s={[3.2, 0.16, 0.9]} c="#c9b896" />
  </group>
  <Tree p={[-2.15, 0, -2.5]} s={0.88} /><Tree p={[1.85, 0, -2.6]} s={0.8} />
  {/* fence sides FG/MG */}
  {[-1.45, 1.25].map((fx) => <group key={fx} position={[fx, 0, -0.75]}>
    {range(4).map((i) => <B key={i} p={[i * 0.24 - 0.36, 0.42, 0]} s={[0.07, 0.84, 0.07]} c="#8a6238" />)}
    <B p={[0, 0.62, 0.02]} s={[1.05, 0.07, 0.05]} c="#a8763e" /></group>)}
  {/* money table center + DEED easel right FG, fully readable */}
  <Table p={[0, 0, -0.95]} w={1.35} />
  <group position={[-0.82, 0.52, 0.18]}>
    {range(4).map((i) => <B key={i} p={[0, 0.05 + i * 0.045, 0]} s={[0.58, 0.04, 0.32]} c={i % 2 ? '#7ab648' : '#a8d878'} r={[0, i * 0.14, 0]} />)}
    {range(3).map((i) => <C key={'c' + i} p={[0.48, 0.04 + i * 0.035, 0.05]} s={[0.2, 0.03, 0.2]} c="#f2c234" />)}
  </group>
  <group position={[0, 0.42, 0.22]}>
    <B p={[0, 0.3, -0.03]} s={[0.6, 0.66, 0.05]} c="#fffdf4" />
    <Sign p={[0, 0.48, 0.01]} w={0.44} h={0.26} text="DEED" bg="#fffdf4" fg="#2a2630" />
    {range(3).map((i) => <B key={i} p={[0, 0.24 - i * 0.12, 0.01]} s={[0.42 - i * 0.06, 0.04, 0.02]} c="#8d9096" />)}
    <O p={[0.16, 0.08, 0.02]} s={[0.13, 0.13, 0.03]} c="#d0392f" />
  </group>
  {[-1.05, -0.8, 0.85, 1.1].map((x, i) => <group key={'fg' + x} position={[x, 0, 0.55]}>
    <O p={[0, 0.16, 0]} s={[0.5, 0.34, 0.4]} c={i % 2 ? '#5c9a34' : '#3f7a2c'} />
    {range(4).map((j) => <O key={j} p={[-0.16 + j * 0.11, 0.3, 0.16]} s={[0.09, 0.09, 0.05]} c={['#e8456a', '#ffd23f', '#ffffff'][j % 3]} />)}
  </group>)}
  <Shadow p={[-0.46, 0, -0.26]} w={0.85} d={0.5} /><Shadow p={[0.46, 0, -0.4]} w={0.85} d={0.5} />
  <Banner text="IBINENTA ANG BAHAY" bg="#d0392f" p={[-0.08, 2.3, -1.75]} w={1.46} />
</group>;
const Ospital = () => <group>
  <B p={[0, 0.03, 1.6]} s={[13, 0.06, 13]} c="#9aa0a8" />
  <B p={[-0.1, 0.07, 0.55]} s={[2.7, 0.04, 1.7]} c="#c9ccd2" />
  {range(5).map((i) => <B key={'pv' + i} p={[-1.2 + i * 0.6, 0.095, 0.7]} s={[0.04, 0.012, 1.5]} c="#9aa0a8" />)}
  <B p={[-0.1, 0.096, 1.18]} s={[2.7, 0.012, 0.14]} c="#d0392f" />
  {[-1.05, 0.95].map((x) => <group key={'pl' + x} position={[x, 0, 0.45]}>
    <B p={[0, 0.18, 0]} s={[0.55, 0.36, 0.45]} c="#8d8780" />
    <O p={[0, 0.48, 0]} s={[0.55, 0.4, 0.45]} c="#5c9a34" />
    {range(3).map((j) => <O key={j} p={[-0.15 + j * 0.15, 0.62, 0.16]} s={[0.09, 0.09, 0.05]} c="#e8456a" />)}
  </group>)}
  {range(4).map((i) => <B key={'s' + i} p={[-0.15, 0.06 + i * 0.02, -0.55 - i * 0.34]} s={[2.5 - i * 0.25, 0.05, 0.36]} c="#d8dce2" />)}
  {/* hospital facade with side wings = depth */}
  <group position={[-0.28, 0, -3.0]}>
    <B p={[0, 1.85, 0]} s={[5.4, 3.7, 0.6]} c="#f6f3ec" />
    <B p={[-2.95, 1.7, 0.7]} s={[2.6, 3.4, 0.5]} c="#e8e2d4" r={[0, 0.8, 0]} />
    <B p={[2.95, 1.7, 0.7]} s={[2.6, 3.4, 0.5]} c="#ded6c6" r={[0, -0.8, 0]} />
    <B p={[0, 3.82, 0]} s={[5.7, 0.34, 0.95]} c="#2f6f73" />
    <B p={[0, 0.32, 0.32]} s={[5.4, 0.64, 0.05]} c="#2f6f73" />
    {[-2.0, -1.05, 1.05, 2.0].map((x) => [1.5, 2.7].map((y) =>
      <group key={x + ',' + y} position={[x, y, 0.33]}>
        <B p={[0, 0, 0]} s={[0.72, 0.92, 0.05]} c="#d8e4ea" /><B p={[0, 0, 0.035]} s={[0.58, 0.78, 0.03]} c="#7fb6d9" />
        <B p={[0, 0, 0.06]} s={[0.04, 0.78, 0.02]} c="#f6f3ec" /></group>))}
    <B p={[0, 1.0, 0.36]} s={[1.35, 2.0, 0.08]} c="#24585c" />
    <B p={[0, 1.0, 0.42]} s={[0.05, 2.0, 0.03]} c="#f6f3ec" />
  </group>
  {/* portico columns MG */}
  {[-1.28, 0.78].map((x) => <group key={x}>
    <C p={[x, 1.35, -2.05]} s={[0.32, 2.7, 0.32]} c="#e8e2d4" />
    <B p={[x, 2.78, -2.05]} s={[0.48, 0.18, 0.48]} c="#d8d0be" />
    <B p={[x, 0.12, -2.05]} s={[0.5, 0.24, 0.5]} c="#d8d0be" /></group>)}
  <Cross p={[-1.55, 2.32, -2.35]} s={0.5} />
  <Tree p={[-2.2, 0, -2.4]} s={0.85} /><Tree p={[1.9, 0, -2.5]} s={0.78} />
  <BasketIncubator p={[0, 0, -0.38]} mode="covered" />
  {/* 1957 signpost right FG, fully readable */}
  <group position={[-0.6, 0, 0.14]}>
    <Stick a={[-0.22, 0, 0]} b={[-0.22, 0.42, 0]} r={0.03} c="#5a3a22" />
    <Stick a={[0.22, 0, 0]} b={[0.22, 0.42, 0]} r={0.03} c="#5a3a22" />
    <B p={[0, 0.52, -0.03]} s={[0.66, 0.42, 0.05]} c="#5a3a22" />
    <Sign p={[0, 0.52, 0.01]} w={0.58} h={0.34} text="1957" bg="#d0392f" />
    <Shadow p={[0, 0, 0.1]} w={0.7} d={0.45} />
  </group>
  <Shadow p={[-0.46, 0, -0.26]} w={0.85} d={0.5} /><Shadow p={[0.46, 0, -0.4]} w={0.85} d={0.5} />
  <Banner text="OSPITAL NG MGA BATA" bg="#24585c" p={[-0.08, 2.32, -1.8]} w={1.52} />
</group>;
const Scientist = () => <group><Floor c="#7a4a3a" />
  <B p={[-0.3, 2.1, -3.15]} s={[9, 4.4, 0.3]} c="#3d4a66" />
  {range(9).map((i) => <B key={i} p={[-3.8 + i * 0.95, 2.1, -2.97]} s={[0.5, 4.4, 0.03]} c={i % 2 ? '#46587a' : '#35425c'} />)}
  <B p={[-2.05, 2.0, -1.55]} s={[3.6, 4.2, 0.2]} c="#35425c" r={[0, 1.12, 0]} />
  <B p={[1.95, 2.0, -1.85]} s={[3.6, 4.2, 0.2]} c="#2e3a50" r={[0, -1.12, 0]} />
  {/* big gold medal center, between/above cast heads */}
  <group position={[-0.05, 0, -1.05]}>
    <Table p={[0, 0, 0]} w={1.5} />
    <Stick a={[-0.26, 1.6, 0]} b={[-0.09, 1.34, 0]} r={0.1} c="#d0392f" />
    <Stick a={[0.26, 1.6, 0]} b={[0.09, 1.34, 0]} r={0.1} c="#2e5aa8" />
    <C p={[0, 1.1, 0]} s={[0.92, 0.14, 0.92]} c="#f2c234" r={[Math.PI / 2, 0, 0]} />
    <C p={[0, 1.1, 0.08]} s={[0.76, 0.06, 0.76]} c="#ffd98a" r={[Math.PI / 2, 0, 0]} />
    <O p={[0, 1.1, 0.13]} s={[0.3, 0.3, 0.06]} c="#e8a51c" />
    {range(8).map((i) => <O key={i} p={[Math.cos(i * 0.785) * 0.35, 1.1 + Math.sin(i * 0.785) * 0.35, 0.12]} s={[0.07, 0.07, 0.04]} c="#fff3d6" />)}
  </group>
  {/* flags both sides */}
  {[[-1.9, -1.9], [1.5, -2.1]].map(([x, z]) => <group key={x} position={[x, 0, z]}>
    <Stick a={[0, 0, 0]} b={[0, 2.35, 0]} r={0.035} c="#8d9096" />
    <O p={[0, 2.42, 0]} s={[0.09, 0.09, 0.09]} c="#f2c234" />
    <B p={[0.4, 2.12, 0]} s={[0.8, 0.34, 0.03]} c="#2e5aa8" />
    <B p={[0.4, 1.86, 0.01]} s={[0.8, 0.2, 0.03]} c="#d0392f" />
    <O p={[0.16, 2.0, 0.03]} s={[0.17, 0.17, 0.03]} c="#ffd23f" /></group>)}
  <Shadow p={[-0.46, 0, -0.26]} w={0.85} d={0.5} /><Shadow p={[0.46, 0, -0.4]} w={0.85} d={0.5} />
  <Banner text="NATIONAL SCIENTIST 1980" bg="#8a6a1e" w={1.78} p={[-0.1, 2.46, -1.9]} />
  <Banner text="FE DEL MUNDO" bg="#5a3a22" w={1.3} p={[-0.1, 2.08, -1.78]} />
</group>;
const Ending = () => <group><Floor /><BahayWall sunrise />
  <BasketIncubator p={[0, 0, -0.38]} />
  <Lampara p={[-1.32, 0, -0.55]} />
  <Banner text="BAKIT HINDI SIYA KILALA?" bg="#7a4a22" w={1.66} />
</group>;

export const Backdrop = ({kind}: {kind: string}) => {
  if (kind === 'hook_basket') return <HookBasket />;
  if (kind === 'barrio_gabi') return <BarrioGabi />;
  if (kind === 'barrio_iyak') return <BarrioGabi iyak />;
  if (kind === 'fe_intro') return <FeIntro />;
  if (kind === 'basket_dalawa') return <BasketScene mode="two" sign="MALAKI AT MALIIT" />;
  if (kind === 'basket_nested') return <BasketScene mode="nested" sign="MAINIT NA TUBIG" />;
  if (kind === 'basket_takip') return <BasketScene mode="covered" sign="TINAKPAN = MAINIT" />;
  if (kind === 'pagasa') return <BasketScene mode="pagasa" sign="MAY INIT, MAY PAG-ASA" />;
  if (kind === 'bahay_benta') return <BahayBenta />;
  if (kind === 'ospital_1957') return <Ospital />;
  if (kind === 'scientist_1980') return <Scientist />;
  if (kind === 'ending') return <Ending />;
  return null;
};
export const INTERIOR_SETS = new Set(['hook_basket','barrio_gabi','barrio_iyak','fe_intro','basket_dalawa','basket_nested','basket_takip','pagasa','bahay_benta','ospital_1957','scientist_1980','ending']);
