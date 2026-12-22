// Direction for "The Last Train to the Moon" (original story/characters) on the starter engine.
// 28 shots / 60 s at 30 fps. Pure function of frame.
import * as THREE from "three";
import { staticFile } from "remotion";
import { Puppet, type Face, type Pose } from "./puppet";
import { buildClouds, buildInterior, buildMoon, buildStation, buildTrain, buildSkyTrack, setSkyTrack, setDoorOpen, steamPuffs, updateSteam, box, cyl, sph } from "./moonworld";
import { idle, span } from "./anim";

export const DURATION = 1800;
export type ShotProps = { bodyTurn: number; lampX: number; cameraAngle: number };
export const DEFAULT_PROPS: ShotProps = { bodyTurn: 0, lampX: -1.5, cameraAngle: 0 };

function broom() {
  // Straight handle along -y: TOP grip at y=0, CENTRE grip at y=-0.52, head at y~-1.22.
  // Railhie: two hands on broom - one at top of handle, one at centre, both gripping.
  const g = new THREE.Group();
  cyl(g, 0.03, 0.03, 1.24, new THREE.MeshStandardMaterial({ color: "#8a5a33", roughness: 0.8 }), 0, -0.58, 0, 10);
  const gripM = new THREE.MeshStandardMaterial({ color: "#2e1415", roughness: 0.9 });
  for (const gy of [0, -0.52]) { const gr = sph(g, 0.058, gripM, 0, gy, 0); gr.scale.set(1, 1, 1.5); }
  cyl(g, 0.055, 0.1, 0.14, new THREE.MeshStandardMaterial({ color: "#a63d5c" }), 0, -1.08, 0, 12);
  const head = cyl(g, 0.08, 0.22, 0.42, new THREE.MeshStandardMaterial({ color: "#e8b84b", roughness: 1 }), 0, -1.32, 0, 16);
  void head;
  for (let i = 0; i < 7; i++) {
    const br = cyl(g, 0.012, 0.02, 0.34, new THREE.MeshStandardMaterial({ color: i % 2 ? "#c98f2e" : "#f2cd72", roughness: 1 }), (i - 3) * 0.055, -1.3, (i % 3 - 1) * 0.07, 6);
    br.rotation.z = (i - 3) * 0.09;
  }
  return g;
}
// 2-bone IK in card plane: shoulder -> hand target (Milo local coords).
// Returns [shoulderRotZ, elbowRotZ] for Puppet pose. Elbow bends outward (sign).
function ikArm(sh: [number, number], tg: [number, number], elbowSign: number, scale = 1): [number, number] {
  const L1 = 0.349 * scale, L2 = 0.243 * scale;
  let dx = tg[0] - sh[0], dy = tg[1] - sh[1];
  let d = Math.hypot(dx, dy); const maxD = L1 + L2 - 0.015;
  if (d > maxD) { dx *= maxD / d; dy *= maxD / d; d = maxD; }
  const aT = Math.atan2(dx, -dy);
  const alpha = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
  const aU = aT + elbowSign * alpha;
  const ex = sh[0] + Math.sin(aU) * L1, ey = sh[1] - Math.cos(aU) * L1;
  const aL = Math.atan2(sh[0] + dx - ex, -(sh[1] + dy - ey));
  return [aU, aL - aU];
}
function ticket() {
  const g = new THREE.Group();
  box(g, 0.66, 0.44, 0.035, new THREE.MeshStandardMaterial({ color: "#e0aa3e", emissive: "#b97e1e", emissiveIntensity: 0.5, metalness: 0.7, roughness: 0.3 }), 0, 0, 0);
  box(g, 0.58, 0.36, 0.045, new THREE.MeshStandardMaterial({ color: "#dfeaf8", emissive: "#bcd2ff", emissiveIntensity: 0.8, metalness: 0.4, roughness: 0.3 }), 0, 0, 0.005, false);
  const m = sph(g, 0.13, new THREE.MeshStandardMaterial({ color: "#ffd166", emissive: "#ffb84d", emissiveIntensity: 1.9 }), -0.13, 0.02, 0.045, 1, 1, 0.35);
  const bite = sph(g, 0.11, new THREE.MeshStandardMaterial({ color: "#dfeaf8", emissive: "#bcd2ff", emissiveIntensity: 0.8 }), -0.06, 0.07, 0.055, 1, 1, 0.35);
  void m; void bite;
  for (let i = 0; i < 3; i++) box(g, 0.2 - i * 0.04, 0.035, 0.02, new THREE.MeshStandardMaterial({ color: "#31556b" }), 0.14, 0.09 - i * 0.09, 0.045, false);
  const star = sph(g, 0.045, new THREE.MeshStandardMaterial({ color: "#ffd166", emissive: "#ffb84d", emissiveIntensity: 2 }), 0.2, -0.13, 0.045, 1, 1, 0.4); void star;
  return g;
}
function flowerProp() {
  // ORIGIN = GRIP POINT on the green stem (Railhie: hand must grab the green).
  // Stem passes through the hand ball at y=0, blossom above, stem tail below.
  const g = new THREE.Group();
  const stemM = new THREE.MeshStandardMaterial({ color: "#2fae62", emissive: "#1d7a44", emissiveIntensity: 0.35, roughness: 0.7 });
  cyl(g, 0.032, 0.038, 0.46, stemM, 0, 0.02, 0, 10); // stem y -0.21..+0.25, grip at 0
  const leaf = sph(g, 0.07, stemM, 0.09, 0.08, 0, 1.3, 0.32, 0.55); leaf.rotation.z = -0.5;
  for (let p = 0; p < 6; p++) sph(g, 0.09, new THREE.MeshStandardMaterial({ color: "#ffffff", emissive: "#fff3c4", emissiveIntensity: 1 }), Math.cos(p * 1.05) * 0.11, 0.31, Math.sin(p * 1.05) * 0.11, 1, 0.45, 1);
  sph(g, 0.07, new THREE.MeshStandardMaterial({ color: "#ffd166", emissive: "#ffb84d", emissiveIntensity: 1.4 }), 0, 0.34, 0);
  return g;
}

export function makeWorld() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#16264d");
  scene.fog = new THREE.Fog("#2a3a66", 26, 95);
  const station = buildStation(scene);
  const interior = buildInterior(scene);
  const moon = buildMoon(scene);
  const clouds = buildClouds(scene);
  const skyTrack = buildSkyTrack(scene);
  const train = buildTrain(scene);
  const moonLight = new THREE.DirectionalLight("#bcd2ff", 1.4);
  moonLight.position.set(14, 22, 8); moonLight.castShadow = true;
  moonLight.shadow.mapSize.set(1024, 1024); moonLight.shadow.bias = -0.0005; moonLight.shadow.radius = 3;
  Object.assign(moonLight.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 70 });
  scene.add(moonLight, moonLight.target);
  scene.add(new THREE.HemisphereLight("#a8c4f0", "#5a4666", 1.1));
  const dawn = new THREE.DirectionalLight("#ffb066", 0); dawn.position.set(-18, 9, 14); scene.add(dawn);
  const steam = steamPuffs(scene, 16);
  const milo = new Puppet({ robe: "#17808c", trim: "#f2762e", art: "milo", url: staticFile, height: 1.72, seed: 3 });
  const conductor = new Puppet({ robe: "#6b3a7d", trim: "#f2c94c", art: "conductor", url: staticFile, height: 1.66, seed: 7, wide: 1.04 });
  const girl = new Puppet({ robe: "#f2c94c", trim: "#d64541", art: "girl", url: staticFile, height: 1.44, seed: 11, wide: 1.02 });
  const young = new Puppet({ robe: "#f2c94c", trim: "#31556b", art: "girl", url: staticFile, height: 1.05, seed: 13 });
  for (const p of [milo, conductor, girl, young]) scene.add(p.group);
  const br = broom(); scene.add(br); // world-animated so the head truly sweeps the floor
  const dust: THREE.Mesh[] = [];
  const dustM = new THREE.MeshStandardMaterial({ color: "#e8dcc4", roughness: 1, transparent: true, opacity: 0.55 });
  for (let i = 0; i < 14; i++) { const d = sph(scene, 0.07, dustM.clone(), 0, -10, 0); d.castShadow = false; dust.push(d); }
  const tk = ticket(); tk.scale.setScalar(0.68); scene.add(tk); // big + fully readable in handover
  // Hand flowers live in the puppet GROUP (not the hand) and are synced to the
  // hand ball each frame with stem upright: grip origin exactly on the hand,
  // green stem vertical through it (hand-child inherited elbow rotation and
  // turned the flower sideways, hand on the blossom edge).
  const fl = flowerProp(); milo.group.add(fl); fl.visible = false;
  const heroFlower = flowerProp(); heroFlower.scale.setScalar(0.95); scene.add(heroFlower); heroFlower.visible = false;
  const girlFlower = flowerProp(); girl.group.add(girlFlower); girlFlower.visible = false;
  const sparkles: THREE.Mesh[] = [];
  for (let i = 0; i < 12; i++) {
    const s = sph(scene, 0.045, new THREE.MeshBasicMaterial({ color: "#fff3c4", transparent: true, opacity: 0 }) as never, 0, -10, 0);
    s.castShadow = false; sparkles.push(s);
  }
  const tea = new THREE.Group();
  cyl(tea, 0.17, 0.13, 0.03, new THREE.MeshStandardMaterial({ color: "#f7efdc", roughness: 0.4 }), 0, -0.07, 0, 20);
  cyl(tea, 0.11, 0.08, 0.13, new THREE.MeshStandardMaterial({ color: "#f7efdc", roughness: 0.4 }), 0, 0, 0, 18);
  cyl(tea, 0.095, 0.095, 0.02, new THREE.MeshStandardMaterial({ color: "#8a5a33", roughness: 0.35 }), 0, 0.06, 0, 18);
  const teaHandle = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.016, 8, 20), new THREE.MeshStandardMaterial({ color: "#f7efdc", roughness: 0.4 }));
  teaHandle.position.set(0.12, 0, 0); tea.add(teaHandle);
  sph(tea, 0.05, new THREE.MeshStandardMaterial({ color: "#ffd166", emissive: "#ffb84d", emissiveIntensity: 1.6 }), 0, 0.14, 0);
  scene.add(tea); tea.visible = false;
  const backpack = new THREE.Group(); scene.add(backpack);
  box(backpack, 0.42, 0.52, 0.2, new THREE.MeshStandardMaterial({ color: "#d64541", roughness: 0.85 }), 0, 0, 0);
  box(backpack, 0.3, 0.26, 0.08, new THREE.MeshStandardMaterial({ color: "#b84a39", roughness: 0.85 }), 0, -0.08, 0.13, false);
  box(backpack, 0.42, 0.09, 0.21, new THREE.MeshStandardMaterial({ color: "#f2c94c", roughness: 0.8 }), 0, 0.2, 0, false);
  backpack.visible = false;
  const pot = new THREE.Group(); scene.add(pot);
  cyl(pot, 0.3, 0.24, 0.42, new THREE.MeshStandardMaterial({ color: "#b85c38", roughness: 0.8 }), 0, 0.21, 0, 14);
  const potFlower = flowerProp(); potFlower.position.y = 0.5; potFlower.scale.setScalar(1.5); pot.add(potFlower);
  pot.position.set(-1.9, 0, 0.9); pot.visible = false;
  // Window-sill occluders (v5, now UNUSED/hidden): Railhie rejected Milo in
  // the window + conductor in the door during descent; they ride unseen.
  const sillM = new THREE.MeshStandardMaterial({ color: "#2e6b7d", roughness: 0.6 });
  const sills = [0, 1].map(() => { const m = box(scene, 1.04, 1.18, 0.06, sillM, 0, -10, 0); m.visible = false; return m; });
  return { scene, station, interior, moon, clouds, skyTrack, train, milo, conductor, girl, young, broom: br, dust, ticket: tk, flower: fl, heroFlower, girlFlower, sparkles, tea, pot, backpack, steam, dawn, moonLight, sills };
}
export type World = ReturnType<typeof makeWorld>;

type Actor = { p: [number, number, number]; face: Face; pose?: Pose; hide?: boolean };
type Shot = {
  t: number; cam: [number, number, number]; look: [number, number, number]; push?: number;
  milo: Actor; con?: Actor; girl?: Actor; young?: Actor;
  train: [number, number, number]; trainRy?: number; broom?: boolean; ticket?: [number, number, number] | "milo" | "girl";
  flower?: boolean; tea?: boolean; pot?: boolean; dawn?: number; clouds?: boolean;
};
const HIDE: Actor = { p: [0, -10, 0], face: "calm", hide: true };
const sweep: Pose = { armR: [0.55, 0.5], armL: [-0.45, -0.7], lean: 0.08 };
const wave: Pose = { armR: [2.75, 0.35], armL: [-0.25, -0.15] };
const armsUp: Pose = { armR: [2.6, 0.25], armL: [-2.6, -0.25] };
const hold: Pose = { armR: [0.75, 0.9], armL: [-0.3, -0.2] };
const sit: Pose = { armR: [0.5, 1.15], armL: [-0.5, -1.15] };
const gesture: Pose = { armR: [1.15, 0.35], armL: [-0.35, -0.3] };

const S: Shot[] = [
  { t: 0, cam: [-1.9, 1.75, 4.6], look: [-0.45, 1.15, -0.3], push: 0.88, milo: { p: [-0.7, 0, -0.3], face: "chew", pose: sweep }, train: [34, 0, 4.6], broom: true },
  { t: 2.2, cam: [-2.8, 2.0, 5.2], look: [-0.45, 1.1, -0.3], push: 0.9, milo: { p: [-0.7, 0, -0.3], face: "chew", pose: sweep }, train: [34, 0, 4.6], broom: true },
  { t: 4.4, cam: [-2.3, 1.6, 3.4], look: [-0.7, 1.35, -0.3], push: 0.8, milo: { p: [-0.7, 0, -0.3], face: "chew", pose: { ...sweep, headTilt: 0.14 } }, train: [30, 0, 4.6], broom: true },
  { t: 6.6, cam: [-2.5, 1.85, 4.4], look: [-0.55, 1.45, -0.3], push: 0.85, milo: { p: [-0.7, 0, -0.3], face: "calm", pose: { armR: [0.3, 0.3], armL: [-0.3, -0.3], headTilt: -0.18 } }, train: [24, 0, 4.6], broom: true },
  { t: 8.7, cam: [-2.9, 2.1, 5.0], look: [-0.35, 1.2, 0.2], push: 0.9, milo: { p: [-0.7, 0, -0.3], face: "calm", pose: wave }, train: [18, 0, 4.6], broom: true },
  { t: 10.7, cam: [-3.1, 2.0, -1.7], look: [1.6, 1.35, 3.1], push: 0.92, milo: { p: [0.0, 0, 0.7], face: "shock", pose: wave }, train: [8.6, 0, 4.6], broom: true },
  { t: 12.9, cam: [-2.7, 1.95, -1.5], look: [2.0, 1.45, 3.3], push: 0.94, milo: { p: [0.35, 0, 0.85], face: "shock", pose: { armR: [0.4, 0.4], armL: [-0.4, -0.4] } }, train: [2.2, 0, 4.6], broom: true },
  { t: 15.1, cam: [0.0, 1.9, -1.6], look: [3.4, 1.55, 3.0], push: 0.92, milo: { p: [1.45, 0, 1.45], face: "shock", pose: { armR: [0.9, 0.2], armL: [-0.5, -0.5] } }, con: { p: [4.3, 0.5, 2.82], face: "calm", pose: gesture }, train: [2.2, 0, 4.6], broom: true },
  { t: 17.1, cam: [-0.6, 1.85, -2.6], look: [3.2, 1.5, 2.95], push: 0.86, milo: { p: [1.5, 0, 1.7], face: "shock", pose: hold }, con: { p: [4.3, 0.5, 2.82], face: "grin", pose: gesture }, train: [2.2, 0, 4.6], broom: true, ticket: [3.1, 1.75, 2.6] },
  { t: 19.1, cam: [-0.4, 1.8, -2.5], look: [3.2, 1.5, 2.95], push: 0.84, milo: { p: [1.85, 0, 1.7], face: "grin", pose: hold }, con: { p: [4.3, 0.5, 2.82], face: "calm", pose: gesture }, train: [2.2, 0, 4.6], broom: true, ticket: "milo" },
  { t: 21.1, cam: [1.2, 1.8, -0.4], look: [3.7, 1.5, 2.9], push: 0.86, milo: { p: [2.8, 0.28, 2.4], face: "calm", pose: hold }, con: { p: [4.62, 0.5, 2.9], face: "calm", pose: gesture }, train: [2.2, 0, 4.6], ticket: "milo" },
  { t: 23.1, cam: [0.4, 2.0, -1.2], look: [4.1, 1.7, 3.1], push: 0.94, milo: { p: [4.05, 0.55, 2.95], face: "grin", pose: wave }, con: { p: [4.72, 0.5, 2.92], face: "grin", pose: wave }, train: [2.2, 0, 4.6], ticket: "milo" },
  { t: 25.1, cam: [-8.2, 3.4, 11.5], look: [2.6, 2.0, 4.2], push: 0.94, milo: HIDE, train: [0.8, 0.66, 4.6] },
  { t: 27.3, cam: [-9.5, 4.4, 13.5], look: [1.5, 1.8, 4.0], push: 0.95, milo: HIDE, train: [-2.15, 2.59, 4.45], clouds: true },
  { t: 29.7, cam: [-12.5, 7.6, 20], look: [-2.0, 4.6, 3.0], push: 0.96, milo: HIDE, train: [-5.07, 4.54, 4.05], clouds: true },
  { t: 32, cam: [6, 9.5, 20], look: [-3.5, 5.8, 2.0], push: 0.96, milo: HIDE, train: [-7.8, 6.56, 3.5], clouds: true },
  { t: 34.1, cam: [50.9, 2.0, 3.4], look: [52.3, 1.35, -1.0], push: 0.9, milo: { p: [51.45, -0.02, -1.62], face: "grin", pose: sit }, con: { p: [52.7, 0, -0.72], face: "calm", pose: gesture }, train: [0, -30, 0], tea: true },
  { t: 36.1, cam: [54.0, 2.0, 3.4], look: [52.3, 1.35, -1.0], push: 0.9, milo: { p: [51.45, -0.02, -1.62], face: "calm", pose: sit }, con: { p: [52.7, 0, -0.72], face: "grin", pose: gesture }, train: [0, -30, 0], tea: true },
  { t: 38.1, cam: [50.7, 1.85, 3.1], look: [51.55, 1.45, -1.8], push: 0.88, milo: { p: [51.7, -0.02, -1.62], face: "grin", pose: { ...sit, headTilt: 0.12 } }, young: { p: [51.2, 0.5, -2.4], face: "grin", pose: wave }, train: [0, -30, 0], tea: true },
  { t: 40.3, cam: [-55.4, 2.6, 7.8], look: [-51.2, 1.4, -0.4], push: 0.93, milo: { p: [-51.2, 0, 0.4], face: "shock", pose: armsUp }, con: { p: [-49.6, 0, -0.6], face: "calm", pose: gesture }, train: [-45.5, 0, -7.5], trainRy: 0.5 },
  { t: 42.5, cam: [-54.6, 2.0, 6.4], look: [-51.8, 1.4, 0.2], push: 0.85, milo: { p: [-51.8, 0.55, 0.2], face: "grin", pose: armsUp }, con: { p: [-49.9, 0, -0.8], face: "grin", pose: gesture }, train: [-45.5, 0, -7.5], trainRy: 0.5 },
  { t: 44.5, cam: [-54.4, 1.9, 5.6], look: [-51.9, 1.4, 0.2], push: 0.9, milo: { p: [-51.9, 0.35, 0.2], face: "grin", pose: armsUp }, train: [-45.5, 0, -7.5], trainRy: 0.5 },
  { t: 46.6, cam: [-54.2, 2.1, 6.2], look: [-51.6, 1.1, -0.2], push: 0.9, milo: { p: [-51.4, 0, -0.2], face: "calm", pose: hold }, con: { p: [-49.4, 0, -2.2], face: "calm", pose: wave }, train: [-45.5, 0, -7.5], trainRy: 0.5, flower: true },
  { t: 48.7, cam: [-54.2, 1.8, 5.2], look: [-51.9, 1.35, 0.1], push: 0.88, milo: { p: [-51.9, 0, 0.1], face: "grin", pose: { armL: [-0.85, -0.9], armR: [0.4, 0.3], headTilt: 0.1 } }, train: [-45.5, 0, -7.5], trainRy: 0.5, flower: true },
  { t: 50.6, cam: [-55.2, 2.7, 8.2], look: [-51.8, 1.2, -0.6], push: 0.94, milo: { p: [-51.8, 0, -0.4], face: "grin", pose: wave }, con: { p: [-49.8, 0, -1.4], face: "calm", pose: wave }, train: [-45.5, 0, -7.5], trainRy: 0.5, flower: true },
  { t: 52.5, cam: [-3.8, 2.9, -4.4], look: [2.5, 2.2, 4.2], push: 0.94, milo: HIDE, girl: { p: [0.6, 0, 0.8], face: "shock", pose: hold }, train: [2.2, 0, 4.6], dawn: 0.65 },
  { t: 54.6, cam: [-1.9, 2.15, -3.1], look: [2.6, 1.3, 2.0], push: 0.86, milo: { p: [1.9, 0, 1.75], face: "grin", pose: hold }, girl: { p: [3.05, 0, 1.5], face: "shock", pose: hold }, train: [2.2, 0, 4.6], ticket: "girl", flower: true, pot: true, dawn: 1 },
  { t: 56.6, cam: [-3.9, 2.9, -4.3], look: [2.3, 1.4, 2.2], push: 0.94, milo: { p: [1.75, 0, 1.25], face: "grin", pose: wave }, girl: { p: [0.35, 0, 0.35], face: "grin", pose: wave }, train: [2.2, 0, 4.6], ticket: "girl", pot: true, dawn: 1 },
];

export function shotAt(f: number) {
  const t = f / 30;
  let i = 0; while (i < S.length - 1 && S[i + 1].t <= t) i++;
  const shot = S[i], next = S[i + 1];
  const local = next ? (t - shot.t) / (next.t - shot.t) : Math.min(1, (t - shot.t) / 3.4);
  return { shot, i, local: Math.max(0, Math.min(1, local)) };
}

export function cameraAt(f: number, cam: THREE.PerspectiveCamera, p: ShotProps = DEFAULT_PROPS) {
  const { shot, local } = shotAt(f);
  const e = span(Math.round(local * 100), 0, 100);
  const pos = new THREE.Vector3(...shot.cam), look = new THREE.Vector3(...shot.look);
  const push = shot.push ?? 0.88;
  pos.lerp(look, (1 - push) * e);
  pos.x += Math.sin(f * 0.021) * 0.05; pos.y += Math.sin(f * 0.017 + 2) * 0.035;
  if (p.cameraAngle) pos.sub(look).applyAxisAngle(new THREE.Vector3(0, 1, 0), (p.cameraAngle * Math.PI) / 180).add(look);
  cam.position.copy(pos); cam.lookAt(look);
  cam.fov = 46; cam.updateProjectionMatrix();
}

export function blinkAt(f: number, seed: number) {
  const c = (f + seed * 17) % 96; // blink ~every 3.2 s, 3 frames
  return c < 3 ? Math.sin((c / 3) * Math.PI) : 0;
}
function place(pup: Puppet, a: Actor | undefined, cam: THREE.Camera, f: number, seed: number, bounce = 0, faceOverride?: Face) {
  if (!a || a.hide) { pup.group.visible = false; return; }
  pup.group.visible = true;
  pup.group.position.set(a.p[0], a.p[1] + Math.abs(Math.sin(f * 0.16 + seed)) * bounce, a.p[2]);
  pup.setFace(faceOverride ?? a.face);
  const pose = { ...(a.pose ?? {}) };
  pose.headTilt = (pose.headTilt ?? 0) + idle(f, seed, 0.025);
  pose.blink = blinkAt(f, seed);
  // continuous facial life: gaze drifts, brows lift with expression, micro head bob
  const face = faceOverride ?? a.face;
  pose.gaze = Math.sin(f * 0.021 + seed * 2.1) * 0.8;
  pose.brow = face === "shock" ? 0.9 + Math.sin(f * 0.3) * 0.15 : face === "grin" ? 0.45 : face === "chew" ? -0.5 : 0.1;
  pose.headPop = 1 + Math.sin(f * 0.11 + seed) * 0.012;
  pose.headTilt = (pose.headTilt ?? 0) + Math.sin(f * 0.045 + seed * 1.3) * 0.035;
  pose.sy = (pose.sy ?? 1) + idle(f, seed + 4, 0.008);
  pup.update(cam, pose);
}

/** Smooth sliding-door timeline: opens as conductor is revealed (15.3-16.7s),
 *  closes after Milo steps inside (24.2-25.0s), reopens at dawn only AFTER
 *  landing on the original station rail (54.65-55.15s; descent ends 54.6s). */
export function doorAmountAt(t: number) {
  const ease = (a: number, b: number) => {
    const x = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return x * x * x * (x * (x * 6 - 15) + 10); // smootherstep: gentle start + settle
  };
  if (t < 15.3) return 0;
  if (t < 16.7) return ease(15.3, 16.7);
  if (t < 24.2) return 1;
  if (t < 25.0) return 1 - ease(24.2, 25.0);
  if (t < 54.65) return 0;
  if (t < 55.15) return ease(54.65, 55.15); // opens smoothly AFTER landing on station rail
  return 1;
}


/** Expression arc, expression-first: face changes BEFORE the action beat.
 *  Milo: tired/sad -> longing -> shock/wonder -> nervous -> joy -> awe -> warm. */
function exprAt(i: number, local: number, who: "milo" | "con" | "girl"): Face | undefined {
  if (who === "milo") {
    if (i <= 2) return "chew";                                  // tired, sad sweeping
    if (i === 3) return local < 0.5 ? "chew" : "calm";          // hears something
    if (i === 4) return "calm";                                 // longing wave
    if (i === 5 || i === 6) return "shock";                     // train arrives: wonder
    if (i === 7) return local < 0.6 ? "shock" : "grin";         // conductor appears
    if (i === 8) return "shock";                                // ticket floats to him
    if (i === 9) return "grin";
    if (i === 10) return local < 0.45 ? "calm" : "grin";        // nervous -> brave boarding (no tear)
    if (i === 11) return "grin";
    if (i === 16) return "grin";                                // star-tea joy
    if (i === 17) return local < 0.5 ? "calm" : "grin";         // laughing
    if (i === 18) return "grin";                                // boy-self in window
    if (i === 19) return local < 0.55 ? "shock" : "grin";       // Moon awe -> joy
    if (i === 20 || i === 21) return "grin";                    // bouncing
    if (i === 22) return local < 0.45 ? "calm" : "grin";        // picks the flower
    if (i === 23 || i === 24) return "grin";                    // warm wonder (smug read sleepy)
    if (i === 26) return "grin";                                // giving it away, warm
    if (i === 27) return "grin";
  }
  if (who === "con") {
    if (i === 7) return local < 0.5 ? "calm" : "grin";          // warm welcome smile
    if (i === 8 || i === 17 || i === 20) return "grin";
    return "calm";
  }
  if (who === "girl") return i === 26 && local < 0.45 ? "shock" : "grin"; // wonder -> joy
  return undefined;
}

/** Train pose as a pure function of frame. Climb/return are keyed by train
 *  CENTRE (local x=3.4) + pitch (front up), so the long rear never drops
 *  underground; the light track copies pos+quat, keeping every wheel on its
 *  rail (rails z=+-0.92, top y=0 in train-local axes). */
const CLIMB: { t: number; c: [number, number, number]; pitch: number }[] = [
  { t: 25.1, c: [4.2, 0.9, 4.6], pitch: 4 },
  { t: 27.3, c: [1.2, 2.0, 4.45], pitch: 10 },
  { t: 29.7, c: [-1.8, 3.6, 4.05], pitch: 16 },
  { t: 32.0, c: [-4.6, 5.4, 3.5], pitch: 20 },
  { t: 34.1, c: [-7.2, 7.0, 3.0], pitch: 22 },
];
export function trainPoseAt(f: number) {
  const { shot, i, local } = shotAt(f);
  const t = f / 30;
  const quatOf = (yaw: number, pitchDeg: number) =>
    new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw)
      .multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -(pitchDeg * Math.PI) / 180));
  const fromCentre = (c: THREE.Vector3, yaw: number, pitch: number, trackAmt: number, phase: number) => {
    const quat = quatOf(yaw, pitch);
    const pos = c.clone().sub(new THREE.Vector3(3.4, 0, 0).applyQuaternion(quat));
    return { pos, quat, centre: c, pitch, yaw, trackAmt, phase, visible: true };
  };
  if (i >= 12 && i <= 15) { // continuous climb on the light track
    let k = 0; while (k < CLIMB.length - 2 && CLIMB[k + 1].t <= t) k++;
    const a = CLIMB[k], b = CLIMB[k + 1];
    const e = span(Math.round(((t - a.t) / (b.t - a.t)) * 100), 0, 100);
    const c = new THREE.Vector3(...a.c).lerp(new THREE.Vector3(...b.c), e);
    const pitch = a.pitch + (b.pitch - a.pitch) * e;
    const yaw = -0.04 - 0.16 * ((k + e) / (CLIMB.length - 1));
    const trackAmt = i === 12 ? 0.85 + 0.15 * Math.min(1, local / 0.35) : 1;
    return fromCentre(c, yaw, pitch, trackAmt, 2 + (t - 25.1) * 2.4);
  }
  if (i === 25) { // dawn return: glides DOWN the same light track into the station
    const e = span(Math.round(local * 100), 0, 100);
    const c = new THREE.Vector3(-0.5, 2.4, 4.6).lerp(new THREE.Vector3(5.6, 0, 4.6), e);
    const trackAmt = local < 0.72 ? 1 : 1 - (local - 0.72) / 0.28; // fades as wheels meet station rails
    return fromCentre(c, 0, 14 * (1 - e), trackAmt, 30 - (t - 52.5) * 2.2);
  }
  const next = S[i + 1];
  const tp = new THREE.Vector3(...shot.train);
  if (next && local > 0.55) {
    const e = span(Math.round(((local - 0.55) / 0.45) * 100), 0, 100);
    if (Math.abs(next.train[0] - shot.train[0]) < 26 && next.train[1] > -5) tp.lerp(new THREE.Vector3(...next.train), e);
  }
  const yaw = shot.trainRy ?? 0;
  const quat = quatOf(yaw, 0);
  const centre = tp.clone().add(new THREE.Vector3(3.4, 0, 0).applyQuaternion(quat));
  // light track materialises under the wheels as the train departs (shot 11)
  const trackAmt = i === 11 && local > 0.55 ? ((local - 0.55) / 0.45) * 0.85 : 0;
  return { pos: tp, quat, centre, pitch: 0, yaw, trackAmt, phase: i === 11 ? (local - 0.55) * 2 : 0, visible: shot.train[1] > -5 };
}

export function direct(f: number, W: World, cam: THREE.Camera, p: ShotProps = DEFAULT_PROPS) {
  void p;
  // PERF-CULL: only the set the camera is in renders (sets are 52m apart, never co-visible)
  const cx = cam.position.x;
  (W.station as unknown as {visible:boolean}).visible = cx > -30 && cx < 30;
  (W.interior as unknown as {visible:boolean}).visible = cx >= 30;
  W.moon.group.visible = cx <= -30;
  const { shot, i, local } = shotAt(f);
  const tSec = f / 30;
  const doorAmt = doorAmountAt(tSec);
  setDoorOpen(W.train.door, doorAmt);
  const pose = trainPoseAt(f);
  const tp = pose.pos;
  W.train.group.position.copy(tp);
  W.train.group.quaternion.copy(pose.quat);
  W.train.group.visible = pose.visible;
  // Light track locked to the train transform: rails directly under the
  // wheels, aligned in position AND angle through climb and return.
  W.skyTrack.group.position.copy(tp);
  W.skyTrack.group.quaternion.copy(pose.quat);
  setSkyTrack(W.skyTrack, pose.visible ? pose.trackAmt : 0, pose.phase);
  W.clouds.visible = !!shot.clouds || (shot.t >= 25 && shot.t <= 34) || i === 25;
  W.clouds.position.x = -((tSec * 0.45) % 3.2); // parallax drift past the train
  W.clouds.position.y = Math.sin(tSec * 0.35) * 0.18;
  // gradual dawn: sky + fog + dawn light blend from 50s to 57s, never a hard switch
  const dawnAmt = Math.max(0, Math.min(1, (tSec - 50) / 7));
  W.dawn.intensity = dawnAmt * 1.7;
  const night = new THREE.Color(shot.t >= 40 && shot.t < 50 ? "#0d1838" : "#16264d");
  W.scene.background = night.lerp(new THREE.Color("#8a6480"), dawnAmt);
  (W.scene.fog as THREE.Fog).color.copy(new THREE.Color("#2a3a66").lerp(new THREE.Color("#a8838f"), dawnAmt));
  place(W.milo, shot.milo, cam, f, 3, i === 20 || i === 21 ? 0.16 : 0, exprAt(i, local, "milo"));
  // --- Sweeping (shots 0-4): broom head swings across the platform floor in front
  // of Milo, body sways with the stroke, both arms grip the handle, dust puffs
  // kick up at the bristles on each pass. ~1 stroke per 0.75 s.
  const sweeping = i <= 3 && W.milo.group.visible;
  if (sweeping) {
    // TWO-HAND GRIP (Railhie): left hand at TOP of handle, right hand at CENTRE,
    // both gripping (IK arms to exact handle points), head sweeps floor side to side.
    const ph = f * 0.28, sw = Math.sin(ph);
    const mp = shot.milo.p;
    W.milo.group.position.x = mp[0] + sw * 0.06;
    W.milo.group.position.y = mp[1] + Math.abs(Math.cos(ph)) * 0.025;
    const theta = 0.42 + sw * 0.32;                       // handle tilt, swings with stroke
    const top: [number, number] = [0.34 + sw * 0.05, 1.04]; // top grip visible right of body, left arm across
    const dir: [number, number] = [Math.sin(theta), -Math.cos(theta)];
    const centre: [number, number] = [top[0] + dir[0] * 0.52, top[1] + dir[1] * 0.52];
    if (W.broom.parent !== W.milo.group) W.milo.group.add(W.broom);
    W.broom.position.set(top[0], top[1], 0.14);
    W.broom.rotation.set(0.1, 0, theta);
    W.milo.update(cam, { blink: blinkAt(f, 3),
      armL: ikArm([-0.164, 1.068], top, -1),              // left hand -> TOP grip
      armR: ikArm([0.164, 1.068], centre, 1),             // right hand -> CENTRE grip
      lean: 0.14, headTilt: 0.1 + sw * 0.05,
    });
    const yaw = W.milo.group.rotation.y;
    const hx = top[0] + dir[0] * 1.42, hz = 0.3;
    const headX = W.milo.group.position.x + hx * Math.cos(yaw) + hz * Math.sin(yaw);
    const headZ = mp[2] - hx * Math.sin(yaw) + hz * Math.cos(yaw);
    W.dust.forEach((d, k) => {
      const cyc = ((f * 0.55 + k * 7) % 36) / 36;
      const sdir = Math.cos(ph) >= 0 ? 1 : -1;
      d.visible = true;
      d.position.set(headX + sdir * cyc * 0.4 + Math.sin(k * 2.7) * 0.12, 0.04 + cyc * 0.22, headZ + Math.cos(k * 1.9) * 0.14);
      const sc = 0.4 + cyc * 1.2; d.scale.set(sc, sc * 0.6, sc);
      (d.material as THREE.MeshStandardMaterial).opacity = 0.42 * (1 - cyc);
    });
  } else {
    W.dust.forEach((d) => (d.visible = false));
    if (W.broom.parent !== W.scene) W.scene.add(W.broom);
  }
  place(W.conductor, shot.con, cam, f, 7, 0, exprAt(i, local, "con"));
  void doorAmt; // conductor stands fully visible on steps in front of lit doorway (shot table)
  // --- Boarding: Milo walks to the steps (shot 10), steps up through the lit
  // doorway beside the conductor (shot 11), panels slide shut in front of him.
  if (i === 10 && W.milo.group.visible) {
    const e = span(Math.round(local * 100), 0, 100);
    W.milo.group.position.set(2.8 + e * 1.35, Math.abs(Math.sin(f * 0.3)) * 0.05 + e * 0.3, 2.4 + e * 0.5);
    W.milo.update(cam, { blink: blinkAt(f, 3), armR: [0.75, 0.9], armL: [-0.3 - Math.sin(f * 0.3) * 0.25, -0.2], lean: 0.06 });
  }
  if (i === 11 && W.milo.group.visible) {
    const e = span(Math.round(Math.min(1, local / 0.62) * 100), 0, 100);
    W.milo.group.position.set(4.05 + e * 0.1, 0.55 + e * 0.17 + Math.abs(Math.sin(e * Math.PI * 2)) * 0.05, 2.95 + e * 0.18);
    W.milo.update(cam, { blink: blinkAt(f, 3), armR: [0.75, 0.9], armL: [-0.45, -0.3], lean: 0.08 });
  }
  place(W.girl, shot.girl, cam, f, 11, 0, exprAt(i, local, "girl"));
  place(W.young, shot.young, cam, f, 13, 0.03);
  W.broom.visible = !!shot.broom && i <= 4; // sweeping 0-3, leaning 4, dropped/hidden at arrival
  if (i === 4 || i === 5 || i === 6) { // broom leans against planter, head on floor, once he stops sweeping
    W.broom.position.set(shot.milo.p[0] - 0.55, 1.32, shot.milo.p[2] + 0.25);
    W.broom.rotation.set(0.12, 0, -0.28);
  }
  W.flower.visible = !!shot.flower;
  // --- Moon flower pickup (shots 22-24): bounce, bend + reach, flower lifts
  // with sparkles into his hand, then he holds it up. Hero flower is world-placed
  // at his feet until the pick, then the hand flower takes over.
  W.heroFlower.visible = false;
  W.sparkles.forEach((s) => (s.visible = false));
  if (i === 21 && W.milo.group.visible) { // two clear bounces, arms up
    const b = Math.abs(Math.sin(local * Math.PI * 2));
    W.milo.group.position.y = shot.milo.p[1] + b * 0.34;
    W.milo.update(cam, { blink: blinkAt(f, 3), armR: [2.6, 0.25], armL: [-2.6, -0.25], sy: 1 - (1 - b) * 0.06 });
  }
  if ((i === 22 || i === 23) && W.milo.group.visible) {
    const mp = shot.milo.p;
    // GRIP-ON-STEM pickup (Railhie): left hand IKs to the exact green-stem grip
    // point, closes on it, and the flower follows that same grip trajectory up.
    // Grip target in Milo card coords; hero flower world pos = same point.
    const SH: [number, number] = [-0.164, 1.068];
    const gripGround: [number, number] = [-0.40, 0.55];   // hand on stem, crouched
    const gripUp: [number, number] = [-0.62, 1.28];       // held up, stem in hand
    if (i === 22) {
      // bend+crouch+reach (0-45%), grasp pause, lift (50-85%), straighten
      const bend = local < 0.45 ? span(Math.round((local / 0.45) * 100), 0, 100)
        : local < 0.85 ? 1 - 0.75 * span(Math.round(((local - 0.5) / 0.35) * 100), 0, 100)
        : 0.25 * (1 - span(Math.round(((local - 0.85) / 0.15) * 100), 0, 100));
      const lift = local < 0.5 ? 0 : span(Math.round(Math.min(1, (local - 0.5) / 0.35) * 100), 0, 100);
      const reach = span(Math.round(Math.min(1, local / 0.45) * 100), 0, 100);
      const handT: [number, number] = lift > 0
        ? [gripGround[0] + (gripUp[0] - gripGround[0]) * lift, gripGround[1] + (gripUp[1] - gripGround[1]) * lift]
        : [-0.34 + (gripGround[0] + 0.34) * reach, 0.58 + (gripGround[1] - 0.58) * reach];
      W.milo.group.position.y = mp[1] - bend * 0.30;
      W.milo.update(cam, { blink: blinkAt(f, 3),
        armL: ikArm(SH, handT, -1), armR: [0.4, 0.3],
        lean: bend * 0.32, headTilt: bend * 0.16, sy: 1 - bend * 0.05,
      });
      // hero flower grip point = hand target (ground grip until lift, then in hand)
      const grip: [number, number] = lift > 0 ? handT : gripGround;
      const yaw = W.milo.group.rotation.y, lean = bend * 0.32;
      const ly = grip[1] * (1 - bend * 0.05) * Math.cos(lean) - 0.1 * Math.sin(lean);
      const lz = grip[1] * Math.sin(lean) + 0.1 * Math.cos(lean);
      W.flower.visible = lift >= 1;
      W.heroFlower.visible = lift < 1;
      W.heroFlower.position.set(
        mp[0] + grip[0] * Math.cos(yaw) + lz * Math.sin(yaw),
        W.milo.group.position.y + ly,
        mp[2] - grip[0] * Math.sin(yaw) + lz * Math.cos(yaw));
      W.heroFlower.rotation.set(0, yaw, lift * 0.12);
      if (lift > 0 && lift < 1) W.sparkles.forEach((s, k) => {
        const a = k * 2.4 + f * 0.12, r = 0.16 + lift * 0.3;
        s.visible = true;
        s.position.set(W.heroFlower.position.x + Math.cos(a) * r,
          W.heroFlower.position.y + 0.3 + Math.sin(a * 1.7) * 0.18, W.heroFlower.position.z + Math.sin(a) * r * 0.5);
        (s.material as THREE.MeshBasicMaterial).opacity = Math.sin(lift * Math.PI);
      });
    } else {
      // holds flower UP by the stem: same grip target as lift end, no jump
      W.milo.update(cam, { blink: blinkAt(f, 3), armL: ikArm(SH, gripUp, -1), armR: [0.4, 0.3], headTilt: 0.1 });
    }
  }
  W.pot.visible = !!shot.pot; if (shot.pot) { W.pot.position.set(-0.7, 0, 0.1); W.pot.scale.setScalar(0.62); }
  W.backpack.visible = !!shot.girl && W.girl.group.visible;
  if (W.backpack.visible) { const gp = W.girl.group.position; W.backpack.position.set(gp.x + 0.36, gp.y + 0.72, gp.z - 0.08); W.backpack.scale.setScalar(0.85); W.backpack.rotation.y = W.girl.group.rotation.y; }
  W.tea.visible = !!shot.tea;
  if (shot.tea) { W.tea.position.set(52.02, 0.9, -0.72); W.tea.scale.setScalar(0.7); }
  if (!shot.ticket) W.ticket.visible = false;
  else {
    W.ticket.visible = true;
    if (shot.ticket === "milo") W.ticket.position.set(shot.milo.p[0] + 0.52, shot.milo.p[1] + 1.12 + Math.sin(f * 0.1) * 0.02, shot.milo.p[2] + 0.32);
    else if (shot.ticket === "girl" && shot.girl) W.ticket.position.set(shot.girl.p[0] + 0.42, shot.girl.p[1] + 0.92, shot.girl.p[2] + 0.3);
    else if (Array.isArray(shot.ticket)) {
      const a = shot.ticket;
      W.ticket.position.set(a[0] + Math.sin(f * 0.05) * 0.14, a[1] + Math.sin(f * 0.09) * 0.1, a[2]);
    }
    W.ticket.rotation.y = Math.sin(f * 0.04) * 0.35;
    W.ticket.lookAt(cam.position);
  }
  // --- Ticket handover (shots 7-11): conductor holds ticket FULLY visible in
  // her right hand, extends it; Milo grips it fully in his right hand. Ticket
  // synced to the hand ball + offset toward camera: never clipped/half-hidden.
  if ((i === 7 || i === 8) && W.conductor.group.visible) {
    const ext = i === 7 ? 0.3 : 0.3 + 0.7 * span(Math.round(local * 100), 0, 100);
    W.conductor.update(cam, { blink: blinkAt(f, 7), armL: [-0.35, -0.3],
      armR: ikArm([0.164, 1.031], [0.3 + ext * 0.22, 0.95 + ext * 0.12], 1, 0.966) });
    if (i === 8) { // ticket fully in front of conductor's extended hand, facing camera
      W.ticket.visible = true;
      W.ticket.position.set(3.82, 1.62, 2.3); // between conductor hand and Milo, fully visible W.ticket.rotation.set(0, -0.55, 0); W.ticket.scale.setScalar(0.85);
    }
  }
  if ((i === 9 || i === 10 || i === 11) && W.milo.group.visible && shot.ticket === "milo") {
    W.ticket.visible = true; // gripped in Milo's raised right hand, fully visible
    W.milo.update(cam, { blink: blinkAt(f, 3), armR: ikArm([0.164, 1.068], [0.52, 1.12], 1), armL: [-0.3, -0.2] }); W.ticket.position.set(shot.milo.p[0] + 0.62, shot.milo.p[1] + 1.12, shot.milo.p[2] - 0.35); W.ticket.rotation.set(0, -0.55, 0); W.ticket.scale.setScalar(0.85);
  }
  // --- Descent (shot 25): Milo + conductor ride INSIDE the train UNSEEN.
  // Railhie v5 flaw: Milo in the window + conductor in the door during the
  // descent read as an error. Windows stay warm and EMPTY (no faces, no
  // silhouettes, no sill occluders); they only appear after the train lands
  // on the original station rail and the door opens (shot 26). Girl waits
  // on the platform watching the train come down.
  if (i === 25) {
    W.milo.group.visible = false;
    W.conductor.group.visible = false;
    W.flower.visible = false;
    W.heroFlower.visible = false;
    W.ticket.visible = false;
    W.sills.forEach((m) => (m.visible = false));
    if (W.girl.group.visible) { W.girl.setFace(local < 0.6 ? "shock" : "grin"); W.girl.update(cam, { blink: blinkAt(f, 11), armR: [2.6 + Math.sin(f * 0.3) * 0.25, 0.3], armL: [-0.3, -0.2] }); }
  }
  // --- Ending (shots 26-27): door opens, Milo walks OUT onto platform, girl
  // walks TOWARD him, he gives flower (by stem) + ticket, she receives/holds.
  W.girlFlower.visible = false;
  if (i === 26 && W.girl.group.visible && W.milo.group.visible) {
    W.milo.group.scale.setScalar(1); W.conductor.group.scale.setScalar(1); W.sills.forEach((m) => (m.visible = false));
    // Milo only emerges once the door is well open (landed 54.6s, door
    // 54.65-55.15s); exit starts local 0.20 = 55.0s, door ~85% open.
    const emerged = doorAmt > 0.4;
    const exit = span(Math.round(Math.min(1, Math.max(0, (local - 0.2) / 0.34)) * 100), 0, 100);
    const walk = span(Math.round(Math.min(1, Math.max(0, (local - 0.24) / 0.4)) * 100), 0, 100);
    const give = local < 0.58 ? 0 : span(Math.round(Math.min(1, (local - 0.58) / 0.34) * 100), 0, 100);
    // Milo: doorway -> steps -> platform meet point, walking bob + leg swing arms
    const mFrom = new THREE.Vector3(4.3, 0.62, 3.02), mMid = new THREE.Vector3(4.3, 0.3, 2.5), mTo = new THREE.Vector3(3.35, 0, 1.95);
    const mPos = exit < 0.4 ? mFrom.clone().lerp(mMid, exit / 0.4) : mMid.clone().lerp(mTo, (exit - 0.4) / 0.6);
    mPos.y += Math.abs(Math.sin(f * 0.32)) * 0.045 * (exit > 0 && exit < 1 ? 1 : 0);
    W.milo.group.position.copy(mPos);
    // Conductor appears in the doorway only once Milo is clear of it
    // (exit > 0.5), offset to the far side so heads never stack/overlap.
    W.conductor.group.visible = exit > 0.5;
    W.conductor.group.position.set(3.82, 0.62, 3.05); // in lit doorway, waving him off
    W.conductor.setFace("grin");
    W.conductor.update(cam, { blink: blinkAt(f, 7), armR: [2.6 + Math.sin(f * 0.3) * 0.25, 0.3], armL: [-0.3, -0.2] });
    W.girl.group.position.set(0.6 + walk * 1.15, Math.abs(Math.sin(f * 0.32)) * 0.05 * (walk > 0 && walk < 1 ? 1 : 0), 0.8 + walk * 0.9);
    W.girl.setFace(local < 0.3 ? "shock" : "grin"); // wonder -> joy as she approaches
    W.girl.update(cam, walk < 1
      ? { blink: blinkAt(f, 11), armR: [0.3 + Math.sin(f * 0.32) * 0.4, 0.2], armL: [-0.3 - Math.sin(f * 0.32) * 0.4, -0.2] }
      : { blink: blinkAt(f, 11), armL: [-0.35, -0.3], armR: ikArm([0.137, 0.895], [0.42, 0.95], 1, 0.837), headTilt: -0.08 }); // right hand reaches to receive stem
    W.milo.setFace("grin"); // warm joy throughout handover
    // Milo extends the flower BY ITS STEM toward the girl (left hand IK across)
    W.milo.update(cam, { blink: blinkAt(f, 3), armR: [0.45 + Math.sin(f * 0.32) * 0.3 * (exit < 1 ? 1 : 0), 0.55],
      armL: ikArm([-0.164, 1.068], [-0.5 - give * 0.12, 1.05], -1), lean: give * 0.08 }); // left hand holds stem out to girl
    // flower grip point travels Milo hand -> girl left hand, stem upright
    const from = new THREE.Vector3(2.82, 1.05, 2.05), to = new THREE.Vector3(2.12, 0.95, 1.82); // Milo left hand -> girl right hand
    W.flower.visible = give <= 0;
    W.heroFlower.visible = give > 0 && give < 1;
    if (W.heroFlower.visible) {
      W.heroFlower.position.lerpVectors(from, to, give);
      W.heroFlower.position.y += Math.sin(give * Math.PI) * 0.14;
      W.heroFlower.rotation.set(0, 0, Math.sin(give * Math.PI) * 0.18); // stem stays near-upright in transit
      W.sparkles.forEach((s, k) => {
        const a = k * 2.4 + f * 0.14;
        s.visible = true;
        s.position.set(W.heroFlower.position.x + Math.cos(a) * 0.2, W.heroFlower.position.y + 0.32 + Math.sin(a * 1.6) * 0.15, W.heroFlower.position.z);
        (s.material as THREE.MeshBasicMaterial).opacity = Math.sin(give * Math.PI);
      });
    }
    if (give <= 0) { W.ticket.visible = true; W.ticket.position.set(mPos.x + 0.55, mPos.y + 1.18, mPos.z - 0.3); W.ticket.rotation.set(0, -0.55, 0); W.ticket.scale.setScalar(0.85); }
    W.girlFlower.visible = give >= 1;
    if (give > 0) {
      W.ticket.visible = true;
      W.ticket.position.lerpVectors(new THREE.Vector3(3.7, 1.3, 1.85), new THREE.Vector3(1.42, 1.05, 1.6), give); // to girl left hand, fully visible
      W.ticket.position.y += Math.sin(give * Math.PI) * 0.3; W.ticket.rotation.set(0, -0.55, 0); W.ticket.scale.setScalar(0.85);
    }
    if (!emerged) { // nobody in window/door until the door actually opens
      W.milo.group.visible = false; W.conductor.group.visible = false;
      W.flower.visible = false; W.heroFlower.visible = false; W.ticket.visible = false;
    }
  }
  if (i === 27) { // finale wave: girl holds flower+ticket, both grin
    W.girlFlower.visible = true;
    if (W.girl.group.visible) { W.girl.setFace("grin"); W.girl.update(cam, { blink: blinkAt(f, 11), armL: [-2.75 - Math.sin(f * 0.3) * 0.25, -0.35], armR: ikArm([0.137, 0.895], [0.42, 0.95], 1, 0.837) }); } // right hand holds stem, left waves
    if (W.milo.group.visible) { W.milo.setFace("grin"); W.milo.update(cam, { blink: blinkAt(f, 3), armR: [2.75 + Math.sin(f * 0.3 + 1) * 0.25, 0.35], armL: [-0.25, -0.15] }); }
  }
  // Sync hand flowers to the hand ball: grip origin ON the hand, stem upright
  // through it, slightly in front so the green stem reads over the dark hand.
  W.scene.updateMatrixWorld(true);
  const syncFlower = (fl: THREE.Group, pup: typeof W.milo, idx = 0) => {
    if (!fl.visible) return;
    const hw = pup.handMeshes[idx].getWorldPosition(new THREE.Vector3());
    fl.position.copy(pup.group.worldToLocal(hw));
    fl.position.z -= 0.015; // hand ball in FRONT of stem: grip reads, stem visible above/below hand
    fl.rotation.set(0, 0, 0.06);
  };
  syncFlower(W.flower, W.milo);
  syncFlower(W.girlFlower, W.girl, 1); // girl holds stem in RIGHT hand (toward Milo)
  const origin = tp.clone().add(new THREE.Vector3(-3.1, 4.25, 0).applyQuaternion(pose.quat));
  updateSteam(W.steam, f, origin, -1);
  W.steam.forEach((s) => (s.visible = W.train.group.visible));
}
