/* Logic thuần: mức tạ, tăng tiến, chu kỳ, lịch, đổi bài, đổi đơn vị.
   Không đụng giao diện, không đọc IndexedDB. Mọi khối lượng lưu bằng lb. */
(function (root) {
  'use strict';
  const LB_KG = 0.45359237;
  const BOWFLEX = [5, 7.5, 10, 12.5, 15, 17.5, 20, 22.5, 25, 30, 35, 40, 45, 50, 52.5];
  const SMITH_BAR = 35;
  const CABLE_STEP = 12.5;
  const DEFAULT_SETTINGS = {
    unit: 'lb', bench: null, landmineBar: false, cableMax: 160,
    plates: [{ lb: 2.5, n: 2 }, { lb: 5, n: 2 }, { lb: 10, n: 2 }, { lb: 25, n: 2 }, { lb: 45, n: 2 }],
    restBig: 120, restSmall: 75, mode: 4, theme: 'dark', cycleStart: null, skips: []
  };
  /* Mức thử lần đầu cho tạ đơn (mỗi quả), theo file mẫu. */
  const START_HINT = { dblat: [5, 7.5], hammer: [10, 15], dbohp: [15, 20], dbrow: [20, 30] };

  const r2 = x => Math.round(x * 100) / 100;
  const lbToKg = lb => lb * LB_KG;
  const kgToLb = kg => kg / LB_KG;
  /* Hiện số: 1 chữ số thập phân, dấu phẩy kiểu Việt. */
  const fmtNum = x => { const v = Math.round(x * 10) / 10; return (Number.isInteger(v) ? String(v) : v.toFixed(1)).replace('.', ','); };
  const fmtW = (lb, unit) => unit === 'kg' ? fmtNum(lbToKg(lb)) + ' kg' : fmtNum(lb) + ' lb';
  /* Số người dùng gõ theo đơn vị đang chọn → lb, khớp vào mức gần nhất của dụng cụ. */
  function inputToLb(value, unit, levels) {
    const lb = unit === 'kg' ? kgToLb(value) : value;
    return levels && levels.length ? snap(lb, levels) : r2(lb);
  }
  function snap(lb, levels) {
    let best = levels[0];
    for (const v of levels) if (Math.abs(v - lb) < Math.abs(best - lb)) best = v;
    return best;
  }

  /* ---------- các mức tạ hợp lệ của từng dụng cụ ---------- */
  /* Tổng tải mỗi bên có thể lắp từ kho bánh (n = tổng số bánh, chia đều hai bên). */
  function perSideLoads(plates) {
    let sums = new Set([0]);
    for (const p of plates || []) {
      const pairs = Math.floor((p.n || 0) / 2);
      const next = new Set();
      for (const s of sums) for (let i = 0; i <= pairs; i++) next.add(r2(s + i * p.lb));
      sums = next;
    }
    return [...sums].sort((a, b) => a - b);
  }
  function oneSideLoads(plates) { // landmine: lắp một đầu, dùng mọi bánh
    let sums = new Set([0]);
    for (const p of plates || []) {
      const next = new Set();
      for (const s of sums) for (let i = 0; i <= (p.n || 0); i++) next.add(r2(s + i * p.lb));
      sums = next;
    }
    return [...sums].sort((a, b) => a - b);
  }
  function levelsFor(eq, s) {
    s = Object.assign({}, DEFAULT_SETTINGS, s);
    if (eq === 'db') return BOWFLEX.slice();
    if (eq === 'cable') { const out = []; for (let v = CABLE_STEP; v <= s.cableMax + 1e-9; v += CABLE_STEP) out.push(r2(v)); return out; }
    if (eq === 'smith') return perSideLoads(s.plates).map(x => r2(SMITH_BAR + 2 * x));
    if (eq === 'mine') return oneSideLoads(s.plates).filter(x => x > 0);
    return [];
  }
  /* Smith: mỗi bên lắp những bánh nào (tham lam, bánh lớn trước). */
  function smithBreakdown(total, plates) {
    let side = r2((total - SMITH_BAR) / 2);
    const out = [];
    for (const p of (plates || []).slice().sort((a, b) => b.lb - a.lb)) {
      let pairs = Math.floor((p.n || 0) / 2);
      while (pairs > 0 && side >= p.lb - 1e-9) { out.push(p.lb); side = r2(side - p.lb); pairs--; }
    }
    return side < 1e-9 ? out : null;
  }
  const nextLevel = (cur, lv) => lv.find(v => v > cur + 1e-9);
  const prevLevel = (cur, lv) => { let p; for (const v of lv) if (v < cur - 1e-9) p = v; return p; };

  /* ---------- liều tập ---------- */
  /* '3 × 8–10' | '3 × 20–40 giây' | '2 × 8–10 mỗi chân' | '2 × 3–8, tập thêm nếu còn sức' */
  function parseDose(str) {
    const m = String(str).match(/(\d+)\s*×\s*(\d+)(?:\s*[–-]\s*(\d+))?/);
    if (!m) return null;
    return { sets: +m[1], lo: +m[2], hi: +(m[3] || m[2]), timed: /giây/.test(str), perSide: /mỗi (bên|chân)/.test(str), note: (str.split(',')[1] || '').trim() };
  }
  /* Khởi động / giãn cơ: '2 phút' | '15 lần' | '12 lần mỗi chân' | '30 giây mỗi bên' | '30 giây, 2 lần' */
  function parseMove(str) {
    str = String(str);
    const n = +(str.match(/\d+/) || [0])[0];
    const perSide = /mỗi (bên|chân)/.test(str);
    const sec = /phút/.test(str) ? n * 60 : /giây/.test(str) ? n : 0;
    // số lượt đếm ngược: 2 nếu từng bên, hoặc theo ", 2 lần"
    const rounds = sec ? (perSide ? 2 : (+((str.match(/,\s*(\d+) lần/) || [])[1]) || 1)) : 1;
    return { sec, reps: sec ? 0 : n, rounds, perSide };
  }

  /* ---------- chu kỳ 8 tuần ---------- */
  const DAY = 86400000;
  const ymd = d => { const x = new Date(d); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
  const parseYmd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const daysBetween = (a, b) => Math.round((parseYmd(b) - parseYmd(a)) / DAY);
  /* Tuần thứ mấy của chu kỳ (1–8). Sau tuần 8 lặp lại từ tuần 2. */
  function cycleWeek(start, today) {
    if (!start) return 1;
    const w = Math.floor(Math.max(0, daysBetween(start, today)) / 7) + 1;
    return w <= 8 ? w : ((w - 2) % 7) + 2;
  }
  function setsForWeek(base, week) {
    if (week === 1) return Math.min(2, base);
    if (week === 8) return Math.ceil(base / 2);
    return base;
  }

  /* ---------- gợi ý mức tạ ----------
     opts: { code, eq, target:{sets,lo,hi}, history:[{date, weight, reps:[...], hiTarget, feel}] (cũ → mới),
             levels, today, week, unit } */
  function suggest(o) {
    const unit = o.unit || 'lb', t = o.target, lv = o.levels || [];
    const sets = setsForWeek(t.sets, o.week || 2);
    const out = { sets, lo: t.lo, hi: t.hi, weight: null, action: 'hold', reason: '' };
    const h = (o.history || []).filter(x => x && x.reps && x.reps.length);
    const noWeight = !lv.length;
    if (!h.length) {
      out.action = 'first';
      if (noWeight) { out.reason = t.timed ? 'Buổi đầu: giữ được bao nhiêu giây thì ghi bấy nhiêu, đúng kỹ thuật.' : 'Buổi đầu: làm số lần bạn làm được, đúng kỹ thuật.'; return out; }
      if (o.eq === 'smith') { out.weight = SMITH_BAR; out.reason = 'Buổi đầu: bắt đầu với thanh không (35 lb).'; return out; }
      const hint = START_HINT[o.code];
      if (hint) { out.weight = hint[0]; out.reason = `Buổi đầu: thử ${fmtW(hint[0], unit)}–${fmtW(hint[1], unit)} mỗi quả, còn dư sức 2–3 lần.`; return out; }
      out.reason = 'Buổi đầu: tự tìm mức nhẹ, hết hiệp còn dư sức khoảng 2–3 lần.';
      return out;
    }
    const last = h[h.length - 1];
    const cur = noWeight ? null : snap(last.weight, lv);
    out.weight = cur;
    const hiNow = last.hiTarget || t.hi;
    const allTop = last.reps.length >= 1 && last.reps.every(r => r >= hiNow);
    const failed = x => x.reps.filter(r => r < t.lo).length * 2 >= x.reps.length;
    const gap = o.today ? daysBetween(last.date, o.today) : 0;

    if (noWeight) {
      out.reason = t.timed
        ? (allTop ? 'Lần trước giữ đủ thời gian cao nhất. Thử thêm 5 giây mỗi hiệp.' : 'Giữ như lần trước, cố đạt thời gian cao nhất.')
        : (allTop ? 'Lần trước đủ số lần cao nhất. Thử thêm 1–2 lần mỗi hiệp.' : 'Giữ như lần trước, cố đạt số lần cao nhất.');
      return out;
    }
    // Rule 7: nghỉ trên 14 ngày
    if (gap > 14) {
      const p = prevLevel(cur, lv);
      if (p != null) { out.weight = p; out.action = 'down'; out.reason = `Giảm còn ${fmtW(p, unit)} vì đã nghỉ bài này ${gap} ngày.`; }
      else out.reason = `Đã nghỉ ${gap} ngày, giữ mức nhẹ nhất.`;
      return out;
    }
    // Rule 4: hai buổi liền không đạt
    if (h.length >= 2 && failed(last) && failed(h[h.length - 2])) {
      const p = prevLevel(cur, lv);
      if (p != null) { out.weight = p; out.action = 'down'; out.reason = `Giảm còn ${fmtW(p, unit)} vì hai buổi liền chưa đạt ${t.lo} lần.`; }
      else out.reason = 'Đang ở mức nhẹ nhất. Làm chậm, đúng kỹ thuật.';
      return out;
    }
    const wk = o.week || 2;
    if (wk === 8) { out.reason = 'Tuần 8: giảm số hiệp cho cơ thể hồi, không tăng tạ.'; return out; }
    if (wk < 4) {
      out.reason = wk === 1 ? 'Tuần 1: 2 hiệp, học động tác, giữ tạ.' : `Tuần ${wk}: đủ hiệp, giữ tạ cho vững.`;
      return out;
    }
    // Rule 1: mọi hiệp đạt số lần cao nhất và không chọn "Nặng"
    if (allTop && last.feel !== 'hard') {
      const done = `${last.reps.length} × ${hiNow}`;
      const nx = nextLevel(cur, lv);
      if (nx == null) { out.action = 'max'; out.reason = 'Đã tới mức tối đa của dụng cụ. Tăng số lần hoặc hạ chậm hơn.'; return out; }
      if (nx > cur * 1.2 + 1e-9 && hiNow < t.hi + 2) { // Rule 3
        out.action = 'reps'; out.hi = t.hi + 2; out.lo = t.lo;
        out.reason = `Giữ ${fmtW(cur, unit)}, thêm 2 lần mỗi hiệp (${t.hi + 2}) vì nấc kế ${fmtW(nx, unit)} nặng hơn 20%.`;
        return out;
      }
      out.weight = nx; out.action = 'up';
      out.reason = `Tăng ${fmtW(r2(nx - cur), unit)} vì lần trước đủ ${done}.`;
      return out;
    }
    if (hiNow > t.hi) { out.hi = hiNow; out.reason = `Giữ ${fmtW(cur, unit)}, cố đạt ${hiNow} lần mỗi hiệp rồi mới tăng.`; return out; }
    out.reason = last.feel === 'hard' && allTop ? 'Giữ nguyên vì lần trước thấy nặng.' : 'Giữ nguyên, cố đạt số lần cao nhất ở mọi hiệp.';
    return out;
  }

  /* ---------- đổi bài ---------- */
  function swapsFor(code, swaps, s) {
    const g = (swaps || []).find(x => x.includes(code));
    if (!g) return [];
    return g.filter(k => k !== code && (k !== 'tbar' || (s && s.landmineBar)));
  }

  /* ---------- buổi tập hôm nay ----------
     sessions: [{date, day, status}] ; mode 4: cố định T2 A, T3 B, T5 C, T6 D ; mode 3: xoay vòng A→B→C→D. */
  const LETTERS = ['A', 'B', 'C', 'D'];
  const FIXED = { 1: 'A', 2: 'B', 4: 'C', 5: 'D' };
  function planToday(o) {
    const today = o.today, mode = o.mode || 4, skips = o.skips || [];
    const done = (o.sessions || []).filter(x => x.status === 'done').sort((a, b) => a.date < b.date ? -1 : 1);
    const active = (o.sessions || []).find(x => x.status === 'active');
    const doneToday = done.find(x => x.date === today);
    if (active) return { type: 'train', day: active.day, resume: true };
    if (mode === 3) {
      const last = done[done.length - 1];
      const next = last ? LETTERS[(LETTERS.indexOf(last.day) + 1) % 4] : 'A';
      if (doneToday) return { type: 'done', day: doneToday.day, next };
      if (last && daysBetween(last.date, today) < 2) return { type: 'rest', next, reason: 'Hôm qua đã tập. Không tập hai ngày liền.' };
      return { type: 'train', day: next };
    }
    const dow = parseYmd(today).getDay();
    // buổi bị lỡ: ngày tập cố định gần nhất trong tuần này (từ thứ Hai), trước hôm nay, chưa tập và chưa bỏ qua
    let missed = null;
    for (let back = 1; back <= 6; back++) {
      const d = new Date(parseYmd(today).getTime() - back * DAY); const dd = d.getDay();
      if (dd === 0) break; // qua Chủ nhật là sang tuần trước
      const L = FIXED[dd]; if (!L) continue;
      const date = ymd(d);
      const did = done.some(x => x.day === L && x.date >= date);
      const skipped = skips.some(x => x.day === L && x.date === date);
      if (!did && !skipped) missed = { day: L, date };
      break;
    }
    if (doneToday) return { type: 'done', day: doneToday.day, next: nextFixed(today) };
    if (FIXED[dow]) return { type: 'train', day: FIXED[dow], missed };
    return { type: 'rest', next: nextFixed(today), missed };
  }
  function nextFixed(today) {
    for (let i = 1; i <= 7; i++) {
      const d = new Date(parseYmd(today).getTime() + i * DAY);
      if (FIXED[d.getDay()]) return FIXED[d.getDay()];
    }
  }
  function nextFixedDate(today) {
    for (let i = 1; i <= 7; i++) {
      const d = new Date(parseYmd(today).getTime() + i * DAY);
      if (FIXED[d.getDay()]) return ymd(d);
    }
  }

  /* ---------- tìm kiếm không dấu ---------- */
  const fold = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();

  /* ---------- kiểm tra file nhập ---------- */
  function validateImport(obj) {
    const err = [];
    if (!obj || typeof obj !== 'object') return ['File không phải dữ liệu JSON hợp lệ.'];
    if (obj.app !== 'App HomeGym') err.push('File không phải bản sao lưu của App HomeGym.');
    if (typeof obj.version !== 'number') err.push('Thiếu số phiên bản dữ liệu.');
    if (!Array.isArray(obj.sessions)) err.push('Thiếu danh sách buổi tập.');
    else obj.sessions.forEach((s, i) => { if (!s || !s.id || !/^\d{4}-\d{2}-\d{2}$/.test(s.date || '') || !Array.isArray(s.items)) err.push(`Buổi tập thứ ${i + 1} bị lỗi.`); });
    if (obj.body && !Array.isArray(obj.body)) err.push('Dữ liệu cân nặng bị lỗi.');
    if (obj.settings && typeof obj.settings !== 'object') err.push('Cài đặt bị lỗi.');
    return err.slice(0, 5);
  }

  const L = {
    LB_KG, BOWFLEX, SMITH_BAR, CABLE_STEP, DEFAULT_SETTINGS, START_HINT,
    lbToKg, kgToLb, fmtNum, fmtW, inputToLb, snap, r2,
    perSideLoads, levelsFor, smithBreakdown, nextLevel, prevLevel,
    parseDose, parseMove, cycleWeek, setsForWeek, suggest, swapsFor,
    planToday, nextFixed, nextFixedDate, ymd, parseYmd, daysBetween, fold, validateImport
  };
  if (typeof module !== 'undefined') module.exports = L; else root.L = L;
})(this);
