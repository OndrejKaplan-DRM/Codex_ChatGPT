# Údaje o Slunci a planetách

Soubor [src/bodies.js](src/bodies.js) obsahuje české medailony, vyprávění pro prohlídku a referenční hodnoty pro srovnání těles. Výpočet polohy pro konkrétní datum popisuje [ORBITS.md](ORBITS.md).

## Jednotky a přesnost

| Pole | Co vyjadřuje |
| --- | --- |
| `diameter` | Střední průměr v kilometrech, zaokrouhlený na celé kilometry. Vychází z objemu tělesa. Rozdíl oproti rovníkovému průměru je výrazný zejména u Saturnu a Jupiteru. |
| `mass` | Hmotnost samotného tělesa v kg, bez hmotnosti jeho měsíců. |
| `gravity` | Rovníkové gravitační zrychlení v m/s² podle tabulky JPL, bez opravy na odstředivý účinek rotace. |
| `temp`, `tempNote` | Orientační teplota ve °C a referenční vrstva. U kamenných planet jde o průměrnou teplotu povrchu. U obrů odpovídá hladině tlaku 1 bar v atmosféře. U Slunce uvádíme zaokrouhlenou efektivní teplotu fotosféry. |
| `rotation` | Doba otočení vůči hvězdám v hodinách. Záporné znaménko označuje zpětnou rotaci Venuše a Uranu. Délka slunečního dne se může výrazně lišit. Slunce se otáčí v různých šířkách různě, údaj odpovídá šířce 16°. Pro obří planety používáme referenční doby rotace podle JPL. Mraky nad různými rovnoběžkami obíhají různou rychlostí. |
| `tilt` | Úhel osy rotace od kolmice k oběžné rovině ve stupních. Pro Slunce je referenční rovinou ekliptika. Hodnota přes 90° vyjadřuje stejný směr rotace jako záporné znaménko v poli `rotation`. |
| `period` | Hvězdná doba oběhu v pozemských dnech, přepočtená z tabulky JPL s použitím juliánského roku o 365,25 dne. Pro Slunce nemá oběh kolem sebe sama smysl, proto je zde `null`. |
| `au` | Velká poloosa dráhy v astronomických jednotkách pro epochu J2000.0 podle tabulky 1 JPL. Pro Zemi jde o těžiště soustavy Země a Měsíce. Slunce je počátkem souřadnic. |

Čísla slouží ke srovnání a mohou se lišit od hodnot v tabulkách pro jinou epochu, výšku či šířku. Jedna astronomická jednotka je přesně 149 597 870,7 km.

## Zdroje číselných údajů

- [JPL Solar System Dynamics — Planetary Physical Parameters](https://ssd.jpl.nasa.gov/planets/phys_par.html) pro střední poloměry, hmotnosti, gravitaci, doby rotace a oběhu.
- [JPL Solar System Dynamics — Approximate Positions of the Planets](https://ssd.jpl.nasa.gov/planets/approx_pos.html) pro velké poloosy.
- [NASA Goddard — Sun Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html) pro parametry Slunce včetně efektivní teploty 5 772 K.
- [NASA Goddard — Planetary Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/) a připojené listy jednotlivých planet pro sklony os a průměrné teploty kamenných planet.
- Teploty při tlaku 1 bar podle podrobných listů NASA pro [Jupiter](https://nssdc.gsfc.nasa.gov/planetary/factsheet/jupiterfact.html), [Saturn](https://nssdc.gsfc.nasa.gov/planetary/factsheet/saturnfact.html), [Uran](https://nssdc.gsfc.nasa.gov/planetary/factsheet/uranusfact.html) a [Neptun](https://nssdc.gsfc.nasa.gov/planetary/factsheet/neptunefact.html).

## Další četba k zastávkám

| Těleso | Podklady NASA Science a JPL |
| --- | --- |
| [Slunce](https://science.nasa.gov/sun/facts/) | [Parker Solar Probe](https://science.nasa.gov/mission/parker-solar-probe/) |
| [Merkur](https://science.nasa.gov/mercury/facts/) | [MESSENGER](https://science.nasa.gov/mission/messenger/) |
| [Venuše](https://science.nasa.gov/venus/facts/) | [Magellan](https://science.nasa.gov/mission/magellan/) |
| [Země](https://science.nasa.gov/earth/facts/) | [Polární záře](https://science.nasa.gov/sun/auroras/), [Měsíc](https://science.nasa.gov/moon/facts/) |
| [Mars](https://science.nasa.gov/mars/facts/) | [Perseverance](https://science.nasa.gov/mission/mars-2020-perseverance/), [západ Slunce v kráteru Gale](https://science.nasa.gov/resource/sunset-in-mars-gale-crater/) |
| [Jupiter](https://science.nasa.gov/jupiter/facts/) | [Juno](https://science.nasa.gov/mission/juno/), [hloubka tryskových proudů](https://www.jpl.nasa.gov/news/nasa-juno-finds-jupiters-jet-streams-are-unearthly/), [Ganymed](https://science.nasa.gov/jupiter/moons/ganymede/) |
| [Saturn](https://science.nasa.gov/saturn/facts/) | [Cassini a Huygens](https://science.nasa.gov/mission/cassini/), [Enceladus](https://science.nasa.gov/saturn/moons/enceladus/), [Titan](https://science.nasa.gov/saturn/moons/titan/facts/) |
| [Uran](https://science.nasa.gov/uranus/facts/) | [Voyager](https://science.nasa.gov/mission/voyager/) |
| [Neptun](https://science.nasa.gov/neptune/facts/) | [Voyager](https://science.nasa.gov/mission/voyager/), [Triton](https://science.nasa.gov/neptune/moons/triton/) |
