import {shotAt, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, type ActName} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import SCENE from './scene.json';
export {shotAt};
export const TREE: V3 = [1.6, 0, -4.5];
export type Loc = string;
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number;
  loc: Loc; also: Loc[]; call: 'none' | 'split'; callT: number};
export const beatAt = (f: number) => Number(shotAt(f).name.slice(1));
// MOTION v2: scene.json was 71/123 'idle' — nobody visibly moved. Idle is remapped to a
// scene-relevant action per set/who/beat; authored non-idle acts are kept as-is.
const IDLE_MAP: Record<string, ActName[]> = {
  hapag: ['talk', 'cross', 'proud'], hapag_manok: ['cheer', 'point', 'proud'],
  bayarin: ['point', 'cross', 'talk'], tindahan_prito: ['point', 'proud', 'present'],
  tindahan_pasko: ['present', 'point', 'proud'], palengke: ['walk', 'point', 'walk'],
  daan: ['walk', 'walk', 'point'], uwi: ['tiredWalk', 'walk', 'wave'],
  construction: ['tired', 'proud', 'point'], barrio: ['wave', 'proud', 'present'],
};
const WHO_SEED: Record<string, number> = {jay: 1.7, patrick: 4.3, jonathan: 7.9};
export function stage(f: number): Stage {
  const s = shotAt(f), i = Number(s.name.slice(1)), beat: any = SCENE.beats[i];
  const people: PersonP[] = beat.cast.map(([who, x, z, act0, expr]: any[], j: number) => {
    const seed = (WHO_SEED[who] ?? 2.1) + j * 0.83;
    const acts = IDLE_MAP[beat.set] ?? ['talk', 'present', 'bounce'];
    const slot = Math.floor(s.lf / 33);
    const act: ActName = act0 === 'idle' ? acts[(i + j + slot) % acts.length] : act0;
    const walking = /walk/i.test(act);
    // walkers actually travel (leg swing matches movement); others weight-shift in place
    const dx = walking ? 0.34 * Math.sin(f * 0.045 + seed) : 0.07 * Math.sin(f * 0.09 + seed * 2);
    return {
      who, p: [x * 1.3 + dx, 0, Math.max(z, -0.75)] as V3, act, expr: expr === 'neutral' ? (['grin', 'surprised', 'happy'] as const)[(slot + j) % 3] : expr, lf: s.lf % 33, seed,
      view: walking ? 'side' as const : 'front' as const,
      dir: walking ? (Math.cos(f * 0.045 + seed) >= 0 ? 1 : -1) as 1 | -1 : undefined,
      pace: who === 'jonathan' ? 1.9 : 1.55,
      talk: true, gaze: who === 'jay' && beat.cast.length === 1 ? 'cam' as const : undefined,
    };
  });
  autoGaze(people, []);
  return {people, carts: [], extra: [], cars: [], meters: [], things: {}, clock: 0, nStoryCars: 0, loc: beat.set, also: [], call: 'none', callT: 0};
}
