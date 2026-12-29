/* Receptek: a tápérték az alapétel-listából számolódik, így a naplóval mindig egyezik. */
const RECIPES = [
  { id: 'r_zabturo', n: 'Túrós zabkása bogyós gyümölccsel', por: 1, min: 8, meal: 'b', tags: ['reggeli', 'olcsó'], ing: [['zabpehely', 60], ['tej15', 200], ['turo_sov', 125], ['erdeigy', 100], ['mez', 8]],
    st: ['A zabot a tejjel 4–5 perc alatt főzd krémesre.', 'Vedd le a tűzről, keverd bele a túrót.', 'Tedd rá a gyümölcsöt és a mézet.'] },
  { id: 'r_ejszakai', n: 'Éjszakai zab fehérjeporral', por: 1, min: 4, meal: 'b', tags: ['reggeli', 'elvihető'], ing: [['zabpehely', 50], ['whey', 30], ['skyr', 150], ['tej15', 100], ['banan', 100]],
    st: ['Keverj össze mindent a banán kivételével egy befőttesüvegben.', 'Egy éjszakára hűtőbe.', 'Reggel szeleteld rá a banánt. Buszon, kocsiban, íróasztalnál is megehető.'] },
  { id: 'r_omlett', n: 'Sonkás-gombás omlett', por: 1, min: 10, meal: 'b', tags: ['reggeli', 'gyors'], ing: [['tojas', 150], ['tojasfeherje', 66], ['pulykasonka', 60], ['gomba', 100], ['olivaolaj', 5], ['kenyer_tk', 80]],
    st: ['Pirítsd meg a gombát az olajon.', 'Öntsd rá a felvert tojást, szórd bele a sonkát.', 'Fedő alatt 3 perc, és tekerd fel. Kenyérrel.'] },
  { id: 'r_csirkerizs', n: 'Csirke, rizs, brokkoli egész hétre', por: 4, min: 40, meal: 'l', tags: ['ebéd', 'olcsó', 'előre főzhető'], ing: [['csirkemell', 800], ['rizs', 300], ['brokkoli', 800], ['olivaolaj', 25], ['szojaszosz', 45], ['fokhagyma', 12]],
    st: ['A csirkét kockázd fel, keverd össze a szójaszósszal, a fokhagymával és az olajjal.', 'Airfryer: 190 fok, 12–14 perc, félidőben rázd fel. Akkor jó, ha a közepe 74 fokos.', 'Közben főzd meg a rizst és párold meg a brokkolit.', 'Oszd négy dobozba, egy órán belül tedd hűtőbe. 3 napig áll el, a negyedik adagot fagyaszd le.'] },
  { id: 'r_paprikas', n: 'Könnyített paprikás csirke', por: 4, min: 45, meal: 'l', tags: ['ebéd', 'magyaros'], ing: [['csirkecomb', 800], ['hagyma', 200], ['olaj', 15], ['paprika', 120], ['paradicsom', 120], ['tejfol12', 150], ['liszt', 15], ['teszta', 240]],
    st: ['Dinszteld üvegesre a hagymát, húzd le a tűzről, szórd rá a pirospaprikát.', 'Jöhet a csirke, a paprika és a paradicsom, kevés vízzel 30 perc fedő alatt.', 'A tejfölt keverd el a liszttel és egy merőkanál szafttal, majd forrald össze.', 'Durumtésztával tálald.'] },
  { id: 'r_chili', n: 'Babos-darált húsos chili', por: 4, min: 35, meal: 'l', tags: ['ebéd', 'olcsó', 'előre főzhető'], ing: [['daralt_marha', 500], ['vorosbab', 480], ['kukorica', 140], ['passzata', 500], ['hagyma', 150], ['kaliforniai', 160], ['olaj', 10], ['rizs', 200]],
    st: ['Pirítsd le a húst a hagymával.', 'Add hozzá a paprikát, a passzátát, a babot és a kukoricát. Kömény, chili, só.', '20 perc lassú forralás. Rizzsel tálald.', 'Fagyasztható: ez a zsúfolt hetek vészebédje.'] },
  { id: 'r_tonhal', n: 'Tonhalas babsaláta', por: 1, min: 7, meal: 'l', tags: ['ebéd', 'gyors', 'elvihető'], ing: [['tonhal', 130], ['feherbab', 120], ['paradicsom', 120], ['uborka', 150], ['hagyma', 30], ['olivaolaj', 10]],
    st: ['Öblítsd le a babot, csepegtesd le a tonhalat.', 'Kockázd fel a zöldségeket, keverd össze.', 'Olívaolaj, citromlé, só, bors. Tűzhely nem kell hozzá.'] },
  { id: 'r_lencse', n: 'Lencsefőzelék sült csirkével', por: 4, min: 45, meal: 'l', tags: ['ebéd', 'olcsó', 'magyaros'], ing: [['lencse', 280], ['hagyma', 100], ['repa', 150], ['olaj', 10], ['tejfol12', 100], ['mustar', 15], ['csirkemell', 600]],
    st: ['A lencsét a répával és a babérlevéllel főzd puhára.', 'Egy részét turmixold vissza, ez sűríti, liszt nem kell.', 'Mustár, ecet, tejföl a végén.', 'A csirkét fűszerezd, airfryerben 190 fokon 12–14 perc.'] },
  { id: 'r_burger', n: 'Házi csirkeburger', por: 2, min: 20, meal: 'd', tags: ['vacsora', 'gyors'], ing: [['daralt_pulyka', 300], ['zsemle_tk', 120], ['mozzarella_l', 60], ['salata', 60], ['paradicsom', 120], ['joghurt', 60], ['mustar', 10]],
    st: ['Formázz két pogácsát, só, bors, füstölt paprika.', 'Airfryer 190 fok, 12 perc, az utolsó percben sajt rá.', 'Szósz: joghurt, mustár, reszelt uborka.'] },
  { id: 'r_tortilla', n: 'Csirkés tortilla', por: 2, min: 15, meal: 'd', tags: ['vacsora', 'elvihető'], ing: [['csirkemell', 300], ['tortilla', 120], ['kaliforniai', 160], ['salata', 60], ['joghurt', 80], ['trappista', 40], ['olaj', 5]],
    st: ['Pirítsd le a csíkokra vágott csirkét és a paprikát.', 'Kend meg a tortillát fokhagymás joghurttal.', 'Töltsd meg, tekerd fel, száraz serpenyőben pirítsd rá.'] },
  { id: 'r_turoskrem', n: 'Esti túrókrém', por: 1, min: 3, meal: 's', tags: ['snack', 'olcsó'], ing: [['turo_sov', 250], ['joghurt', 75], ['afonya', 60], ['mez', 8]],
    st: ['Turmixold simára a túrót a joghurttal.', 'Fahéj vagy vanília, rá a gyümölcs és a méz.'] },
  { id: 'r_krumpli', n: 'Töltött airfryer krumpli', por: 2, min: 40, meal: 'd', tags: ['vacsora', 'olcsó'], ing: [['burgonya', 700], ['cottage', 180], ['sonka', 100], ['trappista', 40], ['tejfol12', 50]],
    st: ['A megmosott krumplit szurkáld meg, airfryer 200 fok, 35 perc.', 'Vágd be, kapard fel a belsejét, keverd össze a cottage-dzsel és a sonkával.', 'Sajt rá, még 3 perc.'] },
  { id: 'r_tojasrizs', n: 'Tojásos sült rizs', por: 2, min: 15, meal: 'd', tags: ['vacsora', 'olcsó', 'gyors'], ing: [['rizs_f', 360], ['tojas', 200], ['mexikoi', 225], ['szojaszosz', 30], ['olaj', 10], ['csirkesonka', 80]],
    st: ['Maradék, hideg rizsből a legjobb.', 'Pirítsd le a zöldséget, told félre, üsd mellé a tojást.', 'Jöhet a rizs, a sonka és a szójaszósz, nagy lángon 3 perc. Legyen végig forró.'] },
  { id: 'r_turogomboc', n: 'Fehérjés túrógombóc', por: 2, min: 30, meal: 'd', tags: ['vacsora', 'magyaros'], ing: [['turo', 500], ['tojas', 100], ['dara', 80], ['morzsa', 40], ['vaj', 10], ['tejfol12', 60]],
    st: ['Keverd össze a túrót, a tojást és a darát, pihentesd 20 percet.', 'Formázz gombócokat, gyöngyöző vízben 8–10 perc.', 'A morzsát a vajon pirítsd meg, forgasd bele a gombócokat. Tejföllel.'] },
  { id: 'r_halas', n: 'Sült tőkehal édesburgonyával', por: 2, min: 30, meal: 'd', tags: ['vacsora'], ing: [['tokehal', 400], ['edesburgonya', 500], ['zoldbab', 300], ['olivaolaj', 15]],
    st: ['Az édesburgonyát hasábold fel, fele olaj, airfryer 200 fok, 18 perc.', 'A halat sózd, borsozd, citromozd, 180 fok, 10 perc.', 'A zöldbabot párold mellé, a maradék olajjal tálald.'] },
  { id: 'r_turmix', n: 'Edzés utáni turmix', por: 1, min: 2, meal: 's', tags: ['snack', 'gyors'], ing: [['whey', 30], ['tej15', 300], ['banan', 120], ['zabpehely', 30]],
    st: ['Mindent a turmixgépbe, 40 másodperc.', 'Ha edzésről egyből órára vagy dolgozni mész, ez az áthidaló.'] }
];
RECIPES.push(
  { id: 'r_csicseri', n: 'Csicseriborsós csirkesaláta', por: 2, min: 20, meal: 'l', tags: ['ebéd', 'elvihető', 'gyors'], ing: [['csirkemell', 300], ['csicseriborso', 240], ['paradicsom', 200], ['uborka', 200], ['hagyma', 40], ['olivaolaj', 15], ['feta', 40]],
    st: ['A csirkét fűszerezd, airfryer 190 fok, 12–14 perc, majd kockázd fel.', 'Öblítsd le a csicseriborsót, vágd fel a zöldségeket.', 'Keverd össze olajjal, citromlével, sóval, borssal. Feta a tetejére.'] },
  { id: 'r_chia', n: 'Chiás-málnás skyr', por: 1, min: 4, meal: 'b', tags: ['reggeli', 'elvihető'], ing: [['skyr', 200], ['chia', 15], ['malna', 150], ['zabpehely', 40], ['tej15', 100]],
    st: ['Keverd össze a skyrt, a tejet, a zabot és a chiát.', 'Legalább 2 órára, de inkább egy éjszakára hűtőbe.', 'Málna rá. Igyál mellé egy pohár vizet, a chia sok folyadékot köt meg.'] },
  { id: 'r_sargaborso', n: 'Sárgaborsófőzelék tojással', por: 4, min: 50, meal: 'd', tags: ['vacsora', 'olcsó', 'magyaros', 'előre főzhető'], ing: [['sargaborso', 320], ['hagyma', 150], ['repa', 200], ['olaj', 15], ['tojas', 400], ['mustar', 15]],
    st: ['A beáztatott borsót a répával, babérral főzd puhára, kb. 40 perc.', 'Turmixold simára, így nem kell bele liszt.', 'Mustár, só, bors. Tetejére pirított hagyma és fejenként két főtt tojás.'] });
for (const r of RECIPES) if (recipeTotals(r).r >= 8) r.tags.push('rostdús');
function recipeTotals(r) {
  const t = { k: 0, p: 0, c: 0, f: 0, r: 0, g: 0 };
  for (const [id, g] of r.ing) { const f = FOOD_BY_ID[id]; for (const k of ['k', 'p', 'c', 'f', 'r']) t[k] += f[k] * g / 100; t.g += g; }
  for (const k in t) t[k] /= r.por; return t;
}

const SRC = {
  mifflin: ['Mérési hiba a képleteknél (J Am Diet Assoc, 2003)', 'https://pubmed.ncbi.nlm.nih.gov/12963943/'],
  guide: ['Amerikai elhízás-irányelv: deficit és kalóriaszintek', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5819889/table/T4'],
  prot: ['Fehérje fogyás közben sportolóknál (2018)', 'https://pubmed.ncbi.nlm.nih.gov/29182451/'],
  prot2: ['2,4 vagy 1,2 g/kg fehérje deficitben (2016)', 'https://pubmed.ncbi.nlm.nih.gov/26817506/'],
  sleep: ['Alvás és zsírvesztés diéta közben (2010)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2951287'],
  steps: ['Napi lépésszám és egészség (Lancet Public Health, 2025)', 'https://pubmed.ncbi.nlm.nih.gov/40713949/'],
  crea: ['Kreatin: kérdések és tévhitek (ISSN, 2021)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7871530'],
  crea2: ['Kreatin állásfoglalás (ISSN, 2017)', 'https://pubmed.ncbi.nlm.nih.gov/28615996/'],
  dvit: ['Magyar D-vitamin-konszenzus (Orvosi Hetilap, 2022)', 'https://real.mtak.hu/161597/'],
  tre: ['Időablakos evés kalóriadeficittel (NEJM, 2022)', 'https://pubmed.ncbi.nlm.nih.gov/35443107/'],
  tre2: ['16:8 kalóriaszámolás nélkül (JAMA Intern Med, 2020)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7522780'],
  meas: ['Körfogatok és testösszetétel', 'https://nutritionandmetabolism.biomedcentral.com/track/pdf/10.1186/1743-7075-5-24'],
  meas2: ['Mérési protokoll (NIHR Southampton)', 'https://www.uhs.nhs.uk/Media/Southampton-Clinical-Research/Procedures/BRCProcedures/Procedure-for-adult-circumference-measurements.pdf'],
  fib1: ['EFSA: napi 25 g rost a normál bélműködéshez', 'https://www.efsa.europa.eu/en/press/news/nda100326'],
  fib2: ['MDOSZ: élelmi rostban gazdag táplálkozás (2021)', 'https://mdosz.hu/hun/wp-content/uploads/2021/11/mdosz-taplalkozasi-akademia-hirlevel-2021-11-elelmirostok.pdf'],
  fib3: ['Európai rostajánlások összehasonlítása (Európai Bizottság)', 'https://knowledge4policy.ec.europa.eu/health-promotion-knowledge-gateway/dietary-fibre-recommendations-2_en'],
  ul: ['EFSA: vitaminok és ásványi anyagok felső határai', 'https://www.efsa.europa.eu/sites/default/files/2024-05/ul-summary-report.pdf'],
  b6: ['EFSA: a B6-vitamin felső határa (2023)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10189633'],
  uspstf: ['USPSTF: vitaminok és betegségmegelőzés (2022)', 'https://pubmed.ncbi.nlm.nih.gov/35727271/'],
  cent: ['Centrum Man összetétele (Haleon, gyártó)', 'https://www.haleonhealthpartner.com/hu-hu/wellness/brands/centrum/products/adult-men/'],
  cent2: ['Centrum Man teljes címke, mangánnal (mp.pl)', 'https://www.mp.pl/pacjent/leki/lek/89436,Centrum-Man-tabletki-powlekane'],
  dam: ['Damona D3-vitamin 2000 NE összetevői (Prevenció Patika)', 'https://prevenciopatika.hu/kezdolap/17157-damona-d3-vitamin-2000ne-tabletta.html'],
  cq: ['Ételek vitamintartalma: CIQUAL 2025 (ANSES)', 'https://ciqual.anses.fr/'],
  sr: ['Kiegészítő tápanyagadatok: USDA FoodData Central', 'https://fdc.nal.usda.gov/'],
  centw: ['Centrum Woman összetétele (Haleon, gyártó)', 'https://www.haleonhealthpartner.com/hu-hu/wellness/brands/centrum/products/adult-women/'],
  fe: ['EFSA: vasszükséglet nőknek és férfiaknak (2015)', 'https://www.efsa.europa.eu/en/efsajournal/pub/4254'],
  sexd: ['Férfiak és nők súlyzós edzése, metaanalízis (2020)', 'https://pubmed.ncbi.nlm.nih.gov/32218059/'],
  sexd2: ['Izomnövekedés nemenként, metaanalízis (PeerJ, 2025)', 'https://peerj.com/articles/19042'],
  cyc1: ['Testsúly és víz a ciklus alatt (2023)', 'https://pubmed.ncbi.nlm.nih.gov/37395124'],
  cyc2: ['Ciklus és teljesítmény, metaanalízis (2020)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7497427/'],
  reds: ['NOB-állásfoglalás a relatív energiahiányról (2023)', 'https://pubmed.ncbi.nlm.nih.gov/37752011/'],
  reds2: ['Alacsony energiaellátottság sportolónőknél', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9724109'],
  mome: ['Energiaigény várandósan és szoptatva (olasz és EFSA-értékek)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5084016'],
  watf: ['Folyadékajánlások Európában (Európai Bizottság)', 'https://knowledge4policy.ec.europa.eu/health-promotion-knowledge-gateway/defining-water-recommendations-3_en'],
  efsa: ['EFSA: tápanyag-referenciaértékek, A-vitamin és máj várandósan', 'https://www.efsa.europa.eu/topics/topic/dietary-reference-values'],
  mdoszn: ['MDOSZ: női egészség és várandósság (2020)', 'https://mdosz.hu/hun/wp-content/uploads/2020/03/taplalkozasi_akademia_hirlevel_2020_03_noi_egeszseg_es_varandossag.pdf'],
  old: ['Erő és izom 50 év fölött, metaanalízis (2021)', 'https://pubmed.ncbi.nlm.nih.gov/33332016'],
  bulk: ['Táplálkozás tömegelés alatt, áttekintés (2019)', 'https://pubmed.ncbi.nlm.nih.gov/31247944/'],
  prot3: ['2,5 vagy 0,9 g/kg fehérje súlyzózó nőknél (2018)', 'https://pubmed.ncbi.nlm.nih.gov/29405780/'],
  creaf: ['Kreatin a nők életszakaszaiban (Nutrients, 2021)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7998865'],
  mdosz: ['MDOSZ: A fogyás nem csak matek kérdése (2026)', 'https://mdosz.hu/hun/wp-content/uploads/2026/07/mdosz-taplalkozasi-akademia-hirlevel-2026-junius-a-fogyas-nemcsak-matek-kerdese-vegl.pdf']
};
/* Cikkek: t = szöveg, l = lista, k = kiemelt lényeg. A harmadik elem, ha van, a női változat. sex: csak annak a nemnek látszik. */
const ARTICLES = [
  { id: 'n_suly', sex: 'f', cat: 'Nőknek', n: 'Súlyzózás nőként: nem leszel tőle „túl izmos”', min: 3, b: [
    ['k', 'Emelj nehezet. Arányosan ugyanúgy épül az izmod, mint egy férfié, csak kisebb alapról indulsz.'],
    ['t', 'Egy tíz vizsgálatot összesítő elemzés nem talált érdemi különbséget az izomnövekedésben férfiak és nők között, felsőtestben pedig a nők arányosan többet erősödtek. Egy 2025-ös összesítés szerint a férfiak abszolút számban valamivel többet építenek, százalékban ugyanannyit.'],
    ['t', 'A látványosan nagy izomhoz évek kellenek, tudatos túlevéssel. Véletlenül nem történik meg.'],
    ['l', ['Heti 2–3 súlyzós edzés. Minden sorozatban az utolsó 1–3 ismétlés legyen nehéz.', 'Fenék és comb: csípőtolás, guggolás, román felhúzás, bolgár guggolás.', 'Húzz is: a lehúzás és az evezés adja a tartásodat.', 'Ha a 2,5 kg nagy ugrás, előbb ismétlést emelj, vagy keress 1 kg-os tárcsát.', 'A kardió jó a szívnek és a keretnek, de önmagában nem formál.']]], src: ['sexd', 'sexd2'] },
  { id: 'n_ciklus', sex: 'f', cat: 'Nőknek', n: 'Ciklus, mérleg, edzés', min: 2, act: ['Ciklusnapló megnyitása', 'cycle'], b: [
    ['k', 'A menstruáció körül a mérleg többet mutathat. Ez víz, nem zsír. A havi számokat hasonlítsd össze, ne a napiakat.'],
    ['t', 'Egy 42 nőt követő vizsgálatban a menstruáció alatt átlagosan fél kilóval volt magasabb a testsúly, és ezt a testben lévő plusz víz magyarázta. Van, akinél ennél több, és van, akinél semmi.'],
    ['l', ['Írd be a menstruáció első napját. Az app ezután jelzi a vizes napokat, és a havi újraszámolást nem ilyenkor végzi el.', 'Az edzéstervet nem kell a ciklushoz szabni: a teljesítmény az első napokban átlagosan csak elhanyagolhatóan gyengébb, és emberenként nagyon eltér.', 'Ha az első napokban rosszul vagy, végy vissza a súlyból. Ez nem kihagyás.', 'Édességet kívánsz előtte? Tervezd bele a keretbe, ne tiltsd meg.', 'Ha minden hónapban kidönt a fájdalom, vagy nagyon erős a vérzés, szólj nőgyógyásznak.']]], src: ['cyc1', 'cyc2'] },
  { id: 'n_vas', sex: 'f', cat: 'Nőknek', n: 'Vas: ebből neked több kell', min: 2, act: ['A mai vasbeviteled', 'micN|Fe'], b: [
    ['k', 'Napi 16 mg a célod, amíg menstruálsz. Férfiaknak és a változókor után 11 mg is elég.'],
    ['t', 'Aki keveset eszik, sokat edz vagy erősen vérzik, könnyen kifogy belőle. Fáradtság, sápadtság, légszomj a lépcsőn, gyengülő edzések: ezeket más is okozhatja, ezért a vérkép dönt, nem a tünet.'],
    ['l', ['Jól felszívódik: marha, sertés, pulyka, szardínia.', 'Növényi forrás: lencse, bab, zabpehely, tökmag, spenót. Egyél mellé paprikát vagy citromot, mert a C-vitamin segíti a felszívódást.', 'Kávét és teát ne az étkezéssel együtt igyál, hanem nagyjából egy órával utána.', 'Vastablettát csak vérvétel után, orvosi javaslatra szedj. A fölösleges vas árthat.', 'A Centrum Woman egy tablettája 10 mg vasat ad.']]], src: ['fe', 'centw'] },
  { id: 'n_kimarad', sex: 'f', cat: 'Nőknek', n: 'Ha elmarad a menstruációd', min: 2, b: [
    ['k', 'Ha fogyás vagy sok edzés mellett elmarad, az nem siker, hanem vészjelzés. Egyél többet, és ha három hónapig nem jön meg, menj orvoshoz.'],
    ['t', 'Ha az edzés után nem marad elég energia a testnek, visszaveszi a hormontermelést. Ezt a csont, az izom és az erő is megsínyli. A sportorvosi szakirodalom relatív energiahiánynak hívja.'],
    ['t', 'A gyakran használt határ napi 30 kcal a zsírmentes tömeg minden kilójára, az edzésre elégetett energián felül. Normál testsúlynál az app deficitben sem enged ez alá. Ez tájékoztató érték, nem éles határ: van, akinél előbb jön a baj.'],
    ['l', ['Először zárd ki a terhességet.', 'Emeld a keretet szinten tartásra, és hagyj ki egy-két edzést.', 'Ne böjtölj.', 'Ha félsz az evéstől, vagy büntetésből edzel, mondd el valakinek, akiben megbízol, és kérj segítséget orvostól.']]], src: ['reds', 'reds2'] },
  { id: 'n_baba', sex: 'f', cat: 'Nőknek', n: 'Várandósság és szoptatás: mit csinál másképp az app', min: 3, b: [
    ['k', 'Nincs deficit, nincs böjt, nincs havi újraszámolás. A számok tájékoztatnak, a gondozó orvosod és a védőnőd dönt.'],
    ['t', 'Az európai értékek szerint az első trimeszterben napi 70, a másodikban 260, a harmadikban 500 kcal többlet kell átlagosan. Kizárólagos szoptatásnál az első hat hónapban 500. Az app ezt adja hozzá a szinten tartásodhoz.'],
    ['l', ['Folsav: a hazai dietetikusok az étel mellé napi 400 µg-ot javasolnak kiegészítőből, már a fogantatás előtt.', 'Májat és májas készítményt kerülj, mert sok benne az A-vitamin, és a túl sok árthat a babának.', 'A Centrumban is van A-vitamin. Várandósan azt szedd, amit az orvosod ajánl.', 'Kreatin, zsírégető, edzés előtti por: most ne.', 'Folyadék: várandósan nagyjából 3 dl-rel, szoptatva 7 dl-rel több.', 'A mozgás a legtöbb várandósnak szabad és hasznos, de a mértékét az orvosoddal beszéld meg. Vérzés, szédülés, mellkasi fájdalom vagy fájdalmas összehúzódás esetén hagyd abba, és hívd az orvosod.', 'Szülés után edzést és fogyást csak orvosi engedéllyel kezdj.']]], src: ['mome', 'watf', 'efsa', 'mdoszn'] },
  { id: 'n_valtozo', sex: 'f', cat: 'Nőknek', n: 'Változókor: izom, fehérje, csont', min: 2, b: [
    ['k', 'Ötven fölött a súlyzó fontosabb, mint valaha. Az izom és az erő ilyenkor is fejlődik.'],
    ['t', 'Egy összesítés szerint ugyanazon az edzésterven az 50 év feletti nők alsótestben arányosan többet erősödtek, mint a férfiak, az izmuk pedig arányosan ugyanannyit nőtt.'],
    ['l', ['Heti 2–3 súlyzós edzés: guggolás vagy lábtolás, húzás, nyomás.', 'Minden főétkezésben legyen 25–35 g fehérje.', 'Kalcium: tejtermék, mák, szardínia, kelkáposzta. D-vitamin októbertől márciusig.', 'Vasból a menstruáció megszűnése után kevesebb kell, napi 11 mg.', 'Ha csontritkulásod van, vagy régóta nem mozogtál, gyógytornásszal kezdd.']]], src: ['old', 'fe', 'dvit'] },
  { id: 'deficit', cat: 'Deficit', n: 'Mekkora deficit az, ami még nem viszi az izmot', min: 3, b: [
    ['k', 'Napi 300–600 kcal hiány, heti 0,5–1% testsúlycsökkenés. Ennél gyorsabban már izommal fizetsz.', 'Napi 300–500 kcal hiány, heti 0,4–0,8% testsúlycsökkenés. Ennél gyorsabban már izommal fizetsz.'],
    ['t', 'A fogyáshoz tartósan kevesebbet kell enned, mint amennyit elégetsz. Az irányelvek 500–750 kcal napi hiányt vagy férfiaknál 1500–1800 kcal körüli keretet említenek, testsúlyhoz igazítva. Aki súlyzózik és dolgozik mellette, annak a kisebb hiány a jobb üzlet: marad erő az edzésre, és tovább bírja.', 'A fogyáshoz tartósan kevesebbet kell enned, mint amennyit elégetsz. Az irányelvek 500–750 kcal napi hiányt vagy nőknél 1200–1500 kcal körüli keretet említenek, testsúlyhoz igazítva. Neked egy kisebb testhez jóval kevesebb hiány is elég: 300–400 kcal már jó tempó. Aki súlyzózik és dolgozik mellette, annak ez a jobb üzlet, mert marad erő az edzésre.'],
    ['l', ['Ha két hétig nem mozdul a heti átlagsúlyod, nem a deficit „romlott el”, hanem nincs deficit.', 'Ha heti 1% fölött fogysz és esik a fekvenyomásod, egyél többet.', 'Ha az első héten 2 kilót fogysz, az nagyrészt víz.'], ['Ha négy hét alatt, egy teljes ciklust összevetve sem mozdul a súlyod, nem a deficit „romlott el”, hanem nincs deficit.', 'Ha heti 1% fölött fogysz és gyengülnek az edzéseid, egyél többet.', 'Ha elmarad a menstruációd, azonnal emeld a keretet.', 'Ha az első héten másfél kilót fogysz, az nagyrészt víz.']],
    ['t', 'Az app a kezdő értéket képletből becsüli. Ezek a képletek az emberek nagyjából ötödénél több mint 10%-ot tévednek, ezért az app négyhetente a saját súlyodból, centijeidből és naplódból újraszámolja a keretet.']], src: ['guide', 'mifflin', 'mdosz'] },
  { id: 'recomp', cat: 'Deficit', n: 'Lehet egyszerre fogyni és erősödni?', min: 3, b: [
    ['k', 'Igen, ha van miből fogyni, kemény az edzés és magas a fehérje. Lassabb, de a tükörben ez látszik a legjobban.'],
    ['t', 'Egy négyhetes vizsgálatban fiatal férfiak nagy deficitben, kemény edzés mellett ettek 1,2 vagy 2,4 g/kg fehérjét. A magasabb fehérjéjű csoport több zsírt adott le, és izomban is jobban jött ki.', 'Egy nyolchetes vizsgálatban 17 súlyzózó nő evett napi 2,5 vagy 0,9 g/kg fehérjét. A magas fehérjéjű csoport zsírmentes tömege 2,1 kg-mal nőtt, és közben zsírt is adott le, a másiké 0,6 kg-mal nőtt. Kis létszám, de az irány egyértelmű.'],
    ['l', ['A mérleg ilyenkor félrevezet: a derék és a nadrág többet mond.', 'Az erő a mércéd. Ha a súlyok nem esnek, az izom marad.', 'Ne akarj egyszerre deficitet, új edzéstervet és maratont.']],
    ['t', 'Minél tovább edzel és minél kevesebb a zsírod, annál lassabb ez a folyamat. Akkor érdemes külön szakaszra bontani a fogyást és az építkezést.']], src: ['prot2', 'prot'], srcf: ['prot3', 'prot'] },
  { id: 'plato', cat: 'Deficit', n: 'Megállt a súly: mit csinálj sorrendben', min: 3, b: [
    ['k', 'Először a naplódat ellenőrizd, ne a kalóriát vágd.'],
    ['l', ['Várj 14 napot. Só, stressz, kemény edzés és rossz alvás 1–2 kiló vizet is visszatarthat.', 'Mérd le egy hétig grammra az olajat, a sajtot, a magvakat és a szószokat. Itt szokott elveszni a deficit.', 'Számold be a hétvégét. Öt jó nap és két elengedett nap átlaga simán szinten tartás.', 'Nézd meg a lépéseidet: diéta alatt észrevétlenül kevesebbet mozgunk.', 'Csak ezután: −100–150 kcal vagy +2000 lépés. Az egyik, nem mindkettő.'], ['Várj egy teljes ciklust, és ugyanazt a napját hasonlítsd össze az előzővel. A menstruáció, a só, a stressz és a rossz alvás 1–2 kiló vizet is visszatarthat.', 'Mérd le egy hétig grammra az olajat, a sajtot, a magvakat és a szószokat. Kis keretnél egy evőkanál olaj is a napi hiányod harmada.', 'Számold be a hétvégét. Öt jó nap és két elengedett nap átlaga simán szinten tartás.', 'Nézd meg a lépéseidet: diéta alatt észrevétlenül kevesebbet mozgunk.', 'Csak ezután: −100 kcal vagy +2000 lépés. Az egyik, nem mindkettő.']],
    ['t', 'Ha 10–12 hete vagy deficitben, és nyűgös, erőtlen, éhes vagy, tarts 1–2 hét szinten tartást. Ez nem kudarc, hanem karbantartás.']], src: ['mdosz'] },
  { id: 'tomeg', cat: 'Tömegelés', n: 'Tömegelés: mennyi többlet kell', min: 2, b: [
    ['k', 'Kis többlet elég: heti 0,25–0,5% testsúlygyarapodás. Ennél gyorsabban már főleg zsír jön.', 'Kis többlet elég: nagyjából napi 150–250 kcal. Egy 60 kilós nőnél ez hetente 15–30 deka. Ennél gyorsabban már főleg zsír jön.'],
    ['t', 'Egy szakmai áttekintés kezdő és középhaladó testépítőknek 10–20% többletet, heti 0,25–0,5% súlygyarapodást és 1,6–2,2 g/kg fehérjét ajánl. Az app óvatosan, 8%-kal indul, és havonta a saját adataidból igazít.'],
    ['l', ['Többlet edzés nélkül csak zsír. Heti legalább két, inkább három súlyzós edzés kell hozzá.', 'Ha négy hét alatt nem mozdul a súly, az app emeli a keretet. Ha túl gyors, visszaveszi.', 'A derék lassan nőhet. Ha gyorsabban nő, mint a kar és a comb, sok a többlet.', 'Nehezen eszel eleget? Turmix, tej, mogyoróvaj, magvak, olaj a salátára.', 'Néhány hónap építés után tarts pár hét szinten tartást.']]], src: ['bulk'] },
  { id: 'feherje', cat: 'Makrók', n: 'Fehérje: mennyi és miből', min: 3, b: [
    ['k', 'Fogyás közben, edzés mellett 1,6–2,4 g testsúlykilónként. Nagyobb túlsúlynál korrigált súllyal számolva.'],
    ['t', 'A zsírszövetnek nem kell fehérje, ezért az app nem a teljes testsúlyodból számol, hanem egy magasságodhoz igazított értékből. Így nem kell értelmetlenül sok húst enned.'],
    ['l', ['Oszd el 3–5 étkezésre, alkalmanként 30–45 g.', 'Olcsó források: csirkemell és csirkecomb, sovány túró, tojás, tonhal, lencse, bab, darált pulyka.', 'A fehérjepor kényelmi étel, nem csodaszer. Akkor vedd elő, ha kajából nem jön ki.', 'Vesebetegségnél ne emeld a fehérjét orvos nélkül.'], ['Oszd el 3–4 étkezésre, alkalmanként 25–35 g.', 'Olcsó források: csirkemell és csirkecomb, sovány túró, tojás, tonhal, lencse, bab, darált pulyka.', 'A fehérjepor kényelmi étel, nem csodaszer. Akkor vedd elő, ha kajából nem jön ki.', 'Vesebetegségnél ne emeld a fehérjét orvos nélkül.']]], src: ['prot', 'prot2'] },
  { id: 'chzsir', cat: 'Makrók', n: 'Szénhidrát és zsír: melyik mire való', min: 2, b: [
    ['k', 'A fehérje fix, a zsírnak van alja, a maradék szénhidrát. A szénhidrát viszi az edzést.'],
    ['l', ['A zsírt ne vidd testsúlykilónként nagyjából 0,6 g alá: kell a hormonokhoz és a zsírban oldódó vitaminokhoz.', 'Edzésnapon több szénhidrátot kapsz, pihenőnapon kevesebbet. A heti összeg ugyanannyi.', 'Edzés előtt 2–3 órával egy rendes étkezés, utána 1–2 órán belül egy fehérjés. Ennél finomabb időzítés neked nem hoz semmit.', 'Napi 30–40 g rost: zöldség, hüvelyes, zab. Ettől leszel jóllakott.']]], src: ['prot'] },
  { id: 'rost', cat: 'Makrók', n: 'Rost: mennyi kell, és miből szerezd meg', min: 3, act: ['Rostgazdag ételek listája', 'fiber'], b: [
    ['k', 'A te célod a kalóriakeretedhez igazítva napi 30–40 g. Lassan emeld, hetente 5 grammal, és igyál mellé.', 'A te célod a kalóriakeretedhez igazítva napi 25–35 g. Lassan emeld, hetente 5 grammal, és igyál mellé.'],
    ['t', 'Az európai hatóság 25 grammot tart elégnek a normál bélműködéshez, és efölött lát további egészségi előnyt. A magyar dietetikusok 30–45 grammot ajánlanak, a legtöbb ember ennek a felét-harmadát eszi meg.'],
    ['t', 'Diétában ez a legolcsóbb fegyver az éhség ellen: nagy a tányér, kevés a kalória, és lassabban ürül a gyomrod.'],
    ['l', ['Reggel: zab és bogyós gyümölcs, 8–10 g.', 'Ebéd: a köret felét cseréld lencsére, babra vagy csicseriborsóra, 7–12 g.', 'Vacsora: 200–300 g zöldség és teljes kiőrlésű kenyér, 7–9 g.', 'Nassolásra: alma, körte, egy marék mandula, 3–5 g.']],
    ['l', ['Ha egyik napról a másikra duplázod, puffadsz. Innen jön az „én ezt nem bírom”.', 'Edzés előtt 2 órával már ne egyél nagy adag babot vagy káposztát.', '45–50 g fölé nem érdemes menni.', 'Gyógyszert ne nagyon rostos étkezéssel együtt vegyél be. Bélbetegség, bélszűkület vagy friss hasi műtét után a rostot orvossal egyeztesd.']],
    ['t', 'A csomagolásokon a rost feltüntetése nem kötelező. Ha egy terméknél hiányzik, az app nullának veszi, így a valós beviteled magasabb lehet.']], src: ['fib1', 'fib2', 'fib3'] },
  { id: 'bojt', cat: 'Étkezés', n: '16:8 böjt: eszköz, nem varázslat', min: 2, act: ['Böjt és étkezések beállítása', 'eatSet'], b: [
    ['k', 'Ugyanannyi kalóriával nem fogysz tőle többet. Akkor jó, ha könnyebb tőle betartani a keretet.'],
    ['t', 'Egy éves vizsgálatban a kalóriadeficit mellé tett időablak nem hozott érdemben nagyobb fogyást a sima deficitnél. Kalóriaszámolás nélkül a 16:8 a kontrollcsoporthoz képest sem adott kimutatható előnyt.'],
    ['l', ['Előnye neked: kevesebb étkezés, kevesebb döntés egy munkanapon.', 'Hátránya: két étkezésbe nehezebb beletenni a fehérjét.', 'Ha edzés közben szédülsz tőle, hagyd el.', 'Cukorbetegség, vércukor- vagy vérnyomáscsökkentő mellett csak orvossal.'], ['Előnye neked: kevesebb étkezés, kevesebb döntés egy munkanapon.', 'Hátránya: két étkezésbe nehezebb beletenni a fehérjét.', 'Kezdd 12–13 órával. Ha rendszertelenné válik vagy elmarad a menstruációd, hagyd abba, és egyél többet.', 'Várandósan és szoptatva ne böjtölj.', 'Cukorbetegség, vércukor- vagy vérnyomáscsökkentő mellett csak orvossal.']],
    ['t', 'Az app 16 óráig mér. Hosszabb böjtöt szándékosan nem tettem bele: izmot és edzést veszítesz vele.']], src: ['tre', 'tre2'] },
  { id: 'olcso', cat: 'Étkezés', n: 'Olcsó, laktató, sok fehérje: bevásárlólista', min: 2, b: [
    ['k', 'Tíz alapanyagból kijön a hét. A pénz nem a csirkén megy el, hanem a pékségben és a rendelésen.'],
    ['l', ['Csirkecomb filé és csirkemell nagy kiszerelésben, porciózva fagyasztva', 'Sovány túró, natúr joghurt, tojás', 'Zabpehely, rizs, durumtészta, burgonya', 'Lencse és bab, szárazon vagy konzervben', 'Fagyasztott brokkoli, zöldbab, mexikói keverék: tápanyagban nem rosszabb a frissnél', 'Tonhalkonzerv, passzáta, savanyú káposzta']],
    ['t', 'Vasárnap 90 perc: egy tepsi vagy airfryer csirke, egy fazék rizs, egy adag chili. Ez a hétköznapi ebédek nagy része. Főtt ételt egy órán belül hűts le, 3 napnál tovább ne tarts hűtőben, a többit fagyaszd.']], src: [] },
  { id: 'hetvege', cat: 'Étkezés', n: 'Hétvége, alkohol, családi ebéd', min: 2, b: [
    ['k', 'Nem kell tökéletes hétvége. Olyan kell, ami nem törli el az ötnapi munkát.'],
    ['l', ['Tedd el előre: péntekig napi 100 kcal-lal kevesebb, szombaton ott a mozgástér.', 'Vendégségben először a hús és a zöldség, utána a köret, egy szelet süti belefér.', 'Fél liter sör 200 kcal körül van, és mellé szoktál enni. A sört is írd be.', 'Egy elcsúszott étkezés után a következő étkezés a szokásos. Ne éhezz másnap: abból lesz a következő zabálás.']]], src: [] },
  { id: 'progresszio', cat: 'Edzés', n: 'Erősödni deficitben: a dupla progresszió', min: 3, b: [
    ['k', 'Előbb ismétlést emelj, aztán súlyt. Aki nem írja fel, az nem fejlődik, csak elfárad.'],
    ['t', 'Válassz egy tartományt, például 6–8 ismétlést. 90 kg-mal 8, 7, 6 volt? A cél legközelebb 8, 8, 7. Ha mindhárom sorozat megvan nyolccal, jöhet a 92,5 kg, és kezded elölről.', 'Válassz egy tartományt, például 8–10 ismétlést. 40 kg-mal 10, 9, 8 volt? A cél legközelebb 10, 10, 9. Ha mindhárom sorozat megvan tízzel, jöhet a 42,5 kg. Kis súlynál ez nagy ugrás: ott menj el előbb 12-ig, vagy keress 1 kg-os tárcsát.'],
    ['l', ['A sorozatok nagy részét 1–3 ismétléssel a teljes kifulladás előtt hagyd abba.', 'Izomcsoportonként heti 8–15 kemény sorozat deficitben bőven elég.', 'Nagy gyakorlatok között 2–3 perc pihenő, kicsiknél 1–1,5.', 'Deficitben az is siker, ha tartod a súlyokat.', '6–8 hetente egy könnyebb hét: fele sorozat, ugyanaz a súly.']],
    ['t', 'Éles ízületi fájdalomnál állj meg. Ha egy hét pihenő után is ott van, menj el vele orvoshoz vagy gyógytornászhoz.']], src: [] },
  { id: 'kettlebell', cat: 'Edzés', n: 'Kettlebell a kondi mellé: láb és has otthon', min: 3, b: [
    ['k', 'A swing csípőből megy, nem karból. Ha a derekadat érzed, állj meg, és a csípőhajlítást gyakorold súly nélkül.'],
    ['l', ['Goblet guggolás 4 × 8–12: mélyre, egyenes háttal.', 'Kétkezes swing 5 × 15: robbanékony csípő, a kar csak kötél.', 'Hátralépő kitörés 3 × 8 lábanként.', 'Egylábas román felhúzás 3 × 8 lábanként, falnál is jó.', 'Has: orosz csavarás, plank, hollow hold.']],
    ['t', 'Hova tedd: kondi hétfőn, szerdán, pénteken, kettlebell kedden vagy szombaton. Nehéz lábnap előtt ne swingelj sokat. Ha egy súly 15 tiszta ismétléssel könnyű, lassíts, állj meg alul, vagy vegyél nehezebbet.']], src: [] },
  { id: 'lepes', cat: 'Mozgás', n: 'Lépésszám irodai munka mellett', min: 2, b: [
    ['k', 'Napi 7000 lépésnél már megvan az egészségügyi haszon nagy része. Fogyáshoz a 8–10 ezer ad kényelmes ráhagyást.'],
    ['t', 'Egy 2025-ös nagy összesítés szerint napi 7000 lépésnél már lényegesen alacsonyabb volt a halálozás, mint 2000-nél, és efölött a legtöbb haszon már csak lassan nőtt.'],
    ['l', ['10 perc séta ebéd után: kb. 1000 lépés, és a délutáni kómát is viszi.', 'Telefonálni csak állva vagy járkálva.', 'Parkolj messzebb, szállj le egy megállóval előbb.', 'Óránként állj fel, tedd hozzá a vízivást.']]], src: ['steps'] },
  { id: 'alvas', cat: 'Regeneráció', n: 'Alvás: az ingyen teljesítményfokozó', min: 2, b: [
    ['k', 'Ugyanabból a diétából kevesebb zsír megy le, ha keveset alszol.'],
    ['t', 'Egy kis, de szigorú vizsgálatban ugyanazon a diétán 8,5 óra ágyban töltött idő mellett 1,4 kg, 5,5 óra mellett csak 0,6 kg zsír ment le két hét alatt. A különbséget izomból és egyéb zsírmentes tömegből fizették meg, és éhesebbek is voltak.'],
    ['l', ['A célod 7–8 óra, hétvégén is nagyjából ugyanakkor.', 'Utolsó kávé 14 óra körül.', 'Vizsgaidőszakban inkább hagyj ki egy edzést, mint két óra alvást.', 'A telefon ne az ágyban töltsön.']]], src: ['sleep'] },
  { id: 'kreatin', cat: 'Kiegészítők', n: 'Kreatin: 3–5 g naponta, minden nap', min: 2, b: [
    ['k', 'Kreatin-monohidrát, napi 3–5 g, bármikor. Nem kell feltöltés, nem kell kúra.'],
    ['l', ['Az első hetekben 1–2 kilót is feljöhet a mérleg: ez víz az izomban, nem zsír.', 'Egészséges embereknél az ajánlott adagban jól tolerált és biztonságosnak tartott.', 'Vesebetegség vagy vesére ható gyógyszer esetén előbb orvos.', 'Vérvételnél szólj, hogy szeded: megemelheti a kreatininszintet.', 'Az olcsó monohidrát ugyanaz, mint a drága „speciális” forma.'], ['Neked is működik: egy áttekintés szerint a nőknél is javítja az erőt és az edzésteljesítményt, a változókor után súlyzózás mellett az izmot is segítheti.', 'Az első hetekben feljöhet a mérleg: ez víz az izomban, nem zsír.', 'Várandósan és szoptatva csak orvosi javaslatra.', 'Vesebetegség vagy vesére ható gyógyszer esetén előbb orvos.', 'Vérvételnél szólj, hogy szeded: megemelheti a kreatininszintet.', 'Az olcsó monohidrát ugyanaz, mint a drága „speciális” forma.']]], src: ['crea', 'crea2'], srcf: ['creaf', 'crea'] },
  { id: 'vitamin', cat: 'Kiegészítők', n: 'Vitaminok: mi kell tényleg', min: 2, act: ['A multivitamin és a D3 részletei', 'pack'], b: [
    ['k', 'Októbertől márciusig D-vitamin, napi 2000 NE. A többit a tányérról.'],
    ['l', ['A magyar orvosi konszenzus felnőtteknek a napfényszegény hónapokra napi 2000 NE D-vitamint javasol.', 'Multivitamin deficitben belefér biztosítéknak, de nem váltja ki a zöldséget. Több készítménynél add össze az adagokat: a cink, a B6 és az E-vitamin könnyen a felső határ fölé megy. A Centrum Man azért jó választás, mert csak 5 mg cink van benne, és az étkezésből is jön átlagosan 13 mg.', 'Omega-3: heti két halétkezés kiváltja.', 'Zsírégető, BCAA, tesztoszteronfokozó: hagyd a boltban.', 'Ha rendszeresen szedsz gyógyszert, a patikusnak mutasd meg a listát.'], ['A magyar orvosi konszenzus felnőtteknek a napfényszegény hónapokra napi 2000 NE D-vitamint javasol.', 'Multivitamin kis keretnél jó biztosíték, de nem váltja ki a zöldséget. A Centrum Woman 10 mg vasat és 300 µg folsavat ad, cinkből csak 5 mg-ot, így étellel együtt is a határok alatt maradsz.', 'Ha babát terveztek, a folsavat már előtte kezdd el, és terhesvitaminról kérdezd az orvosod.', 'Omega-3: heti két halétkezés kiváltja.', 'Zsírégető, BCAA, méregtelenítő tea: hagyd a boltban.', 'Ha rendszeresen szedsz gyógyszert, a patikusnak mutasd meg a listát.']]], src: ['dvit'], srcf: ['dvit', 'centw', 'mdoszn'] },
  { id: 'viz', cat: 'Kiegészítők', n: 'Mennyi vizet igyál', min: 1, b: [
    ['k', 'Az app 2–3,5 liter közötti célt ad a testméretedhez. A vizeleted színe a jobb műszer: halványsárga legyen.', 'Az app nagyjából 1,5–2,5 liter közötti célt ad a testméretedhez, várandósan és szoptatva többet. A vizeleted színe a jobb műszer: halványsárga legyen.'],
    ['l', ['Edzésnapon óránként nagyjából fél literrel több.', 'Kávé, tea, zéró üdítő is számít.', 'Ne önts magadba egyszerre litereket, oszd el.', 'Szív- vagy vesebetegségnél az orvosod mondja meg a mennyiséget.']]], src: [], srcf: ['watf'] },
  { id: 'meres', cat: 'Mérés', n: 'Mit mérj, hol és hogyan', min: 3, b: [
    ['k', 'Fogyáshoz a derék és a has a legfontosabb. Izomhoz a kar, a mell, a váll és a comb.', 'Fogyáshoz a derék, a has és a csípő a legfontosabb. Tömegelésnél a csípő, a comb és a kar.'],
    ['t', 'Hetente egyszer, ugyanazon a reggelen, mosdó után, evés előtt. A szalag vízszintes, feszül, de nem vág be. Kilégzés végén olvasd le, kétszer mérj, és az átlagot írd be.'],
    ['l', ['Derék és csípő: ezek követik legszorosabban a zsírt.', 'Kar, comb, vádli, mell, váll: ezek az izom jelei.', 'Nyak: a testzsírbecsléshez kell.', 'Mindig ugyanazt az oldalt mérd, izommunka előtt, nem utána.'], ['Derék: a legkarcsúbb ponton, a bordáid és a köldököd között. A női testzsírképlet ezzel számol, a csípővel és a nyakkal együtt.', 'Has: külön, a köldöknél. Ez a hasi zsír jele.', 'Csípő és comb: fogyásnál csökken, tömegelésnél az izommal együtt nő.', 'A mell mérete a zsírral együtt változik, ezért csak követem, nem értékelem.', 'A ciklus miatt a has is ingadozhat egy-két centit. A négyhetes változást nézd.']],
    ['t', 'Heti fél centi ingadozás mérési hiba. A négyhetes irányt nézd. A mérőszalagos testzsír 3–4 százalékponttal is tévedhet, a változása többet ér, mint maga a szám.']], src: ['meas', 'meas2'] },
  { id: 'zsufolt', cat: 'Rendszer', n: 'Munka és egyetem mellett: a minimumterv', min: 3, b: [
    ['k', 'A zsúfolt hét nem szünet, hanem kisebb terv. A nulla az egyetlen rossz válasz.'],
    ['t', 'Kapcsold be a „Terhelt időszak” módot a beállításokban. A deficit szinten tartás közelébe megy, és három dolgod marad.'],
    ['l', ['Fehérje: minden étkezésben legyen egy tenyérnyi.', 'Heti 2 edzés, akár a 10 perces kettlebell.', '6 óránál több alvás.']],
    ['t', 'Aki vizsgaidőszakban szinten tart, az februárban onnan folytatja, ahol abbahagyta. Aki elengedi, az márciusban kezdi újra a nulláról.']], src: [] }
];

/* 2026. december 29-én ellenőrizve: mind elérhető és magyar nyelvű csatornáé. */
const VIDEOS = [
  ['Fogyás és étkezés', [
    ['4b-bhcK5vus', 'Tóth Bálint dietetikus: hogyan fogyj egészségesen', 'Bazu Interviews', '1:30:49'],
    ['HsCouWy7Ugc', 'Táplálkozási tévhitek, Szabó Adrienn dietetikus', 'Friderikusz Podcast', '1:21:06'],
    ['_0kuHO1HQFQ', 'Mit tegyünk, ha megáll a fogyás?', 'Nemcsak saláta', '26:28'],
    ['9HzKJveZkrw', 'Fehérje izomépítéshez és fogyáshoz', 'Ádám Tátrai - Modern Fitness', '12:54']]],
  ['Fogyás és erősödés együtt', [
    ['9TDRznlIqrU', 'Zsírégetés és izomépítés egyszerre', 'Ádám Tátrai - Modern Fitness', '10:42'],
    ['1Y2LIUbmKZM', 'Így fogyj le és növelj izmot egyszerre', 'Három Harmad', '15:16'],
    ['x5Y2vbi1z8k', 'Mennyire fontos az alvás az izomnövekedéshez?', 'Tari Ádám Pro-Physique', '9:38'],
    ['tZUdS3grvjU', 'A kreatin hat előnye', 'Három Harmad', '11:13']]],
  ['Technika', [
    ['WCB8Zs6TT1E', 'Fekvenyomás alapok Molnár Petivel', 'Shop.Builder.hu', '5:32'],
    ['RXi_jORtg38', 'Nem fejlődik a fekvenyomás?', 'Valentin Torma', '5:44'],
    ['LaTkh8zZnKs', 'Kettlebell swing négy gyakorlattal', 'Domonkos Dávid', '4:09'],
    ['7XXrIaMV4OI', 'Kettlebell swing hibák és javításuk', 'Domonkos Dávid', '2:19'],
    ['qwDnygx1EX8', 'A 6 legjobb kettlebell gyakorlat', 'Domonkos Dávid', '3:10'],
    ['0N_x0A5Htj0', 'Kezdőbarát kettlebell edzés otthon', 'Domonkos Dávid', '14:32']]],
  ['Főzés', [
    ['38mFiShLpow', 'Gyors, olcsó fehérjedús ételek egész hétre', 'Johnny V', '10:26'],
    ['8ES7ipUniW0', 'Magas fehérjetartalmú ebéd előre főzve', 'ZsomBisztró', '4:37'],
    ['21gUTvkznB8', '3 gyors, magas fehérjés recept', 'Valentin Torma', '5:04'],
    ['BxcwM3IXs0s', 'Diétás airfryer csirkemell bulgurral', 'Kilók fogságában', '5:29'],
    ['f8RUBVF9mR4', 'Húsiskola: csirkemell airfryerben', 'Mindmegette.hu', '4:18']]],
  ['Motiváció', [
    ['iNn-VH5Lx58', 'Motiváció, nézd meg minden reggel', 'ssbosa', '12:41'],
    ['AnmjES-rRuE', 'Rövid motivációs videó', 'Delta Power', '2:00'],
    ['5f8GR_tVPiI', 'Nincs lehetetlen: nulláról a sikerig', 'Sportaholic', '5:41'],
    ['m7phF4VZUlU', 'Edzés motiváció: kezdd el!', 'Calisthenics & Weight Training Hungary', '1:45']]]
];

/* Csak visszakereshető, régi szerzők. A fordítás saját. */
const QUOTES = [
  ['Aki belekezdett, félig már kész is van.', 'Horatius, Levelek I. 2.'],
  ['A csepp kivájja a követ.', 'Ovidius, Levelek Pontusból IV. 10.'],
  ['Nem azért nem merünk, mert nehéz. Azért nehéz, mert nem merünk.', 'Seneca, 104. levél'],
  ['Amíg halogatunk, elszalad az élet.', 'Seneca, 1. levél'],
  ['Ne vitázz tovább arról, milyen a jó ember. Légy az.', 'Marcus Aurelius, Elmélkedések X. 16.'],
  ['Ami az utat elállja, abból lesz az út.', 'Marcus Aurelius, Elmélkedések V. 20.'],
  ['Minden szokást a hozzá illő tett erősít: a járást a járás, a futást a futás.', 'Epiktétosz, Beszélgetések II. 18.'],
  ['Van, ami rajtunk múlik, és van, ami nem.', 'Epiktétosz, Kézikönyvecske 1.'],
  ['Az ezer mérföldes út egyetlen lépéssel kezdődik.', 'Lao-ce, Tao te king 64.'],
  ['Képesek rá, mert elhiszik, hogy képesek.', 'Vergilius, Aeneis V.'],
  ['Hass, alkoss, gyarapíts.', 'Kölcsey Ferenc, Huszt (1831)'],
  ['Mondottam, ember: küzdj és bízva bízzál!', 'Madách Imre, Az ember tragédiája (1861)']
];
const STORIES = [
  { n: 'Tíz perc, januárban', tf: ['Réka nappal könyvelt, este vizsgára tanult. Januárban négy vizsgája volt, és a konditerem negyven percre volt oda, negyvenre vissza. Az első héten ki is hagyta mindet. „Majd februárban, rendesen.”', 'A második héten a nappali sarkába tette a kettlebellt, pont oda, ahol a töltőért nyúlt. Tíz perc lett belőle a kávé lefőzése alatt. Csúnya, pizsamás tíz perc. Másnap megint.', 'Februárban visszament a terembe. Ugyanaz a súly volt a rúdon, mint karácsony előtt. A többiek újrakezdték. Ő folytatta.'], t: ['Bence nappal könyvelt, este vizsgára tanult. Januárban négy vizsgája volt, és a konditerem negyven percre volt oda, negyvenre vissza. Az első héten ki is hagyta mindet. „Majd februárban, rendesen.”', 'A második héten a nappali sarkába tette a kettlebellt, pont oda, ahol a töltőért nyúlt. Tíz perc lett belőle a kávé lefőzése alatt. Csúnya, gyűrött pólós tíz perc. Másnap megint.', 'Februárban visszament a terembe. Ugyanaz a súly volt a rúdon, mint karácsony előtt. A többiek újrakezdték. Ő folytatta.'] },
  { n: 'A mérleg, amelyik hazudott', tf: ['Három hétig ugyanaz a szám. Kata a negyedik hétfőn majdnem leszámolt mindennel, és rendelt egy nagy pizzát.', 'Amíg várt, elővette a mérőszalagot, inkább dühből. A derék négy centivel kevesebb volt, mint karácsonykor. Aztán ránézett a naptárra: másnapra várta a menstruációját. A szám, amire haragudott, jórészt víz volt.', 'A pizzát megette. Beírta. Egy hét múlva megint ráállt a mérlegre, és nem kellett hozzá semmit csinálnia, csak kivárnia.'], t: ['Három hétig ugyanaz a szám. Gergő a negyedik hétfőn majdnem leszámolt mindennel, és rendelt egy nagy pizzát.', 'Amíg várt, elővette a mérőszalagot, inkább dühből. A derék négy centivel kevesebb volt, mint karácsonykor. A nadrágszíj is egy lyukkal beljebb járt, csak nem vette észre, mert a számot figyelte.', 'A pizzát megette. Beírta. Másnap pedig ment tovább, mert most már tudta, melyik műszer mér jól.'] },
  { n: 'A szombat, ami majdnem hétfő lett', t: ['Reggel lángos a piacon, délben rántott hús az anyósnál, este sör. Dóra lefekvés előtt azt gondolta: ennek a hétnek annyi, hétfőn újrakezdem.', 'Aztán összeadta. Ezerkétszáz kalóriával ment a keret fölé. A hét többi napján összesen kétezer-ötszázzal volt alatta. Még mindig pluszban volt, vagyis mínuszban.', 'Vasárnap reggel rántottát evett zöldséggel. Nem büntetésből, csak mert vasárnap volt, és a vasárnap nem hétfő.'] },
  { n: 'Az üres rúd', tf: ['Az edző egy üres rudat tett Anna elé. „Ettől nem leszek túl izmos?” „Ettől félni olyan, mint jogosítvány előtt attól, hogy véletlenül Forma–1-es leszel.” Anna elnevette magát, és megcsinálta háromszor nyolccal.', 'Hetente egy-két kilót tettek rá. Volt hét, amikor semmit. Volt, amikor visszavettek. Másfél év múlva hatvan kiló volt a rúdon, és Anna meg sem tudta mondani, melyik nap lett erős.', 'Pont ez a lényeg. Egyik nap sem volt az a nap.'], t: ['Az edző egy üres rudat tett Marci elé. „Húsz kiló? Ezt a lányom is felveszi.” Marci elvörösödött, de megcsinálta háromszor nyolccal.', 'Hetente két és fél kilót tettek rá. Volt hét, amikor semmit. Volt, amikor visszavettek. Másfél év múlva száz kiló volt a rúdon, és Marci meg sem tudta mondani, melyik nap lett erős.', 'Pont ez a lényeg. Egyik nap sem volt az a nap.'] }
];
const STUCK = [
  { id: 'time', n: 'Nincs időm, munka és egyetem van', h: 'Akkor ma a kicsi terv jön.', t: 'Egy óra szabadidő nem fog magától megjelenni. Tíz perc viszont van. A nulla és a tíz perc között nagyobb a különbség, mint a tíz perc és az egy óra között.', act: [['Indítom a 10 perces kettlebellt', 'wk:t_kb10'], ['Bekapcsolom a terhelt időszakot', 'busy']], art: 'zsufolt' },
  { id: 'scale', n: 'Nem mozdul a mérleg', h: 'A mérleg egy műszer a sok közül.', t: 'Két hétnél rövidebb megállás zaj: só, víz, izomláz. Nézd meg a derekadat. Ha az is áll, akkor a naplóban van a hiba, nem az anyagcserédben.', tf: 'Egy teljes ciklusnál rövidebb megállás zaj: só, víz, izomláz, menstruáció. Nézd meg a derekadat, és hasonlítsd a mostani súlyodat az egy hónappal ezelőttihez. Ha az is áll, akkor a naplóban van a hiba, nem az anyagcserédben.', act: [['Megnézem a centiket', 'tab:test']], art: 'plato' },
  { id: 'slip', n: 'Elcsúsztam evéssel', h: 'Egy nap nem ront el semmit. A feladás igen.', t: 'Írd be, amit ettél, becsülve is jó. A következő étkezés legyen a szokásos. Ne éhezz holnap, és ne büntesd magad plusz edzéssel: abból lesz a következő elcsúszás.', act: [['Beírom a mait', 'tab:etel']], art: 'hetvege' },
  { id: 'tired', n: 'Fáradt vagyok, nincs kedvem edzeni', h: 'Kedv nem kell hozzá, csak cipő.', t: 'Alkudj: bemelegítés és az első gyakorlat. Ha utána is menni akarsz, mehetsz, és az is edzés volt. Ha viszont öt óránál kevesebbet aludtál vagy beteg vagy, ma az alvás az edzés. Ha hetek óta semmihez sincs kedved, nem csak az edzéshez, beszélj róla orvossal vagy valakivel, akiben megbízol.', act: [['Csak az első gyakorlat', 'tab:edzes']], art: 'alvas' },
  { id: 'doubt', n: 'Kételkedem, hogy megéri', h: 'Nézd a saját számaidat, ne az érzésedet.', t: 'Az érzés napról napra változik. Amit eddig megcsináltál, az nem.', act: [['Megnézem, honnan indultam', 'tab:test']], art: 'recomp' },
  { id: 'hungry', n: 'Állandóan éhes vagyok', h: 'Az éhség jelzés, nem jellemhiba.', t: 'Négy dolgot nézz meg: megvan-e a fehérje, van-e naponta fél kiló zöldség, aludtál-e hét órát, és nem túl nagy-e a deficit. Ha szédülsz, remegsz, gyengülsz, ne tűrd: emeld a keretet, és ha nem múlik, menj orvoshoz.', act: [['Kisebb deficitet állítok be', 'plan']], art: 'deficit' }
];
if (typeof module !== 'undefined') module.exports = { RECIPES, ARTICLES, VIDEOS, QUOTES, STORIES, STUCK };
