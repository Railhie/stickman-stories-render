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
  if (set === 'uwi') return {...base, bg: '#33456e', ambI: 0.22, hemiI: 0.45, sun: '#ffb36a', sunI: 1.1, tint: '#ffe2c0',
    points: [{p: [1.6, 2.0, -2.2], col: '#ffbe78', I: 14, d: 7}]};
  if (set.startsWith('hapag') || set === 'bayarin') return {...base, bg: '#e8c491', ambI: 0.3, hemiI: 0.7, sunI: 1.5, tint: '#fff0dd',
    points: [{p: [0, 2.5, -1.6], col: '#ffd9a0', I: 10, d: 8}]};
  if (set.startsWith('tindahan')) return {...base, sunI: 2.0, points: [{p: [0, 2.4, -2.4], col: '#ffc478', I: 12, d: 7}]};
  if (set === 'construction') return {...base, sunI: 2.7, ambI: 0.13};
  return base;
}
export const SKIN = 'look';
export const GRADE = 'contrast(1.12) saturate(1.08) brightness(1.0)';
