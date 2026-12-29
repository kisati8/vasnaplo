/* Napi vitaminok és ásványi anyagok: étel + kipipált kiegészítők.
   Egy étel értéke innen jön, ebben a sorrendben: címke (f.mi) > saját táblázat (MICRO) > hasonló alapétel (f.like vagy névből). */
NUTR.Ka = ['Kálium', 'mg', 2000, null, 'folyadékháztartás, izmok, idegek'];
const MIC_V = ['A', 'C', 'D', 'E', 'K', 'B1', 'B2', 'B3', 'B5', 'B6', 'B9', 'B12'], MIC_M = ['Ca', 'P', 'Mg', 'Ka', 'Fe', 'Zn', 'Cu', 'Mn', 'Se', 'I'], MIC_ALL = [...MIC_V, ...MIC_M];
/* Mire szól a felső határ: ret = csak retinol, supp = csak a hozzáadott, egyébként minden forrás */
const MIC_UB = { A: 'ret', E: 'supp', B3: 'supp', B9: 'supp', Mg: 'supp' }, SALT_MAX = 5;
const micN = k => k === 'B3' ? 'B3-vitamin' : NUTR[k][0], micU = k => NUTR[k][1];
const micFmt = (v, k) => nf(v, v < 1 ? 2 : v < 20 ? 1 : 0) + ' ' + micU(k);
const winter = date => [10, 11, 12, 1, 2, 3].includes(+date.slice(5, 7));
/* D-vitamin: október–március 50 µg (hazai ajánlás), máskor 15 µg (EFSA). A többi: uniós napi referenciaérték. */
/* Nőknél az EFSA (vas, folsav, jód) és az ANSES (A-vitamin szoptatva) magasabb értékei */
const HER_GOAL = { cyc: { Fe: 16 }, preg: { Fe: 16, B9: 600, I: 200 }, lact: { Fe: 16, B9: 500, I: 200, A: 1300 } };
const micGoal = (k, date) => k === 'D' ? (winter(date) ? 50 : 15) : HER_GOAL[stageOf(S.profile)]?.[k] ?? NUTR[k][2];

/* [[értékek 100 g-ra, gramm]] → összeg. Egy anyag null, ha a tömeg több mint felénél nincs adat. */
function micMix(parts) {
  const tot = parts.reduce((a, p) => a + p[1], 0), o = {};
  for (const k of MICRO_KEYS) { let v = 0, miss = 0; for (const [m, g] of parts) { if (!m || m[k] == null) miss += g; else v += m[k] * g / 100; } o[k] = miss > tot / 2 ? null : v; }
  return o;
}
const scaleM = (m, q) => Object.fromEntries(MICRO_KEYS.map(k => [k, m[k] == null ? null : m[k] * q]));
const recM = {};
function micRecipe(id) {
  if (recM[id]) return recM[id]; const r = RECIPES.find(x => x.id === id); if (!r) return null;
  return recM[id] = scaleM(micMix(r.ing.map(i => [MICRO[i[0]], i[1]])), 100 / recipeTotals(r).g);
}
/* Név → alapétel. Több jelöltből az nyer, amelyiknek a makrói a legközelebb vannak. */
const LIKE = [
  [/turo rudi|turorudi/, 'turorudi'], [/mogyorovaj|peanut ?butter/, 'mogyorovaj'], [/mogyorokrem|nutella|nusspli/, 'mogyorokrem'], [/tejberizs/, 'tejberizs'], [/pud+ing/, 'proteinpuding tejberizs'],
  [/protein.*(szelet|bar\b|riegel)|(szelet|bar\b).*protein/, 'proteinszelet'], [/whey|feherjepor|protein ?por|isolate|izolatum/, 'whey whey_iso tejtojas vegan_por'], [/kazein|casein/, 'kazein'],
  [/jegkrem|fagylalt|fagyi|ice cream/, 'fagylalt'], [/pizza/, 'pizza pizza_sonka'], [/hot ?dog/, 'hotdog'], [/gyros|kebab/, 'gyrospita gyrostal'], [/szendvics|sandwich/, 'szendvics melegszendvics'],
  [/csoki|chocolate|schoko/, 'etcsoki tejcsoki mogyorokrem keksz'], [/keksz|cookie|biscuit/, 'keksz'], [/chips|crisps/, 'chips'], [/ropi|pretzel|perec/, 'ropi'], [/popcorn|pattogatott/, 'popcorn'],
  [/\bturo|quark|curd/, 'turo turo_sov turo_zs'], [/cottage/, 'cottage'], [/skyr/, 'skyr'], [/jog?hurt|yog?h?urt/, 'joghurt gorog skyr'], [/kefir/, 'kefir'], [/tejfol|sour cream/, 'tejfol12 tejfol20'], [/tejszin/, 'fozotejszin'],
  [/mozzarella/, 'mozzarella mozzarella_l'], [/feta|fehersajt/, 'feta'], [/parmez|parmig|grana/, 'parmezan'], [/kremsajt|philadelphia/, 'kremsajt kremsajt_l'], [/sajt\b|cheese|kase\b|gouda|edam|cheddar|trap+ista|maasdam|emment/, 'trappista gouda mozzarella_l mozzarella'],
  [/(^|\s)tej(\s|$|,)|\bmilk\b|milch/, 'tej15 tej28'], [/(^|\s)vaj(\s|$|,)|\bbutter\b/, 'vaj'],
  [/ketchup/, 'ketchup'], [/mustar/, 'mustar'], [/majonez|mayo/, 'majonez majonez_l'], [/pesto/, 'pesto'], [/szoja ?szosz|soy sauce/, 'szojaszosz'], [/bbq|barbecue/, 'bbq'], [/passzata|passata/, 'passzata'],
  [/sonka|\bham\b|schinken/, 'sonka pulykasonka csirkesonka'], [/virsli|wurst/, 'virsli'], [/parizsi/, 'parizsi'], [/szalami|salami/, 'szalami'], [/kolbasz|chorizo/, 'kolbasz'], [/bacon/, 'bacon'], [/szalonna/, 'szalonna bacon'], [/majkrem|majas/, 'majkrem'],
  [/csirkemaj/, 'csirkemaj'], [/csirke|chicken|hahnchen/, 'csirkemell csirkemell_s csirkecomb csirkecomb_s csirkesonka rantott_csirke'], [/pulyka|turkey/, 'pulykamell daralt_pulyka pulykasonka'], [/marha|\bbeef/, 'daralt_marha marhalabszar hatszin'], [/sertes|\bpork|karaj|tarja/, 'sertescomb karaj tarja daralt_sertes'], [/kacsa/, 'kacsacomb_s'],
  [/tonhal|\btuna/, 'tonhal tonhal_o'], [/lazac|salmon/, 'lazac'], [/makrela/, 'makrela'], [/szardinia/, 'szardinia'], [/garnela|shrimp/, 'garnela'], [/halrud/, 'halrudacska'], [/hekk|tokehal|\bhal/, 'tokehal hekk hekk_s halrudacska'],
  [/tojas|\begg/, 'tojas tojasfeherje'], [/muzli|musli|granola/, 'muzli zabpehely'], [/\bzab|\boat|hafer/, 'zabpehely'], [/corn ?flakes|kukoricapehely/, 'kukoricapehely'], [/puffasztott|rizsszelet|rice cake/, 'puffasztott'], [/abonett|extrudalt|korpovit/, 'abonett'],
  [/\brizs|\brice/, 'rizs rizs_f barnarizs'], [/teszta|pasta|spag|penne|fusilli|makaroni/, 'teszta teszta_f teszta_tk teszta_tojas'], [/bulgur/, 'bulgur'], [/kuszkusz|couscous/, 'kuszkusz'], [/hajdina/, 'hajdina'], [/quinoa/, 'quinoa'], [/\bliszt/, 'liszt liszt_tk'],
  [/toast|toszt/, 'toast'], [/kenyer|bread|\bbrot/, 'kenyer kenyer_fb kenyer_tk kenyer_rozs'], [/zsemle|buci|bagett|baguette|\bbun/, 'zsemle zsemle_tk'], [/kifli/, 'kifli'], [/tortilla|wrap/, 'tortilla'], [/pogacsa/, 'pogacsa'], [/croissant/, 'croissant'], [/csiga/, 'kakaoscsiga'],
  [/csicseri|chickpea/, 'csicseriborso'], [/humusz|hum+us/, 'humusz'], [/lencse|lentil/, 'lencse lencse_f'], [/zoldbab/, 'zoldbab'], [/\bbab\b|\bbeans?\b/, 'vorosbab feherbab'], [/zoldborso|\bborso/, 'zoldborso sargaborso'], [/tofu/, 'tofu'],
  [/energiaital|energy|\bhell\b|red bull/, 'energiaital'], [/cola|\bkola|pepsi/, 'kola kola_zero'], [/narancsl|orange juice/, 'narancsle'], [/almal[ e]|apple juice/, 'almale'], [/(^|\s)sor(\s|$|,)|\bbeer/, 'sor'],
  [/olivaolaj|olivenol|olive oil/, 'olivaolaj'], [/olaj\b|\boil\b/, 'olaj'], [/mandula|almond/, 'mandula'], [/kesu|cashew/, 'kesu'], [/\bmogyoro|peanut/, 'mogyoro'], [/tokmag/, 'tokmag'], [/napraforgomag/, 'napraforgomag'], [/mezes|\bmez\b|honey/, 'mez'], [/lekvar|\bjam\b/, 'lekvar']
];
const likeMemo = {};
function guessLike(f) {
  const n = norm(f.n), key = n + '|' + [f.k, f.p, f.c, f.f].map(Math.round).join(); if (key in likeMemo) return likeMemo[key];
  let ids = []; if (!/(mandula|zab|rizs|szoja|kokusz)(ital|tej)/.test(n)) { for (const [rx, l] of LIKE) if (rx.test(n)) ids.push(...l.split(' ')); if (!ids.length) ids = FOODS.filter(b => { const w = norm(b.n).split(/[\s,(]+/)[0]; return w.length > 3 && n.split(/[\s,(]+/).some(x => x.startsWith(w)); }).map(b => b.id); }
  let best = null, bd = 3.2; for (const id of ids) { const b = FOOD_BY_ID[id], d = Math.abs(b.p - f.p) / 7 + Math.abs(b.c - f.c) / 12 + Math.abs(b.f - f.f) / 7; if (d < bd) { bd = d; best = id; } }
  return likeMemo[key] = best;
}
const likeOf = f => f.like === null ? null : f.like || guessLike(f);
/* → { m: értékek 100 g-ra, via: base|rec|like|label, like } vagy null, ha semmit nem tudunk */
function foodMicro(f) {
  if (!f) return null; if (MICRO[f.id]) return { m: MICRO[f.id], via: 'base' };
  const r = micRecipe(f.id); if (r) return { m: r, via: 'rec' };
  if (f.ing) { const t = sumItems(f.ing); return t.k > 0 ? { m: scaleM(micMix(f.ing.map(i => [itemMicro(i)?.m, i.g])), f.k / t.k), via: 'rec' } : null; }
  const like = likeOf(f), mi = f.mi && Object.keys(f.mi).length ? f.mi : null; if (!like && !mi) return null;
  return { m: { ...Object.fromEntries(MICRO_KEYS.map(k => [k, null])), ...(like ? MICRO[like] : {}), ...(mi || {}) }, via: like ? 'like' : 'label', like, mi: !!mi };
}
function itemMicro(it) { const f = it.fid && findFood(it.fid); return f ? foodMicro(f) : it.quick ? null : foodMicro({ ...it, id: 'x' }); }
/* Egy kiegészítő egy napi adagja */
function suppMicro(s) {
  const C = packOf(s); if (C) return { ...Object.fromEntries(Object.entries(C.m).map(([k, v]) => [k, v * pieces(s.dose)])), Ar: C.Ar * pieces(s.dose) };
  const x = strength(s); if (!x) return null; if (isDvit(s)) return { D: x.u === 'ne' || x.u === 'iu' ? x.v / 40 : x.u === 'mg' ? x.v * 1000 : x.v };
  return /magn[ée]zium/i.test(s.n) && x.u === 'mg' ? { Mg: x.v } : null;
}
function dayMicro(date) {
  const day = dayOf(date), src = [], no = [], sum = (l, k) => l.reduce((a, s) => a + (s.m[k] == null ? 0 : s.m[k] * s.q), 0);
  for (const it of dayItems(day)) { const r = itemMicro(it); if (r) src.push({ n: it.n, g: it.g, m: r.m, q: it.g / 100, via: r.via, like: r.like }); else no.push(it.n); }
  const food = [...src], supp = S.supps.filter(s => day.supp?.[s.id]).map(s => ({ n: s.n, supp: true, m: suppMicro(s), q: 1 })).filter(s => s.m); src.push(...supp);
  const rows = MIC_ALL.map(k => { const f = sum(food, k), s = sum(supp, k), v = f + s, goal = micGoal(k, date), ul = NUTR[k][3], ub = MIC_UB[k] === 'supp' ? s : MIC_UB[k] === 'ret' ? sum(src, 'Ar') : v; return { k, f, s, v, goal, pct: v / goal * 100, ul, over: !!ul && ub > ul * 1.001, ub }; });
  return { rows, src, no: [...new Set(no)], salt: sum(src, 'Na') * 2.54 / 1000, done: rows.filter(r => r.pct >= 99.5).length, wait: S.supps.filter(s => s.on && !day.supp?.[s.id] && suppMicro(s)) };
}
/* Az utolsó 7 lezárt nap átlaga, ha legalább 3 napot rendesen naplózott */
function micWeek(date) {
  const l = [...Array(7)].map((_, i) => D.add(date, -1 - i)).filter(d => sumItems(dayItems(dayOf(d))).k >= 800).map(dayMicro); if (l.length < 3) return null;
  return Object.fromEntries(MIC_ALL.map((k, i) => [k, l.reduce((a, d) => a + d.rows[i].pct, 0) / l.length]));
}

/* ---------- Megjelenítés ---------- */
const micRow = () => { const d = dayMicro(UI.date); return html`<button class="fib" data-a="micro"><span>Vitaminok</span><span class="trk"><i style="display:block;width:${(d.done / MIC_ALL.length * 100).toFixed(1)}%"></i></span><span><b>${d.done}</b> / ${MIC_ALL.length} megvan</span>${I.right}</button>`; };
const pctCell = r => html`<b class="${r.over ? 'red' : ''}">${nf(r.pct)}%</b><span class="trk ${r.over ? 'over' : r.pct >= 99.5 ? 'full' : ''}"><i style="width:${clamp(r.pct, 0, 100).toFixed(0)}%"></i></span>`;
function micTable(d) {
  const num = (v, k) => v ? nf(v, v < 1 ? 2 : v < 20 ? 1 : 0) : '–', body = l => l.map(k => { const r = d.rows.find(x => x.k === k); return html`<tr data-a="micN|${k}" class="${r.pct >= 99.5 ? 'ok' : ''}"><th scope="row"><button>${micN(k).replace('-vitamin', '')}<small>${micU(k)}</small></button></th><td>${num(r.f, k)}</td><td>${num(r.s, k)}</td><td>${num(r.goal, k)}</td><td>${pctCell(r)}</td></tr>`; });
  return html`<table class="mic"><thead><tr><th>Vitamin</th><td>ételből</td><td>tabletta</td><td>kell</td><td>megvan</td></tr></thead><tbody>${body(MIC_V)}</tbody><thead><tr><th>Ásványi anyag</th><td>ételből</td><td>tabletta</td><td>kell</td><td>megvan</td></tr></thead><tbody>${body(MIC_M)}<tr data-a="micN|Na"><th scope="row"><button>Só<small>g</small></button></th><td>${nf(d.salt, 1)}</td><td>–</td><td>max. ${SALT_MAX}</td><td><b class="${d.salt > SALT_MAX ? 'red' : ''}">${nf(d.salt / SALT_MAX * 100)}%</b><span class="trk ${d.salt > SALT_MAX ? 'over' : ''}"><i style="width:${clamp(d.salt / SALT_MAX * 100, 0, 100).toFixed(0)}%"></i></span></td></tr></tbody></table>`;
}
function micNotes(d) {
  const over = d.rows.filter(r => r.over);
  return html`${over.length ? html`<div class="note y"><b>A napi felső határ fölött: ${over.map(r => micN(r.k).toLowerCase().replace(/^([a-z]\d*)-/, x => x.toUpperCase())).join(', ')}.</b><p class="sm">Egy-egy nap ettől nem baj. Ha napokon át így van, nézd meg, miből jön: koppints az anyagra.</p></div>` : ''}${d.wait.length ? html`<div class="note"><p><b>${d.wait.map(s => s.n).join(' és ')}</b> ma még nincs kipipálva, ezért nem számoltam bele.</p><button class="btn s sec mt" data-a="micTake">Bevettem</button></div>` : ''}${d.no.length ? html`<div class="note"><p><b>Nincs vitaminadat:</b> ${d.no.join(', ')}. Ezeket nem számoltam bele.</p></div>` : ''}`;
}
const topM = (m, q, date, n = 5) => MIC_ALL.filter(k => m[k] != null).map(k => ({ k, v: m[k] * q, pct: m[k] * q / micGoal(k, date) * 100 })).filter(x => x.pct >= 5).sort((a, b) => b.pct - a.pct).slice(0, n);
const micSection = () => { const d = dayMicro(UI.date); return html`<section><div class="row sb"><h2>Vitaminok, ásványi anyagok</h2><button class="chip" data-a="micro|item">Ételenként</button></div>${dayItems(dayOf(UI.date)).length || d.src.length ? html`${micTable(d)}<p class="sm dim mt">Koppints egy sorra: megmutatja, miből mennyi jött.</p>` : html`<p class="dim">Amint beírsz egy ételt vagy kipipálod a vitamint, itt látod, miből mennyi jött össze.</p>`}</section>`; };
function openMicro(tab) {
  UI.mt = tab || UI.mt || 'sub';
  UI.open(() => { const d = dayMicro(UI.date), it = UI.mt === 'item';
    return html`${head('Vitaminok, ásványi anyagok')}<p class="dim">${dstr(UI.date)}: ${MIC_ALL.length} anyagból ${d.done} van meg.</p><div class="seg mt" style="margin-top:8px"><button class="${it ? '' : 'on'}" data-a="micTab|sub">Anyagonként</button><button class="${it ? 'on' : ''}" data-a="micTab|item">Ételenként</button></div><div class="mt">${micNotes(d)}</div>
    ${it ? html`${d.src.length ? d.src.map((s, i) => { const t = topM(s.m, s.q, UI.date); return html`<button class="li" data-a="micI|${i}"><span class="grow"><b>${s.n}</b><span class="s">${s.supp ? 'kiegészítő' : nf(s.g) + ' g'}${s.via === 'like' ? ', becsült' : ''}</span><span class="s">${t.length ? t.map(x => micN(x.k).replace('-vitamin', '') + ' ' + nf(x.pct) + '%').join(', ') : 'egyik anyagból sem ad számottevőt'}</span></span>${I.right}</button>`; }) : html`<p class="dim mt">Erre a napra még nincs étel vagy kipipált vitamin.</p>`}` : html`${micTable(d)}<p class="sm dim mt">Koppints egy sorra: megmutatja, miből mennyi jött, és mivel pótolhatod.</p>`}
    <h3 class="mt2">Hogyan számol</h3><p class="sm dim" style="margin-top:4px">A „kell” oszlop az uniós napi referenciaérték. ${{ cyc: 'Vasból 16 mg a célod, mert a menstruáció vasveszteséggel jár. ', preg: 'Várandósan több kell folsavból (600 µg), jódból (200 µg) és vasból (16 mg). ', lact: 'Szoptatva több kell folsavból (500 µg), jódból (200 µg), A-vitaminból (1300 µg) és vasból (16 mg). ' }[S.plan.stage] || ''}D-vitaminból októbertől márciusig 50 µg (2000 NE), a hazai ajánlás szerint, máskor 15 µg. Nem kell minden nap mindenből 100%: a heti átlag számít. Az ételek értékei átlagok, a valódi érték fajtától és elkészítéstől függően eltérhet. A főzéshez használt sót nem látom, csak az ételekben lévőt.</p><p class="sm dim mt">Adatok: ANSES CIQUAL 2025 élelmiszer-összetételi táblázat (Etalab 2.0 licenc), kiegészítve az USDA SR28 adataival.</p>`; }, { full: true, keep: true });
}
function openMicN(k) {
  if (k === 'Na') return UI.open(() => { const d = dayMicro(UI.date), l = d.src.filter(s => s.m.Na > 0).map(s => [s.n, s.m.Na * s.q * 2.54 / 1000]).sort((a, b) => b[1] - a[1]).slice(0, 12); return html`${head('Só')}<div class="big">${nf(d.salt, 1)}<small style="font-size:30px"> / max. ${SALT_MAX} g</small></div><p class="mt">Ez az ételekben lévő só. Amit főzéskor vagy az asztalnál teszel rá, azt add hozzá: egy csapott teáskanál 5 g.</p>${l.length ? html`<h3 class="mt2">Miből jött</h3>${l.map(([n, v]) => html`<div class="li"><span class="grow"><b>${n}</b>${trk(v, l[0][1])}</span><span class="v">${nf(v, 2)} g</span></div>`)}` : ''}`; });
  UI.open(() => { const d = dayMicro(UI.date), r = d.rows.find(x => x.k === k), wk = micWeek(UI.date), g = {}, lack = d.src.filter(s => !s.supp && s.m[k] == null).map(s => s.n), miss = r.goal - r.v;
    for (const s of d.src) { const v = (s.m[k] || 0) * s.q; if (v > 0) (g[s.n] ??= { v: 0, s: s.supp }).v += v; } const all = Object.entries(g).sort((a, b) => b[1].v - a[1].v), l = all.filter(([, x]) => x.v >= r.goal * .01), rest = all.length - l.length, mx = l[0]?.[1].v;
    const ideas = r.pct < 99.5 && k !== 'D' ? FOODS.filter(f => !f.alk && MICRO[f.id]?.[k] && !['Fehérjepor', 'Édesség', 'Készétel', 'Felvágott'].includes(f.cat)).map(f => { const [pn, w] = f.por[0] || ['100 g', 100]; return { f, pn, w, v: MICRO[f.id][k] * w / 100, k: f.k * w / 100 }; }).filter(x => x.k <= 450 && x.v >= r.goal * .1 && (MICRO[x.f.id].Ar || 0) * x.w / 100 < 1500).sort((a, b) => b.v - a.v).slice(0, 7) : [];
    const ub = MIC_UB[k];
    return html`${head(micN(k))}<div class="big">${nf(r.pct)}<small style="font-size:30px">%</small></div><p class="mt"><b>${micFmt(r.v, k)}</b> a napi ${micFmt(r.goal, k)}-ból. ${r.pct >= 99.5 ? 'Mára megvan.' : 'Még ' + micFmt(miss, k) + ' hiányzik.'} Erre kell: ${NUTR[k][4]}.</p>${wk ? html`<p class="dim">Az előző 7 nap átlaga: ${nf(wk[k])}%.</p>` : ''}
    ${r.ul ? html`<p class="sm mt ${r.over ? 'red' : 'dim'}">Napi felső határ: ${micFmt(r.ul, k)}${ub === 'supp' ? ', csak a tablettából és dúsított ételből jövőre' : ub === 'ret' ? ', csak a retinolra (máj, vaj, tojás, tabletta)' : ''}. ${r.over ? 'Ezt ma átlépted: ' + micFmt(r.ub, k) + '.' : ''}</p>` : ''}
    <h3 class="mt2">Miből jött</h3>${l.length ? l.map(([n, x]) => html`<div class="li"><span class="grow"><b>${n}</b>${x.s ? html`<span class="s">kiegészítő</span>` : ''}${trk(x.v, mx)}</span><span class="v">${micFmt(x.v, k)}</span></div>`) : html`<p class="dim">Ezen a napon még semmiből.</p>`}${rest ? html`<p class="sm dim mt">Még ${rest} ételben van belőle, de 1%-nál kevesebb.</p>` : ''}${lack.length ? html`<p class="sm dim mt">Erről az anyagról nincs adat: ${[...new Set(lack)].join(', ')}.</p>` : ''}
    ${k === 'D' && r.pct < 99.5 ? html`<div class="note mt"><p>Ételből télen nem jön össze. Egy adag lazac vagy makréla sokat ad, a többit a D3-tabletta.</p></div>` : ''}${ideas.length ? html`<h3 class="mt2">Ezekkel pótolhatod</h3>${ideas.map(x => html`<div class="li" style="padding:0"><button class="grow" style="padding:10px 0;min-height:56px" data-a="fibFood|${x.f.id}"><span class="t">${x.f.n}</span><span class="s">${x.pn}, ${nf(x.w)} g, ${nf(x.k)} kcal</span></button><span class="v">${micFmt(x.v, k)}</span></div>`)}` : ''}`; }, { keep: true });
}
/* Egy tétel teljes listája */
function openMicItem(s) {
  UI.open(() => { const l = MIC_ALL.map(k => ({ k, v: s.m[k] == null ? null : s.m[k] * s.q })), sup = l.filter(x => x.v != null || !s.supp);
    return html`${head(s.n)}<p class="dim">${s.supp ? 'Napi adag' : nf(s.g) + ' g'}. A százalék a napi szükséglet aránya.</p>${s.via === 'like' ? html`<p class="sm mt">A csomagoláson ritkán szerepel vitamin, ezért ezt a hasonló „${FOOD_BY_ID[s.like].n}” alapján becsültem.</p>` : s.via === 'rec' ? html`<p class="sm mt">A hozzávalókból számolva, nyersen. Sütés-főzés közben a C-vitamin és néhány B-vitamin egy része elvész.</p>` : ''}<table class="mic mt"><tbody>${sup.map(x => html`<tr><th scope="row">${micN(x.k)}</th><td>${x.v == null ? 'nincs adat' : micFmt(x.v, x.k)}</td><td>${x.v == null ? '' : pctCell({ pct: x.v / micGoal(x.k, UI.date) * 100 })}</td></tr>`)}</tbody></table>`; });
}
/* Az étel lapján, a mennyiség alatt */
function micCalc() {
  const M = UI.M, f = M.f; if (f.quick || safe()) return ''; const r = f.id === 'x' ? foodMicro(f) : foodMicro(findFood(f.id) || f), own = !MICRO[f.id] && !micRecipe(f.id) && !f.ing && f.id !== 'x';
  const t = r ? topM(r.m, (M.g || 0) / 100, UI.date) : [];
  return html`<div class="mt"><div class="row sb"><b>Vitaminok ebben</b>${r ? html`<button class="chip" data-a="micFood">Mind</button>` : ''}</div>${r ? html`<p>${t.length ? t.map(x => micN(x.k).replace('-vitamin', '') + ' ' + nf(x.pct) + '%').join(', ') : 'Egyik anyagból sem ad számottevőt.'}</p>` : html`<p class="dim">Ehhez az ételhez nincs vitaminadat.</p>`}${own ? html`<p class="sm dim">${r?.via === 'like' ? 'Becslés, hasonló étel alapján: ' + FOOD_BY_ID[r.like].n + '.' : ''} <button style="text-decoration:underline;font-weight:650;min-height:32px" data-a="micLike">${r?.like ? 'Másik választása' : 'Hasonló étel választása'}</button></p>` : ''}</div>`;
}
/* Alapétel választása becsléshez. cb(id) – null: egyik sem */
function openLike(cb, q = '') {
  const L = UI.L = { q, cb }; const list = () => { const w = norm(UI.L.q).split(/\s+/).filter(Boolean), l = FOODS.filter(f => w.every(x => norm(f.n).includes(x))).slice(0, 40); return html`${l.map(f => html`<button class="li" data-a="likeSet|${f.id}"><span class="grow"><b>${f.n}</b><span class="s">${nf(f.k)} kcal, ${nf(f.p)} g fehérje / 100 g</span></span></button>`)}<button class="btn s sec mt" data-a="likeSet|">Egyikhez sem hasonlít</button>`; }; L.list = list;
  UI.open(() => { UI.L = L; return html`${head('Mihez hasonlít?')}<p class="dim">A választott alapétel vitaminjaival számolok. A kalória és a makrók maradnak a címke szerint.</p><div class="in mt"><input id="lq" type="search" autocomplete="off" placeholder="Keresés: túró, sonka, kenyér" aria-label="Alapétel keresése" value="${L.q}"></div><div id="ll" class="mt">${list()}</div>`; }, { full: true });
}
document.addEventListener('input', e => { if (e.target.id === 'lq') { UI.L.q = e.target.value; $t('#ll').innerHTML = UI.L.list().s; } });
/* Open Food Facts címkeadat (g/100 g) → saját egységek */
const OFF_MIC = { A: ['vitamin-a', 1e6], D: ['vitamin-d', 1e6], E: ['vitamin-e', 1e3], K: ['vitamin-k', 1e6], C: ['vitamin-c', 1e3], B1: ['vitamin-b1', 1e3], B2: ['vitamin-b2', 1e3], B3: ['vitamin-pp', 1e3], B5: ['pantothenic-acid', 1e3], B6: ['vitamin-b6', 1e3], B9: ['vitamin-b9', 1e6], B12: ['vitamin-b12', 1e6], Ca: ['calcium', 1e3], P: ['phosphorus', 1e3], Mg: ['magnesium', 1e3], Ka: ['potassium', 1e3], Na: ['sodium', 1e3], Fe: ['iron', 1e3], Zn: ['zinc', 1e3], Cu: ['copper', 1e3], Mn: ['manganese', 1e3], Se: ['selenium', 1e6], I: ['iodine', 1e6] };
/* Józan felső korlát 100 g-ra: ami fölötte van, az elírás a közösségi adatbázisban */
const micSane = (k, v) => v != null && isFinite(v) && v >= 0 && v <= (k === 'Na' ? 12000 : k === 'Ka' ? 5000 : NUTR[k][2] * 25);
function offMicro(n) { const o = {}; for (const k in OFF_MIC) { const v = n[OFF_MIC[k][0] + '_100g']; if (v === undefined || v === null || v === '') continue; const x = +v * OFF_MIC[k][1]; if (micSane(k, x)) o[k] = +x.toPrecision(4); } return Object.keys(o).length ? o : undefined; }
if (typeof module !== 'undefined') module.exports = { dayMicro, guessLike, foodMicro, itemMicro, micGoal, offMicro, micMix };
