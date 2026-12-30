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
// MOTION v4 LATA-CALM: one relevant gesture held whole beat, authored expr kept.
const IDLE_MAP: Record<string, ActName[]> = {
  hook_basket: ['present'], barrio_gabi: ['cradle'], barrio_iyak: ['slump'],
  fe_intro: ['present'], basket_dalawa: ['point'], basket_nested: ['present'],
  basket_takip: ['present'], pagasa: ['proud'], bahay_benta: ['think'],
  ospital_1957: ['present'], scientist_1980: ['proud'], ending: ['think'],
};
const WHO_SEED: Record<string, number> = {fe: 2.3, feold: 5.1, nanay: 3.7, aling: 6.9};
export function stage(f: number): Stage {
  const s = shotAt(f), i = Number(s.name.slice(1)), beat: any = SCENE.beats[i];
  const people: PersonP[] = beat.cast.map(([who, x, z, act0, expr]: any[], j: number) => {
    const seed = (WHO_SEED[who] ?? 2.1) + j * 0.83;
    const acts = IDLE_MAP[beat.set] ?? ['talk'];
    const slot = 0; // v4 held gesture
    const act: ActName = act0 === 'idle' ? acts[(i + j + slot) % acts.length] : act0;
    const walking = /walk/i.test(act);
    // walkers actually travel (leg swing matches movement); others weight-shift in place
    const dx = walking ? 0.22 * Math.sin(f * 0.03 + seed) : 0.015 * Math.sin(f * 0.04 + seed * 2);
    // v3 BASKET ONLY: on basket beats the cast stands at the SIDES behind the
    // front-center basket incubator so nothing blocks inner/outer/bottles/baby.
    const basketBeat = beat.set !== 'bahay_benta' && beat.set !== 'scientist_1980';
    return {
      who, p: [(basketBeat ? x * 1.82 : x) + dx, 0, basketBeat ? -0.5 - j * 0.06 : Math.max(z, -0.75)] as V3, act, expr, lf: s.lf, seed,
      view: walking ? 'side' as const : 'front' as const,
      dir: walking ? (Math.cos(f * 0.045 + seed) >= 0 ? 1 : -1) as 1 | -1 : undefined,
      pace: 1.55, sc: 1.18, // v2: Lata-size cast (60-70% of frame height with CU pair framing in takes.ts)
      // v2 emotion fix: narrator-only; talk mouth ONLY for Fe happy/proud.
      // Nanay sad beats 2-3 keep sad frown + tears, never a talk grin.
      talk: (who === 'fe' || who === 'feold') && expr === 'happy',
      gaze: (who === 'fe' || who === 'feold' || expr === 'sad') ? 'cam' as const : undefined,
    };
  });
  autoGaze(people, []);
  return {people, carts: [], extra: [], cars: [], meters: [], things: {}, clock: 0, nStoryCars: 0, loc: beat.set, also: [], call: 'none', callT: 0};
}
