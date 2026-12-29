/* Vonalkód kamerával böngészőben (élőkép vagy fotó), és címke leolvasása Claude segítségével.
   A telepített Android appban a beolvasást a telefon saját olvasója végzi (native.js). */
const Scan = {
  _z: null,
  load() {
    return Scan._z ??= new Promise((ok, no) => {
      const s = document.createElement('script'); s.src = 'js/zxing.js'; s.onerror = () => { Scan._z = null; no(new Error('load')); };
      s.onload = async () => { try { const b = Uint8Array.from(atob(ZXING_WASM), c => c.charCodeAt(0)); ZXING_WASM = null; await ZXingWASM.prepareZXingModule({ overrides: { wasmBinary: b.buffer }, fireImmediately: true }); ok(ZXingWASM); } catch (e) { Scan._z = null; no(e); } };
      document.head.append(s);
    });
  },
  async image(data, hard) {
    const Z = await Scan.load(), r = await Z.readBarcodes(data, { formats: ['EAN-13', 'EAN-8', 'UPC-A', 'UPC-E'], tryHarder: !!hard, tryRotate: true, tryInvert: false, maxNumberOfSymbols: 1 });
    const t = r.find(x => x.isValid)?.text?.replace(/\D/g, ''); return t && t.length >= 8 ? (t.length === 12 ? '0' + t : t) : null;
  },
  /* Fotóból: több méretben is megpróbálja, mert a közeli és a távoli képhez más kell */
  async photo(file) {
    const b = await bitmap(file); try { const read = async c => Scan.image(c.getContext('2d').getImageData(0, 0, c.width, c.height), true), w = b.width, h = b.height, mid = [w * .15, h * .2, w * .7, h * .6]; for (const [mx, crop, deg] of [[1400], [2400], [800], [500, mid], [1000, null, 45], [1000, null, 22]]) { let c = shrink(b, mx, crop); if (deg) c = turn(c, deg); const code = await read(c); if (code) return code; } } finally { b.close(); }
    return null;
  }
};
/* Régebbi iPhone-okon a beállításos vagy az egész hívás hibázhat, ezért három fokozat */
async function bitmap(f) {
  try { return await createImageBitmap(f, { imageOrientation: 'from-image' }); } catch (e) { } const u = URL.createObjectURL(f), i = new Image(); i.src = u;
  try { await i.decode(); const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; c.getContext('2d').drawImage(i, 0, 0); c.close = () => { }; return c; } finally { URL.revokeObjectURL(u); }
}
function shrink(b, mx, crop) { const [sx, sy, sw, sh] = crop || [0, 0, b.width || b.videoWidth, b.height || b.videoHeight], q = Math.min(1, mx / Math.max(sw, sh)), c = document.createElement('canvas'); c.width = Math.round(sw * q); c.height = Math.round(sh * q); c.getContext('2d', { willReadFrequently: true }).drawImage(b, sx, sy, sw, sh, 0, 0, c.width, c.height); return c; }
function turn(c, deg) { const s = Math.ceil(Math.hypot(c.width, c.height)), o = document.createElement('canvas'), x = o.getContext('2d', { willReadFrequently: true }); o.width = o.height = s; x.fillStyle = '#fff'; x.fillRect(0, 0, s, s); x.translate(s / 2, s / 2); x.rotate(deg * Math.PI / 180); x.drawImage(c, -c.width / 2, -c.height / 2); return o; }
/* Mért áru (2-vel kezdődő 13 jegyű bolti kód): a vége a súly vagy az ár, ezért csak az eleje azonosít */
const codeKey = c => /^2\d{12}$/.test(c) ? c.slice(0, 7) : c;
const scanFlag = { set(v) { try { v ? sessionStorage.setItem('vn:scan', JSON.stringify(v)) : sessionStorage.removeItem('vn:scan'); } catch (e) { } }, get() { try { const v = JSON.parse(sessionStorage.getItem('vn:scan')); return v && Date.now() - v.t < 30000 ? v : null; } catch (e) { return null; } } };

function openScan(cb) {
  let stream = null, timer = null, done = false, busy = false; const video = document.createElement('video'); video.muted = true; video.setAttribute('playsinline', ''); video.setAttribute('aria-label', 'Kamerakép');
  const msg = (t, red) => { const e = $t('#scm'); if (e) { e.textContent = t; e.className = 'mt ctr' + (red ? ' red' : ' dim'); } };
  const stop = () => { done = true; clearTimeout(timer); stream?.getTracks().forEach(t => t.stop()); stream = null; scanFlag.set(null); };
  const hit = code => { if (done) return; stop(); try { navigator.vibrate?.(60); } catch (e) { } UI.close(); cb(codeKey(code)); };
  const loop = async () => {
    if (done) return; if (!busy && video.videoWidth) { busy = true; try { const w = video.videoWidth, h = video.videoHeight, cw = w * .92, ch = Math.min(h * .6, cw * .75), c = shrink(video, 1100, [(w - cw) / 2, (h - ch) / 2, cw, ch]), code = await Scan.image(c.getContext('2d').getImageData(0, 0, c.width, c.height), false); if (code) return hit(code); } catch (e) { if (!done) { msg('A beolvasó nem töltődött be. Írd be a számot.', true); return; } } finally { busy = false; } }
    timer = setTimeout(loop, 140);
  };
  const noCam = () => { const b = $t('#cam'); if (b) b.hidden = true; $t('#sch')?.removeAttribute('hidden'); msg(''); };
  const start = async () => {
    Scan.load().catch(() => { });
    if (!navigator.mediaDevices?.getUserMedia) return noCam(); scanFlag.set({ t: Date.now(), meal: UI.A?.meal || null });
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } } }); if (done) return s.getTracks().forEach(t => t.stop());
      stream = s; video.srcObject = s; await video.play(); $t('#cam')?.classList.add('on'); msg('Tartsd a vonalkódot a keretbe, arasznyi távolságra.'); scanFlag.set(null);
      const tr = s.getVideoTracks()[0], cap = tr.getCapabilities?.() || {}; if (cap.focusMode?.includes('continuous')) tr.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }).catch(() => { });
      const tb = $t('#torch'); if (tb && cap.torch) { tb.hidden = false; let on = false; tb.onclick = () => { on = !on; tr.applyConstraints({ advanced: [{ torch: on }] }).catch(() => { }); }; } loop();
    } catch (e) { if (!done) noCam(); }
  };
  UI.F = { code: '' };
  UI.open(() => html`${head('Vonalkód')}<div id="cam" class="cam"><i></i></div><p id="scm" class="mt ctr dim" role="status">Kamera indítása…</p><div id="sch" hidden><p>Az élőkép itt nem érhető el. Fotózd le a vonalkódot közelről, abból is leolvasom.</p></div><div class="wrap mt"><label class="btn y grow" style="cursor:pointer">Fotó a vonalkódról<input type="file" id="scf" accept="image/*" capture="environment" hidden></label><button id="torch" class="btn sec" hidden>Lámpa</button></div>${fnum('Vagy írd be a kód alatti számot', 'code')}<div class="foot"><button class="btn" data-a="codeGo">Keresés</button></div>`, {
    onclose: stop, after(el) {
      $('#cam', el)?.prepend(video);
      $('#scf', el).onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; msg('Keresem a vonalkódot a képen…'); try { const c = await Scan.photo(f); if (c) hit(c); else msg('Nem találtam vonalkódot. Menj közelebb, legyen éles, és férjen bele a teljes kód.', true); } catch (x) { msg('Ezt a képet nem tudtam megnyitni. Írd be a számot.', true); } };
    }
  }).code = c => hit(c);
  start();
}

/* ---------- Claude: címke leolvasása fotóról, termék keresése a neten ---------- */
const AI = {
  s: null, img: false, web: false,
  async init() { try { AI.s = await window.claude?.use?.('sample') || null; if (AI.s) { const l = await AI.s.limits().catch(() => null); AI.img = !!l?.images; AI.web = !!l?.webSearch; if (UI.sheets.at(-1)?.own) UI.redraw(); } } catch (e) { AI.s = null; } },
  err(e) { const c = e?.code; if (['not_granted', 'sampling_disabled', 'not_declared', 'capability_disabled', 'capability_removed'].includes(c)) { AI.img = AI.web = false; return 'Claude használata itt nincs engedélyezve. Írd be kézzel a címkéről.'; } if (c === 'images_unavailable') { AI.img = false; return 'Képet itt nem lehet küldeni. Írd be kézzel.'; } if (c === 'web_search_unavailable') { AI.web = false; return 'A netes keresés itt nem érhető el.'; } return { rate_limited: 'Most elérted a Claude-használati keretet. Írd be kézzel, vagy próbáld később.', image_rejected: 'Ezt a képet nem lehetett feldolgozni. Készíts egy másikat.', session_expired: 'Jelentkezz be újra a Claude-ba, aztán próbáld meg.' }[c] || 'Nem sikerült. Próbáld újra, vagy írd be kézzel.'; }
};
const AI_FORMAT = 'Válaszolj egyetlen JSON objektummal, más szöveg nélkül: {"found":true,"name":string|null,"kcal":number|null,"protein":number|null,"carbs":number|null,"fat":number|null,"fiber":number|null,"salt":number|null,"serving_name":string|null,"serving_g":number|null,"micro":{},"url":string|null}. Minden tápérték 100 g-ra vagy 100 ml-re szól. A "micro" csak a forrásban ténylegesen szereplő vitaminokat és ásványi anyagokat tartalmazza ezekkel a kulcsokkal: A, D, K, B9, B12, Se, I mikrogrammban; E, C, B1, B2, B3, B5, B6, Ca, P, Mg, Ka (kálium), Fe, Zn, Cu, Mn milligrammban. Ne becsülj és ne pótolj semmit fejből: ami nem látszik vagy nem szerepel, az null.';
/* A válasz ellenőrzése, mielőtt az űrlapba kerül */
function aiFill(o, F) {
  const num = (v, mx) => typeof v === 'number' && isFinite(v) && v >= 0 && v <= mx ? round(v, .01) : null; if (!o || typeof o !== 'object' || o.found === false) return 0; let n = 0;
  const put = (k, v) => { if (v !== null) { F[k] = v; n++; } }; put('k', num(o.kcal, 950)); put('p', num(o.protein, 100)); put('c', num(o.carbs, 100)); put('f', num(o.fat, 100)); put('r', num(o.fiber, 100));
  if (typeof o.name === 'string' && o.name.trim() && !F.n?.trim()) F.n = o.name.trim().slice(0, 80); const g = num(o.serving_g, 1500); if (g) { F.pg = g; F.pn = typeof o.serving_name === 'string' && o.serving_name.trim() ? o.serving_name.trim().slice(0, 30) : '1 adag'; }
  const mi = { ...(F.mi || {}) }; for (const k of MIC_ALL) { const v = o.micro?.[k]; if (typeof v === 'number' && micSane(k, v) && v > 0) mi[k] = v; } put('salt', num(o.salt, 30)); if (Object.keys(mi).length) F.mi = mi;
  F._url = typeof o.url === 'string' && /^https:\/\//.test(o.url) ? o.url : null; return n;
}
async function aiRun(kind, files) {
  const F = UI.F; if (F._busy) return; F._busy = kind; F._msg = null; UI.redraw(); let n = 0;
  try {
    let o; if (kind === 'photo') {
      const imgs = []; for (const f of [...files].slice(0, 3)) { const b = await bitmap(f); const c = shrink(b, 1600); b.close(); imgs.push(await new Promise(r => c.toBlob(r, 'image/jpeg', .88))); }
      o = await AI.s.json('A képeken egy élelmiszer csomagolása van, rajta a tápértéktáblázattal. Olvasd le a termék nevét és a 100 g-ra (vagy 100 ml-re) megadott értékeket. Ha csak adagra vonatkozó érték látszik, számold át 100 g-ra. Ha a képen nincs olvasható tápértéktáblázat, "found" legyen false. ' + AI_FORMAT, { images: imgs, modelTier: 'default', cache: false });
    } else o = await AI.s.json('Keresd meg a neten azt az élelmiszert, amelynek a vonalkódja (EAN): ' + F.code + '.' + (F.n?.trim() ? ' A neve valószínűleg: ' + F.n.trim().slice(0, 80) + '.' : '') + ' Valószínűleg Magyarországon kapható. Csak akkor adj értékeket, ha a forrás egyértelműen erről a termékről szól (egyezik a vonalkód vagy a pontos név és márka). Ha nem találod biztosan, "found" legyen false. Az "url" a forrás címe legyen. ' + AI_FORMAT, { webSearch: true, modelTier: 'default' });
    n = aiFill(o, F); F._msg = n >= 4 ? (kind === 'photo' ? 'Leolvastam a képről. Vesd össze a címkével, és ha jó, mentsd.' : 'Ezt találtam. Vesd össze a csomagolással, mielőtt mented.') : n ? 'Csak egy részét találtam meg. A többit írd be a címkéről.' : kind === 'photo' ? 'Nem látok olvasható tápértéktáblázatot. Készíts közelebbi, éles képet.' : 'Ezt a terméket nem találtam meg. Fotózd le a címkét, vagy írd be kézzel.'; F._ok = n >= 4;
  } catch (e) { F._msg = AI.err(e); F._ok = false; }
  F._busy = null; if (UI.sheets.at(-1)?.own && UI.F === F) UI.redraw();
}
