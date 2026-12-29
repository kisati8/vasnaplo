/* Centrum Man (más néven Centrum Férfiaknak A-tól Z-ig) 1 filmtabletta, a gyártó magyar oldala szerint, 2026. december. Mangán: a lengyel címkéből.
   nrv = uniós napi referenciaérték, ul = EFSA felső határ felnőttnek, összes forrásból (Mg, folsav: csak hozzáadott formából) */
const NUTR = {
  A: ['A-vitamin', 'µg', 800, 3000, 'látás, bőr, immunrendszer'], D: ['D-vitamin', 'µg', 5, 100, 'izomműködés, csontok, immunrendszer'],
  E: ['E-vitamin', 'mg', 12, 300, 'sejtek védelme az oxidációtól'], K: ['K-vitamin', 'µg', 75, null, 'véralvadás, csontok'],
  C: ['C-vitamin', 'mg', 80, null, 'immunrendszer, kötőszövet, vasfelszívódás'], B1: ['B1-vitamin', 'mg', 1.1, null, 'energiatermelés'],
  B2: ['B2-vitamin', 'mg', 1.4, null, 'energiatermelés'], B3: ['B3-vitamin (nikotinamid)', 'mg', 16, 900, 'energiatermelés, idegrendszer'],
  B5: ['B5-vitamin', 'mg', 6, null, 'energiatermelés'], B6: ['B6-vitamin', 'mg', 1.4, 12, 'fehérje-anyagcsere, idegrendszer'],
  B7: ['Biotin', 'µg', 50, null, 'haj, bőr, anyagcsere'], B9: ['Folsav', 'µg', 200, 1000, 'vérképzés, sejtosztódás'], B12: ['B12-vitamin', 'µg', 2.5, null, 'vérképzés, idegrendszer'],
  Ca: ['Kalcium', 'mg', 800, 2500, 'csontok, izom-összehúzódás'], P: ['Foszfor', 'mg', 700, null, 'csontok, energiatermelés'], Mg: ['Magnézium', 'mg', 375, 250, 'izomműködés, fáradtság csökkentése'],
  Zn: ['Cink', 'mg', 10, 25, 'fehérjeszintézis, immunrendszer, hormonok'], Fe: ['Vas', 'mg', 14, null, 'oxigénszállítás, vérképzés'], Cu: ['Réz', 'mg', 1, 5, 'vasanyagcsere, kötőszövet'],
  Mn: ['Mangán', 'mg', 2, 8, 'csontok, anyagcsere'], I: ['Jód', 'µg', 150, 600, 'pajzsmirigy'], Se: ['Szelén', 'µg', 55, 255, 'pajzsmirigy, sejtvédelem'],
  Cr: ['Króm', 'µg', 40, null, 'szénhidrát-anyagcsere'], Mo: ['Molibdén', 'µg', 50, 600, 'enzimek működése'] };
const CENTRUM = { A: 800, E: 24, C: 80, K: 30, B1: 1.8, B2: 2.1, B6: 2.1, B12: 3, D: 10, B7: 63, B9: 200, B3: 20, B5: 7.5, Ca: 200, P: 105, Mg: 120, Fe: 3.8, I: 100, Cu: 0.5, Mn: 2, Cr: 40, Mo: 50, Se: 30, Zn: 5 };
/* Centrum Woman (Centrum Nőknek) 1 filmtabletta, a gyártó magyar oldala szerint, 2026. december. Az A-vitamin negyede béta-karotin. Mangánt a gyártói tábla nem ad meg. */
const CENTRUM_W = { A: 667, E: 16, C: 80, K: 24.5, B1: 1.32, B2: 2.1, B6: 2.1, B12: 3, D: 10, B7: 62.5, B9: 300, B3: 16, B5: 7.5, Ca: 320, P: 105, Mg: 100, Fe: 10, I: 100, Cu: 0.5, Cr: 40, Mo: 50, Se: 30, Zn: 5 };
/* Átlagos cinkbevitel ételből, európai felnőtt (SCF, 2003): férfi 13, nő 9 mg. A felső határ az összes forrásra szól, ezért hozzáadjuk */
const foodZn = sex => sex === 'f' ? 9 : 13;
const isWoman = s => s.id === 'centrumw' || /centrum\s*(woman|women|for women|nő)/i.test(s.n), isMan = s => !isWoman(s) && (s.id === 'centrum' || /centrum\s*(man|férfi)/i.test(s.n));
/* Az 50+ változatnak más az összetétele, azt nem számoljuk ismertnek */
const packOf = s => /50\s*\+|silver/i.test(s.n) ? null : isWoman(s) ? { m: CENTRUM_W, Ar: 500 } : isMan(s) ? { m: CENTRUM, Ar: 600 } : null;
const isDvit = s => /d-?\s?vitamin|\bd3\b/i.test(s.n), isPack = s => !!packOf(s);
/* Hány darab: „napi 2 tabletta” → 2 */
const pieces = t => { const m = String(t || '').match(/(\d+)\s*(?:db|darab|szem|tabletta|filmtabletta|kapszula|csepp)/i); return m ? +m[1] : 1; };
/* Hatóanyag-mennyiség az adagból („2000 NE”) vagy a névből („D3-vitamin 2000 NE”, napi 1 tabletta) */
function strength(s) {
  const rx = /(?:^|\s)(\d+(?: \d{3})*(?:[.,]\d+)?)\s?(NE|IU|µg|mcg|mg)(?![a-záéíóöőúüű])/i, a = String(s.dose || '').match(rx), b = a || String(s.n || '').match(rx); if (!b) return null;
  return { v: parseFloat(b[1].replace(/ /g, '').replace(',', '.')) * (a ? 1 : pieces(s.dose)), u: b[2].toLowerCase() };
}
/* Napi összeg a bekapcsolt kiegészítőkből: Centrum + a külön szedett D-vitamin és magnézium, ha az adagjuk számként szerepel */
function packTotals(supps = [], sex = 'm') {
  const t = {}, src = [];
  for (const s of supps) {
    if (!s.on) continue;
    if (isPack(s)) { const q = pieces(s.dose), C = packOf(s).m; for (const n in C) t[n] = (t[n] || 0) + C[n] * q; src.push(s.n); continue; }
    const x = strength(s); if (!x) continue;
    if (isDvit(s)) { t.D = (t.D || 0) + (x.u === 'ne' || x.u === 'iu' ? x.v / 40 : x.u === 'mg' ? x.v * 1000 : x.v); src.push(s.n); }
    else if (/magn[ée]zium/i.test(s.n) && x.u === 'mg') { t.Mg = (t.Mg || 0) + x.v; src.push(s.n); }
  }
  const rows = Object.keys(NUTR).filter(k => t[k]).map(k => { const [n, u, nrv, ul, role] = NUTR[k], v = t[k], food = k === 'Zn' ? foodZn(sex) : 0, all = v + food; return { k, n, u, v, all, food, nrv: v / nrv * 100, ul, ulp: ul ? all / ul * 100 : null, role, st: ul && all > ul ? 'over' : ul && all > ul * .8 ? 'near' : 'ok' }; });
  return { rows, over: rows.filter(r => r.st === 'over'), src };
}
if (typeof module !== 'undefined') module.exports = { NUTR, CENTRUM, CENTRUM_W, packTotals, strength };
