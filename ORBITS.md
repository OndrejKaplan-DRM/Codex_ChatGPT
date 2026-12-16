# Jak počítáme polohy planet

Modul `src/orbits.js` používá [tabulku 1 a výpočetní postup NASA/JPL](https://ssd.jpl.nasa.gov/planets/approx_pos.html) pro roky 1800 až 2050. Počátek souřadnic leží ve středu Slunce. Rovina XY odpovídá střední ekliptice epochy J2000.0, osa X míří k jarnímu bodu a kladná osa Z k severnímu pólu ekliptiky. Vzdálenosti udáváme v astronomických jednotkách (1 au = 149 597 870,7 km).

Pro zvolený čas aktualizujeme šest dráhových prvků pomocí rychlostí změny za juliánské století. Ze střední anomálie M získáme excentrickou anomálii E Newtonovou metodou pro Keplerovu rovnici **E − e sin E = M**. Souřadnice v rovině elipsy otočíme podle argumentu přísluní, sklonu dráhy a délky výstupného uzlu. Stejné prvky slouží k vykreslení elipsy.

Vstupem je objekt `Date` nebo čas v milisekundách od začátku roku 1970 UTC. Od roku 1972 přičítáme rozdíl TT a UTC podle známých přestupných sekund, poslední změna platí od 1. ledna 2017. Budoucí změny nepředjímáme. Starší data bereme jako světový čas UT a přidáváme [odhad ΔT podle Espenaka a Meeuse](https://eclipse.gsfc.nasa.gov/SEcat5/deltatpoly.html). Milisekundový rozdíl mezi TT a TDB zanedbáváme.

## Meze přesnosti

Značka Země odpovídá těžišti soustavy Země a Měsíce. Jde o geometrické polohy ve stejném okamžiku, bez zpoždění světla. Aproximace nepostihuje všechny gravitační poruchy a vnější planety mohou mít výraznější odchylku. Mimo období uvedené v tabulce počítá modul extrapolaci bez záruky přesnosti.

Příkaz `node tests/orbits.test.js` ověřuje mimo jiné polohy všech osmi planet oproti [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/) DE441 ve dvou okamžicích, JD 2451545,0 a 2460676,5 TDB. V těchto dvou kontrolách se například poloha Země liší přibližně o 2 000 a 3 100 km, poloha Saturnu o 3,85 a 2,03 milionu km. Pro konkrétní pozorování použijte přímo efemeridy Horizons.
