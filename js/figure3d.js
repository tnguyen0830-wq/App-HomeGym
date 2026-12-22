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
// Vân thớ cơ: sọc dọc theo chiều dài khối cơ (như hình giải phẫu)
function fibreTex(base, dark, light, n) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < n; i++) {
    const x = (i + rnd() * 0.6) * 256 / n, w = 0.8 + rnd() * 1.6;
    g.strokeStyle = rnd() < 0.7 ? dark : light; g.globalAlpha = 0.35 + rnd() * 0.45; g.lineWidth = w;
    g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + (rnd() - .5) * 10, 85, x + (rnd() - .5) * 10, 170, x, 256); g.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 1); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const HOT_TEX = fibreTex('#ff4a36', '#a8180c', '#ff9a85', 46), MUS_TEX = fibreTex('#f4f4f6', '#b9b9c2', '#ffffff', 40);
MAT.hot = new THREE.MeshStandardMaterial({ color: 0xffffff, map: HOT_TEX, emissive: 0xff2a14, emissiveMap: HOT_TEX, emissiveIntensity: 0.55, roughness: 0.42 });
MAT.musc = new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: MUS_TEX, bumpMap: MUS_TEX, bumpScale: 0.6, roughness: 0.4, clearcoat: 0.5, clearcoatRoughness: 0.4 });
MAT.farM = new THREE.MeshPhysicalMaterial({ color: 0xd2d2d8, map: MUS_TEX, roughness: 0.45, clearcoat: 0.3 });
const SPH = new THREE.SphereGeometry(1, 36, 24);
const CYL = new THREE.CylinderGeometry(1, 1, 1, 22, 1);
const HEX = new THREE.CylinderGeometry(1, 1, 1, 6, 1);
const BOX = new THREE.BoxGeometry(1, 1, 1);
const UP = V(0, 1, 0);

/* ---------- 3. Dựng cảnh cho một tư thế ---------- */
const TOR = new THREE.TorusGeometry(1, 0.36, 10, 18, Math.PI * 1.45);
// hệ trục cục bộ: y theo đoạn, z hướng "trước", x = y × z
function basisQ(y, zHint) {
  y = y.clone().normalize();
  let z = zHint.clone().addScaledVector(y, -zHint.dot(y));
  if (z.lengthSq() < 1e-6) z = Math.abs(y.x) < 0.9 ? V(1, 0, 0).cross(y) : V(0, 0, 1).cross(y);
  z.normalize(); const x = y.clone().cross(z).normalize();
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
}
function buildPose(x, t) {
  const p = x.b ? lerp(x.a, x.b, t) : x.a, m = x.m || {}, g = x.g || [];
  const J = joints2d(p), grp = new THREE.Group();
  const cx = 100;
  const gearKinds = new Set(g.map((v) => v[0]));
  const handLat = gearKinds.has('bar') || gearKinds.has('grip') ? 23 : gearKinds.has('mine') ? 6 : 14;
  // 2D → 3D. Nhìn ngang: x → Z (hướng mặt), y → cao, bên → X. Nhìn trước: x → X, Z = 0.
  const P = (v, lat = 0, dz = 0) => J.front ? V(v[0] - cx, GROUND - v[1], dz) : V(lat, GROUND - v[1], v[0] - cx);
  let tall = false; // dụng cụ cao (thanh dẫn, cột) không tính vào khung hình
  const add3 = (mesh) => { mesh.castShadow = true; mesh.receiveShadow = true; mesh.userData.tall = tall; grp.add(mesh); return mesh; };
  const ball = (pos, r, mat, sx = 1, sy = 1, sz = 1) => { const o = add3(new THREE.Mesh(SPH, mat)); o.position.copy(pos); o.scale.set(r * sx, r * sy, r * sz); return o; };
  // khối cơ: elip đặt trong hệ trục (q), tâm c
  const blob = (c, q, rx, ry, rz, mat) => { if (mat === MAT.hot) { rx *= 1.06; rz *= 1.12; } const o = add3(new THREE.Mesh(SPH, mat)); o.position.copy(c); o.quaternion.copy(q); o.scale.set(rx, ry, rz); return o; };
  const seg = (a, b, r1, r2, mat) => {
    const d = b.clone().sub(a), L = d.length() || 0.001;
    const o = add3(new THREE.Mesh(new THREE.CylinderGeometry(r2, r1, 1, 24, 1), mat)); o.position.copy(a).addScaledVector(d, 0.5); o.scale.set(1, L, 1);
    o.quaternion.setFromUnitVectors(UP, d.normalize()); return o;
  };
  const rod = (a, b, r, mat) => { const d = b.clone().sub(a), L = d.length() || 0.001; const o = add3(new THREE.Mesh(CYL, mat)); o.position.copy(a).addScaledVector(d, 0.5); o.scale.set(r, L, r); o.quaternion.setFromUnitVectors(UP, d.normalize()); return o; };
  const mk = (hot) => hot ? MAT.hot : MAT.musc;
  // pháp tuyến "phía trước" của đoạn 2D a→b: (dy, -dx) trên màn hình
  const frontN = (a2, b2) => { if (J.front) return V(0, 0, 1); const d = unit(sub(b2, a2)); return V(0, d[0], d[1]).normalize(); };

  /* --- thân: ống mịn theo cột sống + các khối cơ --- */
  const spine = (tt) => { const q = 1 - tt; return [0, 1].map((j) => q * q * J.h[j] + 2 * q * tt * J.c[j] + tt * tt * J.s[j]); };
  const tangent = (tt) => { const q = 1 - tt; return unit([0, 1].map((j) => 2 * q * (J.c[j] - J.h[j]) + 2 * tt * (J.s[j] - J.c[j]))); };
  const tgM = tangent(0.6);
  const fN = J.front ? V(0, 0, 1) : V(0, -tgM[0], -tgM[1]).normalize(); // hướng mặt
  const up3At = (tt) => { const tg = tangent(tt); return J.front ? V(tg[0], -tg[1], 0).normalize() : V(0, -tg[1], tg[0]).normalize(); };
  const prof = (tt) => { // [nửa bề ngang, nửa bề sâu]: hông → eo → ngực → vai
    const k = [[0, 13, 9.2], [0.2, 13.2, 9.4], [0.45, 11.6, 8.6], [0.72, 14.6, 9.8], [0.9, 15.4, 9.4], [1, 12, 7.5]];
    for (let i = 1; i < k.length; i++) if (tt <= k[i][0]) { const a = k[i - 1], b = k[i], u = (tt - a[0]) / (b[0] - a[0]), e = u * u * (3 - 2 * u); return [a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e]; }
    return [12, 7.5];
  };
  const ringAt = (tt) => { const c = P(spine(tt)), up = up3At(tt); const lat = J.front ? up.clone().cross(V(0, 0, 1)).normalize() : V(1, 0, 0); const dep = lat.clone().cross(up).normalize(); if (dep.dot(fN) < 0) dep.negate(); return { c, lat, dep, up, r: prof(tt) }; };
  const tube = (t0, t1, grow, mat) => {
    const R = 18, S = 32, pos = [], idx = [];
    for (let i = 0; i <= R; i++) {
      const tt = t0 + (t1 - t0) * i / R, gg = ringAt(tt);
      const end = (t0 === 0 && i === 0 ? 0.55 : 1) * (t1 === 1 && i === R ? 0.45 : 1);
      for (let j = 0; j < S; j++) { const a = j / S * Math.PI * 2; pos.push(...gg.c.clone().addScaledVector(gg.lat, Math.cos(a) * (gg.r[0] + grow) * end).addScaledVector(gg.dep, Math.sin(a) * (gg.r[1] + grow) * end).toArray()); }
    }
    for (let i = 0; i < R; i++) for (let j = 0; j < S; j++) { const a = i * S + j, b = i * S + (j + 1) % S; idx.push(a, a + S, b, b, a + S, b + S); }
    const capEnd = (i, flip) => { const ci = pos.length / 3; pos.push(...ringAt(i === 0 ? t0 : t1).c.toArray()); for (let j = 0; j < S; j++) { const a = i * S + j, b = i * S + (j + 1) % S; flip ? idx.push(ci, a, b) : idx.push(ci, b, a); } };
    capEnd(0, true); capEnd(R, false);
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    return add3(new THREE.Mesh(geo, mat));
  };
  tube(0, 1, 0, MAT.skin);
  tube(0, 0.24, 0.9, MAT.short); // quần đùi
  // đặt khối cơ trên thân: (tt, lệch ngang, lệch trước/sau theo tỉ lệ bề sâu, lệch dọc, bán kính)
  const onTorso = (tt, lx, dz, dy, rx, ry, rz, mat, tilt = 0) => {
    const r = ringAt(tt), c = r.c.clone().addScaledVector(r.lat, lx).addScaledVector(r.dep, dz * r.r[1]).addScaledVector(r.up, dy);
    const q = basisQ(r.up.clone().addScaledVector(r.lat, tilt), r.dep.clone().multiplyScalar(Math.sign(dz) || 1));
    return blob(c, q, rx, ry, rz, mat);
  };
  for (const s of [1, -1]) {
    onTorso(0.8, s * 7.4, 0.7, 1.2, 8.4, 5.4, 2.6, mk(m.chest), s * 0.18);          // ngực
    onTorso(0.97, s * 7.5, -0.3, 1.5, 6.2, 4.2, 4.6, mk(m.back));                 // cầu vai (traps)
    onTorso(0.66, s * 10.5, -0.35, 0, 4.6, 10.5, 4.4, mk(m.back), -s * 0.25);     // lưng xô
    onTorso(0.83, s * 5, -0.78, 0, 4.6, 6.4, 2.6, mk(m.back));                    // giữa lưng
    onTorso(0.4, s * 3.4, -0.82, 0, 2.6, 9, 2.2, mk(m.low));                      // lưng dưới
    onTorso(0.08, s * 6.6, -0.7, -1, 7.2, 7.4, 4.8, m.glute ? MAT.hot : MAT.short); // mông
    onTorso(0.47, s * 9.6, 0.35, 0, 3, 7.5, 3.4, mk(m.abs), s * 0.15);            // cơ liên sườn
    for (const [tt, dy] of [[0.36, 0], [0.48, 0], [0.6, 0]]) onTorso(tt, s * 3.1, 0.9, dy, 2.9, 2.9, 1.7, mk(m.abs)); // sáu múi
  }
  // cổ, đầu
  const top = ringAt(1), neckTop = P(J.head).lerp(top.c, 0.45);
  seg(top.c.clone().addScaledVector(top.up, -2), neckTop, 5, 4.4, MAT.skin);
  const head = ball(P(J.head), 8.2, MAT.skin, 0.88, 1.16, 0.98);
  if (!J.front) { const hv = pol(J.a + J.ha, 1); head.quaternion.setFromUnitVectors(UP, V(0, -hv[1], hv[0]).normalize()); }

  /* --- chân --- */
  J.legs.forEach((L, i) => {
    const lt = J.front ? 0 : (i === 0 ? 8.5 : -8.5), far = !J.front && i === 1 && !J.mirrorLeg;
    const mm = (i === 1 && m.leg2) ? m.leg2 : (i === 0 || J.mirrorLeg ? m : (m.leg2 || {}));
    const base = far ? MAT.far : MAT.skin, hm = (on) => on ? MAT.hot : (far ? MAT.farM : MAT.musc);
    const hip = P(L.hip, lt), knee = P(L.knee, lt), foot = P(L.foot, lt);
    seg(hip, knee, 8.2, 5.6, base); ball(knee, 5.4, base); seg(knee, foot, 5.4, 3.3, base); ball(foot, 3.6, base);
    seg(hip, hip.clone().lerp(knee, 0.4), 9.6, 8.6, MAT.short);
    const nT = frontN(L.hip, L.knee), nS = frontN(L.knee, L.foot);
    const qT = basisQ(knee.clone().sub(hip), nT), qS = basisQ(foot.clone().sub(knee), nS);
    const at = (a, b, u, n, off) => a.clone().lerp(b, u).addScaledVector(n, off);
    const side = (q) => V(1, 0, 0).applyQuaternion(q);
    blob(at(hip, knee, 0.62, nT, 3.2), qT, 6.2, 13, 4.6, hm(mm.quad));                                         // đùi trước
    blob(at(hip, knee, 0.8, nT, 2).addScaledVector(side(qT), J.front ? (i ? 2.6 : -2.6) : -2.6), qT, 4, 6, 3.6, hm(mm.quad)); // cơ giọt nước
    blob(at(hip, knee, 0.6, nT, -3), qT, 5.6, 12.5, 4.2, hm(mm.ham));                                          // đùi sau
    blob(at(knee, foot, 0.3, nS, -2.4), qS, 4.3, 8.5, 3.6, hm(mm.calf));                                       // bắp chân
    blob(at(knee, foot, 0.35, nS, 2), qS, 2.4, 9, 2.2, base);                                                   // ống chân
    // bàn chân: gót + mu + ngón
    const r = (L.t || 0) * Math.PI / 180, u2 = [Math.cos(r), Math.sin(r)];
    const fd = J.front ? V(0, 0, 1) : V(0, -u2[1], u2[0]).normalize();
    const qF = basisQ(fd, J.front ? UP : nS.clone().negate().lerp(UP, 0.5));
    blob(foot.clone().addScaledVector(fd, 4), qF, 3.6, 8.2, 2.4, base);
    blob(foot.clone().addScaledVector(fd, 11), qF, 3.4, 2.6, 1.9, base);
  });

  /* --- tay và bàn tay cầm đồ vật --- */
  const H1 = P(J.arms[0].hand, J.front ? 0 : handLat), H2 = P(J.arms[1].hand, J.front ? 0 : -handLat), Hmid = H1.clone().lerp(H2, 0.5);
  const hands = [H1, H2];
  // trục tay cầm cho từng bàn tay (null = tay để không)
  const grip = [null, null];
  for (const [k, ...v] of g) {
    if (k === 'bar' || k === 'grip' || k === 'dbo' || k === 'mine') grip[0] = grip[1] = V(1, 0, 0);
    if (k === 'db') { const z = (v[0] + ((v[1] ?? v[0]) - v[0]) * t) * Math.PI / 180, d2 = [Math.cos(z), Math.sin(z)]; const dir = J.front ? V(d2[0], -d2[1], 0) : V(0, -d2[1], d2[0]); grip[0] = dir; if (J.mirrorArm || J.front) grip[1] = J.front ? V(-dir.x, dir.y, 0) : dir; }
    if (k === 'top') { // xà: tay nắm lên xà
      for (const i of [0, 1]) if (Math.abs(hands[i].y - (GROUND - v[1])) < 8) grip[i] = V(1, 0, 0);
    }
    if (k === 'cable') {
      if (J.front) { const i = v[2] ? 1 : 0, an = P([v[0], v[1]]), f = hands[i].clone().sub(P(J.arms[i].el)); grip[i] = f.clone().cross(an.clone().sub(hands[i])).normalize(); if (grip[i].lengthSq() < 0.5) grip[i] = UP.clone(); }
      else { grip[0] = V(1, 0, 0); if (J.mirrorArm) grip[1] = V(1, 0, 0); }
    }
  }
  J.arms.forEach((A, i) => {
    const lt = J.front ? 0 : (i === 0 ? 15 : -15);
    const far = !J.front && i === 1 && !J.mirrorArm, hotArm = i === 0 || J.mirrorArm || J.front;
    const base = far ? MAT.far : MAT.skin, hm = (on) => on && hotArm ? MAT.hot : (far ? MAT.farM : MAT.musc);
    const sh = P(A.sh, lt), H = hands[i], el = P(A.el, (lt + (J.front ? 0 : (i ? -handLat : handLat))) / 2);
    const f = H.clone().sub(el).normalize(), wrist = H.clone().addScaledVector(f, -4.5);
    seg(sh, el, 5.2, 3.8, base); ball(el, 3.8, base); seg(el, wrist, 3.9, 2.6, base);
    const nU = frontN(A.sh, A.el), qU = basisQ(el.clone().sub(sh), nU), qF = basisQ(f, nU);
    // vai tròn (cơ delta)
    const outward = J.front ? V(i ? -1 : 1, 0, 0) : V(i ? -1 : 1, 0, 0);
    blob(sh.clone().addScaledVector(outward, 1.4), qU, 5.8, 6.8, 5.6, hm(m.delt));
    blob(sh.clone().lerp(el, 0.52).addScaledVector(J.front ? V(0, 0, 1) : nU, J.front ? 2.6 : -3), qU, 3.9, 8.4, 3.5, hm(m.bi));  // tay trước
    blob(sh.clone().lerp(el, 0.45).addScaledVector(J.front ? V(0, 0, -1) : nU, J.front ? 2.8 : 3.2), qU, 4.1, 9.4, 3.7, hm(m.tri)); // tay sau
    blob(el.clone().lerp(wrist, 0.3), qF, 4, 7.2, 3.4, hm(m.fa));                                                                   // cẳng tay
    // bàn tay
    const ax = grip[i];
    if (ax) {
      const a = ax.clone().normalize();
      let xA = f.clone().negate().addScaledVector(a, f.dot(a)); if (xA.lengthSq() < 1e-4) xA = UP.clone(); xA.normalize();
      const yA = a.clone().cross(xA).normalize(), arc = Math.PI * 1.45, tg = arc + (Math.PI * 2 - arc) / 2;
      const X = xA.clone().multiplyScalar(Math.cos(tg)).addScaledVector(yA, -Math.sin(tg)), Y = xA.clone().multiplyScalar(Math.sin(tg)).addScaledVector(yA, Math.cos(tg));
      const qR = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, a));
      blob(H.clone().addScaledVector(f, -2.6), basisQ(f, a.clone().cross(f)), 4.4, 3.6, 2.4, base); // lòng bàn tay
      [-3.3, -1.1, 1.1, 3.2].forEach((o, k) => { const ring = add3(new THREE.Mesh(TOR, base)); ring.position.copy(H).addScaledVector(a, o); ring.quaternion.copy(qR); const s = 3.1 - k * 0.12 + (k === 3 ? -0.3 : 0); ring.scale.set(s, s, s); }); // 4 ngón quấn quanh tay cầm
      const th = H.clone().addScaledVector(a, -5).addScaledVector(f, -1.5);
      seg(th, th.clone().addScaledVector(yA, 3).addScaledVector(a, 1.5), 1.3, 1.1, base); // ngón cái
    } else {
      const wide = J.front ? V(1, 0, 0) : V(1, 0, 0);
      const qH = basisQ(f, wide.clone().cross(f));
      blob(H.clone().addScaledVector(f, -0.8), qH, 3.6, 4.6, 1.8, base);
      blob(H.clone().addScaledVector(f, 4), qH, 3.2, 3.2, 1.5, base); // ngón khép
    }
  });

  /* --- dụng cụ --- */
  const box = (a, b, w, mat) => { const d = b.clone().sub(a), L = d.length(); const o = add3(new THREE.Mesh(BOX, mat)); o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(V(0, 0, 1), d.clone().normalize()); o.scale.set(w[0], w[1], L); return o; };
  const dumbbell = (c, dir) => {
    dir = dir.clone().normalize();
    rod(c.clone().addScaledVector(dir, -8), c.clone().addScaledVector(dir, 8), 1.5, MAT.steel);
    for (const q of [1, -1]) { const o = add3(new THREE.Mesh(HEX, MAT.iron)); o.position.copy(c).addScaledVector(dir, q * 12); o.quaternion.setFromUnitVectors(UP, dir); o.scale.set(7.5, 8.5, 7.5); }
  };
  const plate = (c, axis, r) => { const o = add3(new THREE.Mesh(CYL, MAT.iron)); o.position.copy(c); o.quaternion.setFromUnitVectors(UP, axis); o.scale.set(r, 3.6, r); const hub = add3(new THREE.Mesh(CYL, MAT.steel)); hub.position.copy(c); hub.quaternion.copy(o.quaternion); hub.scale.set(2.6, 4.6, 2.6); };
  for (const [k, ...v] of g) {
    tall = k === 'rail' || k === 'post';
    if (k === 'rail') { for (const q of [1, -1]) rod(P([v[0], GROUND], q * 38), P([v[0], 4], q * 38), 1.7, MAT.steel); rod(P([v[0], 4], -42), P([v[0], 4], 42), 2.2, MAT.frame); }
    if (k === 'post') box(P([v[0], GROUND], 0), P([v[0], 4], 0), [8, 8], MAT.frame);
    if (k === 'pad') box(P([v[0], v[1]], 0), P([v[2], v[3]], 0), [26, 7], MAT.pad);
    if (k === 'leg') box(P([v[0], v[1]], 0), P([v[2], v[3]], 0), [22, 4], MAT.frame);
    if (k === 'box') { const o = add3(new THREE.Mesh(BOX, MAT.pad)); o.position.copy(P([v[0], (v[1] + GROUND) / 2], 0)); o.scale.set(J.front ? v[2] : 44, GROUND - v[1], J.front ? 30 : v[2]); if (!J.front) o.position.z = v[0] + v[2] / 2 - cx; }
    if (k === 'top') {
      const held = [0, 1].some((i) => Math.abs(hands[i].y - (GROUND - v[1])) < 8);
      if (J.front || held) { const z = J.front ? 0 : Hmid.z; rod(V(J.front ? v[0] - cx : -45, GROUND - v[1], z), V(J.front ? v[2] - cx : 45, GROUND - v[1], z), 2, MAT.steel); if (!J.front) { tall = true; for (const q of [1, -1]) rod(V(q * 45, 0, z), V(q * 45, GROUND - v[1], z), 2.4, MAT.frame); } }
      else box(P([v[0], v[1]], 0), P([v[2], v[1]], 0), [6, 6], MAT.frame);
    }
    if (k === 'cable') {
      const anchor = J.front ? P([v[0], v[1]]) : P([v[0], v[1]], 0);
      const target = J.front ? (v[2] ? H2 : H1) : (J.mirrorArm ? Hmid : H1);
      rod(anchor, target, 0.7, MAT.cable); ball(anchor, 4.5, MAT.frame);
      if (!J.front && J.mirrorArm && !gearKinds.has('grip')) rod(H1, H2, 1.4, MAT.cable); // dây thừng / tay cầm
      if (J.front) rod(target.clone().addScaledVector(grip[v[2] ? 1 : 0] || UP, -6), target.clone().addScaledVector(grip[v[2] ? 1 : 0] || UP, 6), 1.3, MAT.steel); // tay cầm chữ D
    }
    if (k === 'bar') {
      const c = J.bar ? P(J.bar, 0) : Hmid.clone().setX(0);
      rod(c.clone().setX(-64), c.clone().setX(64), 1.6, MAT.steel);
      for (const q of [1, -1]) { plate(c.clone().setX(q * 47), V(1, 0, 0), v[0] * 0.95); plate(c.clone().setX(q * 52), V(1, 0, 0), v[0] * 0.7); }
    }
    if (k === 'grip') rod(Hmid.clone().setX(-34), Hmid.clone().setX(34), 1.5, MAT.steel);
    if (k === 'db') { dumbbell(H1, grip[0]); if (grip[1]) dumbbell(H2, grip[1]); }
    if (k === 'dbo') { dumbbell(H1, V(1, 0, 0)); if (J.mirrorArm) dumbbell(H2, V(1, 0, 0)); }
    if (k === 'mine') { const piv = P([v[0], v[1]], 0), hc = Hmid.clone().setX(0), dir = hc.clone().sub(piv).normalize(), end = hc.clone().addScaledVector(dir, 22); rod(piv, end, 1.8, MAT.steel); ball(piv, 5, MAT.frame); plate(end, dir, 13); }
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
function dispose(g) { g.traverse((o) => { if (o.geometry && o.geometry !== SPH && o.geometry !== CYL && o.geometry !== HEX && o.geometry !== BOX && o.geometry !== TOR) o.geometry.dispose(); }); }
function frame(st, x, box, yaw) {
  const front = !!x.a.s, c = box.getCenter(V(0, 0, 0)), size = box.getSize(V(0, 0, 0));
  st.mat.scale.set(Math.max(90, size.x + 30), 1.5, Math.max(70, size.z + 30)); st.mat.position.set(c.x, 0.75, c.z);
  // nhìn về phía có cơ đang tập: cơ phía sau (lưng, mông, đùi sau, tay sau, bắp chân) thì quay ra sau
  const m = x.m || {}, backN = ['back', 'low', 'ham', 'glute', 'calf', 'tri'].filter((k) => m[k]).length, frontN = ['chest', 'abs', 'quad', 'bi'].filter((k) => m[k]).length;
  const first = Object.keys(m)[0], behind = ['back', 'low', 'ham', 'glute', 'calf', 'tri'].includes(first) || backN > frontN;
  const az = (front ? (behind ? -112 : 68) : (behind ? -38 : 30)) * Math.PI / 180 + (yaw || 0), el = 0.22;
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
    if (v.playing && v.x.b && !v.dragging && now - (v.at || 0) < 32) continue; // tối đa ~30 hình/giây cho đỡ tốn pin
    v.at = now;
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
