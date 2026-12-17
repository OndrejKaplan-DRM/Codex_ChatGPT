# Poslední signál

Dokážeš vyslat pulz, jehož frekvence u vzdáleného přijímače klesne na jedno až dvě procenta? V Laboratoři otevři **Poslední signál**. Nech loď padat, odešli zprávu a při zastaveném přehrávání přepni na vznášení. Odešli druhou. Poloměr zůstal stejný. Změnil se pohyb vysílače, a tím i posuv frekvence. Přepínač porovnává dva pozorovatele. Skutečná loď by k okamžitému zabrzdění potřebovala nekonečně velké zrychlení.

## Pokus k zopakování

Při volném pádu nastav posuvník na 56,5 % dráhy přehrávače. To odpovídá poloměru 1,027051 Rₛ. Všechny výsledky v tabulce počítá [model](src/blackHolePhysics.js) z téhož místa.

| Měření | Pád z klidu ve 12 Rₛ | Vznášení |
|---|---:|---:|
| Poměr přijaté a vyslané frekvence | 1,386 % | 16,229 % |
| Čas na palubě od uvolnění | 45 min 35,74 s | vlastní start nezadán |
| Příjem od prvního doručeného pulzu | 65 min 4,97 s | bez časové reference |
| Úhlový poloměr stínu, bez záře disku | přibližně 43,4° | přibližně 155,8° |

Na horizontu dosáhnou palubní hodiny 45 min 36,94 s. Poslední zachytitelný pulz v tomto idealizovaném pokusu neexistuje. Můžeš jej vyslat libovolně těsně **před** průchodem, ale doba čekání na příjem v dálce roste bez omezení. Na horizontu a pod ním už ven zprávu neposíláme. Nulový výstup funkce pro frekvenci zde označuje ztrátu spojení. Posuvník umožňuje kdykoli přehrát minulost. Uvnitř horizontu tento návrat nelze provést žádným manévrem.

## Prameny a jejich použití

| Pramen | Převzaté hodnoty a tvrzení |
|---|---|
| [GRAVITY Collaboration, Mass distribution in the Galactic Center based on interferometric astrometry of multiple stellar orbits](https://arxiv.org/abs/2112.07478), abstrakt a výsledky | Hmotnost centrálního objektu z měření drah hvězd. Používáme zaokrouhlených 4,30 milionu slunečních hmotností. Hmotnost určuje časové a délkové měřítko. |
| [IAU, rezoluce B3 z roku 2015](https://arxiv.org/abs/1510.07674), tabulka nominálních konstant | Nominální sluneční gravitační parametr 1,3271244 × 10²⁰ m³/s² pro převod hmotnosti. |
| [JPL Solar System Dynamics, Astrodynamic Parameters](https://ssd.jpl.nasa.gov/astro_par.html), položka speed of light in vacuum | Rychlost světla ve vakuu 299 792 458 m/s. |
| [Sean M. Carroll, Lecture Notes on General Relativity](https://arxiv.org/abs/gr-qc/9712019), kapitoly 3 a 7 | Geodetická odchylka (3.113), Schwarzschildova metrika (7.29), integrály pohybu (7.43–48), nestabilní kružnice světla a mez stability hmotných částic (7.51–52 a výklad), radiální šíření světla (7.65–66) a jednosměrnost horizontu. Z těchto vztahů odvozujeme výpočty níže. |
| [Volker Perlick a Oleg Yu. Tsupko, Calculating black hole shadows](https://arxiv.org/abs/2105.07101), rovnice 6–8 | Úhlová velikost stínu pro statického pozorovatele, výběr větve pod fotonovou sférou a kritický záměrný parametr. Kontrola formule pro pohybujícího se pozorovatele pomocí aberace. |

## Jak se počítá pád a příjem

Uvažujeme izolovanou kulově symetrickou černou díru bez rotace a náboje. Model Sagittarius A* přebírá jen hmotnost. Horizont má poloměr Rₛ = 2GM/c², přibližně 12,699 milionu km. Souřadnice r je obvod kruhu dělený 2π a vyjádřený v jednotkách Rₛ. Časová jednotka Rₛ/c trvá přibližně 42,3592 s. Start v r₀ = 12, konec v r = 0,02, cíl 1 až 2 % a vzdálenost bodů 2 m jsou volby tohoto pokusu.

- Pro radiální volný pád z klidu klademe f = 1 − 1/r, E = √(1 − 1/r₀), v = √(1/r − 1/r₀). Potom dr/dτ = −v a vně horizontu dt/dτ = E/f. Písmeno v zde značí velikost změny radiální souřadnice za jednotku vlastního času.
- Vlastní čas integrujeme dosazením λ = arccos √(r/r₀). Dostaneme τ = r₀^(3/2) · (λ + sin(2λ)/2). Proto je čas průchodu horizontem konečný. Model pokračuje ještě 28,90 palubní sekundy k zadanému konci.
- U radiálního světla vyslaného ven je vně horizontu konstantní t − r∗, kde r∗ = r + ln(r − 1). Odečtením prvního pulzu dostáváme čas příjmu t + r₀ − r + ln((r₀ − 1)/(r − 1)). Jde o časový rozdíl u ideálního, velmi vzdáleného statického přijímače. Společná cesta k přijímači se odečte.
- Inverze derivace času příjmu podle τ dává poměr frekvencí f/(E + v). U statického vysílače dostáváme √f. K udržení polohy je nutné vlastní zrychlení c²/(2 Rₛ r² √f), které s přiblížením k horizontu diverguje.
- Radiální rozdíl zrychlení dvou blízkých volně padajících bodů ve vzdálenosti L vychází z geodetické odchylky jako L c²/(Rₛ² r³). Pro L = 2 m na horizontu vyjde asi 1,115 mm/s². Poloviční poloměr přinese osminásobek. Jde o místní aproximaci. Aplikace neodhaduje odolnost posádky ani chování materiálů.

## Světlo a hranice vizualizace

Fotonová sféra leží v r = 1,5. Kritický záměrný parametr b = √27/2 určuje stín. Pro statického pozorovatele platí sin α = b √f/r. Pod fotonovou sférou zvolíme α > π/2. U padající kamery řešíme rovnici r sin α = b (E − v cos α). Stín při průchodu horizontem nezakryje celou oblohu. I po průchodu může pozorovatel obdržet světlo zvenčí.

Pro každý z 768 směrů počítáme v rovině paprsku u = 1/r ve 193 úhlových uzlech do 4π. Radiální rovnici světla u″ = 3u²/2 − u, případně její první integrál pro monotónní dráhu, řešíme metodou Runge–Kutta 4. řádu. [Shader](src/blackHole.glsl) interpoluje tabulku a zkouší až čtyři průchody rovinou disku. V blízkosti hranice stínu se velmi složité dráhy mohou ztratit. Jasnou linku pro nerozlišené obrazy kreslíme uměle.

- Tenký disk má vnitřní mez v r = 3 podle nejvnitřnější stabilní kruhové dráhy hmotných částic. Umístění vnějšího okraje do r = 10, struktura, barvy a jas jsou ilustrace. Zohledňujeme pohyb plynu na kruhových drahách, ale nepočítáme vývoj plazmatu ani úplný přenos záření.
- Oblohu s 29 000 světelnými body i šum disku generuje [renderer](src/blackHoleRender.js) s pevným počátečním stavem 4532. Obloha není hvězdnou mapou z observatoře. [Obálka](public/covers/gravity.webp) je vlastní výřez z běžícího modelu v Chromiu, 1200 × 666 px, r = 12, natočení −0,396 a +0,09 radiánu. V této scéně nepoužíváme cizí snímky ani textury.
- Stereografická projekce, proměnný zorný úhel, rozložení 60 sekund přehrávání a orientace kamery jsou režijní volby. Na palubě uplyne více času. Bez WebGL 2 zůstanou dostupné přístroje a vysílač.

## Kontrola

Příkaz `node tests/blackHole.test.js` spouští sedm testů. Ověřují převod posuvníku tam a zpět, hladký průchod vlastního času horizontem, konec komunikace a zákaz vznášení, poměr frekvencí z časového odstupu pulzů, stín a jeho aberaci, časy samostatnou Simpsonovou integrací a světelné paprsky nezávislou kvadraturou. Ta pro vybrané přímé dráhy i dráhy s bodem obratu kontroluje odchylku do 10⁻⁵ radiánu. Tolerance se vztahuje na testované paprsky před interpolací a vykreslením.
