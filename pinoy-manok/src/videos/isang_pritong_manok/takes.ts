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
  const sub = b.cast.map((c: any[]) => c[0]);
  if (b.hero) sub.push('prop:hero');
  const size = (i === 0 ? 'FS' : 'MS') as 'FS' | 'MS';
  const az0 = b.set === 'bayarin' ? 0 : i % 2 ? 4 : -4;
  // Sub-framings every ~2.5s inside long beats so the camera never sits still:
  // alternate angle side and push direction, same subjects/size (no new cropping).
  const keys = [K(R['b' + i], sub, size, az0, 5, 42, {push: 1.08})];
  for (let t = 2.5, k = 1; t < DUR[i] - 0.8; t += 2.5, k++) {
    keys.push(K(R['b' + i] + t, sub, size, b.set === 'bayarin' ? 0 : (k % 2 ? -az0 || 4 : az0), 5 + (k % 2), 42, {push: k % 2 ? 0.96 : 1.08, move: 'arc', dur: 0.7}));
  }
  return {name: 'b' + i, keys};
});
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
