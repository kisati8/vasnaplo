/* Tárolás. Telefonon az app saját mappájában fájlok, böngészőben localStorage.
   core = minden, ami nem nap; d-ÉÉÉÉ-HH = egy hónap napjai. */
const Cap = window.Capacitor, NATIVE = !!(Cap && Cap.isNativePlatform && Cap.isNativePlatform());
/* PWA: a saját címről telepíthető webapp (tools/pwa.mjs állítja elő). OFFDB: elérhető-e a termékadatbázis; a Claude-on belüli oldalról nem. */
const PWA = !NATIVE && typeof document !== 'undefined' && document.documentElement.dataset.vn === 'pwa', OFFDB = NATIVE || PWA;
const plug = n => (NATIVE && Cap.Plugins && Cap.Plugins[n]) || null;

const DEFAULT_SUPPS = [
  { id: 'kreatin', n: 'Kreatin', dose: '5 g', time: '08:00', on: true, remind: true },
  { id: 'centrum', n: 'Centrum Man', dose: 'napi 1 tabletta', time: '08:00', on: true, remind: true },
  { id: 'dvit', n: 'D3-vitamin 2000 NE', dose: 'napi 1 tabletta', time: '08:00', on: true, remind: true },
  { id: 'omega', n: 'Omega-3', dose: '1 db', time: '12:30', on: false, remind: false },
  { id: 'magn', n: 'Magnézium', dose: '1 db', time: '21:30', on: false, remind: false }
];
/* Amit az első felmérésnél választani lehet. Semmi sincs előre bejelölve: csak az kerüljön a listára, amit tényleg szed. */
const SUPP_PICK = {
  kreatin: { id: 'kreatin', n: 'Kreatin', dose: '5 g', time: '08:00' }, centrum: { id: 'centrum', n: 'Centrum Man', dose: 'napi 1 tabletta', time: '08:00' }, centrumw: { id: 'centrumw', n: 'Centrum Woman', dose: 'napi 1 tabletta', time: '08:00' },
  mama: { id: 'mama', n: 'Terhes- vagy szoptatós vitamin', dose: 'a dobozon lévő adag', time: '08:00' }, dvit: { id: 'dvit', n: 'D3-vitamin 2000 NE', dose: 'napi 1 tabletta', time: '08:00' }, omega: { id: 'omega', n: 'Omega-3', dose: '1 db', time: '12:30' }, magn: { id: 'magn', n: 'Magnézium', dose: '1 db', time: '21:30' }
};
const freshState = () => ({
  v: 1, mig: 4, base: null, months: [], prevBase: null, profile: null, plan: null, override: null, measured: null, busy: null, days: {}, foods: [], favs: [], recent: [], codes: {},
  measures: [], templates: JSON.parse(JSON.stringify(DEFAULT_TEMPLATES)), exercises: [], supps: JSON.parse(JSON.stringify(DEFAULT_SUPPS)),
  fast: { h: 14, first: '12:00', start: null, eat: null, on: false, log: [] }, eat: { on: ['b', 'l', 's', 'd'], sets: {}, touch: [], auto: '', off: null }, floor: { on: false, kcal: 2000 }, cyc: { starts: [], len: 28 }, rest: 120, active: null, why: '', health: { on: false, last: null }, lastBackup: null,
  notif: {
    asked: false, water: { on: true, from: '09:00', to: '19:00', every: 2 }, food: { on: true, time: '20:30' }, steps: { on: true, time: '18:00' },
    train: { on: true, time: '16:30' }, measure: { on: true, day: 6, time: '08:00' }, fast: { on: true }
  }
});
/* Több felhasználó egy eszközön. Az első adatai a régi helyükön maradnak (vn:), a többié külön: vn2:, vn3: … */
const Users = {
  cur: '', list: [{ id: '', n: '' }],
  async load() { const o = await KV.get('users', true); if (o?.list?.length) { Users.list = o.list; Users.cur = o.list.some(u => u.id === o.cur) ? o.cur : o.list[0].id; } },
  save() { return KV.set('users', { cur: Users.cur, list: Users.list }, true); },
  name: (u = Users.list.find(x => x.id === Users.cur)) => u?.n || (u?.id ? u.id + '. felhasználó' : 'Első felhasználó')
};
const KV = {
  file: (k, all, u = Users.cur) => 'vasnaplo/' + (all || !u ? '' : 'u' + u + '-') + k, key: (k, all, u = Users.cur) => all ? 'vn-' + k : 'vn' + u + ':' + k,
  async get(k, all) {
    const F = plug('Filesystem'), f = KV.file(k, all);
    if (F) { for (const p of [f + '.json', f + '.bak.json']) { try { return JSON.parse((await F.readFile({ path: p, directory: 'DATA', encoding: 'utf8' })).data); } catch (e) { } } return null; }
    try { return JSON.parse(localStorage.getItem(KV.key(k, all))); } catch (e) { return null; }
  },
  async set(k, v, all) {
    const s = JSON.stringify(v), F = plug('Filesystem'), f = KV.file(k, all), key = KV.key(k, all);
    if (F) { for (const p of ['.bak.json', '.json']) await F.writeFile({ path: f + p, data: s, directory: 'DATA', encoding: 'utf8', recursive: true }); return; }
    try { localStorage.setItem(key, s); } catch (e) { Store.failed = true; }
  },
  async keys(u = Users.cur) {
    const F = plug('Filesystem'), pre = u ? 'u' + u + '-' : '', key = KV.key('', false, u);
    if (F) { try { return (await F.readdir({ path: 'vasnaplo', directory: 'DATA' })).files.map(f => f.name || f).filter(n => n.endsWith('.json') && !n.endsWith('.bak.json') && (pre ? n.startsWith(pre) : !/^u\d+-/.test(n) && n !== 'users.json')).map(n => n.slice(pre.length, -5)); } catch (e) { return []; } }
    try { return Object.keys(localStorage).filter(k => k.startsWith(key)).map(k => k.slice(key.length)); } catch (e) { return []; }
  },
  async clear(u = Users.cur)   /* a felhasználót előre rögzíti: törlés közben is válthat a nyitott napló */ {
    const F = plug('Filesystem');
    if (F) { for (const k of await KV.keys(u)) for (const p of ['.json', '.bak.json']) { try { await F.deleteFile({ path: KV.file(k, false, u) + p, directory: 'DATA' }); } catch (e) { } } return; }
    const key = KV.key('', false, u); try { Object.keys(localStorage).filter(k => k.startsWith(key)).forEach(k => localStorage.removeItem(k)); } catch (e) { }
  }
};
/* Régebbi mentés frissítése: a naplóhoz, mérésekhez nem nyúl */
function migrate(s) {
  if (s.mig < 3) { /* az Amix csomag helyére Centrum Man és D3 kerül; a beállított időpont és emlékeztető marad */
    const old = x => x.id === 'amix' || x.pack || /amix|vit.{0,5}mineral/i.test(x.n), def = id => ({ ...DEFAULT_SUPPS.find(x => x.id === id) }), keep = (id, o) => ({ ...def(id), ...(o ? { time: o.time || '08:00', remind: !!o.remind } : {}) });
    const i = s.supps.findIndex(old), d = s.supps.find(x => x.id === 'dvit') || s.supps.find(isDvit), at = i >= 0 ? i : Math.min(1, s.supps.length);
    const pair = [keep('centrum', s.supps[i]), { ...keep('dvit', d), id: d ? d.id : 'dvit' }], out = [];
    s.supps.forEach((x, k) => { if (k === at) out.push(...pair); if (!old(x) && x !== d) out.push(x); }); if (at >= s.supps.length) out.push(...pair);
    s.supps = out; delete s.pack; s.mig = 3;
  }
  if (s.mig < 4) { if (!s.fast.on) s.fast.h = 14; s.fast.h = Math.min(16, Math.max(12, s.fast.h || 14)); if (s.fast.on) { s.eat.off = s.eat.on; s.eat.on = fastMeals(s.fast.h, t2m(s.fast.first)).map(x => x.k); s.eat.auto = s.eat.on.join(''); } s.mig = 4; }
  if (s.profile && !s.base && s.measures.length) s.base = { date: s.measures.at(-1).date, ...latestBody(s.measures) };
  return s;
}
let S = freshState();
const Store = {
  failed: false, dirty: new Set(), t: null, busy: Promise.resolve(),
  merge(o) { const f = freshState(); return migrate({ ...f, ...o, mig: o.mig || 0, notif: { ...f.notif, ...(o.notif || {}) }, fast: { ...f.fast, ...(o.fast || {}) }, floor: { ...f.floor, ...(o.floor || {}) }, eat: { ...f.eat, ...(o.eat || {}) }, cyc: { ...f.cyc, ...(o.cyc || {}) } }); },
  async load() {
    const core = await KV.get('core'); if (core) S = Store.merge(core);
    S.days = {};
    for (const k of (await KV.keys()).filter(k => k.startsWith('d-'))) Object.assign(S.days, await KV.get(k) || {});
  },
  touch(date) { Store.dirty.add(date ? 'd-' + date.slice(0, 7) : 'core'); clearTimeout(Store.t); Store.t = setTimeout(Store.flush, 250); },
  flush() {
    clearTimeout(Store.t); const keys = [...Store.dirty]; Store.dirty.clear();
    Store.busy = Store.busy.then(async () => {
      for (const k of keys) {
        let v; if (k === 'core') { const { days, ...rest } = S; v = rest; } else v = Object.fromEntries(Object.entries(S.days).filter(([d]) => 'd-' + d.slice(0, 7) === k));
        try { await KV.set(k, v); } catch (e) { Store.failed = true; }
      }
    });
    return Store.busy;
  },
  exportText() { return JSON.stringify({ app: 'vasnaplo', date: new Date().toISOString(), data: S }); },
  async importText(t) {
    const o = JSON.parse(t); if (o.app !== 'vasnaplo' || !o.data || typeof o.data.days !== 'object') throw new Error('format');
    await KV.clear(); S = Store.merge(o.data); Store.dirty.add('core');
    Object.keys(S.days).forEach(d => Store.dirty.add('d-' + d.slice(0, 7))); await Store.flush();
  }
};
const dayOf = (date, create) => { if (!S.days[date] && create) S.days[date] = {}; return S.days[date] || {}; };
document.addEventListener('visibilitychange', () => { if (document.hidden && Store.dirty.size) Store.flush(); });
