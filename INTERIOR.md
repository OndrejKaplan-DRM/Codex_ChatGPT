# Výprava do nitra

Na Zemi vyber vnější jádro a přepni na Jupiter. Sonda zůstane ve stejné **poměrné hloubce**, ale uvidíš jiný materiál schopný vést proud. Jezdcem najdi hranici, kde zvolený řez přejde do další vrstvy. Přesná poloha přechodu u obrů zůstává otevřená.

## Co měří osa

Řez kreslí `src/interior.js` do plátna prohlížeče. Nepoužívá fotografie ani převzaté kresby. Hloubka je vzdálenost od vnějšího okraje idealizované koule směrem ke středu. Zlomek 0,5 znamená polovinu zvoleného poloměru. Okraj u hvězdy a plynných planet nepředstavuje pevnou zem. Pro Zemi a Uran je základem rovníkový průměr na stránkách NASA, což se liší od středního průměru v Atlasu.

Barvy, záře, vlnky, šířka čar, přesný průběh rozhraní a pohyb sondy jsou ilustrace. Údaj vedle názvu vrstvy popisuje zdrojovou hodnotu nebo rozsah pro celou vrstvu či její část. Zobrazené kilometry představují souřadnici ve zvoleném modelu. Počet číslic nevypovídá o přesnosti znalosti nitra. Ruční režim přepočítá zvolený podíl lineárně na kilometry. Při automatickém sestupu dostane každá vrstva 7,4 sekundy, aby se daly přečíst i popisy velmi tenkých vrstev. V režimu Kino určuje poměrnou hloubku postup kapitoly.

## Zdrojové údaje a volby pro jednotlivé řezy

### [Země · NASA Science, Earth Facts](https://science.nasa.gov/earth/facts/)

- **Size and Distance** uvádí rovníkový průměr 12 756 km. Ve výpočtu bereme polovinu, 6 378 km.
- **Structure** popisuje pevné vnitřní jádro ze železa a niklu s poloměrem asi 1 221 km a teplotou až přibližně 5 400 °C. Vnější jádro tvoří kapalné železo a nikl ve vrstvě silné asi 2 300 km. Plášť je nejmohutnější vrstva s tloušťkou zhruba 2 900 km. Průměrná mocnost kůry je 30 km na pevnině a 5 km pod oceánem.
- **Magnetosphere** spojuje vznik magnetického pole s rotací Země a pohybem roztaveného kovu v jádře.
- Kreslíme řez pod pevninou. Protože zaokrouhlené tloušťky nedají přesně poloměr Země, zachováváme rozměry obou částí jádra. Vnitřní jádro začíná v hloubce 6 378 − 1 221 = 5 157 km a vnější v hloubce 5 157 − 2 300 = 2 857 km. Modelový plášť tak zaujímá 2 827 km. Číslo v popisku pláště je zaokrouhlená hodnota z článku.

### [Slunce · NASA Science, Sun Facts](https://science.nasa.gov/sun/facts/)

- **Size and Distance** uvádí přibližný poloměr 700 000 km. **Structure** rozlišuje jádro, zářivou zónu a konvektivní zónu. V jádru se vodík slučuje na helium, teplota dosahuje přibližně 15 milionů °C a hustota asi 150 g/cm³. Rozměr jádra 138 000 km používáme jako radiální tloušťku, takže začíná 562 000 km pod vnějším okrajem.
- **Structure** uvádí přibližně 170 000 let pro přenos energie od jádra k vrcholu konvektivní zóny. Údaj se vztahuje k přenosu energie přes oblast, celou cestu nemusí urazit jediný foton. V konvektivní zóně teplota klesá pod dva miliony °C a vzhůru proudí horké plazma.
- **Surface** popisuje fotosféru jako zdroj většiny viditelného světla s teplotou kolem 5 500 °C. Tloušťku 250 **mil** převádíme na přibližně 400 **km**. Sluneční skvrny popisuje **Key Sun Features**. V aplikaci je zobrazuje i snímek fotosféry HMI v [Sluneční observatoři](SOLAR.md).
- Pro kresbu klademe hranici konvektivní a zářivé zóny do 30 % hloubky, tedy 210 000 km. Tuto vzdálenost jsme zvolili pro názornost. Chromosféru, přechodovou oblast ani korónu v řezu nezobrazujeme.

### [Mars · NASA Science, Mars Facts](https://science.nasa.gov/mars/facts/)

- **Size and Distance** uvádí poloměr 3 390 km. **Structure** udává kůru 10 až 50 km, skalnatý plášť o mocnosti 1 240 až 1 880 km a jádro ze železa, niklu a síry s poloměrem 1 500 až 2 100 km.
- **Surface** vysvětluje načervenalou barvu oxidací železa v horninách a prachu. **Magnetosphere** popisuje absenci dnešního globálního magnetického pole a zmagnetované části kůry na jihu.
- Z rozsahů jsme vybrali kůru silnou 30 km a poloměr jádra 1 800 km. Jádro proto v modelu začíná v hloubce 1 590 km a plášť je silný 1 560 km.

### [Jupiter · NASA Science, Jupiter Facts](https://science.nasa.gov/jupiter/jupiter-facts/)

- **Size and Distance** uvádí poloměr 69 911 km. Úvod a **Atmosphere** popisují vodík, helium a oblaka čpavku a vody. **Surface** upozorňuje, že na tomto obru chybí pevný povrch vhodný pro přistání.
- **Structure** vysvětluje stlačování vodíku, možný vznik vodivého kovového vodíku asi v polovině cesty do středu a jeho vztah k magnetickému poli. Měření gravitace a magnetického pole sondou Juno naznačují rozptýlené jádro bez ostré hranice.
- Přibližnou polovinu poloměru kreslíme v hloubce 34 956 km. Hloubky 7 500 a 53 000 km jsme vybrali pro čitelnost schématu. Barvy shrnují oblasti s postupnými změnami vlastností hmoty.

### [Uran · NASA Science, Uranus Facts](https://science.nasa.gov/uranus/facts/)

- **Size and Distance** uvádí rovníkový průměr 51 118 km, odkud vychází poloměr 25 559 km. **Atmosphere** a **Structure** popisují atmosféru s převahou vodíku a helia, pohlcování červeného světla metanem a modrozelenou barvu planety.
- **Structure** představuje model s nejméně 80 % hmotnosti v husté horké tekutině obsahující vodu, metan a čpavek nad malým skalnatým jádrem. Teplotu poblíž jádra 4 982 °C zaokrouhlujeme na přibližně 5 000 °C.
- Hloubky 4 500 a 21 500 km oddělují pouze barevné oblasti kresby. Hmotnostní podíl tekutiny sám o sobě neurčuje její radiální tloušťku.
