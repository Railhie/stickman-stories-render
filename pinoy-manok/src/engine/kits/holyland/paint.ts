// ENGINE kit "holyland": Canvas2D painted textures for an ancient Middle-East story world (Bethlehem pasture, army camp,
// Valley of Elah, royal tent) in the cut-out ink style of the cast: flat colours, warm dark ink (#241726), earthy palette
// (sand, olive, ochre, sky blue), moderate saturation. Animal / army / effect cards are alpha cut-outs (camera-facing).
import * as THREE from 'three';
export const INK = '#241726';
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!; g.lineJoin = 'round'; g.lineCap = 'round'; return [c, g] as const; };
const tex = (c: HTMLCanvasElement, aniso = 16) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; return t; };
export const rep = (t: THREE.Texture, x = 1, y = 1) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); t.needsUpdate = true; return t; };
const R = (s: number) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
const memo = new Map<string, THREE.Texture>();
const once = (k: string, f: () => THREE.Texture) => { let t = memo.get(k); if (!t) { t = f(); memo.set(k, t); } return t; };
type G = CanvasRenderingContext2D;
const fi = (g: G, col: string, lw = 8) => { g.fillStyle = col; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); };
const el = (g: G, x: number, y: number, rx: number, ry: number, r = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, r, 0, Math.PI * 2); };

// ---------------- ground / surfaces (tiling) ----------------
export const sand = (base = '#cdb486') => once('sand' + base, () => { const [c, g] = cv(256, 256), rnd = R(11);
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 1400; k++) { g.fillStyle = `rgba(${rnd() < 0.5 ? '90,64,36' : '255,246,220'},${rnd() * 0.16})`; g.fillRect(rnd() * 256, rnd() * 256, 3, 3); }
  for (let k = 0; k < 26; k++) { g.fillStyle = 'rgba(90,64,36,.18)'; el(g, rnd() * 256, rnd() * 256, 3 + rnd() * 5, 2 + rnd() * 3); g.fill(); }
  return rep(tex(c)); });
export const dryGrass = (base = '#a3a05c') => once('dg' + base, () => { const [c, g] = cv(256, 256), rnd = R(31);
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(${rnd() < 0.5 ? '200,180,120' : '90,100,50'},.25)`; el(g, rnd() * 256, rnd() * 256, 10 + rnd() * 18, 5 + rnd() * 8); g.fill(); }
  for (let k = 0; k < 700; k++) { const x = rnd() * 256, y = rnd() * 256; g.strokeStyle = rnd() < 0.5 ? 'rgba(80,90,40,.28)' : 'rgba(225,215,150,.24)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 6, y - 6 - rnd() * 6); g.stroke(); }
  return rep(tex(c)); });
export const water = () => once('hwt', () => { const [c, g] = cv(256, 256), rnd = R(41);
  g.fillStyle = '#5a9ab0'; g.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 50; k++) { const x = rnd() * 256, y = rnd() * 256, l = 20 + rnd() * 40; g.strokeStyle = 'rgba(235,250,255,.6)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 4, x + l, y); g.stroke(); }
  return rep(tex(c)); });
/** striped tent cloth (vertical stripes) */
export const tentCloth = (a = '#e8dcc0', b = '#b8643a') => once('tc' + a + b, () => { const [c, g] = cv(256, 256);
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(i * 32, 0, 32, 256); }
  g.fillStyle = 'rgba(60,30,10,.12)'; for (let i = 0; i < 8; i++) g.fillRect(i * 32 + 28, 0, 4, 256);
  for (let y = 0; y < 256; y += 64) { g.fillStyle = 'rgba(60,30,10,.1)'; g.fillRect(0, y, 256, 3); }
  return rep(tex(c)); });
/** woven rug with border pattern */
export const rug = () => once('rug', () => { const [c, g] = cv(512, 512);
  g.fillStyle = '#8a2e2a'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#d8a84a'; g.fillRect(24, 24, 464, 464); g.fillStyle = '#2f5a6a'; g.fillRect(48, 48, 416, 416);
  g.fillStyle = '#e8d8b0'; for (let i = 0; i < 12; i++) { g.save(); g.translate(256, 256); g.rotate(i * Math.PI / 6); g.beginPath(); g.moveTo(0, -40); g.lineTo(20, -150); g.lineTo(0, -180); g.lineTo(-20, -150); g.closePath(); g.fill(); g.restore(); }
  g.fillStyle = '#8a2e2a'; el(g, 256, 256, 46, 46); g.fill();
  for (let x = 30; x < 490; x += 22) { g.fillStyle = '#8a2e2a'; g.beginPath(); g.moveTo(x, 36); g.lineTo(x + 11, 26); g.lineTo(x + 22, 36); g.fill(); g.beginPath(); g.moveTo(x, 476); g.lineTo(x + 11, 486); g.lineTo(x + 22, 476); g.fill(); }
  return tex(c); });
export const stoneWall = () => once('sw', () => { const [c, g] = cv(256, 256), rnd = R(7);
  g.fillStyle = '#d6c4a0'; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) for (let x = (y / 32) % 2 ? -20 : 0; x < 256; x += 48) { g.fillStyle = `rgba(${rnd() < 0.5 ? '120,90,60' : '255,245,225'},${0.08 + rnd() * 0.12})`; g.fillRect(x + 2, y + 2, 44, 28); g.strokeStyle = 'rgba(90,64,40,.35)'; g.lineWidth = 2; g.strokeRect(x + 2, y + 2, 44, 28); }
  return rep(tex(c)); });
/** sky gradient + soft painted clouds; `dusk` 0..1 warms the horizon */
export const skyTex = (top: string, mid: string, bot: string) => once(`hsky${top}${mid}${bot}`, () => { const [c, g] = cv(2048, 1024), rnd = R(55);
  const gr = g.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, top); gr.addColorStop(0.5, mid); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, 2048, 1024);
  for (let k = 0; k < 14; k++) { const x = rnd() * 2048, y = 220 + rnd() * 230, s = 0.6 + rnd() * 0.8;
    for (let j = 0; j < 6; j++) { g.fillStyle = 'rgba(255,255,255,.78)'; el(g, x + (j - 2.5) * 34 * s, y - Math.sin(j / 5 * Math.PI) * 22 * s, 42 * s, 26 * s); g.fill(); }
    g.fillStyle = 'rgba(200,214,236,.55)'; el(g, x, y + 14 * s, 110 * s, 12 * s); g.fill(); }
  return tex(c); });
export const glow = (col = '255,236,180') => once('hgl' + col, () => { const [c, g] = cv(128, 128), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, `rgba(${col},.95)`); gr.addColorStop(0.35, `rgba(${col},.4)`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return tex(c); });

// ---------------- animals (side view facing +x, feet at the bottom edge) ----------------
export const sheepTex = (ph = 0) => once('sheep' + ph, () => { const [c, g] = cv(512, 384);
  const legs = ph ? [[150, 20], [205, -18], [300, 16], [355, -14]] : [[150, -14], [205, 16], [300, -18], [355, 20]];
  for (const [x, a] of legs) { g.save(); g.translate(x, 250); g.rotate(a * 0.01); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 118); g.lineWidth = 30; g.strokeStyle = INK; g.stroke(); g.lineWidth = 18; g.strokeStyle = '#3a2a2c'; g.stroke(); g.restore(); }
  const body = () => { g.beginPath(); const N = 12; for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, r = 1 + 0.09 * Math.sin(i * 2.7); const x = 250 + Math.cos(a) * 150 * r, y = 200 + Math.sin(a) * 95 * r; if (i === 0) g.moveTo(x, y); else g.quadraticCurveTo(250 + Math.cos(a - 0.26) * 175 * r, 200 + Math.sin(a - 0.26) * 112 * r, x, y); } g.closePath(); };
  body(); fi(g, '#f6f1e6', 10);
  g.fillStyle = 'rgba(190,176,200,.45)'; g.save(); body(); g.clip(); el(g, 270, 260, 170, 50); g.fill(); g.restore();
  g.strokeStyle = 'rgba(36,23,38,.35)'; g.lineWidth = 5; for (const [x, y] of [[200, 170], [260, 150], [320, 190], [230, 220], [290, 235]]) { g.beginPath(); g.arc(x, y, 18, 0.3, 2.6); g.stroke(); }
  // head
  g.save(); g.translate(405, 150); g.rotate(0.25); el(g, 0, 0, 52, 40); fi(g, '#3a2a2c', 9);
  el(g, -18, -42, 14, 26, -0.9); fi(g, '#3a2a2c', 7); el(g, 14, -10, 9, 9); g.fillStyle = '#fff'; g.fill(); el(g, 16, -10, 4, 4); g.fillStyle = INK; g.fill();
  el(g, -10, -36, 36, 22); fi(g, '#f6f1e6', 7); g.restore();
  return tex(c); });
export const lionTex = (roar = 1) => once('lion' + roar, () => { const [c, g] = cv(640, 400);
  for (const [x, a] of [[170, 0.15], [220, -0.15], [420, 0.12], [470, -0.12]]) { g.save(); g.translate(x, 250); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 130); g.lineWidth = 44; g.strokeStyle = INK; g.stroke(); g.lineWidth = 32; g.strokeStyle = '#d29a4e'; g.stroke(); g.restore(); }
  g.beginPath(); g.moveTo(120, 200); g.quadraticCurveTo(40, 150, 60, 80); g.lineWidth = 14; g.strokeStyle = INK; g.stroke(); g.lineWidth = 8; g.strokeStyle = '#d29a4e'; g.stroke(); el(g, 60, 76, 16, 22); fi(g, '#7a3e1c', 6);
  el(g, 320, 215, 210, 85); fi(g, '#d8a456', 10);
  g.fillStyle = 'rgba(160,90,40,.25)'; el(g, 330, 270, 180, 30); g.fill();
  // mane + head
  g.save(); g.translate(500, 150);
  g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, r = i % 2 ? 105 : 125; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); fi(g, '#9a5424', 9);
  el(g, 18, 6, 72, 62); fi(g, '#e0aa5c', 8);
  el(g, 30, -22, 10, 12); g.fillStyle = '#fff'; g.fill(); el(g, 34, -22, 5, 6); g.fillStyle = INK; g.fill();
  g.beginPath(); g.moveTo(8, -40); g.lineTo(50, -30); g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
  el(g, 75, 2, 16, 12); g.fillStyle = INK; g.fill();
  if (roar) { g.beginPath(); g.moveTo(20, 30); g.quadraticCurveTo(70, 90, 95, 30); g.closePath(); fi(g, '#7a1e2a', 7); g.fillStyle = '#fff'; for (const x of [35, 60, 82]) { g.beginPath(); g.moveTo(x, 34); g.lineTo(x + 6, 48); g.lineTo(x + 12, 34); g.fill(); } }
  g.restore();
  return tex(c); });
export const bearTex = () => once('bear', () => { const [c, g] = cv(640, 420);
  for (const [x, a] of [[180, 0.1], [240, -0.1], [420, 0.1], [480, -0.1]]) { g.save(); g.translate(x, 260); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 140); g.lineWidth = 64; g.strokeStyle = INK; g.stroke(); g.lineWidth = 50; g.strokeStyle = '#6a4630'; g.stroke(); g.restore(); }
  el(g, 330, 215, 230, 115); fi(g, '#74503a', 10);
  g.fillStyle = 'rgba(40,20,10,.22)'; el(g, 330, 290, 200, 40); g.fill();
  g.save(); g.translate(540, 150); el(g, 0, 0, 80, 70); fi(g, '#7a563e', 9);
  for (const x of [-40, 30]) { el(g, x, -62, 22, 20); fi(g, '#6a4630', 7); }
  el(g, 62, 18, 36, 26); fi(g, '#c49a72', 7); el(g, 90, 8, 12, 9); g.fillStyle = INK; g.fill();
  el(g, 20, -18, 9, 10); g.fillStyle = '#fff'; g.fill(); el(g, 23, -18, 5, 6); g.fillStyle = INK; g.fill();
  g.beginPath(); g.moveTo(40, 40); g.quadraticCurveTo(70, 70, 96, 36); g.closePath(); fi(g, '#7a1e2a', 6);
  g.restore();
  return tex(c); });

// ---------------- armies (background cut-outs): a dense block of soldiers, spears up ----------------
export const armyTex = (side: 'isra' | 'phil', seed = 1) => once('army' + side + seed, () => { const [c, g] = cv(2048, 640), rnd = R(91 + seed);
  const tun = side === 'isra' ? ['#4f6f9a', '#7a8a4a', '#9a5a3a', '#8a6a48', '#e0cfa8'] : ['#3a5a7a', '#7a2a2a', '#b88a3a', '#5a4a6a'];
  const skin = ['#b88458', '#9a6640', '#c4926a', '#a8724a'];
  for (let row = 0; row < 3; row++) { const y0 = 270 + row * 120, n = 13 - row;
    for (let i = 0; i < n; i++) { const x = 90 + i * (1880 / n) + (row % 2) * 60 + (rnd() - 0.5) * 30, s = 0.82 + row * 0.14;
      g.save(); g.translate(x, y0); g.scale(s, s);
      g.beginPath(); g.moveTo(42, 60); g.lineTo(52, -220); g.lineWidth = 10; g.strokeStyle = INK; g.stroke(); g.lineWidth = 5; g.strokeStyle = '#8a6038'; g.stroke();
      g.beginPath(); g.moveTo(46, -218); g.lineTo(53, -258); g.lineTo(60, -216); g.closePath(); fi(g, '#c8c0b0', 5);
      g.beginPath(); g.moveTo(-40, 0); g.quadraticCurveTo(-44, -70, -22, -82); g.lineTo(22, -82); g.quadraticCurveTo(44, -70, 40, 0); g.lineTo(46, 90); g.lineTo(-46, 90); g.closePath(); fi(g, tun[Math.floor(rnd() * tun.length)], 7);
      el(g, 0, -122, 40, 38); fi(g, skin[Math.floor(rnd() * skin.length)], 7);
      el(g, -12, -122, 5, 6); g.fillStyle = INK; g.fill(); el(g, 12, -122, 5, 6); g.fill();
      if (side === 'phil') { for (let k = -4; k <= 4; k++) { g.beginPath(); g.moveTo(k * 9, -150); g.lineTo(k * 11, -196); g.lineWidth = 11; g.strokeStyle = INK; g.stroke(); g.lineWidth = 6; g.strokeStyle = '#efe6cf'; g.stroke(); } g.beginPath(); g.rect(-40, -160, 80, 16); fi(g, '#b88a3a', 5); }
      else { g.beginPath(); g.moveTo(-42, -128); g.bezierCurveTo(-44, -180, 44, -180, 42, -128); g.closePath(); fi(g, '#9a7444', 6); }
      el(g, -30, 20, 34, 42); fi(g, side === 'phil' ? '#c48a3a' : '#8a6038', 7); el(g, -30, 20, 10, 12); fi(g, '#e8c060', 4);
      g.restore(); } }
  return tex(c); });

// ---------------- effects ----------------
export const puffTex = () => once('puff', () => { const [c, g] = cv(256, 256);
  for (const [x, y, r] of [[128, 150, 70], [80, 160, 50], [176, 160, 52], [110, 105, 50], [160, 110, 44]]) { el(g, x, y, r, r * 0.85); fi(g, '#e8d6b0', 7); }
  for (const [x, y, r] of [[128, 150, 70], [80, 160, 50], [176, 160, 52], [110, 105, 50], [160, 110, 44]]) { el(g, x, y, r - 5, r * 0.85 - 5); g.fillStyle = '#ead9b4'; g.fill(); }
  g.fillStyle = 'rgba(160,130,90,.35)'; el(g, 128, 190, 90, 22); g.fill();
  return tex(c); });
export const burstTex = () => once('burst', () => { const [c, g] = cv(512, 512);
  const star = (r0: number, r1: number, n: number, col: string, lw: number) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2 + 0.2, r = i % 2 ? r0 : r1 * (0.8 + 0.2 * Math.sin(i * 3.1)); g.lineTo(256 + Math.cos(a) * r, 256 + Math.sin(a) * r); } g.closePath(); fi(g, col, lw); };
  star(90, 240, 11, '#fff3b0', 12); star(50, 150, 9, '#ffffff', 8);
  return tex(c); });
/** shepherd sling seen from the front while spinning: motion ring */
export const ringTex = () => once('ring', () => { const [c, g] = cv(256, 256);
  g.beginPath(); g.arc(128, 128, 100, 0, Math.PI * 1.7); g.lineWidth = 16; g.strokeStyle = 'rgba(255,255,255,.65)'; g.stroke();
  g.beginPath(); g.arc(128, 128, 100, Math.PI * 0.9, Math.PI * 1.7); g.lineWidth = 7; g.strokeStyle = 'rgba(36,23,38,.55)'; g.stroke();
  return tex(c); });
/** speed streak (stone trail): white to transparent, left to right */
export const streakTex = () => once('streak', () => { const [c, g] = cv(512, 64), gr = g.createLinearGradient(0, 0, 512, 0);
  gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,255,255,.9)'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 30); g.lineTo(512, 8); g.lineTo(512, 56); g.closePath(); g.fill(); return tex(c); });
/** bread loaves + grain sack (carry bundle) */
export const breadTex = () => once('bread', () => { const [c, g] = cv(320, 256);
  g.beginPath(); g.moveTo(40, 230); g.quadraticCurveTo(20, 120, 80, 100); g.lineTo(130, 70); g.lineTo(150, 100); g.quadraticCurveTo(210, 120, 190, 230); g.closePath(); fi(g, '#c8a66a', 8);
  g.beginPath(); g.moveTo(100, 82); g.lineTo(140, 90); g.lineWidth = 12; g.strokeStyle = '#7a4a24'; g.stroke();
  g.fillStyle = 'rgba(90,60,30,.35)'; for (let y = 140; y < 220; y += 22) { g.fillRect(50, y, 130, 4); }
  for (const [x, y, r] of [[230, 180, 62], [250, 120, 50]] as [number, number, number][]) { el(g, x, y, r, r * 0.62, -0.3); fi(g, '#d89a4a', 8); g.beginPath(); for (let k = -1; k <= 1; k++) { g.moveTo(x + k * r * 0.35 - 8, y - r * 0.3); g.lineTo(x + k * r * 0.35 + 8, y + r * 0.3); } g.lineWidth = 5; g.strokeStyle = '#8a4a1e'; g.stroke(); }
  return tex(c); });
