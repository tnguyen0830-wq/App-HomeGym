/* Bản đồ cơ (vẽ tay bằng SVG): hình người nhìn trước và sau, cơ đang tập tô đỏ có sọc chéo.
   MuscleMap.svg(m, opts) trả về chuỗi <svg>. m là danh sách cơ của bài (chest, delt, bi, tri, fa, abs, back, low, glute, ham, quad, calf). */
(function (root) {
  // nối các điểm thành đường cong mềm (Catmull-Rom → Bézier)
  function smooth(pts, closed) {
    const P = closed ? [pts[pts.length - 1], ...pts, pts[0], pts[1]] : [pts[0], ...pts, pts[pts.length - 1]];
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < P.length - 2; i++) {
      const [p0, p1, p2, p3] = [P[i - 1], P[i], P[i + 1], P[i + 2]];
      d += `C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0]} ${p2[1]}`;
    }
    return d + (closed ? 'Z' : '');
  }
  const mir = (pts) => pts.map(([x, y]) => [200 - x, y]);
  // nửa trái của dáng người (từ cổ xuống chân, mặt trong lên tới đáy chậu)
  const SIL = [[89, 64], [88, 80], [74, 87], [58, 93], [47, 101], [40, 116], [37, 140], [34, 165], [31, 190], [27, 215], [24, 240], [22, 262], [17, 280], [19, 296], [27, 300], [33, 288], [36, 265], [42, 238], [47, 212], [51, 190], [55, 166], [59, 150], [62, 172], [65, 198], [64, 220], [59, 244], [56, 270], [55, 300], [58, 330], [60, 348], [57, 372], [59, 398], [65, 420], [60, 434], [70, 438], [84, 436], [82, 420], [85, 396], [87, 372], [86, 350], [90, 325], [95, 296], [100, 282]];
  const silhouette = () => smooth([...SIL, ...mir(SIL).reverse().slice(1, -1)], true);

  // các cơ, vẽ nửa trái rồi lật sang phải. k = nhóm cơ trong dữ liệu bài tập
  const FRONT = [
    { k: 'back', p: [[80, 84], [88, 80], [90, 92], [74, 96], [62, 96]] }, // cầu vai nhìn trước
    { k: 'delt', p: [[60, 95], [72, 98], [70, 114], [62, 132], [52, 142], [42, 136], [41, 116], [48, 102]] },
    { k: 'chest', p: [[98, 102], [76, 100], [66, 108], [62, 124], [66, 140], [80, 148], [98, 146]] },
    { k: 'bi', p: [[52, 144], [60, 150], [56, 170], [50, 186], [42, 188], [40, 170], [44, 152]] },
    { k: 'fa', p: [[38, 194], [48, 194], [46, 214], [40, 240], [32, 258], [26, 252], [30, 222]] },
    { k: 'abs', p: [[87, 154], [98, 154], [98, 172], [87, 172]] },
    { k: 'abs', p: [[87, 176], [98, 176], [98, 196], [86, 196]] },
    { k: 'abs', p: [[86, 200], [98, 200], [98, 222], [86, 222]] },
    { k: 'abs', p: [[85, 226], [98, 226], [98, 262], [92, 262], [86, 246]] },
    { k: 'abs', p: [[66, 154], [82, 158], [82, 200], [80, 236], [70, 244], [64, 222], [66, 196], [63, 172]] }, // cơ liên sườn
    { k: 'quad', p: [[62, 262], [76, 264], [86, 282], [88, 310], [84, 338], [74, 344], [64, 336], [58, 310], [58, 282]] },
    { k: 'quad', p: [[86, 276], [97, 286], [93, 312], [88, 316], [86, 296]] }, // cơ khép đùi
    { k: 'calf', p: [[62, 356], [72, 354], [74, 372], [70, 396], [64, 404], [60, 384], [59, 368]] },
    { k: 'calf', p: [[78, 358], [85, 360], [84, 384], [80, 404], [76, 396], [76, 376]] }
  ];
  const BACK = [
    { k: 'delt', p: [[58, 95], [70, 100], [68, 120], [58, 134], [46, 140], [41, 120], [46, 104]] },
    { k: 'tri', p: [[44, 142], [56, 142], [58, 164], [52, 186], [42, 190], [38, 170], [40, 152]] },
    { k: 'fa', p: [[38, 194], [48, 194], [46, 214], [40, 240], [32, 258], [26, 252], [30, 222]] },
    { k: 'back', p: [[100, 72], [90, 80], [72, 92], [76, 104], [88, 126], [96, 150], [100, 168]] }, // cầu vai (nửa)
    { k: 'back', p: [[74, 108], [86, 128], [94, 150], [92, 176], [86, 204], [76, 216], [66, 206], [62, 180], [60, 156], [64, 128]] }, // lưng xô
    { k: 'low', p: [[97, 176], [99, 178], [99, 246], [90, 246], [88, 222], [92, 200]] },
    { k: 'glute', p: [[99, 252], [88, 248], [70, 252], [60, 266], [58, 286], [66, 300], [82, 302], [99, 296]] },
    { k: 'ham', p: [[60, 304], [80, 306], [92, 310], [90, 330], [86, 346], [76, 348], [64, 340], [58, 322]] },
    { k: 'calf', p: [[62, 354], [74, 352], [84, 356], [86, 374], [80, 396], [72, 404], [64, 396], [59, 374]] }
  ];
  let uid = 0;
  function figure(parts, m, back, id) {
    const shape = (pt) => smooth(pt, true);
    let s = `<path d="${silhouette()}" fill="url(#${id}sk)" stroke="#8d8c95" stroke-width="1"/>`;
    // đầu, tai, tóc
    s += `<ellipse cx="80.5" cy="40" rx="3.2" ry="6" fill="#d9d8dd" stroke="#8d8c95" stroke-width=".8"/><ellipse cx="119.5" cy="40" rx="3.2" ry="6" fill="#d9d8dd" stroke="#8d8c95" stroke-width=".8"/>`;
    s += `<path d="M82 34 Q82 60 100 62 Q118 60 118 34 Q118 12 100 11 Q82 12 82 34Z" fill="url(#${id}sk)" stroke="#8d8c95"/>`;
    s += back ? `<path d="M81.5 36 Q80 9 100 8 Q120 9 118.5 36 Q117 50 112 55 Q100 58 88 55 Q83 50 81.5 36Z" fill="#3b3431"/>`
      : `<path d="M81.5 33 Q81 8 100 8 Q119 8 118.5 33 Q116 21 108 19 Q100 17 92 19 Q84 21 81.5 33Z" fill="#3b3431"/><path d="M93 50 Q100 53 107 50" stroke="#a9a8b0" fill="none" stroke-width="1"/>`;
    // đường giữa thân
    s += back ? `<path d="M100 80 V250" stroke="#a9a8b0" stroke-width="1.2" fill="none"/>` : `<path d="M100 100 V262" stroke="#a9a8b0" stroke-width="1" fill="none"/>`;
    for (const pt of parts) {
      for (const P of [pt.p, mir(pt.p)]) {
        const on = !!m[pt.k];
        const d = shape(P);
        s += `<path d="${d}" filter="url(#${id}sh)" fill="${on ? `url(#${id}hot)` : `url(#${id}mu)`}" stroke="${on ? '#9e1509' : '#9e9da6'}" stroke-width="${on ? 1.3 : 0.9}" stroke-linejoin="round"/><path d="${d}" fill="url(#${id}hl)" stroke="none" pointer-events="none"/>`;
      }
    }
    return s;
  }
  function svg(m, opts = {}) {
    m = m || {}; const id = 'mm' + (++uid) + '_', both = opts.view !== 'front' && opts.view !== 'back';
    const defs = `<defs>
      <linearGradient id="${id}sk" x1="0" x2="1"><stop offset="0" stop-color="#cfcdd3"/><stop offset=".5" stop-color="#f1f0f3"/><stop offset="1" stop-color="#cfcdd3"/></linearGradient>
      <linearGradient id="${id}mu" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#f4f3f6"/><stop offset="1" stop-color="#d9d8de"/></linearGradient>
      <pattern id="${id}hat" width="4.2" height="4.2" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><rect width="4.2" height="4.2" fill="#ff5a3c"/><rect width="1.5" height="4.2" fill="#b8190b"/></pattern>
      <filter id="${id}sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="1.2" stdDeviation="1.1" flood-color="#000" flood-opacity=".35"/></filter>
      <radialGradient id="${id}hl" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></radialGradient>
      <radialGradient id="${id}gl" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#ff8a6a" stop-opacity=".55"/><stop offset="1" stop-color="#ff8a6a" stop-opacity="0"/></radialGradient>
      <pattern id="${id}hot" width="200" height="440" patternUnits="userSpaceOnUse"><rect width="200" height="440" fill="url(#${id}hat)"/></pattern>
    </defs>`;
    const lab = (t) => opts.labels === false ? '' : `<text x="100" y="458" text-anchor="middle" font-size="13" letter-spacing="3" fill="${opts.labelColor || '#9a9aa2'}" font-family="inherit">${t}</text>`;
    const f = `<g>${figure(FRONT, m, false, id)}${lab('TRƯỚC')}</g>`;
    const b = `<g transform="translate(${both ? 210 : 0} 0)">${figure(BACK, m, true, id)}${lab('SAU')}</g>`;
    const w = both ? 410 : 200;
    return `<svg class="mmap" viewBox="0 0 ${w} 466" role="img" aria-label="${opts.label || 'Bản đồ cơ'}" xmlns="http://www.w3.org/2000/svg">${defs}${opts.view === 'back' ? b.replace('translate(0 0)', '') : f}${both ? b : ''}</svg>`;
  }
  const api = { svg };
  if (typeof module !== 'undefined') module.exports = api; else root.MuscleMap = api;
})(this);
