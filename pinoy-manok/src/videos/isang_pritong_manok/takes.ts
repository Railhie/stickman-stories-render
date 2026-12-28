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
  // MOTION v3 (Railhie rejected v2): NO wide/group shots. Every setup is a single
  // CU/MCU (character 50-80% frame height, reference grammar) or tight pair MCU,
  // hard reframe every 1.1s, strong push + arc, settle pop at each cut.
  const cast: string[] = b.cast.map((c: any[]) => c[0]);
  const az0 = i % 2 ? 10 : -10;
  const keys: any[] = [];
  for (let t = 0, k = 0; t < DUR[i] - 0.3; t += 1.1, k++) {
    const focal = cast[(i + k) % cast.length];
    const pair = cast.length > 1 ? [focal, cast[(i + k + 1) % cast.length]] : cast;
    const mode = k % 3;
    keys.push(mode === 2 && cast.length > 1
      ? K(R['b' + i] + t, pair, 'MCU', k % 2 ? az0 : -az0, 6, 38, {push: 1.22, move: 'arc', dur: 0.45, settle: [0.12, 0.22]})
      : K(R['b' + i] + t, [focal], 'MCU', k % 2 ? -az0 : az0, 7, 38, {push: 1.3, move: 'arc', dur: 0.45, settle: [0.14, 0.22]}));
  }
  if (!keys.length) keys.push(K(R['b' + i], [cast[0]], 'MCU', az0, 7, 38, {push: 1.3, move: 'arc', dur: 0.45}));
  return {name: 'b' + i, keys};
});
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
