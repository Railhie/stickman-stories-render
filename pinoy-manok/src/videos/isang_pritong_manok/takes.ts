import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import type {V3} from '../../engine/core/clock';
import {SHOT_REAL as R, STARTS} from './timeline';
import SCENE from './scene.json';
export const PROPS: Props = {
  hero: (f: number) => {
    let i = 0; while (i + 1 < STARTS.length && STARTS[i + 1] * 30 <= f) i++;
    const h: any = (SCENE.beats[i] as any).hero ?? [0, 1.2, -1.5, 0.5];
    return [[h[0], h[1], h[2]] as V3, h[3] as number];
  },
  world: [[0, 1.2, -3], [3.2, 2, 1]],
  top: [[0, 1.75, -0.8], [0.5, 0.3, 0.1]],
  room: [[0, 2, -1.6], [2.8, 2, 0.5]],
};
import {DUR} from './timeline';
export const TAKES: Take[] = SCENE.beats.map((b: any, i: number) => {
  // BIG CHARACTERS Lata size (same as Sapatos v6) + MOTION v4 LATA-CALM:
  // FS full-body close every setup, cast 50-70% frame, feet visible,
  // reframe 2.3s, gentle arc, no pop. Pair FS push 1.22, single FS 0.86.
  const cast: string[] = b.cast.map((c: any[]) => c[0]);
  const az = i % 2 ? 14 : -14;
  const keys: any[] = [];
  for (let t = 0, k = 0; t < DUR[i] - 0.3; t += 2.3, k++) {
    const focal = cast[(i + k) % cast.length];
    const pair = cast.length > 1 ? [focal, cast[(i + k + 1) % cast.length]] : cast;
    const mode = k % 3;
    keys.push(mode === 2 && cast.length > 1
      ? K(R['b' + i] + t, pair, 'FS', k % 2 ? -az : az, 5, 44, {push: 1.22, move: 'arc', dur: 0.9, sy: -0.08, settle: [0.02, 0.5]})
      : K(R['b' + i] + t, [focal], 'FS', k % 2 ? az * 0.8 : -az * 0.8, 4, 42, {push: 0.86, move: 'arc', dur: 0.9, sy: 0.05, settle: [0.02, 0.5]}));
  }
  if (!keys.length) keys.push(K(R['b' + i], cast, 'FS', az, 5, 44, {sy: 0.2, push: 1.05, move: 'arc', dur: 0.9}));
  return {name: 'b' + i, keys};
});
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
