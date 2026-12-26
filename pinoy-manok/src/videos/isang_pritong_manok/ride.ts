// Vehicle motion and who rides / drives each one.
import type {Kind} from './flat';
type V = [number, number, number];
export const RIDE_Z = -2.4;
const c = (v: number) => Math.min(1, Math.max(0, v));
export const rideX = (lf: number) => 7.5 - 6.8 * (1 - (1 - c(lf / 50)) ** 2);
const ease = (v: number) => { const u = c(v); return u * u * (3 - 2 * u); };
const lerp = (a: V, b: V, u: number): V => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
/** 0 = closed, 1 = wide open: opens from `open`, shuts from `shut` */
const swing = (lf: number, open: number, shut: number) => ease((lf - open) / 7) * (1 - ease((lf - shut) / 7));
/** school drop-off: door opens, Nonoy moves to it, steps down, walks out, door shuts */
export const rideDoor = (lf: number) => swing(lf, 50, 82);
export const passenger = (lf: number) => {
  const x = rideX(lf), seat: V = [x + 0.4, 0.42, RIDE_Z - 0.04], inside: V = [x + 0.4, 0.45, RIDE_Z - 0.04], step: V = [x + 0.4, 0, RIDE_Z + 0.1], end: V = [x + 0.5, 0, RIDE_Z + 1.3];
  const base = {sit: false, inCar: true, view: 'front', squash: 1, act: 'idle'};
  if (lf < 58) return {...base, p: seat, sit: true};
  if (lf < 63) return {...base, p: inside, squash: 0.92};
  if (lf < 70) return {...base, p: lerp(step, [step[0], 0.45, step[2]], 1 - ease((lf - 63) / 7)), act: 'walk', squash: 0.94};
  if (lf < 82) return {...base, p: lerp(step, end, ease((lf - 70) / 12)), act: 'walk', inCar: false};
  return {...base, p: end, act: 'wave', inCar: false};
};
export const PARADE: Kind[] = ['tricycle', 'jeepney', 'pedicab', 'sorbetes'];
const SEG = 75, STOP = 20, Z = -2;
/** engine shake while idling, road bumps while moving */
const shake = (f: number, moving: boolean) => (moving ? 0.022 * Math.abs(Math.sin(f * 0.9)) : 0.005 * Math.sin(f * 2.1));
/** wheel angle for a vehicle facing left (counter-clockwise when moving left) */
export const wheelRoll = (x: number) => -x * 3;
// passengers: [character, waiting x, seat x, seat y, start frame]
type Pass = [string, number, number, number, number];
const PASS: Record<Kind, Pass[]> = {
  tricycle: [['nonoy', 1.5, 0.4, 0.42, 16]],
  jeepney: [['nonoy', 1.25, 0.52, 0.78, 14], ['mama', 1.95, 1.08, 0.45, 22]],
  pedicab: [['mama', 1.65, 0.6, 0.3, 16]],
  sorbetes: [],
};
// doorway per vehicle: [centre x, floor height]
const DOOR: Record<Kind, [number, number]> = {tricycle: [0.4, 0.45], jeepney: [0.52, 0.55], pedicab: [0.6, 0.52], sorbetes: [0, 0]};
const WALK = 14, STEP = 7, IN = 8;
const shutAt = (kind: Kind) => Math.max(0, ...PASS[kind].map((p) => p[4] + WALK + STEP + IN));
const goAt = (kind: Kind) => (PASS[kind].length ? shutAt(kind) + 7 : 55);
export const paradeAt = (f: number) => { const i = Math.min(3, Math.floor(f / SEG)), lf = f - i * SEG, kind = PARADE[i], GO = goAt(kind);
  const x = lf < STOP ? 6.5 * (1 - c(lf / STOP)) ** 2 : lf < GO || i === 3 ? 0 : -6.5 * c((lf - GO) / 17) ** 2;
  const moving = lf < STOP || (lf >= GO && i !== 3);
  // the body sinks a little when somebody steps on board
  const dip = PASS[kind].reduce((a, p) => { const t = lf - p[4] - WALK - 2; return t >= 0 && t < 10 ? a - 0.035 * Math.sin((Math.PI * t) / 10) : a; }, 0);
  const door = PASS[kind].length ? swing(lf, STOP, shutAt(kind)) : 0;
  return {i, kind, lf, x, moving, go: GO, door, y: shake(f, moving) + dip}; };
/** exhaust dust when driving off: [x, z, age in frames] */
export const dustAt = (f: number): [number, number, number][] => { const v = paradeAt(f);
  return v.moving && v.lf >= v.go ? [[v.x + 2, Z + 0.1, (v.lf - v.go) % 8]] : []; };

/** a passenger: waits and waves, walks to the open door, steps up and in, moves to the seat */
const rider = (v: ReturnType<typeof paradeAt>, [who, wx, sx, sy, t0]: Pass) => {
  const t = v.lf - t0, [dx, floor] = DOOR[v.kind];
  const wait: V = [wx, 0, Z + 0.9], foot: V = [dx, 0, Z + 0.1], sill: V = [v.x + dx, floor + v.y, Z + 0.1], inside: V = [v.x + dx, floor + v.y, Z - 0.05], seat: V = [v.x + sx, sy + v.y, Z - 0.05];
  const base = {who, inCar: true, gaze: 'cam', expr: 'happy', sit: false, view: 'front', dir: 1, squash: 1, act: 'idle', sc: 1};
  const pop = c(v.lf / 8);
  if (t < 0) return {...base, p: wait, act: 'wave', sc: pop < 1 ? 0.6 + 0.4 * pop : 1};
  if (t < WALK) return {...base, p: lerp(wait, foot, ease(t / WALK)), act: 'walk', view: 'side', dir: -1};
  if (t < WALK + STEP) return {...base, p: lerp(foot, sill, ease((t - WALK) / STEP)), act: 'walk', view: 'back', squash: 0.92};
  if (t < WALK + STEP + IN) return {...base, p: lerp(inside, seat, ease((t - WALK - STEP) / IN)), squash: 0.92};
  return {...base, p: seat, sit: true, act: v.lf >= v.go ? 'wave' : 'idle'};
};

/** the driver / vendor, posed on the vehicle that is at x, lifted by y */
export const driver = (kind: Kind, x: number, z: number, y: number, moving: boolean) => {
  const at = (dx: number, dy: number): [number, number] => [x + dx, dy + y];
  const common = {inCar: true, view: 'side', dir: -1, expr: 'happy'};
  if (kind === 'tricycle') return {...common, who: 'tatay', p: [x - 0.78, 0, z + 0.05] as V, drive: {hip: at(-0.78, 0.9), hands: at(-1.12, 1.1), feet: [at(-1.0, 0.56), at(-1.04, 0.54)], lean: 0.2}};
  if (kind === 'pedicab') { const a = moving ? wheelRoll(x) * 0.6 : 0.6, ped = (o: number) => at(-0.8 + 0.08 * Math.cos(a + o), 0.54 + 0.08 * Math.sin(a + o));
    return {...common, who: 'mang', p: [x - 0.64, 0, z + 0.05] as V, drive: {hip: at(-0.64, 0.9), hands: at(-1.05, 1.1), feet: [ped(Math.PI), ped(0)], lean: moving ? 0.38 : 0.24}}; }
  if (kind === 'jeepney') return {...common, who: 'lolo', p: [x - 0.72, 0.55 + y, z - 0.05] as V, sit: true, drive: {hands: at(-0.97, 1.36), lean: 0.08}};
  return {...common, who: 'aling', p: [x + 1.2, 0, z + 0.03] as V, act: moving ? 'walk' : 'idle', drive: {hands: at(0.98, 0.7), lean: moving ? 0.14 : 0.05}};
};
export const paradePeople = (f: number) => { const v = paradeAt(f); return [driver(v.kind, v.x, Z, v.y, v.moving), ...PASS[v.kind].map((p) => rider(v, p))]; };
