# Zdroje a licence

## Mapy povrchů a atmosfér

Textury Slunce, planet, Měsíce, pozemských mraků a nočních světel i profil Saturnových prstenců pocházejí od [Solar System Scope](https://www.solarsystemscope.com/textures/). Použity pod licencí [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/).

Zdrojové soubory byly získány prostřednictvím kopií [astrabros/solarsystem-textures-8k](https://github.com/astrabros/solarsystem-textures-8k) a [astrabros/solarsystem-textures](https://github.com/astrabros/solarsystem-textures). Větší mapy byly převzorkovány na šířku nejvýše 4096 pixelů a optimalizovány pro web. U Venuše je použita vrstva atmosféry. Shader upravuje barevné podání, osvětlení, stíny a zákal. Náhledy v public/thumbs a public/stills jsou rendery tohoto shaderu.

Tento odstavec popisuje zděděné podklady z commitu fc20283. Nové zdroje, jejich úpravy a ilustrace mají vlastní [soupis](SURFACES.md). Polohy a velikosti měsíců u modelů v atlasu slouží jako navigace. Náhledy ukazují jednotlivé modely jejich vlastních těles.

## Rozhraní

- Písma Manrope a IBM Plex Mono jsou šířena s licencí SIL Open Font License 1.1. Kopie licencí jsou v adresáři licenses.
- Ikony [Lucide](https://lucide.dev/) jsou převzaty z balíčku lucide. Licenční podmínky ISC a MIT jsou v souboru licenses/lucide.txt.
- Hudbu a zvukové přechody syntetizuje modul src/sound.js pomocí Web Audio API.

- Three.js je distribuován pod [licencí MIT](licenses/three.txt). Slouží pro renderování krajin.
- Astronomy Engine od Dona Crosse je distribuován pod [licencí MIT](licenses/astronomy-engine.txt). Používáme jej pro oblohu, zatmění a výpočet směru k tělesům.
- Texty výkladu jsou české autorské scénáře s [rozpisem pramenů](EPISODES.md). Mluvené slovo vzniklo lokálně s modelem [Kasandra](VOICE.md). Jako další volbu lze využít vlastní místní český hlas systému.
