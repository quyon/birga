// BIRGA — procedural 3D chibi pet: model, shell fur, expressive face, animation state machine.
import * as THREE from 'three';

const TAU = Math.PI * 2;
const rand = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const damp = (cur, target, k, dt) => cur + (target - cur) * (1 - Math.exp(-k * dt));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

// ---------- Shell fur material (samples the same color map as the base mesh) ----------
function furMaterial(color, len, density, map) {
  if (typeof density === 'number') density = new THREE.Vector2(density, density);
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(color) }, uMap: { value: map || null }, uHasMap: { value: map ? 1 : 0 },
      uLen: { value: len }, uDensity: { value: density },
      uLight: { value: new THREE.Vector3(0.4, 0.8, 0.5) }, uSun: { value: new THREE.Color(1, 0.95, 0.85) },
      uSky: { value: new THREE.Color(0.75, 0.78, 0.85) }, uGround: { value: new THREE.Color(0.45, 0.38, 0.33) },
      uWet: { value: 0 }, uDim: { value: 1 },
    },
    vertexShader: /* glsl */`
      attribute float layer; uniform float uLen; uniform vec2 uDensity; uniform float uWet;
      varying float vLayer; varying vec2 vCell; varying vec3 vN; varying vec2 vUv;
      void main(){
        vLayer = layer; vUv = uv;
        float len = uLen * (1.0 - uWet * 0.75);
        vec3 p = position + normal * len * layer;
        vCell = uv * uDensity;
        vN = normalize(normalMatrix * mat3(instanceMatrix) * normal);
        vec4 mv = modelViewMatrix * instanceMatrix * vec4(p, 1.0);
        mv.y -= layer * layer * len * 0.5;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uColor; uniform sampler2D uMap; uniform float uHasMap; uniform vec3 uLight; uniform vec3 uSun; uniform vec3 uSky; uniform vec3 uGround; uniform float uWet; uniform float uDim;
      varying float vLayer; varying vec2 vCell; varying vec3 vN; varying vec2 vUv;
      float hash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      void main(){
        vec2 c = floor(vCell);
        float h = 0.3 + 0.7 * hash(vec3(c, 3.7));
        vec2 jit = vec2(hash(vec3(c, 1.3)), hash(vec3(c, 8.1))) - 0.5;
        vec2 f = fract(vCell) - 0.5 - jit * 0.35;
        if (h < vLayer || length(f) > 0.7 * (1.0 - vLayer * 0.6)) discard;
        vec3 n = normalize(vN);
        vec3 albedo = uHasMap > 0.5 ? texture2D(uMap, vUv).rgb : uColor;
        float diff = max(dot(n, normalize(uLight)), 0.0) * 0.8 + 0.2;
        vec3 amb = mix(uGround, uSky, n.y * 0.5 + 0.5);
        float rim = pow(1.0 - abs(n.z), 2.0) * 0.35;
        vec3 base = albedo * mix(0.9, 1.06, vLayer) * mix(1.0, 0.72, uWet);
        vec3 col = base * (amb * 0.85 + uSun * diff * 0.6) * uDim + rim * albedo * uDim;
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
  });
}
function addShells(mesh, color, { count = 12, len = 0.022, density = 300, map } = {}) {
  const geo = mesh.geometry.clone();
  geo.computeBoundingSphere(); const R = geo.boundingSphere.radius * Math.max(mesh.scale.x, mesh.scale.y, mesh.scale.z);
  const isCap = geo.type === 'CapsuleGeometry', isCone = geo.type === 'ConeGeometry';
  const dens = new THREE.Vector2(Math.max(8, Math.round(TAU * R * density * (isCap || isCone ? 0.6 : 1))), Math.max(8, Math.round(Math.PI * R * density * (isCap ? 1.4 : 1))));
  const layers = new Float32Array(count);
  for (let i = 0; i < count; i++) layers[i] = (i + 1) / count;
  geo.setAttribute('layer', new THREE.InstancedBufferAttribute(layers, 1));
  const mat = furMaterial(color, len, dens, map);
  const inst = new THREE.InstancedMesh(geo, mat, count);
  const m = new THREE.Matrix4();
  for (let i = 0; i < count; i++) inst.setMatrixAt(i, m);
  inst.frustumCulled = false;
  inst.userData.shell = true;
  inst.raycast = () => {};
  mesh.add(inst);
  return inst;
}

// ---------- Face canvases ----------
function canvasTex(w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return { c, g: c.getContext('2d'), t };
}

// ---------- Pet ----------
export class Pet {
  constructor(cfg, opts = {}) {
    this.cfg = cfg;
    this.quality = opts.quality || 'high';
    this.root = new THREE.Group();
    this.root.name = 'pet';
    this.parts = [];
    this.lang = 'uz';
    this.mood = 'happy';
    this.pose = this.defaultPose();
    this.target = { ...this.pose };
    this.actions = [];
    this.time = 0;
    this.blinkT = rand(1, 3);
    this.earT = rand(2, 5);
    this.lookTarget = new THREE.Vector3(0, 1.5, 4);
    this.lookTimer = 0;
    this.pointerActive = false;
    this.walk = null;
    this.posture = 'sit';
    this.faceKey = '';
    this.wet = 0;
    this.listeners = {};
    this.outfit = { hat: 'none', glasses: 'none', shirt: 'none', neck: 'none' };
    this.build();
  }
  on(ev, fn) { (this.listeners[ev] ||= []).push(fn); }
  emit(ev, ...a) { (this.listeners[ev] || []).forEach(f => f(...a)); }

  defaultPose() {
    return {
      bodyY: 0, squash: 1, lean: 0, sway: 0, turn: 0, headX: 0, headY: 0, headZ: 0,
      armL: 0.2, armR: 0.2, armLx: -0.3, armRx: -0.3, legL: 0, legR: 0, earL: 0, earR: 0, tailAmp: 0.35, tailSpeed: 2.2,
      lid: 0, lidL: -1, lidR: -1, lowLid: 0, lookX: 0, lookY: 0, blush: 0.35, sitAmt: 0,
      mouth: 'smileOpen', brow: 'neutral', tears: 0, cheek: 0,
    };
  }

  mat(color, opts = {}) {
    return new THREE.MeshPhysicalMaterial({ color, roughness: 0.78, sheen: 1, sheenRoughness: 0.45, sheenColor: new THREE.Color(color).lerp(new THREE.Color('#fff'), 0.5), ...opts });
  }
  tag(mesh, part) { mesh.userData.part = part; mesh.castShadow = true; this.parts.push(mesh); return mesh; }

  build() {
    const c = this.cfg;
    const furC = c.fur, fur2 = c.fur2, limbC = c.limbs || c.fur;
    const Q = this.quality;
    const shellN = Q === 'high' ? 16 : 9;
    this.shells = [];
    // color maps shared by base mesh + fur shells (stripes, belly, patches)
    this.bodyMap = this.makeBodyMap(); this.headMap = this.makeHeadMap(); this.limbMap = this.makeLimbMap();
    this.furMat = this.mat('#ffffff', { map: this.bodyMap });
    this.headMat = this.mat('#ffffff', { map: this.headMap });
    this.limbMat = this.mat('#ffffff', { map: this.limbMap });
    this.fur2Mat = this.mat(fur2);
    this.plainFur = this.mat(furC);
    this.innerMat = this.mat(c.inner, { sheen: 0.3, roughness: 0.6 });
    this.padMat = new THREE.MeshPhysicalMaterial({ color: '#ff9fb0', roughness: 0.45, clearcoat: 0.3 });
    const shell = (mesh, map, o = {}) => { if (Q !== 'low') this.shells.push(addShells(mesh, furC, { count: shellN, map, ...o })); };

    const torso = this.torso = new THREE.Group(); this.root.add(torso);
    // chubby pear body
    const body = this.tag(new THREE.Mesh(new THREE.SphereGeometry(0.4, 48, 32), this.furMat), 'body');
    body.scale.set(1.02, 1.08, 0.95); body.position.y = 0.6; torso.add(body); this.body = body;
    shell(body, this.bodyMap);
    const belly = this.tag(new THREE.Mesh(new THREE.SphereGeometry(0.33, 32, 24), this.furMat), 'belly'); // invisible hit zone
    belly.scale.set(0.8, 0.9, 0.5); belly.position.set(0, 0.52, 0.22); belly.visible = false; torso.add(belly);

    // legs: big round feet with pink beans
    this.legs = [-1, 1].map(s => {
      const g = new THREE.Group(); g.position.set(0.2 * s, 0.3, 0.06); torso.add(g);
      const leg = this.tag(new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.1, 6, 16), this.limbMat), 'foot');
      leg.position.y = -0.09; g.add(leg); shell(leg, this.limbMap, { count: Math.round(shellN * 0.7) });
      const footMat = c.limbs ? this.limbMat : (c.id === 'cat' || c.id === 'fox' ? this.mat(fur2) : this.limbMat);
      const foot = this.tag(new THREE.Mesh(new THREE.SphereGeometry(0.16, 28, 20), footMat), 'foot');
      foot.scale.set(1, 0.7, 1.15); foot.position.set(0, -0.22, 0.05); g.add(foot);
      if (!c.beak) {
        const pad = new THREE.Mesh(new THREE.SphereGeometry(0.075, 20, 14), this.padMat); pad.scale.set(1.1, 0.35, 1); pad.position.set(0, -0.105, -0.02); foot.add(pad);
        [[-0.075, 0.07], [-0.027, 0.1], [0.027, 0.1], [0.075, 0.07]].forEach(([x, z]) => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), this.padMat); b.scale.set(1, 0.4, 1.1); b.position.set(x, -0.098, z); foot.add(b); });
      } else { foot.material = new THREE.MeshPhysicalMaterial({ color: '#ff9a2a', roughness: 0.5 }); foot.scale.set(1, 0.4, 1.3); }
      g.userData.foot = foot;
      return g;
    });
    // arms: short chubby, palm pads
    this.arms = [-1, 1].map(s => {
      const g = new THREE.Group(); g.position.set(0.31 * s, 0.84, 0.06); torso.add(g);
      const arm = this.tag(new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.17, 6, 16), this.limbMat), 'hand');
      arm.position.y = -0.13; g.add(arm); shell(arm, this.limbMap, { count: Math.round(shellN * 0.6) });
      const hand = this.tag(new THREE.Mesh(new THREE.SphereGeometry(0.115, 24, 16), c.limbs ? this.limbMat : this.limbMat), 'hand');
      hand.position.y = -0.27; g.add(hand);
      if (!c.beak) { const pp = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 10), this.padMat); pp.scale.set(1, 1, 0.35); pp.position.set(0, -0.02, 0.1); hand.add(pp); }
      g.userData.side = s;
      return g;
    });
    // tail
    this.tailSegs = [];
    if (c.tail !== 'none') {
      const tg = new THREE.Group(); tg.position.set(0, 0.32, -0.32); torso.add(tg); this.tailRoot = tg;
      if (c.tail === 'puff') {
        const col = c.id === 'panda' ? '#2e2a33' : fur2;
        const p = this.tag(new THREE.Mesh(new THREE.SphereGeometry(0.14, 20, 14), this.mat(col)), 'tail');
        tg.add(p); if (Q !== 'low') this.shells.push(addShells(p, col, { count: 10, len: 0.045, density: 300 }));
      } else {
        let parent = tg;
        const n = c.tail === 'fox' ? 7 : c.tail === 'dog' ? 4 : 8;
        for (let i = 0; i < n; i++) {
          const seg = new THREE.Group(); seg.position.set(0, i === 0 ? 0 : 0.085, 0); seg.userData.i = i;
          const rr = c.tail === 'fox' ? 0.07 + Math.sin((i + 0.5) / n * Math.PI) * 0.09 : 0.075 - i * 0.002;
          const isTip = (c.tail === 'fox' || c.tail === 'cat') && i >= n - 2;
          const col = isTip ? fur2 : (c.stripe && i % 2 ? c.stripe : furC);
          const m = this.tag(new THREE.Mesh(new THREE.SphereGeometry(rr, 16, 12), this.mat(col)), 'tail');
          m.scale.set(1, 1.5, 1); m.position.y = 0.045; seg.add(m);
          if (Q !== 'low') this.shells.push(addShells(m, col, { count: 8, len: 0.03, density: 300 }));
          parent.add(seg); parent = seg; this.tailSegs.push(seg);
        }
      }
    }

    // head (big!)
    const neck = this.neck = new THREE.Group(); neck.position.y = 0.94; torso.add(neck);
    const head = this.tag(new THREE.Mesh(new THREE.SphereGeometry(0.55, 64, 48), this.headMat), 'head');
    head.scale.set(1.12, 0.93, 0.97); head.position.y = 0.44; neck.add(head); this.head = head;
    shell(head, this.headMap, { density: 320, len: 0.02 });
    // cheek fluff tufts
    if (!c.beak) [-1, 1].forEach(s => { for (let k = 0; k < 3; k++) { const t = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 10), this.plainFur); t.position.set(s * (0.58 + k * 0.01), 0.3 - k * 0.07, 0.12 - k * 0.03); t.rotation.z = s * (-1.9 - k * 0.15); t.rotation.y = s * 0.3; t.castShadow = true; neck.add(t); } });
    // top tuft
    for (let k = -1; k <= 1; k++) { const t = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 10), c.tuft ? this.plainFur : this.plainFur); t.position.set(k * 0.06, 0.95, 0.12); t.rotation.set(0.4, 0, -k * 0.5); neck.add(t); }
    // overlay (brows, blush, tears)
    this.headTex = canvasTex(512, 512);
    const ov = new THREE.Mesh(new THREE.SphereGeometry(0.565, 64, 48, 0, Math.PI, 0, Math.PI), new THREE.MeshBasicMaterial({ map: this.headTex.t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    ov.renderOrder = 3; head.add(ov); ov.raycast = () => {};
    this.headOverlay = ov;

    // muzzle with drawn mouth
    this.muzzleTex = canvasTex(512, 512);
    const mz = this.tag(new THREE.Mesh(new THREE.SphereGeometry(0.21, 40, 28, 0, Math.PI, 0, Math.PI), new THREE.MeshPhysicalMaterial({ map: this.muzzleTex.t, roughness: 0.8, sheen: 0.8, sheenColor: new THREE.Color('#fff') })), 'muzzle');
    mz.scale.set(1.3, 0.85, 0.55); mz.position.set(0, 0.25, 0.445); neck.add(mz); this.muzzle = mz;
    if (c.beak) { mz.scale.set(0.9, 0.6, 0.4); mz.position.z = 0.46; }
    if (!c.beak) {
      const nose = this.tag(new THREE.Mesh(new THREE.SphereGeometry(c.bigNose ? 0.11 : 0.045, 24, 16), new THREE.MeshPhysicalMaterial({ color: c.nose, roughness: 0.35, clearcoat: 0.8 })), 'nose');
      nose.scale.set(c.bigNose ? 0.9 : 1.45, c.bigNose ? 1.15 : 0.85, 0.75); nose.position.set(0, c.bigNose ? 0.31 : 0.345, c.bigNose ? 0.56 : 0.555); neck.add(nose);
    } else {
      const beakMat = new THREE.MeshPhysicalMaterial({ color: c.nose, roughness: 0.4, clearcoat: 0.5 });
      const top = this.tag(new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.18, 20), beakMat), 'nose');
      top.rotation.x = Math.PI / 2; top.scale.set(1.3, 1, 0.55); top.position.set(0, 0.3, 0.58); neck.add(top);
      const lowG = new THREE.Group(); lowG.position.set(0, 0.26, 0.52); neck.add(lowG); this.beakLow = lowG;
      const low = this.tag(new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.13, 20), beakMat), 'nose');
      low.rotation.x = Math.PI / 2; low.scale.set(1.3, 1, 0.45); low.position.set(0, 0, 0.06); lowG.add(low);
    }
    this.cheeks = [-1, 1].map(s => {
      const ch = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 14), this.mat(c.beak ? furC : fur2));
      ch.position.set(0.17 * s, 0.24, 0.39); ch.scale.set(1, 0.85, 0.6); neck.add(ch); ch.visible = !c.beak; return ch;
    });

    // big glossy eyes with lashes
    this.irisTex = this.makeIrisTex();
    this.eyes = [-1, 1].map(s => {
      const g = new THREE.Group(); g.position.set(0.225 * s, 0.5, 0.44); g.rotation.y = 0.3 * s; g.scale.setScalar(1.32); neck.add(g);
      const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.13, 32, 24), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.1, clearcoat: 1 }));
      sclera.scale.set(1, 1.1, 0.5); g.add(sclera);
      const irisG = new THREE.Group(); g.add(irisG);
      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.124, 40, 30), new THREE.MeshPhysicalMaterial({ map: this.irisTex, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.05 }));
      iris.scale.set(1, 1.1, 0.42); iris.position.z = 0.024; irisG.add(iris);
      const hl = new THREE.Mesh(new THREE.SphereGeometry(0.036, 14, 10), new THREE.MeshBasicMaterial({ color: '#ffffff' }));
      hl.scale.set(1, 1, 0.4); hl.position.set(0.035 * s, 0.045, 0.074); irisG.add(hl);
      const hl2 = new THREE.Mesh(new THREE.SphereGeometry(0.017, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff' }));
      hl2.scale.set(1, 1, 0.4); hl2.position.set(-0.035 * s, -0.04, 0.071); irisG.add(hl2);
      const ink = new THREE.MeshBasicMaterial({ color: '#2a1a22' });
      const openG = new THREE.Group(); g.add(openG); openG.add(sclera); openG.add(irisG);
      // upper eyeliner + lashes (cartoon style)
      const liner = new THREE.Mesh(new THREE.TorusGeometry(0.132, 0.012, 6, 40, Math.PI * 0.92), ink); liner.rotation.z = Math.PI * 0.04; liner.scale.set(1, 1.1, 1); liner.position.z = 0.03; openG.add(liner);
      [0, 1].forEach(k => { const l = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.075, 6), ink); const a = s > 0 ? 0.12 + k * 0.25 : Math.PI - 0.12 - k * 0.25; l.position.set(Math.cos(a) * 0.14, Math.sin(a) * 0.15, 0.035); l.rotation.z = a - Math.PI / 2 + s * 0.35; openG.add(l); });
      // closed-eye arc
      const closedG = new THREE.Group(); closedG.position.z = 0.06; g.add(closedG); closedG.visible = false;
      const arc = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.017, 8, 32, Math.PI), ink); arc.scale.set(1.05, 0.75, 1); closedG.add(arc);
      [0].forEach(() => { const l = new THREE.Mesh(new THREE.ConeGeometry(0.013, 0.06, 6), ink); l.position.set(s * 0.115, 0.02, 0); l.rotation.z = -s * 1.2; closedG.add(l); });
      const lid = openG, low = closedG;
      g.traverse(o => { o.castShadow = false; });
      return { g, irisG, lid, low, s };
    });

    // ears
    this.ears = [];
    const earMat = c.earColor ? this.mat(c.earColor) : this.plainFur;
    const tuftMat = this.mat(c.ears === 'fox' ? '#ffffff' : '#fff6ee');
    const mkEar = (s, build) => { const g = new THREE.Group(); build(g); neck.add(g); g.userData.base = g.rotation.clone(); this.ears.push(g); return g; };
    if (c.ears === 'cat' || c.ears === 'fox') {
      [-1, 1].forEach(s => mkEar(s, g => {
        g.position.set(0.34 * s, 0.84, -0.02); g.rotation.set(-0.08, 0, -0.38 * s);
        const h = c.ears === 'fox' ? 0.42 : 0.38;
        const e = this.tag(new THREE.Mesh(new THREE.ConeGeometry(0.2, h, 28), earMat), 'ear'); e.scale.set(1, 1, 0.5); e.position.y = h / 2 - 0.05; g.add(e);
        if (Q !== 'low') this.shells.push(addShells(e, c.ears === 'fox' ? furC : furC, { count: 6, len: 0.015, density: 300 }));
        const inn = new THREE.Mesh(new THREE.ConeGeometry(0.14, h * 0.78, 24), this.innerMat); inn.scale.set(1, 1, 0.35); inn.position.set(0, h / 2 - 0.08, 0.045); g.add(inn);
        for (let k = 0; k < 3; k++) { const t = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.16, 8), tuftMat); t.position.set((k - 1) * 0.04, 0.04 + k * 0.01, 0.08); t.rotation.set(0.2, 0, (k - 1) * 0.35); g.add(t); }
        if (c.ears === 'fox') { const tip = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.13, 16), this.mat('#3a2a2a')); tip.scale.set(1, 1, 0.55); tip.position.y = h - 0.11; g.add(tip); }
      }));
    } else if (c.ears === 'bunny') {
      [-1, 1].forEach(s => mkEar(s, g => {
        g.position.set(0.19 * s, 0.86, -0.04); g.rotation.set(-0.12, 0, -0.16 * s);
        const lower = this.tag(new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.26, 8, 20), earMat), 'ear'); lower.scale.set(1, 1, 0.5); lower.position.y = 0.2; g.add(lower);
        const li = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.3, 8, 16), this.innerMat); li.scale.set(1, 1, 0.3); li.position.set(0, 0.24, 0.04); g.add(li);
        const tipG = new THREE.Group(); tipG.position.y = 0.38; g.add(tipG);
        const upper = this.tag(new THREE.Mesh(new THREE.CapsuleGeometry(0.113, 0.26, 8, 20), earMat), 'ear'); upper.scale.set(1, 1, 0.5); upper.position.y = 0.13; tipG.add(upper);
        const ui = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.24, 8, 16), this.innerMat); ui.scale.set(1, 1, 0.3); ui.position.set(0, 0.12, 0.04); tipG.add(ui);
        if (s > 0) { tipG.rotation.set(0.35, 0, -1.35); }
        g.userData.tip = tipG;
      }));
    } else if (c.ears === 'round' || c.ears === 'koala') {
      const r = c.ears === 'koala' ? 0.21 : 0.17;
      [-1, 1].forEach(s => mkEar(s, g => {
        g.position.set((c.ears === 'koala' ? 0.5 : 0.42) * s, 0.8, -0.05); g.rotation.set(0, 0, -0.35 * s);
        const e = this.tag(new THREE.Mesh(new THREE.SphereGeometry(r, 24, 18), earMat), 'ear'); e.scale.set(1, 1, 0.6); g.add(e);
        if (Q !== 'low') this.shells.push(addShells(e, c.earColor || furC, { count: 8, len: c.ears === 'koala' ? 0.05 : 0.025, density: 300 }));
        const inn = new THREE.Mesh(new THREE.SphereGeometry(r * 0.6, 20, 14), this.innerMat); inn.scale.set(1, 1, 0.4); inn.position.z = 0.06; g.add(inn);
      }));
    } else if (c.ears === 'floppy') {
      [-1, 1].forEach(s => mkEar(s, g => {
        g.position.set(0.46 * s, 0.72, 0.0); g.rotation.set(0, 0, 0.3 * s);
        const e = this.tag(new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.26, 8, 20), earMat), 'ear'); e.scale.set(1, 1, 0.45); e.position.y = -0.17; g.add(e);
        if (Q !== 'low') this.shells.push(addShells(e, c.earColor || furC, { count: 6, len: 0.02 }));
      }));
    }
    if (c.beak) this.arms.forEach(a => a.children.forEach(m => m.scale.multiply(new THREE.Vector3(0.9, 1, 0.55))));

    // outfit holders
    this.hatG = new THREE.Group(); this.hatG.position.set(0, 0.92, 0.02); neck.add(this.hatG);
    this.glassG = new THREE.Group(); this.glassG.position.set(0, 0.5, 0.56); neck.add(this.glassG);
    this.neckG = new THREE.Group(); this.neckG.position.set(0, 0.95, 0.04); torso.add(this.neckG);
    this.shirtG = new THREE.Group(); torso.add(this.shirtG);

    const sh = new THREE.Mesh(new THREE.CircleGeometry(0.6, 32), new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false, opacity: 0.55 }));
    sh.rotation.x = -Math.PI / 2; sh.position.y = 0.012; sh.renderOrder = 1; sh.raycast = () => {};
    this.root.add(sh); this.blob = sh;
    this.drawHead(); this.drawMuzzle('smileOpen');
  }

  // ---------- color maps ----------
  makeBodyMap() {
    const c = this.cfg, W = 512, H = 256; const [cv, g] = mk(W, H);
    g.fillStyle = c.fur; g.fillRect(0, 0, W, H);
    if (c.id === 'panda') { g.fillStyle = c.limbs; g.fillRect(0, 0, W, H * 0.36); g.fillStyle = c.fur; g.beginPath(); g.ellipse(W * 0.25, H * 0.4, W * 0.11, H * 0.2, 0, 0, TAU); g.fill(); }
    // soft belly / chest
    const gr = g.createRadialGradient(W * 0.25, H * 0.6, 4, W * 0.25, H * 0.6, H * 0.36); gr.addColorStop(0, c.fur2); gr.addColorStop(0.7, c.fur2); gr.addColorStop(1, hexA(c.fur2, 0));
    g.fillStyle = gr; g.save(); g.translate(W * 0.25, H * 0.6); g.scale(0.62, 1); g.translate(-W * 0.25, -H * 0.6); g.fillRect(0, 0, W, H); g.restore();
    if (c.stripe) { g.fillStyle = c.stripe; for (const u of [0.42, 0.5, 0.58, 0.66, 0.74, 0.82, 0.9, 0.98, 0.06]) taperStroke(g, u * W, H * 0.12, H * 0.5, 11); }
    return texFrom(cv);
  }
  makeHeadMap() {
    const c = this.cfg, W = 1024, H = 512; const [cv, g] = mk(W, H);
    g.fillStyle = c.fur; g.fillRect(0, 0, W, H);
    // lighter lower face
    const gr = g.createRadialGradient(W * 0.25, H * 0.66, 10, W * 0.25, H * 0.66, H * 0.3); gr.addColorStop(0, hexA(c.fur2, 0.9)); gr.addColorStop(1, hexA(c.fur2, 0));
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    if (c.patch) { g.fillStyle = c.patch; [[0.185, 0.55], [0.315, -0.55]].forEach(([u, r]) => { g.save(); g.translate(u * W, H * 0.47); g.rotate(r); g.beginPath(); g.ellipse(0, 0, 48, 62, 0, 0, TAU); g.fill(); g.restore(); }); }
    if (c.stripe) {
      g.fillStyle = c.stripe;
      [-0.03, 0, 0.03].forEach(du => taperStroke(g, (0.25 + du) * W, H * 0.06, H * 0.3, du ? 12 : 15));
      [[0.07, 0.5], [0.08, 0.58], [0.43, 0.5], [0.42, 0.58]].forEach(([u, v]) => { g.save(); g.translate(u * W, v * H); g.rotate(u < 0.25 ? 0.15 : -0.15); g.beginPath(); g.ellipse(0, 0, 34, 7, 0, 0, TAU); g.fill(); g.restore(); });
      for (const u of [0.55, 0.65, 0.75, 0.85, 0.95]) taperStroke(g, u * W, H * 0.1, H * 0.45, 13);
    }
    return texFrom(cv);
  }
  makeLimbMap() {
    const c = this.cfg, W = 256, H = 256; const [cv, g] = mk(W, H);
    g.fillStyle = c.limbs || c.fur; g.fillRect(0, 0, W, H);
    if (c.stripe) { g.fillStyle = c.stripe; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(W * 0.75, H * (0.3 + i * 0.13), W * 0.2, 6, 0, 0, TAU); g.fill(); } }
    return texFrom(cv);
  }
  makeIrisTex() {
    const W = 256, H = 128; const [cv, g] = mk(W, H); const c = this.cfg;
    const cx = W * 0.25, cy = H * 0.5;
    g.fillStyle = '#1a1018'; g.fillRect(0, 0, W, H);
    const gr = g.createRadialGradient(cx, cy + 10, 2, cx, cy, 40); gr.addColorStop(0, lighten(c.iris, 0.55)); gr.addColorStop(0.55, c.iris); gr.addColorStop(0.92, darken(c.iris, 0.55)); gr.addColorStop(1, '#1a1018');
    g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, 40, 0, TAU); g.fill();
    // lower glow + top shadow
    const lg = g.createRadialGradient(cx, cy + 22, 2, cx, cy + 22, 26); lg.addColorStop(0, hexA(lighten(c.iris, 0.7), 0.85)); lg.addColorStop(1, hexA(lighten(c.iris, 0.7), 0)); g.fillStyle = lg; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(10,5,10,0.35)'; g.beginPath(); g.ellipse(cx, cy - 26, 40, 16, 0, 0, TAU); g.fill();
    // pupil
    g.fillStyle = '#120a10'; g.beginPath(); g.ellipse(cx, cy, 16, 18, 0, 0, TAU); g.fill();
    // sparkles
    g.fillStyle = 'rgba(255,255,255,0.55)'; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; g.beginPath(); g.arc(cx + Math.cos(a) * 28, cy + Math.sin(a) * 28 + 4, 2, 0, TAU); g.fill(); }
    return texFrom(cv);
  }

  // ---------- face drawing ----------
  drawHead() {
    const { g, c, t } = this.headTex, P = this.pose, cf = this.cfg;
    const W = c.width, H = c.height;
    g.clearRect(0, 0, W, H);
    const ex = [W * 0.37, W * 0.63], ey = H * 0.45;
    const bl = P.blush;
    if (bl > 0.02) ex.forEach(x => { const gr = g.createRadialGradient(x, ey + 92, 2, x, ey + 92, 44); gr.addColorStop(0, `rgba(255,120,150,${0.75 * bl})`); gr.addColorStop(1, 'rgba(255,120,150,0)'); g.fillStyle = gr; g.fillRect(x - 50, ey + 40, 100, 100); });
    const browCol = cf.patch ? '#2e2a33' : darken(cf.fur, 0.4);
    g.strokeStyle = browCol; g.lineCap = 'round'; g.lineWidth = 8;
    const b = P.brow;
    ex.forEach((x, i) => {
      const s = i ? 1 : -1, y = ey - 96;
      g.beginPath();
      if (b === 'sad' || b === 'worried') { g.moveTo(x - 26 * s, y - (b === 'sad' ? 2 : 8)); g.quadraticCurveTo(x, y - 16, x + 24 * s, y + 12); }
      else if (b === 'angry') { g.moveTo(x - 28 * s, y - 14); g.lineTo(x + 24 * s, y + 12); }
      else if (b === 'up') { g.moveTo(x - 24, y - 12); g.quadraticCurveTo(x, y - 30, x + 24, y - 12); }
      else { g.moveTo(x - 22, y - 4); g.quadraticCurveTo(x, y - 18, x + 22, y - 4); }
      g.stroke();
    });
    if (P.tears > 0.05) ex.forEach(x => { g.fillStyle = `rgba(120,200,255,${P.tears})`; g.beginPath(); g.ellipse(x - 6, ey + 110, 9, 22, 0, 0, TAU); g.fill(); });
    t.needsUpdate = true;
  }
  drawMuzzle(shape) {
    const { g, c, t } = this.muzzleTex, cf = this.cfg;
    const W = c.width, H = c.height;
    g.fillStyle = cf.fur2; g.fillRect(0, 0, W, H);
    const gr = g.createRadialGradient(W / 2, H * 0.42, 20, W / 2, H / 2, W * 0.6); gr.addColorStop(0, 'rgba(255,255,255,0.3)'); gr.addColorStop(1, 'rgba(0,0,0,0.06)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    if (cf.beak) { t.needsUpdate = true; return; }
    const cx = W / 2, my = H * 0.44;
    const ink = '#5a2a35';
    g.strokeStyle = ink; g.lineWidth = 8; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(cx, H * 0.3); g.lineTo(cx, my); g.stroke();
    const dark = '#7a2436', tongue = '#ff8a9a';
    const fillMouth = (path, tongueY, tw = 40) => { g.fillStyle = dark; g.beginPath(); path(); g.fill(); g.save(); g.clip(); g.fillStyle = tongue; g.beginPath(); g.ellipse(cx, tongueY, tw, 30, 0, 0, TAU); g.fill(); g.restore(); g.lineWidth = 7; g.stroke(); };
    const omega = () => { g.beginPath(); g.moveTo(cx - 50, my - 6); g.quadraticCurveTo(cx - 25, my + 22, cx, my); g.quadraticCurveTo(cx + 25, my + 22, cx + 50, my - 6); g.stroke(); };
    switch (shape) {
      case 'smileOpen': fillMouth(() => { g.moveTo(cx - 46, my + 8); g.quadraticCurveTo(cx - 24, my + 22, cx, my + 6); g.quadraticCurveTo(cx + 24, my + 22, cx + 46, my + 8); g.quadraticCurveTo(cx + 40, my + 92, cx, my + 96); g.quadraticCurveTo(cx - 40, my + 92, cx - 46, my + 8); }, my + 86, 34); break;
      case 'open': fillMouth(() => { g.moveTo(cx - 52, my + 4); g.quadraticCurveTo(cx, my + 16, cx + 52, my + 4); g.quadraticCurveTo(cx + 46, my + 96, cx, my + 98); g.quadraticCurveTo(cx - 46, my + 96, cx - 52, my + 4); }, my + 86); break;
      case 'bigopen': case 'laugh': fillMouth(() => { g.moveTo(cx - 68, my); g.quadraticCurveTo(cx, my + 16, cx + 68, my); g.quadraticCurveTo(cx + 60, my + 130, cx, my + 134); g.quadraticCurveTo(cx - 60, my + 130, cx - 68, my); }, my + 114); break;
      case 'o': fillMouth(() => { g.ellipse(cx, my + 38, 28, 36, 0, 0, TAU); }, my + 62); break;
      case 'chew1': omega(); break;
      case 'chew2': fillMouth(() => { g.moveTo(cx - 36, my + 6); g.quadraticCurveTo(cx, my + 18, cx + 36, my + 6); g.quadraticCurveTo(cx + 30, my + 46, cx, my + 48); g.quadraticCurveTo(cx - 30, my + 46, cx - 36, my + 6); }, my + 46); break;
      case 'sad': g.beginPath(); g.moveTo(cx - 44, my + 46); g.quadraticCurveTo(cx, my + 2, cx + 44, my + 46); g.stroke(); break;
      case 'angry': g.beginPath(); g.moveTo(cx - 48, my + 34); g.lineTo(cx - 24, my + 22); g.lineTo(cx, my + 34); g.lineTo(cx + 24, my + 22); g.lineTo(cx + 48, my + 34); g.stroke(); break;
      case 'flat': g.beginPath(); g.moveTo(cx - 36, my + 26); g.lineTo(cx + 36, my + 26); g.stroke(); break;
      case 'sour': g.beginPath(); g.moveTo(cx - 40, my + 24); g.bezierCurveTo(cx - 20, my, cx - 10, my + 48, cx, my + 22); g.bezierCurveTo(cx + 10, my, cx + 20, my + 48, cx + 40, my + 24); g.stroke(); break;
      case 'tongue': omega(); g.fillStyle = tongue; g.beginPath(); g.ellipse(cx + 8, my + 34, 22, 28, 0.2, 0, TAU); g.fill(); g.lineWidth = 5; g.stroke(); break;
      case 'wavy': g.beginPath(); g.moveTo(cx - 50, my + 24); for (let i = 0; i <= 4; i++) g.quadraticCurveTo(cx - 50 + i * 25 + 12, my + (i % 2 ? 10 : 38), cx - 50 + (i + 1) * 25, my + 24); g.stroke(); break;
      case 'sleep': g.fillStyle = dark; g.beginPath(); g.ellipse(cx, my + 26, 14, 16, 0, 0, TAU); g.fill(); break;
      case 'kiss': g.fillStyle = '#ff5f86'; g.beginPath(); g.ellipse(cx, my + 26, 16, 20, 0, 0, TAU); g.fill(); g.stroke(); break;
      default: omega();
    }
    if (cf.whiskers) {
      g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 3;
      [-1, 1].forEach(s => [-14, 6, 26].forEach((dy, i) => { g.beginPath(); g.moveTo(cx + s * 140, my - 30 + dy); g.lineTo(cx + s * 250, my - 46 + dy + i * 16); g.stroke(); }));
    }
    t.needsUpdate = true;
  }

  // ---------- outfits ----------
  setOutfit(outfit, data) {
    this.outfit = { ...outfit };
    [this.hatG, this.glassG, this.neckG, this.shirtG].forEach(g => { while (g.children.length) g.remove(g.children[0]); });
    const std = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.6, ...o });
    const hat = outfit.hat;
    if (hat === 'doppi') {
      const tex = canvasTex(256, 64); const g = tex.g; g.fillStyle = '#141414'; g.fillRect(0, 0, 256, 64);
      g.fillStyle = '#f4f1ea'; for (let i = 0; i < 4; i++) { g.save(); g.translate(32 + i * 64, 34); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, 18 * s); g.quadraticCurveTo(16 * s, 6 * s, 4 * s, -16 * s); g.quadraticCurveTo(-8 * s, 0, 0, 18 * s); g.fill(); } g.restore(); }
      tex.t.wrapS = THREE.RepeatWrapping;
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.4, 0.24, 4, 1, true), std('#fff', { map: tex.t, side: THREE.DoubleSide })); m.rotation.y = Math.PI / 4; m.position.y = 0.02;
      const top = new THREE.Mesh(new THREE.ConeGeometry(0.33, 0.08, 4), std('#141414')); top.rotation.y = Math.PI / 4; top.position.y = 0.18;
      this.hatG.add(m, top); this.hatG.rotation.x = -0.12;
    } else if (hat === 'party') {
      const tex = canvasTex(128, 128); ['#ff5f86', '#ffd34d', '#5fc6ff', '#7de07a'].forEach((col, i) => { tex.g.fillStyle = col; tex.g.fillRect(0, i * 32, 128, 32); });
      const m = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.46, 32), std('#fff', { map: tex.t })); m.position.y = 0.2;
      const pom = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), std('#fff')); pom.position.y = 0.45;
      this.hatG.add(m, pom); this.hatG.rotation.z = 0.25;
    } else if (hat === 'crown') {
      const pts = []; for (let i = 0; i <= 10; i++) pts.push(new THREE.Vector2(0.27, i / 10 * 0.2));
      const shape = new THREE.Shape(); const n = 5;
      const geo = new THREE.CylinderGeometry(0.28, 0.3, 0.2, 40, 1, true);
      const pos = geo.attributes.position; for (let i = 0; i < pos.count; i++) { if (pos.getY(i) > 0) { const a = Math.atan2(pos.getZ(i), pos.getX(i)); pos.setY(i, 0.1 + 0.1 * Math.abs(Math.cos(a * n / 2 * 2))); } }
      geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, std('#ffcc33', { metalness: 1, roughness: 0.25, side: THREE.DoubleSide })); m.position.y = 0.05;
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.05), std('#ff3d6e', { roughness: 0.1, clearcoat: 1 })); gem.position.set(0, 0.06, 0.29);
      this.hatG.add(m, gem); void pts; void shape;
    } else if (hat === 'beanie') {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.46, 40, 20, 0, TAU, 0, Math.PI / 2), std('#e85a6a', { roughness: 0.9, sheen: 1, sheenColor: new THREE.Color('#fff') })); m.scale.set(1.1, 0.8, 1.02); m.position.y = -0.12;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.06, 12, 48), std('#f7f0e6', { roughness: 0.9 })); rim.rotation.x = Math.PI / 2; rim.scale.set(1.1, 1.02, 1); rim.position.y = -0.1;
      const pom = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), std('#f7f0e6', { roughness: 1 })); pom.position.y = 0.26;
      this.hatG.add(m, rim, pom);
    } else if (hat === 'flower') {
      const g = new THREE.Group(); g.position.set(0.3, 0.02, 0.15);
      for (let i = 0; i < 6; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), std('#ff8fb5')); p.scale.set(1, 0.45, 1.6); const a = i / 6 * TAU; p.position.set(Math.cos(a) * 0.08, 0, Math.sin(a) * 0.08); p.rotation.y = -a; g.add(p); }
      const ctr = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), std('#ffd34d')); ctr.position.y = 0.02; g.add(ctr); g.rotation.set(1.1, 0, -0.3);
      this.hatG.add(g);
    } else if (hat === 'cap') {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.44, 40, 20, 0, TAU, 0, Math.PI / 2), std('#3d7be0')); m.scale.set(1.12, 0.62, 1.05); m.position.y = -0.1;
      const visor = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.025, 32, 1, false, -Math.PI / 2, Math.PI), std('#2b5fb8')); visor.position.set(0, -0.08, 0.34); visor.scale.set(1.2, 1, 1);
      this.hatG.add(m, visor);
    }
    const gl = outfit.glasses;
    if (gl !== 'none') {
      const col = gl === 'sun' ? '#222' : gl === 'heart' ? '#ff4f7b' : '#7a4a6b';
      const lensMat = gl === 'sun' ? std('#1b1b28', { roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.85 }) : gl === 'heart' ? std('#ff8fb0', { transparent: true, opacity: 0.45, roughness: 0.1 }) : std('#ffffff', { transparent: true, opacity: 0.2, roughness: 0.05 });
      [-1, 1].forEach(s => {
        let lens;
        if (gl === 'heart') {
          const hs = heartShape(0.11); lens = new THREE.Mesh(new THREE.ExtrudeGeometry(hs, { depth: 0.02, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.01, bevelSegments: 2 }), std(col)); lens.position.set(0.21 * s, -0.05, 0.03);
        } else {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.018, 10, 32), std(col)); ring.position.set(0.21 * s, 0, 0.03); this.glassG.add(ring);
          lens = new THREE.Mesh(new THREE.CircleGeometry(0.125, 32), lensMat); lens.position.set(0.21 * s, 0, 0.035);
        }
        this.glassG.add(lens);
      });
      const bridge = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.015, 8, 16, Math.PI), std(col)); bridge.position.set(0, 0.02, 0.04); this.glassG.add(bridge);
    }
    if (hat === 'leaf') {
      const lm = std('#6cc93a', { roughness: 0.5, side: THREE.DoubleSide });
      [[0.0, 0.5], [0.09, -0.2], [-0.07, 1.1]].forEach(([x, r]) => { const l = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 10), lm); l.scale.set(0.55, 1.4, 0.15); l.position.set(0.3 + x, 0.02, 0.1); l.rotation.set(0.3, 0, r - 0.4); this.hatG.add(l); });
    }
    const nk = outfit.neck;
    if (nk === 'bigbow') {
      this.neckG.position.set(0, 0.95, 0);
      const m = std('#ff9ab8', { roughness: 0.45, sheen: 1, sheenColor: new THREE.Color('#fff') });
      const col = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.035, 10, 40), m); col.rotation.x = Math.PI / 2; this.neckG.add(col);
      const bow = new THREE.Group(); bow.position.set(0, -0.12, 0.36); bow.scale.setScalar(1.5);
      [-1, 1].forEach(s => { const loop = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.022, 10, 24), m); loop.scale.set(1.35, 0.95, 0.35); loop.position.x = s * 0.095; loop.rotation.z = s * 0.25; bow.add(loop); const rib = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.2, 0.02), m); rib.position.set(s * 0.06, -0.14, 0); rib.rotation.z = s * 0.35; bow.add(rib); });
      const k = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), m); bow.add(k); this.neckG.add(bow);
    } else if (nk === 'bandana') {
      this.neckG.position.set(0, 0.95, 0);
      const m = std('#7cc93a', { roughness: 0.8, side: THREE.DoubleSide });
      const col = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.045, 10, 40), m); col.rotation.x = Math.PI / 2; col.scale.set(1.04, 1, 1); this.neckG.add(col);
      const tri = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.26, 3), m); tri.rotation.set(Math.PI + 0.25, 0, 0); tri.scale.set(1.4, 1, 0.25); tri.position.set(0, -0.12, 0.27); this.neckG.add(tri);
      const knot = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), m); knot.position.set(0.25, 0, 0.18); this.neckG.add(knot);
      [-0.4, 0.4].forEach(r => { const e = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 3), m); e.position.set(0.3, -0.02, 0.2); e.rotation.z = -1.2 + r; e.scale.z = 0.3; this.neckG.add(e); });
    } else if (nk === 'bow') {
      const m = std('#e8414f'); [-1, 1].forEach(s => { const c = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.15, 16), m); c.rotation.z = s * Math.PI / 2; c.position.x = s * 0.075; c.scale.set(1, 1, 0.5); this.neckG.add(c); });
      const k = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 10), m); this.neckG.add(k); this.neckG.position.z = 0.33; this.neckG.position.y = 0.95;
    } else if (nk === 'scarf') {
      this.neckG.position.set(0, 0.97, 0);
      const m = std('#ffb02e', { roughness: 0.95, sheen: 1, sheenColor: new THREE.Color('#fff') });
      const t = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.08, 14, 40), m); t.rotation.x = Math.PI / 2; t.scale.set(1.05, 1, 1); this.neckG.add(t);
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.32, 0.05), m); tail.position.set(0.14, -0.17, 0.3); tail.rotation.z = 0.15; this.neckG.add(tail);
    } else if (nk === 'bell') {
      this.neckG.position.set(0, 0.97, 0);
      const t = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.04, 10, 40), std('#2fb8b0', { roughness: 0.5 })); t.rotation.x = Math.PI / 2; t.scale.set(1.02, 1, 1); this.neckG.add(t);
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 18, 14), std('#ffcc33', { metalness: 1, roughness: 0.22 })); b.position.set(0, -0.07, 0.31); this.neckG.add(b);
      const slit = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.012, 0.02), std('#7a5200')); slit.position.set(0, -0.09, 0.375); this.neckG.add(slit);
    }
    const sh = outfit.shirt;
    if (sh !== 'none' && data) {
      const it = data.find(i => i.id === sh) || {};
      let mat;
      if (it.atlas || it.dots) {
        const tex = canvasTex(256, 256); const g = tex.g; g.fillStyle = it.color; g.fillRect(0, 0, 256, 256);
        if (it.atlas) { const cols = ['#e83b5c', '#ffd34d', '#2fb8b0', '#ffffff']; for (let i = 0; i < 16; i++) { g.fillStyle = cols[i % 4]; g.beginPath(); for (let y = 0; y <= 256; y += 16) g.lineTo(i * 16 + Math.sin(y / 20 + i) * 6, y); for (let y = 256; y >= 0; y -= 16) g.lineTo(i * 16 + 7 + Math.sin(y / 20 + i) * 6, y); g.fill(); } }
        else { g.fillStyle = 'rgba(255,255,255,0.8)'; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.beginPath(); g.arc(x * 32 + (y % 2) * 16 + 8, y * 32 + 16, 6, 0, TAU); g.fill(); } }
        tex.t.wrapS = tex.t.wrapT = THREE.RepeatWrapping; tex.t.repeat.set(3, 2);
        mat = std('#fff', { map: tex.t, roughness: 0.85, sheen: 0.6, sheenColor: new THREE.Color('#fff'), side: THREE.DoubleSide });
      } else mat = std(it.color, { roughness: 0.85, sheen: 0.6, sheenColor: new THREE.Color('#fff'), side: THREE.DoubleSide });
      const torsoShirt = new THREE.Mesh(new THREE.SphereGeometry(0.447, 48, 24, 0, TAU, Math.PI * 0.2, Math.PI * (it.atlas ? 0.62 : 0.5)), mat);
      torsoShirt.scale.set(1, 1.05, 0.93); torsoShirt.position.y = 0.62; this.shirtG.add(torsoShirt);
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.255, 0.035, 10, 40), mat); collar.rotation.x = Math.PI / 2; collar.position.y = 0.98; this.shirtG.add(collar);
      this.arms.forEach(a => { const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.13, it.atlas ? 0.3 : 0.16, 20, 1, true), mat); sl.position.y = it.atlas ? -0.13 : -0.06; sl.userData.sleeve = true; a.children.filter(c => c.userData.sleeve).forEach(c => a.remove(c)); a.add(sl); });
      if (it.hood) { const hood = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.1, 14, 40, Math.PI * 1.3), mat); hood.position.set(0, 1.05, -0.2); hood.rotation.set(0.9, 0, Math.PI * 1.15); this.shirtG.add(hood); }
    } else this.arms.forEach(a => a.children.filter(c => c.userData.sleeve).forEach(c => a.remove(c)));
    [this.hatG, this.glassG, this.neckG, this.shirtG].forEach(g => g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.raycast = () => {}; } }));
  }

  setWet(w) { this.wet = w; this.shells.forEach(s => s.material.uniforms.uWet.value = w); const k = 1 - w * 0.25; [this.furMat, this.fur2Mat, this.limbMat, this.headMat, this.plainFur].forEach(m => { m.userData.base ||= m.color.clone(); m.color.copy(m.userData.base).multiplyScalar(k); }); }
  setDim(d) { this.shells.forEach(s => s.material.uniforms.uDim.value = d); }
  syncLights(lightDirView, sun, sky, ground) {
    this.shells.forEach(s => { const u = s.material.uniforms; u.uLight.value.copy(lightDirView); u.uSun.value.copy(sun); u.uSky.value.copy(sky); u.uGround.value.copy(ground); });
  }

  // ---------- behaviour API ----------
  say(key) { this.emit('say', key); }
  play(name, opts = {}) {
    const def = ACTIONS[name]; if (!def) return;
    if (opts.replace !== false) this.actions = this.actions.filter(a => a.def.layer !== def.layer);
    this.actions.push({ name, def, t: 0, dur: (opts.dur || def.dur) * (this.mood === 'tired' ? 1.3 : 1), opts });
    if (def.sound) this.emit('sound', def.sound);
  }
  busy(layer = 'body') { return this.actions.some(a => a.def.layer === layer && !a.def.loop); }
  stopAll() { this.actions = []; }
  stop(name) { this.actions = this.actions.filter(a => a.name !== name); }
  has(name) { return this.actions.some(a => a.name === name); }

  walkTo(x, z, onArrive, speed = 1.3) {
    this.walk = { x, z, onArrive, speed: speed * (this.mood === 'tired' || this.mood === 'sleepy' ? 0.6 : this.mood === 'excited' || this.mood === 'happy' ? 1.2 : 1) };
  }
  setFacing(a) { this.facing = a; }
  lookAt(v) { this.lookTarget.copy(v); this.lookTimer = 1.2; }

  // ---------- update ----------
  update(dt, camera) {
    this.time += dt;
    const P = this.target, t = this.time;
    Object.assign(P, this.defaultPose());
    const mood = this.mood;
    const breath = Math.sin(t * 2.4);
    P.squash = 1 + breath * 0.012; P.bodyY = 0;
    P.tailAmp = 0.35; P.tailSpeed = 2.2;
    // posture
    if (this.posture === 'sit') { P.sitAmt = 1; }
    // mood layer
    switch (mood) {
      case 'happy': P.mouth = 'smileOpen'; P.brow = 'up'; P.bodyY = Math.max(0, Math.sin(t * 5)) * 0.03; P.tailAmp = 0.6; P.tailSpeed = 5; break;
      case 'excited': P.mouth = 'open'; P.brow = 'up'; P.bodyY = Math.abs(Math.sin(t * 7)) * 0.07; P.armL = P.armR = 1.2 + Math.sin(t * 9) * 0.4; P.tailAmp = 0.8; P.tailSpeed = 8; break;
      case 'sad': P.mouth = 'sad'; P.brow = 'sad'; P.headX = 0.32; P.earL = P.earR = 0.7; P.tailAmp = 0.08; P.tailSpeed = 1; P.tears = Math.max(0, Math.sin(t * 0.7)) * 0.9; P.lookY = -0.6; P.blush = 0.1; break;
      case 'angry': P.mouth = 'angry'; P.brow = 'angry'; P.armL = P.armR = 0.5; P.armLx = P.armRx = -1.25; P.turn = Math.sin(t * 0.4) > 0.4 ? -0.7 : 0; P.legL = Math.max(0, Math.sin(t * 3)) * -0.4 * (Math.sin(t * 0.4) > 0.4 ? 1 : 0); P.blush = 0.6; P.tailSpeed = 6; P.tailAmp = 0.5; P.earL = P.earR = 0.5; break;
      case 'tired': P.lid = 0.45; P.mouth = 'flat'; P.brow = 'sad'; P.headX = 0.18; P.earL = P.earR = 0.4; P.tailAmp = 0.1; break;
      case 'sleepy': P.lid = 0.55 + Math.max(0, Math.sin(t * 0.9)) * 0.4; P.headX = 0.15 + Math.max(0, Math.sin(t * 0.9)) * 0.2; P.mouth = 'flat'; P.tailAmp = 0.08; break;
      case 'missing': P.mouth = 'smile'; P.brow = 'worried'; P.armL = P.armR = 0.9; P.armLx = P.armRx = -1.4; P.headZ = 0.15; P.turn = 0.35; P.lookX = 0.8; P.blush = 0.7; break;
      case 'lonely': P.mouth = 'flat'; P.brow = 'worried'; P.sitAmt = 1; P.headY = Math.sin(t * 0.6) * 0.5; P.lookX = Math.sin(t * 0.6); P.earL = P.earR = 0.3; break;
      case 'love': P.mouth = 'smile'; P.brow = 'up'; P.blush = 1; P.headZ = Math.sin(t * 1.5) * 0.15; P.sway = Math.sin(t * 1.5) * 0.05; P.armL = P.armR = 0.6; P.armLx = P.armRx = -0.9; break;
      case 'bored': P.mouth = 'flat'; P.brow = 'neutral'; P.lid = 0.3; P.headZ = 0.25; P.lookY = 0.5; P.lookX = -0.4; P.tailAmp = 0.15; break;
      case 'shy': P.mouth = 'smile'; P.brow = 'worried'; P.blush = 1; P.headX = 0.25; P.lookY = -0.5; P.lookX = 0.4; P.armL = P.armR = 0.35; P.armLx = P.armRx = -0.8; P.sway = Math.sin(t * 2) * 0.04; break;
      case 'worried': P.mouth = 'wavy'; P.brow = 'worried'; P.lookX = Math.sin(t * 1.7) * 0.8; P.headY = Math.sin(t * 1.7) * 0.2; P.armLx = P.armRx = -0.7; P.armL = P.armR = 0.5; break;
    }
    // pointer look / idle look
    if (this.lookTimer > 0) {
      this.lookTimer -= dt;
      const headW = new THREE.Vector3(); this.neck.getWorldPosition(headW); headW.y += 0.45;
      const d = this.lookTarget.clone().sub(headW);
      const inv = this.root.rotation.y + this.torso.rotation.y;
      const lx = Math.atan2(d.x, d.z) - inv, ly = Math.atan2(d.y, Math.hypot(d.x, d.z));
      P.headY = clamp(lx * 0.55, -0.6, 0.6); P.headX = clamp(-ly * 0.4, -0.35, 0.35);
      P.lookX = clamp(lx * 1.4, -1, 1); P.lookY = clamp(ly * 1.6, -1, 1);
    } else if (!this.walk) {
      if (Math.sin(t * 0.37) > 0.92) { P.lookX = Math.sin(t * 0.9); P.headY += Math.sin(t * 0.9) * 0.2; }
    }
    // walking
    if (this.walk) {
      const w = this.walk; const dx = w.x - this.root.position.x, dz = w.z - this.root.position.z; const dist = Math.hypot(dx, dz);
      if (dist < 0.05) { this.walk = null; this.facingTarget = 0; w.onArrive && w.onArrive(); }
      else {
        const sp = w.speed;
        const want = Math.atan2(dx, dz);
        this.root.rotation.y = angleDamp(this.root.rotation.y, want, 10, dt);
        const step = Math.min(dist, sp * dt);
        this.root.position.x += dx / dist * step; this.root.position.z += dz / dist * step;
        const ph = t * 9 * sp;
        P.legL = Math.sin(ph) * 0.6; P.legR = -Math.sin(ph) * 0.6; P.armLx = -Math.sin(ph) * 0.5; P.armRx = Math.sin(ph) * 0.5;
        P.bodyY = Math.abs(Math.sin(ph)) * 0.06; P.sway = Math.sin(ph) * 0.06; P.sitAmt = 0;
      }
    } else if (this.facingTarget !== undefined) {
      this.root.rotation.y = angleDamp(this.root.rotation.y, this.facingTarget, 6, dt);
    }
    // needs hints (set by game)
    if (this.need === 'hungry' && !this.actions.length && Math.sin(t * 0.8) > 0.6) { P.armLx = P.armRx = -0.8; P.armL = P.armR = 0.2; P.brow = 'worried'; P.headX = 0.2; }
    if (this.need === 'dirty' && !this.actions.length && Math.sin(t * 1.1) > 0.7) { P.armR = 2.2; P.armRx = -0.6 + Math.sin(t * 22) * 0.15; P.headZ = -0.2; P.mouth = 'wavy'; }
    // actions overlay
    for (const a of this.actions) {
      a.t += dt; if (a.def.stand) P.sitAmt = 0;
      const k = a.def.loop ? (a.t % a.dur) / a.dur : Math.min(1, a.t / a.dur);
      a.def.update(P, k, a.t, this, a);
    }
    this.actions = this.actions.filter(a => { if (!a.def.loop && a.t >= a.dur) { a.def.end && a.def.end(this, a); a.opts.onEnd && a.opts.onEnd(); return false; } return true; });
    // blink
    this.blinkT -= dt;
    let blink = 0;
    if (this.blinkT < 0) { blink = 1; if (this.blinkT < -0.14) this.blinkT = rand(1.8, 4.5) * (mood === 'sleepy' ? 0.5 : 1); }
    // ears twitch
    this.earT -= dt; let twitch = 0; if (this.earT < 0) { twitch = Math.sin(-this.earT * 40) * 0.25; if (this.earT < -0.25) this.earT = rand(2, 6); }

    // ---- smooth & apply ----
    const S = this.pose, k = 14;
    for (const key in P) if (typeof P[key] === 'number') S[key] = damp(S[key], P[key], key.startsWith('look') ? 18 : k, dt);
    S.mouth = P.mouth; S.brow = P.brow;
    const sit = S.sitAmt;
    this.torso.position.y = S.bodyY - sit * 0.2;
    this.torso.scale.set(1 / Math.sqrt(S.squash), S.squash, 1 / Math.sqrt(S.squash));
    this.torso.rotation.set(S.lean, S.turn, S.sway);
    this.neck.rotation.set(S.headX, S.headY, S.headZ);
    this.arms[0].rotation.set(S.armLx, 0, -S.armL); this.arms[1].rotation.set(S.armRx, 0, S.armR);
    this.legs[0].rotation.set(S.legL - sit * 1.4, 0, -sit * 0.22); this.legs[1].rotation.set(S.legR - sit * 1.4, 0, sit * 0.22);
    this.legs.forEach(l => { l.position.y = 0.3 + sit * 0.05; });
    this.ears.forEach((e, i) => { const b = e.userData.base, s = i ? 1 : -1, v = (i ? S.earR : S.earL); e.rotation.set(b.x + v * 0.4, b.y, b.z + s * (-v * 0.8) + (i ? twitch : 0)); });
    this.tailSegs.forEach((seg, i) => { seg.rotation.z = Math.sin(t * S.tailSpeed - i * 0.6) * S.tailAmp * 0.3 + (this.cfg.tail === 'cat' ? 0.1 * sit : 0); seg.rotation.x = this.cfg.tail === 'dog' ? -0.15 : -0.16 - (i > 3 ? 0.12 : 0); });
    if (this.tailRoot) { this.tailRoot.rotation.set(-1.25 + sit * 0.35, 0, Math.sin(t * S.tailSpeed) * S.tailAmp * 0.2 + sit * 1.15); this.tailRoot.position.set(sit * -0.12, 0.3 - sit * 0.06, -0.3); }
    // eyes
    const lidBase = clamp(Math.max(S.lid, blink), 0, 1);
    this.eyes.forEach((e, i) => {
      let l = lidBase; const ov = i ? S.lidR : S.lidL; if (ov >= 0) l = ov;
      let o = (1 - l) * (1 - S.lowLid * 0.45);
      const closed = o < 0.28;
      e.lid.visible = !closed; e.low.visible = closed;
      e.lid.scale.set(1, Math.max(0.15, o), 1);
      const happy = S.lowLid > 0.3 || ['laugh', 'smileOpen', 'open', 'tongue', 'bigopen'].includes(S.mouth);
      e.low.rotation.z = happy ? 0 : Math.PI; e.low.position.y = happy ? -0.02 : 0.02;
      e.irisG.position.set(clamp(S.lookX, -1, 1) * 0.03, clamp(S.lookY, -1, 1) * 0.03, 0);
    });
    // cheeks chew puff
    this.cheeks.forEach(c => { const s = 1 + S.cheek * 0.35; c.scale.set(s, 0.85 * s, 0.7 * s); });
    if (this.beakLow) this.beakLow.rotation.x = ['open', 'bigopen', 'laugh', 'chew2', 'o'].includes(S.mouth) ? 0.5 : 0;
    // redraw face when changed
    const fk = S.mouth + '|' + S.brow + '|' + S.blush.toFixed(1) + '|' + S.tears.toFixed(1);
    if (fk !== this.faceKey) { const [m0, b0] = this.faceKey.split('|'); this.faceKey = fk; if (m0 !== S.mouth) this.drawMuzzle(S.mouth); this.drawHead(); void b0; }
    this.blob.scale.setScalar(1 - Math.min(0.4, this.torso.position.y * 1.5));
  }
}

function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function texFrom(c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
function hexA(hex, a) { const c = new THREE.Color(hex); return `rgba(${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)},${a})`; }
function lighten(hex, a) { return '#' + new THREE.Color(hex).lerp(new THREE.Color('#fff'), a).getHexString(); }
function darken(hex, a) { return '#' + new THREE.Color(hex).lerp(new THREE.Color('#000'), a).getHexString(); }
function taperStroke(g, x, y0, y1, w) { g.beginPath(); g.moveTo(x - w, y0); g.quadraticCurveTo(x + w * 0.8, (y0 + y1) / 2, x, y1); g.quadraticCurveTo(x - w * 0.4, (y0 + y1) / 2, x + w, y0); g.closePath(); g.fill(); }
function angleDamp(a, b, k, dt) { let d = ((b - a + Math.PI) % TAU + TAU) % TAU - Math.PI; return a + d * (1 - Math.exp(-k * dt)); }
function shade(hex, amt) { const c = new THREE.Color(hex); c.lerp(new THREE.Color(amt < 0 ? '#000' : '#fff'), Math.abs(amt)); return '#' + c.getHexString(); }
function heartShape(s) { const h = new THREE.Shape(); h.moveTo(0, -s * 0.9); h.bezierCurveTo(-s * 1.4, -s * 0.1, -s * 0.9, s * 1.1, 0, s * 0.45); h.bezierCurveTo(s * 0.9, s * 1.1, s * 1.4, -s * 0.1, 0, -s * 0.9); return h; }
let _blob;
function blobTex() { if (_blob) return _blob; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, 'rgba(40,20,20,0.75)'); gr.addColorStop(1, 'rgba(40,20,20,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); _blob = new THREE.CanvasTexture(c); return _blob; }
export { heartShape };

// ---------- Actions ----------
// update(P, k 0..1, t seconds, pet, action)
const env = (k, a = 0.15, b = 0.85) => k < a ? k / a : k > b ? (1 - k) / (1 - b) : 1;
export const ACTIONS = {
  happyTap: { layer: 'body', dur: 0.9, sound: 'happy', update(P, k) { const e = env(k); P.mouth = 'open'; P.brow = 'up'; P.lid = 0; P.lowLid = 0.7 * e; P.bodyY = Math.sin(k * Math.PI) * 0.18; P.squash = 1 + Math.sin(k * TAU * 2) * 0.06; P.armL = P.armR = 0.3 + e * 1.6; P.blush = 0.8; } },
  rub: { layer: 'body', dur: 1.2, loop: true, sound: 'purr', update(P, k, t) { P.lid = 0.95; P.mouth = 'smile'; P.blush = 0.9; P.headZ = Math.sin(t * 3) * 0.18; P.headX = -0.1; P.tailAmp = 0.7; P.tailSpeed = 3; P.earL = P.earR = 0.25; } },
  laugh: { layer: 'body', dur: 1.6, sound: 'laugh', update(P, k, t) { P.mouth = 'laugh'; P.lid = 0.85; P.brow = 'up'; P.bodyY = Math.abs(Math.sin(t * 14)) * 0.04 * env(k); P.squash = 1 + Math.sin(t * 28) * 0.03; P.armL = P.armR = 0.4; P.armLx = P.armRx = -1.2; P.lean = -0.1; P.blush = 1; P.headX = -0.2; } },
  earTwitch: { layer: 'ear', dur: 0.6, update(P, k, t) { P.earL = Math.sin(t * 40) * 0.5 * (1 - k); P.earR = P.earL * 0.6; P.lidL = 0.6 * env(k); } },
  sneeze: { layer: 'body', dur: 1.4, update(P, k, t, pet, a) {
    if (k < 0.55) { P.lid = k * 1.4; P.mouth = 'o'; P.headX = -0.35 * (k / 0.55); P.brow = 'up'; P.lean = -0.12 * (k / 0.55); }
    else { if (!a.done) { a.done = true; pet.emit('sound', 'sneeze'); pet.emit('fx', 'sneeze'); } P.lid = 1; P.mouth = 'bigopen'; P.headX = 0.35; P.lean = 0.2; P.squash = 0.9; P.earL = P.earR = -0.4; }
  } },
  hug: { layer: 'body', dur: 2.2, sound: 'love', update(P, k) { const e = env(k, 0.2, 0.8); P.armL = P.armR = 1.1 * e; P.armLx = P.armRx = -1.45 * e; P.lid = 0.9 * e; P.mouth = 'smile'; P.blush = 1; P.headZ = 0.2 * e; P.squash = 1 - 0.05 * e; P.sway = Math.sin(k * TAU * 2) * 0.05; } },
  annoyed: { stand: true, layer: 'body', dur: 1.6, sound: 'annoyed', update(P, k, t) { P.brow = 'angry'; P.mouth = 'angry'; P.turn = -0.8 * env(k); P.armL = P.armR = 0.5; P.armLx = P.armRx = -1.25; P.legL = Math.max(0, Math.sin(t * 16)) * -0.5; P.blush = 0.8; P.earL = P.earR = 0.6; } },
  wave: { layer: 'body', dur: 1.6, sound: 'meow', update(P, k, t) { P.armR = 2.6 * env(k); P.armRx = -0.2 + Math.sin(t * 14) * 0.25 * env(k); P.mouth = 'open'; P.brow = 'up'; P.headZ = -0.12; } },
  dance: { stand: true, layer: 'body', dur: 1, loop: true, update(P, k, t) { const b = Math.sin(t * 8.2); P.bodyY = Math.abs(b) * 0.1; P.sway = b * 0.16; P.headZ = -b * 0.2; P.armL = 1.4 + Math.sin(t * 8.2) * 0.8; P.armR = 1.4 - Math.sin(t * 8.2) * 0.8; P.legL = Math.max(0, b) * -0.5; P.legR = Math.max(0, -b) * -0.5; P.mouth = 'open'; P.lid = 0; P.lowLid = 0.5; P.brow = 'up'; P.tailAmp = 0.9; P.tailSpeed = 8.2; P.turn = Math.sin(t * 2.05) * 0.4; } },
  jump: { stand: true, layer: 'body', dur: 0.8, sound: 'jump', update(P, k) { P.bodyY = Math.sin(k * Math.PI) * 0.55; P.squash = k < 0.15 ? 0.85 : k > 0.9 ? 0.88 : 1.08; P.armL = P.armR = 2.4 * Math.sin(k * Math.PI); P.mouth = 'open'; P.brow = 'up'; P.legL = P.legR = -0.4 * Math.sin(k * Math.PI); } },
  celebrate: { stand: true, layer: 'body', dur: 2, sound: 'yay', update(P, k, t) { P.bodyY = Math.abs(Math.sin(t * 7)) * 0.3 * env(k); P.armL = P.armR = 2.5; P.armLx = P.armRx = Math.sin(t * 14) * 0.2; P.mouth = 'laugh'; P.lid = 0.85; P.brow = 'up'; P.blush = 1; P.turn = Math.sin(t * 3) * 0.3; } },
  yawn: { layer: 'body', dur: 2.2, sound: 'yawn', update(P, k) { const e = env(k, 0.3, 0.7); P.mouth = e > 0.4 ? 'bigopen' : 'o'; P.lid = 0.3 + e * 0.65; P.headX = -0.35 * e; P.armL = P.armR = 2.3 * e; P.armLx = P.armRx = 0.3 * e; P.squash = 1 + e * 0.06; P.brow = 'sad'; } },
  rubEyes: { layer: 'body', dur: 1.6, update(P, k, t) { P.armL = P.armR = 0.9; P.armLx = P.armRx = -2.2; P.lid = 1; P.mouth = 'flat'; P.headX = 0.1 + Math.sin(t * 10) * 0.05; } },
  cry: { layer: 'body', dur: 2.4, sound: 'cry', update(P, k, t) { P.mouth = 'wavy'; P.brow = 'sad'; P.tears = 1; P.lid = 0.6; P.headX = 0.3; P.squash = 1 + Math.sin(t * 16) * 0.015; P.armL = P.armR = 0.9; P.armLx = P.armRx = -2.1; P.earL = P.earR = 0.8; } },
  eatOpen: { layer: 'face', dur: 1, loop: true, update(P) { P.mouth = 'bigopen'; P.brow = 'up'; P.lid = 0; P.headX = -0.1; P.armL = P.armR = 0.8; P.armLx = P.armRx = -0.9; } },
  chew: { layer: 'face', dur: 1.6, sound: 'chew', update(P, k, t) { P.mouth = Math.sin(t * 13) > 0 ? 'chew1' : 'chew2'; P.cheek = 0.6 + Math.sin(t * 13) * 0.4; P.lid = 0.25; P.lowLid = 0.5; P.blush = 0.7; P.headZ = Math.sin(t * 6.5) * 0.06; } },
  swallow: { layer: 'face', dur: 0.5, sound: 'gulp', update(P, k) { P.mouth = 'flat'; P.headX = -0.15 * Math.sin(k * Math.PI); P.squash = 1 + Math.sin(k * Math.PI) * 0.04; P.lid = 0.3; } },
  drink: { layer: 'face', dur: 1.6, sound: 'drink', update(P, k, t) { P.mouth = 'o'; P.headX = -0.35; P.lid = 0.6; P.cheek = 0.3 + Math.sin(t * 10) * 0.2; P.armL = P.armR = 0.9; P.armLx = P.armRx = -1.4; } },
  reactYum: { layer: 'body', dur: 1.3, sound: 'yum', update(P, k, t) { P.mouth = 'tongue'; P.lid = 0.85; P.blush = 1; P.headZ = Math.sin(t * 8) * 0.15; P.armL = P.armR = 0.4; P.armLx = P.armRx = -1.1; P.bodyY = Math.abs(Math.sin(t * 8)) * 0.04; } },
  reactSour: { layer: 'body', dur: 1.6, sound: 'sour', update(P, k, t) { P.mouth = 'sour'; P.lid = 1; P.brow = 'angry'; P.squash = 0.93 + Math.sin(t * 30) * 0.01; P.headX = 0.1; P.earL = P.earR = -0.6; P.armL = P.armR = 0.15; P.blush = 0.3; } },
  reactSpicy: { layer: 'body', dur: 2, sound: 'spicy', update(P, k, t, pet, a) { if (!a.fx) { a.fx = 1; pet.emit('fx', 'fire'); } P.mouth = 'bigopen'; P.brow = 'up'; P.blush = 1; P.lid = 0; P.bodyY = Math.abs(Math.sin(t * 18)) * 0.08; P.armL = P.armR = 1.5 + Math.sin(t * 25) * 0.5; P.armLx = P.armRx = -1; P.tears = 0.8; } },
  reactCold: { layer: 'body', dur: 1.6, sound: 'brr', update(P, k, t) { P.mouth = 'wavy'; P.lid = 0.7; P.brow = 'worried'; P.sway = Math.sin(t * 50) * 0.03; P.armL = P.armR = 0.7; P.armLx = P.armRx = -1.7; P.earL = P.earR = 0.3; } },
  reactDrink: { layer: 'body', dur: 1.2, sound: 'ahh', update(P, k) { P.mouth = 'open'; P.lid = 0.8; P.brow = 'up'; P.headX = -0.2; P.lean = -0.08; P.blush = 0.6; P.squash = 1 + 0.04 * Math.sin(k * Math.PI); } },
  reactBig: { layer: 'body', dur: 2.2, sound: 'burp', update(P, k, t) { P.mouth = 'smile'; P.lid = 0.85; P.squash = 1 + 0.05 * env(k); P.armL = P.armR = 0.35; P.armLx = P.armRx = -0.7; P.lean = -0.1; P.blush = 0.8; P.headZ = Math.sin(t * 2) * 0.1; } },
  reactVeg: { layer: 'body', dur: 1.4, sound: 'yum', update(P, k, t) { P.mouth = 'chew1'; P.brow = 'neutral'; P.lid = 0.2; P.headY = Math.sin(t * 6) * 0.2; } },
  reactLove: { layer: 'body', dur: 2, sound: 'love', update(P, k, t, pet, a) { if (!a.fx) { a.fx = 1; pet.emit('fx', 'hearts'); } P.mouth = 'smile'; P.lid = 0.9; P.blush = 1; P.headZ = Math.sin(t * 4) * 0.2; P.armL = P.armR = 0.9; P.armLx = P.armRx = -1.3; P.bodyY = Math.abs(Math.sin(t * 4)) * 0.05; } },
  washGiggle: { layer: 'body', dur: 0.8, update(P, k, t) { P.lid = 0.9; P.mouth = 'laugh'; P.blush = 0.9; P.sway = Math.sin(t * 20) * 0.04; P.armL = P.armR = 0.6; } },
  showerFace: { layer: 'face', dur: 0.6, update(P) { P.lid = 1; P.mouth = 'wavy'; P.brow = 'worried'; P.earL = P.earR = 0.6; } },
  shake: { stand: true, layer: 'body', dur: 1.2, sound: 'shake', update(P, k, t) { P.turn = Math.sin(t * 40) * 0.25 * env(k); P.headY = Math.sin(t * 40 + 1) * 0.3 * env(k); P.lid = 1; P.mouth = 'flat'; P.earL = Math.sin(t * 40) * 0.6; P.earR = -P.earL; } },
  toilet: { layer: 'body', dur: 2.6, update(P, k, t) { P.sitAmt = 1; P.lid = 0.6; P.mouth = k < 0.6 ? 'wavy' : 'smile'; P.brow = k < 0.6 ? 'worried' : 'up'; P.blush = 0.9; P.armL = P.armR = 0.4; P.armLx = P.armRx = -1; } },
  sleep: { layer: 'body', dur: 3, loop: true, update(P, k, t) { P.lid = 1; P.mouth = 'sleep'; P.brow = 'neutral'; P.squash = 1 + Math.sin(t * 1.6) * 0.025; P.blush = 0.5; P.armL = P.armR = 0.2; P.earL = P.earR = 0.2; P.tailAmp = 0.05; } },
  peek: { layer: 'face', dur: 2, update(P, k) { P.lidL = 1; P.lidR = 0.35; P.brow = 'angry'; P.mouth = 'flat'; P.lookX = -0.6; } },
  hideBlanket: { layer: 'face', dur: 2.2, sound: 'annoyed', update(P, k) { P.lid = 1; P.brow = 'angry'; P.mouth = 'wavy'; } },
  kick: { stand: true, layer: 'body', dur: 0.7, sound: 'kick', update(P, k) { P.legR = -1.2 * Math.sin(k * Math.PI); P.armL = 1.2; P.armR = 0.8; P.mouth = 'open'; P.brow = 'up'; P.lean = 0.1 * Math.sin(k * Math.PI); } },
  watchTv: { layer: 'body', dur: 1, loop: true, update(P, k, t) { P.sitAmt = 1; P.lookX = -0.3; P.headY = -0.35; P.mouth = Math.sin(t * 0.7) > 0.8 ? 'laugh' : 'smile'; P.lid = 0.1; } },
  water: { stand: true, layer: 'body', dur: 1.2, update(P, k, t) { P.armR = 1.2; P.armRx = -1.3; P.armL = 0.6; P.armLx = -1.3; P.headX = 0.3; P.mouth = 'smile'; P.lid = 0.3; } },
  scared: { stand: true, layer: 'body', dur: 1, update(P, k) { P.mouth = 'o'; P.brow = 'up'; P.lid = 0; P.bodyY = Math.sin(k * Math.PI) * 0.2; P.earL = P.earR = -0.6; P.armL = P.armR = 2; } },
};
