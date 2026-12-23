// Coins Roll Back timeline: 15 shots x 120f = 1800f / 60s. Camera grammar from the BridgeShort
// reference lock: smootherstep glides, push-in holds (no static hold), rolls 4-5 deg, hard cuts,
// white flash after hook. Captions: clean 1-word, no punctuation, evenly timed to narration
// (re-sync to Guy voice timings after CI/post mux; counter beats locked below).
export const FPS = 30;
export const TOTAL = 1800;
export const D0 = 0; // street level (build.ts house default)
export type V3 = [number, number, number];
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const seg = (t: number, a: number, b: number) => glide((t - a) / (b - a));

export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light };
const LIGHTS15: Light[] = ["day","day","day","day","day","day","day","day","day","golden","day","day","golden","golden","golden"];
export const SHOTS: ShotDef[] = LIGHTS15.map((light, i) => ({ id: i + 1, a: i * 120, b: (i + 1) * 120, light }));
export const FLASH_AT = 114;
export const shotAt = (f: number) => SHOTS[Math.min(14, Math.max(0, Math.floor(f / 120)))];
export const layersAt = (f: number) => [{ id: shotAt(f).id, alpha: 1 }];

// narration words (197), punctuation stripped for captions
const NARR = "What if every coin you earned by lying rolled straight back home Leo sold lemonade for one coin a cup But to one lady he whispered two coins Rare mountain lemons Clink Both coins rolled back into her purse To a runner he promised this cup makes you faster Three coins chased him down the street Then Leo bragged I squeezed a hundred lemons myself He had squeezed exactly one Coins poured in then rolled out like a golden river Leo locked the jar He taped the jar He sat on the jar The coins squeezed under the door anyway At the bakery one coin stopped It belonged to the old lady Leo had shortchanged yesterday You see a lie is a boomerang with a price tag It always comes back for a refund So Leo changed his sign One coin Regular lemons Still cold The first honest coin stayed He apologized Two He returned every extra coin Three He carried the old lady crate for free Four five six By sunset the jar was finally full Leo bought lemons for the whole street Free lemonade he laughed And the very first coin rolled home and stayed";
export const WORDS = NARR.split(" ");
export const wordAt = (f: number) => {
  const t = f / FPS;
  const i = Math.min(WORDS.length - 1, Math.max(0, Math.floor(((t - 0.1) / 59.3) * WORDS.length)));
  return WORDS[i];
};
// coin counter beats (script.md, synced to narration words)
const BEATS: [number, number][] = [[45.4, 1], [46.3, 2], [48.1, 3], [50.9, 4], [51.2, 5], [51.5, 6]];
export const counterAt = (f: number) => { const t = f / FPS; let n = 0; for (const [bt, v] of BEATS) if (t >= bt) n = v; return n; };

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
// per-shot framing: [posA, lookA, posB, lookB, fov, rollDeg] — glide A->B over the shot + push
const FRAMES: [V3, V3, V3, V3, number, number][] = [
  // v3: oblique along-the-street cameras like BridgeShort reference (foreground/mid/background, sky, parallax)
  [[2.1,1.05,4.0],[-0.55,0.65,-0.7],[1.1,0.95,3.3],[-0.7,0.6,-0.7],38,-4],      // 1 hero coin ECU
  [[5.2,2.1,7.2],[-0.7,1.4,-1.1],[3.9,1.9,6.0],[-0.7,1.35,-1.1],42,3],          // 2 whisper lady
  [[4.6,1.6,5.6],[0.1,0.85,-0.5],[3.4,1.4,4.7],[0.4,0.8,-0.4],40,-3],          // 3 coins to purse
  [[-5.6,2.1,6.8],[-0.3,1.4,-1.1],[-4.3,1.9,5.7],[-0.3,1.35,-1.1],42,4],        // 4 runner promise
  [[-0.5,2.3,9.5],[1.8,1.1,-0.6],[5.8,2.1,8.6],[6.2,1.0,-0.5],42,-4],          // 5 chase tracking
  [[8.0,3.4,11.0],[-1.2,1.1,-1.6],[5.4,3.0,9.4],[-0.6,1.0,-1.2],44,3],         // 6 river+cat wide
  [[4.1,2.0,6.0],[-0.3,1.2,-1.4],[3.0,1.8,5.0],[-0.3,1.15,-1.4],40,-4],        // 7 lock/tape/sit
  [[1.2,2.1,8.4],[-2.0,1.1,-0.7],[-3.6,1.9,7.4],[-4.3,1.0,-0.7],42,4],         // 8 escape chase
  [[-0.6,2.1,7.4],[-4.5,1.25,-1.3],[-1.8,1.9,6.2],[-4.6,1.2,-1.3],40,-3],      // 9 bakery mystery
  [[5.4,2.3,6.8],[-0.2,1.4,-1.1],[-5.4,2.3,6.8],[-0.2,1.4,-1.1],42,5],         // 10 boomerang orbit
  [[-5.0,2.0,6.6],[-0.5,1.4,-1.3],[-3.8,1.85,5.5],[-0.5,1.35,-1.3],42,-4],     // 11 honest sign
  [[4.7,1.9,6.2],[-0.1,1.15,-1.2],[3.5,1.7,5.2],[-0.1,1.1,-1.2],40,3],         // 12 coin stays
  [[-6.4,2.2,7.8],[-2.2,1.15,-0.9],[2.2,2.1,7.4],[0.7,1.15,-0.9],42,-4],       // 13 crate walk
  [[5.6,2.4,8.4],[-0.5,1.35,-1.3],[3.9,2.1,6.8],[-0.5,1.3,-1.3],42,3],         // 14 sunset jar
  [[6.4,2.7,10.6],[-0.5,1.25,-1.3],[1.7,0.95,3.6],[-0.1,0.6,-0.8],42,-4],      // 15 party -> coin ECU loop
];
export const camAt = (id: number, f: number): Cam => {
  const s = SHOTS[id - 1], u = glide((f - s.a) / 120);
  const [pa, la, pb, lb, fov, roll] = FRAMES[id - 1];
  const mix3 = (a: V3, b: V3): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
  const pos = mix3(pa, pb), look = mix3(la, lb);
  const push = 1 - 0.06 * u; // continuous push-in, no static hold
  return { pos: [look[0] + (pos[0] - look[0]) * push, look[1] + (pos[1] - look[1]) * push, look[2] + (pos[2] - look[2]) * push],
    look, fov, roll: (roll * Math.PI) / 180 * (0.4 + 0.6 * u) };
};
export const dofAt = (f: number) => {
  const id = shotAt(f).id;
  const cInf = [16, 12, 14, 12, 6, 0, 12, 6, 14, 10, 12, 14, 6, 8, 10][id - 1];
  return { cInf, focus: undefined as ((f: number) => V3) | undefined };
};
