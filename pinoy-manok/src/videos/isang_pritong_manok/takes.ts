import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import type {V3} from '../../engine/core/clock';
import {SHOT_REAL as R, STARTS} from './timeline';
import SCENE from './scene.json';
// Fe frames v2 (fix ALL v1 flaws):
// - Pair framing is CU on the two heads (engine CU group rect is the widest),
//   sy shifted up so full bodies land head ~12% / feet ~73% of frame height:
//   characters 60-70%, feet on ground ABOVE the 78% captions, little empty floor.
//   (FS group rect is width-starved in 9:16 and made v1 cast ~45%.)
// - Azimuth is CONSISTENT (+9 -> arc +4) every beat/key so backdrop signs,
//   placed for this angle in storysets.tsx, are never cropped/blocked by an
//   alternating arc (v1 az +-14 cropped every sign).
// - Push creep is modest so heads/feet stay in frame for the whole setup.
const HERO: Record<number, [V3, [number, number, number]]> = Object.fromEntries(
  Array.from({length: 12}, (_, i) => [i, [[0, 1.0, -0.92], [0.8, 0.8, 0.4]]])); // basket incubator, LARGE centered
export const PROPS: Props = {
  hero: (f: number) => {
    let i = 0; while (i + 1 < STARTS.length && STARTS[i + 1] * 30 <= f) i++;
    return HERO[i] ?? [[0, 1.0, -1.2] as V3, [0.4, 0.4, 0.3] as [number, number, number]];
  },
  world: [[0, 1.2, -3], [3.2, 2, 1]],
  top: [[0, 1.75, -0.8], [0.5, 0.3, 0.1]],
  room: [[0, 2, -1.6], [2.8, 2, 0.5]],
};
import {DUR} from './timeline';
export const TAKES: Take[] = SCENE.beats.map((b: any, i: number) => {
  const cast: string[] = b.cast.map((c: any[]) => c[0]);
  // v3 BASKET ONLY: basket beats frame wider (FS) so the cast stands full at
  // the sides and the front-center basket incubator fits unblocked.
  const basketBeat = b.set !== 'bahay_benta' && b.set !== 'scientist_1980';
  const keys: any[] = [];
  for (let t = 0, k = 0; t < DUR[i] - 0.3; t += 2.3, k++) {
    const at = R['b' + i] + t;
    // same pair, same side, gentle variation only: el/push/sy breathe, az never flips
    keys.push(K(at, cast, basketBeat ? 'CU' : 'CU', 9, 2 + (k % 2), 40, {
      push: 1.05, arc: 4, move: 'arc', dur: 0.9, sy: basketBeat ? 0.0 : 0.28, settle: [0.02, 0.5],
    }));
  }
  if (!keys.length) keys.push(K(R['b' + i], cast, basketBeat ? 'CU' : 'CU', 9, 2, 40, {sy: basketBeat ? 0.0 : 0.28, push: 1.05, arc: 4, move: 'arc', dur: 0.9}));
  return {name: 'b' + i, keys};
});
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
