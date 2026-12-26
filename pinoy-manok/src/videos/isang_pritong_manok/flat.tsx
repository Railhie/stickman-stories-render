// Flat 2D vehicles (facing left), drawn on planes so 2D characters can sit inside and in front.
import React from 'react';
import * as THREE from 'three';
type G = CanvasRenderingContext2D; type Pt = [number, number];
export type Kind = 'tricycle' | 'jeepney' | 'pedicab' | 'sorbetes';
const PINK = '#e8647a', TEAL = '#1f8f9c', ORANGE = '#f29a38', LIME = '#a8c64a', DARK = '#2a2630', GREY = '#c9c9cf', SKY = '#bfe4ff';
const S = 200, W = 5, H = 3;   // canvas px per unit; plane size in units, origin bottom centre
const X = (x: number) => (x + W / 2) * S, Y = (y: number) => (H - y) * S;
const poly = (g: G, pts: Pt[], c: string) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))); g.closePath(); g.fillStyle = c; g.fill(); g.stroke(); };
const rect = (g: G, x0: number, y0: number, x1: number, y1: number, c: string) => poly(g, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], c);
const hole = (g: G, x0: number, y0: number, x1: number, y1: number) => { g.clearRect(X(x0), Y(y1), (x1 - x0) * S, (y1 - y0) * S); g.strokeRect(X(x0), Y(y1), (x1 - x0) * S, (y1 - y0) * S); };
const bar = (g: G, a: Pt, b: Pt, c = GREY, w = 0.06) => { for (const [col, lw] of [['#111', w + 0.04], [c, w]] as [string, number][]) { g.strokeStyle = col; g.lineWidth = lw * S; g.beginPath(); g.moveTo(X(a[0]), Y(a[1])); g.lineTo(X(b[0]), Y(b[1])); g.stroke(); } g.strokeStyle = '#111'; g.lineWidth = 6; };
const word = (g: G, t: string, x: number, y: number, size: number, c = '#fff') => { g.font = `900 ${size * S}px Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 7; g.strokeText(t, X(x), Y(y)); g.fillStyle = c; g.fillText(t, X(x), Y(y)); g.lineWidth = 6; };
const ART: Record<Kind, (g: G) => void> = {
  tricycle: (g) => {
    bar(g, [-1.5, 0.34], [-1.3, 1.1]); bar(g, [-1.45, 1.1], [-1.08, 1.1], DARK); bar(g, [-1.15, 0.52], [-0.92, 0.52], DARK, 0.05); bar(g, [-1.3, 0.4], [0, 0.4], DARK, 0.1);
    poly(g, [[-1.35, 0.55], [-1.2, 0.9], [-0.9, 0.82], [-0.45, 0.72], [-0.45, 0.45], [-1.1, 0.45]], ORANGE); rect(g, -1.02, 0.7, -0.5, 0.82, DARK);
    poly(g, [[-1.75, 0.72], [-1.55, 0.86], [-1.3, 0.72]], PINK);
    bar(g, [-1.4, 1.1], [-1.4, 2.0], DARK, 0.04); rect(g, -1.6, 1.98, -0.25, 2.1, TEAL);
    poly(g, [[-0.35, 0.35], [-0.28, 1.15], [0, 1.75], [1.15, 1.75], [1.3, 1.1], [1.25, 0.35]], LIME);
    rect(g, 0.82, 0.35, 1.25, 1.2, ORANGE); rect(g, -0.3, 0.35, 1.25, 0.5, PINK); 
    rect(g, -0.1, 1.73, 1.28, 1.88, PINK); rect(g, 0.05, 1.86, 1.1, 1.95, TEAL); word(g, 'TODA', 1.04, 0.92, 0.13); word(g, '63', 1.04, 0.74, 0.17);
  },
  jeepney: (g) => {
    poly(g, [[-2.2, 0.45], [-2.15, 1.05], [-1.2, 1.15], [-1.2, 0.45]], ORANGE); rect(g, -2.2, 0.75, -1.95, 1, LIME);
    rect(g, -1.2, 0.45, 2.1, 1.25, TEAL); rect(g, -1.2, 1.2, 2.05, 1.95, LIME);
    hole(g, -1.08, 1.25, -0.45, 1.88); for (let i = 0; i < 4; i++) hole(g, -0.28 + i * 0.56, 1.3, 0.2 + i * 0.56, 1.82);
    rect(g, -1.35, 1.93, 2.15, 2.1, PINK); rect(g, -1.3, 2.1, -0.2, 2.4, PINK); word(g, 'MANILA', -0.75, 2.25, 0.21);
    rect(g, -1.2, 0.85, 2.1, 1, ORANGE); rect(g, -1.2, 0.65, 2.1, 0.75, PINK); word(g, 'PHL 143', -0.35, 0.56, 0.14);
    rect(g, -2.35, 0.38, -1.85, 0.56, GREY); for (const x of [-1.55, 1.4]) { g.beginPath(); g.arc(X(x), Y(0.42), 0.52 * S, Math.PI, 0); g.fillStyle = TEAL; g.fill(); g.stroke(); }
    bar(g, [-2.1, 1.05], [-2.1, 1.25]);
  },
  pedicab: (g) => {
    bar(g, [-1.35, 0.36], [-1.18, 1.05]); bar(g, [-1.35, 1.05], [-1.02, 1.1], DARK); bar(g, [-1.2, 0.85], [-0.45, 0.4], TEAL); bar(g, [-0.45, 0.4], [-0.62, 0.78], TEAL); bar(g, [-0.45, 0.4], [0.3, 0.4], TEAL); rect(g, -0.8, 0.74, -0.45, 0.84, DARK);
    poly(g, [[-0.15, 0.5], [-0.1, 1.55], [0.2, 2], [1.1, 2], [1.4, 1.55], [1.35, 0.5]], PINK); 
    rect(g, -0.15, 0.5, 1.35, 0.68, LIME); word(g, 'PEDICAB', 0.65, 1.8, 0.18); bar(g, [-0.15, 0.3], [1.35, 0.3], DARK, 0.04); for (let i = 0; i < 7; i++) bar(g, [-0.1 + i * 0.23, 0.3], [-0.1 + i * 0.23, 0.5], DARK, 0.025);
  },
  sorbetes: (g) => {
    bar(g, [0, 1.2], [0, 2.3], GREY, 0.05); const cols = [ORANGE, PINK, TEAL, LIME];
    for (let i = 0; i < 6; i++) poly(g, [[0, 2.75], [-1.1 + i * 0.367, 2.2], [-1.1 + (i + 1) * 0.367, 2.2]], cols[i % 4]);
    bar(g, [-0.65, 0], [-0.65, 0.55]); bar(g, [0.7, 0.62], [1.02, 0.7], TEAL);
    rect(g, -0.75, 0.5, 0.75, 1.2, PINK); rect(g, -0.75, 1.15, 0.75, 1.27, TEAL); for (const x of [-0.45, 0, 0.45]) rect(g, x - 0.14, 1.27, x + 0.14, 1.38, GREY);
    rect(g, -0.62, 0.82, 0.62, 1.08, ORANGE); word(g, 'SORBETES', 0, 0.95, 0.18);
  },
};
export const WHEELS: Record<Kind, [number, number][]> = {tricycle: [[-1.5, 0.34], [-0.55, 0.34], [0.85, 0.3]], jeepney: [[-1.55, 0.42], [1.4, 0.42]], pedicab: [[-1.35, 0.36], [-0.45, 0.36], [0.95, 0.36]], sorbetes: [[0.15, 0.45]]};
// door: [x0, y0, x1, y1] in vehicle units, and its window
type Box = [number, number, number, number];
const DOORS: Partial<Record<Kind, {box: Box; win: Box}>> = {
  tricycle: {box: [0, 0.45, 0.8, 1.58], win: [0.09, 0.98, 0.71, 1.5]},
  jeepney: {box: [0.24, 0.55, 0.8, 1.88], win: [0.28, 1.3, 0.76, 1.82]},
  pedicab: {box: [0.15, 0.52, 1.05, 1.7], win: [0.24, 1.05, 0.96, 1.62]},
};
const bodyArt = (kind: Kind) => (g: G) => { ART[kind](g); const d = DOORS[kind]; if (d) hole(g, ...d.box); };
const doorArt = (kind: Kind) => (g: G) => { const {box: [x0, y0, x1, y1], win} = DOORS[kind]!;
  const src = document.createElement('canvas'); src.width = W * S; src.height = H * S; const s = src.getContext('2d')!; s.strokeStyle = '#111'; s.lineWidth = 6; s.lineJoin = 'round'; ART[kind](s);
  g.drawImage(src, X(x0), Y(y1), (x1 - x0) * S, (y1 - y0) * S, 0, 0, g.canvas.width, g.canvas.height);
  g.translate(-X(x0), -Y(y1)); hole(g, ...win); g.lineWidth = 12; g.strokeRect(X(x0), Y(y1), (x1 - x0) * S, (y1 - y0) * S);
  rect(g, x1 - 0.16, win[1] - 0.14, x1 - 0.05, win[1] - 0.08, GREY); };
const make = (w: number, h: number, draw: (g: G) => void) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!; g.strokeStyle = '#111'; g.lineWidth = 6; g.lineJoin = 'round'; draw(g);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.MeshBasicMaterial({map: t, transparent: true, alphaTest: 0.4, toneMapped: false, side: THREE.DoubleSide}); };
const wheelM = () => make(256, 256, (g) => { const ring = (r: number, c: string) => { g.beginPath(); g.arc(128, 128, r, 0, 7); g.fillStyle = c; g.fill(); g.stroke(); };
  ring(124, DARK); ring(104, PINK); ring(80, '#f4f1ea'); g.lineWidth = 9; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + 78 * Math.cos(i * 0.785), 128 + 78 * Math.sin(i * 0.785)); g.strokeStyle = TEAL; g.stroke(); } g.strokeStyle = '#111'; g.lineWidth = 6; ring(20, ORANGE); });
export const Vehicle2D = ({kind, roll, door = 0}: {kind: Kind; roll: number; door?: number}) => {
  const d = DOORS[kind], dw = d ? d.box[2] - d.box[0] : 1, dh = d ? d.box[3] - d.box[1] : 1;
  const doorM = React.useMemo(() => (DOORS[kind] ? make(Math.round(dw * S), Math.round(dh * S), doorArt(kind)) : null), [kind]);
  const [body, wheel, back] = React.useMemo(() => [make(W * S, H * S, bodyArt(kind)), wheelM(), make(64, 64, (g) => { g.fillStyle = '#3a3440'; g.fillRect(0, 0, 64, 64); })], [kind]);
  const inside: Partial<Record<Kind, [number, number, number, number]>> = {tricycle: [0.4, 1.02, 0.8, 1.14], jeepney: [0.4, 1.55, 3, 0.65], pedicab: [0.6, 1.11, 0.9, 1.18]};
  const b = inside[kind];
  return <group>{b && <mesh material={back} position={[b[0], b[1], -0.12]}><planeGeometry args={[b[2], b[3]]} /></mesh>}
    {kind === 'jeepney' && <mesh material={back} position={[0.52, 1.215, -0.121]}><planeGeometry args={[0.56, 1.33]} /></mesh>}
    {d && doorM && <group position={[d.box[0], d.box[1] + dh / 2, 0.006]} rotation={[0, -1.95 * door, 0]}><mesh material={doorM} position={[dw / 2, 0, 0]}><planeGeometry args={[dw, dh]} /></mesh></group>}
    <mesh material={body} position={[0, H / 2, 0]}><planeGeometry args={[W, H]} /></mesh>
    {kind === 'jeepney' && <mesh position={[-0.97, 1.33, -0.09]} rotation={[0.25, 0.95, 0]}><torusGeometry args={[0.13, 0.025, 8, 28]} /><meshBasicMaterial color={GREY} toneMapped={false} /></mesh>}
    {kind === 'pedicab' && <group position={[-0.8, 0.54, 0.014]} rotation={[0, 0, roll * 0.6]}><mesh><planeGeometry args={[0.18, 0.03]} /><meshBasicMaterial color={DARK} toneMapped={false} /></mesh>
      {[-0.08, 0.08].map((x) => <mesh key={x} position={[x, 0, 0.001]} rotation={[0, 0, -roll * 0.6]}><planeGeometry args={[0.09, 0.03]} /><meshBasicMaterial color={DARK} toneMapped={false} /></mesh>)}</group>}
    {WHEELS[kind].map(([x, r], i) => <mesh key={i} material={wheel} position={[x, r, 0.012 + i * 0.002]} rotation={[0, 0, roll]}><planeGeometry args={[r * 2, r * 2]} /></mesh>)}</group>;
};
