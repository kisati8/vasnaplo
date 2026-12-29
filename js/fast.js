/* Böjt és étkezések: számláló, csúszkák, az étkezések aránya a napi keretből. A számolás a calc.js-ben van. */
const mealN = k => MEALS.find(m => m[0] === k)[1], eatPlan = () => fastMeals(S.fast.h, t2m(S.fast.first));
const eatKeys = () => MEALS.map(m => m[0]).filter(k => S.eat.on.includes(k));
const eatShares = () => { const ks = eatKeys(), key = ks.join(''); return S.eat.sets[key] || shareDefault(ks); };
/* Amit az adott napon mutatni kell: a terv étkezései és amibe már írtál */
const dayMeals = day => MEALS.filter(([k]) => S.eat.on.includes(k) || day.meals?.[k]?.length);
/* Étkezésenkénti keret, összegre pontosan */
function mealTargets(k) { const s = eatShares(), ks = eatKeys(), o = {}; let left = k; ks.forEach((m, i) => { o[m] = i === ks.length - 1 ? left : round(k * s[m] / 100, 10); left -= o[m]; }); return o; }
const mealTime = k => { if (!S.fast.on || noFast()) return null; const p = eatPlan().find(x => x.k === k); return p ? m2t(p.a) : null; };
/* Melyik étkezésnél járunk most */
function mealNow() { const n = new Date(), t = n.getHours() * 60 + n.getMinutes(), typ = { b: 450, l: 750, s: 960, d: 1140 }, pl = S.fast.on ? Object.fromEntries(eatPlan().map(x => [x.k, (x.a + x.b) / 2])) : {}, ks = eatKeys(); return ks.reduce((a, k) => Math.abs(t - (pl[k] ?? typ[k])) < Math.abs(t - (pl[a] ?? typ[a])) ? k : a, ks[0]); }
const mealFit = k => S.eat.on.includes(k) ? k : mealNow();

/* ---------- Számláló a Ma képernyőn ---------- */
const clk = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return Math.floor(s / 3600) + ':' + String(Math.floor(s / 60) % 60).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
const hrs = ms => { const m = Math.floor(ms / 6e4), h = Math.floor(m / 60); return (h ? h + ' óra' + (m % 60 ? ' ' : '') : '') + (m % 60 || !h ? m % 60 + ' perc' : ''); };
const hhmm = t => { const d = new Date(t); return d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0'); };
function dayBar(now) {
  const a = t2m(S.fast.first), b = a + (24 - S.fast.h) * 60, seg = b <= 1440 ? [[a, b]] : [[a, 1440], [0, b - 1440]], n = now == null ? null : (d => d.getHours() * 60 + d.getMinutes())(new Date(now));
  return html`<div class="tl" role="img" aria-label="Evés ${m2t(a)} és ${m2t(b)} között"><div>${seg.map(([x, y]) => html`<i style="left:${(x / 14.4).toFixed(2)}%;width:${((y - x) / 14.4).toFixed(2)}%"></i>`)}${n == null ? '' : html`<b style="left:${(n / 14.4).toFixed(2)}%"></b>`}</div><p>${[0, 6, 12, 18, 24].map(h => html`<span style="left:${(h / .24).toFixed(1)}%">${h}</span>`)}</p></div>`;
}
function fastBody(now = Date.now()) {
  const f = S.fast, st = fastState(f, now), first = eatPlan().find(x => S.eat.on.includes(x.k)), fm = mealN(first?.k || eatKeys()[0]).toLowerCase();
  if (st.phase === 'eat') { const nx = eatPlan().find(x => S.eat.on.includes(x.k) && x.b > (d => d.getHours() * 60 + d.getMinutes())(new Date(now))); return html`<div class="big fcd" id="fcd">${clk(st.until - now)}</div><p><b>van hátra az étkezési ablakból.</b> ${hhmm(st.until)}-kor indul a böjt.${nx ? ((d => d.getHours() * 60 + d.getMinutes())(new Date(now)) >= nx.a ? ' Most van itt az ideje: ' + mealN(nx.k).toLowerCase() + '.' : ' Következik: ' + mealN(nx.k).toLowerCase() + ', ' + m2t(nx.a) + (nx.b - nx.a > 60 ? '–' + m2t(nx.b) : ' körül') + '.') : ''}</p>${dayBar(now)}<div class="wrap mt"><button class="btn s" data-a="fast|start">Befejeztem az evést</button></div>`; }
  const over = now >= st.goal; return html`<div class="big fcd" id="fcd">${over ? 'Megvan' : clk(st.goal - now)}</div><p><b>${over ? nf((st.goal - st.since) / 36e5, 1) + ' óra böjt kész, ehetsz.' : 'van hátra a ' + nf((st.goal - st.since) / 36e5, 1) + ' órás böjtből.'}</b> ${over ? 'A terv szerint ' + hhmm(st.open) + '-kor jön: ' + fm + '.' : 'Eddig ' + hrs(now - st.since) + '. Első étkezés: ' + fm + ', ' + hhmm(st.open) + '.'}</p>${dayBar(now)}<div class="wrap mt"><button class="btn s sec" data-a="fast|stop">Most eszem</button><button class="btn s sec" data-a="fastFix">Utolsó falat ideje</button></div>`;
}
const fastSection = () => { const st = fastState(S.fast); return html`<section><div class="row sb"><h2>${st.phase === 'eat' ? 'Étkezési ablak' : 'Böjt'}</h2><button class="chip" data-a="eatSet">Beállítás</button></div><div id="fast" data-p="${st.phase}">${fastBody()}</div></section>`; };
/* A kézzel indított böjt lezárása, amikor letelt és kinyílt az ablak */
function fastTidy(now = Date.now()) { const f = S.fast, st = fastState(f, now); if (!st.done) return false; if (st.done.e - st.done.s < 36 * 36e5) fastLog(st.done.s, st.done.e); f.start = null; f.eat = st.phase === 'eat' ? st.since : null; Store.touch(); return true; }
function fastLog(s, e) { (S.fast.log ??= []).push({ s, e }); if (S.fast.log.length > 60) S.fast.log.shift(); }
let fastMin = null;
setInterval(() => {
  if (S.profile && UI.today && UI.today !== D.ymd()) return wake(); const el = $('#fast'); if (!el || !S.profile || !S.fast.on) return; const now = Date.now(), tidy = fastTidy(now), st = fastState(S.fast, now), m = Math.floor(now / 6e4), over = st.phase === 'fast' && now >= st.goal;
  if (tidy || el.dataset.p !== st.phase) return render(); if (m !== fastMin) { fastMin = m; el.innerHTML = fastBody(now).s; return; } const c = $('#fcd'); if (c) c.textContent = st.phase === 'eat' ? clk(st.until - now) : over ? 'Megvan' : clk(st.goal - now);
}, 1000);

/* ---------- Beállítás ---------- */
/* Az étkezések a böjthöz igazodnak. A kézzel ki- vagy bekapcsolt étkezés marad, amíg a javaslat nem változik. */
function eatAuto(force) { const k = eatPlan().map(x => x.k).join(''); if (force || k !== S.eat.auto) { S.eat.auto = k; S.eat.on = k.split(''); S.eat.touch = []; } }
const rng = (r, v, a, b, st, label) => html`<input type="range" class="rng" data-r="${r}" min="${a}" max="${b}" step="${st}" value="${v}" aria-label="${label}" style="--v:${((v - a) / (b - a) * 100).toFixed(1)}%">`;
function eatWin() {
  const a = t2m(S.fast.first), b = a + (24 - S.fast.h) * 60, out = S.supps.filter(s => s.on && s.remind && s.time && !inWin(t2m(s.time), a, b)), food = out.filter(s => isPack(s) || isDvit(s));
  return html`${dayBar()}<p class="mt"><b>Eszel: ${m2t(a)}–${m2t(b)}.</b> Böjtölsz: ${m2t(b)}–${m2t(a)}. Közben víz, feketekávé és cukor nélküli tea belefér.</p>${b > 1350 ? html`<p class="sm dim mt">Az ablak éjfél közeléig nyitva van. A vacsorát attól még fejezd be 22 óra körül, két órával lefekvés előtt.</p>` : ''}${out.length ? html`<div class="note mt"><p><b>${out.map(s => s.n).join(', ')}</b> emlékeztetője a böjt idejére esik.${food.length ? ' A Centrumot és a D3-at étkezéshez kell bevenni.' : ''}</p><button class="btn s mt" data-a="suppWin">Áttenni ${m2t(a)}-ra, az első étkezéshez</button></div>` : ''}`;
}
function eatShareBox() {
  const s = eatShares(), ks = eatKeys(), P = S.plan, k = P.kcal, tg = mealTargets(k);
  return html`<div class="wrap">${MEALS.map(([m, n]) => html`<button class="chip ${S.eat.on.includes(m) ? 'on' : ''}" data-a="eatTog|${m}" aria-pressed="${String(S.eat.on.includes(m))}">${n}</button>`)}</div>
  ${ks.map(m => html`<div class="shr" style="--c:var(${m === 's' ? '--steel' : '--p-' + m})"><div class="row sb"><b>${mealN(m)}${mealTime(m) ? html` <span class="dim">${mealTime(m)}</span>` : ''}</b><b class="num" id="sp-${m}">${s[m]}%</b></div>${ks.length > 1 ? rng('s:' + m, s[m], 5, 95, 5, mealN(m) + ' aránya százalékban') : ''}<p class="sm dim" id="sk-${m}">${shareTxt(tg[m], s[m])}</p></div>`)}
  <p class="sm dim mt">${ks.length > 1 ? 'Az összeg mindig 100%. Amit elállítasz, azt az az étkezés egyenlíti ki, amelyikhez a legrégebben nyúltál.' : ''} A kalória az átlagos napodra szól; edzésnapon és pihenőnapon ugyanez az arány a napi keretből.</p>${S.eat.sets[ks.join('')] ? html`<button class="chip mt" data-a="eatReset">Vissza a javasolt arányra</button>` : ''}`;
}
const shareTxt = (k, p) => nf(k) + ' kcal, ' + nf(S.plan.prot * p / 100) + ' g fehérje';
function openEat() {
  UI.open(() => { const f = S.fast, h = S.profile.health || {}, kid = noFast();
    return html`${head(kid ? 'Étkezések aránya' : 'Böjt és étkezések')}${kid ? html`<div class="note"><b>${S.plan.stage === 'preg' ? 'Várandósan' : S.plan.stage === 'lact' ? 'Szoptatás alatt' : '18 év alatt'} nem javaslok böjtöt.</b><p class="sm">Az étkezések arányát lent beállíthatod.</p></div>` : html`${h.diab || h.meds ? html`<div class="note"><b>${h.diab ? 'A felmérés alapján neked ezt előbb orvossal kell megbeszélned.' : 'Gyógyszert szedsz: kérdezd meg a patikust, melyiket kell étkezéshez bevenni.'}</b></div>` : ''}
    <button class="opt ${f.on ? 'on' : ''}" data-a="eatFast" aria-pressed="${String(f.on)}"><span class="chk ${f.on ? 'on' : ''}">${I.ok}</span><span class="grow"><b>Böjtszámláló</b><small>Minden nap ugyanabban az ablakban eszel. A számláló magától vált, és az étkezések ehhez igazodnak.</small></span></button>
    ${f.on ? html`<div class="row sb mt2"><b>Böjt hossza</b><b class="num rv" id="fh">${nf(f.h, 1)} óra</b></div>${rng('h', f.h, 12, 16, .5, 'Böjt hossza órában')}<div class="row sb sm dim"><span>12 óra</span><span>16 óra</span></div>
    <div class="row sb mt"><b>Első étkezés</b><b class="num rv" id="ff">${m2t(t2m(f.first))}</b></div>${rng('f', t2m(f.first), 360, 840, 30, 'Első étkezés ideje')}<div class="row sb sm dim"><span>6:00</span><span>14:00</span></div><div id="ew" class="mt">${eatWin()}</div>` : ''}`}
    <h3 class="mt2">Étkezések és arányuk</h3><div id="es" class="mt">${eatShareBox()}</div>
    ${(f.log || []).length ? html`<h3 class="mt2">Legutóbbi böjtök</h3>${f.log.slice(-7).reverse().map(x => html`<div class="li" style="min-height:44px"><span class="grow">${dstr(D.ymd(new Date(x.e)))}, ${hhmm(x.s)}–${hhmm(x.e)}</span><span class="v">${nf((x.e - x.s) / 36e5, 1)} óra</span></div>`)}` : ''}
    ${kid ? '' : html`<p class="sm dim mt2">A böjt nem fogyaszt jobban, mint ugyanennyi kalória több részletben. Akkor jó, ha így könnyebb tartani a keretet. 16 óra fölé szándékosan nem megy: nehezebb összeszedni a napi ${nf(S.plan.prot)} g fehérjét, és az edzés látja kárát.${S.plan.stage === 'cyc' ? ' Ha rendszertelenné válik vagy elmarad a menstruációd, hagyd abba a böjtöt, és egyél többet.' : ''}</p>`}`; }, { full: true, onclose: () => { UI.mb = null; Store.touch(); soon(); } });
}
/* Csúszkák: húzás közben csak a feliratok frissülnek, a csúszka maga nem rajzolódik újra */
document.addEventListener('input', e => {
  const t = e.target, r = t.dataset?.r; if (!r) return; const v = +t.value, fill = x => x.style.setProperty('--v', ((x.value - x.min) / (x.max - x.min) * 100).toFixed(1) + '%');
  if (r === 'h' || r === 'f') { if (r === 'h') { S.fast.h = v; $t('#fh').textContent = nf(v, 1) + ' óra'; } else { S.fast.first = m2t(v, true); $t('#ff').textContent = m2t(v); } eatAuto(); $t('#ew').innerHTML = eatWin().s; $t('#es').innerHTML = eatShareBox().s; }
  else { const k = r.slice(2), key = eatKeys().join(''); if (UI.mb?.k !== k) UI.mb = { k, base: { ...eatShares() } }; const s = S.eat.sets[key] = shareSet(UI.mb.base, k, v, S.eat.touch), tg = mealTargets(S.plan.kcal); for (const m in s) { const x = $t(`[data-r="s:${m}"]`); x.value = s[m]; fill(x); $t('#sp-' + m).textContent = s[m] + '%'; $t('#sk-' + m).textContent = shareTxt(tg[m], s[m]); } }
  fill(t);
});
document.addEventListener('change', e => { const r = e.target.dataset?.r; if (!r) return; if (r[0] === 's') { const k = r.slice(2); S.eat.touch = [k, ...S.eat.touch.filter(x => x !== k)]; UI.mb = null; const had = document.activeElement === e.target; $t('#es').innerHTML = eatShareBox().s; if (had) $t(`[data-r="${r}"]`).focus(); } Store.touch(); render(); soon(); });
const FAST_ACT = {
  eatSet() { openEat(); }, fastSet() { openEat(); },
  eatFast() { const f = S.fast; f.on = !f.on; if (f.on) { S.eat.off = S.eat.on; eatAuto(true); } else { f.start = f.eat = null; S.eat.on = S.eat.off || ['b', 'l', 's', 'd']; S.eat.off = null; } Store.touch(); UI.redraw(); after(); },
  eatTog(k) { const on = S.eat.on; if (on.includes(k) && on.length === 1) return toast('Legalább egy étkezés kell.'); S.eat.on = on.includes(k) ? on.filter(x => x !== k) : [...on, k]; S.eat.touch = []; Store.touch(); UI.redraw(); after(); },
  eatReset() { delete S.eat.sets[eatKeys().join('')]; S.eat.touch = []; Store.touch(); UI.redraw(); after(); },
  suppWin() { const a = t2m(S.fast.first), b = a + (24 - S.fast.h) * 60; S.supps.forEach(s => { if (s.on && s.remind && s.time && !inWin(t2m(s.time), a, b)) s.time = m2t(a, true); }); Store.touch(); UI.redraw(); after(); toast('Áttéve ' + m2t(a) + '-ra'); },
  fast(a) {
    const f = S.fast, o = { start: f.start, eat: f.eat, log: [...(f.log || [])] }, now = Date.now(), st = fastState(f, now), back = () => { Object.assign(f, o); Store.touch(); after(); };
    if (a === 'start') { f.start = now; f.eat = null; Store.touch(); after(); toast('Böjt elindítva. ' + hhmm(now + f.h * 36e5) + '-kor van meg a ' + nf(f.h, 1) + ' óra.', back); }
    else { if (now - st.since > 36e5) fastLog(st.since, now); f.start = null; f.eat = now; Store.touch(); after(); toast('Böjt lezárva: ' + hrs(now - st.since), back); }
  },
  fastFix() { const st = fastState(S.fast); UI.F = { t: hhmm(st.since).padStart(5, '0') }; UI.open(() => html`${head('Utolsó falat ideje')}<p class="dim">Mikor fejezted be az evést? Innen számolom a böjtöt.</p>${ftxt('Időpont', 't', { type: 'time' })}<p id="werr" class="red mt" role="alert"></p><div class="foot"><button class="btn" data-a="fastFixGo">Mentés</button></div>`); },
  fastFixGo() { if (!/^\d{1,2}:\d{2}$/.test(UI.F.t || '')) return err('Adj meg egy időpontot.'); const d = new Date(), [h, m] = UI.F.t.split(':').map(Number); d.setHours(h, m, 0, 0); if (d > new Date()) d.setDate(d.getDate() - 1); S.fast.start = d.getTime(); S.fast.eat = null; Store.touch(); UI.close(); after(); toast('A böjt kezdete: ' + hhmm(d)); }
};
