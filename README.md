# Orbita · Sluneční soustava ve 3D

Interaktivní průzkum Sluneční soustavy v češtině. Obsahuje Slunce, osm planet a krátké medailony sedmi vybraných měsíců. Simulace běží na zařízení. Připojení k internetu potřebují pouze externí odkazy a první instalace vývojových nástrojů.

## Pro děti od 3 do 7 let

**[Stáhnout dětskou hru Sluneční soustava](https://github.com/OndrejKaplan-DRM/Codex_ChatGPT/raw/refs/heads/main/Slunecni-soustava.html)** a otevřít v prohlížeči. Hra má vlastní obrázkovou mapu, zastavitelný model oběhů, hádanky a pexeso. Vše běží bez instalace a připojení. [Návod, zdroje a testy dětské hry](deti/README.md)

## Spuštění bez instalace

1. **[Stáhni soubor Orbita.html](https://github.com/OndrejKaplan-DRM/Codex_ChatGPT/raw/refs/heads/main/Orbita.html)** (přibližně 18 MB).
2. Otevři stažený soubor dvojklikem v moderním prohlížeči.
3. Klikni na **Spustit prohlídku**. Zvuk můžeš zapnout ikonou reproduktoru vpravo nahoře.

Pokud ti prohlížeč zobrazí zdrojový kód, ulož odkaz jako `Orbita.html`. Můžeš také [stáhnout celý projekt jako ZIP](https://github.com/OndrejKaplan-DRM/Codex_ChatGPT/archive/refs/heads/main.zip), rozbalit ho a otevřít soubor `Orbita.html` v kořeni projektu. Soubor `index.html` je vstup pro vývojový server.

![Pohled na Saturn, měsíc Enceladus a Titan v aplikaci Orbita](docs/orbita.jpg)

## Prohlídka

Pro plynulé otáčení použij WebGL 2 a hardwarovou akceleraci. Pokud WebGL 2 chybí, aplikace použije místní statické rendery. Osvětlení, barvy, rychlost rotace, hvězdná obloha a měsíce v průzkumu jsou názorné ilustrace.

- **Průzkum** začíná u Saturnu. Táhni za model, přibliž kolečkem nebo dvěma prsty. Dvojklik nebo R vrátí výchozí pohled. Klávesy ← a → přepínají tělesa. Klávesa P pozastaví otáčení nebo prohlídku. Zvuk zapneš vpravo nahoře.
- **Spustit prohlídku** zahájí cestu od Slunce k Neptunu s českými texty a devíti zastávkami po 18 sekundách. Kliknutím na úsek časové osy přeskočíš na vybrané těleso. Esc ukončí let.
- **Podrobnosti** obsahují příběhy a parametry těles. U planet najdeš také odhad vzdálenosti od Slunce a doby letu světla ke dni otevření panelu.
- **Mapa soustavy** nabízí posun v čase, volbu data a času v UTC od roku 1800 do roku 2050, pohled shora a dva způsoby zobrazení vzdáleností. Výchozí režim zvýrazní vnitřní dráhy. Ve druhém režimu mají vzdálenosti společné měřítko. Posouvat můžeš dvěma prsty nebo tažením se stisknutým Shiftem. Ikony planet jsou v obou režimech zvětšené.
- **Porovnání** drží společnou stupnici rozměrů. Vyber dvojici těles a klikni na fyzikální veličinu pro zobrazení poměru. Při mimořádně velkém rozdílu velikostí se vedle malého tělesa zobrazí i označený zvětšený výřez.

## Vývoj

Doporučená verze je Node.js 24 s npm. V terminálu spusť následující příkazy.

```sh
git clone https://github.com/OndrejKaplan-DRM/Codex_ChatGPT.git
cd Codex_ChatGPT
npm ci
npm start
```

Otevři http://localhost:3000/. Server ukončíš klávesami Ctrl+C. Pokud je port 3000 obsazený, můžeš zvolit jiný příkazem `npm run dev -- --port 3001`.

### Testy a sestavení

```sh
npm test
npm run build
npm run offline
npm run test:browser
```

Výstup ve složce `dist/` je určen pro statický HTTP server. Příkaz `npm run offline` sestaví i přenosný soubor `Orbita.html`. Prohlížečový test v Playwrightu použije výchozí Chromium na /usr/bin/chromium, případně cestu v proměnné prostředí CHROMIUM. Načítá přímo obsah přenosného dokumentu s vypnutou sítí. Pro test běžící aplikace použij `npm run test:browser -- http://localhost:3000/`.

Všechny obrázky jsou již součástí zdrojů. Jejich přegenerování není pro běh potřeba. Při změnách shaderu spustíš s běžícím vývojovým serverem `node scripts/renders.mjs`, případně jen `node scripts/renders.mjs saturn`. Pozadí generuje `scripts/dust.mjs` pomocí ImageMagick, potřebuje zapisovatelnou složku scratch.

## Model a zdroje

- [Fyzikální data, míry a podklady](DATA.md)
- [Výpočet poloh, referenční kontrola a chyby modelu](ORBITS.md)
- [Původ obrazových podkladů, ikony a písma](CREDITS.md)
