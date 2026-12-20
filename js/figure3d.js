/* Hình người 3D (ma-nơ-canh) dựng từ dữ liệu tư thế trong trang-mau.html.
   Khớp gối và khuỷu vẫn tính bằng ik() của bộ vẽ gốc (figure.js); file này chỉ đưa các khớp lên 3D.
   Xuất ra window.Fig3D = { thumb(x, t), mount(el, x, opts) }. Không có WebGL thì app dùng hình SVG. */
import * as THREE from '../vendor/three.module.min.js';

const GROUND = 184; // G trong figure.js
const V = (a, b, c) => new THREE.Vector3(a, b, c);

/* ---------- 1. Khớp 2D (giống side()/front() trong figure.js) ---------- */
function joints2d(p) {
  if (p.s) { // nhìn từ trước
    const s = p.s, h = p.h, X = (v) => v && [2 * h[0] - v[0], v[1]];
    const leg = (q, f, k) => { const a = [h[0] + q * 8, h[1]]; let K = k, F = f; if (!K) { const l = Math.min(36, len(sub(f, a)) / 2 + .5); [K, F] = ik(a, f, l, l, q); } return { hip: a, knee: K, foot: F, t: q > 0 ? 90 : 90 }; };
    const arm = (q, hd, e) => { const a = [s[0] + q * 17, s[1]]; let E = e, H = hd; if (!E) [E, H] = ik(a, hd, 25, 24, q); return { sh: a, el: E, hand: H }; };
    const R = leg(1, p.fr, p.kr), Lg = leg(-1, p.fl || X(p.fr), p.kl || X(p.kr));
    const Ra = arm(1, p.hr, p.er), La = arm(-1, p.hl || X(p.hr), p.el || X(p.er));
    return { front: true, h, s, head: add(s, [0, -20]), c: add(add(h, sub(s, h), .5), [0, 0]), legs: [R, Lg], arms: [Ra, La], mirrorArm: !p.hl, mirrorLeg: !p.fl };
  }
  const h = p.h, s = add(h, pol(p.a, 44)), head = add(s, pol(p.a + (p.ha || 0), 18));
  const c = add(add(h, sub(s, h), .5), perp(unit(sub(h, s))), -(p.c || 0) * 2);
  const leg = (f, k, t) => { let K = k, F = f; if (!K) [K, F] = ik(h, f, 36, 36, 1); return { hip: h, knee: K, foot: F, t: t || 0 }; };
  const arm = (hd, e) => { let E = e, H = hd; if (!E) [E, H] = ik(s, hd, 25, 24, -1); return { sh: s, el: E, hand: H }; };
  const near = leg(p.f, p.k, p.t), far = p.f2 ? leg(p.f2, p.k2, p.t2) : near;
  const hand = p.hd || add(s, [0, 46]);
  const na = arm(hand, p.e), fa = p.h2 ? arm(p.h2, p.e2) : na;
  return { front: false, h, s, head, c, legs: [near, far], arms: [na, fa], mirrorArm: !p.h2, mirrorLeg: !p.f2, a: p.a, ha: p.ha || 0, bar: p.bar };
}

/* ---------- 2. Vật liệu ---------- */
const MAT = {
  skin: new THREE.MeshPhysicalMaterial({ color: 0xf2f2f4, roughness: 0.38, metalness: 0, clearcoat: 0.6, clearcoatRoughness: 0.35 }),
  far: new THREE.MeshPhysicalMaterial({ color: 0xc9c9ce, roughness: 0.42, clearcoat: 0.4 }),
  hot: new THREE.MeshStandardMaterial({ color: 0xff3b30, emissive: 0xff2010, emissiveIntensity: 0.9, roughness: 0.45 }),
  short: new THREE.MeshStandardMaterial({ color: 0x1b1b1f, roughness: 0.55, metalness: 0.1 }),
  iron: new THREE.MeshStandardMaterial({ color: 0x2a2a2e, roughness: 0.4, metalness: 0.6 }),
  steel: new THREE.MeshStandardMaterial({ color: 0xa9abb2, roughness: 0.25, metalness: 0.9 }),
  frame: new THREE.MeshStandardMaterial({ color: 0x3b3b41, roughness: 0.5, metalness: 0.5 }),
  pad: new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.7 }),
  mat: new THREE.MeshStandardMaterial({ color: 0x161618, roughness: 0.9 }),
  cable: new THREE.MeshStandardMaterial({ color: 0x101012, roughness: 0.6 })
};
const SPH = new THREE.SphereGeometry(1, 28, 20);
const CYL = new THREE.CylinderGeometry(1, 1, 1, 22, 1);
const HEX = new THREE.CylinderGeometry(1, 1, 1, 6, 1);
const BOX = new THREE.BoxGeometry(1, 1, 1);
const UP = V(0, 1, 0);

/* ---------- 3. Dựng cảnh cho một tư thế ---------- */
function buildPose(x, t) {
  const p = x.b ? lerp(x.a, x.b, t) : x.a, m = x.m || {}, g = x.g || [];
  const J = joints2d(p), grp = new THREE.Group();
  const cx = 100;
  const gearKinds = new Set(g.map((v) => v[0]));
  const handLat = gearKinds.has('bar') || gearKinds.has('grip') ? 23 : gearKinds.has('mine') ? 7 : 14;
  // 2D → 3D. Nhìn ngang: x → Z (hướng mặt), y → cao, bên → X. Nhìn trước: x → X, Z = 0.
  const P = (v, lat = 0, dz = 0) => J.front ? V(v[0] - cx, GROUND - v[1], dz) : V(lat, GROUND - v[1], v[0] - cx);
  let tall = false; // dụng cụ cao (thanh dẫn, cột) không tính vào khung hình
  const add3 = (mesh) => { mesh.castShadow = true; mesh.receiveShadow = true; mesh.userData.tall = tall; grp.add(mesh); return mesh; };
  const ball = (pos, r, mat, sx = 1, sy = 1, sz = 1) => { const o = add3(new THREE.Mesh(SPH, mat)); o.position.copy(pos); o.scale.set(r * sx, r * sy, r * sz); return o; };
  // đoạn thon: hình trụ hai đầu khác bán kính + hai khớp tròn
  const seg = (a, b, r1, r2, mat) => {
    const d = b.clone().sub(a), L = d.length() || 0.001;
    const geo = new THREE.CylinderGeometry(r2, r1, 1, 24, 1);
    const o = add3(new THREE.Mesh(geo, mat)); o.position.copy(a).addScaledVector(d, 0.5); o.scale.set(1, L, 1);
    o.quaternion.setFromUnitVectors(UP, d.normalize()); return o;
  };
  // khối cơ đỏ phát sáng, dán lên mặt trước/sau của một đoạn
  const muscle = (a, b, nrm, off, w, from = 0.2, to = 0.8, depth = 0.45) => {
    const d = b.clone().sub(a), L = d.length();
    const c = a.clone().addScaledVector(d, (from + to) / 2).addScaledVector(nrm, off);
    const o = add3(new THREE.Mesh(SPH, MAT.hot)); o.position.copy(c);
    const q = new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize()); o.quaternion.copy(q);
    o.scale.set(w, L * (to - from) / 2, w * depth); // dẹt theo hướng pháp tuyến
    // xoay để phần dẹt hướng theo pháp tuyến
    const localN = nrm.clone().applyQuaternion(q.clone().invert()); const ang = Math.atan2(localN.x, localN.z);
    o.rotateY(ang); return o;
  };
  // pháp tuyến "phía trước" của đoạn a→b (trong mặt phẳng hình 2D)
  const frontN = (a2, b2) => {
    if (J.front) return V(0, 0, 1);
    const d = unit(sub(b2, a2)); return V(0, -(-d[0]), d[1]).normalize(); // (dy, -dx) trên màn hình → 3D
  };

  // --- thân ---
  const spine = (tt) => { // điểm trên đường cong thân h → c → s
    const q = 1 - tt; return [0, 1].map((j) => q * q * J.h[j] + 2 * q * tt * J.c[j] + tt * tt * J.s[j]);
  };
  const tangent = (tt) => { const q = 1 - tt; return unit([0, 1].map((j) => 2 * q * (J.c[j] - J.h[j]) + 2 * tt * (J.s[j] - J.c[j]))); };
  // hướng mặt (nhìn ngang): tiếp tuyến thân (tx, ty) trên màn hình → mặt = (-ty, tx) → 3D (0, -tx, -ty)
  const tgM = tangent(0.6);
  const fN = J.front ? V(0, 0, 1) : V(0, -tgM[0], -tgM[1]).normalize();
  const up3At = (tt) => { const tg = tangent(tt); return J.front ? V(tg[0], -tg[1], 0).normalize() : V(0, -tg[1], tg[0]).normalize(); };
  // thân liền khối: ống có mặt cắt elip, to nhỏ theo dáng người (hông → eo → ngực → vai)
  const prof = (tt) => { // [nửa bề ngang, nửa bề sâu]
    const k = [[0, 13.6, 9.6], [0.2, 13.8, 10], [0.45, 12.6, 9.4], [0.72, 16.2, 10.8], [0.9, 16.8, 10.4], [1, 13, 8]];
    for (let i = 1; i < k.length; i++) if (tt <= k[i][0]) { const a = k[i - 1], b = k[i], u = (tt - a[0]) / (b[0] - a[0]), e = u * u * (3 - 2 * u); return [a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e]; }
    return [13, 8];
  };
  const tube = (t0, t1, grow, mat) => {
    const R = 18, S = 32, pos = [], idx = [];
    const ring = (tt) => { const c = P(spine(tt)), up = up3At(tt); let lat = J.front ? up.clone().cross(V(0, 0, 1)).normalize() : V(1, 0, 0); let dep = lat.clone().cross(up).normalize(); if (dep.dot(fN) < 0) dep.negate(); return { c, lat, dep, r: prof(tt) }; };
    for (let i = 0; i <= R; i++) {
      const tt = t0 + (t1 - t0) * i / R, g = ring(tt);
      // bo tròn hai đầu ống
      const cap = (x) => Math.sqrt(Math.max(0, 1 - x * x));
      const endF = t0 === 0 && i === 0 ? 0.55 : 1, endT = t1 === 1 && i === R ? 0.45 : 1;
      for (let j = 0; j < S; j++) { const a = j / S * Math.PI * 2, rx = (g.r[0] + grow) * endF * endT, rz = (g.r[1] + grow) * endF * endT; pos.push(...g.c.clone().addScaledVector(g.lat, Math.cos(a) * rx).addScaledVector(g.dep, Math.sin(a) * rz).toArray()); }
      void cap;
    }
    for (let i = 0; i < R; i++) for (let j = 0; j < S; j++) { const a = i * S + j, b = i * S + (j + 1) % S, c2 = a + S, d = b + S; idx.push(a, c2, b, b, c2, d); }
    // nắp hai đầu
    const capEnd = (i, flip) => { const ci = pos.length / 3, g = ring(i === 0 ? t0 : t1); pos.push(...g.c.toArray()); for (let j = 0; j < S; j++) { const a = i * S + j, b = i * S + (j + 1) % S; flip ? idx.push(ci, a, b) : idx.push(ci, b, a); } };
    capEnd(0, true); capEnd(R, false);
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    return add3(new THREE.Mesh(geo, mat));
  };
  tube(0, 1, 0, MAT.skin);
  tube(0, 0.24, 0.9, MAT.short); // quần đùi
  ball(P(spine(0.02)), 1, MAT.short).scale.set(14.4, 9, 10.4);
  const part = (tt) => { const pos = P(spine(tt)), up3 = up3At(tt), o = new THREE.Object3D(); o.quaternion.setFromUnitVectors(UP, up3); return { pos, up3, o }; };
  const pelvis = part(0.12), belly = part(0.48), chest = part(0.8);
  // cổ và đầu (đầu trứng, không mặt)
  const neckTop = P(J.head).lerp(chest.pos, 0.45);
  seg(P(J.s), neckTop, 5.2, 4.6, MAT.skin);
  const head = ball(P(J.head), 8.4, MAT.skin, 0.9, 1.18, 1.0);
  if (!J.front) { const hv = pol(J.a + J.ha, 1); head.quaternion.setFromUnitVectors(UP, V(0, -hv[1], hv[0]).normalize()); }
  // cơ trên thân
  const chestFront = chest.pos.clone(), bellyP = belly.pos.clone(), pelvP = pelvis.pos.clone();
  const lat = J.front ? V(1, 0, 0) : V(1, 0, 0);
  for (const q of [1, -1]) {
    if (m.chest) { const o = ball(chestFront.clone().addScaledVector(fN, 8.6).addScaledVector(lat, q * 7.5).addScaledVector(chest.up3, 2), 7.2, MAT.hot, 1, 0.8, 0.45); o.quaternion.copy(chest.o.quaternion); }
    if (m.back) { const o = ball(chestFront.clone().addScaledVector(fN, -8.4).addScaledVector(lat, q * 9).addScaledVector(chest.up3, -2), 7.5, MAT.hot, 0.9, 1.4, 0.45); o.quaternion.copy(chest.o.quaternion); }
    if (m.glute) { const o = ball(pelvP.clone().addScaledVector(fN, -7.8).addScaledVector(lat, q * 7), 7.2, MAT.hot, 1, 1, 0.55); o.quaternion.copy(pelvis.o.quaternion); }
    if (m.low) { const o = ball(bellyP.clone().addScaledVector(fN, -7.6).addScaledVector(lat, q * 4.5).addScaledVector(belly.up3, -3), 4.5, MAT.hot, 0.8, 1.6, 0.45); o.quaternion.copy(belly.o.quaternion); }
  }
  if (m.abs) { const o = ball(bellyP.clone().addScaledVector(fN, 7.6), 7.5, MAT.hot, 1, 1.45, 0.4); o.quaternion.copy(belly.o.quaternion); }

  // --- chân ---
  J.legs.forEach((L, i) => {
    const lt = J.front ? 0 : (i === 0 ? 9 : -9), far = !J.front && i === 1 && !J.mirrorLeg;
    const mm = i === 0 || J.mirrorLeg ? (i === 1 && m.leg2 ? m.leg2 : m) : (m.leg2 || {});
    const mat = far ? MAT.far : MAT.skin;
    const hip = P(L.hip, lt), knee = P(L.knee, lt), foot = P(L.foot, lt);
    seg(hip, knee, 9.2, 6.4, mat); ball(knee, 6.2, mat); seg(knee, foot, 6.2, 4.1, mat); ball(foot, 4.2, mat);
    // quần đùi
    seg(hip, hip.clone().lerp(knee, 0.42), 10.2, 9.1, MAT.short);
    // bàn chân
    const r = (L.t || 0) * Math.PI / 180, u2 = [Math.cos(r), Math.sin(r)];
    const fd = J.front ? V(0, 0, 1) : V(0, -u2[1], u2[0]);
    seg(foot.clone().addScaledVector(fd, -3), foot.clone().addScaledVector(fd, 13), 3.6, 2.9, mat);
    const nT = frontN(L.hip, L.knee), nS = frontN(L.knee, L.foot);
    if (mm.quad) muscle(hip, knee, nT, 6.2, 6.4, 0.25, 0.85, 0.5);
    if (mm.ham) muscle(hip, knee, nT.clone().negate(), 6.2, 6.4, 0.35, 0.85, 0.5);
    if (mm.calf) muscle(knee, foot, nS.clone().negate(), 4.4, 4.8, 0.12, 0.55, 0.55);
  });
  // --- tay ---
  J.arms.forEach((A, i) => {
    const lt = J.front ? 0 : (i === 0 ? 16 : -16), ht = J.front ? 0 : (i === 0 ? handLat : -handLat);
    const far = !J.front && i === 1 && !J.mirrorArm;
    const hotArm = i === 0 || J.mirrorArm || J.front;
    const mat = far ? MAT.far : MAT.skin;
    const sh = P(A.sh, lt), el = P(A.el, (lt + ht) / 2), hand = P(A.hand, ht);
    ball(sh, 7.4, m.delt && hotArm ? MAT.hot : mat);
    seg(sh, el, 6.6, 4.8, mat); ball(el, 4.8, mat); seg(el, hand, 4.7, 3.4, mat); ball(hand, 4.3, mat, 1, 1.15, 0.9);
    const nU = frontN(A.sh, A.el), nF = frontN(A.el, A.hand);
    if (hotArm && m.bi) muscle(sh, el, J.front ? V(0, 0, 1) : nU.clone().negate(), 4.6, 4.8, 0.3, 0.85, 0.55);
    if (hotArm && m.tri) muscle(sh, el, J.front ? V(0, 0, -1) : nU, 4.6, 4.8, 0.2, 0.85, 0.55);
    if (hotArm && m.fa) muscle(el, hand, nF, 3.6, 4, 0.1, 0.55, 0.6);
    A.h3 = hand;
  });
  const H1 = J.arms[0].h3, H2 = J.arms[1].h3, Hmid = H1.clone().lerp(H2, 0.5);

  // --- dụng cụ ---
  const box = (a, b, w, mat) => { // khối dài từ a đến b, bề ngang w (theo chiều bên), dày th
    const d = b.clone().sub(a), L = d.length();
    const o = add3(new THREE.Mesh(BOX, mat)); o.position.copy(a).addScaledVector(d, 0.5);
    o.quaternion.setFromUnitVectors(V(0, 0, 1), d.clone().normalize()); o.scale.set(w[0], w[1], L); return o;
  };
  const rod = (a, b, r, mat) => { const d = b.clone().sub(a), L = d.length(); const o = add3(new THREE.Mesh(CYL, mat)); o.position.copy(a).addScaledVector(d, 0.5); o.scale.set(r, L, r); o.quaternion.setFromUnitVectors(UP, d.normalize()); return o; };
  const dumbbell = (c, dir) => {
    dir = dir.clone().normalize();
    rod(c.clone().addScaledVector(dir, -8), c.clone().addScaledVector(dir, 8), 1.6, MAT.steel);
    for (const q of [1, -1]) { const o = add3(new THREE.Mesh(HEX, MAT.iron)); o.position.copy(c).addScaledVector(dir, q * 12); o.quaternion.setFromUnitVectors(UP, dir); o.scale.set(7.5, 9, 7.5); }
  };
  const plate = (c, axis, r) => { const o = add3(new THREE.Mesh(CYL, MAT.iron)); o.position.copy(c); o.quaternion.setFromUnitVectors(UP, axis); o.scale.set(r, 3.6, r); const hub = add3(new THREE.Mesh(CYL, MAT.steel)); hub.position.copy(c); hub.quaternion.copy(o.quaternion); hub.scale.set(2.6, 4.6, 2.6); };
  const t3 = t;
  for (const [k, ...v] of g) {
    tall = k === 'rail' || k === 'post';
    if (k === 'rail') for (const q of [1, -1]) rod(P([v[0], GROUND], q * 38), P([v[0], 4], q * 38), 1.7, MAT.steel);
    if (k === 'rail') rod(P([v[0], 4], -42), P([v[0], 4], 42), 2.2, MAT.frame);
    if (k === 'post') { const a = J.front ? P([v[0], GROUND]) : P([v[0], GROUND], 0); const b = J.front ? P([v[0], 4]) : P([v[0], 4], 0); box(a, b, [8, 8], MAT.frame); }
    if (k === 'pad') box(P([v[0], v[1]], 0), P([v[2], v[3]], 0), [26, 7], MAT.pad);
    if (k === 'leg') box(P([v[0], v[1]], 0), P([v[2], v[3]], 0), [22, 4], MAT.frame);
    if (k === 'box') { const a = P([v[0], (v[1] + GROUND) / 2], 0); const o = add3(new THREE.Mesh(BOX, MAT.pad)); o.position.copy(a); o.scale.set(J.front ? v[2] : 44, GROUND - v[1], J.front ? 30 : v[2]); if (!J.front) o.position.z = v[0] + v[2] / 2 - cx; }
    if (k === 'top') { if (J.front) rod(P([v[0], v[1]]), P([v[2], v[1]]), 2.4, MAT.steel); else box(P([v[0], v[1]], 0), P([v[2], v[1]], 0), [6, 6], MAT.frame); }
    if (k === 'cable') {
      const anchor = J.front ? P([v[0], v[1]]) : P([v[0], v[1]], 0);
      const target = J.front ? (v[2] ? H2 : H1) : (J.mirrorArm ? Hmid : H1);
      rod(anchor, target, 0.8, MAT.cable); ball(anchor, 4.5, MAT.frame);
      if (!J.front && J.mirrorArm && !gearKinds.has('grip')) rod(H1, H2, 1.3, MAT.cable); // dây thừng / tay cầm
    }
    if (k === 'bar') {
      const c = J.bar ? P(J.bar, 0) : Hmid.clone().setX(0);
      rod(c.clone().setX(-64), c.clone().setX(64), 1.6, MAT.steel);
      for (const q of [1, -1]) { plate(c.clone().setX(q * 47), V(1, 0, 0), v[0] * 0.95); plate(c.clone().setX(q * 52), V(1, 0, 0), v[0] * 0.7); }
    }
    if (k === 'grip') rod(Hmid.clone().setX(-34), Hmid.clone().setX(34), 1.5, MAT.steel);
    if (k === 'db') {
      const z = (v[0] + ((v[1] ?? v[0]) - v[0]) * t3) * Math.PI / 180, d2 = [Math.cos(z), Math.sin(z)];
      const dir = J.front ? V(d2[0], -d2[1], 0) : V(0, -d2[1], d2[0]);
      dumbbell(H1, dir); if (J.mirrorArm || J.front) dumbbell(H2, J.front ? V(-dir.x, dir.y, 0) : dir);
    }
    if (k === 'dbo') { dumbbell(H1, V(1, 0, 0)); if (J.mirrorArm) dumbbell(H2, V(1, 0, 0)); }
    if (k === 'mine') {
      const piv = P([v[0], v[1]], 0), hc = Hmid.clone().setX(0), dir = hc.clone().sub(piv).normalize(), end = hc.clone().addScaledVector(dir, 22);
      rod(piv, end, 1.8, MAT.steel); ball(piv, 5, MAT.frame); plate(end, dir, 13);
    }
  }
  return grp;
}

/* ---------- 4. Sân khấu, đèn, máy ảnh ---------- */
function makeStage() {
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x303036, 1.15));
  const key = new THREE.SpotLight(0xffffff, 2.2, 0, Math.PI / 5, 0.6, 0); key.position.set(160, 330, 220);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0004; key.shadow.radius = 4; scene.add(key); scene.add(key.target);
  const rim = new THREE.DirectionalLight(0xbfd0ff, 1.1); rim.position.set(-200, 160, -220); scene.add(rim);
  const fill = new THREE.DirectionalLight(0xffffff, 0.35); fill.position.set(-120, 60, 200); scene.add(fill);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(2000, 2000), new THREE.ShadowMaterial({ opacity: 0.45 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const mat = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), MAT.mat); mat.receiveShadow = true; scene.add(mat);
  const camera = new THREE.PerspectiveCamera(30, 200 / 194, 1, 3000);
  return { scene, key, camera, mat };
}
function bounds(x) {
  const b = new THREE.Box3();
  for (const t of x.b ? [0, 0.5, 1] : [0]) { const g = buildPose(x, t); g.updateMatrixWorld(true); g.traverse((o) => { if (o.isMesh && !o.userData.tall) b.expandByObject(o); }); dispose(g); }
  return b;
}
function dispose(g) { g.traverse((o) => { if (o.geometry && o.geometry !== SPH && o.geometry !== CYL && o.geometry !== HEX && o.geometry !== BOX) o.geometry.dispose(); }); }
function frame(st, x, box, yaw) {
  const front = !!x.a.s, c = box.getCenter(V(0, 0, 0)), size = box.getSize(V(0, 0, 0));
  st.mat.scale.set(Math.max(90, size.x + 30), 1.5, Math.max(70, size.z + 30)); st.mat.position.set(c.x, 0.75, c.z);
  const az = (front ? 68 : 30) * Math.PI / 180 + (yaw || 0), el = 0.22;
  const r = Math.max(size.y, Math.hypot(size.x, size.z) * 0.85) / 2 / Math.tan(15 * Math.PI / 180) * 1.25;
  const target = V(c.x, c.y * 0.92, c.z);
  st.camera.position.set(target.x + Math.cos(az) * Math.cos(el) * r, target.y + Math.sin(el) * r, target.z + Math.sin(az) * Math.cos(el) * r);
  st.camera.lookAt(target); st.key.target.position.copy(target);
}

/* ---------- 5. API cho app ---------- */
let thumbR = null; const thumbCache = new Map();
function newRenderer(canvas, w, h) {
  const o = { antialias: true, alpha: true, preserveDrawingBuffer: !canvas }; if (canvas) o.canvas = canvas;
  const r = new THREE.WebGLRenderer(o);
  r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); r.setSize(w, h, false);
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.outputColorSpace = THREE.SRGBColorSpace;
  return r;
}
/* Ảnh tĩnh (data URL) của một tư thế, dùng cho danh sách. */
function thumb(x, t = 0, key) {
  key = key || x.n + ':' + t; if (thumbCache.has(key)) return thumbCache.get(key);
  if (!thumbR) thumbR = newRenderer(null, 300, 291);
  const st = makeStage(), g = buildPose(x, t); st.scene.add(g); frame(st, x, bounds(x));
  thumbR.render(st.scene, st.camera); const url = thumbR.domElement.toDataURL('image/png'); dispose(g);
  thumbCache.set(key, url); return url;
}
/* Hình 3D sống: chuyển động, kéo để xoay. */
const live = new Set();
function mount(el, x, opts = {}) {
  const canvas = document.createElement('canvas'); canvas.className = 'c3d'; canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', x.n + ', hình 3D, kéo ngang để xoay');
  el.innerHTML = ''; el.appendChild(canvas);
  const w = el.clientWidth || 320, h = Math.round(w * 194 / 200);
  const r = newRenderer(canvas, w, h), st = makeStage(), box = bounds(x);
  const v = { el, x, r, st, box, yaw: 0, playing: !!opts.play, t: opts.t || 0, g: null, last: -1, dragging: false };
  let sx = 0, sy = 0;
  canvas.addEventListener('pointerdown', (e) => { v.dragging = true; sx = e.clientX; sy = e.clientY; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => { if (!v.dragging) return; v.yaw += (e.clientX - sx) * 0.012; sx = e.clientX; v.last = -1; });
  canvas.addEventListener('pointerup', () => { v.dragging = false; });
  canvas.addEventListener('pointercancel', () => { v.dragging = false; });
  live.add(v); loop();
  return { play(on) { v.playing = on; v.last = -1; loop(); }, get playing() { return v.playing; }, setT(t) { v.t = t; v.last = -1; loop(); } };
}
let raf = 0;
function loop() { if (!raf) raf = requestAnimationFrame(tick); }
function tick(now) {
  raf = 0;
  for (const v of live) {
    if (!v.el.isConnected) { v.r.dispose(); v.r.forceContextLoss(); live.delete(v); continue; }
    const t = v.playing && v.x.b ? wave(now) : v.t;
    const key = t.toFixed(3) + ':' + v.yaw.toFixed(3);
    if (key === v.last) continue; v.last = key;
    if (v.g) { v.st.scene.remove(v.g); dispose(v.g); }
    v.g = buildPose(v.x, t); v.st.scene.add(v.g); frame(v.st, v.x, v.box, v.yaw); v.r.render(v.st.scene, v.st.camera);
  }
  if ([...live].some((v) => v.playing)) loop();
}
function ok() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } }

if (ok()) { window.Fig3D = { thumb, mount }; window.dispatchEvent(new Event('fig3d-ready')); }
