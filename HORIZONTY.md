# Co přinesly Horizonty

Výchozí ORBITA je přesně [fc20283042b85a4de599c7c5e8c5051ab58a0d89](https://github.com/OndrejKaplan-DRM/Codex_ChatGPT/commit/fc20283042b85a4de599c7c5e8c5051ab58a0d89). Nová práce vznikla na větvi `orbita/horizonty`. [Původní aplikace](https://github.com/OndrejKaplan-DRM/Codex_ChatGPT/raw/fc20283042b85a4de599c7c5e8c5051ab58a0d89/Orbita.html) zůstává dostupná samostatně. Všechny snímky v [přehledu](README.md) pocházejí z běžící ORBITY.

| Původní obrazovka | Nová obrazovka |
| --- | --- |
| ![Saturn v původní verzi](docs/orbita.jpg) | ![Laboratoř v nové verzi](docs/horizonty.jpg) |

## Nejdřív jeden skok

První [samostatný commit](https://github.com/OndrejKaplan-DRM/Codex_ChatGPT/commit/0ff5908b7ff7ae9e4883aa7001abe0187aac89ba) přidává experiment s rotací Bennu. Katalog se rozrostl až [v dalším kroku](https://github.com/OndrejKaplan-DRM/Codex_ChatGPT/commit/d91109102038984a79bb26891e65089ccdb1363b).

1. Na plošině 2 metry nad rovníkem se odraz rychlostí 15 cm/s pod úhlem 30°. Úniková rychlost je přibližně 20 cm/s. Je možné uniknout?
2. Přepni mezi **Po rotaci** a **Proti rotaci**. Plošina se pohybuje s povrchem. Po složení rychlostí vyjde v prostoru 24,11 nebo 8,10 cm/s. V prvním případě unikneš, ve druhém tě model vrátí za 39 minut a 49 sekund. Vypni rotaci. Co z rozdílu zbylo?
3. Přejdi k majáku. Před startem se skryje předpověď, takže musíš sám zvolit odraz i směr. Pásmo zásahu je ±4°. Který parametr změníš, když přeletíš cíl?
4. Vrať se k pokusům, zapni rotaci, zvol směr po rotaci a nastav 15 m, 0° a 3,8 cm/s. Jak dlouho musíš padat, abys minul povrch?

![Dva odrazy, stejná plošina a rozdílné dráhy](docs/bennu.jpg)

Pro předpověď letu jsme zvažovali místní parabolu s konstantní tíží, řešení dráhy okolo koule a výpočet v poli nepravidelného tělesa. Parabola dobře poslouží u krátkého skoku chodce. Pro únik a oběžnou dráhu potřebujeme proměnlivou gravitaci. V laboratoři proto používáme Keplerovu úlohu a dvě vztažné soustavy. Zachováváme tak možnost měnit právě jednu věc. Skutečný terén a nestejnorodost tělesa by ovlivnily hlavně nízké oběhy. Nepravidelný model je v Atlasu. [Vstupní data JPL, textura a meze pokusu](BENNU.md)

## Co se změnilo

| Oblast | Ve výchozí ORBITĚ | Ve větvi Horizonty |
| --- | --- | --- |
| Atlas | Slunce, osm planet a sedm měsíčních medailonů | 42 samostatných těles včetně 21 měsíců, pěti trpasličích planet, čtyř planetek, dvou komet a Arrokothu. Hledání, přechody mezi měsíci a planetami, porovnávání rozměrů a hodnot. |
| Mapa | Osm planet, čas v UTC, dvě měřítka a krátká stopa | Zesílení a blednutí podél skutečně vykresleného oblouku, šipka na zvýrazněné dráze a ovládání z Kina. Počet drah zůstává osm. |
| Slunce | Otáčející se glóbus s ilustrační texturou | Vedle původního glóbu je samostatná observatoř se 32 snímky SDO. Sleduj vývoj AR 3664 v kontinuu, magnetogramu a pásmech 171 a 304 Å. |
| Pozorování | Výtvarné hvězdné pozadí | Samostatná obloha s 5 041 hvězdami Hipparcos, 215 jmény, 23 kresbami souhvězdí a místní geometrií zatmění. |
| Povrch | Pohled zvenčí | Přistání a vzlet na 13 stanovištích Země, Marsu, Měsíce, Merkuru a Venuše. Chůze, běh, skok, čas dne, sledování těles, zvětšení a volitelné zaostření. |
| Fyzika | Parametry a poměry veličin | Odraz na Bennu, porovnání vrstev pěti těles ve stejné poměrné hloubce a vysílání signálu při pádu k modelu Sagittarius A*. |
| Vyprávění | Devět textových zastávek po 18 sekundách s hudbou | První let, 100 variant po 13 kapitolách, český hlas, přepis, citace, kvízy, přerušení a návrat. Rodinný režim zjednodušuje nabídku a ponechá 30 výprav. |

## Jak číst obraz

**Slunce.** Jediná hezčí mapa by nemohla ukázat, jak se mění vztah mezi skvrnami a magnetickým polem. Proto jde v observatoři posouvat rozhraní mezi skutečnými záběry stejných míst. [Seznam SDO](SOLAR.md) přiřazuje každou vrstvu a den k originálu ve Stanford JSOC. Časy jednotlivých pásem se liší o sekundy. Barvy v extrémním ultrafialovém světle jsou umělé. Aktivní oblast se sleduje přibližně.

**Krajina.** Ze zeměpisných souřadnic a času se odvozují polohy na obloze. Krajinu vytváří program. Výhled od alpského jezera ani ze dna marsovského údolí není fotografickou rekonstrukcí místa. Místo trvalého zvětšování Slunce a měsíců má pozorovatel možnost přiblížit celý pohled. Mírné rozostření blízkých a vzdálených částí terénu se zapíná zvlášť. [Podklady a omezení krajiny](TERRAIN.md)

**Pád.** Při přepnutí z pádu na vznášení zůstává stejná vzdálenost od horizontu. Tím lze oddělit vliv pohybu vysílače od gravitačního posuvu. [Výpočet](GRAVITY.md) předpokládá nerotující černou díru. Barevný disk, pohyb kamery a vzhled horizontu jsou ilustrace. Ani [řezy planetami](INTERIOR.md) nepředstírají přímou fotografii nebo přesné rozhraní u plynných obrů.

**Výklad.** Průvodce ovládá stejné scény jako návštěvník, takže lze uprostřed věty převzít řízení. Volně generované vyprávění by ztížilo kontrolu faktů i opakované přehrání stejné kapitoly. Sto variant proto kombinuje 44 předem napsaných scén s vlastními úvodními otázkami. V průměru se mezi dvěma výpravami shoduje 31,56 % identifikátorů scén. Některé pasáže se opakují doslova. [Přehled příběhů](EPISODES.md) ukazuje, které informace která část používá. Vestavěný [syntetický hlas Kasandra](VOICE.md) funguje i na počítači bez českého systémového hlasu.

## Kontrola vydání

- **Přenosný soubor** byl sestaven v [8ee357b](https://github.com/OndrejKaplan-DRM/Codex_ChatGPT/commit/8ee357be1703ed737904d6cdfe42389f685a4fb9). Stažení z GitHubu vrátilo 79 717 387 bajtů a stejný SHA-256 jako místní sestavení, `6d70d93a05b58e0c99f413ba177205f1f93da1d1a4094c759f872954922bab34`.
- **Výpočty a obsah** prošly 46 testy v sedmi souborech na Node.js 24.22.3. Podrobné výsledky vypíše `node --test --test-isolation=none tests/*.test.js`. Osm vybraných odrazů se v testovaném čase shodlo se samostatnou numerickou integrací RK4 s rozdílem poloh pod 0,01 mm. Jde o shodu dvou řešení stejného zadání. Nejistoty skutečného Bennu jsou mnohem větší.
- **Chromium s vypnutou sítí** načetlo obsah sestaveného HTML přes Playwright. [Test](scripts/smoke.mjs) prošel únikem, návratem, vypnutím rotace, zásahem náhodného majáku a nízkou oběžnou dráhou. Dále ověřil přepnutí Saturn–Titan, hledání Bennu, parametry, datum v UTC, přehrávání mapy, měřítka, porovnání a návrat do Atlasu.
- **Živé scény** prošly přepínáním vrstev SDO a dne, vstupem do řezu, skokem a přepínáním zaostření na Marsu. Při pádu v 56,5 % dráhy splnil pulz cíl v rozmezí 1 až 2 % původní frekvence. Při vznášení přístroj ukázal 16,2 %. Po překročení horizontu hlásil ztrátu spojení.
- **Zatmění 12. srpna 2026** vyšlo v Praze na 86,3 % zakryté plochy disku, v Burgosu na přibližně 107 sekund úplné fáze. U dvou kontrolních bodů na středové linii se čas maxima od tabulky NASA GSFC lišil o šest a sedm sekund. [Výpočet a rozdíly](OBSERVATORY.md)
- **Kino** v offline testu skutečně přehrálo dva různé české klipy, předalo řízení na Bennu, přijalo změnu směru a obnovilo řízenou scénu. Ověřen byl též rodinný režim, ovládání kapitol při šířce 390 pixelů, start výpravy 100 a otevření jejích zdrojů. Výprava 001 prošla krokováním všech 13 kapitol včetně přechodu z nitra Slunce přes mapu k zatmění v Burgosu.
- **Zvuk** prošel technickou kontrolou všech 722 MP3 pomocí ffprobe. Při výchozím tempu trvá průvodce asi 3 minuty a 3 sekundy a jednotlivé výpravy přibližně 11 minut až 11 minut 39 sekund bez kvízu a prostojů. Poslechová redakce všech dílů zatím chybí.
- **Rozložení** hlavních ovládacích prvků Atlasu prošlo v rozměrech 320 × 568, 390 × 844, 844 × 390, 768 × 1 024, 1 024 × 768 a 1 440 × 900. Samostatně prošel přechod do statického Atlasu s vypnutým WebGL 2. Kontroly používají Chromium a softwarové vykreslování. Skutečné telefony, Safari a Firefox zůstávají neověřené.
