// Coins Roll Back world: painted lit market town (bridge templates: build/paint/lights/shade),
// lemonade stall + jar, rolling gold coins, cat via cast fx. update(id,f,camera,scene) pure in f.
import * as THREE from "three";
import { Batch, V, lam, house, boxGeo, quad } from "./build";
import { cobbleHD, grassHD, beam, ctex, cloudHD } from "./paint";
import { LIGHTS, LOOK } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage, setLightName, setSunDir } from "./cast";
import { FPS, SHOTS, camAt, seg, lerp, clamp01, counterAt } from "./story";

const signTex = (lines: string[], bg: string) => ctex("sign" + lines.join("|"), 512, 384, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, 512, 384);
  g.strokeStyle = "#241726"; g.lineWidth = 18; g.strokeRect(14, 14, 484, 356);
  g.fillStyle = "#241726"; g.textAlign = "center"; g.font = `900 ${Math.max(...lines.map((x) => x.length)) > 7 ? 64 : 92}px system-ui, sans-serif`;
  lines.forEach((s, i) => g.fillText(s, 256, 150 + i * 105));
});
const awningTex = () => ctex("awning", 512, 256, (g) => {
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#f4ead2" : "#d94f3d"; g.fillRect(i * 64, 0, 64, 256); }
  g.fillStyle = "rgba(36,23,38,.18)"; g.fillRect(0, 210, 512, 46);
});

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 0.55);
  private sun = new THREE.DirectionalLight("#fff0d6", 2.8);
  private skyMat: THREE.ShaderMaterial;
  private sky: THREE.Mesh;
  private fog = new THREE.Fog("#b8d0ec", 25, 300);
  private clouds: THREE.Mesh[] = [];
  private cloudMaps = { day: [0,1,2,3].map((k) => cloudHD(k, LOOK.day.cloud)), golden: [0,1,2,3].map((k) => cloudHD(k, LOOK.golden.cloud)) };
  private coins: THREE.Mesh[] = [];
  private jarCoins: THREE.Mesh[] = [];
  private lid: THREE.Mesh; private tape: THREE.Mesh;
  private signLie: THREE.Mesh; private signTrue: THREE.Mesh;
  private lampGlow: THREE.Mesh[] = [];
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor() {
    const R = this.root;
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0:{value:new THREE.Color()},c1:{value:new THREE.Color()},c2:{value:new THREE.Color()},c3:{value:new THREE.Color()},c4:{value:new THREE.Color()},e:{value:new THREE.Vector4()} },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0,c1,c2,c3,c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y,-1.0,1.0));
          vec3 c = mix(c0,c1,smoothstep(0.0,e.x,el)); c = mix(c,c2,smoothstep(e.x,e.y,el));
          c = mix(c,c3,smoothstep(e.y,e.z,el)); c = mix(c,c4,smoothstep(e.z,e.w,el));
          gl_FragColor = vec4(c,1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(900, 40, 20), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK); R.add(this.sky);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.4, d = 520 + (i % 3) * 60;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1),
        new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], transparent: true, depthWrite: false, fog: false }));
      const w = 120 + (i % 4) * 28;
      m.position.set(Math.cos(a) * d, 95 + (i % 4) * 34, Math.sin(a) * d - 120); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK); this.clouds.push(m); R.add(m);
    }
    // ---- town: cobble street, grass verges, house rows (fronts +z), bakery left, hills
    const b = new Batch();
    const cobble = lam("cobbleHD", () => ({ map: cobbleHD() }));
    const grass = lam("grassHD", () => ({ map: grassHD() }));
    const wood = lam("wood", () => ({ map: beam() }));
    b.add(quad(V(-90,0,26), V(90,0,26), V(90,0,-7), V(-90,0,-7), 45, 8.25), cobble);
    b.add(quad(V(-90,-0.02,-7), V(90,-0.02,-7), V(90,-0.02,-160), V(-90,-0.02,-160), 45, 38), grass);
    b.add(quad(V(-90,-0.02,60), V(90,-0.02,60), V(90,-0.02,26), V(-90,-0.02,26), 45, 8.5), grass);
    const row: [number, number, number, number][] = [ // x, w, h, style
      [-16.5,8,8.4,1],[-8.2,7,7,3],[-1.2,7,9.8,0],[5.8,7,7,5],[12.8,7,8.4,2],[20.5,8,7,6],[28.5,7,9.8,4],[-24.5,7,7,7],[36,8,8.4,1]];
    for (const [x, w, h, si] of row) house(b, x, -11.5, 0, w, 8, h, si, 0);
    for (const [x, z, si] of [[-14,-24,2],[2,-26,4],[18,-24,0],[-30,-22,5],[34,-26,3]] as const) house(b, x, z, 0, 9, 8, 9.8, si, 0);
    const hill = new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2);
    const hm = [lam("hillA", () => ({ color: "#78b257" })), lam("hillB", () => ({ color: "#6aa24e" }))];
    ([[-150,-190,150,44,100],[60,-230,190,56,120],[230,-150,140,40,100]] as const).forEach(([x,z,sx,sy,sz],i)=>
      b.add(hill, hm[i%2], new THREE.Matrix4().compose(V(x,-2,z), new THREE.Quaternion(), V(sx,sy,sz))));
    // market stalls flanking Leo's, crates, barrels, lamps, bunting poles
    const stall = (cx: number, cz: number, col: string) => {
      for (const dx of [-1.5, 1.5]) for (const dz of [-0.8, 0.8])
        b.add(boxGeo(V(cx+dx-0.07,0,cz+dz-0.07), V(cx+dx+0.07,2.5,cz+dz+0.07)), wood);
      b.add(boxGeo(V(cx-1.7,0.85,cz-0.9), V(cx+1.7,1.0,cz+0.95), 1), wood);
      b.add(boxGeo(V(cx-1.7,0,cz+0.75), V(cx+1.7,0.85,cz+0.95), 1), lam("stallFront"+col, () => ({ color: col })));
      const awn = lam("awning"+col, () => ({ map: awningTex(), side: THREE.DoubleSide }));
      b.add(quad(V(cx-1.95,2.35,cz+1.25), V(cx+1.95,2.35,cz+1.25), V(cx+1.95,2.85,cz-1.1), V(cx-1.95,2.85,cz-1.1), 1, 1), awn);
    };
    stall(0, -2.2, "#1f8a8c"); stall(-6.4, -2.6, "#b5653f"); stall(6.6, -2.6, "#5d7a3a"); stall(12.5, -3.2, "#8c3b4a");
    const crate = lam("crate", () => ({ color: "#b98a52" }));
    for (const [x,z,y] of [[-2.6,-1.2,0],[-2.6,-1.2,0.62],[3.1,-1.4,0],[-7.8,-1,0],[8.2,-1.2,0],[8.2,-1.2,0.62]] as const)
      b.add(boxGeo(V(x-0.31,y,z-0.31), V(x+0.31,y+0.6,z+0.31), 0.6), crate);
    const lemonM = lam("lemon", () => ({ color: "#ffcf00" }));
    for (let i = 0; i < 26; i++) {
      const x = -1.25 + (i % 7) * 0.4, z = -1.62 + Math.floor(i / 7) * 0.3;
      b.add(new THREE.SphereGeometry(0.115, 12, 10), lemonM, new THREE.Matrix4().makeTranslation(x, 1.12, z));
    }
    for (const x of [-9, -3.5, 3.8, 9.5]) { // lamp posts
      b.add(boxGeo(V(x-0.06,0,1.8), V(x+0.06,3.1,1.8)), lam("ironPost", () => ({ color: "#3d414c" })));
    }
    b.build(R);
    for (const x of [-9, -3.5, 3.8, 9.5]) {
      const g = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 12),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.7, 0.7) }));
      g.position.set(x, 3.25, 1.8); g.layers.set(NOINK); this.lampGlow.push(g); R.add(g);
    }
    // signs on Leo's stall
    const mkSign = (tex: THREE.Texture) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 0.84),
        new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }));
      m.position.set(0.55, 2.02, -1.18); m.castShadow = true; R.add(m); return m;
    };
    this.signLie = mkSign(signTex(["2 COINS", "RARE!"], "#f7e3a1"));
    this.signTrue = mkSign(signTex(["1 COIN", "STILL COLD"], "#cdeac0"));
    // jar on counter (glass) + lid + tape
    const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.72, 24, 1, true),
      new THREE.MeshPhongMaterial({ color: "#bfe3ea", transparent: true, opacity: 0.38, shininess: 90, side: THREE.DoubleSide, depthWrite: false }));
    jar.position.set(0.95, 1.38, -1.9); jar.renderOrder = 3; R.add(jar);
    const jarBase = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.4, 0.07, 24), lam("jarBase", () => ({ color: "#8fb8c4" })));
    jarBase.position.set(0.95, 1.05, -1.9); R.add(jarBase);
    this.lid = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.09, 24), lam("lid", () => ({ color: "#c0353a" })));
    this.lid.position.set(0.95, 1.79, -1.9); R.add(this.lid);
    this.tape = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.1, 0.2), lam("tape", () => ({ color: "#e8dcc0" })));
    this.tape.position.set(0.95, 1.86, -1.9); this.tape.rotation.y = 0.5; R.add(this.tape);
    // coins: gold discs, emissive edge for bloom glint
    const coinGeo = new THREE.CylinderGeometry(0.17, 0.17, 0.045, 28);
    const coinMat = new THREE.MeshPhongMaterial({ color: "#e8b93d", emissive: "#7a5200", emissiveIntensity: 0.55, specular: "#fff2c0", shininess: 80 });
    for (let i = 0; i < 42; i++) {
      const m = new THREE.Mesh(coinGeo, coinMat);
      m.castShadow = true; m.visible = false; this.coins.push(m); R.add(m);
    }
    for (let i = 0; i < 14; i++) { // jar fill coins (counter payoff)
      const m = new THREE.Mesh(coinGeo, coinMat);
      m.position.set(0.95 + Math.sin(i * 2.4) * 0.16, 1.14 + Math.floor(i / 3) * 0.11, -1.9 + Math.cos(i * 2.4) * 0.16);
      m.rotation.set(Math.PI / 2.3, i, 0.4); m.visible = false; this.jarCoins.push(m); R.add(m);
    }
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  /** coin placements per shot: [x,y,z,spin] rolling along +x/-x, spin from travel */
  private coinPaths(id: number, t: number): [number, number, number, number][] {
    const lt = t - (id - 1) * 4, out: [number, number, number, number][] = [];
    const roll = (x0: number, x1: number, a: number, b: number, z = -0.5, y = 0.18, r = 0.17) => {
      const u = seg(lt, a, b), x = lerp(x0, x1, u);
      out.push([x, y + Math.abs(Math.sin(u * 9)) * 0.05, z, (x - x0) / r]);
    };
    switch (id) {
      case 1: roll(0.95, -0.4, 0.4, 3.6, -0.7, 0.34, 0.34); break; // hero coin ECU (scaled in pose)
      case 2: break;
      case 3: roll(0.2, 1.25, 0.6, 3.2, -0.35); roll(0.45, 1.45, 1.0, 3.6, -0.1); break;
      case 5: for (let i = 0; i < 3; i++) roll(0.3 - i * 0.5, 7.0 - i * 0.6, 0.2 + i * 0.25, 4, -0.05 + i * 0.42); break;
      case 6: for (let i = 0; i < 26; i++) { const ph = (lt * 0.55 + i * 0.137) % 1;
        out.push([lerp(-4.5, 5.5, ph), 0.18 + Math.abs(Math.sin(ph * 22 + i)) * 0.1, 0.15 + (i % 5) * 0.3, ph * 40 + i]); } break;
      case 7: roll(0.95, 2.6, 2.9, 4, -1.2, 0.18); break;
      case 8: for (let i = 0; i < 5; i++) roll(0.6 - i * 0.4, -5.2 - i * 0.35, 0.2 + i * 0.2, 4, -0.15 + i * 0.3); break;
      case 9: { const u = seg(lt, 0.5, 2.6); out.push([lerp(-1.2, -4.35, u), 0.18, -0.55, u * 18]); break; }
      case 10: { const a = lt * 1.9; out.push([Math.cos(a) * 1.5, 1.45 + Math.sin(a * 2) * 0.35, -1.1 + Math.sin(a) * 0.8, a * 3]); break; }
      case 12: { const u = seg(lt, 0.4, 1.6); out.push([lerp(1.0, 0.95, u), lerp(1.15, 1.72, Math.sin(u * Math.PI * 0.5)) + Math.sin(u * Math.PI) * 0.35, lerp(-0.5, -1.9, u), u * 6]); break; }
      case 15: roll(2.8, 0.95, 2.4, 3.9, -0.85, 0.3, 0.3); break;
    }
    return out;
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], L = LIGHTS[s.light], K = LOOK[s.light];
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.15; cam.far = 1600; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    // camera-relative sun, frozen per shot (bridge grammar)
    const fwd = focus.clone().sub(cam.position).normalize();
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const az = (L.az * Math.PI) / 180, el = (L.el * Math.PI) / 180;
    const sunDir = fwd.clone().multiplyScalar(Math.cos(az)).addScaledVector(right, Math.sin(az))
      .multiplyScalar(Math.cos(el)).add(V(0, Math.sin(el), 0)).normalize();
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    const Rr = Math.max(16, dist * 1.3 + 8);
    this.sun.position.copy(focus).addScaledVector(sunDir, 160); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 380; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term;
    TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((d) => THREE.MathUtils.degToRad(d));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i];
      m.position.x += Math.sin(t * 0.05 + i) * 0.01; // slow drift, deterministic-ish per frame call order avoided below
      m.position.x = ((i * 173 + t * 1.6) % 900) - 450;
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
      (m.material as THREE.MeshBasicMaterial).map = this.cloudMaps[s.light][i % 4];
    }
    for (const g of this.lampGlow) (g.material as THREE.MeshBasicMaterial).color.setRGB(
      s.light === "golden" ? 3.2 : 0.9, s.light === "golden" ? 2.0 : 0.75, s.light === "golden" ? 0.8 : 0.55);
    // story props
    this.signLie.visible = id < 11; this.signTrue.visible = id >= 11;
    this.lid.visible = id === 7 || id >= 14;
    this.tape.visible = id === 7 && t - 24 > 1.2;
    const kept = counterAt(f);
    this.jarCoins.forEach((m, i) => { m.visible = i < kept * 2 + (id >= 14 ? 2 : 0); });
    const paths = this.coinPaths(id, t);
    this.coins.forEach((m, i) => {
      const p = paths[i];
      m.visible = !!p;
      if (!p) return;
      const hero = (id === 1 || id === 15) && i === 0;
      m.scale.setScalar(hero ? 2.0 : 1);
      m.position.set(p[0], p[1], p[2]);
      m.rotation.set(Math.PI / 2, 0, -p[3]);
    });
    // cast
    setLightName(s.light); setSunDir(sunDir);
    const st = stage(id, t, { pos: cam.position, right, sun: sunDir });
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    let ai = 0; const used: Actor[] = [];
    for (const p of st.places) {
      const sc2 = p.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.1 * sc2, p.z), 3.5))) continue;
      const a = this.actor(ai++);
      const [w, h, k] = p.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true;
      a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0);
      a.mesh.scale.set(p.mirror ? -sc2 : sc2, sc2, sc2);
      a.mesh.castShadow = L.actorShadow;
      used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let fi = 0; const fused: Fx[] = [];
    for (const p of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y, p.z), Math.max(p.w, p.h)))) continue;
      const e2 = this.fx(fi++);
      e2.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e2.use(!!p.soft);
      e2.mesh.visible = true;
      e2.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) e2.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else { e2.mesh.quaternion.copy(cam.quaternion); e2.mesh.rotateZ(p.rot ?? 0); }
      e2.mesh.scale.set(p.w, p.h, 1);
      fused.push(e2);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e2 of fused) e2.bind();
    return focus;
  }
}
export const loadKit = async () => ({});
