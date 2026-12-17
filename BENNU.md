# Skok na Bennu

V laboratoři nech rychlost 15 cm/s, úhel 30° a plošinu 2 m. Změň jen směr. Potom vypni rotaci. Modrá stopa je tvůj let, oranžová stejný odraz na opačnou stranu. Přehrávač končí s modrým letem, posuvník umí čas vrátit. Přetažením natočíš výřez, dvojklik vrací pohled. Ve výzvě se předpověď schová. Cílem je dopad v pásmu ±4° kolem náhodně vybraného majáku. V popisu úhlu dopadu se používá kratší oblouk.

## Co jsme převzali

- [JPL Small-Body Database, číslo 101955, oddíl phys_par](https://ssd-api.jpl.nasa.gov/sbdb.api?sstr=101955&phys-par=1). Z hodnoty diameter 0,48444 km vychází R = 242,22 m, z GM 4,8904 × 10⁻⁹ km³/s² vychází μ = 4,8904 m³/s². Perioda rot_per je 4,296061 h. Všechny výsledky jsou výpočty z těchto nominálních hodnot. Přesnost čísel na displeji popisuje model.
- [NASA VTAD, Bennu 3D Model](https://science.nasa.gov/resource/bennu-3d-model/), [stažený soubor](https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/b/Bennu_1_1.glb). Z modelu pochází textura převedená na JPEG a UV síť zpracovaná pomocí scripts/shapeModels.mjs. V experimentu se promítá na referenční kouli. Osvětlení, hvězdné pozadí, maják i startovní poledník jsou ilustrace.

## Co počítáme

Rovníková rovina, centrální pole, konstantní rotace ω = 2π / T. Vzdálenost od středu na startu je r = R + výška plošiny. Radiální rychlost je v sin α, tečná ωr ± v cos α. Odraz 15 cm/s tak dává v inerciální soustavě podle směru 24,11 nebo 8,10 cm/s. Místní úniková rychlost je přibližně 20,01 cm/s.

Rozhoduje znaménko měrné energie (rychlost v prostoru na druhou dělená dvěma minus μ/r). U vázané dráhy testujeme průchod pod R podle periapsidy. Přesný dotyk bereme jako mezní oběžnou dráhu. Kód v src/ballistics.js používá univerzální anomálii, čas invertuje půlením intervalu a první dopad hledá na sestupné části elipsy. Od úhlu místa dopadu v prostoru odečte pootočení tělesa. Čas přehrávání u úniku nebo velmi dlouhé elipsy končí při osminásobku výchozí vzdálenosti od středu.

Testy v tests/ballistics.test.js porovnávají řešení mimo jiné s oddělenou časovou integrací. Únik z tohoto modelu znamená opuštění pole osamoceného tělesa. Skutečný tvar a rozložení hmoty, terén, změny rotace, Slunce a kolize s plošinou po odrazu vynecháváme. Dlouhé dráhy i nízké oběhy jsou proto myšlenkové pokusy. Pro navigaci sondy se tento výpočet nehodí.
