# Český komentář

Průvodce i všech 100 výprav používají stejný syntetický český hlas Kasandra. Vypravěčka čte texty připravené pro ORBITU. Mluvené věty vznikly lokálně. Text výkladu při generování ani při přehrávání vestavěného hlasu neposíláme do hlasové služby.

## Autorství a licence

- **Kasandra, česká trénovací data Ondřej Šimek**, [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/). [Karta vydání Piper](https://huggingface.co/rhasspy/piper-voices/blob/614fc090ceb399b07c52e6c9e4c8cc6523a44b9f/cs/cs_CZ/kasandra/medium/MODEL_CARD) uvádí autora, původní nahrávky, licenci dat a vzorkování 22 050 Hz. Použili jsme [veřejné vydání cs_CZ-kasandra-medium v Piper](https://huggingface.co/rhasspy/piper-voices/tree/614fc090ceb399b07c52e6c9e4c8cc6523a44b9f/cs/cs_CZ/kasandra/medium).
- V aplikaci jsou nově syntetizované výstupy pro tento scénář, převedené na monofonní MP3. Trénovací nahrávky ani model ONNX nejsou součástí aplikace. Citace licence se vztahuje k datům popsaným v kartě. Nevyjadřuje souhlas autora modelu s obsahem výkladu.
- Texty úvodního průvodce jsou v [cinemaScript.js](src/cinemaScript.js). U výprav popisuje [EPISODES.md](EPISODES.md) sestavování epizod a prameny k jednotlivým scénám. Syntéza nepřidává věcná tvrzení.

## Který soubor se přehrává

[voiceIndex.js](src/voiceIndex.js) přiřazuje každé z 722 různých vět nebo kratších úseků soubor se stejným číselným názvem v [public/voice](public/voice). Prohlížeč přehrává úseky v pořadí kapitoly a stejný klip může zaznít ve více výpravách. Věty rozděluje funkce `cues` v [cinemaScript.js](src/cinemaScript.js). Základní tempo přehrávače odpovídá 0,85násobku rychlosti souborů.

Pro časovou osu ukládáme délky souborů v milisekundách do [voiceDurations.js](src/voiceDurations.js). Při výchozím tempu má průvodce 182,8 s. Výpravy mají 660,4 až 699,1 s a průměrně 678,9 s. Při přehrávání sledujeme čas skutečně přehrávaného zvukového úseku. Čas uvedený na liště odpovídá základní rychlosti.

Při syntéze používáme české fonetické přepisy vybraných vlastních jmen. Přesný seznam je v proměnné `NAMES` ve [skriptu](scripts/narrate.py). V přepisu zůstávají původní jména. Nastavení Piper používá poměr délky 1,16, parametry šumu 0,55 a 0,74. Na konci každého úseku je přidaná pauza 0,25 s. Kódování je MP3, mono, 40 kb/s, 22 050 Hz. Výslovnost cizích názvů, intonace a návaznost samostatných vět mohou kolísat. Technická kontrola souborů nenahrazuje poslechovou redakci.

## Ověření a opětovné vytvoření

Ke spuštění hotové aplikace stačí prohlížeč. Následující příkazy jsou pro autory nového výkladu. První příkaz s pomocí Node.js, Pythonu a ffprobe ověří pokrytí všech kapitol, názvy souborů, parametry formátu a délky. Výsledné časy jsou součty délek ze souborů, bez času na kvízy, hledání a případné načítání.

```sh
python3 scripts/narrate.py
```

Nové vygenerování všech klipů přepíše stávající soubory a index. Využívá Node.js 24, Python 3.12 a FFmpeg s libmp3lame. Číslování začíná úvodním průvodcem, pokračuje po výpravách 001–100 podle prvního výskytu každé věty. Model i konfigurace se před použitím kontrolují pomocí SHA-256. Kvůli náhodnosti syntézy se délky a bajty při dalším běhu mohou mírně lišit.

```sh
mkdir -p scratch/voice
python3 -m venv scratch/voice/venv
scratch/voice/venv/bin/python -m pip install piper-tts==1.9.2 onnxruntime==1.32.0
base=https://huggingface.co/rhasspy/piper-voices/resolve/614fc090ceb399b07c52e6c9e4c8cc6523a44b9f/cs/cs_CZ/kasandra/medium
curl -fL "$base/cs_CZ-kasandra-medium.onnx" -o scratch/voice/kasandra.onnx
curl -fL "$base/cs_CZ-kasandra-medium.onnx.json" -o scratch/voice/kasandra.onnx.json
scratch/voice/venv/bin/python scripts/narrate.py --model scratch/voice/kasandra.onnx
npm run offline
```
