// Index is the order from the Sun. Keep quiz clues in sync with the stories.
const worlds = [
  {
    name: 'Slunce', color: '#ffc237',
    facts: [
      'Jsem hvězda. Svítím a hřeju tě i z veliké dálky.',
      'Kolem mě obíhá osm planet. Jedna z nich je tvůj domov!',
      'Mému světlu trvá cesta k Zemi asi osm minut.'
    ],
    riddles: ['Kdo nám dává světlo a teplo?', 'Kolem koho obíhá osm planet?']
  },
  {
    name: 'Merkur', color: '#c4bcdc',
    facts: [
      'Jsem nejmenší planeta a mám to ke Slunci nejblíž.',
      'Mám spoustu kulatých důlků. Říká se jim krátery.',
      'Slunce oběhnu za pouhých osmdesát osm dní. To je můj celý rok!'
    ],
    riddles: ['Která planeta je úplně nejmenší?', 'Která planeta je Slunci nejblíž?']
  },
  {
    name: 'Venuše', color: '#ffac50',
    facts: [
      'Jsem ze všech planet nejžhavější. I Merkur je chladnější!',
      'Můj hustý vzduch drží teplo jako pořádná peřina.',
      'Jsem skoro stejně veliká jako Země. Na nebi krásně zářím.'
    ],
    riddles: ['Která planeta je nejžhavější?', 'Která planeta je skoro stejně velká jako Země?']
  },
  {
    name: 'Země', color: '#3bd2ff',
    facts: [
      'Tady jsi doma! Žijí na mně lidé, zvířata i rostliny.',
      'Většinu mého povrchu pokrývá voda. Vidíš ty modré oceány?',
      'Mám jednoho vesmírného kamaráda. Říkáš mu Měsíc a obíhá kolem mě.'
    ],
    riddles: ['Na které planetě bydlíme?', 'Kde plavou v oceánech velryby?']
  },
  {
    name: 'Mars', color: '#ff7352',
    facts: [
      'Mám červený kabátek. Může za to rez v mém prachu.',
      'Obíhají kolem mě dva malé měsíce. Jmenují se Fobos a Deimos.',
      'Jezdí po mně robotická vozítka. Fotí kameny a zkoumají je.'
    ],
    riddles: ['Které planetě říkáme červená?', 'Kdo má dva malé měsíce, Fobos a Deimos?']
  },
  {
    name: 'Jupiter', color: '#ffac85',
    facts: [
      'Jsem největší planeta. Vejde se do mě přes tisíc zeměkoulí!',
      'Moje barevné pruhy jsou mraky. Fouká v nich silný vítr.',
      'Vidíš mou velkou červenou skvrnu? Je to bouře větší než Země!'
    ],
    riddles: ['Která planeta je největší?', 'Kde zuří bouře jménem Velká rudá skvrna?']
  },
  {
    name: 'Saturn', color: '#ffda73',
    facts: [
      'Nosím široké prstence. Jsou v nich kousky ledu a kamení.',
      'Mezi mými prstenci jsou mezery. Vidíš tmavé proužky?',
      'Jsem druhá největší planeta. Větší je jenom Jupiter.'
    ],
    riddles: ['Kdo má nejnápadnější prstence z ledu a kamení?', 'Která planeta je druhá největší?']
  },
  {
    name: 'Uran', color: '#57ede6',
    facts: [
      'Otáčím se skoro na boku. Jako míč, který se kutálí!',
      'Jsem ledový obr. Mám i tenké, tmavé prstence.',
      'Slunce oběhnu za osmdesát čtyři pozemských let. To je dlouhý rok!'
    ],
    riddles: ['Která planeta se otáčí skoro na boku?', 'Komu trvá rok osmdesát čtyři našich let?']
  },
  {
    name: 'Neptun', color: '#769cff',
    facts: [
      'Ze všech osmi planet to mám ke Slunci nejdál.',
      'Fouká u mě nejrychlejší vítr ze všech planet. Předhonil by i zvuk ve vzduchu na Zemi!',
      'Než mě sluneční paprsek najde, letí vesmírem přes čtyři hodiny.'
    ],
    riddles: ['Která planeta je od Slunce nejdál?', 'Kde fouká nejrychlejší vítr ze všech planet?']
  }
]
