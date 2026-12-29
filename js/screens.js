/* Az öt fő képernyő */
const SITES = [
  ['waist', 'Has, köldöknél', 'fat', 'Köldök magasságában, vízszintesen, kilégzés végén. Nem húzod be. Fogyásnál ez a legfontosabb szám.'],
  ['hip', 'Csípő', 'fat', 'A fenék legszélesebb pontján, zárt lábbal.'],
  ['chest', 'Mellkas', 'mus', 'Mellbimbó vonalában, laza karral, kilégzés végén.'],
  ['shoulder', 'Váll', 'mus', 'A két váll legszélesebb pontján körben, laza karral. Könnyebb, ha segít valaki.'],
  ['arm', 'Felkar, feszítve', 'mus', 'Mindig ugyanaz a kar, behajlítva, megfeszítve, a legvastagabb ponton.'],
  ['thigh', 'Comb', 'mus', 'A combcsont felénél, állva, a súly mindkét lábon.'],
  ['calf', 'Vádli', 'mus', 'A legvastagabb ponton, állva.'],
  ['neck', 'Nyak', 'bf', 'Az ádámcsutka alatt. A testzsírbecsléshez kell.']];
/* Nőknél a testzsírképlet a legkeskenyebb derékkal számol, a csípő és a comb pedig céltól függően jó irány */
const SITES_F = [
  ['narrow', 'Derék, legkeskenyebb', 'fat', 'A bordáid alja és a köldököd között, ahol a legkarcsúbb vagy. A testzsírbecsléshez ez kell.'],
  ['waist', 'Has, köldöknél', 'fat', 'Köldök magasságában, vízszintesen, kilégzés végén. Nem húzod be.'],
  ['hip', 'Csípő, fenék', 'leg', 'A fenék legszélesebb pontján, zárt lábbal.'],
  ['thigh', 'Comb', 'leg', 'A combcsont felénél, állva, a súly mindkét lábon.'],
  ['chest', 'Mell', 'neu', 'A legszélesebb ponton, laza karral. Mindig ugyanabban a melltartóban, vagy mindig nélküle.'],
  ['arm', 'Felkar, feszítve', 'mus', 'Mindig ugyanaz a kar, behajlítva, megfeszítve, a legvastagabb ponton.'],
  ['shoulder', 'Váll', 'neu', 'A két váll legszélesebb pontján körben, laza karral.'],
  ['calf', 'Vádli', 'neu', 'A legvastagabb ponton, állva.'],
  ['neck', 'Nyak', 'bf', 'Közvetlenül a gége alatt, laza nyakkal. A testzsírbecsléshez kell.']];
const SITEN = Object.fromEntries([...SITES_F, ...SITES].map(s => [s[0], s[1]]));
const her = (p = S.profile) => p?.sex === 'f', sites = p => her(p) ? SITES_F : SITES, siteN = k => sites().find(s => s[0] === k)?.[1] || SITEN[k];
/* Jó irányba változott-e: 1 igen, 0 nem értékeljük, -1 nem */
function siteGood(k, d) {
  const g = S.plan.mom ? null : S.profile.goal, t = sites().find(s => s[0] === k)?.[2]; if (!g || Math.abs(d) < .5) return 0;
  if (!her()) return k === 'neck' ? 0 : ((k === 'waist' || k === 'hip') ? d < 0 : d > 0) ? 1 : -1;
  return t === 'fat' ? (g === 'gain' ? 0 : d < 0 ? 1 : -1) : t === 'leg' ? (g === 'lose' ? (d < 0 ? 1 : 0) : g === 'gain' ? (d > 0 ? 1 : 0) : 0) : t === 'mus' ? (d > 0 ? 1 : 0) : 0;
}
const noFast = () => safe() || S.plan.age < 18 || S.plan.mom;
/* Ciklus: csak akkor számol vele, ha be van írva legalább egy kezdőnap */
const cyc = date => her() && S.plan?.stage === 'cyc' ? cycState(S.cyc, date) : null;
const safe = () => !!S.plan?.safe;
const T = date => dayTarget(S.plan, date, (S.days[date]?.workouts || []).length > 0);
const mealSums = day => Object.fromEntries(MEALS.map(([m]) => [m, sumItems(day.meals?.[m] || [])]));
const allWorkouts = () => Object.keys(S.days).sort().flatMap(d => (S.days[d].workouts || []).map(w => ({ ...w, date: d })));
const lastM = k => { for (let i = S.measures.length - 1; i >= 0; i--) if (S.measures[i][k]) return S.measures[i]; return null; };
const busyOn = () => !!(S.busy && S.busy.until >= D.ymd());
const dnav = () => html`<div class="dnav">${ib('day|-1', 'left', 'Előző nap')}<b>${dstr(UI.date)}${Users.list.length > 1 ? ', ' + Users.name() : ''}</b>${UI.date < D.ymd() ? ib('day|1', 'right', 'Következő nap') : ib('settings', 'gear', 'Beállítások')}</div>`;
const macros = (s, t) => html`<div class="macros">${[['Fehérje', s.p, t.p], ['Szénhidrát', s.c, t.c], ['Zsír', s.f, t.f]].map(([n, v, g]) => html`<div><span>${n}</span><b>${nf(v)}</b><small> / ${nf(g)} g</small>${trk(v, g)}</div>`)}</div>`;

const fibRow = (r, goal) => html`<button class="fib" data-a="fiber"><span>Rost</span><span class="trk"><i style="display:block;width:${clamp(r / goal * 100, 0, 100).toFixed(1)}%"></i></span><span><b>${nf(r)}</b> / ${goal} g</span>${I.right}</button>`;
const dueDate = () => S.base ? D.add(S.base.date, MONTH) : null;
/* A vízvisszatartós napokon legfeljebb 12 napot vár az újraszámolás, hogy ne a víz döntsön a keretről */
const monthWait = () => !!S.base && !S.plan.mom && D.diff(S.base.date, D.ymd()) >= MONTH && D.diff(S.base.date, D.ymd()) < MONTH + 12 && !!cyc()?.water;
const monthDue = () => !!S.base && !S.override && !S.plan.mom && D.diff(S.base.date, D.ymd()) >= MONTH && !monthWait();
function scrMa() {
  const date = UI.date, day = dayOf(date), today = date === D.ymd(), P = S.plan, out = [];
  if (safe()) out.push(html`<div class="field">${dnav()}<h1>${dstr(date)}</h1></div>`);
  else {
    const t = T(date), su = mealSums(day), tot = sumItems(dayItems(day)), left = t.k - tot.k, mt = mealTargets(t.k);
    out.push(html`<div class="field">${dnav()}<div class="big">${nf(Math.abs(round(left)))}</div><p>${left >= 0 ? 'kcal maradt' : 'kcal a keret fölött'}${t.train && P.trainAdd ? ', edzésnap' : ''}</p>
      ${barbell(su, t.k)}<div class="meals4" style="--n:${dayMeals(day).length}">${dayMeals(day).map(([m, n]) => html`<button data-a="add|${m}" style="--c:var(--p-${m})" aria-label="${n}, étel hozzáadása"><span>${n}</span><b>${su[m].k ? nf(su[m].k) : '+'}</b>${mt[m] ? html`<small>${nf(mt[m])}</small>` : ''}</button>`)}</div>${macros(tot, t)}${fibRow(tot.r, P.fiber)}${micRow()}</div>`);
  }
  if (today && S.fast.on && !noFast()) out.push(fastSection());
  if (S.active) out.push(html`<section><button class="btn y w" data-a="wkResume">${I.play} Folyamatban lévő edzés: ${S.active.n}</button></section>`);
  if (busyOn()) out.push(html`<section><div class="note y"><h3>Terhelt időszak ${dig(S.busy.until)}</h3><p>Három dolog számít: fehérje minden étkezésben, heti két rövid edzés, 6 óránál több alvás.</p></div></section>`);
  if (today && !S.notif.asked && NATIVE) out.push(html`<section><div class="note"><h3>Szóljak, ha valami kimaradna?</h3><p class="mt sm">Víz, kreatin, vitamin, edzés, heti mérés.</p><button class="btn s mt" data-a="notifAsk">Értesítések bekapcsolása</button></div></section>`);
  if (today && PWA) out.push(Pwa.card());
  const lm = S.measures.at(-1);
  if (today && !safe() && (!lm || D.diff(lm.date, date) >= 7)) out.push(html`<section><button class="li note" data-a="measure"><span class="grow"><b>${monthDue() ? 'Mérés és havi újraszámolás' : 'Esedékes a heti mérés'}</b><span class="s">${monthDue() ? 'Letelt a négy hét. Mérd le magad, és kiszámolom az új keretet.' : 'Reggel, éhgyomorra. Súly és centik, 3 perc.'}</span></span>${I.right}</button></section>`);
  const cy = today && !safe() ? cyc() : null; if (cy && (cy.water || cy.late > 9)) out.push(cycNote(cy));
  const w = day.water || 0;
  out.push(html`<section><h2>Víz</h2><div class="water"><i style="width:${clamp(w / P.water * 100, 0, 100)}%"></i><b class="grow num">${nf(w / 1000, 2)} l</b><span class="sm">cél ${nf(P.water / 1000, 2)} l</span></div>
    <div class="wrap"><button class="btn s sec" data-a="water|250">+2,5 dl</button><button class="btn s sec" data-a="water|500">+5 dl</button><button class="btn s sec" data-a="water|330">+3,3 dl</button>${w ? html`<button class="chip" data-a="water|-250">−2,5 dl</button>` : ''}</div></section>`);
  const sup = S.supps.filter(s => s.on);
  out.push(html`<section><div class="row sb"><h2>Napi bevitel</h2><button class="chip" data-a="supps">Szerkesztés</button></div>${sup.length ? sup.map(s => html`<button class="li ${day.supp?.[s.id] ? 'on' : ''}" data-a="supp|${s.id}" aria-pressed="${String(!!day.supp?.[s.id])}"><span class="chk">${I.ok}</span><span class="grow"><b>${s.n}</b><span class="s">${s.dose}${s.remind ? ', emlékeztető ' + s.time : ''}</span></span></button>`) : html`<p class="dim">Nincs bekapcsolt kiegészítő.</p>`}${sup.some(isPack) ? html`<button class="li" style="min-height:44px;padding-left:42px" data-a="pack"><span class="grow sm">${packLine()}</span>${I.right}</button>` : ''}</section>`);
  const st = day.steps || 0, wks = day.workouts || [], plannedK = Object.keys(WORKOUT_TYPES).filter(k => (S.profile.train?.[k]?.days || []).includes(D.wd(date)));
  out.push(html`<section><h2>Mozgás</h2><button class="li" data-a="steps"><span class="grow"><b>Lépések</b>${trk(st, P.steps)}</span><span class="v">${nf(st)}<small class="dim sm"> / ${nf(P.steps)}</small></span></button>
    ${wks.map(x => { const q = workoutStats(x); return html`<button class="li" data-a="wkOpen|${date}|${x.id}"><span class="grow"><b>${x.n}</b><span class="s">${q.sets} sorozat${q.vol ? ', ' + nf(q.vol) + ' kg megmozgatva' : ''}${x.min ? ', ' + x.min + ' perc' : ''}</span></span>${I.right}</button>`; })}
    ${!wks.length && !S.active ? html`<button class="li" data-a="tab|edzes"><span class="grow"><b>${plannedK.length ? 'Mai edzés: ' + plannedK.map(k => WORKOUT_TYPES[k].n.toLowerCase()).join(', ') : 'Pihenőnap'}</b><span class="s">${plannedK.length ? 'Válassz sablont és indítsd' : 'Ha mégis edzenél, innen indul'}</span></span>${I.right}</button>` : ''}</section>`);
  out.push(html`<section><button class="btn sec w" data-a="stuck">Elakadtam</button></section>`);
  return html`${out}`;
}
function scrEtel() {
  if (safe()) return html`<div class="field"><h1>Étkezés</h1></div><section><div class="note"><p>A felmérésben evészavart jelöltél. Ilyenkor a kalóriaszámolás árthat, ezért ezt a részt nem kapcsolom be. Az edzés-, víz- és lépésnapló működik.</p><p class="mt">Az étkezésedet orvossal vagy dietetikussal együtt érdemes rendezni.</p></div></section>`;
  const date = UI.date, day = dayOf(date), t = T(date), tot = sumItems(dayItems(day)), mt = mealTargets(t.k), sh = eatShares(), off = MEALS.filter(m => !dayMeals(day).includes(m));
  return html`<div class="field">${dnav()}<div class="row sb"><div><h1 class="num">${nf(tot.k)} kcal</h1><p>a ${nf(t.k)} kalóriás keretből</p></div>${ib('scan', 'bar', 'Vonalkód')}</div>${macros(tot, t)}${fibRow(tot.r, S.plan.fiber)}${micRow()}</div>
  <section style="padding-bottom:0"><button class="li" data-a="eatSet"><span class="grow"><b>${eatKeys().map(k => mealN(k).toLowerCase() + ' ' + sh[k] + '%').join(', ').replace(/^./, x => x.toUpperCase())}</b><span class="s">${S.fast.on ? 'Böjt ' + nf(S.fast.h, 1) + ' óra, evés ' + m2t(t2m(S.fast.first)) + '–' + m2t(t2m(S.fast.first) + (24 - S.fast.h) * 60) : 'Arányok és böjt beállítása'}</span></span>${I.right}</button></section>
  ${dayMeals(day).map(([m, n]) => { const it = day.meals?.[m] || [], s = sumItems(it); return html`<section><div class="row sb"><h2>${n}${mealTime(m) ? html` <small class="dim" style="font-size:17px;font-weight:600">${mealTime(m)}</small>` : ''}</h2><span class="dim num">${mt[m] ? nf(s.k) + ' / ' + nf(mt[m]) + ' kcal' : nf(s.k) + ' kcal, terven kívül'}</span></div>
    ${it.map((x, i) => { const q = itemMacros(x); return html`<button class="li" data-a="item|${m}|${i}"><span class="grow"><b>${x.n}</b><span class="s">${x.quick ? 'gyors bejegyzés' : nf(x.g, 1) + ' g'}, F ${nf(q.p)} g, CH ${nf(q.c)} g, ZS ${nf(q.f)} g</span></span><span class="v">${nf(q.k)}</span></button>`; })}
    <div class="wrap mt"><button class="btn s" data-a="add|${m}">${I.plus} Étel</button><button class="btn s sec" data-a="copyMeal|${m}">${I.copy} Korábbi másolása</button></div></section>`; })}${off.length ? html`<section><div class="wrap">${off.map(([m, n]) => html`<button class="chip" data-a="add|${m}">+ ${n}, terven kívül</button>`)}</div></section>` : ''}${micSection()}`;
}
function scrEdzes() {
  const today = D.ymd(), mon = D.monday(today), P = S.plan, wk = allWorkouts(), week = [...Array(7)].map((_, i) => D.add(mon, i)), done = week.filter(d => (S.days[d]?.workouts || []).length).length;
  const last7 = [...Array(7)].map((_, i) => D.add(today, i - 6)), exs = {};
  for (const w of wk) for (const x of w.ex) if (x.sets.some(s => s.done)) (exs[x.id] ??= { n: x.n, c: 0, d: w.date }).c++, exs[x.id].d = w.date;
  return html`<div class="field"><div class="dnav"><b style="padding-left:10px">Ez a hét</b>${ib('settings', 'gear', 'Beállítások')}</div><h1>${done} edzés kész${P.trainDays.length ? ', terv: ' + P.trainDays.length : ''}</h1>
    <div class="week mt">${week.map((d, i) => html`<div class="${d === today ? 'now' : ''} ${P.trainDays.includes(i) ? 'plan' : ''} ${(S.days[d]?.workouts || []).length ? 'done' : ''}">${DAYS[i]}<i>${(S.days[d]?.workouts || []).length ? I.ok : ''}</i></div>`)}</div></div>
  ${S.active ? html`<section><button class="btn y w" data-a="wkResume">${I.play} Folytatom: ${S.active.n}</button></section>` : ''}
  <section><h2>Edzés indítása</h2>${S.templates.map(t => html`<button class="li" data-a="wkStart|${t.id}"><span class="grow"><b>${t.n}</b><span class="s">${t.ex.map(e => exInfo(e[0]).n).join(', ')}</span></span>${I.play}</button>`)}
    <div class="wrap mt"><button class="btn s sec" data-a="wkStart|">Üres edzés</button><button class="btn s sec" data-a="cardio">Kardió, egyéb</button><button class="btn s sec" data-a="tpls">Sablonok szerkesztése</button></div></section>
  <section><h2>Lépések, utolsó 7 nap</h2>${barChart(last7.map(d => [DAYS[D.wd(d)], S.days[d]?.steps || 0]), { target: P.steps, label: 'Lépések az utolsó hét napban' })}<div class="wrap mt"><button class="btn s sec" data-a="steps">Mai lépés beírása</button>${NATIVE ? html`<button class="btn s sec" data-a="syncSteps">${I.sync} Frissítés az órából</button>` : ''}</div></section>
  ${Object.keys(exs).length ? html`<section><h2>Fejlődés gyakorlatonként</h2>${Object.entries(exs).sort((a, b) => b[1].d.localeCompare(a[1].d) || b[1].c - a[1].c).slice(0, 12).map(([id, e]) => { const b = bestSet(id); return html`<button class="li" data-a="exProg|${id}"><span class="grow"><b>${e.n}</b><span class="s">${e.c} alkalom, utoljára ${dshort(e.d)}</span></span>${b ? html`<span class="v">${nf(b.kg, 1)} kg × ${b.r}</span>` : ''}</button>`; })}</section>` : ''}
  <section><h2>Napló</h2>${wk.length ? wk.slice(-15).reverse().map(w => { const q = workoutStats(w); return html`<button class="li" data-a="wkOpen|${w.date}|${w.id}"><span class="grow"><b>${w.n}</b><span class="s">${dstr(w.date)}${q.sets ? ', ' + q.sets + ' sorozat' : ''}${w.min ? ', ' + w.min + ' perc' : ''}</span></span>${q.vol ? html`<span class="v">${nf(q.vol)} kg</span>` : ''}</button>`; }) : html`<p class="dim">Itt lesz minden edzésed. Az első után már látod, mit kell megverned.</p>`}</section>`;
}
function figure() {
  if (her()) return figureF();
  const L = { neck: 47, shoulder: 62, chest: 80, arm: 88, waist: 112, hip: 135, thigh: 164, calf: 212 }, x = { neck: [62, 88], shoulder: [33, 117], chest: [44, 106], arm: [24, 43], waist: [48, 102], hip: [45, 105], thigh: [46, 73], calf: [50, 72] };
  return raw(`<svg viewBox="0 0 150 250" class="svg" role="img" aria-label="Mérési pontok a testen"><g fill="var(--steel)" opacity=".55"><ellipse cx="75" cy="24" rx="15" ry="18"/><path d="M66 38h18v12c14 3 27 6 32 14 5 9 6 26 8 42l5 32-9 2-9-32-4-22c-2 12-5 20-5 30 1 10 5 18 4 34l-4 34c2 14 0 26-3 44l-2 12H84l-1-14c-3-16-3-28-1-42l-5-42h-4l-5 42c2 14 2 26-1 42l-1 14H53l-2-12c-3-18-5-30-3-44l-4-34c-1-16 3-24 4-34 0-10-3-18-5-30l-4 22-9 32-9-2 5-32c2-16 3-33 8-42 5-8 18-11 32-14z"/></g>${Object.keys(L).map(k => `<path d="M${x[k][0]} ${L[k]}H${x[k][1]}" stroke="#16171A" stroke-width="7"/><path d="M${x[k][0]} ${L[k]}H${x[k][1]}" stroke="#FFCB05" stroke-width="5"/>`).join('')}</svg>`);
}
function figureF() {
  const L = { neck: 47, shoulder: 59, chest: 77, arm: 82, narrow: 101, waist: 114, hip: 137, thigh: 163, calf: 212 }, x = { neck: [65, 85], shoulder: [40, 110], chest: [49, 101], arm: [31, 47], narrow: [54, 96], waist: [50, 100], hip: [43, 107], thigh: [45, 73], calf: [52, 71] };
  return raw(`<svg viewBox="0 0 150 250" class="svg" role="img" aria-label="Mérési pontok a testen"><g fill="var(--steel)" opacity=".55"><ellipse cx="75" cy="23" rx="14" ry="17"/><path d="M68 37h14v13c10 3 20 5 25 11 5 7 6 20 8 34l7 40-8 2-12-34-6-22c-1 8-3 14-3 21 1 10 8 18 12 32 3 11 0 24-3 36-2 13-1 24-4 40l-3 20h-9l-1-14c-3-16-3-28 0-42l-7-28-7 28c3 14 3 26 0 42l-1 14h-9l-3-20c-3-16-2-27-4-40-3-12-6-25-3-36 4-14 11-22 12-32 0-7-2-13-3-21l-6 22-12 34-8-2 7-40c2-14 3-27 8-34 5-6 15-8 25-11z"/></g>${Object.keys(L).map(k => `<path d="M${x[k][0]} ${L[k]}H${x[k][1]}" stroke="#16171A" stroke-width="7"/><path d="M${x[k][0]} ${L[k]}H${x[k][1]}" stroke="#FFCB05" stroke-width="5"/>`).join('')}</svg>`);
}
function scrTest() {
  const kg = S.measures.filter(m => m.kg).map(m => [m.date, m.kg]), first = kg[0], last = kg.at(-1), P = S.plan, tgt = S.profile.goal === 'lose' ? S.profile.target : null;
  if (safe()) return html`<div class="field"><h1>Test</h1></div><section><div class="note">Evészavar mellett a súly és a centik követése nem segít, ezért itt nem mutatok számokat.</div></section>`;
  const rev = weekReview();
  return html`<div class="field"><div class="dnav"><b style="padding-left:10px">${last ? dstr(last[0]) : 'Még nincs mérés'}</b>${ib('settings', 'gear', 'Beállítások')}</div><div class="big">${last ? nf(last[1], 1) : '–'}<small style="font-size:30px"> kg</small></div>
    <p>${kg.length > 1 ? sg(last[1] - first[1]) + ' kg a kezdés óta' : tgt ? 'Cél: ' + nf(tgt, 1) + ' kg' : 'Kezdő súly'}${kg.length > 1 && tgt && last[1] > tgt ? ', még ' + nf(last[1] - tgt, 1) + ' a célig' : ''}</p><button class="btn mt" data-a="measure">Heti mérés beírása</button></div>
  ${kg.length > 1 ? html`<section><h2>Testsúly</h2>${lineChart(kg, { target: tgt && last[1] - tgt < 5 ? tgt : null, label: 'Testsúly alakulása' })}</section>` : ''}
  ${P.stage === 'cyc' ? cycSection() : ''}<section><h2>Centik</h2><div class="fig">${figure()}<div>${sites().map(([k, n]) => { const a = S.measures.filter(m => m[k]), l = a.at(-1); if (!l) return html`<div class="li"><span class="grow dim">${n}</span><span class="dim">–</span></div>`; const d = l[k] - a[0][k]; return html`<button class="li" data-a="site|${k}"><span class="grow">${n}</span><span class="v r">${nf(l[k], 1)}${a.length > 1 ? html`<small class="s ${siteGood(k, d) > 0 ? 'green' : ''}">${sg(d)}</small>` : ''}</span></button>`; })}</div></div>
    ${!P.mom && (P.bf || P.whtr) ? html`<p class="sm dim mt">${P.bf ? 'Becsült testzsír: ' + nf(P.bf) + '% (mérőszalagból, 3–4 pont hibával). ' : ''}${P.whtr ? 'Derék/magasság arány: ' + nf(P.whtr, 2) + ', 0,5 alatt a jó.' : ''}</p>` : ''}</section>
  <section><h2>Az előző 7 nap</h2>${rev.rows.map(r => html`<div class="li"><span class="grow"><b>${r[0]}</b><span class="s">${r[2]}</span></span><span class="v">${r[1]}</span></div>`)}<div class="note mt"><b>${rev.verdict}</b></div></section>
  ${P.mom ? html`<section><h2>Havi újraszámolás</h2><p>Várandósság és szoptatás alatt szünetel. A súlyod most nem a keretről szól, ezért nem számolok belőle deficitet. Ha vége, futtasd újra a felmérést.</p><button class="btn s sec mt" data-a="wizard">Felmérés újra</button></section>` : html`<section><h2>Havi újraszámolás</h2>${S.override ? html`<p>Kézi értékeket állítottál be, ezért magamtól nem írom át a tervet.</p>` : html`<p>${monthDue() ? 'Esedékes. A következő mérésed után azonnal lefut.' : monthWait() ? 'Letelt a négy hét, de most a ciklusod miatt több víz lehet benned. Pár napot várok vele, hogy ne a víz döntsön a keretedről.' : 'A következő ' + den(dueDate()) + ' vagy utána, az első mérésednél.'} A súlyodból, a centijeidből és a naplódból új deficitet, makrókat, rost- és vízcélt számol.</p>${D.diff(S.base.date, D.ymd()) >= 14 && S.measures.at(-1).date > S.base.date ? html`<button class="btn s sec mt" data-a="monthNow">Számold újra most</button>` : ''}`}
    ${S.months.slice(-6).reverse().map((m, i) => html`<button class="li" data-a="monthOpen|${S.months.length - 1 - i}"><span class="grow"><b>${dstr(m.date)}</b><span class="s">${sg(m.dk)} kg${m.dw != null ? ', has ' + sg(m.dw) + ' cm' : ''}${m.undone ? ', a régi terv maradt' : ''}</span></span><span class="v">${nf(m.neu.kcal)} kcal</span></button>`)}</section>
  <section><h2>A valódi fenntartó kalóriád</h2>${tdeeBox()}</section>`}
  ${S.measures.length ? html`<section><h2>Mérések</h2>${S.measures.slice(-12).reverse().map(m => html`<button class="li" data-a="measure|${m.date}"><span class="grow"><b>${dstr(m.date)}</b><span class="s">${sites().filter(s => m[s[0]]).map(s => s[1].split(',')[0] + ' ' + nf(m[s[0]], 1)).join(', ') || 'csak súly'}</span></span><span class="v">${m.kg ? nf(m.kg, 1) + ' kg' : ''}</span></button>`)}</section>` : ''}`;
}
function weekReview() {
  const t = D.ymd(), ds = [...Array(7)].map((_, i) => D.add(t, i - 7)), P = S.plan, lg = ds.map(d => [d, sumItems(dayItems(dayOf(d)))]).filter(x => x[1].k >= 800), avg = f => lg.length ? lg.reduce((a, x) => a + x[1][f], 0) / lg.length : 0;
  const wk = ds.filter(d => (S.days[d]?.workouts || []).length).length, sd = ds.map(d => S.days[d]?.steps || 0).filter(Boolean), st = sd.length ? sd.reduce((a, b) => a + b, 0) / sd.length : 0, pr = lg.filter(x => x[1].p >= P.prot * .9).length;
  const rows = [['Naplózott nap', lg.length + ' / 7', 'teljes nap, legalább 800 kcal beírva'], ['Átlagos bevitel', lg.length ? nf(avg('k')) + ' kcal' : '–', 'terv: ' + nf(P.kcal)], ['Fehérjecél', pr + ' nap', 'legalább ' + nf(P.prot * .9) + ' g'], ['Edzés', String(wk), 'terv: ' + (busyOn() ? 2 : P.trainDays.length)], ['Átlagos lépés', nf(st), 'terv: ' + nf(P.steps)]];
  let v; const goal = busyOn() ? Math.min(2, P.trainDays.length) : P.trainDays.length;
  if (P.mom) v = lg.length < 4 ? 'Kevés a beírt nap. Nem baj: most a rendszeres, változatos étkezés a cél, nem a pontos szám.' : avg('k') < P.kcal * .85 ? 'Átlagban ' + nf(P.kcal - avg('k')) + ' kcal-lal kevesebbet ettél, mint amennyire most szükséged van. Egyél többet, és ha nem megy, szólj az orvosodnak vagy a védőnődnek.' : 'Rendben vagy. Ha a súlyoddal vagy az étvágyaddal kapcsolatban kérdésed van, a védőnő tud válaszolni.';
  else if (lg.length < 4) v = 'Kevés a beírt nap, így nem tudom megmondani, működik-e a terv. Ezen a héten a napi beírás az egyetlen feladatod.';
  else if (avg('k') > P.kcal * 1.08) v = 'Átlagban ' + nf(avg('k') - P.kcal) + ' kcal-lal a keret fölött voltál. Nézd meg a hétvégét és az olajat, sajtot, italt.';
  else if (P.goal === 'gain' && avg('k') < P.kcal * .93) v = 'Átlagban ' + nf(P.kcal - avg('k')) + ' kcal-lal a terv alatt ettél. Ennyiből nem épül izom: tegyél hozzá egy uzsonnát vagy egy turmixot.';
  else if (avg('p') < P.prot * .85) v = 'A kalória rendben, a fehérje kevés: naponta ' + nf(P.prot - avg('p')) + ' g hiányzik. Egy doboz sovány túró 34 g.';
  else if (wk < goal) v = 'Az étkezés rendben volt, edzésből maradt el. Jövő héten írd be a naptárba előre a napokat.';
  else v = 'Ez egy rendben lévő hét volt. Ne változtass semmin.';
  return { rows, verdict: v };
}
function packLine() { const o = packTotals(S.supps, S.profile.sex).over; return o.length ? html`<b class="red">Felső határ fölött: ${o.map(x => x.n.replace('-vitamin', '').replace('Cink', 'cink')).join(', ')}</b>` : 'Mennyi vitamint ad ez összesen'; }
function tdeeBox() {
  const r = measuredTdee(S.days, S.measures, D.ymd(), S.plan.tdee);
  if (!r.ok) return html`<p>Most <b>${nf(S.plan.tdee)} kcal</b>, ${S.plan.src === 'past' ? 'a képlet és a korábbi diétád alapján' : S.plan.src === 'measured' ? 'a saját mért adataidból' : 'képletből becsülve'}.</p><p class="dim sm mt">${r.why === 'log' ? 'A pontosításhoz még ' + (r.need - r.have) + ' teljesen beírt nap kell az utolsó négy hétből.' : 'A pontosításhoz legalább 10 napra lévő két súlymérés és nagyjából két hét teljes napló kell.'}</p>`;
  return html`<p>A naplód és a súlyod alapján a fenntartó szinted most <b>${nf(round(r.raw, 10))} kcal</b> körül van. A tervben ${nf(S.plan.tdee)} szerepel.</p><p class="dim sm mt">${r.logged} beírt nap, átlag ${nf(r.avg)} kcal, heti ${sg(r.slope * 7, 2)} kg. A havi újraszámolás ebből dolgozik, óvatosan, legfeljebb 300 kcal-os lépésben.</p>${Math.abs(r.next - S.plan.tdee) < 40 ? html`<p class="mt"><b>A terved pontos.</b></p>` : ''}`;
}
function scrTudas() {
  const k = UI.know, hide = safe() ? ['Deficit', 'Étkezés', 'Makrók'] : [], qd = QUOTES[D.diff('2026-01-01', D.ymd()) % QUOTES.length];
  const seg = html`<div class="seg">${[['art', 'Cikkek'], ['rec', 'Receptek'], ['vid', 'Videók'], ['mot', 'Motiváció']].map(([v, n]) => html`<button class="${k === v ? 'on' : ''}" data-a="know|${v}">${n}</button>`)}</div>`; let b;
  if (k === 'art') { const c = [...new Set(ARTICLES.filter(artOk).map(a => a.cat))].filter(x => !hide.includes(x)); b = c.map(x => html`<section><h2>${x}</h2>${ARTICLES.filter(a => a.cat === x && artOk(a)).map(a => html`<button class="li" data-a="art|${a.id}"><span class="grow"><b>${a.n}</b><span class="s">${a.min} perc olvasás</span></span>${I.right}</button>`)}</section>`); }
  else if (k === 'rec') { const tg = [...new Set(RECIPES.flatMap(r => r.tags))]; b = html`<section><div class="wrap">${tg.map(t => html`<button class="chip ${UI.tag === t ? 'on' : ''}" data-a="tag|${t}">${t}</button>`)}</div></section><section>${RECIPES.filter(r => !UI.tag || r.tags.includes(UI.tag)).map(r => { const t = recipeTotals(r); return html`<button class="li" data-a="rec|${r.id}"><span class="grow"><b>${r.n}</b><span class="s">${r.min} perc${safe() ? '' : ', ' + nf(t.p) + ' g fehérje adagonként'}</span></span>${safe() ? '' : html`<span class="v">${nf(t.k)}</span>`}</button>`; })}</section>`; }
  else if (k === 'vid') b = html`${VIDEOS.filter((_, i) => !safe() || i > 1).map(([c, v]) => html`<section><h2>${c}</h2>${v.map(([id, n, ch, l]) => html`<a class="li" style="text-decoration:none" href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener"><span class="grow"><b>${n}</b><span class="s">${ch}, ${l}</span></span>${I.play}</a>`)}</section>`)}<section><p class="dim sm">Magyar nyelvű videók, YouTube-on nyílnak. Cím, leírás és csatorna alapján válogatva; ha valamelyik szembemegy a cikkekkel, a forrással alátámasztott cikknek higgy. Több csatorna terméket is árul.</p></section>`;
  else b = html`<section><div class="note y"><p class="quote">${qd[0]}</p><p class="mt">${qd[1]}</p></div><button class="btn w mt" data-a="stuck">Elakadtam, segíts</button></section><section><h2>Amiért csinálod</h2>${S.why ? html`<p class="quote">${S.why}</p>` : html`<p class="dim">Írd le egy mondatban. Akkor kapod vissza, amikor abba akarnád hagyni.</p>`}<button class="btn s sec mt" data-a="why">${S.why ? 'Átírom' : 'Megírom'}</button></section><section><h2>Rövid történetek</h2>${STORIES.map((s, i) => html`<button class="li" data-a="story|${i}"><span class="grow"><b>${her() && s.nf || s.n}</b><span class="s">kitalált történet, 1 perc</span></span>${I.right}</button>`)}</section><section><h2>Gondolatok</h2>${QUOTES.map(q => html`<div class="li"><span class="grow"><b>${q[0]}</b><span class="s">${q[1]}</span></span></div>`)}</section>`;
  return html`<div class="field"><h1>Tudástár</h1></div><section style="padding-top:8px">${seg}</section>${b}`;
}
const SCREENS = { ma: ['Ma', scrMa], etel: ['Étkezés', scrEtel], edzes: ['Edzés', scrEdzes], test: ['Test', scrTest], tudas: ['Tudás', scrTudas] };
function render() {
  if (!S.profile) { $('#main').innerHTML = ''; $('#nav').innerHTML = ''; return; }
  $('#main').innerHTML = SCREENS[UI.tab][1]().s;
  $('#nav').innerHTML = html`${Object.entries(SCREENS).map(([k, [n]]) => html`<button class="${k === UI.tab ? 'on' : ''}" data-a="tab|${k}" ${raw(k === UI.tab ? 'aria-current="page"' : '')}>${I[k]}${n}</button>`)}`.s;
}
