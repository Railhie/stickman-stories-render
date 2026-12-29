import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import type {V3} from '../../engine/core/clock';
import {SHOT_REAL as R, STARTS} from './timeline';
import SCENE from './scene.json';
// FRAMES v6 (Railhie: v5 characters too small, hindi makita): NO EWS/WS.
// Every setup FS full-body close like reference closeups (panels 4-6):
// cast 50-70% of frame height, feet/sapatos visible on ground above low
// captions (85%), detailed set fills background. Pair FS alternates with
// single focal FS so nobody reads tiny; hero prop keys keep cast big.
const HERO: Record<number, [V3, [number, number, number]]> = {
  0: [[0, 0.25, -0.7], [0.35, 0.25, 0.2]],      // butas sapatos on Bunso feet
  7: [[1.05, 0.45, -1.25], [0.45, 0.4, 0.3]],   // kahon sa tabi ng higaan
  8: [[1.05, 0.72, -1.25], [0.45, 0.45, 0.3]],  // bagong sapatos in kahon
  10: [[0.55, 0.95, -0.35], [0.4, 0.5, 0.15]],  // resibo
};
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
  const az = i % 2 ? 14 : -14;
  const keys: any[] = [];
  for (let t = 0, k = 0; t < DUR[i] - 0.3; t += 2.3, k++) {
    const at = R['b' + i] + t, mode = k % 3;
    if (mode === 1 && HERO[i]) {
      keys.push(K(at, [...cast, 'prop:hero'], 'FS', -az * 0.6, 4, 42, {push: 1.18, move: 'arc', dur: 0.9, sy: -0.05, settle: [0.02, 0.5]}));
    } else if (mode === 2 && cast.length > 1) {
      // single focal closeup, still full body feet-to-head
      keys.push(K(at, [cast[k % cast.length]], 'FS', az * 0.8, 4, 42, {push: 0.86, move: 'arc', dur: 0.9, sy: 0.05, settle: [0.02, 0.5]}));
    } else {
      keys.push(K(at, cast, 'FS', k % 2 ? -az : az, 5, 44, {push: cast.length>1?1.22:0.86, move: 'arc', dur: 0.9, sy: cast.length>1?-0.08:0.05, settle: [0.02, 0.5]}));
    }
  }
  if (!keys.length) keys.push(K(R['b' + i], cast, 'FS', az, 5, 44, {sy: 0.2, push: 1.05, move: 'arc', dur: 0.9}));
  return {name: 'b' + i, keys};
});
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
