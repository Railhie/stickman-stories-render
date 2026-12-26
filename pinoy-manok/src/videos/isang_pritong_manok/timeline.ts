import SCENE from './scene.json';
export const FPS = 30;
// Full exact Part 1 retimed to Pedro voice (pause-trimmed 180.261s + 0.6s tail).
// Beat starts from energy-VAD speech-time alignment of the actual narration; see
// your_files/isang-pritong-manok/voice/pedro-full-part1-word-timings.json
export const STARTS: number[] = [0.0, 2.129, 7.39, 16.057, 21.897, 27.228, 33.256, 38.625, 42.355, 48.525, 56.016, 60.603, 67.743, 71.532, 74.656, 77.983, 81.643, 84.721, 91.047, 94.479, 102.758, 107.825, 110.911, 114.775, 123.339, 131.918, 135.916, 145.81, 153.946, 160.366, 164.144, 166.75, 172.478];
export const DUR: number[] = [2.129, 5.261, 8.667, 5.84, 5.331, 6.028, 5.369, 3.73, 6.17, 7.491, 4.587, 7.14, 3.789, 3.124, 3.327, 3.66, 3.078, 6.326, 3.432, 8.279, 5.067, 3.086, 3.864, 8.564, 8.579, 3.998, 9.894, 8.136, 6.42, 3.778, 2.606, 5.728, 8.383];
const TOTAL_S = 180.861;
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
export const VOICE_END = 180.261;
export const WARP: [number, number][] = [[0, 0], [TOTAL_S, TOTAL_S]];
export const warp = (t: number) => t;
