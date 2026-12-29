/* Női mód: életszakasz, ciklus, női alapbeállítások. És a több felhasználó kezelése. A számolás a calc.js-ben van. */
const STAGES = [['cyc', 'Van menstruációm', 'Hormonális fogamzásgátlóval is ezt jelöld, ha van rendszeres vérzésed.'], ['none', 'Nincs menstruációm', 'Változókor, fogamzásgátló vagy más ok miatt.'], ['preg', 'Várandós vagyok', ''], ['lact', 'Szoptatok', '']];
const artOk = a => !a.sex || a.sex === S.profile.sex;
/* Mit lehet választani az első felmérésnél, és miért */
function suppPick(f) {
  const d3 = ['dvit', 'Októbertől márciusig a hazai ajánlás napi 2000 NE.'], om = ['omega', 'Akkor hasznos, ha nem eszel hetente kétszer halat.'], mg = ['magn', 'Csak ha tudod, miért szeded. Az adagot írd át a doboz szerint.'];
  if (momF(f)) return [['mama', 'Amit a gondozó orvosod vagy a védőnőd ajánlott.'], ['dvit', 'Az adagot velük egyeztesd.'], om, mg];
  return [['kreatin', 'Napi 3–5 g. Súlyzós edzés mellé az egyik legjobban vizsgált kiegészítő' + (f.sex === 'f' ? ', nőknek is.' : '.')], [f.sex === 'f' ? 'centrumw' : 'centrum', 'Multivitamin biztosítéknak, ha keveset vagy egyhangúan eszel. Nem kötelező.'], d3, om, mg];
}
const copyOf = x => JSON.parse(JSON.stringify(x));
/* Alapbeállítások a nemhez. Meglévő naplónál csak azt cseréli, amihez még nem nyúlt a felhasználó. */
function herSetup(p, isNew, was, sup) {
  const f = p.sex === 'f', mine = f ? HER_TEMPLATES : DEFAULT_TEMPLATES, other = f ? DEFAULT_TEMPLATES : HER_TEMPLATES;
  if (isNew) { S.templates = copyOf(mine); S.floor.kcal = f ? 1500 : 2000; S.supps = suppPick(p).map(([k]) => ({ ...SUPP_PICK[k], on: !!sup?.[k], remind: !!sup?.[k] })); if (p.health?.kidney) S.supps.forEach(s => { if (s.id === 'kreatin') s.on = false; }); }
  else if (was && was !== p.sex) {
    if (JSON.stringify(S.templates) === JSON.stringify(other)) S.templates = copyOf(mine);
    S.supps = S.supps.map(s => packOf(s) && isWoman(s) !== f ? { ...s, id: SUPP_PICK[f ? 'centrumw' : 'centrum'].id, n: SUPP_PICK[f ? 'centrumw' : 'centrum'].n } : s); if (!S.floor.on) S.floor.kcal = f ? 1500 : 2000;
  }
  if (p.stage === 'preg') S.supps.forEach(s => { if (isPack(s) || /kreatin/i.test(s.n)) s.on = false; });
}

/* ---------- Ciklus ---------- */
const WATER_T = 'A mérleg most átlagosan fél kilóval mutathat többet, van, akinél eggyel-kettővel. Ez víz, nem zsír.';
const cycNote = c => html`<section><button class="li note" data-a="cycle"><span class="grow"><b>${c.late > 9 ? 'Nem írtad be, vagy késik?' : 'Ciklus, ' + c.day + '. nap'}</b><span class="s">${c.late > 9 ? 'A menstruációd ' + den(c.next) + ' volt várható.' : WATER_T}</span></span>${I.right}</button></section>`;
function cycState1(c) {
  if (c.late > 9) return html`<div class="note y"><b>${c.late} napja volt várható.</b><p class="sm">Ha megjött, csak nem írtad be, pótold. Ha tényleg kimaradt: először zárd ki a terhességet. Kevés evés és sok edzés mellett is elmaradhat, ilyenkor emeld a keretet. Három kimaradt hónap után mindenképp menj orvoshoz.</p><button class="chip mt" data-a="art|n_kimarad">Miért marad el</button></div>`;
  return html`<p><b>A ciklusod ${c.day}. napja.</b> A következő nagyjából ${den(c.next)} várható.${c.n > 1 ? ' Az utolsó ' + c.n + ' ciklusod átlagosan ' + c.len + ' napos volt.' : c.n ? ' Az előző ciklusod ' + c.len + ' napos volt.' : ''}</p>${c.water ? html`<p class="mt">${WATER_T} A keretet tartsd, a számot most ne vedd komolyan.</p>` : ''}`;
}
const cycSection = () => { const c = cyc(); return html`<section><div class="row sb"><h2>Ciklus</h2>${c ? html`<button class="chip" data-a="cycle">Napló</button>` : ''}</div>${c ? cycState1(c) : html`<p>Írd be a legutóbbi menstruációd első napját. Így jelzem, mikor mutat többet a mérleg a víz miatt, és a havi újraszámolást nem azokra a napokra teszem.</p>`}<div class="wrap mt">${!c || c.day > 15 ? html`<button class="btn s" data-a="cycToday">Ma jött meg</button>` : ''}<button class="btn s sec" data-a="cycAdd">Másik nap beírása</button></div></section>`; };
function openCycle() {
  UI.open(() => { const c = cyc(), l = [...S.cyc.starts].sort().reverse(); return html`${head('Ciklus')}${c ? cycState1(c) : html`<p>Még nincs beírva egy kezdőnap sem.</p>`}<div class="wrap mt">${!c || c.day > 15 ? html`<button class="btn s" data-a="cycToday">Ma jött meg</button>` : ''}<button class="btn s sec" data-a="cycAdd">Másik nap beírása</button></div>
    ${c && !c.n ? html`<h3 class="mt2">Milyen hosszú általában?</h3><div class="wrap mt">${[24, 26, 28, 30, 32, 35].map(n => html`<button class="chip ${S.cyc.len === n ? 'on' : ''}" data-a="cycLen|${n}">${n} nap</button>`)}</div><p class="sm dim mt">A második beírt kezdőnaptól a saját adataidból számolom.</p>` : ''}
    ${l.length ? html`<h3 class="mt2">Kezdőnapok</h3>${l.slice(0, 12).map((d, i) => html`<div class="li" style="min-height:48px"><span class="grow">${dstr(d)}</span>${l[i + 1] ? html`<span class="v">${D.diff(l[i + 1], d)} nap</span>` : ''}${ib('cycDel|' + d, 'trash', dstr(d) + ' törlése')}</div>`)}` : ''}
    <button class="btn sec w mt2" data-a="art|n_ciklus">Ciklus, mérleg, edzés</button><p class="sm dim mt">Csak a mérleg értelmezéséhez való. Fogamzásgátlásra és termékeny napok számolására nem alkalmas.</p>`; }, { full: true });
}
function cycPut(d) {
  if (S.cyc.starts.includes(d)) return 'Ez a nap már be van írva.'; const near = S.cyc.starts.find(x => Math.abs(D.diff(x, d)) < 15);
  if (near) return 'Túl közel van ehhez: ' + dstr(near).toLowerCase() + ' Ha az volt a hibás, előbb töröld.'; S.cyc.starts = [...S.cyc.starts, d].sort().slice(-40); Store.touch(); return null;
}

/* ---------- Felhasználók ---------- */
async function switchUser(id, gone) {
  UI.close(9); stopRest(); if (gone) await Store.busy; else await Store.flush(); clearTimeout(Store.t); Store.dirty.clear();
  UI.prev = gone ? null : Users.cur; Users.cur = id; await Users.save(); S = freshState(); await Store.load();
  UI.tab = 'ma'; UI.date = UI.today = D.ymd(); UI.F = UI.A = UI.M = UI.undo = null; UI.tag = null; if (S.profile) replan(); render(); scrollTo(0, 0); Native.reschedule();
  if (S.profile) toast(Users.name() + ' naplója'); else openWizard(true);
}
function openUsers() {
  UI.open(() => html`${head('Felhasználók')}<p>Mindenkinek külön felmérése, naplója és beállítása van. Ha ugyanazon a telefonon más is használja, neki is vegyél fel egyet, hogy ne a te terved íródjon át.</p>
    <div class="mt">${Users.list.map(u => html`<div class="li" style="padding:0"><button class="grow" style="padding:12px 0;min-height:56px" data-a="${u.id === Users.cur ? 'close' : 'userGo|' + u.id}"><b>${Users.name(u)}</b><span class="s">${u.id === Users.cur ? 'most ez van nyitva' : 'koppints a váltáshoz'}</span></button>${ib('userName|' + u.id, 'edit', Users.name(u) + ' átnevezése')}${u.id && u.id !== Users.cur ? html`<button class="chip" data-a="userDel|${u.id}">Törlés</button>` : ''}</div>`)}</div>
    <button class="btn w mt2" data-a="userNew">${I.plus} Új felhasználó</button><p class="sm dim mt">Jelszó nincs: aki kézbe veszi a telefont, mindegyik naplót megnyithatja. ${NATIVE ? 'Értesítés mindig ahhoz a naplóhoz jön, amelyik nyitva van.' : ''}</p>`);
}
const HER_ACT = {
  cycle() { openCycle(); }, cycToday() { const d = D.ymd(), e = cycPut(d); if (e) return toast(e); if (UI.sheets.length) UI.redraw(); after(); toast('Beírva: ma az első nap', () => { S.cyc.starts = S.cyc.starts.filter(x => x !== d); Store.touch(); if (UI.sheets.length) UI.redraw(); after(); }); },
  cycAdd() { UI.F = { d: D.ymd() }; UI.open(() => html`${head('Első nap')}<p class="dim">A menstruáció első napja, amikor a vérzés elindult.</p>${ftxt('Dátum', 'd', { type: 'date' })}<p id="werr" class="red mt" role="alert"></p><div class="foot"><button class="btn" data-a="cycSave">Mentés</button></div>`); },
  cycSave() { const d = UI.F.d; if (!/^\d{4}-\d\d-\d\d$/.test(d || '') || d > D.ymd()) return err('A dátum hiányzik vagy jövőbeli.'); if (D.diff(d, D.ymd()) > 400) return err('Ennél közelebbi dátumot írj be.'); const e = cycPut(d); if (e) return err(e); UI.close(); after(); toast('Beírva'); },
  cycDel(d) { S.cyc.starts = S.cyc.starts.filter(x => x !== d); Store.touch(); UI.redraw(); after(); toast('Törölve', () => { S.cyc.starts = [...S.cyc.starts, d].sort(); Store.touch(); if (UI.sheets.length) UI.redraw(); after(); }); },
  cycLen(n) { S.cyc.len = +n; Store.touch(); UI.redraw(); after(); },
  users() { openUsers(); }, userGo(id) { switchUser(id); },
  userNew() { const me = Users.list.find(u => u.id === Users.cur); UI.F = { n: '', me: me.n }; UI.open(() => html`${head('Új felhasználó')}${ftxt('Az új felhasználó neve', 'n', { ph: 'pl. Réka' })}${me.n ? '' : ftxt('A te neved', 'me', { ph: 'hogy meg tudd különböztetni' })}<p class="sm dim mt">Az új napló üresen indul, felméréssel. A mostani naplód változatlan marad.</p><p id="werr" class="red mt" role="alert"></p><div class="foot"><button class="btn" data-a="userAdd">Létrehozás</button></div>`); },
  async userAdd() { const n = UI.F.n?.trim(); if (!n) return err('Írj be egy nevet.'); if (UI.btn.disabled) return; UI.btn.disabled = true; const me = Users.list.find(u => u.id === Users.cur); if (UI.F.me?.trim()) me.n = UI.F.me.trim().slice(0, 24); const id = String(Math.max(1, ...Users.list.map(u => +u.id || 1)) + 1); Users.list.push({ id, n: n.slice(0, 24) }); await switchUser(id); },
  async userBack() { const id = Users.cur, to = UI.prev != null && UI.prev !== id ? UI.prev : Users.list[0].id; await KV.clear(); Users.list = Users.list.filter(u => u.id !== id); await switchUser(to, true); },
  async userDel(id) { if (!sure(UI.btn, 'Végleges?')) return; await KV.clear(id); Users.list = Users.list.filter(u => u.id !== id); await Users.save(); UI.redraw(); render(); toast('Törölve'); },
  userName(id) { const u = Users.list.find(x => x.id === id); UI.F = { n: u.n }; UI.open(() => html`${head('Név')}${ftxt('Név', 'n')}<div class="foot"><button class="btn" data-a="userNameGo|${id}">Mentés</button></div>`); }, userNameGo(id) { const u = Users.list.find(x => x.id === id), n = UI.F.n?.trim(); if (!n) return toast('Írj be egy nevet.'); u.n = n.slice(0, 24); Users.save(); UI.close(); render(); }
};
