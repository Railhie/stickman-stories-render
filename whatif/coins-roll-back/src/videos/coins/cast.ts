// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing, so soldiers marching in step share canvases (7 head shapes x 4
// outfits). Characters are yaw-only billboards shaded by cardShade() (scene tint, bright floor, side gradient toward
// the sun, painted crescent in the drawing); standing ones get a soft multiply contact blob. Effects are unlit cards.
// Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines their quads.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxShadow, fxContact, Outfit, Expr, FrontOpts, SideOpts } from "./toon";
import { FPS, clamp01, seg, lerp } from "./story";
import { LIGHTS } from "./lights";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";

// ---------------- canvas pool ----------------
type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture };
const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return { cv, tex, w, h };
};
export class Pool {
  private live = new Map<string, Entry>();
  private free: Entry[] = [];
  private reqs: Req[] = [];
  req(key: string, w: number, h: number, k: number, draw: (p: Pen) => void) {
    const r: Req = { key: `${w}x${h}|${key}`, w, h, k, draw };
    this.reqs.push(r);
    return r;
  }
  flush() {
    const want = new Map<string, Req[]>();
    for (const r of this.reqs) { const l = want.get(r.key); if (l) l.push(r); else want.set(r.key, [r]); }
    for (const [key, e] of this.live) if (!want.has(key)) { this.live.delete(key); this.free.push(e); }
    for (const [key, rs] of want) {
      let e = this.live.get(key);
      if (!e) {
        const r = rs[0], i = this.free.findIndex((x) => x.w === r.w && x.h === r.h);
        e = i >= 0 ? this.free.splice(i, 1)[0] : makeEntry(r.w, r.h);
        const g = e.cv.getContext("2d")!;
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, e.w, e.h); g.setTransform(r.k, 0, 0, r.k, 0, 0);
        r.draw(new Pen(g));
        e.tex.needsUpdate = true;
        this.live.set(key, e);
      }
      for (const r of rs) r.tex = e.tex;
    }
    this.reqs = [];
  }
}

// ---------------- sprite meshes ----------------
const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
export const SU = 0.00216; // metres per design unit: 1000 units = 2.16 m
export const SU_SWING = 2.3 / 1830; // swing canvas: rope of 1830 units = 2.3 m
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const CARD = new THREE.PlaneGeometry(1, 1);
/** world roots that hold actors (to find the scene's sun when world.ts does not pass it) */
const ROOTS = new Set<THREE.Object3D>();

/** lit flat character: cardShade() material, receives shadows (dims to the bright floor only), casts its silhouette
 *  when world.ts says so (golden). Drawn after the contact blobs (renderOrder 1). */
export class Actor {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; dmat: THREE.MeshDepthMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D, geo: THREE.BufferGeometry = BODY) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mat.alphaToCoverage = false; // A2C + MSAA left 1 px sky-depth seams on blurred far cards (POST)
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    // rim width is in output pixels: tell the card shader the render height (1920 = 1080 x 1920 frame)
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
    this.mesh.castShadow = false; this.mesh.receiveShadow = true; this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ"; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
    ROOTS.add(parent);
  }
  bind() { const t = this.r?.tex; if (t) { this.mat.map = t; this.dmat.map = t; } }
}
/** unlit effect card: hard cut-out (ink drawings), soft see-through (dust, mist) or a multiply ground blob */
export class Fx {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; soft: THREE.MeshBasicMaterial; blob: THREE.MeshBasicMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mat.alphaToCoverage = false; // A2C + MSAA left 1 px sky-depth seams on blurred far cards (POST)
    this.soft = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.blob = blobMaterial(blank);
    this.mesh = new THREE.Mesh(CARD, this.mat);
    this.mesh.visible = false; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  use(soft: boolean) { this.mesh.material = soft ? this.soft : this.mat; }
  bind() {
    const t = this.r?.tex;
    if (!t) return;
    if (this.r!.key.includes("|blob|")) {
      // no mipmaps: at grazing views the mip chain averages the blob with its white surround and it fades out
      if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
      this.blob.map = t; this.mesh.material = this.blob; this.mesh.renderOrder = 0.5;
    }
    else { this.mat.map = t; this.soft.map = t; this.mesh.renderOrder = 0; }
  }
}

// ---------------- placements ----------------
export type Place = {
  key: string; draw: (p: Pen) => void; x: number; y: number; z: number;
  scale?: number; mirror?: boolean; yaw?: number; geo?: "body" | "swing"; roll?: number; size?: [number, number, number];
};
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean };
/** sun = world direction TOWARD the sun (optional: when absent the scene's shadow-casting light is used) */
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun?: THREE.Vector3 };

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const q = (v: number, n = 120) => Math.round(v * n) / n;
/** head-shape seed: 7 shapes, so marching soldiers in step still share canvases */
const seedOf = (i: number) => ((i * 5 + 3) % 7) + 1;
/** drawing resolution by distance: [canvas w, h, scale from the 600 x 1000 design]; sized for the 1440 x 2560 final */
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

// ---------------- light ----------------
const SUN = new THREE.Vector3(0.5, 0.75, -0.4).normalize();
const tmp = new THREE.Vector3();
let LNAME: "day" | "golden" = "day";
export const setLightName = (n: "day" | "golden") => { LNAME = n; };
export const setSunDir = (v: THREE.Vector3) => { SUN.copy(v).normalize(); };
const sunOf = (root: THREE.Object3D) => {
  let s: THREE.DirectionalLight | null = null;
  root.traverse((o) => { if (!s && o instanceof THREE.DirectionalLight && o.castShadow) s = o; });
  return s as THREE.DirectionalLight | null;
};
/** the sun of the world that is calling: the attached root whose sun target sits on this camera's view axis */
const findSun = (cam: CamInfo, out: THREE.Vector3) => {
  if (cam.sun) return out.copy(cam.sun).normalize();
  let best: THREE.DirectionalLight | null = null, err = Infinity;
  for (const r of ROOTS) {
    if (!r.parent) continue;
    const s = sunOf(r);
    if (!s) continue;
    const d = tmp.copy(s.target.position).sub(cam.pos), e = Math.abs(d.dot(cam.right)) / (d.length() || 1);
    if (e < err) { err = e; best = s; }
  }
  return best ? out.copy(best.position).sub(best.target.position).normalize() : out;
};
/** canvas angle the sun comes FROM on an upright card facing the camera, in 45-degree steps (small texture cache) */
const light2D = (cam: CamInfo, mirror: boolean) => {
  const sx = SUN.dot(cam.right) * (mirror ? -1 : 1), sy = -SUN.y;
  return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
};

/** front / side view and mirroring for someone at (x, z) walking along (dx, dz); fs = foreshortening of the walk */
const viewOf = (cam: CamInfo, x: number, z: number, dx: number, dz: number) => {
  const tx = cam.pos.x - x, tz = cam.pos.z - z, tl = Math.hypot(tx, tz) || 1;
  const c = (tx * dx + tz * dz) / tl;
  return { side: c < 0.57, mirror: dx * cam.right.x + dz * cam.right.z < 0, fs: Math.round(Math.sqrt(Math.max(0, 1 - c * c)) * 20) / 20 };
};

// ---------------- life: blinks and reaction timing ----------------
/** reference expression and action changes land 0-3 f before the word onset */
const LEAD = 2 / FPS;
/** eyelid 0 open .. 1 shut. Reference: gaps 0.5-2.3 s, 4-frame blink half / shut / shut / half, plus a blink across
 *  every expression swap (the shut frames hide the swap) */
const LID = [0.5, 1, 1, 0.5];
const SWAPS: Record<number, number[]> = {};
const lidAt = (t: number, i: number, swaps: number[] = []) => {
  const f = Math.round(t * FPS);
  for (const ts of swaps) { const k = f - Math.round((ts - LEAD) * FPS) + 1; if (k >= 0 && k < 4) return LID[k]; }
  let s = Math.round(-60 * hh(i, 9));
  for (let n = 0; s <= f && n < 400; n++) {
    const k = f - s;
    if (k >= 0 && k < 4) return LID[k];
    s += Math.round(15 + 54 * hh(i * 31 + n, 13)); // next blink 0.5-2.3 s later
  }
  return 0;
};
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));

type Who = { i: number; o: Outfit; okey: string };
/** one character drawing in the 600 x 1000 design space, sized by distance, lit from the scene's sun */
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, view: { side: boolean; mirror: boolean }, fo: FrontOpts, so: SideOpts, scale = 1): Place & { tierKey: string } => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const mirror = view.side && view.mirror, light = light2D(cam, mirror), seed = seedOf(who.i);
  const f2: FrontOpts = { ...fo, light, seed }, s2: SideOpts = { ...so, light, seed };
  const key = view.side ? `S|${who.okey}|${fkey(s2)}` : `F|${who.okey}|${fkey(f2)}`;
  return {
    key, x, y, z, scale, mirror, tierKey: `${w}`,
    draw: (p) => (view.side ? bodySide(p, who.o, s2) : bodyFront(p, who.o, f2)),
    size: [w, h, k],
  };
};

/** ground shadow under a standing / sitting card (review rounds 2-4), multiply, blue-violet: a TIGHT contact pool right under
 *  the feet (~.5 on screen at the core) so nobody floats, plus by day (cards cast no real shadow) a lighter soft tail
 *  stretched AWAY from the sun, length ~1.6 m / tan(sun elevation), capped. Golden: world.ts casts real card shadows. */
const CONTACT: Record<"day" | "golden", [number, number, number]> = { day: [0.2, 0.21, 0.33], golden: [0.24, 0.2, 0.33] };
const TAIL: [number, number, number] = [0.42, 0.44, 0.62];
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
const blob = (out: Stage, x: number, y: number, z: number, sc = 1, k = 1) => {
  const hl = Math.hypot(SUN.x, SUN.z) || 1, ox = -SUN.x / hl, oz = -SUN.z / hl, rot = Math.atan2(-ox, -oz);
  if (LNAME === "day") {
    const el = Math.asin(Math.min(0.99, Math.max(0.1, SUN.y)));
    const len = Math.min(2.4, Math.max(0.5, 1.6 / Math.tan(el))) * sc, h = len + 0.55 * sc, c = 0.3 * h; // feet at v = .2 of the card
    const tc = hexOf(TAIL, k);
    out.fx.push({ key: `blob|shadow|${tc}`, cw: 128, ch: 256, draw: (p) => fxShadow(p, tc), x: x + ox * c, y: y + 0.018, z: z + oz * c,
      w: 0.72 * sc, h, flat: true, rot });
  }
  const cc = hexOf(CONTACT[LNAME], k);
  out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x: x + ox * 0.03 * sc, y: y + 0.022, z: z + oz * 0.03 * sc,
    w: 0.52 * sc, h: 0.4 * sc, flat: true, rot });
};


// ---------------- Coins cast (original) ----------------
export type Stage = { places: Place[]; fx: FxPlace[] };
const LEO: Outfit = { jacket: "#1f8a8c", pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: "#3a2418", skin: "#f5c9a0" };
const LADY: Outfit = { jacket: "#c25a7a", pants: "#3b3f52", boots: "#5a2a3a", hat: "bonnet", dress: "#e58bb0", skin: "#ffe2c2" };
const RUNNER: Outfit = { jacket: "#d94f3d", pants: "#2f3a5c", boots: "#f4f1ea", hat: "cap", cap: "#d94f3d", skin: "#c99067" };
const OLD: Outfit = { jacket: "#7b5ac9", pants: "#3b3f52", boots: "#4a3426", hat: "bonnet", dress: "#9a86c9", skin: "#ecd0b6", build: "stout" };
const BAKER: Outfit = { jacket: "#f1efe6", pants: "#5a4a3a", boots: "#4a3426", hat: "tophat", skin: "#f5c9a0", build: "stout" };
const KID2: Outfit = { jacket: "#f2c531", pants: "#3b5b9a", boots: "#f4f1ea", hat: "cap", cap: "#2f6a43", build: "kid", skin: "#ffe2c2" };
const FOLK2: Outfit[] = ["#3f6fb5","#8c3b4a","#5d7a3a","#b5653f","#2f5f6a","#7b5ac9"].map((j,i)=>({ jacket:j, pants:"#3b3f52", boots:"#4a3426", hat: i%2?"bonnet":"tophat", dress: i%2?["#d9a441","#c25a7a","#5a8fc2"][i%3]:undefined, skin:["#ffe2c2","#f5c9a0","#ecd0b6","#c99067"][i%4] }));

const talkExpr = (t: number, base: Expr): Expr => {
  const k = Math.floor(t * 7) % 3;
  return k === 0 ? "grin" : k === 1 ? base : "laugh";
};
type P = { who: Who; x: number; z: number; y?: number; expr: Expr; mode?: "stand"|"stroll"|"march"|"sit"; dx?: number; dz?: number; scale?: number; talk?: boolean; wave?: boolean };
const add = (out: Stage, cam: CamInfo, t: number, p: P) => {
  const dx = p.dx ?? 0, dz = p.dz ?? 1;
  const view = (p.mode === "stroll" || p.mode === "march") ? viewOf(cam, p.x, p.z, dx, dz) : { side: false, mirror: false, fs: 1 };
  const expr = p.talk ? talkExpr(t + p.who.i * 0.37, p.expr) : p.expr;
  const look = Math.round(Math.sin(t * 1.7 + p.who.i * 2.1) * 1.4) / 1.4; // eyes keep tracking
  const blink = lidAt(t, p.who.i + 3);
  const phase = (t * 0.9 + p.who.i * 0.13) % 1;
  const fo: FrontOpts = { expr, mode: p.mode === "march" ? "stroll" : (p.mode ?? "stand"), phase, look, blink,
    headTilt: Math.sin(t * 2.2 + p.who.i) * 2.2, tilt: Math.sin(t * 1.4 + p.who.i * 1.7) * 1.2,
    wave: p.wave ? Math.sin(t * 6) : undefined };
  const so: SideOpts = { expr, mode: p.mode === "stroll" || p.mode === "march" ? "march" : "stand", phase, blink, stride: 0.55 };
  out.places.push(person(cam, p.who, p.x, p.y ?? 0, p.z, view, fo, so, (p.scale ?? 0.92) * 1.18));
  blob(out, p.x, p.y ?? 0, p.z, (p.scale ?? 0.92) * 1.18);
};
const W = (i: number, o: Outfit, k: string): Who => ({ i, o, okey: k });
export const catDraw = (p: Pen, tail: number) => {
  const c = "#e8862e", d = "#b45f1a";
  p.stroke([[120,300],[70,260+tail*30],[55,190+tail*40]], 26, d); // tail keeps moving
  p.ell(210, 300, 105, 62, c, 10);
  p.ell(320, 235, 58, 52, c, 10);
  p.poly([[282,205],[292,148],[322,192]], c, 8); p.poly([[330,190],[362,150],[366,208]], c, 8);
  p.dot(338, 230, 7); p.dot(302, 230, 7);
  p.stroke([[322,252],[338,258],[352,250]], 6);
  for (const x of [150, 255]) p.stroke([[x,345],[x,392]], 20, d);
};

/** placements for shot id at time t (seconds, global) */
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const lt = t - (id - 1) * 4; // local shot time 0..4
  const leo = W(1, LEO, "leo"), lady = W(2, LADY, "lady"), runner = W(3, RUNNER, "runner"),
    old = W(4, OLD, "old"), baker = W(5, BAKER, "baker"), kid = W(6, KID2, "kid");
  const crowd = (n: number, cx: number, spread = 1.6) => {
    for (let i = 0; i < n; i++) add(out, cam, t, { who: W(10 + i, FOLK2[i % 6], "folk" + (i % 6)),
      x: cx + (i - (n - 1) / 2) * spread, z: 0.55 - (i % 2) * 0.7, expr: i % 2 ? "grin" : "neutral", scale: 0.88 });
  };
  switch (id) {
    case 1: add(out, cam, t, { who: leo, x: -2.95, z: 0.25, expr: "shock", scale: 1.05 }); break;
    case 2: add(out, cam, t, { who: leo, x: -1.75, z: -1.05, expr: "grin", talk: true });
      add(out, cam, t, { who: lady, x: 0.9, z: -0.75, expr: "neutral" }); break;
    case 3: add(out, cam, t, { who: leo, x: -1.75, z: -1.05, expr: "nervous" });
      add(out, cam, t, { who: lady, x: 1.0, z: -0.7, expr: "shock" }); break;
    case 4: add(out, cam, t, { who: leo, x: -1.75, z: -1.05, expr: "grin", talk: true });
      add(out, cam, t, { who: runner, x: 1.0, z: -0.7, expr: "grin" }); break;
    case 5: { const x = lerp(0.5, 7.5, seg(lt, 0, 4));
      add(out, cam, t, { who: runner, x, z: -0.3, expr: "shock", mode: "march", dx: 1, dz: 0 });
      add(out, cam, t, { who: leo, x: -1.75, z: -1.05, expr: "shock" }); break; }
    case 6: add(out, cam, t, { who: leo, x: -1.75, z: -1.05, expr: "laugh", talk: true }); crowd(5, 3.4, 1.5); break;
    case 7: { const sit = lt > 2.4;
      add(out, cam, t, { who: leo, x: sit ? 0.1 : -0.8, z: -1.25, y: sit ? 0.62 : 0, expr: sit ? "grin" : "nervous", mode: sit ? "sit" : "stand", talk: !sit }); break; }
    case 8: { const x = lerp(-0.8, -4.6, seg(lt, 0.3, 4));
      add(out, cam, t, { who: leo, x, z: -0.6, expr: "nervous", mode: "stroll", dx: -1, dz: 0 }); break; }
    case 9: add(out, cam, t, { who: old, x: -5.0, z: -1.0, expr: "neutral" });
      add(out, cam, t, { who: baker, x: -3.4, z: -1.6, expr: "neutral" });
      add(out, cam, t, { who: leo, x: -1.6, z: -0.7, expr: "nervous" }); break;
    case 10: add(out, cam, t, { who: leo, x: -0.6, z: -0.7, expr: "neutral", talk: true }); break;
    case 11: add(out, cam, t, { who: leo, x: -1.75, z: -1.05, expr: "grin", talk: true, wave: true });
      add(out, cam, t, { who: kid, x: 0.9, z: -0.7, expr: "grin", scale: 0.8 }); break;
    case 12: add(out, cam, t, { who: leo, x: -1.75, z: -1.05, expr: "relief", talk: lt > 1.8 });
      add(out, cam, t, { who: lady, x: 1.0, z: -0.7, expr: "grin" }); break;
    case 13: { const x = lerp(-3.4, 0.4, seg(lt, 0, 4));
      add(out, cam, t, { who: leo, x, z: -0.7, expr: "grin", mode: "stroll", dx: 1, dz: 0 });
      add(out, cam, t, { who: old, x: x + 1.5, z: -0.9, expr: "grin", mode: "stroll", dx: 1, dz: 0 }); break; }
    case 14: add(out, cam, t, { who: leo, x: -1.75, z: -1.05, expr: "laugh", talk: true }); crowd(4, 3.2, 1.5); break;
    case 15: add(out, cam, t, { who: leo, x: -1.75, z: -1.05, expr: "laugh", talk: lt < 2, wave: lt < 2 });
      add(out, cam, t, { who: kid, x: 1.0, z: -0.3, expr: "laugh", scale: 0.8 });
      add(out, cam, t, { who: lady, x: 2.3, z: -0.8, expr: "grin" });
      add(out, cam, t, { who: old, x: -2.4, z: -0.8, expr: "grin" }); break;
  }
  // cat: rides coin river (6), watches stall (9, 15)
  if (id === 6 || id === 9 || id === 15) {
    const cx = id === 6 ? lerp(-2.5, 3.5, seg(lt, 0.5, 4)) : id === 9 ? -4.1 : 1.9;
    const cy = id === 6 ? 0.32 + Math.abs(Math.sin(t * 5)) * 0.08 : 0;
    const tail = Math.round(Math.sin(t * 3.2) * 4) / 4;
    out.fx.push({ key: `cat|${tail}`, cw: 440, ch: 440, draw: (p) => catDraw(p, tail),
      x: cx, y: cy + 0.42, z: id === 6 ? 0.5 : -0.1, w: 0.95, h: 0.95 });
    blob(out, cx, cy, id === 6 ? 0.5 : -0.1, 0.55);
  }
  return out;
};
