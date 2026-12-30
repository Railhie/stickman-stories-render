import SCENE from './scene.json';
export const FPS = 30;
export const STARTS: number[] = [0.0, 2.977, 8.301, 13.52, 18.323, 22.5, 28.035, 30.751, 35.499, 41.242, 45.939, 50.43];
export const DUR: number[] = [2.977, 5.324, 5.219, 4.803, 4.177, 5.535, 2.716, 4.748, 5.743, 4.697, 4.491, 9.57]; // re-timed to Pedro voice 56.18s trimmed, total 60s tail hold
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
export const VOICE_END = 56.176;
export const WARP: [number, number][] = [[0, 0], [TOTAL_S, TOTAL_S]];
export const warp = (t: number) => t;
