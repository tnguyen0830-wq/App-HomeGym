// Chạy: node --test tests/
const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../js/logic.js');
const { SWAPS } = require('../js/data.js');

const DB = L.levelsFor('db');
const CABLE = L.levelsFor('cable', { cableMax: 160 });
const T = { sets: 3, lo: 8, hi: 10 };
const ok = (w, reps, date = '2026-12-01', feel = 'ok', hiTarget) => ({ date, weight: w, reps, feel, hiTarget });
const base = { target: T, week: 5, today: '2026-12-03' };

test('tạ đơn 25 → 30 lb', () => {
  const s = L.suggest({ ...base, eq: 'db', levels: DB, history: [ok(25, [10, 10, 10])] });
  assert.equal(s.weight, 30); assert.equal(s.action, 'up');
  assert.match(s.reason, /Tăng 5 lb vì lần trước đủ 3 × 10/);
});

test('tạ đơn 50 → 52,5 lb', () => {
  const s = L.suggest({ ...base, eq: 'db', levels: DB, history: [ok(50, [10, 10, 10])] });
  assert.equal(s.weight, 52.5);
});

test('đang ở 52,5 lb không tăng nữa', () => {
  const s = L.suggest({ ...base, eq: 'db', levels: DB, history: [ok(52.5, [10, 10, 10])] });
  assert.equal(s.weight, 52.5); assert.equal(s.action, 'max');
  assert.match(s.reason, /tối đa/);
});

test('cáp 25 → 37,5 lb bị quy tắc 20% chặn, tăng 2 lần trước', () => {
  const s = L.suggest({ ...base, eq: 'cable', levels: CABLE, history: [ok(25, [10, 10, 10])] });
  assert.equal(s.weight, 25); assert.equal(s.action, 'reps'); assert.equal(s.hi, 12);
  // đạt 3 × 12 rồi mới lên nấc
  const s2 = L.suggest({ ...base, eq: 'cable', levels: CABLE, history: [ok(25, [12, 12, 12], '2026-12-01', 'ok', 12)] });
  assert.equal(s2.weight, 37.5); assert.equal(s2.action, 'up');
  // chưa đạt 12 thì vẫn giữ mục tiêu 12
  const s3 = L.suggest({ ...base, eq: 'cable', levels: CABLE, history: [ok(25, [12, 11, 10], '2026-12-01', 'ok', 12)] });
  assert.equal(s3.weight, 25); assert.equal(s3.hi, 12);
});

test('chọn "Nặng" thì không tăng', () => {
  const s = L.suggest({ ...base, eq: 'db', levels: DB, history: [ok(25, [10, 10, 10], '2026-12-01', 'hard')] });
  assert.equal(s.weight, 25);
});

test('giảm nấc sau hai buổi liền không đạt', () => {
  const h = [ok(30, [7, 6, 8], '2026-11-28'), ok(30, [8, 7, 6], '2026-12-01')];
  const s = L.suggest({ ...base, eq: 'db', levels: DB, history: h });
  assert.equal(s.weight, 25); assert.equal(s.action, 'down');
  // chỉ một buổi không đạt → giữ
  const s2 = L.suggest({ ...base, eq: 'db', levels: DB, history: [ok(30, [10, 9, 8], '2026-11-28'), h[1]] });
  assert.equal(s2.weight, 30);
});

test('nghỉ trên 14 ngày → giảm một nấc', () => {
  const s = L.suggest({ ...base, today: '2026-12-20', eq: 'db', levels: DB, history: [ok(30, [10, 10, 10], '2026-12-01')] });
  assert.equal(s.weight, 25); assert.match(s.reason, /19 ngày/);
  const s2 = L.suggest({ ...base, today: '2026-12-15', eq: 'db', levels: DB, history: [ok(30, [10, 10, 10], '2026-12-01')] });
  assert.equal(s2.weight, 35, '14 ngày vẫn tăng bình thường');
});

test('tuần 1: 2 hiệp, không tăng; tuần 8: nửa số hiệp, không tăng', () => {
  const h = [ok(25, [10, 10, 10])];
  const w1 = L.suggest({ ...base, week: 1, eq: 'db', levels: DB, history: h });
  assert.equal(w1.sets, 2); assert.equal(w1.weight, 25);
  const w8 = L.suggest({ ...base, week: 8, eq: 'db', levels: DB, history: h });
  assert.equal(w8.sets, 2); assert.equal(w8.weight, 25);
  assert.equal(L.setsForWeek(2, 8), 1);
  assert.equal(L.setsForWeek(3, 3), 3);
});

test('chu kỳ 8 tuần lặp lại từ tuần 2', () => {
  assert.equal(L.cycleWeek('2026-01-05', '2026-01-05'), 1);
  assert.equal(L.cycleWeek('2026-01-05', '2026-01-12'), 2);
  assert.equal(L.cycleWeek('2026-01-05', '2026-03-01'), 8); // ngày 55 → tuần 8
  assert.equal(L.cycleWeek('2026-01-05', '2026-03-02'), 2); // tuần 9 → 2
  assert.equal(L.cycleWeek('2026-01-05', '2026-04-13'), 8); // tuần 15 → 8
  assert.equal(L.cycleWeek('2026-01-05', '2026-04-20'), 2); // tuần 16 → 2
});

test('đổi lb sang kg rồi đổi lại không lệch', () => {
  for (const lb of [...DB, ...CABLE, ...L.levelsFor('smith')]) {
    assert.ok(Math.abs(L.kgToLb(L.lbToKg(lb)) - lb) < 1e-9, 'chính xác ' + lb);
    // người dùng gõ lại đúng số kg đang hiện (làm tròn 0,1) → về đúng mức cũ
    const shown = Math.round(L.lbToKg(lb) * 10) / 10;
    assert.equal(L.inputToLb(shown, 'kg', DB.includes(lb) ? DB : CABLE.includes(lb) ? CABLE : L.levelsFor('smith')), lb);
  }
});

test('Smith: mức tạ và cách lắp bánh', () => {
  const lv = L.levelsFor('smith');
  assert.equal(lv[0], 35); assert.equal(lv[1], 40);
  assert.deepEqual(L.smithBreakdown(95, L.DEFAULT_SETTINGS.plates), [25, 5]);
  const s = L.suggest({ ...base, eq: 'smith', levels: lv, history: [ok(35, [10, 10, 10])] });
  assert.equal(s.weight, 40);
  // tối đa
  assert.equal(lv[lv.length - 1], 35 + 2 * (2.5 + 5 + 10 + 25 + 45));
});

test('cáp: tối đa theo Cài đặt', () => {
  assert.equal(CABLE[CABLE.length - 1], 150);
  assert.equal(L.levelsFor('cable', { cableMax: 200 }).at(-1), 200);
  const s = L.suggest({ ...base, eq: 'cable', levels: CABLE, history: [ok(150, [10, 10, 10])] });
  assert.equal(s.action, 'max');
});

test('buổi đầu: gợi ý thử theo file mẫu, không bịa số', () => {
  assert.equal(L.suggest({ ...base, code: 'dbohp', eq: 'db', levels: DB, history: [] }).weight, 15);
  assert.equal(L.suggest({ ...base, code: 'bench', eq: 'smith', levels: L.levelsFor('smith'), history: [] }).weight, 35);
  assert.equal(L.suggest({ ...base, code: 'dbsquat', eq: 'db', levels: DB, history: [] }).weight, null);
  assert.equal(L.suggest({ ...base, code: 'fly', eq: 'cable', levels: CABLE, history: [] }).weight, null);
});

test('đổi bài hai chiều, landmine chỉ khi có đòn', () => {
  assert.deepEqual(L.swapsFor('dbpress', SWAPS), ['bench']);
  assert.deepEqual(L.swapsFor('row', SWAPS, {}), ['dbrow']);
  assert.deepEqual(L.swapsFor('row', SWAPS, { landmineBar: true }), ['dbrow', 'tbar']);
  assert.deepEqual(L.swapsFor('plank', SWAPS), []);
});

test('đọc liều tập', () => {
  assert.deepEqual(L.parseDose('3 × 8–10'), { sets: 3, lo: 8, hi: 10, timed: false, perSide: false, note: '' });
  assert.equal(L.parseDose('3 × 20–40 giây').timed, true);
  assert.equal(L.parseDose('2 × 8–10 mỗi chân').perSide, true);
  assert.equal(L.parseDose('2 × 3–8, tập thêm nếu còn sức').note, 'tập thêm nếu còn sức');
  assert.deepEqual(L.parseMove('2 phút'), { sec: 120, reps: 0, rounds: 1, perSide: false });
  assert.deepEqual(L.parseMove('30 giây, 2 lần'), { sec: 30, reps: 0, rounds: 2, perSide: false });
  assert.deepEqual(L.parseMove('30 giây mỗi bên'), { sec: 30, reps: 0, rounds: 2, perSide: true });
  assert.deepEqual(L.parseMove('12 lần mỗi chân'), { sec: 0, reps: 12, rounds: 1, perSide: true });
});

test('lịch 4 buổi: ngày tập, ngày nghỉ, buổi bị lỡ', () => {
  // 2026-12-21 là thứ Hai
  assert.deepEqual(L.planToday({ today: '2026-12-21', sessions: [] }), { type: 'train', day: 'A', missed: null });
  const tue = L.planToday({ today: '2026-12-22', sessions: [] });
  assert.equal(tue.day, 'B'); assert.deepEqual(tue.missed, { day: 'A', date: '2026-12-21' });
  const tue2 = L.planToday({ today: '2026-12-22', sessions: [{ date: '2026-12-21', day: 'A', status: 'done' }] });
  assert.equal(tue2.missed, null);
  const tue3 = L.planToday({ today: '2026-12-22', sessions: [], skips: [{ day: 'A', date: '2026-12-21' }] });
  assert.equal(tue3.missed, null);
  const wed = L.planToday({ today: '2026-12-23', sessions: [{ date: '2026-12-22', day: 'B', status: 'done' }] });
  assert.equal(wed.type, 'rest'); assert.equal(wed.next, 'C');
  const sun = L.planToday({ today: '2026-12-27', sessions: [] });
  assert.equal(sun.type, 'rest'); assert.deepEqual(sun.missed, { day: 'D', date: '2026-12-25' }, 'Chủ nhật vẫn cho tập bù buổi thứ Sáu');
  // sang thứ Hai tuần mới thì không nhắc buổi tuần trước
  assert.equal(L.planToday({ today: '2026-12-28', sessions: [] }).missed, null);
});

test('lịch 3 buổi: xoay vòng, không tập hai ngày liền', () => {
  const s = [{ date: '2026-12-21', day: 'A', status: 'done' }];
  assert.equal(L.planToday({ mode: 3, today: '2026-12-22', sessions: s }).type, 'rest');
  assert.equal(L.planToday({ mode: 3, today: '2026-12-23', sessions: s }).day, 'B');
  const s2 = [{ date: '2026-12-01', day: 'D', status: 'done' }];
  assert.equal(L.planToday({ mode: 3, today: '2026-12-10', sessions: s2 }).day, 'A');
  assert.equal(L.planToday({ mode: 3, today: '2026-12-10', sessions: [] }).day, 'A');
});

test('tìm không dấu', () => {
  assert.equal(L.fold('Đẩy ngực nằm'), 'day nguc nam');
  assert.ok(L.fold('Hít xà').includes('hit xa'));
});

test('kiểm tra file nhập', () => {
  assert.ok(L.validateImport(null).length);
  assert.ok(L.validateImport({ app: 'khác' }).length);
  assert.deepEqual(L.validateImport({ app: 'App HomeGym', version: 1, sessions: [{ id: 'x', date: '2026-12-01', items: [] }], body: [] }), []);
  assert.ok(L.validateImport({ app: 'App HomeGym', version: 1, sessions: [{ id: 'x', date: 'sai', items: [] }] }).length);
});
