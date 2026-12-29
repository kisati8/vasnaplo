/* Alapétel-lista. Értékek 100 g-ra (italnál 100 ml-re), kerekített átlagok.
   Sor: azonosító|név|kcal|fehérje|szénhidrát|zsír|rost|adagok|csoport
   A csomagolt termékeknél mindig a címke az igaz, ezért vonalkóddal vagy kézzel felülírható. */
const FOOD_ROWS = `
csirkemell|Csirkemell (nyers)|110|23.1|0|1.6|0|1 szelet:120,1 egész:200|Hús
csirkemell_s|Csirkemell (sült, grillezett)|165|31|0|3.6|0|1 szelet:90,1 adag:150|Hús
csirkecomb|Csirkecomb filé, bőr nélkül (nyers)|121|19.7|0|4.1|0|1 db:110|Hús
csirkecomb_s|Csirkecomb bőrrel (sült)|232|26|0|13.8|0|1 egész comb:180|Hús
csirkeszarny_s|Csirkeszárny (sült)|290|26.9|0|19.5|0|1 db:35|Hús
csirkemaj|Csirkemáj (nyers)|119|16.9|0.7|4.8|0|1 adag:150|Hús
pulykamell|Pulykamell (nyers)|114|23.7|0.1|1.5|0|1 szelet:120|Hús
daralt_pulyka|Darált pulyka (nyers)|148|19.7|0|7.7|0|1 adag:150|Hús
daralt_sertes|Darált sertés, 20% zsír (nyers)|263|16.9|0|21.2|0|1 adag:150|Hús
daralt_marha|Darált marha, 10% zsír (nyers)|176|20|0|10.5|0|1 adag:150|Hús
marhalabszar|Marhalábszár (nyers)|128|21.7|0|4.3|0|1 adag:180|Hús
hatszin|Marha hátszín (nyers)|150|21|0|7.2|0|1 szelet:220|Hús
karaj|Sertéskaraj (nyers)|143|21|0|6.4|0|1 szelet:120|Hús
tarja|Sertéstarja (nyers)|186|17.4|0|12.9|0|1 szelet:140|Hús
szuz|Sertésszűz (nyers)|109|21|0|2.6|0|1 adag:150|Hús
sertescomb|Sertéscomb (nyers)|136|20.5|0|5.8|0|1 adag:150|Hús
oldalas|Oldalas (nyers)|277|15.5|0|23.6|0|1 adag:250|Hús
rantott_csirke|Rántott csirkemell|230|20|12|11.2|0.6|1 szelet:130|Hús
rantott_sertes|Rántott sertésszelet|272|19|13|16|0.7|1 szelet:130|Hús
kacsacomb_s|Kacsacomb bőrrel (sült)|217|26.8|0|11.8|0|1 db:180|Hús
sonka|Főtt sonka|110|18|1.5|3.5|0|1 szelet:20|Felvágott
pulykasonka|Pulykamell sonka|95|18|2|1.6|0|1 szelet:15|Felvágott
csirkesonka|Csirkemell sonka|98|19|1.5|1.8|0|1 szelet:15|Felvágott
parizsi|Párizsi|230|11|3|19.4|0|1 szelet:20|Felvágott
virsli|Virsli|271|12|2|24|0|1 pár:90,1 db:45|Felvágott
szalami|Téliszalámi|480|24|1|42.2|0|1 szelet:6|Felvágott
kolbasz|Száraz kolbász|448|22|2|39|0|1 szelet:6,10 cm:60|Felvágott
szalonna|Füstölt szalonna|700|8|0|74|0|1 szelet:20|Felvágott
bacon|Bacon (nyers)|321|14|1|29|0|1 szelet:15|Felvágott
majkrem|Májkrém|300|11|3|27|0|1 kis doboz:65|Felvágott
tonhal|Tonhal konzerv, sós lében (lecsepegtetve)|110|25|0|1.1|0|1 konzerv:130|Hal
tonhal_o|Tonhal konzerv, olajban (lecsepegtetve)|190|26|0|9.5|0|1 konzerv:130|Hal
lazac|Lazac (nyers)|205|20|0|13.6|0|1 szelet:150|Hal
tokehal|Tőkehal (nyers)|80|17.8|0|0.8|0|1 adag:150|Hal
hekk|Hekk (nyers)|80|17.5|0|1.1|0|1 adag:200|Hal
hekk_s|Sült hekk (panírozott)|212|15|13|11|0.5|1 adag:200|Hal
ponty|Ponty (nyers)|124|17.8|0|5.8|0|1 szelet:180|Hal
makrela|Füstölt makréla|302|19|0|25|0|1 filé:120|Hal
szardinia|Szardínia olajban (lecsepegtetve)|205|24.6|0|11.8|0|1 doboz:90|Hal
halrudacska|Halrudacska|202|13|18|8.5|1|1 db:28|Hal
garnela|Garnélarák (nyers)|85|20|0|0.6|0|1 adag:125|Hal
tojas|Tojás|141|12.6|0.7|9.7|0|1 db M:50,1 db L:57|Tojás
tojasfeherje|Tojásfehérje|49|10.9|0.7|0.2|0|1 db:33|Tojás
tojassargaja|Tojássárgája|320|15.9|3.6|26.8|0|1 db:17|Tojás
tej15|Tej 1,5%|46|3.3|4.7|1.5|0|1 pohár:200,1 bögre:250|Tejtermék
tej28|Tej 2,8%|57|3.2|4.7|2.8|0|1 pohár:200,1 bögre:250|Tejtermék
joghurt|Natúr joghurt 3%|62|3.5|4.7|3.2|0|1 kis pohár:150|Tejtermék
gorog|Görög joghurt 10%|120|3.4|3.9|10.1|0|1 kis pohár:150|Tejtermék
skyr|Skyr natúr|62|11|4|0.2|0|1 pohár:150,1 nagy pohár:450|Tejtermék
kefir|Kefir|58|3.3|4|3.2|0|1 pohár:150|Tejtermék
turo|Tehéntúró, félzsíros|117|14.4|3.5|5|0|1 doboz:250,fél doboz:125|Tejtermék
turo_sov|Tehéntúró, sovány|71|13.5|3.5|0.3|0|1 doboz:250,fél doboz:125|Tejtermék
turo_zs|Rögös túró, zsíros|164|13|3.3|11|0|1 doboz:250|Tejtermék
cottage|Cottage cheese|98|11.5|3|4.5|0|1 doboz:180|Tejtermék
tejfol12|Tejföl 12%|135|2.9|3.8|12|0|1 evőkanál:25,1 kis pohár:175|Tejtermék
tejfol20|Tejföl 20%|205|2.6|3.6|20|0|1 evőkanál:25,1 kis pohár:175|Tejtermék
trappista|Trappista sajt|357|25|0.1|28.5|0|1 szelet:20|Tejtermék
mozzarella|Mozzarella|251|18.5|1.5|19|0|1 golyó:125|Tejtermék
mozzarella_l|Mozzarella light|167|20|1.5|9|0|1 golyó:125|Tejtermék
gouda|Gouda|355|25|2.2|27.4|0|1 szelet:20|Tejtermék
parmezan|Parmezán|401|33|3.2|28.5|0|1 evőkanál:7|Tejtermék
feta|Feta|264|14.2|3.9|21.3|0|1 adag:50|Tejtermék
kremsajt|Krémsajt natúr|231|6|3.5|21.5|0|1 evőkanál:20|Tejtermék
kremsajt_l|Krémsajt light|151|8|5|11|0|1 evőkanál:20|Tejtermék
vaj|Vaj|738|0.7|0.7|81.5|0|1 kenyérre:8,1 evőkanál:14|Tejtermék
fozotejszin|Főzőtejszín 20%|201|2.7|3.8|19.5|0|1 kis doboz:200,1 evőkanál:15|Tejtermék
turorudi|Túró Rudi (natúr, átlag)|385|11.5|33|23|0.5|1 db:30,1 óriás:51|Tejtermék
tejberizs|Tejberizs|119|3.3|19.5|3|0.2|1 pohár:200|Tejtermék
proteinpuding|Protein puding (átlag)|78|10|6|1.5|0.3|1 pohár:200|Tejtermék
rizs|Rizs, fehér (nyers)|352|7|79|0.7|1|1 adag:70|Köret
rizs_f|Rizs, fehér (főtt)|126|2.7|28|0.3|0.4|1 adag:180|Köret
barnarizs|Barna rizs (nyers)|364|7.5|76|2.8|2.5|1 adag:70|Köret
barnarizs_f|Barna rizs (főtt)|125|2.7|25.6|1|1.6|1 adag:180|Köret
teszta|Durumtészta (nyers)|354|12.5|71|1.5|3|1 adag:80|Köret
teszta_f|Durumtészta (főtt)|159|5.8|31|0.9|1.8|1 adag:200|Köret
teszta_tk|Teljes kiőrlésű tészta (nyers)|340|13.5|62|2.5|8|1 adag:80|Köret
teszta_tojas|Tojásos száraztészta (nyers)|368|13|70|3.5|2.5|1 adag:80|Köret
burgonya|Burgonya (nyers)|75|2|15.5|0.1|2.2|1 közepes:150|Köret
burgonya_f|Főtt burgonya|83|1.7|18|0.1|1.8|1 adag:250|Köret
burgonya_s|Sült burgonya, sütőben vagy airfryerben|147|2.8|25|3.5|2.5|1 adag:250|Köret
puree|Krumplipüré|111|2|16|4|1.5|1 adag:250|Köret
hasab|Hasábburgonya (olajban sült)|320|3.4|41|15|3.8|1 adag:150|Köret
edesburgonya|Édesburgonya (nyers)|82|1.6|17|0.1|3|1 közepes:200|Köret
bulgur|Bulgur (száraz)|342|12|64|1.5|12|1 adag:70|Köret
kuszkusz|Kuszkusz (száraz)|351|12.5|70|1.2|5|1 adag:70|Köret
koles|Köles (száraz)|364|11|69|4|4|1 adag:70|Köret
hajdina|Hajdina (száraz)|349|12.5|65|3.2|5|1 adag:70|Köret
quinoa|Quinoa (száraz)|352|14|57|6|7|1 adag:70|Köret
zabpehely|Zabpehely|373|13.5|59|7|10|1 adag:60,1 evőkanál:8|Gabona
muzli|Müzli (cukros)|400|9|65|10|7|1 adag:60|Gabona
kukoricapehely|Kukoricapehely|380|7.5|84|0.9|3|1 adag:40|Gabona
puffasztott|Puffasztott rizs|392|8|82|2.8|3.4|1 db:9|Gabona
kukorica|Kukorica konzerv|85|2.9|14.5|1.2|2.5|fél konzerv:140,1 evőkanál:20|Köret
liszt|Búzaliszt|349|10|73|1.2|3|1 evőkanál:12|Gabona
liszt_tk|Teljes kiőrlésű liszt|336|12.5|62|2|10|1 evőkanál:12|Gabona
dara|Búzadara|348|11|72|1|3.5|1 evőkanál:13|Gabona
morzsa|Zsemlemorzsa|369|11.5|73|2.5|4|1 evőkanál:10|Gabona
kenyer|Fehér kenyér|253|8|51|1.3|2.7|1 szelet:40|Pékáru
kenyer_fb|Félbarna kenyér|245|8.3|48|1.3|4|1 szelet:40|Pékáru
kenyer_tk|Teljes kiőrlésű kenyér|234|9|41|2.2|7|1 szelet:40|Pékáru
kenyer_rozs|Rozskenyér|229|7|44|1.3|6.5|1 szelet:40|Pékáru
toast|Toastkenyér|269|8.2|49|3.8|2.8|1 szelet:25|Pékáru
zsemle|Zsemle|275|9|55|1.5|2.7|1 db:54|Pékáru
kifli|Kifli|286|9|55|2.8|2.6|1 db:42|Pékáru
zsemle_tk|Teljes kiőrlésű zsemle|250|9.5|44|2.5|6.5|1 db:60|Pékáru
tortilla|Tortilla lap|310|8.2|51|7.5|3|1 db:60|Pékáru
pita|Pita|272|9|55|1.2|2.5|1 db:80|Pékáru
abonett|Extrudált kenyér|364|11|72|2|7|1 db:6|Pékáru
pogacsa|Tepertős pogácsa|404|8|38|24|2|1 db:50|Pékáru
kakaoscsiga|Kakaós csiga|400|7.5|52|17.5|2.5|1 db:90|Pékáru
croissant|Croissant|406|8|45|21|2.5|1 db:55|Pékáru
langos|Sajtos-tejfölös lángos|299|8|30|16|1.5|1 db:300|Készétel
lencse|Lencse (száraz)|333|24.5|50|1.4|11|1 adag:70|Hüvelyes
lencse_f|Lencse (főtt vagy konzerv)|117|9|16|0.4|7|1 adag:200|Hüvelyes
csicseriborso|Csicseriborsó konzerv|123|7|15.5|2.5|5.5|fél konzerv:120,1 konzerv:240|Hüvelyes
vorosbab|Vörösbab konzerv|105|7.5|14|0.6|6.5|fél konzerv:120,1 konzerv:240|Hüvelyes
feherbab|Fehérbab konzerv|95|6.5|13|0.5|6|fél konzerv:120,1 konzerv:240|Hüvelyes
zoldborso|Zöldborsó (fagyasztott)|76|5.4|10|0.5|5|1 adag:150|Hüvelyes
sargaborso|Sárgaborsó (száraz)|333|23|50|1.5|13|1 adag:70|Hüvelyes
tofu|Tofu natúr|127|13|1.5|7.5|1|fél csomag:100|Hüvelyes
humusz|Humusz|241|7.5|11|17.5|5|1 evőkanál:25|Hüvelyes
szojagranulatum|Szójagranulátum (száraz)|330|50|21|1.5|16|1 adag:40|Hüvelyes
paradicsom|Paradicsom|19|0.9|2.9|0.2|1.2|1 közepes:120|Zöldség
uborka|Kígyóuborka|13|0.7|2|0.1|0.5|fél db:150|Zöldség
paprika|Paprika (TV)|22|1|3.2|0.3|1.7|1 db:90|Zöldség
kaliforniai|Kaliforniai paprika|29|1|4.6|0.3|2|1 db:160|Zöldség
hagyma|Vöröshagyma|38|1.1|7.5|0.1|1.7|1 közepes:100|Zöldség
fokhagyma|Fokhagyma|152|6.4|30|0.5|2|1 gerezd:4|Zöldség
repa|Sárgarépa|38|0.9|7|0.2|2.8|1 db:90|Zöldség
brokkoli|Brokkoli|32|2.8|3|0.4|2.6|1 adag:200|Zöldség
karfiol|Karfiol|25|1.9|2.8|0.3|2|1 adag:200|Zöldség
cukkini|Cukkini|17|1.2|2|0.3|1|1 közepes:250|Zöldség
padlizsan|Padlizsán|23|1|2.9|0.2|3|1 db:300|Zöldség
spenot|Spenót|25|2.9|1.4|0.4|2.2|1 adag:150|Zöldség
salata|Fejes saláta|15|1.3|1.5|0.2|1.3|1 adag:80|Zöldség
kaposzta|Fejes káposzta|25|1.3|3.5|0.1|2.5|1 adag:150|Zöldség
savanyukaposzta|Savanyú káposzta|16|0.9|1.5|0.1|2.5|1 adag:150|Zöldség
gomba|Csiperkegomba|26|3.1|2.3|0.3|1|1 adag:150|Zöldség
zoldbab|Zöldbab|29|1.8|3.7|0.2|2.9|1 adag:200|Zöldség
cekla|Cékla|40|1.6|6.8|0.2|2.8|1 adag:150|Zöldség
retek|Retek|14|0.7|1.8|0.1|1.6|1 csomó:150|Zöldség
csemegeuborka|Csemegeuborka|20|0.8|3.3|0.2|1|1 db:30|Zöldség
mexikoi|Mexikói zöldségkeverék (fagyasztott)|68|3.2|10.5|0.7|3.5|fél zacskó:225|Zöldség
suritett|Sűrített paradicsom|92|4.5|15.5|0.4|4|1 evőkanál:20|Zöldség
passzata|Paradicsompasszáta|31|1.4|5.2|0.2|1.5|1 adag:150|Zöldség
avokado|Avokádó|161|2|1.8|14.7|6.7|fél db:70,1 db:140|Zöldség
olajbogyo|Olajbogyó|148|1|0.8|15|3|5 db:20|Zöldség
alma|Alma|53|0.3|11.4|0.2|2.4|1 közepes:180|Gyümölcs
banan|Banán|93|1.1|20.2|0.3|2.6|1 közepes:120|Gyümölcs
narancs|Narancs|47|0.9|9.4|0.1|2.4|1 közepes:180|Gyümölcs
mandarin|Mandarin|55|0.8|11.5|0.3|1.8|1 db:75|Gyümölcs
korte|Körte|57|0.4|12.1|0.1|3.1|1 közepes:170|Gyümölcs
szolo|Szőlő|74|0.7|17|0.2|0.9|1 marék:100|Gyümölcs
eper|Eper|32|0.7|5.7|0.3|2|1 marék:120|Gyümölcs
malna|Málna|45|1.2|5.4|0.6|6.5|1 marék:80|Gyümölcs
afonya|Áfonya|58|0.7|12|0.3|2.4|1 marék:80|Gyümölcs
oszibarack|Őszibarack|41|0.9|8|0.3|1.5|1 közepes:150|Gyümölcs
szilva|Szilva|48|0.7|10|0.3|1.4|1 db:60|Gyümölcs
dinnye|Görögdinnye|33|0.6|7.2|0.2|0.4|1 szelet:300|Gyümölcs
meggy|Meggy|52|1|10.5|0.3|1.6|1 marék:100|Gyümölcs
kivi|Kivi|61|1.1|11.7|0.5|3|1 db:75|Gyümölcs
ananasz|Ananász|52|0.5|11.7|0.1|1.4|1 adag:150|Gyümölcs
erdeigy|Fagyasztott erdei gyümölcs|45|1|7.5|0.4|3.5|1 adag:100|Gyümölcs
mazsola|Mazsola|303|3|70|0.5|4|1 evőkanál:12|Gyümölcs
datolya|Datolya|288|2.3|65|0.3|8|1 db:8|Gyümölcs
olaj|Napraforgóolaj|900|0|0|100|0|1 evőkanál:10,1 teáskanál:4|Zsiradék
olivaolaj|Olívaolaj|900|0|0|100|0|1 evőkanál:10,1 teáskanál:4|Zsiradék
zsir|Sertészsír|899|0|0|99.9|0|1 evőkanál:15|Zsiradék
dio|Dió|686|15|7|65|6.5|1 marék:30|Mag
mandula|Mandula|595|21|7|51|12|1 marék:30|Mag
mogyoro|Földimogyoró, sós|614|26|11|50|8|1 marék:30|Mag
kesu|Kesudió|584|18|27|44|4|1 marék:30|Mag
mogyorovaj|Mogyoróvaj|616|25|13|50|7|1 evőkanál:16|Mag
napraforgomag|Napraforgómag|609|21|12|51|9|1 marék:30|Mag
tokmag|Tökmag|593|30|5|49|6|1 marék:30|Mag
chia|Chia mag|433|17|4.5|31|34|1 evőkanál:12|Mag
lenmag|Lenmag|520|19|3|42|27|1 evőkanál:10|Mag
cukor|Cukor|400|0|100|0|0|1 teáskanál:5,1 kockacukor:4|Édesség
mez|Méz|326|0.4|81|0|0|1 evőkanál:20,1 teáskanál:8|Édesség
lekvar|Lekvár|236|0.4|58|0.1|1|1 evőkanál:20|Édesség
etcsoki|Étcsokoládé 70%|583|8|36|43|10|1 sor:20,1 tábla:100|Édesség
tejcsoki|Tejcsokoládé|541|7.5|57|31|2|1 sor:17,1 tábla:100|Édesség
gumicukor|Gumicukor|338|6|78|0.2|0|1 marék:30|Édesség
keksz|Háztartási keksz|432|7.5|72|12|3|1 db:8|Édesség
fagylalt|Vaníliás jégkrém|200|3.5|24|10|0|1 gombóc:50|Édesség
mogyorokrem|Mogyorókrém (kakaós)|534|6|57.5|31|0|1 evőkanál:20|Édesség
proteinszelet|Proteinszelet (átlag)|374|33|32|11.5|5|1 db:55|Édesség
chips|Burgonyachips|542|6|53|33|4.5|1 kis zacskó:60,1 marék:20|Édesség
popcorn|Vajas popcorn|481|9|50|25|10|1 zacskó:90|Édesség
ropi|Ropi|393|10|76|4.5|4|1 marék:25|Édesség
whey|Tejsavófehérje-koncentrátum|399|76|8|7|0|1 adag:30|Fehérjepor
whey_iso|Tejsavófehérje-izolátum|369|87|2.5|1.2|0|1 adag:30|Fehérjepor
kazein|Kazein fehérjepor|363|80|5|2.5|0|1 adag:30|Fehérjepor
tejtojas|Tej-tojás fehérjepor|376|78|7|4|0|1 adag:30|Fehérjepor
vegan_por|Növényi fehérjepor|392|75|7|6|5|1 adag:30|Fehérjepor
kola|Kóla|42|0|10.5|0|0|1 pohár:250,1 doboz:330|Ital
kola_zero|Zéró kóla|0|0|0|0|0|1 pohár:250,1 doboz:330|Ital
narancsle|Narancslé 100%|44|0.7|10|0.1|0|1 pohár:200|Ital
almale|Almalé 100%|46|0.1|11.2|0.1|0|1 pohár:200|Ital
energiaital|Energiaital|45|0|11.2|0|0|1 kis doboz:250,1 nagy doboz:500|Ital
sor|Világos sör*|43|0.4|3.3|0|0|1 korsó:500,1 pohár:300|Ital
bor|Száraz bor*|75|0.1|1|0|0|1 dl:100,2 dl:200|Ital
palinka|Pálinka 40%*|225|0|0|0|0|4 cl:40|Ital
kave|Feketekávé|2|0.1|0.3|0|0|1 csésze:40,1 bögre:200|Ital
tejeskave|Tejeskávé (1,5% tej)|40|2.9|4.1|1.3|0|1 bögre:250|Ital
ketchup|Ketchup|103|1.3|24|0.2|0.8|1 evőkanál:17|Szósz
mustar|Mustár|80|4.5|5|4|3|1 evőkanál:15|Szósz
majonez|Majonéz|689|1|2.5|75|0|1 evőkanál:15|Szósz
majonez_l|Majonéz light|268|0.5|8|26|0|1 evőkanál:15|Szósz
szojaszosz|Szójaszósz|57|8|6|0.1|0|1 evőkanál:15|Szósz
bbq|BBQ szósz|147|0.9|35|0.3|0.5|1 evőkanál:18|Szósz
pesto|Zöld pesto|453|5|6|45|2|1 evőkanál:15|Szósz
gulyasleves|Gulyásleves|67|5|5|2.8|0.9|1 tányér:400|Készétel
husleves|Húsleves hússal, tésztával|46|3.8|3.8|1.6|0.4|1 tányér:400|Készétel
bableves|Csülkös bableves|97|6.5|7.5|4|2.5|1 tányér:400|Készétel
porkolt|Sertéspörkölt|155|15|2.5|9.3|0.5|1 adag:250|Készétel
paprikascsirke|Paprikás csirke|126|13|3|6.8|0.4|1 adag:250|Készétel
nokedli|Nokedli|169|6|30|2.5|1.3|1 adag:200|Készétel
toltottkaposzta|Töltött káposzta|116|6.5|6|7|1.6|1 adag:400|Készétel
toltottpaprika|Töltött paprika|95|5|8|4.5|1|1 adag:400|Készétel
rakottkrumpli|Rakott krumpli|167|6.5|11|10.5|1.1|1 adag:350|Készétel
lecso|Lecsó kolbásszal, tojással|88|3.8|4|6|1.2|1 adag:350|Készétel
rizseshus|Rizses hús|140|8.5|14.5|5.2|0.7|1 adag:350|Készétel
bolognai|Bolognai spagetti|141|7.5|16|5|1.2|1 adag:400|Készétel
paprikaskrumpli|Paprikás krumpli kolbásszal|95|2.9|9.5|4.8|1.2|1 adag:400|Készétel
turoscsusza|Túrós csusza|241|11|24|11|1|1 adag:300|Készétel
makosteszta|Mákos tészta|294|8|46|8|3|1 adag:250|Készétel
borsofozelek|Zöldborsófőzelék|78|3.3|9|2.6|2.5|1 adag:350|Készétel
tokfozelek|Tökfőzelék|56|1.2|6|2.8|0.8|1 adag:350|Készétel
lencsefozelek|Lencsefőzelék|98|5.5|12|2.5|3|1 adag:350|Készétel
fasirt|Fasírt|241|15|10|15.5|0.6|1 db:70|Készétel
pizza|Pizza margherita|251|10.5|31|9|2|1 szelet:110,1 egész:380|Készétel
pizza_sonka|Sonkás pizza|246|11.5|28|9.3|1.9|1 szelet:115,1 egész:420|Készétel
hamburger|Sajtburger|262|13|27|11|1.5|1 db:115|Készétel
gyrostal|Gyrostál (csirke, krumpli, szósz)|192|9.5|13|11|1.4|1 adag:550|Készétel
gyrospita|Gyros pitában|215|10.5|19|10.5|1.3|1 db:350|Készétel
hotdog|Hot dog|256|9|25|13|1.3|1 db:170|Készétel
palacsinta|Palacsinta (üres)|199|6.5|26|7.5|0.8|1 db:50|Készétel
palacsinta_l|Palacsinta lekvárral|214|4.9|34|6.3|1|1 db:70|Készétel
melegszendvics|Melegszendvics|265|12.5|26|12|1.5|1 db:90|Készétel
korozott|Kőrözött|194|11|3.5|15|0.5|1 adag:60|Készétel
hortobagyi|Hortobágyi palacsinta|166|9|12|9|0.6|1 db:180|Készétel
brassoi|Brassói|196|12|12|10.8|1.3|1 adag:350|Készétel
cezar|Cézár saláta csirkével|138|11|5|8|1.1|1 adag:350|Készétel
rantottsajt|Rántott sajt|340|16|18|22.5|1|1 adag:150|Készétel
szendvics|Sonkás-sajtos szendvics|236|12|26|9|1.7|1 db:160|Készétel
`;
const FOODS = FOOD_ROWS.trim().split('\n').map(r => {
  const [id, n, k, p, c, f, r2, por, cat] = r.split('|');
  return { id, n: n.replace('*', ''), k: +k, p: +p, c: +c, f: +f, r: +r2, cat, alk: n.includes('*'),
    por: por.split(',').filter(Boolean).map(x => { const i = x.lastIndexOf(':'); return [x.slice(0, i), +x.slice(i + 1)]; }) };
});
const FOOD_BY_ID = Object.fromEntries(FOODS.map(f => [f.id, f]));
if (typeof module !== 'undefined') module.exports = { FOODS, FOOD_BY_ID };
