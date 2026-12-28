import SCENE from './scene.json';
export const FPS = 30;
// Part 2 narrator-only, Pedro trimmed 162.157s + 0.6s tail. Starts from word timings beats.
export const STARTS: number[] = [0.0, 5.748, 7.189, 12.664, 14.805, 19.085, 21.664, 25.363, 29.296, 33.633, 35.688, 38.827, 42.106, 45.595, 47.924, 50.579, 56.794, 62.922, 68.11, 71.485, 73.534, 81.326, 84.052, 88.576, 90.064, 93.069, 95.668, 98.994, 102.366, 107.234, 109.002, 113.986, 117.498, 120.854, 125.321, 127.883, 131.723, 134.939, 137.314, 144.246, 147.048, 152.399, 154.307, 159.969];
export const DUR: number[] = [5.748, 1.441, 5.475, 2.141, 4.28, 2.579, 3.699, 3.933, 4.337, 2.055, 3.139, 3.279, 3.489, 2.329, 2.655, 6.215, 6.128, 5.188, 3.375, 2.049, 7.792, 2.726, 4.524, 1.488, 3.005, 2.599, 3.326, 3.372, 4.868, 1.768, 4.984, 3.512, 3.356, 4.467, 2.562, 3.84, 3.216, 2.375, 6.932, 2.802, 5.351, 1.908, 5.662, 5.031];
const TOTAL_S = 165.0;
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
export const VOICE_END = 162.157;
export const WARP: [number, number][] = [[0, 0], [TOTAL_S, TOTAL_S]];
export const warp = (t: number) => t;
