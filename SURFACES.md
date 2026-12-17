# Původ obrazů v atlasu

Výchozí verze fc20283 už obsahovala textury Slunce, osmi planet a Měsíce. Platí pro ně [původní licence](CREDITS.md). Nové záběry SDO mají [vlastní soupis po snímcích](SOLAR.md). Měsíc v této větvi dostal vlastní otočný glóbus s původní mapou.

## Nové podklady z NASA

Tabulka uvádí vždy stránku tvůrce, přesný původní soubor, index vloženého obrazu počítaný od nuly, jeho jméno (pokud má), způsob použití a otisk výsledného JPEG. Každý řádek odpovídá souboru `public/textures/<id>.jpg`. Autorem je NASA Visualization Technology Applications and Development (VTAD), u Phobosu a Deimosu NASA/JPL-Caltech.

Všechny obrázky v tabulce jsou **výtvarné podklady 3D modelů NASA**. Celý globus nelze pokládat za jednotlivou fotografii, bezešvou měřenou mapu ani záznam přirozené barvy. Haumea, Makemake a Eris jsou zejména představy vzhledu, u Titanu přidáváme jantarový zákal. Částečně zmapované světy včetně Pluta a měsíců Uranu mohou obsahovat nevýrazné, doplněné či chybějící oblasti. Šedá plocha tak nemusí být geologický útvar. U Charonu se zesiluje expozice.

| Id a autorova stránka | GLB a obraz | Geometrie | SHA-256 JPEG |
|---|---|---|---|
| [ariel](https://science.nasa.gov/resource/ariel-3d-model/) | [GLB](https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/a/Ariel_1_1158.glb) · 0 · color_2016_03_09.jpg | koule | `b02074f231cb880b0b68c514a632d0e79f34a5f16c304f1f6c7d542070e08b04` |
| [arrokoth](https://science.nasa.gov/resource/arrokoth-3d-model/) | [GLB](https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/a/Arrokoth.glb) · 0 · bez jména | síť GLB | `de2bbfb6549d00b1ed8b0f5eb575894b2ae67f4a6be016ba49ea90f5edf7a6b5` |
| [bennu](https://science.nasa.gov/resource/bennu-3d-model/) | [GLB](https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/b/Bennu_1_1.glb) · 0 · bennu_diff.jpg | síť GLB | `1d47d09891db9e03c960a71fcf5386fcbc1604674c2d9304208971d03b5b8578` |
| [callisto](https://science.nasa.gov/resource/callisto-3d-model/) | [GLB](https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/c/Callisto_1_4821.glb) · 0 · color_2016_03_10.jpg | koule | `e48aca76ce81be065658d5511ca3811c006a8b6f26e7e213034a469b8087ddd9` |
| [ceres](https://science.nasa.gov/resource/ceres-3d-model/) | [GLB](https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/c/Ceres_1_1000.glb) · 1 · ceres_diff.jpg | koule | `ad1eb82f0f74d555dd713d5def17c994bf396dbcf312e4209a142c50eff1c963` |
| [charon](https://science.nasa.gov/resource/charon-3d-model/) | [GLB](https://science.nasa.gov/wp-content/uploads/2023/09/Charon_1_2.glb) · 0 · color_2016_03_09.jpg | koule | `9cd32784ec42a90835f06eda2f19243c943eb93d9e584837c60b59551f3bac23` |
| [deimos](https://science.nasa.gov/resource/deimos-mars-moon-3d-model/) | [GLB](https://assets.science.nasa.gov/content/dam/science/psd/mars/resources/gltf_files/24879_Deimos_1_1000.glb) · 0 · deimos_tex_01.jpg | síť GLB | `3b3005d846d4d89332795abe2aa769ae7f01f6873ab7cf92899f06115138036d` |
| [dione](https://science.nasa.gov/resource/dione-3d-model/) | [GLB](https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/d/Dione_1_1123.glb) · 0 · color_2016_03_09.jpg | koule | `2ba6fef30cf07ca37e39fea71c46de280c07682e499b8ee660733d74a22dcb89` |
| [enceladus](https://science.nasa.gov/resource/enceladus-3d-model/) | [GLB](https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/e/Enceladus_1_504.glb) · 0 · color_2016_03_09.jpg | koule | `b009837ca982852dbbe4f6df9c82ba2d74416f703dbc0b2772887217be3afda4` |
| [eris](https://science.nasa.gov/resource/eris-3d-model/) | [GLB](https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/e/Eris_1_2326.glb) · 0 · Eris_diff.jpg | koule | `9463f914f8b2e0bfaf6ea22c3d8054c0128ea27b0158fff79fcb4b5e3ff1547b` |
| [eros](https://science.nasa.gov/resource/eros-3d-model/) | [GLB](https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/e/Eros_1_10.glb) · 1 · eros_diff.jpg | síť GLB | `e6629c83c56600eb438567bb5ab1b3d635802ed4a844d856696de291a65190f0` |
| [europa](https://science.nasa.gov/resource/europa-3d-model/) | [GLB](https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/e/Europa_1_3138.glb) · 0 · color_2016_03_10.jpg | koule | `107dd1f07b375bcb46453935274e065322bd364892996e7d419c20eacf565bdd` |
| [ganymede](https://science.nasa.gov/resource/ganymede-3d-model/) | [GLB](https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/g/Ganymede_1_5268.glb) · 0 · color_2016_03_10.jpg | koule | `c9de85dbba7d3214a0af103b6b7e459ec06a8a2c3404189e036c6d7a667e559d` |
| [haumea](https://science.nasa.gov/resource/haumea-3d-model/) | [GLB](https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/h/Haumea_1_1000.glb) · 1 · Haumea_diff.jpg | síť GLB | `88d19bf9446f0c9f8c0ddfa63e6d872a446972c04728330e7b1660b8b4e2d4cb` |
| [iapetus](https://science.nasa.gov/resource/iapetus-3d-model/) | [GLB](https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/i/Iapetus_1_1471.glb) · 0 · color_2016_07_13.jpg | koule | `9d70c4a1944de992caaee865bcf6e1a92f7431656c45dcba5f7d0895261dbb84` |
| [io](https://science.nasa.gov/resource/io-3d-model/) | [GLB](https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/i/Io_1_3643.glb) · 0 · color_2016_04_28.jpg | koule | `2c1e91abf0f038e62e975032bc77ae8a007df281e3d48c116a00bd29f1908b8d` |
| [makemake](https://science.nasa.gov/resource/makemake-3d-model/) | [GLB](https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/m/Makemake_1_1430.glb) · 0 · makemake_diff.jpg | síť GLB | `5268227583775ce49b1f18a960eb85091f4f85ad4ba3ca2c9f090be131c3a8a9` |
| [mimas](https://science.nasa.gov/resource/mimas-3d-model/) | [GLB](https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/m/Mimas_1_1000.glb) · 1 · Mimas_diff.jpg | síť GLB | `5cc45397aef080752e41a44c8852af0caeb3c3b16eae5975a0425172e3471717` |
| [miranda](https://science.nasa.gov/resource/miranda-3d-model/) | [GLB](https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/m/Miranda_1_472.glb) · 0 · color_2016_03_09.jpg | koule | `f7b217f7fb188be5348fb59dd9842032989023ff13951055718910930421a2f2` |
| [oberon](https://science.nasa.gov/resource/oberon-3d-model/) | [GLB](https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/o/Oberon_1_1523.glb) · 0 · color_2016_03_09.jpg | koule | `9ac9e6d6a9e72d2f9ca0908b2f53f05200ebbdec4b377a45e7ef166a01c67c97` |
| [phobos](https://science.nasa.gov/resource/phobos-mars-moon-3d-model/) | [GLB](https://assets.science.nasa.gov/content/dam/science/psd/mars/resources/gltf_files/24878_Phobos_1_1000.glb) · 0 · phobos_tex_01.jpg | síť GLB | `b943ecee811dc257f89513c6b024a52e97ef1f80f0f01c1ee0b8ff7b8a7666ed` |
| [pluto](https://science.nasa.gov/resource/pluto-3d-model/) | [GLB](https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/p/l/Pluto_1_2374.glb) · 0 · pluto_equi.jpg | koule | `c200390c688a7258a6cc4fc31872e751a1ed5464bf4ca8721eca10c280b27100` |
| [rhea](https://science.nasa.gov/resource/rhea-3d-model/) | [GLB](https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/r/Rhea_1_1529.glb) · 0 · color_2018_01_29.jpg | koule | `f32a2a055a63aafceb72c4493f99292c457df8cc38504c75e20aa325e0e5b0ae` |
| [tethys](https://science.nasa.gov/resource/tethys-3d-model/) | [GLB](https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/t/Tethys_1_1077-1.glb) · 0 · color_2016_03_09.jpg | koule | `54e6450fbaa8b887930271c75fd9abaa4eb37bdcbc0183e1cfbf444ec55fd760` |
| [titan](https://science.nasa.gov/resource/titan-3d-model/) | [GLB](https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/t/Titan_1_5150.glb) · 0 · color_2016_03_24.jpg | koule | `9f0a0665c4711637e4076b7a550062bb3fed9da7d0dd87fe9120bc53fdf60c7e` |
| [titania](https://science.nasa.gov/resource/titania-3d-model/) | [GLB](https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/t/Titania_1_1577.glb) · 0 · color_2016_03_09.jpg | koule | `b56f150ef890fddc1b6cb27486ca02f87375aad3441bc400c27d9b074bede974` |
| [triton](https://science.nasa.gov/resource/triton-3d-model/) | [GLB](https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/t/Triton_1_2707.glb) · 0 · color_2016_03_08.jpg | koule | `7abcfc7423a9dfb7785168287b1ebd8e331f7eb67c7a5943edb1b6279472a3d4` |
| [umbriel](https://science.nasa.gov/resource/umbriel-3d-model/) | [GLB](https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/u/Umbriel_1_1169.glb) · 0 · color_2016_06_22.jpg | koule | `1a78222f3fc9fdacf899cc2747d59f196abe433f585a3686e5a7d94787e6d8f2` |
| [vesta](https://science.nasa.gov/resource/vesta-3d-model/) | [GLB](https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/v/Vesta_1_100.glb) · 1 · vesta_diff.jpg | síť GLB | `976134562fe915fc97262579951d4e2267a0f0b19e22ec7bc9f06488cef26740` |

Z GLB používáme obraz barvy, v tabulce označené sítě mají také vrcholy, normály, souřadnice textury a indexy trojúhelníků. Při zpracování se upravilo rozlišení a komprese pro web. Skript `scripts/shapeModels.mjs` síť vycentruje, případně natočí a kvantizuje souřadnice pro uložení do `src/shapeModels.js`. Nenahrazuje numerický tvarový model gravitačního pole. V [pokusu s odrazem](BENNU.md) se barva Bennu přenáší na referenční kouli.

**Pallas, Halleyova kometa a 67P** mají zcela ilustrativní tvary, krátery a odstíny generované výpočtem v `src/shapes.js` a `src/renderer.js`. Tvary neslouží k určení rozměrů ani k výběru místa přistání. V porovnání se škálují podle jediného charakteristického průměru. U nepravidelných těles je vykreslená silueta orientační.

## Odvozené snímky

Pro každé id včetně původních světů vzniká `public/stills/<id>.webp` i `public/thumbs/<id>.webp` vykreslením glóbu ve výchozí póze pomocí `scripts/renders.mjs`. Stíny, náklon kamery, pozice doprovodných měsíců, úvodní oblouky u Bennu a rychlost animace jsou ilustrace. Údaj 24,1 cm/s na úvodní kresbě vychází z výchozího pokusu. Pozadí laboratoře i atlasu je autorská procedurální ilustrace. Mapa v sekci Obloha má vlastní [hvězdný katalog](OBSERVATORY.md).

- Mars na kartě laboratoře je [záběr z místního rendereru](TERRAIN.md), `public/covers/mars.webp`.
- Černá díra je [záběr ze simulace pádu](GRAVITY.md), `public/covers/gravity.webp`.
- Sluneční karta používá [AIA 304 Å z 9. května 2024](SOLAR.md), `public/solar/09-304.webp`. Barvu ve slunečním experimentu doplňuje aplikace.
- Karta nitra je původní render Země. Řezy v samotném pokusu jsou [autorská schémata](INTERIOR.md).
