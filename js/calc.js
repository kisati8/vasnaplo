/* Számítások. Minden függvény tiszta: nem ír és nem olvas tárhelyet, így tesztelhető. */
const D = {
  ymd(d = new Date()) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); },
  parse(s) { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); },
  add(s, n) { const d = D.parse(s); d.setDate(d.getDate() + n); return D.ymd(d); },
  diff(a, b) { return Math.round((D.parse(b) - D.parse(a)) / 864e5); },
  wd(s) { return (D.parse(s).getDay() + 6) % 7; },          // hétfő = 0
  monday(s) { return D.add(s, -D.wd(s)); }
};
const round = (x, s = 1) => Math.round(x / s) * s;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const KCAL_PER_KG = 7700;

/* Testzsír becslése mérőszalaggal (US Navy). Csak értelmes tartományban ad vissza számot. */
function bodyFat({ sex, height, waist, narrow, neck, hip }) {
  if (!height || !neck) return null;
  let bf;
  if (sex === 'f') {   // a női képlet a legkeskenyebb derékkal számol, nem a köldöknél mérttel
    if (!hip || !narrow || narrow + hip - neck <= 0) return null;
    bf = 495 / (1.29579 - 0.35004 * Math.log10(narrow + hip - neck) + 0.22100 * Math.log10(height)) - 450;
  } else {
    if (!waist || waist - neck <= 0) return null;
    bf = 495 / (1.0324 - 0.19077 * Math.log10(waist - neck) + 0.15456 * Math.log10(height)) - 450;
  }
  return bf >= 4 && bf <= 60 ? bf : null;
}

const WORK = { sit: { n: 'Ülőmunka', par: 1.5 }, mix: { n: 'Ülök is, járkálok is', par: 1.8 }, stand: { n: 'Állómunka, sok járkálás', par: 2.2 }, hard: { n: 'Nehéz fizikai munka', par: 3.2 } };
const PACE = { easy: { n: 'Kíméletes', d: 0.12 }, mid: { n: 'Közepes', d: 0.2 }, hard: { n: 'Feszes', d: 0.25 } };

function weeklyTraining(p) {
  const t = p.train || {};
  let days = 0, kcalUnits = 0, min = 0;
  for (const k of Object.keys(WORKOUT_TYPES)) {
    const n = (t[k]?.days || []).length, m = t[k]?.min || 0;
    days += n; min += n * m; kcalUnits += n * m / 60 * WORKOUT_TYPES[k].met;
  }
  return { days, min, metHours: kcalUnits };
}
function trainingDays(p) {
  const s = new Set();
  for (const k of Object.keys(WORKOUT_TYPES)) (p.train?.[k]?.days || []).forEach(d => s.add(d));
  return [...s].sort();
}

/* Életszakasz, csak nőnél: cyc = van menstruációja, none = nincs, preg = várandós, lact = szoptat */
const stageOf = p => !p || p.sex !== 'f' ? null : p.stage || (p.health?.preg ? 'preg' : 'cyc');
const pregWeek = (p, today = D.ymd()) => p.pregD ? Math.max(1, Math.floor(D.diff(p.pregD, today) / 7)) : 20;
/* Ciklus az első vérzéses napokból. water = azok a napok, amikor a víz miatt többet mutathat a mérleg */
function cycState(c, today = D.ymd()) {
  const s = [...new Set(c?.starts || [])].filter(d => d <= today).sort(); if (!s.length) return null;
  const g = s.slice(1).map((d, i) => D.diff(s[i], d)).filter(x => x >= 20 && x <= 45).slice(-6), len = g.length ? Math.round(g.reduce((a, b) => a + b, 0) / g.length) : c.len || 28, last = s.at(-1), day = D.diff(last, today) + 1;
  return { last, day, len, n: g.length, next: D.add(last, len), late: day - 1 - len, water: day <= 4 || (day > len - 4 && day <= len + 7) };
}
/* Teljes terv a felmérésből. opt.tdee: a saját adatokból mért fenntartó érték, ha már van. opt.busy: terhelt időszak */
function buildPlan(p, opt = {}) {
  const age = clamp((opt.year || new Date().getFullYear()) - p.birth, 10, 100);
  const h = p.height, w = p.weight, bmi = w / (h / 100) ** 2;
  const bf = p.bf || bodyFat(p);
  const mifflin = 10 * w + 6.25 * h - 5 * age + (p.sex === 'f' ? -161 : 5);
  const katch = bf ? 370 + 21.6 * w * (1 - bf / 100) : null;
  const bmr = katch ? (mifflin + katch) / 2 : mifflin;

  // Napi energiaigény összerakva abból, hogyan telik a nap (alvás, munka, séta, edzés, maradék)
  const tr = weeklyTraining(p);
  const sleep = clamp(p.sleep || 7, 4, 10), work = (p.workHours || 0) * (p.workDays ?? 5) / 7;
  const walk = (p.stepsPlan || 5000) / 6000, train = tr.min / 60 / 7;
  const rest = Math.max(0, 24 - sleep - work - walk - train);
  const perHour = bmr / 24;
  const parts = {
    sleep: sleep * perHour, work: work * perHour * (WORK[p.work] || WORK.sit).par,
    walk: walk * perHour * 3.2, train: tr.metHours / 7 * perHour, rest: rest * perHour * 1.4
  };
  const formula = clamp(Object.values(parts).reduce((a, b) => a + b, 0), bmr * 1.2, bmr * 2.4);

  // Korábbi diéta: amit a test ténylegesen mutatott
  let past = null;
  const q = p.past;
  if (q && q.weeks >= 4 && q.kcal >= 1000 && q.kg != null) {
    const e = q.kcal + q.kg * KCAL_PER_KG / (q.weeks * 7);
    if (e > formula * 0.65 && e < formula * 1.35) past = e;
  }
  let tdee = past ? (formula + past) / 2 : formula, src = past ? 'past' : 'formula';
  const stage = stageOf(p), mom = stage === 'preg' || stage === 'lact', pregW = stage === 'preg' ? pregWeek(p, opt.today) : null, trim = pregW ? (pregW < 14 ? 1 : pregW < 28 ? 2 : 3) : null;
  if (opt.tdee && !mom) { tdee = opt.tdee; src = 'measured'; }
  const extra = trim ? [70, 260, 500][trim - 1] : stage === 'lact' ? 500 : 0;   // EFSA, 2013
  tdee += extra;

  // Biztonsági fékek
  const flags = p.health || {}, notes = [];
  let minKcal = Math.max(p.sex === 'f' ? 1200 : 1500, round(bmr * 0.9, 10));
  // Normál testsúlyú nőnél legalább 30 kcal jusson a zsírmentes tömeg minden kilójára az edzésen felül: ez alatt a ciklus is leállhat
  const ffm = w * (1 - (bf || clamp(1.2 * bmi + 0.23 * age - 5.4, 12, 55)) / 100), ea = p.sex === 'f' && bmi < 25 ? round(30 * ffm + parts.train, 10) : 0, eaOn = ea > minKcal; if (eaOn) minKcal = ea;
  const targetBmi = p.target ? p.target / (h / 100) ** 2 : null;
  let goal = p.goal || 'lose', d = 0;
  const blocked = flags.ed || age < 18 || (goal === 'lose' && (bmi < 20 || (targetBmi && targetBmi < 18.5)));
  if (mom) goal = 'keep';
  if (stage === 'preg') notes.push('Várandósan nincs deficit. ' + (pregW === 1 || pregW === 5 ? 'Az ' : 'A ') + pregW + '. hétre napi ' + extra + ' kcal többletet számoltam. Ez átlagérték: a pontos mennyiséget és a súlygyarapodást a gondozó orvosoddal vagy védőnőddel beszéld meg.' + (pregW > 41 ? ' Ha megszületett a baba, futtasd újra a felmérést.' : ''));
  if (stage === 'lact') notes.push('Szoptatás alatt nincs deficit. Napi 500 kcal többletet számoltam, ez a kizárólagos szoptatás átlagos igénye az első hat hónapban. Ha már hozzátáplálsz, kevesebb is elég: kérdezd meg a védőnőt.');
  if (!mom && goal !== 'gain' && bmi < 18.5) notes.push('A testsúlyod az egészséges tartomány alatt van. Itt a tömegelés a jó cél, és egy orvosi vizsgálat sem árt.');
  if (blocked && goal === 'lose') {
    goal = 'keep';
    if (age < 18) notes.push('18 év alatt az app nem számol kalóriadeficitet. Ezt orvossal vagy dietetikussal beszéld meg.');
    else if (!flags.ed) notes.push('Ennél a testsúlynál vagy célsúlynál a deficit már nem indokolt, ezért szinten tartást számoltam.');
  }
  if (goal === 'lose') {
    d = (PACE[p.pace] || PACE.mid).d;
    if (p.sleep < 6.5 && d > 0.2) { d = 0.2; notes.push('6,5 óra alvás alatt a feszes tempót közepesre vettem vissza: kialvatlanul több izom megy el a zsír mellett.'); }
    if (opt.busy) d = Math.min(d, 0.07);
    d = Math.min(d, w * 0.01 * KCAL_PER_KG / 7 / tdee);       // legfeljebb heti 1% testsúly
  } else if (goal === 'gain' && !opt.busy) d = -0.08;
  let kcal = round(tdee * (1 - d), 10);
  if (goal === 'lose' && kcal < minKcal) { kcal = Math.min(minKcal, round(tdee, 10)); notes.push('A keretet nem engedtem ' + minKcal + ' kcal alá. ' + (eaOn ? (stage === 'cyc' ? 'Ennél kevesebb energia mellett a ciklusod is felborulhat.' : 'Ennél kevesebb energia már a csontjaidat és az izmaidat is megviseli.') + ' Ha gyorsítanál, azt lépéssel tedd.' : 'Ha gyorsabban menne, azt mozgással, ne éhezéssel.')); }
  // Saját alsó határ a beállításokból: sem az átlag, sem a pihenőnap nem mehet alá
  const floor = opt.floor || 0, wanted = kcal;
  if (floor && kcal < floor) {
    kcal = floor; notes.push('Él az alsó kalóriahatárod: ' + floor + ' kcal. A számítás ' + wanted + ' kcal-t adott volna.' + (goal !== 'lose' ? '' : floor >= tdee - 50 ? ' Ennyi evéssel most nem fogysz: ez már a szinten tartásod. Több mozgás kell, vagy alacsonyabb határ.' : ' Így lassabban fogysz. Ha gyorsítanál, azt lépéssel tedd.'));
  }

  // Makrók. Túlsúlynál korrigált testsúllyal, hogy a zsírtömeg ne húzza fel a fehérjét
  const ideal = 25 * (h / 100) ** 2, ref = w > ideal ? ideal + 0.4 * (w - ideal) : w;
  let prot = goal === 'lose' ? 1.9 * ref : 1.7 * ref;
  if (mom) prot = 1.3 * ref;
  if (flags.kidney) { prot = 0.8 * ref; notes.push('Vesebetegségnél a magas fehérjebevitel árthat, ezért az alapszintet számoltam. A pontos mennyiséget a kezelőorvosod mondja meg.'); }
  prot = round(prot, 5);
  let fat = round(Math.max(0.8 * ref, kcal * 0.22 / 9), 5);
  let carb = (kcal - prot * 4 - fat * 9) / 4;
  if (carb < 100) { fat = round(Math.max((p.sex === 'f' ? 0.7 : 0.6) * ref, 45), 5); carb = (kcal - prot * 4 - fat * 9) / 4; }
  carb = round(Math.max(50, carb), 5);

  // Edzésnapon több szénhidrát, pihenőnapon kevesebb: a heti összeg ugyanannyi
  const td = trainingDays(p), n = td.length;
  let trainAdd = 0, restSub = 0;
  if (p.cycle !== false && n > 0 && n < 7 && !opt.busy && !mom) {
    trainAdd = round(180 * (7 - n) / 7, 10); restSub = round(trainAdd * n / (7 - n), 10);
    if (goal === 'lose' && kcal - restSub < minKcal) { trainAdd = 0; restSub = 0; }
    if (floor && kcal - restSub < floor) { restSub = Math.max(0, Math.floor((kcal - floor) / 10) * 10); trainAdd = round(restSub * (7 - n) / n, 10); }
  }
  const water = round(clamp(30 * ref + (stage === 'preg' ? 300 : stage === 'lact' ? 700 : 0), p.sex === 'f' ? 1500 : 2000, 3500), 250), fiber = fiberTarget(kcal, p.sex);
  const weekKg = (tdee - kcal) * 7 / KCAL_PER_KG;
  let weeks = null;
  if (goal === 'lose' && p.target && p.target < w && weekKg > 0.05) weeks = Math.ceil((w - p.target) / (weekKg * 0.85));
  return { age, bmi, bf, mifflin, katch, bmr, parts, formula, past, tdee: round(tdee, 10), src, goal, kcal, prot, fat, carb, fiber, minKcal, floor, floored: kcal > wanted, wanted,
    trainDays: td, trainAdd, restSub, water, steps: p.stepsPlan || 7000, weekKg, weeks, notes, whtr: p.waist ? p.waist / h : null, safe: !!flags.ed, stage, mom, extra, trim, pregW };
}
/* Napi rostcél: férfi 3,1, nő 3,9 g/MJ (D-A-CH). Alja férfinál 30 g, nőnél a kisebb keret miatt az EFSA 25 g-ja */
function fiberTarget(kcal, sex) { return clamp(round(kcal / 239 * (sex === 'f' ? 3.9 : 3.1)), sex === 'f' ? 25 : 30, 40); }

/* Négyhetente újraszámolás. Bemenet: régi alapállapot (base), mérések, napló; kimenet: mit és miért változtat.
   A tervhez használt testadat két újraszámolás között nem mozdul, hogy a cél ne ugráljon hetente. */
const MONTH = 28;
const BODY = ['waist', 'narrow', 'hip', 'chest', 'shoulder', 'arm', 'thigh', 'calf', 'neck'];
function latestBody(measures, upTo = '9999') { const o = {}; for (const m of measures) if (m.date <= upTo) for (const k of ['kg', ...BODY]) if (m[k]) o[k] = m[k]; return o; }
const profileWith = (p, b) => { const q = { ...p }; if (b.kg) q.weight = b.kg; for (const k of BODY) if (b[k]) q[k] = b[k]; return q; };
function monthly({ profile, base, measures, days, plan, today, measured, busy, floor }) {
  const now = { ...base, ...latestBody(measures, today) }, old = base, belly = profile.sex === 'f' && base.narrow ? 'narrow' : 'waist', span = D.diff(base.date, today); delete now.date;
  const fresh = latestBody(measures.filter(m => m.date > base.date), today);                              // amit azóta tényleg újramértél
  const pts = measures.filter(m => m.kg && m.date >= base.date && m.date <= today).map(m => [D.diff(base.date, m.date), m.kg]);
  const lr = pts.length > 2 ? linreg(pts).slope * 7 : span > 0 ? (now.kg - old.kg) / span * 7 : 0;       // kg / hét
  const dk = now.kg - old.kg, dw = fresh[belly] && old[belly] ? fresh[belly] - old[belly] : null, pct = lr / now.kg * 100;
  const mt = measuredTdee(days, measures, today, plan.tdee), q = profileWith(profile, now);
  let tdee = measured?.tdee || null, code, lose = plan.goal === 'lose', gain = plan.goal === 'gain';
  if (measured?.tdee) tdee = round(measured.tdee + dk * 12, 10);                                          // könnyebb test kevesebbet éget
  const stall = lr > -0.15, recomp = lose && stall && dw !== null && dw <= -1.5;
  if (lose && q.target && now.kg <= q.target) code = 'goal';
  else if (recomp) { code = 'recomp'; tdee = plan.tdee; }
  else if (mt.ok) { tdee = mt.next; code = gain ? (pct > 0.5 ? 'gfast' : pct < 0.1 ? 'gslow' : 'gok') : !lose ? 'keep' : pct < -1 ? 'fast' : stall ? 'stall' : 'ok'; }
  else if (lose && pct < -1) { code = 'fast'; tdee = plan.tdee + 200; }
  else if (lose && stall) code = 'nolog';
  else if (gain && pct > 0.5) { code = 'gfast'; tdee = plan.tdee - 100; }
  else if (gain && pct < 0.1) { code = 'gslow'; tdee = plan.tdee + 100; }
  else code = lose ? 'ok' : gain ? 'gok' : 'keep';
  const opt = { tdee, busy, floor }, next = buildPlan(q, opt), bf0 = bodyFat({ ...profile, ...old, height: profile.height }), bf1 = bodyFat({ ...profile, ...now, height: profile.height });
  const fat = bf0 && bf1 && fresh[belly] ? { f: now.kg * bf1 / 100 - old.kg * bf0 / 100, l: now.kg * (1 - bf1 / 100) - old.kg * (1 - bf0 / 100) } : null;
  return { now, span, rate: lr, pct, dk, dw, code, mt, tdee, next, fat, cm: Object.fromEntries(BODY.filter(k => fresh[k] && old[k]).map(k => [k, fresh[k] - old[k]])) };
}

/* Rostban gazdag ételek egy szokásos adagra. Előre az kerül, ami kevés kalóriával sok rostot ad. */
function fiberFoods(missing, kcalLeft, foods, n = 8) {
  const seen = {}, out = [];
  const l = foods.map(f => { const [pn, g] = f.por[0] || ['100 g', 100]; return { f, pn, g, r: f.r * g / 100, k: f.k * g / 100 }; }).filter(x => x.r >= 2.5 && !['Édesség', 'Készétel', 'Szósz'].includes(x.f.cat) && (kcalLeft == null || x.k <= Math.max(60, kcalLeft)));
  l.sort((a, b) => (Math.min(b.r, missing) / 10 + b.r / b.k * 6) - (Math.min(a.r, missing) / 10 + a.r / a.k * 6));
  for (const x of l) { if ((seen[x.f.cat] = (seen[x.f.cat] || 0) + 1) > 2) continue; out.push(x); if (out.length >= n) break; }
  return out;
}
/* Az adott nap kerete (edzésnap / pihenőnap) */
function dayTarget(plan, date, trained) {
  const isT = trained || plan.trainDays.includes(D.wd(date));
  const diff = isT ? plan.trainAdd : -plan.restSub;
  return { k: plan.kcal + diff, p: plan.prot, f: plan.fat, c: Math.max(30, round(plan.carb + diff / 4, 1)), train: isT };
}

const itemMacros = it => ({ k: it.k * it.g / 100, p: it.p * it.g / 100, c: it.c * it.g / 100, f: it.f * it.g / 100, r: (it.r || 0) * it.g / 100 });
function sumItems(items) {
  const s = { k: 0, p: 0, c: 0, f: 0, r: 0 };
  for (const it of items) { const m = itemMacros(it); for (const k in s) s[k] += m[k]; }
  return s;
}
const MEALS = [['b', 'Reggeli'], ['l', 'Ebéd'], ['s', 'Uzsonna'], ['d', 'Vacsora']];
/* ---- Böjt. Az idő percben, a nap elejétől; az ablak átnyúlhat éjfélen (1440 fölé). */
const t2m = t => { const [h, m] = String(t).split(':').map(Number); return h * 60 + m; };
const m2t = (m, pad) => { m = ((Math.round(m) % 1440) + 1440) % 1440; const h = String(Math.floor(m / 60)); return (pad ? h.padStart(2, '0') : h) + ':' + String(m % 60).padStart(2, '0'); };
const inWin = (t, a, b) => (t >= a && t <= b) || t + 1440 <= b;
/* Milyen étkezések férnek az ablakba, és mikor. h = böjt órában, a = első étkezés percben */
function fastMeals(h, a) {
  const end = a + (24 - h) * 60, out = [], mid = (x, y) => round((x + y) / 2, 30), one = (k, t) => out.push({ k, a: t, b: t + 60 });
  const last = end >= 1080 ? 'd' : end >= 990 ? 's' : 'l', la = last === 'd' ? Math.min(end - 120, 1200) : end - 60, lb = Math.min(end, 1320);
  if (a < 630) {
    one('b', a);
    if (last !== 'l') { const t = clamp(mid(a, la), 690, 840); one('l', t); if (last === 'd' && 24 - h >= 11 && la - t >= 240) one('s', mid(t, la)); }
  } else { one('l', a); if (last === 'd' && la - a >= 240) one('s', mid(a, la)); }
  if (out.every(x => x.k !== last)) out.push({ k: last, a: la, b: Math.max(lb, la + 60) });
  return out;
}
/* Javasolt arány az étkezésekhez, 5%-os lépésben, összesen 100 */
function shareDefault(ks) {
  const fix = { blsd: [25, 35, 10, 30], lsd: [40, 20, 40], bld: [30, 40, 30], bl: [45, 55], bls: [35, 45, 20], ld: [50, 50], bsd: [35, 20, 45], bd: [45, 55], ls: [65, 35], sd: [35, 65], bs: [60, 40] }[ks.join('')] || ks.map(() => 100 / ks.length);
  return Object.fromEntries(ks.map((k, i) => [k, fix[i]]));
}
/* Egy arány átállítása. A különbséget a legrégebben állított étkezés viseli, legfeljebb 5%-ig; ha kevés, a következő. */
function shareSet(base, key, v, touch = []) {
  const ks = Object.keys(base), o = { ...base }; if (ks.length < 2) return { [key]: 100 }; v = clamp(round(v, 5), 5, 100 - 5 * (ks.length - 1)); let d = v - base[key]; o[key] = v;
  const rank = k => { const i = touch.indexOf(k); return i < 0 ? 99 : i; }, l = ks.filter(k => k !== key).sort((a, b) => rank(b) - rank(a) || base[b] - base[a]);
  for (const k of l) { if (d <= 0) { o[k] -= d; break; } const t = Math.min(d, o[k] - 5); o[k] -= t; d -= t; } return o;
}
const fastWin = (f, date) => { const d = D.parse(date), m = t2m(f.first); d.setHours(Math.floor(m / 60), m % 60, 0, 0); return { a: d.getTime(), b: d.getTime() + (24 - f.h) * 36e5 }; };
/* Hol tartunk most. start = kézzel jelzett utolsó falat, eat = kézzel megkezdett evés; egyébként a napi ablak dönt.
   → { phase:'eat', since, until } vagy { phase:'fast', since, goal, open }; done = letelt a kézzel indított böjt */
function fastState(f, now = Date.now()) {
  const d0 = D.ymd(new Date(now)), W = [-2, -1, 0, 1, 2].map(i => fastWin(f, D.add(d0, i))); let done;
  if (f.start && f.start <= now) {
    const goal = f.start + f.h * 36e5, w = W.find(w => w.a > f.start && w.b > goal) || W.at(-1), open = Math.max(goal, w.a);
    if (now < open) return { phase: 'fast', since: f.start, goal, open, manual: true };
    done = { s: f.start, e: open }; if (now < w.b) return { phase: 'eat', since: open, until: w.b, done };
  } else if (f.eat && f.eat <= now) { const w = W.find(w => w.b > f.eat); if (w && now < w.b) return { phase: 'eat', since: f.eat, until: w.b, manual: true }; }
  const cur = W.find(w => now >= w.a && now < w.b); if (cur) return { phase: 'eat', since: cur.a, until: cur.b, done };
  const open = W.find(w => w.a > now).a; return { phase: 'fast', since: W.filter(w => w.b <= now).at(-1).b, goal: open, open, done };
}
const dayItems = day => MEALS.flatMap(([m]) => day?.meals?.[m] || []);

function linreg(pts) {
  const n = pts.length; if (n < 2) return null;
  const mx = pts.reduce((a, p) => a + p[0], 0) / n, my = pts.reduce((a, p) => a + p[1], 0) / n;
  let a = 0, b = 0; for (const [x, y] of pts) { a += (x - mx) * (y - my); b += (x - mx) ** 2; }
  return b ? { slope: a / b, at: x => my + a / b * (x - mx) } : null;
}
/* Fenntartó kalória a saját adatokból: átlagos bevitel mínusz a súlytrend energiája.
   Legalább 10 teljesen naplózott nap és 10 napon átívelő súlymérés kell hozzá. */
function measuredTdee(days, measures, today, prev) {
  const from = D.add(today, -28);
  const ms = measures.filter(m => m.kg && m.date >= from && m.date <= today).map(m => [D.diff(from, m.date), m.kg]);
  if (ms.length < 2) return { ok: false, why: 'weight' };
  const first = Math.min(...ms.map(m => m[0])), last = Math.max(...ms.map(m => m[0]));
  if (last - first < 10) return { ok: false, why: 'span', span: last - first };
  const logged = [];
  for (let i = first; i < last; i++) {
    const k = sumItems(dayItems(days[D.add(from, i)])).k;
    if (k >= Math.max(900, prev * 0.35)) logged.push(k);
  }
  const need = Math.max(10, Math.ceil((last - first) * 0.7));
  if (logged.length < need) return { ok: false, why: 'log', have: logged.length, need };
  const avg = logged.reduce((a, b) => a + b, 0) / logged.length, slope = linreg(ms).slope;
  const raw = avg - slope * KCAL_PER_KG;
  const trust = last - first >= 20 ? 0.65 : 0.45;
  const next = round(clamp(prev + (raw - prev) * trust, prev - 300, prev + 300), 10);
  return { ok: true, avg, slope, raw, next, span: last - first, logged: logged.length };
}

const e1rm = (kg, r) => r > 0 && kg > 0 && r <= 15 ? kg * (1 + r / 30) : 0;   // Epley
const setVolume = (ex, s) => (s.kg || 0) * (ex.pair ? 2 : 1) * (ex.sec ? 0 : s.r || 0);
function workoutStats(w) {
  let sets = 0, vol = 0, reps = 0;
  for (const x of w.ex) for (const s of x.sets) if (s.done) { sets++; reps += x.sec ? 0 : s.r || 0; vol += setVolume(x, s); }
  return { sets, vol, reps };
}
/* „3x8 90” vagy „3 x 8 x 90 kg” → {sets, reps, kg} */
function parseSets(t) {
  const m = String(t).toLowerCase().replace(/,/g, '.').match(/(\d+)\s*[x×*]\s*(\d+)(?:\s*(?:[x×*@]|\s)\s*(\d+(?:\.\d+)?))?/);
  return m ? { sets: clamp(+m[1], 1, 20), reps: clamp(+m[2], 1, 600), kg: m[3] ? +m[3] : null } : null;
}

/* Értesítések a következő napokra. A már teljesített dolgokról aznap nem szól. */
function buildNotifs(S, now, horizon = 10) {
  const N = S.notif, out = [], today = D.ymd(now); let id = 1000;
  const at = (date, hm) => { const d = D.parse(date), [h, m] = hm.split(':').map(Number); d.setHours(h, m, 0, 0); return d; };
  const push = (date, hm, title, body, extra = {}, type) => { const t = at(date, hm); if (t > now) out.push({ id: id++, at: t, title, body, extra, type }); };
  if (!S.profile) return out;
  for (let i = 0; i < horizon; i++) {
    const date = D.add(today, i), day = S.days[date] || {}, wd = D.wd(date), t0 = i === 0;
    if (N.water.on) {
      const [a, b] = [N.water.from, N.water.to].map(x => +x.split(':')[0]);
      if (!(t0 && (day.water || 0) >= S.plan.water)) for (let h = a; h <= b; h += N.water.every) push(date, String(h).padStart(2, '0') + ':00', 'Vízidő', 'Egy pohár most: 250 ml.', { go: 'ma', water: 250 }, 'WATER');
    }
    const by = {}; for (const s of S.supps) if (s.on && s.remind && s.time && !(t0 && day.supp?.[s.id])) (by[s.time] ??= []).push(s);
    for (const hm in by) { const l = by[hm]; push(date, hm, l.map(s => s.n).join(', '), l.length === 1 ? (l[0].dose ? l[0].dose + '. ' : '') + 'Pipáld ki, ha bevetted.' : 'Étkezés közben, egyszerre. Pipáld ki, ha bevetted.', { go: 'ma', supp: l.map(s => s.id) }, 'SUPP'); }
    if (N.food.on && !(t0 && dayItems(day).length >= 3)) push(date, N.food.time, 'Mai naplózás', 'Két perc, és kész a nap. Ami nincs beírva, azzal nem tud számolni a terv.', { go: 'etel' });
    if (N.steps.on && !(t0 && (day.steps || 0) >= S.plan.steps)) push(date, N.steps.time, 'Hogy állsz a lépésekkel?', 'Cél: ' + S.plan.steps + '. Egy 15 perces séta nagyjából 1500 lépés.', { go: 'ma' });
    if (N.train.on && S.plan.trainDays.includes(wd) && !(t0 && (day.workouts || []).length)) {
      const k = Object.keys(WORKOUT_TYPES).find(k => (S.profile.train[k]?.days || []).includes(wd));
      push(date, N.train.time, 'Mai edzés: ' + WORKOUT_TYPES[k].n, 'Ha szűk a nap, a 10 perces változat is számít.', { go: 'edzes' });
    }
    if (N.measure.on && wd === N.measure.day && !S.measures.some(m => m.date === date)) { const due = S.base && !S.plan.mom && D.diff(S.base.date, date) >= MONTH; push(date, N.measure.time, due ? 'Havi újraszámolás' : 'Heti mérés', due ? 'Mérd le a súlyod és a centiket, és kiszámolom az új keretedet.' : 'Reggel, éhgyomorra, mosdó után. Súly és centik, 3 perc.', { go: 'test' }); }
  }
  if (S.fast?.on && N.fast?.on !== false && !S.plan.safe) {
    const f = S.fast, st = fastState(f, now.getTime()); let first = true;
    for (let i = -1; i < horizon; i++) {
      const w = fastWin(f, D.add(today, i)), a = first && w.a > now && st.phase === 'fast' ? st.open : w.a; if (w.a > now) first = false;
      if (a > now) out.push({ id: id++, at: new Date(a), title: 'Vége a böjtnek', body: 'Jöhet az első étkezés. Fehérjével kezdj.', extra: { go: 'etel' } });
      if (w.b - 18e5 > now) out.push({ id: id++, at: new Date(w.b - 18e5), title: 'Fél óra múlva indul a böjt', body: 'Ha hiányzik még a fehérje, most edd meg. Utána víz, tea, feketekávé.', extra: { go: 'etel' } });
    }
  }
  return out.sort((a, b) => a.at - b.at).slice(0, 300);
}
if (typeof module !== 'undefined') module.exports = { D, bodyFat, buildPlan, dayTarget, sumItems, itemMacros, measuredTdee, linreg, e1rm, parseSets, buildNotifs, workoutStats, weeklyTraining, trainingDays, dayItems, WORK, PACE, MEALS, monthly, fiberFoods, fiberTarget, fastMeals, fastState, fastWin, shareSet, shareDefault, t2m, m2t, inWin, stageOf, pregWeek, cycState };
