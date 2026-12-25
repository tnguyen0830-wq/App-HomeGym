/* App HomeGym — giao diện. Dùng E, D, W, C, META, SWAPS (data.js), draw/svg/wave (figure.js), L (logic.js), Store (store.js). */
(() => {
  'use strict';
  const qs = (s, r = document) => r.querySelector(s);
  const app = qs('#app'), dlg = qs('#dlg');
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const today = () => L.ymd(new Date());
  const DOW = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const dmy = (s) => { const d = L.parseYmd(s); return `${d.getDate()}/${d.getMonth() + 1}`; };
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let S = { settings: null, sessions: [], body: [] };
  let cur = null;      // buổi đang tập
  let ed = null;       // ô nhập hiệp đang mở {key, w, reps}
  let showSteps = false;

  /* ---------- tiện ích ---------- */
  const U = () => S.settings.unit;
  const fw = (lb) => L.fmtW(lb, U());
  const eqOf = (code) => META[code].eq;
  const levels = (code) => L.levelsFor(eqOf(code), S.settings);
  const week = () => L.cycleWeek(S.settings.cycleStart, today());
  const dayRow = (letter) => D.find((d) => DAY_LETTER[d[0]] === letter);
  const dayTitle = (letter) => dayRow(letter)[2];
  const restFor = (code) => META[code].big ? S.settings.restBig : S.settings.restSmall;
  const needBenchNote = (code) => E[code].ghe && S.settings.bench === false && E[code].k;
  function toast(msg) {
    const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; t.setAttribute('role', 'status');
    document.body.appendChild(t); setTimeout(() => t.remove(), 2600);
  }
  async function saveSettings() { await Store.set('settings', S.settings); applyTheme(); }
  async function saveCur() { if (cur) await Store.putSession(cur); }
  function applyTheme() {
    const t = S.settings.theme;
    if (t === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = t;
  }

  /* ---------- lịch sử ---------- */
  function history(code, excludeId) {
    const out = [];
    for (const s of S.sessions) {
      if (s.status !== 'done' || s.id === excludeId) continue;
      for (const it of s.items) {
        if (it.code !== code || it.skipped || !it.sets.length) continue;
        const ws = it.sets.map((x) => x.w).filter((x) => x != null);
        out.push({ date: s.date, weight: ws.length ? Math.max(...ws) : null, reps: it.sets.map((x) => x.reps), hiTarget: it.sug && it.sug.hi, feel: it.feel, sets: it.sets });
      }
    }
    return out.sort((a, b) => a.date < b.date ? -1 : 1);
  }
  function suggestion(code, t, excludeId) {
    return L.suggest({ code, eq: eqOf(code), target: t, history: history(code, excludeId), levels: levels(code), today: today(), week: week(), unit: U() });
  }
  /* Ghi chú cách ghi tạ, theo dụng cụ */
  function weightNote(code, lb) {
    const eq = eqOf(code);
    if (lb == null) return '';
    if (eq === 'smith') {
      const b = L.smithBreakdown(lb, S.settings.plates);
      const side = lb <= L.SMITH_BAR ? 'thanh không' : b ? 'mỗi bên: ' + b.map((x) => fw(x)).join(' + ') : 'mỗi bên ' + fw((lb - 35) / 2);
      return `Tổng (thanh 35 lb + bánh) · ${side}`;
    }
    if (eq === 'cable') return `Số trên khối tạ · tay kéo khoảng ${fw(lb / 2)}`;
    if (eq === 'db') return 'Mỗi quả';
    if (eq === 'mine') return 'Tổng bánh lắp trên đòn';
    return '';
  }

  /* ---------- hình chuyển động ---------- */
  // Thảm tập dưới chân ma-nơ-canh, vẽ trước hình người
  const MAT = '<ellipse cx="100" cy="187" rx="90" ry="6" fill="#0008"/><path d="M12 182L188 182L178 191L22 191Z" fill="#1d1d20"/>';
  const drawS = (x, t) => MAT + draw(x, t);
  const svgS = (x, t, c) => svg(x, t, c).replace(/(<svg[^>]*>)/, '$1' + MAT);
  const anim = new Map(); let raf = 0;
  const tick = (t) => { for (const [el, x] of anim) { if (!el.isConnected) { anim.delete(el); continue; } el.innerHTML = drawS(x, wave(t)); } raf = anim.size ? requestAnimationFrame(tick) : 0; };
  function animate(el, x) { if (!el || !x.b) return; anim.set(el, x); if (!raf) raf = requestAnimationFrame(tick); }
  function bindAuto() { if (still) return; document.querySelectorAll('[data-auto]').forEach((el) => { const x = figOf(el.dataset.auto); animate(el.querySelector('svg'), x); }); }
  const figOf = (key) => { const [k, i] = key.split(':'); return k === 'w' ? W[+i] : k === 'c' ? C[+i] : E[k]; };
  const has3D = () => !!window.Fig3D;
  // bản đồ cơ: hình người trước/sau, cơ đang tập tô đỏ
  const muscleCard = (e, open) => window.MuscleMap ? `<details class="card mmcard"${open ? ' open' : ''}><summary><h3 style="display:inline">Cơ được tập</h3> <span class="small mut">${esc(e.w)}</span></summary>${MuscleMap.svg(e.m, { label: 'Cơ được tập: ' + e.w })}</details>` : '';
  const pics = (x, key) => has3D()
    ? `<div class="fig" data-live="${key}" data-play="0">${svgS(x, 0)}</div><p class="hint3d">Kéo ngang để xoay hình</p>`
    : x.b
    ? `<div class="pics" data-pics="${key}" data-live="${key}"><figure>${svgS(x, 0)}<figcaption>${x.cap ? x.cap[0] : 'Đầu'}</figcaption></figure><figure>${svgS(x, 1, 'mvg')}<figcaption>${x.cap ? x.cap[1] : 'Cuối'}</figcaption></figure></div>`
    : `<div class="pics one" data-live="${key}">${svgS(x, 0)}</div>`;

  /* ---------- hình 3D: thay hình vẽ khi máy hỗ trợ WebGL ---------- */
  const live3D = new Map(); let thumbQ = [], thumbBusy = false;
  /* ---------- video thật (nếu có trong thư mục videos/) ---------- */
  // bài tập: videos/<mã bài>.mp4 · khởi động: videos/warm-1.mp4 … · giãn cơ: videos/cool-1.mp4 …
  const vidName = (key) => { const [k, i] = key.split(':'); return k === 'w' ? `warm-${+i + 1}` : k === 'c' ? `cool-${+i + 1}` : k; };
  const vidSeen = new Map();
  function hasVideo(key) {
    if (!vidSeen.has(key)) vidSeen.set(key, fetch(`videos/${vidName(key)}.mp4`, { method: 'HEAD' }).then((r) => r.ok && /video|octet/.test(r.headers.get('content-type') || 'video')).catch(() => false));
    return vidSeen.get(key);
  }
  function showVideo(el, key) {
    const box = document.createElement('div'); box.className = 'fig vid'; box.dataset.video = key;
    const v = document.createElement('video'); Object.assign(v, { muted: true, loop: true, playsInline: true, autoplay: !still, src: `videos/${vidName(key)}.mp4` });
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-label', figOf(key).n + ', video mẫu');
    if (!v.autoplay) v.preload = 'metadata';
    v.addEventListener('error', () => { vidSeen.set(key, Promise.resolve(false)); });
    const sync = () => { const b = qs(`[data-act="play"][data-key="${key}"]`); if (b) { b.textContent = v.paused ? 'Xem chuyển động' : 'Dừng'; b.setAttribute('aria-pressed', !v.paused); } };
    v.addEventListener('play', sync); v.addEventListener('pause', sync);
    box.appendChild(v); el.replaceWith(box);
    const hint = box.nextElementSibling; if (hint && hint.classList.contains('hint3d')) hint.remove();
    live3D.set(key, { play(on) { on ? v.play().catch(() => { }) : v.pause(); }, get playing() { return !v.paused; } });
  }
  function hydrate3D() {
    live3D.clear();
    document.querySelectorAll('[data-live]').forEach((el) => {
      const key = el.dataset.live, x = figOf(key);
      if (has3D()) live3D.set(key, Fig3D.mount(el, x, { play: el.dataset.play === '1' && !still && !!x.b, t: 0 }));
      hasVideo(key).then((ok) => { if (ok && el.isConnected) showVideo(el, key); });
    });
    if (!has3D()) return;
    thumbQ = [...document.querySelectorAll('[data-thumb]')];
    if (!thumbBusy) nextThumb();
  }
  function nextThumb() {
    const el = thumbQ.shift(); if (!el) { thumbBusy = false; return; }
    thumbBusy = true;
    if (el.isConnected) { try { el.innerHTML = `<img class="thumb3d" alt="" src="${Fig3D.thumb(figOf(el.dataset.thumb), 0, el.dataset.thumb)}">`; } catch (e) { console.warn(e); } }
    setTimeout(nextThumb, 0);
  }
  window.addEventListener('fig3d-ready', () => render());

  /* ---------- âm báo, rung, giữ màn hình sáng ---------- */
  let ac = null;
  const unlockAudio = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch { } };
  function beep() {
    try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch { }
    if (!ac) return;
    try {
      [0, 0.25].forEach((d) => {
        const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 880; o.type = 'sine';
        g.gain.setValueAtTime(0.0001, ac.currentTime + d); g.gain.exponentialRampToValueAtTime(0.12, ac.currentTime + d + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + d + 0.18);
        o.connect(g).connect(ac.destination); o.start(ac.currentTime + d); o.stop(ac.currentTime + d + 0.2);
      });
    } catch { }
  }
  let wl = null;
  async function keepAwake(on) {
    try {
      if (on && !wl && 'wakeLock' in navigator && document.visibilityState === 'visible') { wl = await navigator.wakeLock.request('screen'); wl.addEventListener('release', () => { wl = null; }); }
      if (!on && wl) { await wl.release(); wl = null; }
    } catch { wl = null; }
  }

  /* ---------- đồng hồ (theo mốc kết thúc, không đếm từng giây) ---------- */
  const left = (t) => Math.max(0, Math.ceil((t.endAt - Date.now()) / 1000));
  const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  setInterval(clockTick, 250);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { clockTick(); if (route()[0] === 'tap') keepAwake(true); } });
  function clockTick() {
    if (!cur) return;
    if (cur.timer) {
      const s = left(cur.timer);
      document.querySelectorAll('[data-clock=timer]').forEach((el) => { el.textContent = mmss(s); });
      if (s <= 0) { beep(); onTimerEnd(); }
    }
    if (cur.rest && !cur.rest.fired) {
      const s = left(cur.rest);
      document.querySelectorAll('[data-clock=rest]').forEach((el) => { el.textContent = mmss(s); });
      if (s <= 0) { cur.rest.fired = true; beep(); saveCur(); render(); }
    }
  }
  function startTimer(sec, kind) { cur.timer = { endAt: Date.now() + sec * 1000, total: sec, kind }; saveCur(); render(); }
  function startRest(code) { cur.rest = { endAt: Date.now() + restFor(code) * 1000, total: restFor(code) }; }
  function onTimerEnd() {
    const t = cur.timer; cur.timer = null;
    if (t.kind === 'set') { logSet(t.total); return; }
    // khởi động / giãn cơ
    const mv = moveNow(); const p = L.parseMove(mv.d);
    if (cur.round + 1 < p.rounds) { cur.round++; toast(p.perSide ? 'Đổi bên' : 'Lần tiếp theo'); }
    else cur.moveDone = true;
    saveCur(); render();
  }

  /* ---------- định tuyến ---------- */
  const route = () => (location.hash.replace(/^#\/?/, '') || 'hom-nay').split('/');
  window.addEventListener('hashchange', () => { ed = null; showSteps = false; render(); window.scrollTo(0, 0); });

  function render() {
    if (!S.settings) return; // dữ liệu chưa đọc xong
    const [r, arg] = route();
    const working = r === 'tap' && cur;
    document.body.classList.toggle('working', !!working);
    document.body.classList.toggle('resting', !!(working && cur.rest && cur.phase === 'main'));
    document.querySelectorAll('nav.tabs a').forEach((a) => a.toggleAttribute('aria-current', false));
    const tab = qs(`nav.tabs a[data-tab="${working ? '' : r}"]`); if (tab) tab.setAttribute('aria-current', 'page');
    keepAwake(!!working);
    if (working) app.innerHTML = viewWorkout();
    else if (r === 'thu-vien') app.innerHTML = arg && E[arg] ? viewExercise(arg) : viewLibrary();
    else if (r === 'tien-bo') app.innerHTML = viewProgress();
    else if (r === 'cai-dat') app.innerHTML = viewSettings();
    else { if (r !== 'hom-nay') qs('nav.tabs a[data-tab="hom-nay"]').setAttribute('aria-current', 'page'); app.innerHTML = viewToday(); }
    hydrate3D(); if (!has3D()) bindAuto();
    afterRender && afterRender(); afterRender = null;
  }
  let afterRender = null;

  /* ===================== 1. HÔM NAY ===================== */
  function viewToday() {
    const t = today(), d = L.parseYmd(t);
    const plan = L.planToday({ today: t, mode: S.settings.mode, sessions: S.sessions, skips: S.settings.skips });
    const wk = S.settings.cycleStart ? `Tuần ${week()}/8 của chu kỳ` : 'Tuần 1/8: làm quen động tác';
    let h = `<header class="top"><h1>Hôm nay</h1><span class="tag">${wk}</span></header><main class="stack">
      <p class="sub">${DOW[d.getDay()]}, ${d.getDate()}/${d.getMonth() + 1}</p>`;
    if (plan.missed) {
      h += `<div class="notice"><p><b>${DOW[L.parseYmd(plan.missed.date).getDay()]} chưa tập buổi ${plan.missed.day}.</b> Muốn tập bù hôm nay không?</p>
        <div class="row"><button class="ghost grow" data-act="makeup" data-day="${plan.missed.day}">Tập bù buổi ${plan.missed.day}</button><button class="ghost grow" data-act="skip" data-day="${plan.missed.day}" data-date="${plan.missed.date}">Bỏ qua</button></div></div>`;
    }
    if (plan.type === 'train') {
      h += dayCard(plan.day) + `<button class="primary huge" data-act="start" data-day="${plan.day}">${plan.resume ? 'Tập tiếp' : 'Bắt đầu tập'}</button>`;
      if (plan.resume) h += `<button class="ghost danger" data-act="endEarly" style="width:100%">Kết thúc buổi đang dở</button>`;
    } else if (plan.type === 'done') {
      h += `<div class="card"><h2 class="ok">Đã xong buổi ${plan.day} ✓</h2><p>Nghỉ ngơi, uống đủ nước. Ngày mai có thể đi bộ nhẹ.</p></div>` + nextCard(plan.next);
    } else {
      h += `<div class="card"><h2>Hôm nay nghỉ</h2><p>${plan.reason ? esc(plan.reason) + ' ' : ''}Đi bộ nhẹ 20–30 phút nếu thấy khỏe.</p></div>` + nextCard(plan.next);
    }
    return h + `<p class="small mut">App chỉ hướng dẫn tập, không chẩn đoán và không hứa hẹn kết quả. Hỏi bác sĩ nếu có bệnh tim, huyết áp cao, thoát vị đĩa đệm hoặc mới phẫu thuật.</p></main>`;
  }
  function dayCard(letter) {
    const r = dayRow(letter);
    return `<div class="card"><div class="label">Buổi ${letter}${S.settings.mode === 4 ? ' · ' + r[1] : ''}</div><h2>${esc(r[2].replace(/^Buổi .: /, '').replace(/^./, (c) => c.toUpperCase()))}</h2>
      <ul class="list">${['Khởi động · 8 phút', ...r[3].map(([k, dose]) => `<a href="#/thu-vien/${k}">${esc(E[k].n)}</a><span class="mut small"> · ${esc(dose)}</span>`), 'Giãn cơ · 8 phút'].map((x) => `<li><span class="grow">${x}</span></li>`).join('')}</ul></div>`;
  }
  function nextCard(letter) {
    if (!letter) return '';
    const when = S.settings.mode === 4 ? DOW[L.parseYmd(L.nextFixedDate(today())).getDay()] : 'Buổi kế tiếp';
    return `<div class="card"><div class="label">${when}</div><h3>${esc(dayTitle(letter))}</h3></div>`;
  }

  /* ---------- bắt đầu / kết thúc buổi ---------- */
  async function startSession(letter) {
    if (cur) { location.hash = '#/tap'; return; }
    if (!S.settings.cycleStart) { S.settings.cycleStart = today(); await saveSettings(); }
    const id = 's' + Date.now();
    const items = dayRow(letter)[3].map(([code, dose], i) => {
      const t = L.parseDose(dose);
      return { slot: i, code, orig: code, dose, t, sug: suggestion(code, t, id), sets: [], feel: null, skipped: false };
    });
    cur = { id, date: today(), day: letter, status: 'active', startedAt: Date.now(), week: week(), phase: 'warm', wi: 0, ci: 0, xi: 0, round: 0, moveDone: false, safety: {}, items, rest: null, timer: null };
    S.sessions.push(cur); await saveCur();
    location.hash = '#/tap';
  }
  async function finishSession() {
    cur.status = 'done'; cur.endedAt = Date.now(); cur.rest = cur.timer = null;
    await saveCur(); const d = cur.day; cur = null; keepAwake(false);
    location.hash = '#/hom-nay'; toast(`Xong buổi ${d}. Nghỉ ngơi tốt.`);
  }

  /* ===================== 2. ĐANG TẬP ===================== */
  const moveNow = () => cur.phase === 'warm' ? W[cur.wi] : C[cur.ci];
  function viewWorkout() {
    const total = W.length + cur.items.length + C.length;
    const pos = cur.phase === 'warm' ? cur.wi : cur.phase === 'main' ? W.length + cur.xi : cur.phase === 'cool' ? W.length + cur.items.length + cur.ci : total;
    const phaseName = { warm: 'Khởi động', main: 'Bài tập', cool: 'Giãn cơ', end: 'Tổng kết' }[cur.phase];
    let h = `<header class="top"><button class="ghost iconbtn" data-act="exit" aria-label="Thoát, giữ dữ liệu">✕</button><div class="grow" style="flex:1"><div class="label">Buổi ${cur.day} · ${phaseName}</div><div class="prog"><i style="width:${Math.round(pos / total * 100)}%"></i></div></div>
      <button class="ghost danger" data-act="pain">Tôi bị đau</button></header><main class="stack">`;
    if (cur.phase === 'warm' || cur.phase === 'cool') h += viewMove();
    else if (cur.phase === 'main') h += viewItem();
    else h += viewEnd();
    h += '</main>';
    if (cur.rest && cur.phase === 'main') h += restBar();
    return h;
  }
  function viewMove() {
    const warm = cur.phase === 'warm', list = warm ? W : C, i = warm ? cur.wi : cur.ci, mv = list[i];
    const p = L.parseMove(mv.d), key = (warm ? 'w:' : 'c:') + i;
    let h = `<div class="label">${warm ? 'Khởi động' : 'Giãn cơ'} ${i + 1}/${list.length}</div>
      <div class="fig" data-auto="${key}" data-live="${key}" data-play="1">${svgS(mv, 0)}</div><h2>${esc(mv.n)}</h2><p class="hot" style="font-weight:700">${esc(mv.d)}</p><p>${esc(mv.p)}</p>`;
    if (p.sec) {
      const running = cur.timer && cur.timer.kind === 'move';
      const roundTxt = p.rounds > 1 ? `<p class="label" style="text-align:center">${p.perSide ? 'Bên' : 'Lần'} ${cur.round + 1}/${p.rounds}</p>` : '';
      h += `<div class="card clock">${roundTxt}<div class="num" data-clock="timer">${mmss(running ? left(cur.timer) : p.sec)}</div>
        ${cur.moveDone ? '<p class="ok" style="text-align:center;font-weight:700">Xong ✓</p>' : running
          ? `<button class="ghost" style="width:100%" data-act="stopMove">Dừng</button>`
          : `<button class="primary huge" data-act="startMove" data-sec="${p.sec}">${cur.round > 0 && p.perSide ? 'Đổi bên, bắt đầu' : 'Bắt đầu đếm'}</button>`}</div>`;
    }
    h += `<button class="${!p.sec || cur.moveDone ? 'primary' : 'ghost'} huge" data-act="nextMove">${i + 1 < list.length ? 'Tiếp' : warm ? 'Vào bài tập' : 'Xong giãn cơ'}</button>
      <div class="row"><button class="ghost grow" data-act="prevMove" ${i === 0 && warm ? 'disabled' : ''}>Trước</button><button class="ghost grow" data-act="skipPhase">${warm ? 'Bỏ qua khởi động' : 'Bỏ qua giãn cơ'}</button></div>`;
    return h;
  }
  function viewItem() {
    const it = cur.items[cur.xi], code = it.code, e = E[code], eq = eqOf(code), sug = it.sug;
    const lv = levels(code), target = sug.sets, done = it.sets.length;
    let h = `<div class="row"><span class="label grow">Bài ${cur.xi + 1}/${cur.items.length}${it.orig !== code ? ' · đã đổi bài' : ''}</span>
      <button class="ghost iconbtn" data-act="prevItem" ${cur.xi === 0 ? 'disabled' : ''} aria-label="Bài trước">‹</button><button class="ghost iconbtn" data-act="nextItem" aria-label="Bài sau">›</button></div>`;
    // nhắc an toàn trước hiệp đầu tiên
    const gate = eq === 'smith' && !cur.safety.smith ? 'smith' : eq === 'db' && !cur.safety.db ? 'db' : null;
    if (gate) {
      h += gate === 'smith'
        ? `<div class="warn"><h3>Trước hiệp Smith đầu tiên</h3><ul><li>Đặt chốt an toàn thấp hơn điểm cuối của động tác một chút.</li><li>Thử móc khóa thanh khi chưa lắp tạ.</li><li>Kẹp chặt bánh tạ, kiểm tra cáp và móc khóa.</li></ul><button class="primary" style="width:100%" data-act="safe" data-k="smith">Đã kiểm tra</button></div>`
        : `<div class="warn"><h3>Trước khi dùng tạ đơn</h3><ul><li>Chỉ xoay núm khi tạ nằm trong khay. Hai đầu phải cùng một số.</li><li>Nhấc nhẹ lên vài cm để chắc các bánh đã khóa.</li><li>Cầm vào tay nắm, không cầm vào bánh tạ. Không thả rơi.</li></ul><button class="primary" style="width:100%" data-act="safe" data-k="db">Đã kiểm tra</button></div>`;
    }
    h += `<div class="fig" data-auto="${code}" data-live="${code}" data-play="1">${svgS(e, 0)}</div>
      <h2>${esc(e.n)}</h2><p class="sub small">${esc(e.w)} · ${EQ_NAME[eq]}</p>
      <p style="font-weight:700">${target} hiệp × ${sug.lo}${sug.hi !== sug.lo ? '–' + sug.hi : ''} ${it.t.timed ? 'giây' : 'lần'}${it.t.perSide ? ' mỗi bên' : ''}${it.t.note ? ', ' + esc(it.t.note) : ''}${target !== it.t.sets ? ` <span class="tag">tuần ${cur.week}</span>` : ''}</p>`;
    h += muscleCard(e, false);
    if (lv.length) {
      h += `<div class="card"><div class="label">Mức tạ gợi ý</div>${sug.weight != null ? `<div class="sug"><span class="big">${fw(sug.weight)}</span><span class="mut small">${esc(weightNote(code, sug.weight))}</span></div>` : ''}<p class="small" style="margin:4px 0 0">${esc(sug.reason)}</p></div>`;
    } else h += `<div class="card"><p class="small" style="margin:0">${esc(sug.reason)}</p></div>`;
    if (needBenchNote(code)) h += `<div class="notice"><b>Chưa có ghế:</b> ${esc(e.k.replace(/^Chưa có ghế[^:]*:\s*/, ''))}</div>`;
    if (it.t.perSide) h += `<div class="notice">Tập từng bên: làm đủ số lần bên này, <b>đổi bên</b>, rồi mới bấm Xong hiệp.</div>`;
    h += `<p class="small"><b>Kỹ thuật:</b> ${esc(e.s[2])}</p>
      <button class="ghost" style="width:100%" data-act="steps" aria-expanded="${showSteps}">${showSteps ? 'Ẩn các bước' : 'Xem đủ các bước và lỗi hay gặp'}</button>
      ${showSteps ? `<div class="card"><ol class="steps">${e.s.map((s) => `<li>${esc(s)}</li>`).join('')}</ol><p><b>Lỗi hay gặp:</b> ${esc(e.l)}</p>${e.k ? `<p><b>Cách thay thế:</b> ${esc(e.k)}</p>` : ''}</div>` : ''}`;
    // các hiệp đã ghi
    if (done) h += `<ul class="list sets">${it.sets.map((s, i) => `<li><span class="grow">Hiệp ${i + 1}: <span class="num">${s.w != null ? fw(s.w) + ' × ' : ''}${s.reps}${it.t.timed ? ' giây' : ''}</span></span>
      <button class="ghost iconbtn" data-act="editSet" data-i="${i}" aria-label="Sửa hiệp ${i + 1}">✎</button><button class="ghost iconbtn" data-act="delSet" data-i="${i}" aria-label="Xóa hiệp ${i + 1}">🗑</button></li>`).join('')}</ul>`;
    if (!gate) {
      const wantMore = done < target || it.more;
      if (wantMore) h += editor(it, lv);
      else if (!it.feel) h += `<div class="card"><h3>Bài này thấy thế nào?</h3><div class="feel" style="margin-top:10px"><button class="ghost" data-act="feel" data-v="easy">Dễ</button><button class="ghost" data-act="feel" data-v="ok">Vừa</button><button class="ghost" data-act="feel" data-v="hard">Nặng</button></div></div>`;
      else h += `<p class="ok" style="font-weight:700">Xong bài ✓ · thấy ${{ easy: 'dễ', ok: 'vừa', hard: 'nặng' }[it.feel]}</p>
        <button class="primary huge" data-act="nextItem">${cur.xi + 1 < cur.items.length ? 'Bài tiếp' : 'Sang giãn cơ'}</button>
        <button class="ghost" style="width:100%" data-act="more">Thêm một hiệp</button>`;
    }
    const sw = L.swapsFor(code, SWAPS, S.settings);
    h += `<div class="row">${sw.length ? `<button class="ghost grow" data-act="swap">Đổi bài</button>` : ''}<button class="ghost grow" data-act="skipItem">Bỏ bài này</button></div>`;
    return h;
  }
  /* Ô nhập hiệp: điền sẵn theo lần trước */
  function editor(it, lv) {
    const key = cur.xi + ':' + it.code + ':' + it.sets.length;
    if (!ed || ed.key !== key) {
      const prev = it.sets[it.sets.length - 1];
      const hist = history(it.code, cur.id).pop();
      const hs = hist && (hist.sets[it.sets.length] || hist.sets[hist.sets.length - 1]);
      const w = prev ? prev.w : it.sug.weight != null ? it.sug.weight : hs && hs.w != null ? L.snap(hs.w, lv) : lv[0];
      const reps = prev ? prev.reps : hs ? hs.reps : it.sug.lo;
      ed = { key, w: lv.length ? (w ?? lv[0]) : null, reps };
    }
    const n = it.sets.length + 1, timed = it.t.timed;
    const running = cur.timer && cur.timer.kind === 'set';
    let h = `<div class="card stack"><h3>Hiệp ${n}${n <= it.sug.sets ? '/' + it.sug.sets : ' (thêm)'}</h3>`;
    if (lv.length) h += `<div><div class="label">Tạ · ${esc(weightNote(it.code, ed.w))}</div><div class="stepper"><button data-act="w" data-d="-1" aria-label="Giảm tạ">−</button>
      <button class="val" data-act="typeW" aria-label="Gõ số tạ"><span class="num">${fw(ed.w)}</span><small>chạm để gõ số</small></button><button data-act="w" data-d="1" aria-label="Tăng tạ">+</button></div></div>`;
    if (timed && running) {
      h += `<div class="clock"><div class="num" data-clock="timer">${mmss(left(cur.timer))}</div></div><button class="ghost huge" data-act="stopSet">Dừng, ghi số giây đã giữ</button>`;
    } else {
      h += `<div><div class="label">${timed ? 'Số giây' : 'Số lần'}</div><div class="stepper"><button data-act="r" data-d="-1" aria-label="Giảm">−</button>
        <div class="val"><span class="num">${ed.reps}</span><small>${timed ? 'giây' : 'lần'}</small></div><button data-act="r" data-d="1" aria-label="Tăng">+</button></div></div>`;
      h += timed ? `<button class="primary huge" data-act="startSet">Bắt đầu đếm ${ed.reps} giây</button><button class="ghost" style="width:100%" data-act="done">Ghi ${ed.reps} giây, không đếm</button>`
        : `<button class="primary huge" data-act="done">Xong hiệp ${n}</button>`;
    }
    return h + '</div>';
  }
  function restBar() {
    const s = left(cur.rest), fired = cur.rest.fired || s <= 0;
    return `<div class="timer ${fired ? 'done' : ''}" role="timer" aria-label="Đồng hồ nghỉ"><div class="row"><span class="grow" style="font-weight:700">${fired ? 'Hết giờ nghỉ. Vào hiệp tiếp!' : 'Nghỉ giữa hiệp'}</span></div>
      <div class="num" data-clock="rest">${mmss(s)}</div><div class="row">${fired ? '' : '<button data-act="rest15">+15 giây</button>'}<button data-act="restSkip">${fired ? 'Đóng' : 'Bỏ qua'}</button></div></div>`;
  }
  function viewEnd() {
    const did = cur.items.filter((x) => x.sets.length);
    return `<h2>Tổng kết buổi ${cur.day}</h2><div class="card"><ul class="list">${cur.items.map((x) => `<li><span class="grow">${esc(E[x.code].n)}<br><span class="small mut">${x.skipped ? 'Bỏ qua' : x.sets.length ? x.sets.map((s) => (s.w != null ? fw(s.w) + '×' : '') + s.reps).join(', ') + (x.t.timed ? ' giây' : '') : 'Chưa ghi'}</span></span></li>`).join('')}</ul></div>
      <p>${did.length}/${cur.items.length} bài có ghi, ${did.reduce((a, x) => a + x.sets.length, 0)} hiệp.</p>
      <button class="primary huge" data-act="finish">Kết thúc buổi</button><button class="ghost" style="width:100%" data-act="backCool">Quay lại</button>`;
  }
  function logSet(sec) {
    const it = cur.items[cur.xi];
    it.sets.push({ w: ed && ed.w != null ? ed.w : null, reps: sec != null ? sec : ed.reps, at: Date.now() });
    if (it.more) it.more = false;
    startRest(it.code); ed = null; saveCur(); render();
  }
  function gotoItem(i) {
    cur.timer = null; ed = null; showSteps = false;
    if (i < 0) { cur.phase = 'warm'; cur.wi = W.length - 1; cur.round = 0; cur.moveDone = false; }
    else if (i >= cur.items.length) { cur.phase = 'cool'; cur.ci = 0; cur.round = 0; cur.moveDone = false; cur.rest = null; }
    else cur.xi = i;
    saveCur(); render(); window.scrollTo(0, 0);
  }

  /* ===================== 3. THƯ VIỆN ===================== */
  const lib = { q: '', g: '', eq: '' };
  function viewLibrary() {
    const groups = [...new Set(Object.values(E).map((e) => e.g0))];
    const eqs = [...new Set(Object.values(META).map((m) => m.eq))];
    const chip = (kind, v, label) => `<button data-act="filter" data-k="${kind}" data-v="${esc(v)}" aria-pressed="${lib[kind] === v}">${esc(label)}</button>`;
    return `<header class="top"><h1>Thư viện</h1><span class="tag">30 bài</span></header><main class="stack">
      <input type="search" id="q" placeholder="Tìm tên bài, không cần dấu" value="${esc(lib.q)}" aria-label="Tìm bài tập">
      <div class="chips" aria-label="Nhóm cơ">${chip('g', '', 'Mọi nhóm cơ')}${groups.map((g) => chip('g', g, g)).join('')}</div>
      <div class="chips" aria-label="Dụng cụ">${chip('eq', '', 'Mọi dụng cụ')}${eqs.map((q) => chip('eq', q, EQ_NAME[q])).join('')}</div>
      <div class="exlist" id="exlist">${libItems()}</div>
      <section class="stack" style="margin-top:20px"><h2>Khởi động</h2>${W.map((m, i) => moveCard(m, 'w:' + i)).join('')}<h2>Giãn cơ</h2>${C.map((m, i) => moveCard(m, 'c:' + i)).join('')}</section></main>`;
  }
  function libItems() {
    const q = L.fold(lib.q.trim());
    const list = Object.entries(E).filter(([k, e]) => (!lib.g || e.g0 === lib.g) && (!lib.eq || META[k].eq === lib.eq) && (!q || L.fold(e.n + ' ' + e.en + ' ' + e.w).includes(q)));
    return list.length ? list.map(([k, e]) => `<a class="exitem" href="#/thu-vien/${k}"><span data-thumb="${k}">${svgS(e, 0)}</span><b>${esc(e.n)}</b><span>${esc(e.g0)} · ${EQ_NAME[META[k].eq]}${e.ghe ? ' · cần ghế' : ''}</span></a>`).join('')
      : '<p class="mut">Không có bài nào khớp.</p>';
  }
  const moveCard = (m, key) => `<article class="card">${has3D() ? `<div class="fig" data-thumb="${key}" data-mv="${key}">${svgS(m, 0)}</div>` : pics(m, key)}<h3 style="margin-top:8px">${esc(m.n)}</h3><p class="hot" style="font-weight:700;margin:2px 0">${esc(m.d)}</p><p class="small" style="margin:0">${esc(m.p)}</p>${m.b || has3D() ? `<button class="ghost" style="margin-top:8px" data-act="play" data-key="${key}" aria-pressed="false">Xem chuyển động</button>` : ''}</article>`;
  function viewExercise(k) {
    const e = E[k], m = META[k];
    const when = D.flatMap((d) => d[3].filter((r) => r[0] === k).map((r) => `${d[1]}: ${r[1]}`)).join('; ');
    const sw = L.swapsFor(k, SWAPS, S.settings);
    const hist = history(k).slice(-12).reverse();
    return `<header class="top"><a class="btn ghost iconbtn" href="#/thu-vien" aria-label="Quay lại thư viện">‹</a><h1 style="font-size:28px">${esc(e.n)}</h1></header><main class="stack">
      ${pics(e, k)}${k === 'plank' && !has3D() ? '' : `<button class="ghost" style="width:100%" data-act="play" data-key="${k}" aria-pressed="false">Xem chuyển động</button>`}
      <p class="sub">${esc(e.en)}. Cơ chính: ${esc(e.w.toLowerCase())}.${e.ghe ? ' Cần ghế tập.' : ''} Dụng cụ: ${EQ_NAME[m.eq]}.</p>
      <p class="hot" style="font-weight:700">${esc(when || 'Bài thay thế, đổi vào cho đỡ chán')}</p>
      ${muscleCard(e, true)}
      <div class="card"><h3>Các bước</h3><ol class="steps">${e.s.map((s) => `<li>${esc(s)}</li>`).join('')}</ol><p><b>Lỗi hay gặp:</b> ${esc(e.l)}</p>${e.k ? `<p style="margin:0"><b>Cách thay thế:</b> ${esc(e.k)}</p>` : ''}</div>
      ${sw.length ? `<p><b>Có thể đổi với:</b> ${sw.map((x) => `<a href="#/thu-vien/${x}">${esc(E[x].n)}</a>`).join(', ')}</p>` : ''}
      <div class="card"><h3>Lịch sử tạ</h3>${hist.length ? `<ul class="list">${hist.map((x) => `<li><span class="grow">${dmy(x.date)}</span><span>${x.sets.map((s) => (s.w != null ? fw(s.w) + '×' : '') + s.reps).join(', ')}</span></li>`).join('')}</ul>` : '<p class="mut" style="margin:0">Chưa tập bài này.</p>'}</div>
      <a class="btn ghost" style="width:100%" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent(e.en + ' proper form')}">Tìm video người thật trên YouTube</a>
      <p class="small mut">Hình vẽ là minh họa đơn giản, góc khớp có thể khác theo vóc người.</p></main>`;
  }

  /* ===================== 4. TIẾN BỘ ===================== */
  const prog = { y: new Date().getFullYear(), m: new Date().getMonth(), code: '' };
  function viewProgress() {
    const done = S.sessions.filter((s) => s.status === 'done');
    const days = new Set(done.map((s) => s.date));
    // lịch tháng (tuần bắt đầu thứ Hai)
    const first = new Date(prog.y, prog.m, 1), nd = new Date(prog.y, prog.m + 1, 0).getDate(), off = (first.getDay() + 6) % 7, t = today();
    let cal = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((x) => `<b>${x}</b>`).join('') + '<span></span>'.repeat(off);
    for (let d = 1; d <= nd; d++) { const k = L.ymd(new Date(prog.y, prog.m, d)); cal += `<span class="${days.has(k) ? 'on' : ''} ${k === t ? 'today' : ''}" ${days.has(k) ? 'aria-label="Đã tập ngày ' + d + '"' : ''}>${d}</span>`; }
    // số buổi mỗi tuần, 8 tuần gần nhất
    const mon = L.parseYmd(t); mon.setDate(mon.getDate() - (mon.getDay() + 6) % 7);
    const wk = []; for (let i = 7; i >= 0; i--) { const a = new Date(mon); a.setDate(a.getDate() - 7 * i); const b = new Date(a); b.setDate(b.getDate() + 7); const A = L.ymd(a), B = L.ymd(b); wk.push({ label: `${a.getDate()}/${a.getMonth() + 1}`, n: done.filter((s) => s.date >= A && s.date < B).length }); }
    const mx = Math.max(4, ...wk.map((w) => w.n));
    // bài có lịch sử
    const codes = Object.keys(E).filter((k) => history(k).length);
    if (!codes.includes(prog.code)) prog.code = codes[0] || '';
    return `<header class="top"><h1>Tiến bộ</h1></header><main class="stack">
      <div class="card"><div class="row"><button class="ghost iconbtn" data-act="mon" data-d="-1" aria-label="Tháng trước">‹</button><h3 class="grow" style="text-align:center">Tháng ${prog.m + 1}/${prog.y}</h3><button class="ghost iconbtn" data-act="mon" data-d="1" aria-label="Tháng sau">›</button></div>
        <div class="cal" style="margin-top:8px">${cal}</div><p class="small mut" style="margin:8px 0 0">Ô đỏ là ngày đã tập.</p></div>
      <div class="card"><h3>Số buổi mỗi tuần</h3><div class="bars" style="margin-top:10px">${wk.map((w) => `<div><span>${w.n}</span><i style="height:${w.n / mx * 70}px"></i><span>${w.label}</span></div>`).join('')}</div></div>
      <div class="card stack"><h3>Mức tạ theo thời gian</h3>${codes.length ? `<select id="pcode" aria-label="Chọn bài">${codes.map((k) => `<option value="${k}" ${k === prog.code ? 'selected' : ''}>${esc(E[k].n)}</option>`).join('')}</select>${exChart(prog.code)}` : '<p class="mut" style="margin:0">Tập xong buổi đầu tiên để thấy biểu đồ.</p>'}</div>
      <div class="card stack"><h3>Cân nặng cơ thể <span class="tag">tùy chọn</span></h3>
        <div class="row"><input type="number" id="bw" inputmode="decimal" step="0.1" min="20" max="400" placeholder="Cân nặng (${U()})" aria-label="Cân nặng hôm nay" class="grow" style="flex:1"><button class="primary" data-act="addBw">Lưu</button></div>
        ${S.body.length >= 2 ? chart(S.body.map((b) => ({ date: b.date, v: U() === 'kg' ? L.lbToKg(b.lb) : b.lb })), U()) : ''}
        ${S.body.length ? `<ul class="list">${S.body.slice(-6).reverse().map((b) => `<li><span class="grow">${dmy(b.date)}</span><b>${fw(b.lb)}</b><button class="ghost iconbtn" data-act="delBw" data-d="${b.date}" aria-label="Xóa">🗑</button></li>`).join('')}</ul>` : ''}</div></main>`;
  }
  function exChart(code) {
    const h = history(code), byW = levels(code).length;
    const pts = h.map((x) => ({ date: x.date, v: byW ? (U() === 'kg' ? L.lbToKg(x.weight) : x.weight) : Math.max(...x.reps) }));
    let best = null;
    for (const x of h) { const v = byW ? x.weight : Math.max(...x.reps); if (!best || v > best.v) best = { v, x }; }
    const unit = byW ? U() : E[code] && code === 'plank' ? 'giây' : 'lần';
    const bestTxt = best ? (byW ? `${fw(best.v)} × ${Math.max(...best.x.sets.filter((s) => s.w === best.v).map((s) => s.reps))}` : `${best.v} ${unit}`) + ` (${dmy(best.x.date)})` : '';
    return (pts.length >= 2 ? chart(pts, unit) : '<p class="mut small" style="margin:0">Cần ít nhất 2 buổi để vẽ biểu đồ.</p>') + `<p style="margin:0"><b>Tốt nhất:</b> ${bestTxt}</p>`;
  }
  function chart(pts, unit) {
    const Wd = 320, Ht = 150, pl = 40, pb = 22, vs = pts.map((p) => p.v);
    let lo = Math.min(...vs), hi = Math.max(...vs); if (hi - lo < 1) { lo -= 1; hi += 1; }
    const X = (i) => pl + (pts.length === 1 ? 0 : i * (Wd - pl - 10) / (pts.length - 1)), Y = (v) => 10 + (hi - v) * (Ht - pb - 10) / (hi - lo);
    const d = pts.map((p, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(p.v).toFixed(1)}`).join('');
    return `<svg class="chart" viewBox="0 0 ${Wd} ${Ht}" role="img" aria-label="Biểu đồ theo thời gian, đơn vị ${unit}">
      <path d="M${pl} ${Ht - pb}H${Wd}" stroke="var(--line)"/><text x="${pl - 6}" y="${Y(hi) + 4}" text-anchor="end">${L.fmtNum(hi)}</text><text x="${pl - 6}" y="${Y(lo) + 4}" text-anchor="end">${L.fmtNum(lo)}</text>
      <path d="${d}" fill="none" stroke="var(--hot)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>${pts.map((p, i) => `<circle cx="${X(i).toFixed(1)}" cy="${Y(p.v).toFixed(1)}" r="3.5" fill="var(--hot)"/>`).join('')}
      <text x="${pl}" y="${Ht - 4}">${dmy(pts[0].date)}</text><text x="${Wd}" y="${Ht - 4}" text-anchor="end">${dmy(pts[pts.length - 1].date)}</text></svg>`;
  }

  /* ===================== 5. CÀI ĐẶT ===================== */
  const PLATE_SIZES = [2.5, 5, 10, 25, 35, 45];
  function viewSettings() {
    const s = S.settings;
    const opt = (key, v, label) => `<button data-act="opt" data-k="${key}" data-v="${v}" aria-pressed="${String(s[key]) === String(v)}">${label}</button>`;
    const pl = (lb) => (s.plates.find((p) => p.lb === lb) || { n: 0 }).n;
    return `<header class="top"><h1>Cài đặt</h1></header><main><div class="card">
      <div class="set"><div class="label">Đơn vị</div><div class="opt">${opt('unit', 'lb', 'lb')}${opt('unit', 'kg', 'kg')}</div></div>
      <div class="set"><div class="label">Ghế tập</div><div class="opt">${opt('bench', 'true', 'Đã có')}${opt('bench', 'false', 'Chưa có')}</div><p class="small mut" style="margin:6px 0 0">Chưa có ghế thì app hiện cách thay thế ở các bài cần ghế.</p></div>
      <div class="set"><div class="label">Đòn tạ rời cho landmine</div><div class="opt">${opt('landmineBar', 'true', 'Đã có')}${opt('landmineBar', 'false', 'Chưa có')}</div></div>
      <div class="set"><div class="label">Tạ tối đa mỗi bên cáp (lb trên khối tạ)</div><input type="number" id="cableMax" inputmode="numeric" min="12.5" step="12.5" value="${s.cableMax}"><p class="small mut" style="margin:6px 0 0">Mặc định 160 (bản 320 lb). Bản 400 lb thì nhập 200. Hãy kiểm tra trên máy thật.</p></div>
      <div class="set"><div class="label">Bánh tạ cho Smith (tổng số bánh)</div><div class="plates">${PLATE_SIZES.map((lb) => `<label>${L.fmtNum(lb)} lb <input type="number" inputmode="numeric" min="0" max="20" step="1" data-plate="${lb}" value="${pl(lb)}" aria-label="Số bánh ${L.fmtNum(lb)} lb"></label>`).join('')}</div><p class="small mut" style="margin:6px 0 0">Nhập số bánh có thật, chia đều hai bên. Smith tối đa: ${fw(L.levelsFor('smith', s).at(-1))}.</p></div>
      <div class="set"><div class="label">Giờ nghỉ (giây)</div><div class="row"><label class="grow">Bài lớn <input type="number" id="restBig" min="30" max="600" step="15" value="${s.restBig}"></label><label class="grow">Bài nhỏ <input type="number" id="restSmall" min="30" max="600" step="15" value="${s.restSmall}"></label></div></div>
      <div class="set"><div class="label">Số buổi mỗi tuần</div><div class="opt">${opt('mode', 4, '4 buổi (cố định)')}${opt('mode', 3, '3 buổi (xoay vòng)')}</div></div>
      <div class="set"><div class="label">Giao diện</div><div class="opt">${opt('theme', 'auto', 'Theo máy')}${opt('theme', 'light', 'Sáng')}${opt('theme', 'dark', 'Tối')}</div></div>
      <div class="set"><div class="label">Chu kỳ 8 tuần</div><p style="margin:0 0 8px">${s.cycleStart ? `Bắt đầu ${dmy(s.cycleStart)}. Đang ở tuần ${week()}/8.` : 'Bắt đầu khi bạn tập buổi đầu tiên.'}</p><button class="ghost" data-act="resetCycle">Bắt đầu lại từ tuần 1</button></div>
    </div>
    <div class="card stack"><h3>Dữ liệu</h3><p class="small mut" style="margin:0">Dữ liệu chỉ nằm trên máy này. Nên xuất file sao lưu thường xuyên.</p>
      <button class="ghost" data-act="export">Xuất dữ liệu (JSON)</button>
      <label class="btn ghost" for="importFile">Nhập dữ liệu từ file</label><input type="file" id="importFile" accept="application/json,.json" class="sr">
      <button class="ghost danger" data-act="wipe">Xóa toàn bộ dữ liệu</button></div>
    <p class="small mut" style="margin-top:14px">App HomeGym · dữ liệu bản ${Store.DATA_VERSION}</p></main>`;
  }

  /* ---------- hộp thoại ---------- */
  function ask(html, buttons) { // buttons: [{label, v, cls}]
    return new Promise((res) => {
      dlg.innerHTML = `<div class="in">${html}<div class="acts">${buttons.map((b, i) => `<button class="${b.cls || 'ghost'}" data-i="${i}">${b.label}</button>`).join('')}</div></div>`;
      const done = (v) => { dlg.close(); res(v); };
      dlg.onclick = (e) => { const b = e.target.closest('button[data-i]'); if (b) done(buttons[+b.dataset.i].v); };
      dlg.oncancel = (e) => { e.preventDefault(); done(null); };
      dlg.showModal();
    });
  }
  const confirmBox = (title, text, ok, danger) => ask(`<h2>${title}</h2><p>${text}</p>`, [{ label: ok, v: true, cls: danger ? 'primary' : 'primary' }, { label: 'Không', v: false }]);
  async function typeNumber(title, value, unitLabel) {
    const v = await new Promise((res) => {
      dlg.innerHTML = `<form class="in" method="dialog"><h2>${title}</h2><input type="number" id="numIn" inputmode="decimal" step="any" value="${value}" aria-label="${title}"> <p class="small mut">${unitLabel}</p>
        <div class="acts"><button class="primary" value="ok">Lưu</button><button class="ghost" value="no" formnovalidate>Hủy</button></div></form>`;
      dlg.onclick = null; dlg.oncancel = null;
      dlg.onclose = () => { dlg.onclose = null; res(dlg.returnValue === 'ok' ? qs('#numIn', dlg).value : null); };
      dlg.returnValue = ''; dlg.showModal(); qs('#numIn', dlg).select();
    });
    const n = parseFloat(String(v).replace(',', '.'));
    return Number.isFinite(n) && n >= 0 ? n : null;
  }
  async function onboarding() {
    const s = S.settings;
    const pick = async (title, text, opts) => ask(`<h2>${title}</h2><p>${text}</p>`, opts.map(([label, v], i) => ({ label, v, cls: i ? 'ghost' : 'primary' })));
    s.unit = (await pick('Chào bạn!', 'Bạn muốn xem tạ theo đơn vị nào? Có thể đổi trong Cài đặt.', [['lb (pound)', 'lb'], ['kg', 'kg']])) || 'lb';
    const b = await pick('Bạn đã có ghế tập chưa?', 'Nếu chưa, app sẽ chỉ cách thay thế ở các bài cần ghế.', [['Đã có ghế', true], ['Chưa có', false]]);
    s.bench = b == null ? false : b;
    await saveSettings(); render();
  }

  /* ---------- sự kiện ---------- */
  document.addEventListener('click', async (e) => {
    unlockAudio();
    const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
    const a = b.dataset.act, it = cur && cur.items[cur.xi];
    switch (a) {
      /* hôm nay */
      case 'start': return startSession(b.dataset.day);
      case 'makeup': return startSession(b.dataset.day);
      case 'skip': S.settings.skips.push({ day: b.dataset.day, date: b.dataset.date }); S.settings.skips = S.settings.skips.slice(-20); await saveSettings(); return render();
      case 'endEarly': if (await confirmBox('Kết thúc buổi đang dở?', 'Những hiệp đã ghi vẫn được giữ.', 'Kết thúc')) return finishSession(); return;
      /* đang tập */
      case 'exit': location.hash = '#/hom-nay'; return toast('Đã lưu. Bấm "Tập tiếp" để quay lại.');
      case 'pain': return pain();
      case 'startMove': startTimer(+b.dataset.sec, 'move'); return;
      case 'stopMove': cur.timer = null; saveCur(); return render();
      case 'nextMove': return nextMove(1);
      case 'prevMove': return nextMove(-1);
      case 'skipPhase': if (cur.phase === 'warm') { cur.phase = 'main'; cur.xi = 0; } else cur.phase = 'end'; cur.timer = null; saveCur(); render(); return window.scrollTo(0, 0);
      case 'safe': cur.safety[b.dataset.k] = true; saveCur(); return render();
      case 'steps': showSteps = !showSteps; return render();
      case 'w': { const lv = levels(it.code); const i = lv.indexOf(L.snap(ed.w, lv)); ed.w = lv[Math.max(0, Math.min(lv.length - 1, i + +b.dataset.d))]; return render(); }
      case 'typeW': { const lv = levels(it.code); const cv = U() === 'kg' ? Math.round(L.lbToKg(ed.w) * 10) / 10 : ed.w; const n = await typeNumber('Số tạ', cv, U() === 'kg' ? 'kg, app sẽ làm tròn về mức có trên dụng cụ' : 'lb, app sẽ làm tròn về mức có trên dụng cụ'); if (n != null) ed.w = L.inputToLb(n, U(), lv); return render(); }
      case 'r': ed.reps = Math.max(0, ed.reps + (+b.dataset.d) * (it.t.timed ? 5 : 1)); return render();
      case 'done': return logSet(null);
      case 'startSet': startTimer(ed.reps, 'set'); return;
      case 'stopSet': { const t = cur.timer; cur.timer = null; return logSet(Math.max(0, t.total - left(t))); }
      case 'editSet': return editSet(+b.dataset.i);
      case 'delSet': if (await confirmBox('Xóa hiệp này?', `Hiệp ${+b.dataset.i + 1} sẽ bị xóa.`, 'Xóa')) { it.sets.splice(+b.dataset.i, 1); it.feel = null; ed = null; saveCur(); render(); } return;
      case 'feel': it.feel = b.dataset.v; cur.rest = cur.rest && !cur.rest.fired ? cur.rest : null; saveCur(); return render();
      case 'more': it.more = true; ed = null; return render();
      case 'nextItem': return gotoItem(cur.xi + 1);
      case 'prevItem': return gotoItem(cur.xi - 1);
      case 'swap': return swap();
      case 'skipItem': if (await confirmBox('Bỏ bài này?', 'Bài này sẽ được ghi là bỏ qua trong buổi hôm nay.', 'Bỏ bài')) { it.skipped = true; gotoItem(cur.xi + 1); } return;
      case 'rest15': cur.rest.endAt += 15000; cur.rest.total += 15; saveCur(); return clockTick();
      case 'restSkip': cur.rest = null; saveCur(); return render();
      case 'finish': return finishSession();
      case 'backCool': cur.phase = 'cool'; cur.ci = C.length - 1; cur.round = 0; cur.moveDone = false; saveCur(); return render();
      /* thư viện */
      case 'filter': lib[b.dataset.k] = lib[b.dataset.k] === b.dataset.v ? '' : b.dataset.v; return render();
      case 'play': {
        let h3 = live3D.get(b.dataset.key);
        const mvBox = !h3 && has3D() && qs(`[data-mv="${b.dataset.key}"]`);
        if (!h3 && await hasVideo(b.dataset.key)) { const el = qs(`[data-mv="${b.dataset.key}"]`) || qs(`[data-pics="${b.dataset.key}"]`); if (el) { showVideo(el, b.dataset.key); h3 = live3D.get(b.dataset.key); } }
        if (!h3 && mvBox) { h3 = Fig3D.mount(mvBox, figOf(b.dataset.key), { play: false }); live3D.set(b.dataset.key, h3); }
        if (h3) { h3.play(!h3.playing); b.textContent = h3.playing ? 'Dừng' : 'Xem chuyển động'; return b.setAttribute('aria-pressed', h3.playing); }
        const box = qs(`[data-pics="${b.dataset.key}"]`), s = box.querySelector('.mvg'), x = figOf(b.dataset.key), cap = s.nextElementSibling;
        if (anim.has(s)) { anim.delete(s); s.innerHTML = drawS(x, 1); b.textContent = 'Xem chuyển động'; cap.textContent = x.cap ? x.cap[1] : 'Cuối'; }
        else { animate(s, x); b.textContent = 'Dừng'; cap.textContent = 'Chuyển động'; }
        return b.setAttribute('aria-pressed', anim.has(s));
      }
      /* tiến bộ */
      case 'mon': prog.m += +b.dataset.d; if (prog.m < 0) { prog.m = 11; prog.y--; } if (prog.m > 11) { prog.m = 0; prog.y++; } return render();
      case 'addBw': { const v = parseFloat(qs('#bw').value.replace(',', '.')); if (!(v > 0)) return toast('Nhập cân nặng hợp lệ.'); const rec = { date: today(), lb: L.r2(U() === 'kg' ? L.kgToLb(v) : v) }; await Store.putBody(rec); S.body = await Store.allBody(); toast('Đã lưu cân nặng.'); return render(); }
      case 'delBw': await Store.delBody(b.dataset.d); S.body = await Store.allBody(); return render();
      /* cài đặt */
      case 'opt': { const k = b.dataset.k, v = b.dataset.v; S.settings[k] = v === 'true' ? true : v === 'false' ? false : k === 'mode' ? +v : v; await saveSettings(); return render(); }
      case 'resetCycle': if (await confirmBox('Bắt đầu lại chu kỳ?', 'Tuần 1 sẽ tính từ hôm nay. Lịch sử tạ vẫn giữ nguyên.', 'Bắt đầu lại')) { S.settings.cycleStart = today(); await saveSettings(); render(); } return;
      case 'export': return doExport();
      case 'wipe': if (await confirmBox('Xóa toàn bộ dữ liệu?', 'Mọi buổi tập, cân nặng và cài đặt trên máy này sẽ bị xóa. Không thể hoàn tác. Hãy xuất file sao lưu trước.', 'Xóa hết', true)) {
        await Store.clearAll(); cur = null; await load(); toast('Đã xóa dữ liệu.'); location.hash = '#/hom-nay'; render(); onboarding(); } return;
    }
  });
  document.addEventListener('input', (e) => {
    if (e.target.id === 'q') { lib.q = e.target.value; qs('#exlist').innerHTML = libItems(); }
  });
  document.addEventListener('change', async (e) => {
    const t = e.target, s = S.settings;
    if (t.id === 'pcode') { prog.code = t.value; return render(); }
    if (t.id === 'cableMax') { const v = parseFloat(t.value); if (v >= 12.5) { s.cableMax = v; await saveSettings(); } return render(); }
    if (t.id === 'restBig' || t.id === 'restSmall') { const v = parseInt(t.value, 10); if (v >= 15 && v <= 900) { s[t.id] = v; await saveSettings(); } return render(); }
    if (t.dataset.plate) { const lb = +t.dataset.plate, n = Math.max(0, Math.min(40, parseInt(t.value, 10) || 0)); s.plates = PLATE_SIZES.map((x) => ({ lb: x, n: x === lb ? n : (s.plates.find((p) => p.lb === x) || { n: 0 }).n })).filter((p) => p.n > 0); await saveSettings(); return render(); }
    if (t.id === 'importFile') return doImport(t);
  });

  function nextMove(dir) {
    const warm = cur.phase === 'warm', list = warm ? W : C;
    cur.timer = null; cur.round = 0; cur.moveDone = false;
    const k = warm ? 'wi' : 'ci', i = cur[k] + dir;
    if (i < 0) { if (!warm) { cur.phase = 'main'; cur.xi = cur.items.length - 1; } }
    else if (i >= list.length) { if (warm) { cur.phase = 'main'; cur.xi = 0; } else cur.phase = 'end'; }
    else cur[k] = i;
    saveCur(); render(); window.scrollTo(0, 0);
  }
  async function editSet(i) {
    const it = cur.items[cur.xi], s = it.sets[i], lv = levels(it.code);
    if (lv.length) { const cv = U() === 'kg' ? Math.round(L.lbToKg(s.w) * 10) / 10 : s.w; const w = await typeNumber(`Hiệp ${i + 1}: số tạ (${U()})`, cv, 'Làm tròn về mức có trên dụng cụ'); if (w == null) return; s.w = L.inputToLb(w, U(), lv); }
    const r = await typeNumber(`Hiệp ${i + 1}: ${it.t.timed ? 'số giây' : 'số lần'}`, s.reps, ''); if (r != null) s.reps = Math.round(r);
    saveCur(); render();
  }
  async function swap() {
    const it = cur.items[cur.xi], opts = L.swapsFor(it.code, SWAPS, S.settings);
    const v = await ask(`<h2>Đổi bài</h2><p>Giữ nguyên ${it.t.sets} hiệp × ${it.t.lo}–${it.t.hi} lần của chỗ này.</p>`, [...opts.map((k) => ({ label: E[k].n, v: k })), { label: 'Hủy', v: null }]);
    if (!v) return;
    if (it.sets.length && !(await confirmBox('Đổi bài?', 'Các hiệp đã ghi của bài cũ sẽ bị xóa.', 'Đổi'))) return;
    it.code = v; it.sets = []; it.feel = null; it.sug = suggestion(v, it.t, cur.id); ed = null; showSteps = false;
    saveCur(); render(); toast('Đã đổi sang ' + E[v].n);
  }
  async function pain() {
    const it = cur.phase === 'main' ? cur.items[cur.xi] : null;
    cur.timer = null; saveCur();
    const sw = it ? L.swapsFor(it.code, SWAPS, S.settings) : [];
    const v = await ask(`<h2>Dừng lại ngay</h2>
      <div class="warn"><b>Đau hoặc tức ngực, khó thở bất thường, hoặc ngất: dừng tập và gọi 911.</b></div>
      <p style="margin-top:10px">Đau nhói ở khớp, lưng hoặc tê lan xuống tay chân: dừng bài này. Đau kéo dài thì hỏi bác sĩ. App không chẩn đoán được.</p>`,
      [{ label: 'Gọi 911', v: '911', cls: 'primary' }, ...(sw.length ? [{ label: 'Đổi sang bài khác', v: 'swap' }] : []), ...(it ? [{ label: 'Bỏ bài này, sang bài sau', v: 'skip' }] : []), { label: 'Kết thúc buổi', v: 'end' }, { label: 'Đóng', v: null }]);
    if (v === '911') location.href = 'tel:911';
    else if (v === 'swap') swap();
    else if (v === 'skip') { it.skipped = true; gotoItem(cur.xi + 1); }
    else if (v === 'end') finishSession();
    else render();
  }
  async function doExport() {
    const data = await Store.exportAll();
    const blob = new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' });
    const name = `app-homegym-${today()}.json`;
    const file = typeof File === 'function' ? new File([blob], name, { type: 'application/json' }) : null;
    if (file && navigator.canShare && navigator.canShare({ files: [file] }) && matchMedia('(pointer: coarse)').matches) {
      try { await navigator.share({ files: [file], title: name }); return; } catch (err) { if (err.name === 'AbortError') return; }
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); toast('Đã xuất ' + name);
  }
  async function doImport(input) {
    const f = input.files[0]; input.value = ''; if (!f) return;
    let obj; try { obj = JSON.parse(await f.text()); } catch { return ask('<h2>Không đọc được file</h2><p>File không phải JSON hợp lệ.</p>', [{ label: 'Đóng', v: 0 }]); }
    const err = L.validateImport(obj);
    if (err.length) return ask(`<h2>File không hợp lệ</h2><ul>${err.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`, [{ label: 'Đóng', v: 0 }]);
    if (obj.version > Store.DATA_VERSION) return ask('<h2>File từ bản app mới hơn</h2><p>Hãy cập nhật app rồi nhập lại.</p>', [{ label: 'Đóng', v: 0 }]);
    const ok = await confirmBox('Ghi đè dữ liệu hiện tại?', `File có ${obj.sessions.length} buổi tập và ${(obj.body || []).length} lần ghi cân nặng${obj.exportedAt ? ', xuất ngày ' + esc(new Date(obj.exportedAt).toLocaleDateString('vi-VN')) : ''}. Dữ liệu đang có trên máy sẽ bị thay thế.`, 'Ghi đè', true);
    if (!ok) return;
    await Store.importAll(obj); await load(); toast('Đã nhập dữ liệu.'); render();
  }

  /* ---------- khởi động app ---------- */
  async function load() {
    S.settings = Object.assign({}, L.DEFAULT_SETTINGS, await Store.get('settings'));
    S.sessions = await Store.allSessions();
    S.body = await Store.allBody();
    cur = S.sessions.find((s) => s.status === 'active') || null;
    applyTheme();
  }
  (async () => {
    await load();
    render();
    if (S.settings.bench === null) onboarding();
    if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => { });
  })();
})();
