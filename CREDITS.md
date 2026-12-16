# Zdroje a licence

## Mapy povrchů a atmosfér

Textury Slunce, planet, Měsíce, pozemských mraků a nočních světel i profil Saturnových prstenců pocházejí od [Solar System Scope](https://www.solarsystemscope.com/textures/). Použity pod licencí [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/).

Zdrojové soubory byly získány prostřednictvím kopií [astrabros/solarsystem-textures-8k](https://github.com/astrabros/solarsystem-textures-8k) a [astrabros/solarsystem-textures](https://github.com/astrabros/solarsystem-textures). Větší mapy byly převzorkovány na šířku nejvýše 4096 pixelů a optimalizovány pro web. U Venuše je použita vrstva atmosféry. Shader upravuje barevné podání, osvětlení, stíny a zákal. Náhledy v public/thumbs a public/stills jsou rendery tohoto shaderu.

Hvězdné pozadí vychází z procedurálního šumu a pseudonáhodného rozložení bodů. Výhled nezachycuje konkrétní směr oblohy. Zobrazení měsíců je ilustrační, u kamenných a ledových měsíců využívá texturu našeho Měsíce. Orientační parametry měsíců vycházejí z [JPL Satellite Physical Parameters](https://ssd.jpl.nasa.gov/sats/phys_par/) a [JPL Satellite Mean Elements](https://ssd.jpl.nasa.gov/sats/elem/).

## Rozhraní

- Písma Manrope a IBM Plex Mono jsou šířena s licencí SIL Open Font License 1.1. Kopie licencí jsou v adresáři licenses.
- Ikony [Lucide](https://lucide.dev/) jsou převzaty z balíčku lucide. Licenční podmínky ISC a MIT jsou v souboru licenses/lucide.txt.
- Hudbu a zvukové přechody syntetizuje modul src/sound.js pomocí Web Audio API.
