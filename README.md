# ORBITA · Horizonty

Česká vesmírná laboratoř. Na planetce Bennu stačí změnit směr odrazu a ze skoku je cesta do volného prostoru. Dokážeš ještě dopadnout k majáku, když před tebou schováme dráhu letu?

**[Stáhnout Orbita.html](https://github.com/OndrejKaplan-DRM/Codex_ChatGPT/raw/refs/heads/orbita/horizonty/Orbita.html)** · **[Celá větev v ZIP](https://github.com/OndrejKaplan-DRM/Codex_ChatGPT/archive/refs/heads/orbita/horizonty.zip)** · [Co se změnilo a jak jsme to ověřili](HORIZONTY.md)

![Laboratoř ORBITY s planetkou Bennu a pěti experimenty](docs/horizonty.jpg)

## Spuštění bez instalace

1. Ulož si soubor **Orbita.html** z odkazu výše. Má přibližně 76 MiB včetně snímků Slunce, modelů i českého hlasu. Pokud se ukáže kód, použij Uložit jako. U ZIP nejdřív rozbal archiv a stejný soubor najdeš v kořeni projektu.
2. Otevři **Orbita.html** dvojklikem v moderním prohlížeči. Pro 3D povrchy potřebuješ WebGL 2 a zapnutou hardwarovou akceleraci. Bez WebGL má Atlas připravené statické pohledy. Prohlížení citovaných webů vyžaduje internet.
3. Vyber **Zkusit odraz** nebo **První let**. Ten tě během tří minut provede ovládáním. Když výklad ukáže něco zajímavého, stiskni **T** nebo **Převzít řízení**. Pak se můžeš vrátit tlačítkem **Zpět k výkladu**.

## Co zkusit během prvních pěti minut

| Skok na Bennu | Sluneční observatoř |
| --- | --- |
| [![Dvě trajektorie odrazu](docs/bennu.jpg)](BENNU.md) | [![Porovnání slunečních snímků](docs/sdo.jpg)](SOLAR.md) |
| Nech 15 cm/s, 30° a plošinu 2 m. Změň pouze směr. Pak vypni rotaci a zkus oba odrazy znovu. | Zaměř oblast AR 3664. Přetáhni rozhraní mezi skvrnami a magnetogramem. Posouvej datum od 5. do 12. května 2024. |
| **Soumrak na Marsu** | **Obloha** |
| [![Večer na Marsu](docs/mars.jpg)](TERRAIN.md) | [![Úplné zatmění v Burgosu](docs/burgos.jpg)](OBSERVATORY.md) |
| Sleduj Slunce při západu. Projdi se pomocí WASD, s Shiftem poběž a mezerníkem vyskoč. Zkus Zaostřit. Na dotykovém displeji použij páčku a tažení. | U zatmění 12. srpna 2026 přesuň pozorovatele z Prahy do Burgosu. Zjisti, kde se poslední srpek Slunce ztratí docela. |
| **Poslední signál** | **Kino** |
| [![Pád k horizontu a vysílání signálu](docs/sagittarius.jpg)](GRAVITY.md) | [![Kino s Prvním letem a výpravami](docs/kino.jpg)](EPISODES.md) |
| Na 56,5 % dráhy pošli pulz z padající lodi. Zopakuj pokus při vznášení ve stejné vzdálenosti. Co uslyší vzdálený přijímač? | Začni výpravou 001 Noční pošta. Podívej se, kudy putovalo světlo na noční stranu Měsíce. V nabídce **?** lze zapnout rodinný režim s 30 výpravami. |

V **Atlasu** hledej mezi 42 tělesy. Tažením otáčíš, kolečkem nebo dvěma prsty přibližuješ. Dvojklik nebo **R** vrací pohled. Na **Mapě** zvol datum v UTC a přepni měřítko drah osmi planet. V **Porovnání** vyber dvojici těles a veličinu. Ve **Výpravě do nitra** zkus přenést sondu ze zemského jádra do stejné poměrné hloubky v Jupiteru.

## Odkud pocházejí obrazy a údaje

| Oblast | Co lze dohledat |
| --- | --- |
| [Bennu](BENNU.md) a [Poslední signál](GRAVITY.md) | Vstupy modelů, rovnice, zjednodušení a pokusy k zopakování |
| [Slunce](SOLAR.md) a [obloha](OBSERVATORY.md) | Odkazy na všech 32 originálů SDO, časy expozic, hvězdy Hipparcos, porovnání zatmění s GSFC |
| [Povrchy v Atlasu](SURFACES.md) a [původní licence](CREDITS.md) | Modely NASA, konkrétní obrazové vrstvy, kontrolní otisky, výtvarné úpravy a zděděné mapy |
| [Přistání](TERRAIN.md) a [řezy tělesy](INTERIOR.md) | Geometrie oblohy, osvětlení, gravitace, vrstvy, meze znalostí a ilustrace |
| [Čísla nových těles](EXTRAS.md) a [medailony](ENTRY_SOURCES.md) | Zdroje podle těles a tvrzení, převody jednotek a odvozené veličiny |
| [Základní údaje](DATA.md) a [dráhy](ORBITS.md) | Původní údaje ORBITY, použitelnost aproximace a chyby modelu |
| [Výpravy](EPISODES.md) a [hlas](VOICE.md) | Prameny po kapitolách, podíl sdílených scén, délky, licence a výroba české řeči |

## Vývoj a kontrola

Pro vývoj doporučujeme Node.js 24 s npm. Soubor `index.html` je vstup pro Vite.

```sh
git clone --branch orbita/horizonty --single-branch https://github.com/OndrejKaplan-DRM/Codex_ChatGPT.git
cd Codex_ChatGPT
npm ci
npm start
```

Otevři http://localhost:3000/. Server ukončíš klávesami Ctrl+C. Jiný port nastavíš pomocí `npm run dev -- --port 3001`.

```sh
npm test
npm run build
npm run offline
npm run test:browser
```

`npm run build` připraví složku `dist/` pro statický web. Příkaz `npm run offline` sestaví web znovu a vytvoří samostatný dokument. Velikost hlavního skriptu souvisí s vloženými daty a sestavením do jednoho souboru.

Prohlížečový test používá Playwright Core s Chromiem na `/usr/bin/chromium`. Cestu lze změnit proměnnou `CHROMIUM`. Test načítá obsah přenosného dokumentu s vypnutou sítí. Běžící vývojový server lze otestovat přes `npm run test:browser -- http://localhost:3000/`. Kontrolu všech klipů spustíš příkazem `python3 scripts/narrate.py` s nainstalovaným ffprobe.

Obrázky a zvuk už jsou ve zdrojích. Při změnách shaderu Atlasu lze s běžícím vývojovým serverem přegenerovat náhledy příkazem `node scripts/renders.mjs`, případně jen `node scripts/renders.mjs saturn`. Pozadí generuje `scripts/dust.mjs` pomocí ImageMagick, potřebuje zapisovatelnou složku scratch.
