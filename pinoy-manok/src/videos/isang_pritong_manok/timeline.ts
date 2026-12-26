import SCENE from './scene.json';
export const FPS = 30;
// Narrator-only Part 1 retimed to Pedro voice (pause-trimmed 177.326s, voice end 177.006s + 0.6s tail).
// Beat starts from silence-VAD speech-time alignment; see
// your_files/isang-pritong-manok/voice/pedro-narrator-only-word-timings.json
export const STARTS: number[] = [0.0, 1.837, 6.47, 14.547, 21.705, 26.133, 31.521, 34.997, 39.458, 45.952, 52.848, 56.932, 64.262, 67.83, 71.306, 75.218, 80.123, 82.854, 89.085, 94.202, 102.804, 109.299, 112.406, 116.834, 125.395, 133.734, 137.072, 144.804, 153.57, 158.113, 162.139, 164.698, 169.044];
export const DUR: number[] = [1.837, 4.633, 8.077, 7.158, 4.428, 5.388, 3.476, 4.461, 6.494, 6.896, 4.084, 7.33, 3.568, 3.476, 3.912, 4.905, 2.731, 6.231, 5.117, 8.602, 6.495, 3.107, 4.428, 8.561, 8.339, 3.338, 7.732, 8.766, 4.543, 4.026, 2.559, 4.346, 8.562];
const TOTAL_S = 177.606;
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
export const VOICE_END = 177.006;
export const WARP: [number, number][] = [[0, 0], [TOTAL_S, TOTAL_S]];
export const warp = (t: number) => t;
