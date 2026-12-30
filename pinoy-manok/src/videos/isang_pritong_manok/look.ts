import type {Tod} from '../../engine/look/look';
import type {StoryLight} from '../../engine/render/Video';
import type {Stage, Loc} from './stage';
import {STARTS} from './timeline';
import SCENE from './scene.json';
export const TOD: [number, Tod][] = [[0, 'golden']];
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number]};
export const MOOD = (_f: number) => 0;
const base: StoryLight = {bg: '#7fb0e8', amb: '#dfe6ff', ambI: 0.16, skyFill: '#bcd2ff', groundFill: '#a9764a', hemiI: 0.85, sun: '#ffd59a', sunI: 2.95, sunOff: [-9, 8, 5], tint: '#fff0dd', shadows: true};
export function lightFor(_loc: Loc, _st: Stage): StoryLight { return base; }
export function LIGHT(f: number, _rt: number): StoryLight {
  let i = 0; while (i + 1 < STARTS.length && STARTS[i + 1] * 30 <= f) i++;
  const set = (SCENE.beats[i] as any).set as string;
  if (set === 'barrio_gabi' || set === 'barrio_iyak') return {...base, bg: '#2c3a5c', ambI: 0.24, hemiI: 0.5, sun: '#ffb36a', sunI: 1.15, tint: '#ffe2c0',
    points: [{p: [-1.85, 1.3, -1.0], col: '#ffbe78', I: 16, d: 8}, {p: [0, 1.8, -0.3], col: '#ffd9a0', I: 8, d: 6}]};
  if (set === 'pagasa' || set === 'ending') return {...base, bg: '#f2b878', sunI: 2.6, tint: '#ffe8cc',
    points: [{p: [0, 2.0, -0.3], col: '#ffc478', I: 10, d: 7}]};
  if (set === 'ospital_1957' || set === 'scientist_1980') return {...base, sunI: 2.5, ambI: 0.2,
    points: [{p: [0, 2.6, -0.6], col: '#fff0d6', I: 9, d: 8}]};
  if (set === 'bahay_benta') return {...base, sunI: 2.7};
  return {...base, points: [{p: [0, 2.4, -0.8], col: '#ffd9a0', I: 8, d: 8}]};
}
export const SKIN = 'look';
export const GRADE = 'contrast(1.12) saturate(1.08) brightness(1.0)';
