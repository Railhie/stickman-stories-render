// Example hook shot (4 s, 1080x1920): everything the skill asks for, working together.
// - f0 is already mid-action (the captain is chewing, the swordsman's katana is already up).
// - ONE protagonist with a physical action; the other reacts a few frames later.
// - The camera never stands still: one smooth "bell" push from wide to close, a 1-frame accent on the impact,
//   then a second bell that pulls back to reveal the consequence.
// - Fast action = anticipation 5 f, action 2 f, overshoot and settle; the blade wobbles after it stops.
// - Faces swap in 1 frame and hold; the protagonist looks at the lens.
// The direction itself lives in direction.ts (a pure function of the frame, shared with the collision check).
import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { cameraAt, direct, makeWorld, trainPoseAt, type ShotProps } from "./direction";
import { assetsReady } from "./anim";

const Scene: React.FC<{ p: ShotProps; frameOverride?: number; railCam?: { bogieX: number; dist: number; side?: number } }> = ({ p, frameOverride, railCam }) => {
  const f = frameOverride ?? useCurrentFrame();
  const { scene, camera, gl, advance } = useThree();
  const W = useMemo(makeWorld, []);
  // hold the frame until the deck model, the sky and the puppets' art have loaded
  const [h] = useState(() => delayRender("deck, sky and cast art"));
  useEffect(() => { assetsReady().then(() => { advance(performance.now()); requestAnimationFrame(() => { advance(performance.now()); continueRender(h); }); }); }, [h, advance]);
  // renderer: ACES filmic tone mapping and real soft shadows (the starting point: ACES greys painted colours; a later prompt fixes it)
  gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.06;
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
  scene.background = W.scene.background; scene.fog = W.scene.fog ?? null;
  if (!scene.children.includes(W.scene)) scene.add(W.scene);
  const cam = camera as THREE.PerspectiveCamera;
  if (railCam) { // side-on bogie close-up: verify wheel-on-rail contact
    const pose = trainPoseAt(f);
    const bogie = pose.pos.clone().add(new THREE.Vector3(railCam.bogieX, 0.42, 0).applyQuaternion(pose.quat));
    const side = new THREE.Vector3(0, 0, railCam.side ?? -1).applyQuaternion(pose.quat);
    cam.position.copy(bogie).addScaledVector(side, railCam.dist).add(new THREE.Vector3(0, 0.9, 0));
    cam.lookAt(bogie.clone().add(new THREE.Vector3(0, 0.55, 0)));
    cam.fov = 46; cam.updateProjectionMatrix();
  } else cameraAt(f, cam, p);
  direct(f, W, cam, p);
  return null;
};

export const Shot: React.FC<ShotProps> = (p) => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ filter: "saturate(1.14) contrast(1.06)" }}>
        <ThreeCanvas width={width} height={height} shadows camera={{ fov: 42, near: 0.05, far: 3000 }} gl={{ antialias: true, preserveDrawingBuffer: true }}>
          <Scene p={p} />
        </ThreeCanvas>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// Check reel: only the fixed moments, every 2nd source frame (15 fps effective),
// so Railhie can verify motion without a full 60 s render. Segments in source frames.
export const CHECK_SEGMENTS: [number, number][] = [
  [15, 74], [345, 404], [465, 569], [1395, 1479], [1635, 1739],
];
// One frame per scene/beat (mid-shot), for Railhie per-scene approval. No full render.
export const SCENE_FRAMES = [30,96,162,228,294,354,420,483,543,603,663,723,783,849,915,975,1035,1095,1155,1224,1290,1350,1413,1476,1533,1590,1653,1713];
export const SceneCheck: React.FC<ShotProps> = (p) => {
  const { width, height } = useVideoConfig();
  const f = useCurrentFrame();
  const src = SCENE_FRAMES[Math.min(f, SCENE_FRAMES.length - 1)];
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ filter: "saturate(1.14) contrast(1.06)" }}>
        <ThreeCanvas width={width} height={height} shadows camera={{ fov: 42, near: 0.05, far: 3000 }} gl={{ antialias: true, preserveDrawingBuffer: true }}>
          <Scene p={p} frameOverride={src} />
        </ThreeCanvas>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
// Dense head-visibility check: blink peaks (seed3 f45-47,142-144; seed7/11 offsets)
// + expression-change transitions. Heads must be present in EVERY frame.
export const DENSE_FRAMES = [43,44,45,46,47,48,49,140,141,142,143,144,145,319,320,321,322,481,482,483,484,1636,1637,1638,1639,1710,1711,1712,1713];
export const DenseCheck: React.FC<ShotProps> = (p) => {
  const { width, height } = useVideoConfig();
  const f = useCurrentFrame();
  const src = DENSE_FRAMES[Math.min(f, DENSE_FRAMES.length - 1)];
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ filter: "saturate(1.14) contrast(1.06)" }}>
        <ThreeCanvas width={width} height={height} shadows camera={{ fov: 42, near: 0.05, far: 3000 }} gl={{ antialias: true, preserveDrawingBuffer: true }}>
          <Scene p={p} frameOverride={src} />
        </ThreeCanvas>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
// Rail-alignment check: bogie close-ups through climb + return (Railhie:
// train must ride ON the rail, wheels on track, aligned through the rise).
export const RAIL_FRAMES: { f: number; bogieX: number; dist: number; side?: number; label: string }[] = [
  { f: 783, bogieX: -2.35, dist: 6.5, label: "climb start front bogie" },
  { f: 849, bogieX: 9.75, dist: 6.5, label: "climb rear bogie" },
  { f: 915, bogieX: -2.35, dist: 6.5, label: "climb steep front bogie" },
  { f: 975, bogieX: -2.35, dist: 6.5, label: "climb high front bogie" },
  { f: 975, bogieX: 3.4, dist: 22, side: 1, label: "climb high whole train" },
  { f: 1590, bogieX: -2.35, dist: 6.5, label: "return front bogie" },
  { f: 1615, bogieX: 9.75, dist: 6.5, label: "return rear bogie" },
];
export const RailCheck: React.FC<ShotProps> = (p) => {
  const { width, height } = useVideoConfig();
  const f = useCurrentFrame();
  const r = RAIL_FRAMES[Math.min(f, RAIL_FRAMES.length - 1)];
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ filter: "saturate(1.14) contrast(1.06)" }}>
        <ThreeCanvas width={width} height={height} shadows camera={{ fov: 42, near: 0.05, far: 3000 }} gl={{ antialias: true, preserveDrawingBuffer: true }}>
          <Scene p={p} frameOverride={r.f} railCam={{ bogieX: r.bogieX, dist: r.dist, side: r.side }} />
        </ThreeCanvas>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
// Flower-pickup grip check (Railhie: hand must grab the GREEN STEM):
// reach, grasp, lift x3, hold-up, handover, finale hold.
export const PICKUP_FRAMES = [543, 603, 1095, 1405, 1420, 1428, 1438, 1448, 1458, 1500, 1590, 1625, 1650, 1668, 1685, 1713];
export const PickupCheck: React.FC<ShotProps> = (p) => {
  const { width, height } = useVideoConfig();
  const f = useCurrentFrame();
  const src = PICKUP_FRAMES[Math.min(f, PICKUP_FRAMES.length - 1)];
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ filter: "saturate(1.14) contrast(1.06)" }}>
        <ThreeCanvas width={width} height={height} shadows camera={{ fov: 42, near: 0.05, far: 3000 }} gl={{ antialias: true, preserveDrawingBuffer: true }}>
          <Scene p={p} frameOverride={src} />
        </ThreeCanvas>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// Descent/landing/exit check (Railhie v5 flaw): Milo/conductor must NOT appear
// in window/door during descent; only after landing + door opens + Milo exits.
export const DESCENT_FRAMES = [1578, 1593, 1608, 1623, 1638, 1647, 1656, 1674, 1692, 1713];
export const DescentCheck: React.FC<ShotProps> = (p) => {
  const { width, height } = useVideoConfig();
  const f = useCurrentFrame();
  const src = DESCENT_FRAMES[Math.min(f, DESCENT_FRAMES.length - 1)];
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ filter: "saturate(1.14) contrast(1.06)" }}>
        <ThreeCanvas width={width} height={height} shadows camera={{ fov: 42, near: 0.05, far: 3000 }} gl={{ antialias: true, preserveDrawingBuffer: true }}>
          <Scene p={p} frameOverride={src} />
        </ThreeCanvas>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
export const CHECK_FRAMES = CHECK_SEGMENTS.reduce((a, [x, y]) => a + Math.ceil((y - x + 1) / 2), 0);
export const CheckReel: React.FC<ShotProps> = (p) => {
  const { width, height } = useVideoConfig();
  const f = useCurrentFrame();
  let acc = 0, src = 0;
  for (const [x, y] of CHECK_SEGMENTS) {
    const len = Math.ceil((y - x + 1) / 2);
    if (f < acc + len) { src = x + (f - acc) * 2; break; }
    acc += len; src = y;
  }
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ filter: "saturate(1.14) contrast(1.06)" }}>
        <ThreeCanvas width={width} height={height} shadows camera={{ fov: 42, near: 0.05, far: 3000 }} gl={{ antialias: true, preserveDrawingBuffer: true }}>
          <Scene p={p} frameOverride={src} />
        </ThreeCanvas>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
