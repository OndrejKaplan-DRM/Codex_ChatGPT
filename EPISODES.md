# Kino • výpravy 001–100

První let (000) je samostatný návod k ovládání. Po něm má Kino 30 výprav pro rodiny, 40 pro objevitele a 30 pro znalce. Všechny mají český přepis. Výchozí [syntetická vypravěčka Kasandra](VOICE.md) je včetně všech klipů uložena přímo v aplikaci. V nastavení přehrávání lze zvolit další místní český hlas nebo jen titulky.

## Jak se skládá příběh

Deset námětů v [storiesRoutes.js](src/storiesRoutes.js) má po deseti různých rozuzleních. Každá dvojice má svůj název a vlastní otázku v [storiesHooks.js](src/storiesHooks.js). Například **001 Noční pošta** začne uvnitř Slunce. Přes fáze Venuše, zatmění a další setkání se vrátí ke světlu, které se od naší Země dostane na noční stranu Měsíce a pak znovu k nám. Na konci se divák může pokusit určit, kde se světlo poprvé odrazilo.

[Program](src/episodes.js) zachovává počáteční a závěrečnou scénu patřící k otázce. Pro osm dalších planetárních zastávek vybírá z předem daných dvojic. Mezi ně vkládá tři odbočky. Scéna rezervovaná pro závěr se v témže díle už jinde nepoužije. Všech 13 kapitol se liší. Každá výprava tematicky navštíví Slunce i všech osm planet, někdy přes konkrétní měsíc. Základních scén je 44. V různých výpravách se jejich texty často opakují doslova. Náměty a otázky jsou autorské, sady scén vybírá kód. Za běhu se žádný nový výklad nevytváří.

Průnik měříme počtem společných identifikátorů scén děleným třinácti. Průměr přes 4 950 dvojic výprav je **31,56 %**. Jednotlivé dvojice mají od nuly do deseti shodných scén. Není zaručena stejná třetina témat v každém díle. Základní kontrola textu při 125 slovech za minutu vychází od **10:31 do 11:00**. Časová osa přehrávače používá délky MP3 z ffprobe, po úpravě výchozího tempa vychází výpravy na **11:00 až 11:39** bez závěrečné otázky, pauz a zásahů diváka. Kvíz má počáteční odpočet 20 sekund. Skutečné trvání závisí i na zvoleném hlasu a prohlížeči.

## Jak ověřit konkrétní tvrzení

V přehrávači otevři **Zdroje** u příslušné kapitoly. [Registr pramenů](src/storiesSources.js) mapuje stejné klíče na přesné odkazy i v tabulce níže. Každému námětu z úvodu jsou přiřazeny prameny obou svázaných scén. Kvíz, jeho vysvětlení a závěrečný návrat vycházejí z poslední scény. Příměry s lampou, papírem, židlí, mincí nebo cestovním kufrem jsou autorská vyprávění. Časové skoky v mapě neukazují historické efemeridy misí. Průlety kamerou, modely povrchů, vnitřních vrstev a černé díry jsou ilustrace. Původ jednotlivých záběrů skutečného Slunce zaznamenává [SOLAR.md](SOLAR.md). U zatmění divák porovnává vysvětlení různých typů zákrytů se simulací v [Observatoři](OBSERVATORY.md).

Pro kontrolu libovolného dílu bez přehrávání lze například vypsat jeho texty a všechny odkazy. Číslo v apostrofech určuje díl.

```sh
node --input-type=module -e "import {episodes,sources} from './src/episodes.js'; for (const c of episodes.find(e=>e.id==='001').chapters) console.log(c.id,c.title,c.speech,c.sources.map(k=>sources[k].url),c.quiz??'')"
```

[Automatická kontrola](tests/episodes.test.js) prověřuje všechny časy, kombinace kapitol, projekce, dostupnost názvů, registr citací, otázky a dělení řeči bez ztráty slov. Skript neověřuje význam vět ani dostupnost serverů. Při přípravě byly staženy všechny níže uvedené stránky přímo od autorů a kontrolovány konkrétní pasáže. Vědecká nejistota zůstává u hypotéz, stáří a nepřímých pozorování.

### Slunce a kamenné planety

Texty jsou ve [storiesPlanets.js](src/storiesPlanets.js).

| Scéna | Převzaté tvrzení, zaokrouhlení nebo odvození | Prameny |
|---|---|---|
| s1 | Fúze vodíku, 15 milionů °C, přenos energie zářením a prouděním, řádový odhad 170 tisíc let a asi 8 minut k Zemi. Nesledujeme jediný foton. | [sun](https://science.nasa.gov/sun/facts/) [earth](https://science.nasa.gov/earth/facts/) |
| s2 | Magnetické pole omezuje dopravu tepla, skvrny jsou chladnější, přibližně 11 let na cyklus, staletí kreseb a nebezpečí přímého pozorování. | [sun](https://science.nasa.gov/sun/facts/) [spots](https://science.nasa.gov/sun/sunspots/) [safety](https://science.nasa.gov/eclipses/safety/) |
| s3 | Stáří okolo 4,6 miliardy let, kolaps plynu a prachu, zploštění, přes 99 % hmoty ve Slunci. Židle ilustruje zachování momentu hybnosti. | [sun](https://science.nasa.gov/sun/facts/) [system](https://science.nasa.gov/solar-system/facts/) |
| s4 | Fotosféra kolem 5 500 °C, řídká koróna přes milion stupňů, průlet Parker Solar Probe a otevřená otázka ohřevu. | [sun](https://science.nasa.gov/sun/facts/) [parker](https://science.nasa.gov/mission/parker-solar-probe/) |
| m1 | Místy dvojí východ, krátké obrácení zdánlivého pohybu u přísluní. Povrchová ukázka není rekonstrukcí tohoto jevu. | [mercury](https://science.nasa.gov/mercury/facts/) |
| m2 | Teploty do 430 °C, malý sklon osy, MESSENGER a důkazy o vodním ledu ve stálém stínu. | [mercury](https://science.nasa.gov/mercury/facts/) [messenger](https://science.nasa.gov/mission/messenger/) [phys](https://ssd.jpl.nasa.gov/planets/phys_par.html) |
| m3 | Průlety MESSENGER kolem Země, Venuše a Merkuru v počtech 1, 2 a 3 před navedením na dráhu. | [messenger](https://science.nasa.gov/mission/messenger/) [mercury](https://science.nasa.gov/mercury/facts/) |
| m4 | Paprsky vyvrženého materiálu a postupné tmavnutí. Dopad sondy 30. dubna 2015. | [mercury](https://science.nasa.gov/mercury/facts/) [messenger](https://science.nasa.gov/mission/messenger/) |
| v1 | Hustá atmosféra s CO₂, skleníkový jev, asi 467 °C, tlak kolem 93 atmosfér. Vodní sloupec kolem 900 m je přepočet z tlaku při hustotě vody přibližně 1 000 kg/m³. | [venus](https://science.nasa.gov/venus/facts/) [mercury](https://science.nasa.gov/mercury/facts/) |
| v2 | Galileovo pozorování fází. Srpek a větší úhlový průměr při přiblížení jsou důsledky geometrie. Pravý úhel platí pro idealizované osvětlení. | [venus](https://science.nasa.gov/venus/facts/) |
| v3 | Zpětná rotace kolem 243 d, rok 225 d. Z period JPL odvozujeme poledne až poledne jako 1 / (1/243 + 1/225) ≈ 117 d. Tím opravujeme nepřesnou formulaci o východu až západu na stránce NASA. | [venus](https://science.nasa.gov/venus/facts/) [phys](https://ssd.jpl.nasa.gov/planets/phys_par.html) |
| v4 | Radar Magellanu, pokrytí asi 98 % po třetím cyklu, lávové útvary. Radarový jas závisí na návratu signálu. | [venus](https://science.nasa.gov/venus/facts/) [magellan](https://science.nasa.gov/mission/magellan/) |
| e1 | Sklon osy kolem 23,5°, roční období v protifázi na obou polokoulích, délka dne a sklon paprsků. | [earth](https://science.nasa.gov/earth/facts/) |
| e2 | Pevné vnitřní a kapalné vnější jádro, vedení proudu a dynamo, deformace magnetosféry slunečním větrem. | [earth](https://science.nasa.gov/earth/facts/) [aurora](https://science.nasa.gov/sun/auroras/) |
| e3 | Srážky elektronů s kyslíkem, zelená emise kolem 100–200 km. Mapa oblohy nepředpovídá výskyt záře. | [aurora](https://science.nasa.gov/sun/auroras/) |
| e4 | Voda na 71 % Země. Z poloměrů JPL plyne (3 390 / 6 371)² ≈ 28 % pro plochu Marsu vůči celé Zemi. | [earth](https://science.nasa.gov/earth/facts/) [mars](https://science.nasa.gov/mars/facts/) [phys](https://ssd.jpl.nasa.gov/planets/phys_par.html) |
| r1 | Curiosity v Gale, soustředění modré barvy do blízkosti Slunce vlivem prachu. Používáme popis jevu, simulovaná krajina není původní snímek. | [gale](https://science.nasa.gov/resource/sunset-in-mars-gale-crater/) [mars](https://science.nasa.gov/mars/facts/) |
| r2 | Voda v kráteru Jezero před více než 3,5 miliardy let, delta a vzorky Perseverance. Dávná obyvatelnost sama nedokládá život. | [jezero](https://science.nasa.gov/mission/mars-2020-perseverance/) [mars](https://science.nasa.gov/mars/facts/) |
| r3 | Přibližování Phobosu. Náraz nebo možné roztržení v řádu desítek milionů let. | [mars](https://science.nasa.gov/mars/facts/) [phobos](https://science.nasa.gov/mars/moons/phobos/) |
| r4 | Zmagnetovaná jižní kůra, stopy pole před miliardami let, chybějící současné globální pole. | [mars](https://science.nasa.gov/mars/facts/) |

### Obří planety

Texty jsou ve [storiesGiants.js](src/storiesGiants.js).

| Scéna | Převzaté tvrzení, zaokrouhlení nebo odvození | Prameny |
|---|---|---|
| j1 | Silné stlačení, vodivý kovový vodík, magnetické pole, možnost pozvolného přechodu jádra podle Juno. | [jupiter](https://science.nasa.gov/jupiter/facts/) |
| j2 | Rotace necelých deset hodin, střídání proudů, Velká rudá skvrna jako bouře větší než Země. | [jupiter](https://science.nasa.gov/jupiter/facts/) |
| j3 | Voyager 1, prstence roku 1979, pozorování proti světlu, hypotéza původu prachu z měsíců podle sondy Galileo. | [jupiter](https://science.nasa.gov/jupiter/facts/) |
| j4 | Io, vliv Europy a Ganymedu na excentricitu dráhy, slapový ohřev, vulkanismus a lávová jezera. | [io](https://science.nasa.gov/jupiter/moons/io/) |
| t1 | Ledové částice, hlavní prstence místy typicky kolem 10 m silné. Rychlejší oběh vnitřních částic odvozujeme z Keplerova zákona. | [saturn](https://science.nasa.gov/saturn/facts/) |
| t2 | Severní šestiúhelníkový proud o rozměru kolem 30 000 km, vír ve středu, záběry Voyageru. | [saturn](https://science.nasa.gov/saturn/facts/) |
| t3 | Výtrysky Enceladu, rozbor materiálu sondou Cassini, podpovrchový slaný oceán, sněžení a zásobování prstence E. | [enceladus](https://science.nasa.gov/saturn/moons/enceladus/) [cassini](https://science.nasa.gov/mission/cassini/) |
| t4 | Titan, dusíkatá atmosféra, koloběh metanu a jezera obsahující metan i etan. | [titan](https://science.nasa.gov/saturn/moons/titan/facts/) |
| u1 | Téměř položená osa a rok kolem 84 let. Čtvrtina oběhu je přibližně 21 let. | [uranus](https://science.nasa.gov/uranus/facts/) |
| u2 | Model horkého nitra s vodou, amoniakem a metanem, možným kamenným jádrem, bez povrchu k přistání. | [uranus](https://science.nasa.gov/uranus/facts/) |
| u3 | Absorpce červeného světla metanem a modrozelený vzhled. | [uranus](https://science.nasa.gov/uranus/facts/) |
| u4 | Sklon magnetické osy téměř 60° a její posun od středu. | [uranus](https://science.nasa.gov/uranus/facts/) |
| n1 | Při vzdálenosti kolem 30 au dává zákon převrácených čtverců asi 1/900 ozáření. Vítr přes 2 000 km/h. | [neptune](https://science.nasa.gov/neptune/facts/) |
| n2 | Odchylky dráhy Uranu, výpočet Le Verriera a hledání Galleho v Berlíně. | [neptune](https://science.nasa.gov/neptune/facts/) |
| n3 | Retrográdní dráha Tritonu, vázaná rotace a možné zachycení. | [triton](https://science.nasa.gov/neptune/moons/triton/) |
| n4 | Průlety Voyageru 2 v letech 1979, 1981, 1986 a 1989. Heliopauza v roce 2018. | [voyager](https://science.nasa.gov/mission/voyager/voyager-2/) |

### Odbočky

Texty jsou ve [storiesDetours.js](src/storiesDetours.js).

| Scéna | Převzaté tvrzení, zaokrouhlení nebo odvození | Prameny |
|---|---|---|
| a1 | Popelavý svit, dráha Slunce → Země → Měsíc → pozorovatel na Zemi. | [phases](https://science.nasa.gov/moon/moon-phases/) |
| a2 | Vázaná rotace a osvětlení odvrácené strany. | [phases](https://science.nasa.gov/moon/moon-phases/) [moon](https://science.nasa.gov/moon/facts/) |
| a3 | Úhlové velikosti, úplné a prstencové zatmění, ochrana očí. Geometrie ilustrovaná mincí a lampou. | [eclipses](https://science.nasa.gov/eclipses/types/) [safety](https://science.nasa.gov/eclipses/safety/) |
| a4 | Návrat OSIRIS-REx do Utahu v září 2023, horniny staré kolem 4,6 miliardy let, odhad sestavení Bennu před 1–2 miliardami let. | [bennu](https://science.nasa.gov/solar-system/asteroids/101955-bennu/) [osiris](https://science.nasa.gov/mission/osiris-rex/) |
| a5 | Nepravidelná Bennu. Odraz 15 cm/s při 30° ve výšce 2 m je vlastní výpočet z průměru, GM a rotace v [BENNU.md](BENNU.md). | [bennu](https://science.nasa.gov/solar-system/asteroids/101955-bennu/) [sbdb](https://ssd-api.jpl.nasa.gov/sbdb.api?sstr=101955&phys-par=1) |
| a6 | Indicie o oceánu Europy. Ganymedovo vlastní magnetické pole a záře. | [europa](https://science.nasa.gov/jupiter/moons/europa/) [ganymede](https://science.nasa.gov/jupiter/moons/ganymede/) |
| a7 | Zakřivení paprsků od vzdálené strany disku a jednosměrnost horizontu. Vzhled disku je ilustrace. | [holes](https://science.nasa.gov/universe/black-holes/anatomy/) |
| a8 | Zpracování Voyageru 2 pro viditelnost oblačnosti a srovnatelnější barvy obou ledových obrů ve studii oxfordského týmu. | [neptune](https://science.nasa.gov/neptune/facts/) [uranus](https://science.nasa.gov/uranus/facts/) [oxford](https://www.ox.ac.uk/news/2024-01-05-new-images-reveal-what-neptune-and-uranus-really-look-0) |
