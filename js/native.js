/* Telefonos képességek: értesítés, vonalkód, óra-lépésszám, mentés megosztása. Böngészőben mind csendben kimarad. */
const Native = {
  async initNotifs(onTap) {
    const L = plug('LocalNotifications'); if (!L) return;
    try {
      await L.createChannel({ id: 'emlek', name: 'Emlékeztetők', description: 'Víz, kiegészítők, edzés, mérés', importance: 4, visibility: 1, vibration: true });
      await L.registerActionTypes({ types: [
        { id: 'WATER', actions: [{ id: 'done', title: 'Megittam' }] }, { id: 'SUPP', actions: [{ id: 'done', title: 'Bevettem' }] }] });
      await L.addListener('localNotificationActionPerformed', e => onTap(e.actionId, e.notification.extra || {}));
    } catch (e) { console.warn(e); }
  },
  async askNotif() { const L = plug('LocalNotifications'); if (!L) return false; try { return (await L.requestPermissions()).display === 'granted'; } catch (e) { return false; } },
  async notifState() { const L = plug('LocalNotifications'); if (!L) return 'none'; try { return (await L.checkPermissions()).display; } catch (e) { return 'none'; } },
  _q: Promise.resolve(),
  reschedule() {
    const L = plug('LocalNotifications'); if (!L) return Promise.resolve(0);
    return Native._q = Native._q.then(async () => {
      try {
        if ((await L.checkPermissions()).display !== 'granted') return 0;
        const pend = (await L.getPending()).notifications; if (pend.length) await L.cancel({ notifications: pend.map(n => ({ id: n.id })) });
        const list = buildNotifs(S, new Date());
        if (list.length) await L.schedule({ notifications: list.map(n => ({ id: n.id, title: n.title, body: n.body, channelId: 'emlek', smallIcon: 'ic_stat_vasnaplo', iconColor: '#FFCB05', schedule: { at: n.at, allowWhileIdle: true }, extra: n.extra, ...(n.type ? { actionTypeId: n.type } : {}) })) });
        return list.length;
      } catch (e) { console.warn(e); return 0; }
    });
  },
  async testNotif() { const L = plug('LocalNotifications'); if (!L) return; await L.schedule({ notifications: [{ id: 1, title: 'Vasnapló', body: 'Működik. Ilyen lesz egy emlékeztető.', channelId: 'emlek', smallIcon: 'ic_stat_vasnaplo', iconColor: '#FFCB05', schedule: { at: new Date(Date.now() + 5000), allowWhileIdle: true } }] }); },
  async scan() {
    const B = plug('BarcodeScanner'); if (!B) return null;
    const m = await B.isGoogleBarcodeScannerModuleAvailable();
    if (!m.available) {
      await new Promise(async (ok, no) => {
        const h = await B.addListener('googleBarcodeScannerModuleInstallProgress', e => { if (e.state === 4) { h.remove(); ok(); } if (e.state === 5 || e.state === 3) { h.remove(); no(new Error('install')); } });
        await B.installGoogleBarcodeScannerModule(); setTimeout(() => no(new Error('install')), 60000);
      });
    }
    const r = await B.scan({ formats: ['EAN_13', 'EAN_8', 'UPC_A', 'UPC_E'] }); return r.barcodes[0]?.rawValue || null;
  },
  async healthConnect() {
    const H = plug('Health'); if (!H) return 'none';
    const a = await H.isAvailable(); if (!a.available) return 'missing';
    const r = await H.requestAuthorization({ read: ['steps'] }); return r.readAuthorized.includes('steps') ? 'ok' : 'denied';
  },
  /* Az utolsó n nap lépésszáma napokra bontva */
  async steps(n = 7) {
    const H = plug('Health'); if (!H) return null;
    const today = D.ymd(), from = D.parse(D.add(today, 1 - n)); from.setHours(0, 0, 0, 0);
    const r = await H.queryAggregated({ dataType: 'steps', startDate: from.toISOString(), endDate: new Date().toISOString(), bucket: 'day', aggregation: 'sum' });
    const out = {}; for (const s of r.samples || []) out[D.ymd(new Date(s.startDate))] = Math.round(s.value); return out;
  },
  async json(url) {
    const H = plug('CapacitorHttp'), headers = { 'User-Agent': 'Vasnaplo/1.0 (szemelyes naplo app)', Accept: 'application/json' };
    if (H) { const r = await H.get({ url, headers, connectTimeout: 9000, readTimeout: 12000 }); if (r.status === 404) return null; if (r.status >= 400) throw new Error('http ' + r.status); return typeof r.data === 'string' ? JSON.parse(r.data) : r.data; }
    const r = await fetch(url); if (r.status === 404) return null; if (!r.ok) throw new Error('http ' + r.status); return r.json();
  },
  async share(text, name) {
    const F = plug('Filesystem'), Sh = plug('Share'); if (!F || !Sh) return false;
    const w = await F.writeFile({ path: name, data: text, directory: 'CACHE', encoding: 'utf8' }); await Sh.share({ title: 'Vasnapló mentés', files: [w.uri] }); return true;
  },
  async autoBackup() {
    const F = plug('Filesystem'); if (!F || !S.profile || S.lastBackup === D.ymd()) return;
    try { await F.writeFile({ path: 'Vasnaplo/vasnaplo-' + (Users.cur ? 'u' + Users.cur + '-' : '') + D.ymd().slice(0, 7) + '.json', data: Store.exportText(), directory: 'DOCUMENTS', encoding: 'utf8', recursive: true }); S.lastBackup = D.ymd(); Store.touch(); } catch (e) { console.warn(e); }
  }
};
/* Open Food Facts termék → saját ételformátum */
function offFood(p, code) {
  const n = p.nutriments || {}, num = v => (v === undefined || v === null || v === '' || isNaN(+v) ? null : +v);
  let k = num(n['energy-kcal_100g']); if (k === null && num(n['energy_100g']) !== null) k = num(n['energy_100g']) / 4.184;
  const pr = num(n.proteins_100g), c = num(n.carbohydrates_100g), f = num(n.fat_100g);
  const name = p.product_name_hu || p.product_name || p.generic_name_hu || p.generic_name;
  if (!name || k === null || pr === null || c === null || f === null || k > 950) return null;
  const por = [], q = num(p.serving_quantity), w = num(p.product_quantity); if (q > 0 && q < 1000) por.push(['1 adag', q]); if (w > 0 && w < 2500) por.push(['egész csomag', w]);
  const b0 = Array.isArray(p.brands) ? p.brands[0] : (p.brands || '').split(',')[0], raw0 = String(b0 || '').replace(/^[a-z]{2}:/, '').trim(), brand = raw0 && raw0[0].toUpperCase() + raw0.slice(1);
  return { id: 'off:' + (code || p.code), n: brand && !name.toLowerCase().includes(brand.toLowerCase()) ? name + ' (' + brand + ')' : name, k: round(k, 1), p: round(pr, 0.1), c: round(c, 0.1), f: round(f, 0.1), r: num(n.fiber_100g) || 0, nr: num(n.fiber_100g) === null, mi: offMicro(n), por, code: code || p.code, src: 'off' };
}
const OFF_FIELDS = 'code,product_name,product_name_hu,generic_name,generic_name_hu,brands,nutriments,serving_quantity,product_quantity';
const Off = {
  async byCode(code) { const r = await Native.json('https://world.openfoodfacts.org/api/v2/product/' + encodeURIComponent(code) + '.json?fields=' + OFF_FIELDS); return r && r.product ? offFood(r.product, code) : null; },
  /* A keresőt csak gombnyomásra hívjuk: percenként 10 keresés a megengedett. */
  async search(q) {
    const t = q.replace(/["\\():\[\]{}*?~^+!\/&|-]/g, ' ').trim(), url = x => 'https://search.openfoodfacts.org/search?langs=hu,en&page_size=30&boost_phrase=true&fields=' + OFF_FIELDS + '&q=' + encodeURIComponent(x);
    const get = async x => ((await Native.json(url(x)))?.hits || []).map(p => offFood(p)).filter(Boolean);
    const hu = await get(t + ' countries:"en:hungary"'); return hu.length ? hu : get(t);
  }
};
