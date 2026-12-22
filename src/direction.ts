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
// Straight shoulder-to-hand arm (elbow 0) aimed at a target: Railhie review —
// hands/arms must not stay bent; bend is only for a real grip (broom/flower).
function straightArm(sh: [number, number], tg: [number, number]): [number, number] {
  return [Math.atan2(tg[0] - sh[0], -(tg[1] - sh[1])), 0];
}
// Alternating walk pose: straight legs left/right opposite, straight arms
// swinging opposite, alive bob. phase = frame-based walk cycle.
// Natural walk cycle: ~24-frame stride (0.8s), legs stride forward/back
// alternating, arms swing small and opposite, slight head sway. Feet plant
// apart, never cross. walkBob peaks as legs pass (mid-stance), synced.
export const WALK_W = 0.26;
export function walkBob(f: number, seed = 3) {
  return (0.5 - 0.5 * Math.cos(2 * (f * WALK_W + seed))) * 0.035;
}
/** Piecewise path through waypoints, eased overall (boarding/exit walks). */
function pathAt(pts: [number, number, number][], e: number) {
  const x = Math.max(0, Math.min(1, e)) * (pts.length - 1);
  const k = Math.min(pts.length - 2, Math.floor(x)), u = x - k;
  return new THREE.Vector3(
    pts[k][0] + (pts[k + 1][0] - pts[k][0]) * u,
    pts[k][1] + (pts[k + 1][1] - pts[k][1]) * u,
    pts[k][2] + (pts[k + 1][2] - pts[k][2]) * u);
}
function walkPose(f: number, seed: number, holdArmR?: [number, number]): Pose {
  const sw = Math.sin(f * WALK_W + seed);
  return { blink: blinkAt(f, seed), legL: sw * 0.34, legR: -sw * 0.34,
    armL: [-0.18 + sw * 0.2, 0], armR: holdArmR ?? [0.18 - sw * 0.2, 0],
    lean: 0, headTilt: sw * 0.03 }; // feet normal, upright, no leaning (Railhie)
}
function ticket() {
  // GOLDEN TICKET (Railhie: more lighting/glow/detail, card straight + fully
  // visible): layered gold foil, glowing moon, perforation, halo + real point
  // light so it spills warm light on hands/platform. Upright (rotation.z=0).
  const g = new THREE.Group();
  const halo = sph(g, 0.62, new THREE.MeshBasicMaterial({ color: "#ffcf6e", transparent: true, opacity: 0.28, depthWrite: false }) as never, 0, 0, -0.06, 1.25, 0.85, 0.12);
  halo.castShadow = false; halo.name = "ticketHalo";
  const halo2 = sph(g, 0.45, new THREE.MeshBasicMaterial({ color: "#ffe9a8", transparent: true, opacity: 0.35, depthWrite: false }) as never, 0, 0, -0.03, 1.25, 0.85, 0.12);
  halo2.castShadow = false; halo2.name = "ticketHalo2";
  box(g, 0.7, 0.48, 0.035, new THREE.MeshStandardMaterial({ color: "#f0b93e", emissive: "#d98a12", emissiveIntensity: 0.7, metalness: 0.85, roughness: 0.22 }), 0, 0, 0);
  box(g, 0.62, 0.4, 0.045, new THREE.MeshStandardMaterial({ color: "#fff3cf", emissive: "#ffcf7d", emissiveIntensity: 0.4, metalness: 0.35, roughness: 0.25 }), 0, 0, 0.005, false);
  // gold inner border strips
  const borderM = new THREE.MeshStandardMaterial({ color: "#c9821a", emissive: "#a86408", emissiveIntensity: 0.9, metalness: 0.8, roughness: 0.3 });
  box(g, 0.62, 0.035, 0.05, borderM, 0, 0.185, 0.008, false); box(g, 0.62, 0.035, 0.05, borderM, 0, -0.185, 0.008, false);
  box(g, 0.035, 0.4, 0.05, borderM, -0.295, 0, 0.008, false); box(g, 0.035, 0.4, 0.05, borderM, 0.295, 0, 0.008, false);
  const m = sph(g, 0.14, new THREE.MeshStandardMaterial({ color: "#ffd166", emissive: "#ffb84d", emissiveIntensity: 1.7 }), -0.14, 0.03, 0.05, 1, 1, 0.35);
  const bite = sph(g, 0.115, new THREE.MeshStandardMaterial({ color: "#fff3cf", emissive: "#ffd98f", emissiveIntensity: 1.25 }), -0.065, 0.08, 0.06, 1, 1, 0.35);
  void m; void bite;
  for (let i = 0; i < 3; i++) box(g, 0.2 - i * 0.04, 0.035, 0.02, new THREE.MeshStandardMaterial({ color: "#31556b", emissive: "#1d3a4d", emissiveIntensity: 0.4 }), 0.14, 0.1 - i * 0.09, 0.05, false);
  const star = sph(g, 0.05, new THREE.MeshStandardMaterial({ color: "#ffd166", emissive: "#ffb84d", emissiveIntensity: 2.8 }), 0.21, -0.13, 0.05, 1, 1, 0.4); void star;
  // perforation dots down the stub edge
  for (let i = 0; i < 5; i++) sph(g, 0.016, new THREE.MeshStandardMaterial({ color: "#8a5a10", emissive: "#6e4508", emissiveIntensity: 0.6 }), 0.26, 0.16 - i * 0.08, 0.05, 1, 1, 0.4);
  const glow = new THREE.PointLight("#ffb84d", 6, 3.2, 1.6);
  glow.position.set(0, 0.05, 0.35); glow.name = "ticketGlow"; g.add(glow);
  return g;
}
function flowerProp() {
  // ORIGIN = GRIP POINT on the green stem (Railhie: hand must grab the green).
  // Stem passes through the hand ball at y=0, blossom above, stem tail below.
  const g = new THREE.Group();
  const stemM = new THREE.MeshStandardMaterial({ color: "#2fae62", emissive: "#1d7a44", emissiveIntensity: 0.35, roughness: 0.7 });
  cyl(g, 0.046, 0.052, 0.46, stemM, 0, 0.02, 0, 10); // stem y -0.21..+0.25, grip at 0
  const leaf = sph(g, 0.07, stemM, 0.09, 0.08, 0, 1.3, 0.32, 0.55); leaf.rotation.z = -0.5;
  for (let p = 0; p < 6; p++) sph(g, 0.09, new THREE.MeshStandardMaterial({ color: "#ffffff", emissive: "#fff3c4", emissiveIntensity: 0.6 }), Math.cos(p * 1.05) * 0.11, 0.31, Math.sin(p * 1.05) * 0.11, 1, 0.45, 1);
  sph(g, 0.07, new THREE.MeshStandardMaterial({ color: "#ffd166", emissive: "#ffb84d", emissiveIntensity: 1.0 }), 0, 0.34, 0);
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
  t: number; cam: [number, number, number]; look: [number, number, number]; push?: number; fov?: number;
  milo: Actor; con?: Actor; girl?: Actor; young?: Actor;
  train: [number, number, number]; trainRy?: number; broom?: boolean; ticket?: [number, number, number] | "milo" | "girl";
  flower?: boolean; tea?: boolean; pot?: boolean; dawn?: number; clouds?: boolean;
};
const HIDE: Actor = { p: [0, -10, 0], face: "calm", hide: true };
const sweep: Pose = { armR: [0.55, 0], armL: [-0.45, 0], lean: 0.08 }; // grip IK overrides while sweeping
const wave: Pose = { armR: [2.75, 0], armL: [-0.25, 0] };
const armsUp: Pose = { armR: [2.6, 0], armL: [-2.6, 0] };
const hold: Pose = { armR: [0.95, 0], armL: [-0.3, 0] }; // straight arm holding ticket/card out
const sit: Pose = { armR: [0.45, 0], armL: [-0.45, 0], legL: 0.35, legR: -0.35 };
const gesture: Pose = { armR: [1.15, 0], armL: [-0.35, 0] }; // straight pointing/gesture arm

const S: Shot[] = [
  { t: 0, cam: [-1.9, 1.75, 4.6], look: [-0.45, 1.15, -0.3], push: 0.88, milo: { p: [-0.7, 0, -0.3], face: "chew", pose: sweep }, train: [34, 0, 4.6], broom: true },
  { t: 2.2, cam: [-2.8, 2.0, 5.2], look: [-0.45, 1.1, -0.3], push: 0.9, milo: { p: [-0.7, 0, -0.3], face: "chew", pose: sweep }, train: [34, 0, 4.6], broom: true },
  { t: 4.4, cam: [-2.3, 1.6, 3.4], look: [-0.7, 1.35, -0.3], push: 0.8, milo: { p: [-0.7, 0, -0.3], face: "chew", pose: { ...sweep, headTilt: 0.14 } }, train: [30, 0, 4.6], broom: true },
  { t: 6.6, cam: [-2.5, 1.85, 4.4], look: [-0.55, 1.45, -0.3], push: 0.85, milo: { p: [-0.7, 0, -0.3], face: "calm", pose: { armR: [0.3, 0], armL: [-0.3, 0], headTilt: -0.18 } }, train: [24, 0, 4.6], broom: true },
  { t: 8.7, cam: [-2.9, 2.1, 5.0], look: [-0.35, 1.2, 0.2], push: 0.9, milo: { p: [-0.7, 0, -0.3], face: "calm", pose: wave }, train: [18, 0, 4.6], broom: true },
  { t: 10.7, cam: [-3.1, 2.0, -1.7], look: [1.6, 1.35, 3.1], push: 0.92, milo: { p: [0.0, 0, 0.7], face: "shock", pose: wave }, train: [8.6, 0, 4.6], broom: true },
  { t: 12.9, cam: [2.5, 2.05, -1.9], look: [2.5, 1.35, 2.4], push: 0.97, fov: 72, milo: { p: [1.9, 0, 1.1], face: "shock", pose: { armR: [0.4, 0], armL: [-0.4, 0] } }, con: { p: [3.7, 0, 1.95], face: "calm", pose: gesture }, train: [2.2, 0, 4.6], broom: true }, // conductor ON PLATFORM (flat, feet y=0)
  { t: 15.1, cam: [1.4, 2.05, -1.9], look: [2.7, 1.35, 2.4], push: 0.97, fov: 64, milo: { p: [2.1, 0, 1.45], face: "shock", pose: { armR: [0.9, 0], armL: [-0.5, 0] } }, con: { p: [3.7, 0, 1.95], face: "calm", pose: gesture }, train: [2.2, 0, 4.6], broom: true },
  { t: 17.1, cam: [1.4, 2.05, -1.9], look: [2.75, 1.35, 2.4], push: 0.97, fov: 64, milo: // reframed: no black band at set edge (17s flaw)
     { p: [2.2, 0, 1.7], face: "shock", pose: hold }, con: { p: [3.7, 0, 1.95], face: "grin", pose: gesture }, train: [2.2, 0, 4.6], broom: true, ticket: [3.1, 1.75, 2.6] },
  { t: 19.1, cam: [1.5, 2.05, -1.9], look: [2.8, 1.35, 2.4], push: 0.97, fov: 64, milo: { p: [2.4, 0, 1.7], face: "grin", pose: hold }, con: { p: [3.7, 0, 1.95], face: "calm", pose: gesture }, train: [2.2, 0, 4.6], broom: true, ticket: "milo" },
  { t: 21.1, cam: [2.2, 2.05, -1.9], look: [3.5, 1.35, 2.4], push: 0.97, fov: 64, milo: { p: [2.8, 0.28, 2.4], face: "calm", pose: hold }, con: { p: [4.62, 0, 1.72], face: "calm", pose: gesture }, train: [2.2, 0, 4.6], ticket: "milo" },
  { t: 23.1, cam: [2.4, 2.1, -3.8], look: [3.9, 1.45, 2.8], push: 0.96, fov: 60, milo: { p: [4.15, 0.3, 2.9], face: "grin", pose: hold }, con: { p: [4.62, 0, 1.72], face: "grin", pose: gesture }, train: [2.2, 0, 4.6], ticket: "milo" },
  { t: 25.1, cam: [-10.8, 6.2, 15.5], look: [-0.2, 3.0, 4.3], push: 0.97, fov: 52, milo: HIDE, train: [0.8, 0.66, 4.6] }, // platform side wide: magic rail growing ahead + lift visible
  { t: 27.3, cam: [-11.6, 6.6, 16.2], look: [-0.6, 3.4, 4.0], push: 0.97, fov: 52, milo: HIDE, train: [-2.15, 2.59, 4.45], clouds: true },
  { t: 29.7, cam: [-12.5, 7.6, 20], look: [-2.0, 4.6, 3.0], push: 0.96, milo: HIDE, train: [-5.07, 4.54, 4.05], clouds: true },
  { t: 32, cam: [6, 9.5, 20], look: [-3.5, 5.8, 2.0], push: 0.96, milo: HIDE, train: [-7.8, 6.56, 3.5], clouds: true },
  { t: 34.1, cam: [50.9, 2.0, 3.4], look: [52.3, 1.35, -1.0], push: 0.9, milo: { p: [51.45, -0.02, -1.62], face: "grin", pose: sit }, con: { p: [52.7, 0, -0.72], face: "calm", pose: gesture }, train: [0, -30, 0], tea: true },
  { t: 36.1, cam: [54.0, 2.0, 3.4], look: [52.3, 1.35, -1.0], push: 0.9, milo: { p: [51.45, -0.02, -1.62], face: "calm", pose: sit }, con: { p: [52.7, 0, -0.72], face: "grin", pose: gesture }, train: [0, -30, 0], tea: true },
  { t: 38.1, cam: [50.7, 1.85, 3.1], look: [51.55, 1.45, -1.8], push: 0.88, milo: { p: [51.7, -0.02, -1.62], face: "grin", pose: { ...sit, headTilt: 0.12 } }, young: { p: [51.2, 0.5, -2.4], face: "grin", pose: wave }, train: [0, -30, 0], tea: true },
  { t: 40.3, cam: [-55.4, 2.6, 7.8], look: [-51.2, 1.4, -0.4], push: 0.93, milo: { p: [-51.6, 0, 0.25], face: "shock", pose: armsUp }, con: { p: [-49.7, 0, -0.7], face: "calm", pose: gesture }, train: [-47.78, 0, -1.83], trainRy: 2.64 },
  { t: 42.5, cam: [-56.2, 2.7, 9.2], look: [-51.4, 2.3, -1.2], push: 0.94, fov: 54, milo: { p: [-51.6, 0, 0.25], face: "grin", pose: armsUp }, con: { p: [-49.7, 0, -0.7], face: "grin", pose: gesture }, train: [-47.78, 0, -1.83], trainRy: 2.64 },
  { t: 44.5, cam: [-54.8, 2.1, 6.6], look: [-51.7, 1.5, 0.0], push: 0.92, fov: 50, milo: { p: [-51.6, 0, 0.25], face: "grin", pose: armsUp }, con: { p: [-49.7, 0, -0.7], face: "grin", pose: gesture }, train: [-47.78, 0, -1.83], trainRy: 2.64 },
  { t: 46.6, cam: [-55.6, 2.3, 7.6], look: [-51.2, 1.2, -0.2], push: 0.9, milo: { p: [-51.6, 0, 0.25], face: "calm", pose: hold }, con: { p: [-49.7, 0, -0.7], face: "calm", pose: wave }, train: [-47.78, 0, -1.83], trainRy: 2.64, flower: true },
  { t: 48.7, cam: [-55.6, 2.2, 7.6], look: [-51.2, 1.4, -0.2], push: 0.94, fov: 50, milo: { p: [-51.6, 0, 0.25], face: "grin", pose: { armL: [-1.05, 0], armR: [0.4, 0], headTilt: 0.1 } }, con: { p: [-49.7, 0, -0.7], face: "grin", pose: gesture }, train: [-47.78, 0, -1.83], trainRy: 2.64, flower: true },
  { t: 50.6, cam: [-55.2, 2.7, 8.2], look: [-51.8, 1.2, -0.6], push: 0.94, milo: { p: [-51.6, 0, 0.25], face: "grin", pose: wave }, con: { p: [-49.7, 0, -0.7], face: "calm", pose: wave }, train: [-47.78, 0, -1.83], trainRy: 2.64, flower: true },
  { t: 52.5, cam: [-4.6, 2.5, -2.4], look: [0.9, 1.5, 4.0], push: 0.97, fov: 60, milo: HIDE, girl: { p: [1.7, 0, 0.55], face: "shock", pose: hold }, train: [2.2, 0, 4.6], dawn: 0.65 },
  { t: 54.6, cam: [-3.4, 2.5, -2.2], look: [3.1, 1.4, 2.4], push: 0.9, fov: 52, milo: { p: [1.9, 0, 1.75], face: "grin", pose: hold }, girl: { p: [3.05, 0, 1.5], face: "shock", pose: hold }, train: [2.2, 0, 4.6], ticket: "girl", flower: true, pot: true, dawn: 1 },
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
  cam.fov = shot.fov ?? 46; cam.updateProjectionMatrix();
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
  pose.talk = pose.talk ?? 0; // mouth overlay ONLY in explicit talk beats (always-on read as red dot)
  pose.headTilt = (pose.headTilt ?? 0) + Math.sin(f * 0.045 + seed * 1.3) * 0.035;
  pose.sy = (pose.sy ?? 1) + idle(f, seed + 4, 0.008);
  pup.update(cam, pose);
}

/** Smooth sliding-door timeline (Railhie boarding fix): opens at the station
 *  (13.2-14.4s), stays open while Milo enters AND the conductor enters after
 *  him, closes only once both are inside (24.55-25.05s) BEFORE the train
 *  lifts. On the Moon it opens again (40.35-40.9s), Milo walks out, the
 *  conductor walks out after him, then it closes (42.6-43.1s). At dawn it
 *  reopens only AFTER landing on the station rail (54.65-55.15s). */
export function doorAmountAt(t: number) {
  const ease = (a: number, b: number) => {
    const x = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return x * x * x * (x * (x * 6 - 15) + 10); // smootherstep: gentle start + settle
  };
  if (t < 13.2) return 0;
  if (t < 14.4) return ease(13.2, 14.4); // opens as train stops; conductor steps onto platform
  if (t < 24.55) return 1;
  if (t < 25.05) return 1 - ease(24.55, 25.05); // both inside, THEN door closes
  if (t < 40.35) return 0;
  if (t < 40.9) return ease(40.35, 40.9); // Moon arrival: door opens
  if (t < 42.6) return 1;
  if (t < 43.1) return 1 - ease(42.6, 43.1); // both out on the Moon, door closes
  if (t < 50.35) return 0;
  if (t < 50.9) return ease(50.35, 50.9); // conductor says lets go, door auto-opens for walk back
  if (t < 52.2) return 1;
  if (t < 52.5) return 1 - ease(52.2, 52.5); // both back inside, door closes, train returns
  if (t < 54.65) return 0;
  if (t < 55.15) return ease(54.65, 55.15); // opens smoothly AFTER landing on station rail
  if (t < 56.1) return 1; // Milo out, conductor stays in, thank-you
  if (t < 56.5) return 1 - ease(56.1, 56.5); // door closes, THEN Milo gives the girl the flower
  return 0;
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
  { t: 25.1, c: [5.6, 0, 4.6], pitch: 0 }, // at rest, door just closed (both inside)
  { t: 26.0, c: [5.6, 0, 4.6], pitch: 0 }, // MAGIC RAIL grows out ahead first (Railhie), train still
  { t: 26.8, c: [4.4, 0.55, 4.58], pitch: 4 }, // only then it lifts onto the magic rail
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
  const fromCentre = (c: THREE.Vector3, yaw: number, pitch: number, trackAmt: number, phase: number, trackGrow = 1, trackDir = -1) => {
    const quat = quatOf(yaw, pitch);
    const pos = c.clone().sub(new THREE.Vector3(3.4, 0, 0).applyQuaternion(quat));
    return { pos, quat, centre: c, pitch, yaw, trackAmt, phase, trackGrow, trackDir, visible: true };
  };
  if (i >= 12 && i <= 15) { // continuous climb on the light track
    let k = 0; while (k < CLIMB.length - 2 && CLIMB[k + 1].t <= t) k++;
    const a = CLIMB[k], b = CLIMB[k + 1];
    const e = span(Math.round(((t - a.t) / (b.t - a.t)) * 100), 0, 100);
    const c = new THREE.Vector3(...a.c).lerp(new THREE.Vector3(...b.c), e);
    const pitch = a.pitch + (b.pitch - a.pitch) * e;
    const yaw = -0.04 - 0.16 * ((k + e) / (CLIMB.length - 1));
    // MAGIC RAIL (Railhie): after door closes, rail automatically appears and
    // grows out ahead of the train (25.1-26.0s, train still), THEN train goes
    // up Earth -> Moon riding it. Full rail for the rest of the climb.
    const grow = t < 26.0 ? span(Math.round(((t - 25.1) / 0.9) * 100), 0, 100) : 1;
    return fromCentre(c, yaw, pitch, 1, 2 + Math.max(0, t - 26.0) * 2.4, grow, -1);
  }
  if (i === 25) { // dawn return: MAGIC RAIL comes down first, then train rides it down
    // 52.5-52.9s train holds high while the magic rail grows down toward the
    // station (dir +1); then it glides DOWN the rail and lands on station rail.
    const grow = span(Math.round((local / 0.19) * 100), 0, 100);
    const dl = Math.max(0, Math.min(1, (local - 0.19) / 0.81));
    const e = span(Math.round(dl * 100), 0, 100);
    const c = new THREE.Vector3(-3.6, 4.4, 4.6).lerp(new THREE.Vector3(5.6, 0, 4.6), e);
    const trackAmt = local < 0.92 ? 1 : 1 - (local - 0.92) / 0.08; // rail fades only after landing
    return fromCentre(c, 0, 16 * (1 - e), trackAmt, 30 - Math.max(0, t - 52.9) * 2.2, grow, 1);
  }
  const next = S[i + 1];
  const tp = new THREE.Vector3(...shot.train);
  if (i === 11) { // boarding: train waits, door closes, only then (shot 12) it lifts
    const quat = quatOf(0, 0);
    return { pos: tp, quat, centre: tp.clone().add(new THREE.Vector3(3.4, 0, 0)), pitch: 0, yaw: 0, trackAmt: 0, phase: 0, trackGrow: 1, trackDir: -1, visible: true };
  }
  if (next && local > 0.55) {
    const e = span(Math.round(((local - 0.55) / 0.45) * 100), 0, 100);
    if (Math.abs(next.train[0] - shot.train[0]) < 26 && next.train[1] > -5) tp.lerp(new THREE.Vector3(...next.train), e);
  }
  const yaw = shot.trainRy ?? 0;
  const quat = quatOf(yaw, 0);
  const centre = tp.clone().add(new THREE.Vector3(3.4, 0, 0).applyQuaternion(quat));
  return { pos: tp, quat, centre, pitch: 0, yaw, trackAmt: 0, phase: 0, trackGrow: 1, trackDir: -1, visible: shot.train[1] > -5 };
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
  setSkyTrack(W.skyTrack, pose.visible ? pose.trackAmt : 0, pose.phase, pose.trackGrow, pose.trackDir);
  W.clouds.visible = true; // detailed clouds/stars sky in every shot, never empty
  W.clouds.position.x = -((tSec * 0.45) % 3.2); // parallax drift past the train
  W.clouds.position.y = Math.sin(tSec * 0.35) * 0.18;
  // gradual dawn: sky + fog + dawn light blend from 50s to 57s, never a hard switch
  const dawnAmt = Math.max(0, Math.min(1, (tSec - 50) / 7));
  W.dawn.intensity = dawnAmt * 1.7;
  const night = new THREE.Color(shot.t >= 40 && shot.t < 50 ? "#0d1838" : "#16264d");
  W.scene.background = night.lerp(new THREE.Color("#8a6480"), dawnAmt);
  (W.scene.fog as THREE.Fog).color.copy(new THREE.Color("#2a3a66").lerp(new THREE.Color("#a8838f"), dawnAmt));
  place(W.milo, shot.milo, cam, f, 3, 0, exprAt(i, local, "milo"));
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
  // Milo WALK (Railhie): legs alternate left/right, straight arms swing
  // opposite, while approaching (shots 6-7), boarding through the train door
  // (10-11) — never gliding with static legs.
  if ((i === 6 || i === 7) && W.milo.group.visible) {
    const e = span(Math.round(local * 100), 0, 100);
    const from = i === 6 ? [1.55, 0, 0.9] : [1.9, 0, 1.1];
    const to = i === 6 ? [1.9, 0, 1.1] : [2.1, 0, 1.45];
    W.milo.group.position.set(from[0] + (to[0]-from[0])*e, walkBob(f, 3), from[2] + (to[2]-from[2])*e);
    W.milo.update(cam, walkPose(f, 3));
  }
  if (i === 10 && W.milo.group.visible) {
    const e = span(Math.round(local * 100), 0, 100);
    W.milo.group.position.set(2.8 + e * 1.35, walkBob(f, 3) + e * 0.3, 2.4 + e * 0.5);
    W.milo.update(cam, walkPose(f, 3, [0.95, 0])); // right arm straight, ticket held out
    // conductor walks from beside Milo to wait OUTSIDE by the door (no teleport)
    const cPos = pathAt([[3.7, 0, 1.95], [4.25, 0, 1.8], [4.62, 0, 1.72]], e);
    cPos.y += walkBob(f, 7) * (e > 0 && e < 1 ? 1 : 0);
    W.conductor.group.visible = true; W.conductor.group.position.copy(cPos); W.conductor.setFace("grin");
    W.conductor.update(cam, e < 1 ? walkPose(f, 7) : { blink: blinkAt(f, 7), armR: [1.15, 0], armL: [-0.35, 0] });
  }
  if (i === 11) {
    // BOARDING (Railhie): conductor waits OUTSIDE on the platform, Milo walks
    // up the steps and IN through the lit doorway first, steps aside inside,
    // then the conductor walks in after him; door closes (24.55-25.05s) with
    // both inside, and only then does the train lift (shot 12).
    const mIn = span(Math.round(Math.min(1, Math.max(0, (tSec - 23.1) / 0.75)) * 100), 0, 100);
    const mSide = span(Math.round(Math.min(1, Math.max(0, (tSec - 23.9) / 0.45)) * 100), 0, 100);
    const mPos = pathAt([[4.15, 0.3, 2.9], [4.3, 0.72, 3.16], [3.58, 0.72, 3.24]], mIn < 1 ? mIn * 0.5 : 0.5 + mSide * 0.5); // step aside BEHIND open panel
    mPos.y += walkBob(f, 3) * (mIn > 0 && mIn < 1 ? 1 : 0);
    // HEAD-HIDE (Railhie): once Milo has entered and stepped aside inside, he
    // disappears completely — no head in the doorway, none through the closed
    // door window while it closes / the train climbs.
    W.milo.group.visible = tSec < 24.4; W.milo.group.position.copy(mPos); W.milo.setFace("grin");
    W.milo.update(cam, mIn < 1 ? walkPose(f, 3, [0.95, 0])
      : { blink: blinkAt(f, 3), armR: [2.6 + Math.sin(f * 0.3) * 0.2, 0], armL: [-0.25, 0] }); // inside, waving
    const cIn = span(Math.round(Math.min(1, Math.max(0, (tSec - 23.75) / 0.75)) * 100), 0, 100);
    const cPos = pathAt([[4.62, 0, 1.72], [4.62, 0, 2.45], [4.66, 0.3, 2.9], [4.74, 0.72, 3.15], [5.04, 0.72, 3.22]], cIn); // in, then aside behind panel
    cPos.y += walkBob(f, 7) * (cIn > 0 && cIn < 1 ? 1 : 0);
    W.conductor.group.visible = tSec < 24.5; W.conductor.group.position.copy(cPos); W.conductor.setFace("grin"); // gone before door closes
    W.conductor.update(cam, cIn <= 0
      ? { blink: blinkAt(f, 7), armR: [1.15, 0], armL: [-0.35, 0], talk: 0.5 + Math.sin(f * 0.55) * 0.4 } // outside: "after you"
      : cIn < 1 ? walkPose(f, 7)
      : { blink: blinkAt(f, 7), armR: [2.6 + Math.sin(f * 0.3 + 1) * 0.2, 0], armL: [-0.3, 0] }); // inside, waving
  }
  if (i === 19) {
    // MOON ARRIVAL (Railhie): train landed, door opens (40.35-40.9s), Milo
    // walks OUT onto the Moon first, then the conductor walks out after him;
    // door closes behind them (42.6-43.1s, shot 20). Nobody is visible in
    // the doorway before it opens. Door centre ~[-50.3, -1.6], steps toward
    // camera; Milo ends at his shot-19 spot, conductor at hers.
    const mOut = span(Math.round(Math.min(1, Math.max(0, (tSec - 40.65) / 0.9)) * 100), 0, 100);
    const mPos = pathAt([[-50.28, 0.72, -1.64], [-50.66, 0.3, -0.94], [-51.3, 0, -0.05], [-51.6, 0, 0.25]], mOut);
    mPos.y += walkBob(f, 3) * (mOut > 0 && mOut < 1 ? 1 : 0);
    W.milo.group.visible = doorAmt > 0.35; W.milo.group.position.copy(mPos);
    W.milo.setFace(mOut < 0.55 ? "shock" : "grin"); // wonder -> joy stepping onto the Moon
    W.milo.update(cam, mOut < 1 ? walkPose(f, 3)
      : { blink: blinkAt(f, 3), armR: [2.6, 0], armL: [-2.6, 0] }); // arms up: we made it
    const cOut = span(Math.round(Math.min(1, Math.max(0, (tSec - 41.45) / 0.9)) * 100), 0, 100);
    const cPos = pathAt([[-50.05, 0.72, -1.5], [-50.3, 0.3, -0.85], [-50.05, 0, -0.62], [-49.7, 0, -0.7]], cOut); // diverge at once: no head behind Milo
    cPos.y += walkBob(f, 7) * (cOut > 0 && cOut < 1 ? 1 : 0);
    W.conductor.group.visible = tSec >= 41.35; // appears in doorway only as she steps out
    W.conductor.group.position.copy(cPos); W.conductor.setFace("grin");
    W.conductor.update(cam, cOut < 1 ? walkPose(f, 7)
      : { blink: blinkAt(f, 7), armR: [1.15, 0], armL: [-0.35, 0] }); // out, gesturing at the Moon
  }
  if (i === 24) {
    // WALK BACK (Railhie): Milo walks back to the train FIRST holding the
    // flower, conductor follows behind him; door opens as they approach,
    // both go in (Milo steps aside inside), door closes 52.2-52.5s.
    const mBack = span(Math.round(Math.min(1, Math.max(0, (tSec - 50.6) / 1.15)) * 100), 0, 100);
    const mSide = span(Math.round(Math.min(1, Math.max(0, (tSec - 51.55) / 0.3)) * 100), 0, 100);
    const mPos = pathAt([[-51.6, 0, 0.25], [-51.0, 0, -0.5], [-50.66, 0.3, -0.94], [-50.28, 0.72, -1.64], [-51.1, 0.72, -1.98]], // aside behind panel
      mBack < 1 ? mBack * 0.75 : 0.75 + mSide * 0.25);
    mPos.y += walkBob(f, 3) * (mBack > 0 && mBack < 1 ? 1 : 0);
    W.milo.group.visible = tSec < 52.05; W.milo.group.position.copy(mPos); W.milo.setFace("grin"); // HEAD-HIDE: gone once inside
    W.milo.update(cam, mBack < 1 ? { ...walkPose(f, 3), armL: [-1.05, 0] } // flower held up in left hand
      : { blink: blinkAt(f, 3), armL: [-1.05, 0], armR: [2.6 + Math.sin(f * 0.3) * 0.2, 0] }); // inside, waving
    const cBack = span(Math.round(Math.min(1, Math.max(0, (tSec - 51.25) / 0.8)) * 100), 0, 100);
    const cPos = pathAt([[-49.7, 0, -0.7], [-50.05, 0, -0.62], [-50.35, 0.3, -0.9], [-49.88, 0.72, -1.42], [-49.5, 0.72, -1.3]], cBack); // in, then aside
    cPos.y += walkBob(f, 7) * (cBack > 0 && cBack < 1 ? 1 : 0);
    W.conductor.group.visible = tSec < 52.05; W.conductor.group.position.copy(cPos); W.conductor.setFace("grin"); // gone before door closes
    W.conductor.update(cam, cBack < 1 ? walkPose(f, 7)
      : { blink: blinkAt(f, 7), armR: [2.6 + Math.sin(f * 0.3 + 1) * 0.2, 0], armL: [-0.3, 0] }); // inside, waving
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
  if ((i === 20 || i === 21) && W.milo.group.visible) {
    // Hero flower waiting at his feet, same spot for gaze/jumps/pick.
    const yaw0 = W.milo.group.rotation.y;
    W.heroFlower.visible = true;
    W.heroFlower.position.set(shot.milo.p[0] - 0.48 * Math.cos(yaw0), 0.52, shot.milo.p[2] + 0.48 * Math.sin(yaw0));
    W.heroFlower.rotation.set(0, yaw0, 0);
    if (i === 20) {
      // BEFORE picking (Railhie): Milo stops, feet planted flat/upright, looks
      // up at Earth + its glowing atmosphere, straight arm pointing up at it.
      const lift = span(Math.round(Math.min(1, local / 0.35) * 100), 0, 100);
      W.milo.group.position.set(shot.milo.p[0], 0, shot.milo.p[2]);
      W.milo.setFace(local < 0.45 ? "shock" : "grin");
      W.milo.update(cam, { blink: blinkAt(f, 3), legL: 0.05, legR: -0.05,
        armR: [0.3 + lift * 1.95, 0], armL: [-0.3, 0], lean: -0.1 * lift,
        headTilt: -0.12 * lift, gaze: 0.9 });
      // conductor looks up at Earth too, straight gesture arm
      W.conductor.group.visible = true; W.conductor.setFace("grin");
      W.conductor.update(cam, { blink: blinkAt(f, 7), legL: 0.04, legR: -0.04,
        armR: [0.4 + lift * 1.9, 0], armL: [-0.3, 0], lean: -0.08 * lift, headTilt: -0.1 * lift });
    } else {
      // Jumps a few times (3) IN PLACE - same spot, feet straight under him,
      // lands exactly where he started, then picks the flower (shot 22).
      const b = Math.abs(Math.sin(local * Math.PI * 3));
      W.milo.group.position.set(shot.milo.p[0], b * 0.36, shot.milo.p[2]);
      W.milo.setFace("grin");
      W.milo.update(cam, { blink: blinkAt(f, 3), legL: 0.08 * b, legR: -0.08 * b,
        armR: [2.25, 0], armL: [-2.25, 0], lean: 0, sy: 1 - (1 - b) * 0.05 });
    }
  }
  if (i === 23 && W.conductor.group.visible) {
    // Conductor says "lets go" (Railhie): talking mouth, straight beckoning
    // arm toward the train door, then door auto-opens (50.35s) for walk back.
    const beck = Math.sin(f * 0.35) * 0.22;
    W.conductor.setFace("grin");
    W.conductor.update(cam, { blink: blinkAt(f, 7), legL: 0.04, legR: -0.04, lean: 0,
      armR: [1.35 + beck, 0], armL: [-0.35, 0], headTilt: 0.08,
      talk: 0.65 + Math.sin(f * 0.6) * 0.35 });
  }
  if ((i === 22 || i === 23) && W.milo.group.visible) {
    const mp = shot.milo.p;
    // GRIP-ON-STEM pickup (Railhie): left hand IKs to the exact green-stem grip
    // point, closes on it, and the flower follows that same grip trajectory up.
    // Grip target in Milo card coords; hero flower world pos = same point.
    const SH: [number, number] = [-0.164, 1.068];
    const gripGround: [number, number] = [-0.48, 0.52];   // hand on stem, crouched
    const gripUp: [number, number] = [-0.72, 1.35];       // held up, stem in hand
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
        armL: ikArm(SH, handT, -1), armR: [0.4, 0],
        lean: bend * 0.17, headTilt: bend * 0.12, sy: 1 - bend * 0.05,
      });
      // hero flower grip point = hand target (ground grip until lift, then in hand)
      const grip: [number, number] = lift > 0 ? handT : gripGround;
      const yaw = W.milo.group.rotation.y, lean = bend * 0.17;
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
      W.milo.update(cam, { blink: blinkAt(f, 3), armL: ikArm(SH, gripUp, -1), armR: [0.4, 0], headTilt: 0.1 });
    }
  }
  W.pot.visible = !!shot.pot; if (shot.pot) { W.pot.position.set(-1.9, 0, -0.5); W.pot.scale.setScalar(0.5); } // back-left, not a duplicate
  W.backpack.visible = !!shot.girl && W.girl.group.visible;
  if (W.backpack.visible) { const gp = W.girl.group.position; W.backpack.position.set(gp.x + 0.36, gp.y + 0.72, gp.z - 0.08); W.backpack.scale.setScalar(0.85); W.backpack.rotation.y = W.girl.group.rotation.y; }
  W.tea.visible = !!shot.tea;
  if (shot.tea) { W.tea.position.set(52.02, 0.9, -0.72); W.tea.scale.setScalar(0.7); }
  if (!shot.ticket || (i === 11 && tSec >= 23.85)) W.ticket.visible = false; // ticket goes inside with Milo
  else {
    W.ticket.visible = true;
    if (shot.ticket === "milo") W.ticket.position.set(shot.milo.p[0] + 0.52, shot.milo.p[1] + 1.12 + Math.sin(f * 0.1) * 0.02, shot.milo.p[2] + 0.32);
    else if (shot.ticket === "girl" && shot.girl) W.ticket.position.set(shot.girl.p[0] + 0.42, shot.girl.p[1] + 0.92, shot.girl.p[2] + 0.3);
    else if (Array.isArray(shot.ticket)) {
      const a = shot.ticket;
      W.ticket.position.set(a[0] + Math.sin(f * 0.05) * 0.14, a[1] + Math.sin(f * 0.09) * 0.1, a[2]);
    }
    // Card STRAIGHT + fully visible: upright (z=0), yaw to camera only, glow pulses.
    W.ticket.rotation.set(0, Math.atan2(cam.position.x - W.ticket.position.x, cam.position.z - W.ticket.position.z), 0);
    const pulse = 1 + Math.sin(f * 0.18) * 0.06;
    W.ticket.scale.setScalar(0.85 * pulse);
    const halo = W.ticket.getObjectByName("ticketHalo") as THREE.Mesh | undefined;
    if (halo) (halo.material as THREE.MeshBasicMaterial).opacity = 0.24 + Math.sin(f * 0.18) * 0.08;
    const gl = W.ticket.getObjectByName("ticketGlow") as THREE.PointLight | undefined;
    if (gl) gl.intensity = 5 + Math.sin(f * 0.18) * 2;
  }
  // --- Ticket handover (shots 7-11): conductor holds ticket FULLY visible in
  // her right hand, extends it; Milo grips it fully in his right hand. Ticket
  // synced to the hand ball + offset toward camera: never clipped/half-hidden.
  if ((i === 7 || i === 8) && W.conductor.group.visible) {
    const ext = i === 7 ? 0.3 : 0.3 + 0.7 * span(Math.round(local * 100), 0, 100);
    W.conductor.update(cam, { blink: blinkAt(f, 7), armL: [-0.35, 0], talk: 0.6 + Math.sin(f * 0.55) * 0.4,
      armR: straightArm([0.164, 1.031], [0.35 + ext * 0.3, 1.0 + ext * 0.15]) }); // straight arm, card held out
    if (i === 8) { // golden ticket straight/upright, glowing, fully visible between them
      W.ticket.visible = true;
      W.ticket.position.set(3.15, 1.4, 1.8);
      W.ticket.rotation.set(0, Math.atan2(cam.position.x - 3.15, cam.position.z - 1.8), 0);
    }
  }
  if ((i === 9 || i === 10 || (i === 11 && tSec < 23.85)) && W.milo.group.visible && shot.ticket === "milo") {
    W.ticket.visible = true; // gripped in Milo's raised right hand, fully visible
    if (i === 9) W.milo.update(cam, { blink: blinkAt(f, 3), armR: straightArm([0.164, 1.068], [0.62, 1.3]), armL: [-0.3, 0] });
    W.ticket.position.set(W.milo.group.position.x + 0.58, W.milo.group.position.y + 1.32, W.milo.group.position.z - 0.38);
    if (i === 11 && tSec >= 23.85) W.ticket.visible = false;
    W.ticket.rotation.set(0, Math.atan2(cam.position.x - W.ticket.position.x, cam.position.z - W.ticket.position.z), 0);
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
    if (W.girl.group.visible) { W.girl.setFace(local < 0.6 ? "shock" : "grin"); W.girl.update(cam, { blink: blinkAt(f, 11), armR: [2.6 + Math.sin(f * 0.3) * 0.25, 0], armL: [-0.3, 0] }); }
  }
  // --- Ending (shots 26-27, Railhie full sequence): train landed, door
  // opens, Milo walks OUT holding the flower, conductor STAYS IN the doorway
  // waving, Milo turns back and says thank you (wave + talking mouth + bow),
  // door closes with her inside, THEN Milo gives the girl the flower+ticket.
  W.girlFlower.visible = false;
  if (i === 26 && W.girl.group.visible) {
    W.milo.group.scale.setScalar(1); W.conductor.group.scale.setScalar(1); W.sills.forEach((m) => (m.visible = false));
    const emerged = tSec >= 54.95; // Milo appears as he exits; stays visible after door closes
    const exit = span(Math.round(Math.min(1, Math.max(0, (tSec - 55.0) / 0.65)) * 100), 0, 100);
    const walk = span(Math.round(Math.min(1, Math.max(0, (tSec - 55.1) / 0.8)) * 100), 0, 100);
    const thanks = tSec >= 55.65 && tSec < 56.15;
    const mPos = pathAt([[3.68, 0.72, 3.16], [3.75, 0.3, 2.5], [3.4, 0, 2.0], [3.02, 0, 1.85]], exit); // clear of conductor head
    mPos.y += walkBob(f, 3) * (exit > 0 && exit < 1 ? 1 : 0);
    W.milo.group.visible = emerged; W.milo.group.position.copy(mPos); W.milo.setFace("grin");
    W.milo.update(cam, exit < 1
      ? { ...walkPose(f, 3, [0.95, 0]), armL: [-1.05, 0] } // flower up in left hand, ticket in right
      : thanks
      ? { blink: blinkAt(f, 3), armR: [2.6 + Math.sin(f * 0.45) * 0.3, 0], armL: [-1.05, 0],
          talk: 0.6 + Math.sin(f * 0.55) * 0.4, lean: 0.12, headTilt: 0.1 } // THANK YOU: wave, mouth moving, small bow
      : { blink: blinkAt(f, 3), armR: [0.95, 0], armL: [-1.05, 0] }); // holding flower+ticket, watching door close
    // Conductor STAYS IN: waving in the lit doorway, then steps aside behind
    // the panel and disappears completely BEFORE the door starts closing —
    // no head through the closed door window (she never steps out).
    const cAside = span(Math.round(Math.min(1, Math.max(0, (tSec - 55.85) / 0.25)) * 100), 0, 100);
    W.conductor.group.visible = doorAmt > 0.35 && tSec < 56.1;
    W.conductor.group.position.set(4.95 + cAside * 0.55, 0.72, 3.15 + cAside * 0.07); W.conductor.setFace("grin");
    W.conductor.update(cam, { blink: blinkAt(f, 7), armR: [2.6 + Math.sin(f * 0.35) * 0.25, 0], armL: [-0.3, 0],
      talk: thanks ? 0.5 + Math.sin(f * 0.5 + 2) * 0.4 : 0 });
    W.girl.group.position.set(1.7 + walk * 0.05, walkBob(f, 11) * (walk > 0 && walk < 1 ? 1 : 0), 0.55 + walk * 1.15);
    W.girl.setFace(tSec < 55.4 ? "shock" : "grin");
    W.backpack.visible = true; W.backpack.position.set(W.girl.group.position.x + 0.36, 0.72, W.girl.group.position.z - 0.08);
    W.girl.update(cam, walk < 1 ? walkPose(f, 11)
      : { blink: blinkAt(f, 11), armL: [-0.35, 0], armR: straightArm([0.137, 0.895], [0.55, 1.05]), headTilt: -0.08 }); // ready to receive
    W.flower.visible = emerged; W.heroFlower.visible = false;
    W.ticket.visible = emerged;
    if (emerged) { W.ticket.position.set(mPos.x + 0.55, mPos.y + 1.18, mPos.z - 0.3);
      W.ticket.rotation.set(0, Math.atan2(cam.position.x - W.ticket.position.x, cam.position.z - W.ticket.position.z), 0); }
  }
  if (i === 27) {
    // Door is closed, conductor inside unseen. Same meet spots (no teleport):
    // Milo gives the girl the flower by its stem + the ticket, then finale wave.
    const give = span(Math.round(Math.min(1, Math.max(0, (tSec - 56.6) / 0.7)) * 100), 0, 100);
    W.milo.group.visible = true; W.milo.group.position.set(3.02, 0, 1.85); W.milo.setFace("grin");
    W.girl.group.visible = true; W.girl.group.position.set(1.75, 0, 1.7); W.girl.setFace("grin");
    W.conductor.group.visible = false; // inside the train, door closed
    W.backpack.visible = true; W.backpack.position.set(2.11, 0.72, 1.62);
    W.milo.update(cam, give < 1
      ? { blink: blinkAt(f, 3), armR: [0.95, 0], talk: give > 0 ? 0.6 + Math.sin(f * 0.55) * 0.4 : 0,
          armL: straightArm([-0.164, 1.068], [-0.68 - give * 0.08, 1.25]), lean: give * 0.08 }
      : { blink: blinkAt(f, 3), armR: [2.75 + Math.sin(f * 0.3 + 1) * 0.25, 0], armL: [-0.25, 0] }); // finale wave
    W.girl.update(cam, give < 1
      ? { blink: blinkAt(f, 11), armL: [-0.35, 0], armR: straightArm([0.137, 0.895], [0.55, 1.05]), headTilt: -0.08,
          talk: give > 0.5 ? 0.5 + Math.sin(f * 0.5) * 0.4 : 0 }
      : { blink: blinkAt(f, 11), armL: [-2.75 - Math.sin(f * 0.3) * 0.25, 0], armR: straightArm([0.137, 0.895], [0.55, 1.05]) });
    const from = new THREE.Vector3(2.5, 1.05, 1.95), to = new THREE.Vector3(2.12, 0.95, 1.82);
    W.flower.visible = give <= 0;
    W.heroFlower.visible = give > 0 && give < 1;
    W.girlFlower.visible = give >= 1;
    if (W.heroFlower.visible) {
      W.heroFlower.position.lerpVectors(from, to, give);
      W.heroFlower.position.y += Math.sin(give * Math.PI) * 0.14;
      W.heroFlower.rotation.set(0, 0, Math.sin(give * Math.PI) * 0.18);
      W.sparkles.forEach((sp, k) => {
        const a = k * 2.4 + f * 0.14;
        sp.visible = true;
        sp.position.set(W.heroFlower.position.x + Math.cos(a) * 0.2, W.heroFlower.position.y + 0.32 + Math.sin(a * 1.6) * 0.15, W.heroFlower.position.z);
        (sp.material as THREE.MeshBasicMaterial).opacity = Math.sin(give * Math.PI);
      });
    }
    W.ticket.visible = true;
    W.ticket.scale.setScalar(0.62);
    if (give <= 0) W.ticket.position.set(3.57, 0.92, 1.6);
    else { W.ticket.position.lerpVectors(new THREE.Vector3(3.57, 0.92, 1.6), new THREE.Vector3(1.42, 0.88, 1.6), give);
      W.ticket.position.y += Math.sin(give * Math.PI) * 0.16; }
    W.ticket.rotation.set(0, Math.atan2(cam.position.x - W.ticket.position.x, cam.position.z - W.ticket.position.z), 0);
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
  // HEAD-HIDE GUARD (Railhie, all boardings): once both are inside and the
  // door starts closing, neither head/body may appear in the doorway or
  // through the closed door window — station boarding + climb, Moon walk-back
  // + descent/landing, and the conductor after the final thank-you. (Interior
  // tea shots 34.1-40.3 and both-out-on-Moon 42.6-50.35 are outside these
  // windows and unaffected.)
  if ((tSec >= 24.5 && tSec < 34.1) || (tSec >= 52.15 && tSec < 54.65)) {
    W.milo.group.visible = false;
    W.conductor.group.visible = false;
    W.flower.visible = false;
    W.heroFlower.visible = false;
    W.ticket.visible = false;
  }
  if (tSec >= 52.05 && tSec < 54.65) W.flower.visible = false; // flower goes inside with Milo
  if (tSec >= 56.1) W.conductor.group.visible = false; // inside, door closed
  const origin = tp.clone().add(new THREE.Vector3(-3.1, 4.25, 0).applyQuaternion(pose.quat));
  updateSteam(W.steam, f, origin, -1);
  W.steam.forEach((s) => (s.visible = W.train.group.visible));
}
