# Na povrchu

Na Měsíci vyber přivrácenou stranu, zaměř Zemi a projeď posuvníkem celý den. Pak vyber odvrácenou stranu a zopakuj pokus. Poloha Země se mírně mění, ale z druhého zvoleného místa zůstane pod geometrickým obzorem. Na Venuši porovnej azimut ráno a večer. Kvůli zpětné rotaci vychází Slunce na západní straně. V husté oblačnosti ukazujeme vypočítaný směr, samotný disk je skrytý.

## Poloha, rozměry a skok

[src/terrainPhysics.js](src/terrainPhysics.js) obsahuje definice všech 13 stanovišť. Jejich zeměpisná šířka a východní délka jsou autorská volba pro výpočet oblohy. Povrch je u každého stanoviště vymyšlený. Chůze mění pozici kamery v místním terénu, astronomické souřadnice zůstávají na výchozím místě.

| Těleso | Poloměr v km | g v m/s² | Přibližný sluneční den v pozemských dnech | Skok v m | Let v sekundách |
| --- | ---: | ---: | ---: | ---: | ---: |
| Země | 6 371 | 9,80 | 1 | 0,522 | 0,653 |
| Mars | 3 389,5 | 3,71 | 1,02749 | 1,380 | 1,725 |
| Merkur | 2 439,4 | 3,70 | 175,94 | 1,384 | 1,730 |
| Venuše | 6 051,8 | 8,87 | 116,75 | 0,577 | 0,722 |
| Měsíc | 1 737,4 | 1,624 | 29,53 | 3,153 | 3,941 |

- [JPL, Planetary Physical Parameters](https://ssd.jpl.nasa.gov/planets/phys_par.html) pro první čtyři řádky. Používáme střední poloměr, u Země zaokrouhlený na kilometry, a rovníkové gravitační zrychlení. Délka dne vychází ze siderických dob rotace a oběhu jako převrácená hodnota absolutního rozdílu frekvencí. U Venuše je doba rotace záporná.
- [JPL, Planetary Satellite Physical Parameters](https://ssd.jpl.nasa.gov/sats/phys_par/) pro poloměr Měsíce, jeho GM = 4 902,800 km³/s² a střední poloměry Phobosu 11,08 km a Deimosu 6,2 km. Měsíční g počítáme jako 1 000 GM/R². Z [JPL, Satellite Mean Elements](https://ssd.jpl.nasa.gov/sats/elem/) bereme pro odhad slunečního dne oběh Měsíce 27,322 dne a použijeme oběžnou dobu Země kolem Slunce.
- [Astronomy Engine 2.1.19, Don Cross](https://www.npmjs.com/package/astronomy-engine/v/2.1.19) pro poloměr Slunce 695 700 km, převod au na km a funkce HelioVector, RotationAxis a Rotation_EQJ_HOR. Geometrické směry vycházejí z vektorů polohy vůči Slunci. Pozorovatel leží na povrchu kulového tělesa. Od vektoru k cíli odečítáme posun ke stanovišti a výsledek promítneme do os východ, zenit, jih. Úhlový průměr je 2 × asin(poloměr / vzdálenost od stanoviště). Kamera má svislý zorný úhel 55° při 1×. Přiblížení až 32× mění perspektivu celé scény. Na displeji závisí vnímaná velikost na rozměru obrazovky a vzdálenosti očí. Záře kolem Slunce sahá za vlastní kotouč.
- Skok je svislý odraz rychlostí 3,2 m/s, zvolenou pro názorné porovnání. Výška nad místním terénem po čase t je maximum z nuly a vt − gt²/2. Vrchol nastává v čase v/g, přistání na stejné úrovni v čase 2v/g. Zanedbáváme místní změny gravitace, rotaci i odpor vzduchu, což je zvlášť velké zjednodušení u Venuše. Únik z planetky má samostatný [experiment na Bennu](BENNU.md).

Délka dne v tabulce slouží k prohledání časového okolí 23. dubna 2026 00.00 UTC. Z nalezených intervalů denního světla se vybere ten se středem nejbližším této epoše. Východ a západ jsou průchody středu Slunce nulovou výškou. Ráno a večer jsou záběry při výšce 9° na Zemi, 5° na Marsu a 15° jinde. Poledne hledáme jako místní maximum výšky. Časová osa sahá ještě o 23,5 % délky dne na obě strany za průchody obzorem. Model vynechává atmosférickou refrakci, dobu letu světla a aberaci. Hory mohou disk skutečně zakrýt dříve, než ukazatel oznámí polohu pod matematickým obzorem.

## Phobos a Deimos

[JPL Horizons API](https://ssd-api.jpl.nasa.gov/doc/horizons.html), řešení MAR099. [Phobos, požadavek na vektory](https://ssd.jpl.nasa.gov/api/horizons.api?format=text&COMMAND=%27401%27&CENTER=%27500%40499%27&EPHEM_TYPE=%27VECTORS%27&START_TIME=%272026-04-20%27&STOP_TIME=%272026-04-26%27&STEP_SIZE=%2710%20m%27&OUT_UNITS=%27KM-S%27&REF_PLANE=%27FRAME%27&REF_SYSTEM=%27ICRF%27&VEC_CORR=%27NONE%27&VEC_TABLE=%272%27&CSV_FORMAT=%27YES%27) a [Deimos, požadavek na vektory](https://ssd.jpl.nasa.gov/api/horizons.api?format=text&COMMAND=%27402%27&CENTER=%27500%40499%27&EPHEM_TYPE=%27VECTORS%27&START_TIME=%272026-04-20%27&STOP_TIME=%272026-04-26%27&STEP_SIZE=%2710%20m%27&OUT_UNITS=%27KM-S%27&REF_PLANE=%27FRAME%27&REF_SYSTEM=%27ICRF%27&VEC_CORR=%27NONE%27&VEC_TABLE=%272%27&CSV_FORMAT=%27YES%27).

- Geometrické polohy a rychlosti vůči středu Marsu, ICRF, km a km/s, od 20. do 26. 4. 2026 včetně obou půlnocí TDB. Každá odpověď obsahovala 865 vzorků po 10 minutách.
- [src/terrainMoons.js](src/terrainMoons.js) ukládá každý druhý vzorek, tedy 433 šestic x, y, z, vx, vy, vz. Polohy jsou zaokrouhlené na 0,001 km a rychlosti na 0,0000001 km/s. Kubická Hermitova interpolace zohledňuje rychlosti na obou koncích intervalu délky 1 200 s. Mimo období měsíce skryjeme. Pro těchto šest dnů aproximujeme TDB jako UTC + 69,184 s, tedy posun TT vůči UTC s vynecháním periodického rozdílu TDB a TT.
- Při porovnání se všemi původními 865 vektory každé družice byla největší prostorová odchylka na vzorkované mřížce 154,31 m pro Phobos a 1,97 m pro Deimos. Jde pouze o chybu zaokrouhlení a interpolace vůči téže efemeridě. Kontrolní desetiminutové mezibody s největší odchylkou mají pořadová čísla 749 a 847 od nuly.

## Co je pozorování a co je ilustrace

| Zobrazení | Původ a hranice věrnosti |
| --- | --- |
| Země | [NASA Space Place, Why Is the Sky Blue?](https://spaceplace.nasa.gov/blue-sky/en/) vysvětluje delší dráhu světla a rozptyl modré složky při západu. Barevné přechody, odlesky a mraky jsou výtvarné. |
| Mars | [NASA/JPL-Caltech/MSSS/Texas A&M Univ., PIA19400](https://science.nasa.gov/photojournal/sunset-in-mars-gale-crater/), levá Mastcam vozítka Curiosity, sol 956, 15. 4. 2015. Předlohou pro modrou záři těsně kolem Slunce byly snímek a vysvětlení účinku jemného prachu v popisu. Fotografii aplikace nezobrazuje. Soubor `public/covers/mars.webp` pochází z plátna vlastní simulace, 1 060 × 600 px. |
| Merkur | [NASA, Mercury Facts](https://science.nasa.gov/mercury/facts/) pro řídkou exosféru. Oblohu kreslíme bez atmosférického rozptylu. |
| Venuše | [NASA, Venus Facts](https://science.nasa.gov/venus/venus-facts/) pro hustou oblačnost, složení mraků a zpětnou rotaci. Tlumená oranžová scéna a potlačení disku jsou ilustrační volby. |
| Měsíc | [NASA, Moon Facts](https://science.nasa.gov/moon/facts/) pro vázanou rotaci a vztah přivrácené strany k Zemi. |
| Hvězdy | [ESA Hipparcos, popis výběru a dotaz](OBSERVATORY.md). Ze souboru `src/observatoryCatalog.js` čteme polohu J2000, magnitudu a barevný index B−V 5 041 hvězd. Na povrchu zanedbáváme vlastní pohyby. Velikost bodů, barva a viditelnost za šera jsou stylizované. |
| Kotouč Země a Měsíce | `public/textures/earth.jpg` a `moon.jpg` jsou mapy už ve výchozí ORBITĚ, [Solar System Scope, CC BY 4.0](CREDITS.md). Osvětlení vychází ze směru Slunce. Natočení map vůči pozorovateli je schematické. Družice Marsu jsou osvětlené koule bez map. |

Pozemní výjevy vznikají procedurálně v [terrainLand.js](src/terrainLand.js), [terrainRender.js](src/terrainRender.js), [terrainGround.glsl](src/terrainGround.glsl) a [terrainSky.glsl](src/terrainSky.glsl). Krajina, kameny, voda, vegetace, budovy, stíny a zákal jsou ilustrace. Nepoužívají výškové mapy ani geodetická data. Pohyb je omezen na ±175 m v každé vodorovné ose, oko leží přibližně 1,66 m nad zemí. Přechod přes vodu je možný a kameny ani stavby nemají fyzikální kolize. Přistání a vzlet jsou animace kamery na 5,5 s s bočním posunem, bez aerodynamiky, zážehu či výpočtu brzdění.

## Opakovatelná kontrola

Spusť `node tests/terrain.test.js`. Šest testů prověří všech 13 stanovišť včetně průchodů obzorem, směrů rána a večera, viditelnost Země ze dvou stran Měsíce, kontrolní vzorky JPL, skok na pěti tělesech i polední a noční polohu Slunce a Měsíce ze čtyř míst na Zemi. Poslední porovnání používá druhou výpočetní cestu téže knihovny, funkce Equator a Horizon. Tolerance je 0,005° v azimutu a 0,001° ve výšce.

## Volitelné zaostření

Tlačítko **Zaostřit** s ikonou clony přidá po vykreslení scény jemné rozostření. Z hloubkové textury počítáme vzdálenost podél optické osy kamery. Terén mezi 8 a 24 metry zůstane ostrý. Před tímto pásmem a za ním se pozvolna zvětšuje oblast vzorkování v obraze. Vzorky na druhé straně prudkých hran mají menší váhu. Obloha včetně Slunce, hvězd a měsíců se do efektu nezapočítává.

Jedná se o výtvarnou simulaci hloubky ostrosti. Volba vzdáleností i síly rozostření je autorská. Ve výchozím stavu je efekt vypnutý a přídavný obrazový průchod se vynechá.
