# Sluneční soustava pro děti od 3 do 7 let

[Stáhnout samostatnou hru](https://github.com/OndrejKaplan-DRM/Codex_ChatGPT/raw/refs/heads/main/Slunecni-soustava.html) a otevřít v běžném prohlížeči. Pokud se zobrazí zdrojový text, ulož odkaz pod názvem `Slunecni-soustava.html`. Stačí tento jediný soubor. Hra nevyžaduje WebGL, přihlášení ani připojení k internetu.

## První výprava

1. Ťukni na Zemi. Kolem ní obíhá Měsíc. Tlačítko **Povídej** i velký obrázek střídají tři zajímavosti. Dole můžeš navštívit další planetu.
2. Domečkem se vrátíš na mapu. Za každé nové místo dostaneš jednu hvězdičku. Klepnutím na hvězdu vlevo nahoře otevřeš sbírku. **Objevuj** na mapě vybere příští nenavštívené místo.
3. Raketa na mapě otevře pohled na oběžné dráhy. Pohyb můžeš zastavit a vybrat planetu. Tlačítko s raketou tě pak vrátí na oběžné dráhy.
4. **Hádej** nabízí pět úkolů za sebou. Žárovka ukáže obrázkovou nápovědu. **Pexeso** končí nalezením všech dvojic. Hry nemají časový limit ani tresty za chyby.

| Nastavení | Hádej | Pexeso |
| --- | --- | --- |
| 3–4 roky, výchozí | Najdi stejný obrázek ze tří možností | 3 dvojice |
| 5–7 let | Vyber ze čtyř možností podle slovní hádanky | 6 dvojic |

Obtížnost se mění ozubeným kolečkem. Změna rozehraje nové kolo. Klávesou Esc zavřeš dialog nebo se vrátíš na mapu. V příběhu fungují i klávesy vlevo a vpravo. Tlačítka lze vybrat klávesou Tab a potvrdit klávesou Enter nebo mezerníkem.

## Pro dospělé

- Herní efekty vytváří Web Audio po prvním dotyku. Český přednes používá jen místní hlas pro češtinu, který prohlížeč zpřístupňuje přes Web Speech API. Pokud chybí, hra dál ukazuje text a obrázky. Efekty fungují nezávisle na dostupnosti hlasu. Každá planeta má vlastní vymyšlený zvuk.
- V nastavení lze vypnout pohyb i zvuk. Při prvním spuštění se zohlední systémová předvolba pro omezení animací. Celá obrazovka je dostupná jen v prohlížečích, které ji podporují.
- Hra nemá reklamy, analytiku ani síťová volání. Nastavení a navštívená tělesa si pamatuje v místním úložišti pod klíčem `orbita.deti.v1`. Při zablokovaném ukládání zůstává stav jen do zavření nebo obnovení stránky. Mezi staženou a webovou verzí se postup nepřenáší.
- Na mapě je Slunce a osm planet. Devět hvězdiček odpovídá devíti návštěvám. Pořadí čti po řádcích zleva doprava. Přerušované čáry na mapě jsou ozdobné. Pohled z rakety zachovává pořadí planet a ukazuje rychlejší obíhání těch bližších. Výchozí polohy, barvy, průměry, vzdálenosti ani doby oběhu nejsou v měřítku. Pro fyzikálně podrobnější průzkum je v kořeni repozitáře [Orbita](../README.md).

## Vývoj a ověření

Dětská aplikace je samostatná. Přímo otevři `deti/index.html`, případně na vývojovém serveru původního projektu cestu `/deti/`. Sestavení přenosné hry i testy používají jen standardní moduly Node.js. V kořeni repozitáře spusť

```sh
node deti/build.mjs
node deti/test.mjs
```

První příkaz obnoví `Slunecni-soustava.html`. Druhý porovná sestavení bajt po bajtu a ověří syntaxi, obsah, jedinečnost identifikátorů a vazby v SVG.

Pro test v prohlížeči spusť `node deti/test.mjs deti-kontrola.html`. Zvol volnou cestu pro dočasný výstup. Soubor otevři v aktuálním Chromu nebo Edge a nech kartu v popředí, dokud se nezobrazí `PASS ALL` nebo popis chyby. Test používá oddělené úložiště, vykreslí 16 zvukových efektů přes OfflineAudioContext a kontroluje ovládání ve 14 velikostech okna. Projde všech 27 textů, přepnutí z oběžných drah do detailu a zpět, obě obtížnosti, chybné volby, obě vítězství i přechod do jiné hry během odměny. Výslovnost místního hlasu je potřeba hodnotit na konkrétním zařízení.

| Soubor | Obsah |
| --- | --- |
| `worlds.js` | České názvy, zajímavosti a otázky. Index odpovídá pořadí od Slunce. |
| `art.js` a `landscape.js` | Vlastní vektorové kresby a procedurálně kreslená obloha |
| `game.js` | Navigace, stavy her, animace oběhů a ukládání |
| `audio.js` | Syntéza efektů, vypnutí zvuku a místní čtení |
| `space.css` | Rozvržení, dotykové ovládání a animace |
| `build.mjs` a `test.mjs` | Přenosné vydání a jeho kontrola |

## Podklady

Astronomické zajímavosti vycházejí z přehledů NASA [Planety](https://science.nasa.gov/solar-system/planets/), [Slunce](https://science.nasa.gov/sun/facts/), [Merkur](https://science.nasa.gov/mercury/facts/), [Venuše](https://science.nasa.gov/venus/venus-facts/), [Země](https://science.nasa.gov/earth/facts/), [Mars](https://science.nasa.gov/mars/facts/), [Jupiter](https://science.nasa.gov/jupiter/facts/), [Saturn](https://science.nasa.gov/saturn/facts/), [Uran](https://science.nasa.gov/uranus/facts/) a [Neptun](https://science.nasa.gov/neptune/neptune-facts/).

Písmo Nunito Bold je použito v podmnožině znaků pro češtinu pod licencí [SIL Open Font License 1.1](OFL.txt). Kopie licence je vložena i do samostatného HTML. Kresby a zvukové efekty vznikají přímo ve hře.
