/* Lưu dữ liệu trên máy bằng IndexedDB.
   DATA_VERSION tăng khi đổi cấu trúc dữ liệu; MIGRATIONS[n] nâng từ bản n lên n+1 mà không mất lịch sử. */
const Store = (() => {
  const DB_NAME = 'app-homegym';
  const DATA_VERSION = 1;
  const MIGRATIONS = {
    // 0 → 1: tạo kho ban đầu
    0: (db) => {
      db.createObjectStore('kv');                                   // cài đặt, trạng thái
      const s = db.createObjectStore('sessions', { keyPath: 'id' }); // buổi tập
      s.createIndex('date', 'date');
      db.createObjectStore('body', { keyPath: 'date' });            // cân nặng cơ thể
    }
    // 1: (db, tx) => { ... } — thêm bước nâng cấp ở đây khi có DATA_VERSION = 2
  };
  let dbp = null;
  let memory = null; // dự phòng khi trình duyệt chặn IndexedDB (ví dụ chế độ ẩn danh cũ)

  function open() {
    if (dbp) return dbp;
    dbp = new Promise((resolve, reject) => {
      if (!('indexedDB' in self)) return reject(new Error('no idb'));
      const rq = indexedDB.open(DB_NAME, DATA_VERSION);
      rq.onupgradeneeded = (e) => {
        const db = rq.result, tx = rq.transaction;
        for (let v = e.oldVersion; v < DATA_VERSION; v++) MIGRATIONS[v](db, tx);
      };
      rq.onsuccess = () => resolve(rq.result);
      rq.onerror = () => reject(rq.error);
      rq.onblocked = () => reject(new Error('blocked'));
    }).catch((err) => {
      console.warn('IndexedDB không dùng được, dữ liệu chỉ giữ tạm trong phiên này.', err);
      memory = memory || { kv: new Map(), sessions: new Map(), body: new Map() };
      return null;
    });
    return dbp;
  }
  const wrap = (rq) => new Promise((res, rej) => { rq.onsuccess = () => res(rq.result); rq.onerror = () => rej(rq.error); });
  async function tx(store, mode, fn) {
    const db = await open();
    if (!db) return fn(null, memory[store]);
    return new Promise((resolve, reject) => {
      const t = db.transaction(store, mode);
      let out;
      Promise.resolve(fn(t.objectStore(store))).then((v) => { out = v; });
      t.oncomplete = () => resolve(out);
      t.onerror = () => reject(t.error);
      t.onabort = () => reject(t.error);
    });
  }
  const clone = (x) => x == null ? x : JSON.parse(JSON.stringify(x));

  const api = {
    DATA_VERSION,
    get: (k) => tx('kv', 'readonly', (s, m) => m ? clone(m.get(k)) : wrap(s.get(k))),
    set: (k, v) => tx('kv', 'readwrite', (s, m) => m ? m.set(k, clone(v)) : wrap(s.put(v, k))),
    allSessions: () => tx('sessions', 'readonly', (s, m) => m ? [...m.values()].map(clone) : wrap(s.getAll()))
      .then((a) => a.sort((x, y) => (x.date + x.id) < (y.date + y.id) ? -1 : 1)),
    putSession: (x) => tx('sessions', 'readwrite', (s, m) => m ? m.set(x.id, clone(x)) : wrap(s.put(x))),
    delSession: (id) => tx('sessions', 'readwrite', (s, m) => m ? m.delete(id) : wrap(s.delete(id))),
    allBody: () => tx('body', 'readonly', (s, m) => m ? [...m.values()].map(clone) : wrap(s.getAll()))
      .then((a) => a.sort((x, y) => x.date < y.date ? -1 : 1)),
    putBody: (x) => tx('body', 'readwrite', (s, m) => m ? m.set(x.date, clone(x)) : wrap(s.put(x))),
    delBody: (d) => tx('body', 'readwrite', (s, m) => m ? m.delete(d) : wrap(s.delete(d))),
    async clearAll() {
      for (const n of ['kv', 'sessions', 'body']) await tx(n, 'readwrite', (s, m) => m ? m.clear() : wrap(s.clear()));
    },
    async exportAll() {
      return { app: 'App HomeGym', version: DATA_VERSION, exportedAt: new Date().toISOString(),
        settings: await api.get('settings'), sessions: await api.allSessions(), body: await api.allBody() };
    },
    /* Ghi đè toàn bộ bằng dữ liệu đã kiểm tra. Nâng cấp bản cũ hơn qua upgradeData. */
    async importAll(obj) {
      obj = upgradeData(obj);
      await api.clearAll();
      if (obj.settings) await api.set('settings', obj.settings);
      for (const s of obj.sessions) await api.putSession(s);
      for (const b of obj.body || []) await api.putBody(b);
    }
  };
  /* Nâng cấp dữ liệu từ file sao lưu bản cũ (giống MIGRATIONS nhưng cho JSON). */
  function upgradeData(obj) {
    obj = clone(obj);
    // if (obj.version < 2) { ...; obj.version = 2 }
    return obj;
  }
  return api;
})();
