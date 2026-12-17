# Odkud pocházejí čísla v rozšířeném atlasu

Kód [src/extras.js](src/extras.js) přidává 21 měsíců, pět trpasličích planet, čtyři planetky, dvě komety a těleso Kuiperova pásu Arrokoth. [Medailony a zajímavosti](ENTRY_SOURCES.md) mají samostatný soupis pramenů. Původních devět těles popisuje [DATA.md](DATA.md).

## Co se dopočítává

Pro těleso s průměrem D v km a gravitačním parametrem GM v km³/s² vychází hmotnost v kg jako GM × 10⁹ / G a zrychlení v m/s² jako 1000 GM / (D/2)². Použitá hodnota G = 6,67430 × 10⁻¹¹ m³ kg⁻¹ s⁻² pochází z [NIST, CODATA](https://physics.nist.gov/cgi-bin/cuu/Value?bg). Hmotnosti jsou zaokrouhlené na dvě až čtyři platné číslice, zrychlení nejvýše na tři. Pokud známe přímo hmotnost, přepočte se nejprve opačným postupem na GM.

Objem je πD³/6, hustota je hmotnost v kg dělená objemem v km³ a následně 10¹² pro převod na g/cm³. Únikovou rychlost ukazuje atlas pro izolovanou kouli bez rotace. Platí v = √(2 G M / R), při výpočtu v SI je R = 500 D. U nepravidelných těles a těsných dvojic jde o hrubé srovnání. Údaje z různých měření mohou vést k jiné hustotě než ta, kterou uvádí konkrétní studie. Pro Bennu má [samostatný experiment](BENNU.md) přesnější vstupní GM před zaokrouhlením a započítává pohyb plošiny.

Barvy, osvětlení, úvodní natočení a rychlost otáčení v atlasu jsou ilustrativní. Počet číslic ve zdrojových datech nepopisuje přesnost modelu. Je-li hmotnost či perioda v kódu `null`, související položky jsou skryté.

## Měsíce

Každý řádek určuje objekt kódem NAIF. Tři prameny mají odlišné role.

- [JPL, Planetary Satellite Physical Parameters](https://ssd.jpl.nasa.gov/sats/phys_par/) dodává střední poloměr R a gravitační parametr GM. Průměr je dvojnásobek R.
- [JPL, Planetary Satellite Mean Elements](https://ssd.jpl.nasa.gov/sats/elem/) dodává sloupec a v km, tedy velkou poloosu kolem mateřského tělesa. Čas světla v sekundách počítáme jako a / 299792,458 podle [JPL Astrodynamic Parameters](https://ssd.jpl.nasa.gov/astro_par.html). Pro vzdálenost celé soustavy od Slunce se bere hodnota mateřské planety.
- [NASA/JPL NAIF, PCK00011](https://naif.jpl.nasa.gov/pub/naif/generic_kernels/pck/pck00011.tpc) dodává druhý koeficient W₁ v každém záznamu `BODY<číslo>_PM`. Pracujeme s vázanou rotací a jako odhad doby oběhu vůči hvězdám v pozemských dnech používáme 360 / |W₁|. Například u Io dostaneme 1,769138 dne. Sloupec P ve středních elementech JPL uvádí u Io 1,762732 dne. Tyto hodnoty se nesmějí přiřazovat téže veličině bez kontroly referenčního směru. Model zanedbává librace, precesi pólu i časové změny rychlosti rotace.

Znaménko W₁ platí v konvenci souboru NAIF. V rozhraní bereme u měsíců za kladný směr otáčení mateřského tělesa. Z tohoto výběru obíhá opačně [Triton](https://science.nasa.gov/neptune/moons/triton/). Hodiny rotace jsou 24násobkem uvedené periody ve dnech.

| Těleso | NAIF | R (km) | GM (km³/s²) | a (km) | W₁ (°/d) | Odhad periody (d) |
|---|---:|---:|---:|---:|---:|---:|
| Měsíc | 301 | 1737,4 | 4902,800 | 384400 | 13,17635815 | 27,321662 |
| Phobos | 401 | 11,08 | 0,0007087 | 9375 | 1128,84475928 | 0,31891 |
| Deimos | 402 | 6,2 | 0,0000962 | 23457 | 285,16188899 | 1,262441 |
| Io | 501 | 1821,49 | 5959,91547 | 421800 | 203,4889538 | 1,769138 |
| Europa | 502 | 1560,8 | 3202,71210 | 671100 | 101,3747235 | 3,551181 |
| Ganymed | 503 | 2631,2 | 9887,83275 | 1070400 | 50,3176081 | 7,154553 |
| Callisto | 504 | 2410,3 | 7179,28340 | 1882700 | 21,5710715 | 16,689018 |
| Mimas | 601 | 198,2 | 2,50349 | 186000 | 381,9945550 | 0,942422 |
| Enceladus | 602 | 252,1 | 7,21037 | 238400 | 262,7318996 | 1,370218 |
| Tethys | 603 | 531,1 | 41,21353 | 295000 | 190,6979085 | 1,887803 |
| Dione | 604 | 561,4 | 73,11607 | 377700 | 131,5349316 | 2,736916 |
| Rhea | 605 | 763,5 | 153,94175 | 527200 | 79,6900478 | 4,517503 |
| Titan | 606 | 2574,76 | 8978,13710 | 1221900 | 22,5769768 | 15,945448 |
| Iapetus | 608 | 734,3 | 120,51511 | 3561700 | 4,5379572 | 79,33085 |
| Miranda | 705 | 235,8 | 4,3 | 129846 | -254,6906892 | 1,413479 |
| Ariel | 701 | 578,9 | 83,5 | 190929 | -142,8356681 | 2,520379 |
| Umbriel | 702 | 584,7 | 85,1 | 265986 | -86,8688923 | 4,144176 |
| Titania | 703 | 788,9 | 226,9 | 436298 | -41,3514316 | 8,705865 |
| Oberon | 704 | 761,4 | 205,3 | 583511 | -26,7394932 | 13,463232 |
| Triton | 801 | 1352,6 | 1428,49546 | 354800 | -61,2572637 | 5,876854 |
| Charon | 901 | 606,0 | 106,1 | 19600 | 56,3625225 | 6,387223 |

[Moon Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html) dává úhel osy k normále dráhy Měsíce 6,68°. Teplotní poznámky se týkají konkrétních podmínek. [NASA o Měsíci](https://science.nasa.gov/moon/facts/) uvádí 127 °C při plném osvitu, [NASA o Titanu](https://science.nasa.gov/saturn/moons/titan/facts/) −179 °C na povrchu a [NASA o Tritonu](https://science.nasa.gov/neptune/moons/triton/) −235 °C při průletu Voyageru 2 v roce 1989.

## Malá tělesa a trpasličí planety

Odkazy v tabulce vedou do [Small-Body Database JPL](https://ssd-api.jpl.nasa.gov/doc/sbdb.html). Sloupce a a P jsou zaokrouhlené `orbit.elements.a` a `per` pro konkrétní řešení a epochu v juliánských dnech TDB. Odkaz může po aktualizaci vrátit novější řešení. Zejména u komet se skutečné intervaly mezi návraty mohou lišit. D, GM a T vycházejí z polí `diameter`, `GM` a `rot_per` v `phys_par`. U komet jde o jádro. JPL označuje `rot_per` jako synodickou periodu. Jde často o odhad ze světelné křivky, u Makemake s výslovným varováním o neúplném pokrytí. Hvězdička odkazuje na jiný pramen uvedený pod tabulkou.

| Těleso | Řešení | Epocha JD | a (au) | P (d) | D (km) | GM (km³/s²) | T (h) |
|---|---|---:|---:|---:|---:|---:|---:|
| [Ceres](https://ssd-api.jpl.nasa.gov/sbdb.api?sstr=1&phys-par=1&full-prec=1) | 48 | 2461200,5 | 2,765553 | 1679,85 | 939,4 | 62,6284 | 9,07417 |
| [Haumea](https://ssd-api.jpl.nasa.gov/sbdb.api?sstr=136108&phys-par=1&full-prec=1) | 132 | 2461200,5 | 43,06029 | 103208 | ∗ | – | 3,9154 |
| [Makemake](https://ssd-api.jpl.nasa.gov/sbdb.api?sstr=136472&phys-par=1&full-prec=1) | 130 | 2461200,5 | 45,57093 | 112365 | ∗ | – | 22,8266 |
| [Eris](https://ssd-api.jpl.nasa.gov/sbdb.api?sstr=136199&phys-par=1&full-prec=1) | 103 | 2461200,5 | 67,93395 | 204517 | ∗ | – | ∗ |
| [Vesta](https://ssd-api.jpl.nasa.gov/sbdb.api?sstr=4&phys-par=1&full-prec=1) | 36 | 2461200,5 | 2,361366 | 1325,39 | 522,77 | 17,2882844 | 5,342128 |
| [Pallas](https://ssd-api.jpl.nasa.gov/sbdb.api?sstr=2&phys-par=1&full-prec=1) | 74 | 2461200,5 | 2,769559 | 1683,5 | 513 | 13,63 | 7,81322 |
| [Eros](https://ssd-api.jpl.nasa.gov/sbdb.api?sstr=433&phys-par=1&full-prec=1) | 659 | 2461200,5 | 1,458244 | 643,2 | 16,84 | 4,463e-04 | 5,27 |
| [Bennu](https://ssd-api.jpl.nasa.gov/sbdb.api?sstr=101955&phys-par=1&full-prec=1) | 118 | 2455562,5 | 1,126391 | 436,65 | 0,48444 | 4,8904e-9 | 4,296061 |
| [Arrokoth](https://ssd-api.jpl.nasa.gov/sbdb.api?sstr=486958&phys-par=1&full-prec=1) | 3 | 2461200,5 | 44,05258 | 106796 | ∗ | – | ∗ |
| [Halleyova kometa](https://ssd-api.jpl.nasa.gov/sbdb.api?sstr=1P&phys-par=1&full-prec=1) | 75 | 2439875,5 | 17,92864 | 27728 | 11,0 | – | – |
| [67P](https://ssd-api.jpl.nasa.gov/sbdb.api?sstr=67P&phys-par=1&full-prec=1) | K284/1 | 2457305,5 | 3,462249 | 2353,08 | 3,4 | 662,2e-9 | 12,7613 |

- **Pluto** má samostatný záznam mimo SBDB. [NASA GSFC, Pluto Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/plutofact.html) uvádí a = 5 869,656 milionu km (39,236 au), P = 90 560 dní, rotaci −153,2928 h a sklon osy k normále dráhy 119,51°. [JPL, Planetary Physical Parameters](https://ssd.jpl.nasa.gov/planets/phys_par.html) dodává R = 1 188,3 km a M = 13 024,6 × 10¹⁸ kg. Hmotnost systému Pluta včetně jeho měsíců by nadhodnotila gravitaci samotného Pluta.
- **Haumea** má podle stejné tabulky JPL M = 4 006 × 10¹⁸ kg. Pro objemový průměr používáme [Ortiz a kol., 2017](https://arxiv.org/pdf/2006.03113), 1 595 ± 11 km za předpokladu zanedbatelného příspěvku prstence k jasu. Při pětiprocentním příspěvku vychází v téže práci 1 632 km. Nejdelší osa je mnohem delší než odpovídající průměr koule.
- **Makemake** má podle tabulky JPL střední poloměr 714 ± 7 km, tedy D = 1 428 km. Odhad hmotnosti bez uvedené nejistoty zde záměrně vynecháváme.
- **Eris** má podle [pozorování zákrytu publikovaného týmem ESO](https://www.eso.org/public/news/eso1142/) průměr 2 326 ± 12 km. [Bernstein a kol., 2023](https://arxiv.org/abs/2303.13445) naměřili z fotometrie periodu 15,771 ± 0,008 dne, tedy přibližně 378,5 h. Výsledek souhlasí s hypotézou synchronizace s Dysnomií. Proto jsme nepoužili starších 25,9 h v SBDB. Autoři uvádějí 1,6466 × 10²² kg pro celou dvojici. Atlas tuto hodnotu nepřipisuje samotné Eris.
- **Arrokoth** používá publikovaný model [Spencer a kol., 2020](https://arxiv.org/pdf/2004.00727). Objemový průměr činí 18,3 ± 1,2 km, sklon 99 ± 1° a perioda 15,92 ± 0,02 h. Záporné znaménko označuje zpětnou rotaci. [Novější předtisk Porter a kol., tabulka 2](https://arxiv.org/pdf/2605.30069) popisuje jiný model s průměrem 19,896 km, sklonem 100,39° a periodou 15,4453 h. V aplikaci zachováváme všechny tři hodnoty ze stejného staršího modelu.
- **Ceres** má sklon asi 4° podle [NASA Science](https://science.nasa.gov/dwarf-planets/ceres/facts/). U **Pallas** uvádějí [Carry a kol.](https://arxiv.org/abs/0912.3626) přibližně 84°.
- **Bennu** má podle SBDB pól o rektascenzi 85,4522° a deklinaci −60,3678°. Vektor pólu otočíme kolem osy x o −23,43928° do ekliptiky J2000 podle [JPL](https://ssd.jpl.nasa.gov/planets/approx_pos.html). Kolmice dráhy je (sin i sin Ω, −sin i cos Ω, cos i) pro i = 6,034944° a Ω = 2,060866° z téže odpovědi SBDB. Úhel vektorů je 177,535°, v atlasu zaokrouhlený na 178°. Proto se rotace zobrazuje jako zpětná.
