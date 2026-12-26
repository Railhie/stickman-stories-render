import {shotAt, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import SCENE from './scene.json';
export {shotAt};
export const TREE: V3 = [1.6, 0, -4.5];
export type Loc = string;
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number;
  loc: Loc; also: Loc[]; call: 'none' | 'split'; callT: number};
export const beatAt = (f: number) => Number(shotAt(f).name.slice(1));
export function stage(f: number): Stage {
  const s = shotAt(f), i = Number(s.name.slice(1)), beat: any = SCENE.beats[i];
  const people: PersonP[] = beat.cast.map(([who, x, z, act, expr]: any[]) => ({
    who, p: [x * 0.85, 0, z] as V3, act, expr, lf: s.lf, view: 'front' as const,
    talk: act === 'talk', gaze: who === 'jay' && beat.cast.length === 1 ? 'cam' as const : undefined,
  }));
  autoGaze(people, []);
  return {people, carts: [], extra: [], cars: [], meters: [], things: {}, clock: 0, nStoryCars: 0, loc: beat.set, also: [], call: 'none', callT: 0};
}
