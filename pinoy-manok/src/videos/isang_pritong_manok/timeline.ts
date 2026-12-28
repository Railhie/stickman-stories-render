import SCENE from './scene.json';
export const FPS = 30;
export const STARTS: number[] = [0, 4.289, 9.651, 17.872, 21.804, 28.953, 33.599, 37.889, 41.463, 42.893, 46.467, 49.684];
export const DUR: number[] = [4.289, 5.362, 8.221, 3.932, 7.149, 4.647, 4.289, 3.574, 1.43, 3.574, 3.217, 7.647]; // last padded +3s FOLLOW tail, total 60s=1800f chunk-aligned
const TOTAL_S = 60.0;
export const OLD_TOTAL = Math.ceil(TOTAL_S * 30);
export const WORDS: [string, number, number][] = SCENE.beats.flatMap((b: any, i: number) => {
  const ws = b.caption.split(/\s+/), iv = Math.min(0.55, (DUR[i] - 0.35) / ws.length);
  return ws.map((w: string, j: number) => [w, STARTS[i] + 0.08 + j * iv, STARTS[i] + DUR[i] - 0.08] as [string, number, number]);
});
export const CAPS: [number, number][] = SCENE.beats.reduce((o: [number, number][], b: any) => {
  const a = o.length ? o[o.length - 1][1] + 1 : 0; return [...o, [a, a + b.caption.split(/\s+/).length - 1] as [number, number]];
}, []);
export const SHOT_START: Record<string, number> = Object.fromEntries(STARTS.map((s, i) => ['b' + i, Math.round(s * 30)]));
export const SHOT_REAL: Record<string, number> = Object.fromEntries(STARTS.map((s, i) => ['b' + i, s]));
export const WORDS_REAL = WORDS;
export const END_REAL = TOTAL_S;
export const VOICE_END = 54.331;
export const WARP: [number, number][] = [[0, 0], [TOTAL_S, TOTAL_S]];
export const warp = (t: number) => t;
