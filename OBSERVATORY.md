# Obloha a zatmění

Na kartě **Zatmění Slunce** přesuň pozorovatele z Prahy do Burgosu. Čas se při každém pohybu nastaví na nové místní maximum. Část cesty blízko hranice úplného zatmění má jemnější stupnici. Přepni přehrávání na 10× a klepni na C2, případně krokuj po sekundách. Při návratu do Prahy si všimni, že C4 nastává až po západu. Směr vzhůru na obrázku odpovídá místnímu svislému směru.

| Co se zobrazuje | Zdroj a zpracování |
| --- | --- |
| 5 041 hvězd | [ESA Gaia Archive, TAP](https://gea.esac.esa.int/tap-server/tap), Hipparcos SP-1200, 1997. Řádky v `src/observatoryCatalog.js` identifikuje číslo HIP. Použité sloupce a výběr níže. |
| 215 jmen pro V ≤ 3,5 | [IAU Working Group on Star Names, Catalog of Star Names](https://exopla.net/star-names/modern-iau-star-names/), spojení přes HIP. Z tabulky pochází jméno a zkratka souhvězdí. České překlady, polohy popisků a 23 schémat ze spojnic HIP jsou naše ilustrace. Nejde o hranice souhvězdí. |
| Poloha, fáze, magnituda, východ, západ, kontakty | [Don Cross, Astronomy Engine 2.1.19](https://www.npmjs.com/package/astronomy-engine/v/2.1.19), funkce Equator, Horizon, Illumination, MoonPhase, Rotation_EQJ_HOR, SearchRiseSet, SearchLocalSolarEclipse, SearchLunarEclipse, RotationAxis a Libration. Konkrétní volání v `src/observatoryPhysics.js`. |
| Sluneční povrch | [SDO/HMI, Stanford JSOC, 10. května 2024 v 12.00 UTC](https://jsoc1.stanford.edu/data/hmi/images/2024/05/10/20240510_120000_Ic_4k.jpg). `public/solar/10-Ic.webp`, umělé zabarvení. Poloměr 1 882,75 px při šířce 4 096 px podle okrajů v `src/solarData.js`. Stejný snímek u všech zatmění, skvrny ani natočení nepředpovídáme. Záře i korona jsou dokreslené. |
| Měsíční povrch | Převzatá mapa výchozí ORBITY `public/textures/moon.jpg`, [Solar System Scope, CC BY 4.0](https://www.solarsystemscope.com/textures/), původ převzaté verze je popsán v [CREDITS.md](CREDITS.md). Vlastní projekce mapy na kouli. Geocentrická librace po stupních, barvy a průsvitnost stínu jsou ilustrace. |
| Ochrana zraku | [NASA, Eclipse Safety](https://science.nasa.gov/eclipses/safety/). Při přímém pohledu na sluneční disk patří na oči speciální brýle ISO 12312-2. Dalekohled vyžaduje samostatný odborně zvolený filtr před objektivem. |
| Ověření zatmění | [GSFC, katalog Slunce 09566](https://eclipse.gsfc.nasa.gov/SEcat5/SE2001-2100.html), [dráha stínu 12. 8. 2026](https://eclipse.gsfc.nasa.gov/SEpath/SEpath2001/SE2026Aug12Tpath.html), [katalog Měsíce 09709](https://eclipse.gsfc.nasa.gov/LEcat5/LE2001-2100.html). Tyto tabulky slouží ke kontrole výpočtu. |

## Získání a výpočet

```sql
SELECT hip, ra, de, vmag, b_v, pmra, pmde, plx, e_plx
FROM public.hipparcos WHERE vmag <= 6.0 ORDER BY vmag
```

SHA-256 původního CSV je `1f8d6a9fc68be10f19182f94d8f99057f9779375b7f702e8e7fffdaeb7d3615b`. Katalogové souřadnice z epochy 1991,25 jsou posunuté vlastním pohybem na 2000,0 a zaokrouhlené na pět desetinných míst ve stupních. pmra zahrnuje kosinus deklinace. Od J2000 používáme lineární pohyb v tečné rovině. Chybějící složky pohybu bereme jako nulové. Projekce zahrnuje precesi a nutaci, zanedbává roční paralaxu, aberaci hvězd a radiální rychlosti. Mapa je azimutální ekvidistantní, bez lomu světla. Barvy ze škály B−V, poloměry značek, fáze symbolu Měsíce a jas oblohy jsou schematické. Hvězdy zůstávají vidět i za dne. Vzdálenost v parsecích odhadujeme jako 1 000 / paralaxa v mas jen při kladné paralaxe s relativní katalogovou nejistotou pod 10 %.

Časy jsou v UTC. U kontaktu označuje −1 či +1 předchozí nebo další den proti datu maxima. Polohy měst jsou zvolené reprezentativní body v nulové výšce uvedené v `places`. Trasa lineárně interpoluje zeměpisné souřadnice s parametrem 1 − (1 − x)². Posuvník neměří kilometry. Přechod mezi městy v režimu Slunce hledá další místní zatmění od dne před aktuálním maximem. Mimo pás viditelnosti tak může změnit i rok. U Měsíce je okamžik maxima globální. Kontakty jsou vidět i pod obzorem pro srovnání geometrie. Výšky při zatmění počítají s běžnou atmosférickou refrakcí. Hory, místní počasí, rozdílný lom na okrajích disku a reliéf měsíčního okraje se neuvažují.

Zakrytá **plocha** vychází z průniku dvou kruhů. Pro Slunce bereme topocentrické směry a úhlové poloměry ze vzdáleností, pro Měsíc průřez kuželem zemského stínu. Fyzikální konstanty v km z Astronomy Engine jsou 695 700 pro Slunce, 1 737,4 pro Měsíc a 6 371 + 88 pro Zemi s efektivní atmosférou. Engine při interním výpočtu zastínění Slunce používá polární poloměr Měsíce 1 736 km, proto se může jeho vlastní procento mírně lišit. Časy kontaktů bereme přímo z enginu. Zobrazené sekundy slouží ke krokování, pro plánování expedice je nutná přesnější místní předpověď.

## Kontroly

Spusť `node --test tests/observatory.test.js`. Na středové linii GSFC v 18.28 UT vychází z modelu 18.27.53 a úplná fáze 111,4 s oproti 109,3 s. Ve druhém bodě v 18.30 UT vychází 18.29.54 a 106,2 s oproti 104,6 s. U měsíčního zatmění 28. srpna uvádí GSFC 04.14.04 v dynamickém čase a ΔT 75 s, takže po odečtení vyjde 04.12.49 UT. Tyto kontroly nejsou nezávislou validací celé efemeridy pro každé místo a rok.
