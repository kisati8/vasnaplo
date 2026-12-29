/* Megjelenítési segédek. A html`` sablon minden értéket kiszűr, csak a raw() és a másik html`` megy át változatlanul. */
const $ = (q, el = document) => el.querySelector(q);
const $t = q => UI.sheets.at(-1)?.el.querySelector(q);   // a legfelső lapon keres
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
class Raw { constructor(s) { this.s = s; } toString() { return this.s; } }
const raw = s => new Raw(s);
const val = v => v === null || v === undefined || v === false || v === true ? '' : v instanceof Raw ? v.s : Array.isArray(v) ? v.map(val).join('') : esc(v);
const html = (st, ...v) => new Raw(st.reduce((a, s, i) => a + s + (i < v.length ? val(v[i]) : ''), ''));
const nf = (x, d = 0) => (Math.abs(x) < 0.05 && d < 2 && d > 0 ? 0 : x).toLocaleString('hu-HU', { maximumFractionDigits: d, useGrouping: Math.abs(x) >= 9999.5 ? 'always' : false }).replace('-', '−');
const sg = (x, d = 1) => (x > 0 ? '+' : '') + nf(Math.round(x * 10 ** d) / 10 ** d, d);
const pnum = v => { const n = parseFloat(String(v).replace(/\s/g, '').replace(',', '.')); return isFinite(n) ? n : null; };
const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const DAYS = ['H', 'K', 'Sz', 'Cs', 'P', 'Szo', 'V'], DAYN = ['hétfő', 'kedd', 'szerda', 'csütörtök', 'péntek', 'szombat', 'vasárnap'];
const MON = ['január', 'február', 'március', 'április', 'május', 'június', 'július', 'augusztus', 'szeptember', 'október', 'november', 'december'];
const dstr = d => { const t = D.ymd(); if (d === t) return 'Ma'; if (d === D.add(t, -1)) return 'Tegnap'; if (d === D.add(t, 1)) return 'Holnap'; const x = D.parse(d); return MON[x.getMonth()] + ' ' + x.getDate() + '., ' + DAYN[D.wd(d)]; };
const dshort = d => { const x = D.parse(d); return MON[x.getMonth()].slice(0, 3) + '. ' + x.getDate() + '.'; };
const dig = d => { const x = D.parse(d); return MON[x.getMonth()] + ' ' + x.getDate() + '-ig'; };
const den = d => { const x = D.parse(d), n = x.getDate(); return MON[x.getMonth()] + ' ' + n + (n === 1 ? '-jén' : [2, 3, 6, 8, 13, 16, 18, 20, 23, 26, 28, 30].includes(n) ? '-án' : '-én'); };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const I = Object.fromEntries(Object.entries({
  left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7', plus: 'M12 5v14M5 12h14', x: 'M6 6l12 12M18 6L6 18', ok: 'M5 12.5l4.5 4.5L19 7.5', gear: 'M4 7h10M18 7h2M4 17h2M10 17h10M14 4.5v5M6 14.5v5',
  bar: 'M4 6v12M7.5 6v12M11 6v12M13.5 6v12M17 6v12M20 6v12', star: 'M12 4l2.4 5.2 5.6.7-4.1 3.9 1 5.6L12 16.7 7.1 19.4l1-5.6L4 9.9l5.6-.7z', trash: 'M5 7h14M10 7V4.5h4V7M7 7l1 12.5h8L17 7', copy: 'M9 9h10v10H9zM5 15V5h10', edit: 'M5 19l1-4L16 5l3 3L9 18z', sync: 'M5 12a7 7 0 0 1 12-5l2 2M19 5v4h-4M19 12a7 7 0 0 1-12 5l-2-2M5 19v-4h4',
  ma: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', etel: 'M7 4v6a2 2 0 0 0 4 0V4M9 12v8M17 20v-7c-2 0-3-2-3-5s1.5-4 3-4z', edzes: 'M3 12h18M6 7.5v9M9 6v12M15 6v12M18 7.5v9', test: 'M4 9h16v7H4zM8 9v3M12 9v4M16 9v3', tudas: 'M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V5c-3-.5-6 0-8 1.500zM12 6.500V19.500', play: 'M8 5l11 7-11 7z', up: 'M7 14l5-5 5 5'
}).map(([k, d]) => [k, raw('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>')]));

const ib = (a, icon, label) => html`<button class="ib" data-a="${a}" aria-label="${label}">${I[icon]}</button>`;
const trk = (v, max) => html`<div class="trk"><i style="width:${clamp(max ? v / max * 100 : 0, 0, 100).toFixed(1)}%"></i></div>`;
function toast(t, undo) {
  const el = $('#toast'); el.innerHTML = html`${t}${undo ? html`<button data-a="undo">Visszavonás</button>` : ''}`.s; UI.undo = undo || null;
  el.classList.add('on'); clearTimeout(UI.tt); UI.tt = setTimeout(() => el.classList.remove('on'), undo ? 5000 : 2400);
}
/* Lapok (alulról felcsúszó vagy teljes képernyős) egymásra rakva */
const UI = {
  tab: 'ma', date: D.ymd(), sheets: [], undo: null, know: 'art', F: null,
  open(render, o = {}) {
    const el = document.createElement('div'); el.className = 'sheet' + (o.full ? ' full' : ''); el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    el.innerHTML = '<div></div>'; const s = { el, render, ...o }; UI.sheets.push(s); $('#sheets').append(el); el.firstChild.innerHTML = render().s;
    el.addEventListener('click', e => { if (e.target === el && !o.lock) UI.close(); }); document.body.style.overflow = 'hidden';
    if (o.after) o.after(el); return s;
  },
  redraw() { const s = UI.sheets.at(-1); if (!s) return render(); const b = s.el.firstChild, y = b.scrollTop; b.innerHTML = s.render().s; b.scrollTop = y; if (s.after) s.after(s.el, true); },
  close(n = 1) { while (n-- > 0) { const s = UI.sheets.pop(); if (!s) break; s.el.remove(); if (s.onclose) s.onclose(); } if (!UI.sheets.length) document.body.style.overflow = ''; else UI.redraw(); render(); }
};
const head = (t, extra) => html`<div class="sh"><h2>${t}</h2>${extra || ''}${ib('close', 'x', 'Bezárás')}</div>`;

/* Űrlapmezők: data-f = útvonal az UI.F vázlatban */
const getp = (o, p) => p.split('.').reduce((a, k) => a?.[k], o);
const setp = (o, p, v) => { const ks = p.split('.'), l = ks.pop(); let a = o; for (const k of ks) a = a[k] ??= {}; a[l] = v; };
const fnum = (l, p, o = {}) => { const v = getp(UI.F, p); return html`<label class="f"><span>${l}</span><div class="in"><input data-f="${p}" data-t="num" inputmode="decimal" autocomplete="off" value="${v === null || v === undefined ? '' : nf(v, 2).replace(/\s/g, '')}" placeholder="${o.ph || ''}">${o.u ? html`<em>${o.u}</em>` : ''}</div>${o.h ? html`<small>${o.h}</small>` : ''}</label>`; };
const ftxt = (l, p, o = {}) => html`<label class="f"><span>${l}</span><div class="in">${o.area ? html`<textarea data-f="${p}" placeholder="${o.ph || ''}">${getp(UI.F, p) || ''}</textarea>` : html`<input data-f="${p}" type="${o.type || 'text'}" autocomplete="off" value="${getp(UI.F, p) || ''}" placeholder="${o.ph || ''}">`}</div>${o.h ? html`<small>${o.h}</small>` : ''}</label>`;
const fopt = (p, v, t, sub) => html`<button class="opt ${getp(UI.F, p) === v ? 'on' : ''}" data-a="set|${p}|${v}" aria-pressed="${String(getp(UI.F, p) === v)}"><span class="grow"><b>${t}</b>${sub ? html`<small>${sub}</small>` : ''}</span></button>`;
const fchk = (p, t, sub) => html`<button class="opt ${getp(UI.F, p) ? 'on' : ''}" data-a="tog|${p}" aria-pressed="${String(!!getp(UI.F, p))}"><span class="chk ${getp(UI.F, p) ? 'on' : ''}">${I.ok}</span><span class="grow"><b>${t}</b>${sub ? html`<small>${sub}</small>` : ''}</span></button>`;

/* A nap rúdja: a hüvely hossza a keret, minden étkezés egy tárcsa, szélessége a kalória */
function barbell(sums, target) {
  const X = 42, W = 262, tot = MEALS.reduce((a, [m]) => a + sums[m].k, 0), sc = Math.min(W / target, 292 / Math.max(tot, 1)), end = X + target * sc; let x = X, out = '';
  const HT = { b: 88, l: 88, d: 76, s: 58 };
  for (const [m, n] of MEALS) {
    const w = sums[m].k * sc; if (w < 0.8) continue; const h = HT[m], y = 48 - h / 2;
    out += `<g><rect x="${x + .7}" y="${y}" width="${Math.max(w - 1.4, 1.5)}" height="${h}" rx="${Math.min(4, w / 3)}" fill="var(--p-${m})"${m === 's' ? ' stroke="#16171A" stroke-width="1.5"' : ''}/>` + (w > 34 ? `<text x="${x + w / 2}" y="54" text-anchor="middle" style="font:750 17px 'Sofia Cond';fill:${m === 's' ? '#16171A' : '#fff'}">${nf(sums[m].k)}</text>` : '') + '</g>'; x += w;
  }
  return raw(`<svg class="bar" viewBox="0 0 340 104" role="img" aria-label="${nf(tot)} kalória a ${nf(target)} kalóriás keretből"><rect x="0" y="43" width="32" height="10" fill="#6E7278"/><path d="M4 43v10M8 43v10M12 43v10M16 43v10M20 43v10M24 43v10" stroke="#4d5056" stroke-width="1.500"/><rect x="${X}" y="40" width="${Math.max(end, x) - X}" height="16" fill="#C9CCD1"/><rect x="${X}" y="40" width="${Math.max(end, x) - X}" height="5" fill="#fff" opacity=".55"/><rect x="31" y="32" width="11" height="32" rx="2" fill="#6E7278"/>${out}<rect x="${end}" y="12" width="4" height="72" rx="1" fill="#16171A"/><text x="${end + 2}" y="100" text-anchor="${end > 300 ? 'end' : 'middle'}" style="font:650 14px 'Sofia Sans';fill:#16171A">keret ${nf(target)}</text></svg>`);
}
/* Vonaldiagram dátumokra */
function lineChart(pts, o = {}) {
  if (!pts.length) return '';
  const W = 340, H = o.h || 170, L = 6, R = 44, T = 14, B = 26, xs = pts.map(p => D.diff(pts[0][0], p[0])), xm = Math.max(1, xs.at(-1)), ys = pts.map(p => p[1]).concat(o.target ? [o.target] : []);
  let lo = Math.min(...ys), hi = Math.max(...ys); if (hi - lo < (o.min || 2)) { const m = (hi + lo) / 2; lo = m - (o.min || 2) / 2; hi = m + (o.min || 2) / 2; } const pad = (hi - lo) * .12; lo -= pad; hi += pad;
  const X = i => L + (W - L - R) * xs[i] / xm, Y = v => T + (H - T - B) * (1 - (v - lo) / (hi - lo)); let s = '';
  for (let i = 0; i < 3; i++) { const v = lo + (hi - lo) * (i + .5) / 3; s += `<path d="M${L} ${Y(v)}H${W - R}" stroke="var(--line)"/><text x="${W - R + 6}" y="${Y(v) + 4}">${nf(v, hi - lo < 6 ? 1 : 0)}</text>`; }
  if (o.target) s += `<path d="M${L} ${Y(o.target)}H${W - R}" stroke="var(--green)" stroke-width="2" stroke-dasharray="5 5"/><text x="${L}" y="${Y(o.target) - 5}" style="fill:var(--green)">cél ${nf(o.target, 1)}</text>`;
  if (pts.length > 1) s += `<polyline points="${pts.map((p, i) => X(i).toFixed(1) + ',' + Y(p[1]).toFixed(1)).join(' ')}" fill="none" stroke="var(--ink)" stroke-width="2.500" stroke-linejoin="round"/>`;
  if (pts.length < 40) s += pts.map((p, i) => `<circle cx="${pts.length > 1 ? X(i) : W / 2}" cy="${Y(p[1])}" r="4" fill="var(--field)" stroke="var(--ink)" stroke-width="2"/>`).join('');
  s += `<text x="${L}" y="${H - 6}">${dshort(pts[0][0])}</text>` + (pts.length > 1 ? `<text x="${W - R}" y="${H - 6}" text-anchor="end">${dshort(pts.at(-1)[0])}</text>` : '');
  return raw(`<svg class="svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.label || 'Diagram')}">${s}</svg>`);
}
function barChart(vals, o = {}) {
  const W = 340, H = 130, B = 22, T = 18, n = vals.length, bw = W / n, mx = Math.max(o.target || 0, ...vals.map(v => v[1]), 1), Y = v => T + (H - T - B) * (1 - v / mx);
  let s = vals.map(([l, v], i) => `<rect x="${i * bw + 5}" y="${Y(v)}" width="${bw - 10}" height="${Math.max(0, H - B - Y(v))}" rx="3" fill="${o.target && v >= o.target ? 'var(--field)' : 'var(--steel)'}"/>` + (v ? `<text x="${i * bw + bw / 2}" y="${Y(v) - 4}" text-anchor="middle" style="fill:var(--ink)">${v >= 1000 ? nf(v / 1000, 1) + ' e' : nf(v)}</text>` : '') + `<text x="${i * bw + bw / 2}" y="${H - 6}" text-anchor="middle">${esc(l)}</text>`).join('');
  if (o.target) s += `<path d="M0 ${Y(o.target)}H${W}" stroke="var(--ink)" stroke-width="1.500" stroke-dasharray="4 4"/>`;
  return raw(`<svg class="svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.label || 'Diagram')}">${s}</svg>`);
}
