/* Gyakorlatok. Sor: azonosító|név|izomcsoport|eszköz|jelölők
   Jelölők: 2 = két kézisúly (a beírt kg egy darabra szól), s = másodpercre megy, b = saját testsúly */
const EX_ROWS = `
fekvenyomas|Fekvenyomás|Mell|Rúd|
fekvenyomas_kz|Fekvenyomás kézisúllyal|Mell|Kézisúly|2
ferdepad|Ferde pados nyomás rúddal|Mell|Rúd|
ferdepad_kz|Ferde pados nyomás kézisúllyal|Mell|Kézisúly|2
tarogatas|Tárogatás|Mell|Kézisúly|2
tarogatas_kabel|Kábeles tárogatás|Mell|Kábel|
mellgep|Mellnyomó gép|Mell|Gép|
pecdeck|Tárogató gép|Mell|Gép|
fekvotamasz|Fekvőtámasz|Mell|Saját súly|b
fekvotamasz_terd|Térdelő fekvőtámasz|Mell|Saját súly|b
tolodzkodas|Tolódzkodás|Mell|Saját súly|b
vallnyomas|Vállból nyomás rúddal|Váll|Rúd|
vallnyomas_kz|Vállból nyomás kézisúllyal|Váll|Kézisúly|2
vallgep|Vállnyomó gép|Váll|Gép|
oldalemeles|Oldalemelés|Váll|Kézisúly|2
oldalemeles_kabel|Oldalemelés kábellel|Váll|Kábel|
eloreemeles|Előreemelés|Váll|Kézisúly|2
hatsovall|Hátsó váll döntött törzzsel|Váll|Kézisúly|2
facepull|Arcra húzás|Váll|Kábel|
vallvonogatas|Vállvonogatás|Váll|Kézisúly|2
felhuzas|Felhúzás|Hát|Rúd|
evezes|Döntött törzsű evezés rúddal|Hát|Rúd|
evezes_kz|Egykezes evezés|Hát|Kézisúly|
evezes_ules|Ülő evezés csigán|Hát|Kábel|
tbar|T-rudas evezés|Hát|Rúd|
lehuzas|Lehúzás mellhez|Hát|Kábel|
lehuzas_szuk|Lehúzás szűk fogással|Hát|Kábel|
huzodzkodas|Húzódzkodás|Hát|Saját súly|b
huzodzkodas_seg|Segített húzódzkodás gépen|Hát|Gép|
pullover|Áthúzás csigán|Hát|Kábel|
hatgep|Evezőgép (súlyos)|Hát|Gép|
bicepsz_rud|Bicepsz állva rúddal|Bicepsz|Rúd|
bicepsz_kz|Bicepsz kézisúllyal|Bicepsz|Kézisúly|2
kalapacs|Kalapács bicepsz|Bicepsz|Kézisúly|2
scott|Scott-pados bicepsz|Bicepsz|Rúd|
bicepsz_kabel|Bicepsz kábellel|Bicepsz|Kábel|
tricepsz_letolas|Tricepsz letolás csigán|Tricepsz|Kábel|
tricepsz_fej|Tricepsz fej fölött|Tricepsz|Kézisúly|
franciarud|Homlokra engedés|Tricepsz|Rúd|
szuknyomas|Szűk fekvenyomás|Tricepsz|Rúd|
tricepsz_pad|Tolódzkodás padon|Tricepsz|Saját súly|b
guggolas|Guggolás rúddal|Láb|Rúd|
labtolas|Lábtolás|Láb|Gép|
labnyujtas|Lábnyújtás|Láb|Gép|
labhajlitas|Lábhajlítás|Láb|Gép|
roman|Román felhúzás|Láb|Rúd|
kitores|Kitörés kézisúllyal|Láb|Kézisúly|2
bolgar|Bolgár guggolás|Láb|Kézisúly|2
guggolas_kz|Goblet guggolás kézisúllyal|Láb|Kézisúly|
roman_kz|Román felhúzás kézisúllyal|Láb|Kézisúly|2
adduktor|Combközelítő gép|Láb|Gép|
csipotolas|Csípőtolás|Fenék|Rúd|
csipotolas_gep|Csípőtolás gépen|Fenék|Gép|
csipoemeles|Csípőemelés fekve|Fenék|Saját súly|b
hatrarugas|Hátrarúgás kábellel|Fenék|Kábel|
abduktor|Combtávolító gép|Fenék|Gép|
fellepes|Fellépés padra kézisúllyal|Fenék|Kézisúly|2
sumo|Szumó guggolás kézisúllyal|Fenék|Kézisúly|
oldallepes|Oldallépés gumiszalaggal|Fenék|Gumiszalag|b
vadli|Vádli állva|Láb|Gép|
guggolas_bw|Guggolás saját súllyal|Láb|Saját súly|b
kitores_bw|Kitörés saját súllyal|Láb|Saját súly|b
kb_swing|Kétkezes swing|Kettlebell|Kettlebell|
kb_swing1|Egykezes swing|Kettlebell|Kettlebell|
kb_goblet|Goblet guggolás|Kettlebell|Kettlebell|
kb_felhuzas|Kettlebell felhúzás|Kettlebell|Kettlebell|
kb_clean|Clean (vállra vétel)|Kettlebell|Kettlebell|
kb_press|Kettlebell nyomás|Kettlebell|Kettlebell|
kb_snatch|Szakítás|Kettlebell|Kettlebell|
kb_tgu|Török felállás|Kettlebell|Kettlebell|
kb_kitores|Kettlebell hátralépő kitörés|Kettlebell|Kettlebell|
kb_rdl1|Egylábas román felhúzás|Kettlebell|Kettlebell|
kb_evezes|Kettlebell evezés|Kettlebell|Kettlebell|
kb_szelmalom|Szélmalom|Kettlebell|Kettlebell|
kb_russian|Orosz csavarás kettlebellel|Has|Kettlebell|
kb_farmer|Farmerséta|Kettlebell|Kettlebell|s
kb_bolgar|Bolgár guggolás kettlebellel|Kettlebell|Kettlebell|
haspres|Hasprés|Has|Saját súly|b
labemeles|Függő lábemelés|Has|Saját súly|b
labemeles_fek|Fekvő lábemelés|Has|Saját súly|b
haskerek|Haskerék|Has|Saját súly|b
haspres_kabel|Hasprés kábellel|Has|Kábel|
plank|Plank|Has|Saját súly|bs
deadbug|Dead bug|Has|Saját súly|b
oldalplank|Oldalplank|Has|Saját súly|bs
hollow|Hollow hold|Has|Saját súly|bs
hegymaszo|Hegymászó|Has|Saját súly|bs
burpee|Burpee|Teljes test|Saját súly|b
`;
const EXERCISES = EX_ROWS.trim().split('\n').map(r => {
  const [id, n, m, eq, fl] = r.split('|');
  return { id, n, m, eq, pair: fl.includes('2'), sec: fl.includes('s'), bw: fl.includes('b') };
});
const EX_BY_ID = Object.fromEntries(EXERCISES.map(e => [e.id, e]));
const WORKOUT_TYPES = {
  gym: { n: 'Súlyzós', met: 4.5 }, kb: { n: 'Kettlebell', met: 6.5 }, bw: { n: 'Saját súlyos', met: 4.5 },
  cardio: { n: 'Kardió', met: 6.5 }, other: { n: 'Egyéb', met: 3.5 }
};
/* [gyakorlat, sorozat, ismétlés] */
const DEFAULT_TEMPLATES = [
  { id: 't_push', n: 'Push: mell, váll, tricepsz', type: 'gym', ex: [['fekvenyomas', 3, 8], ['ferdepad_kz', 3, 10], ['tarogatas', 3, 12], ['vallnyomas_kz', 3, 10], ['oldalemeles', 3, 15], ['tricepsz_letolas', 3, 12]] },
  { id: 't_pull', n: 'Pull: hát, bicepsz', type: 'gym', ex: [['lehuzas', 3, 10], ['evezes', 3, 8], ['evezes_ules', 3, 10], ['facepull', 3, 15], ['bicepsz_rud', 3, 10], ['kalapacs', 3, 12]] },
  { id: 't_upper', n: 'Felsőtest egyben', type: 'gym', ex: [['fekvenyomas', 3, 8], ['evezes', 3, 8], ['vallnyomas_kz', 3, 10], ['lehuzas', 3, 10], ['bicepsz_kz', 2, 12], ['tricepsz_letolas', 2, 12]] },
  { id: 't_kb', n: 'Kettlebell: láb és has', type: 'kb', ex: [['kb_goblet', 4, 10], ['kb_swing', 5, 15], ['kb_kitores', 3, 8], ['kb_rdl1', 3, 8], ['kb_russian', 3, 20], ['plank', 3, 40]] },
  { id: 't_kb10', n: '10 perces kettlebell', type: 'kb', ex: [['kb_swing', 5, 15], ['kb_goblet', 5, 8]], short: true },
  { id: 't_bw', n: 'Saját súlyos otthon', type: 'bw', ex: [['fekvotamasz', 4, 12], ['guggolas_bw', 4, 20], ['kitores_bw', 3, 12], ['tricepsz_pad', 3, 12], ['plank', 3, 40]] }
];
/* Női alapcsomag: két teljes testes nap, vagy alsó- és felsőtest külön */
const HER_TEMPLATES = [
  { id: 'f_a', n: 'Teljes test A', type: 'gym', ex: [['guggolas', 3, 8], ['roman_kz', 3, 10], ['vallnyomas_kz', 3, 10], ['lehuzas', 3, 10], ['csipotolas', 3, 10], ['plank', 3, 30]] },
  { id: 'f_b', n: 'Teljes test B', type: 'gym', ex: [['csipotolas', 4, 8], ['bolgar', 3, 8], ['fekvenyomas_kz', 3, 10], ['evezes_ules', 3, 10], ['labhajlitas', 3, 12], ['oldalemeles', 3, 15]] },
  { id: 'f_lower', n: 'Alsótest: fenék és comb', type: 'gym', ex: [['csipotolas', 4, 10], ['guggolas', 3, 8], ['roman_kz', 3, 10], ['fellepes', 3, 10], ['abduktor', 3, 15], ['vadli', 3, 15]] },
  { id: 'f_upper', n: 'Felsőtest', type: 'gym', ex: [['lehuzas', 3, 10], ['fekvenyomas_kz', 3, 10], ['evezes_ules', 3, 10], ['vallnyomas_kz', 3, 10], ['bicepsz_kz', 2, 12], ['tricepsz_letolas', 2, 12]] },
  ...DEFAULT_TEMPLATES.filter(t => t.type === 'kb'),
  { id: 'f_home', n: 'Otthon, saját súllyal', type: 'bw', ex: [['guggolas_bw', 3, 15], ['fekvotamasz_terd', 3, 8], ['csipoemeles', 3, 15], ['kitores_bw', 3, 10], ['deadbug', 3, 10], ['plank', 3, 30]] }
];
if (typeof module !== 'undefined') module.exports = { EXERCISES, EX_BY_ID, WORKOUT_TYPES, DEFAULT_TEMPLATES };
