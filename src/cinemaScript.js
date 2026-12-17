// The tutorial is about the controls in this build. The numerical example
// describes the output of the idealised jump experiment, not a measured flight.
const lesson = (body, visual, title, caption, speech) => ({
  id: 'help-' + visual + '-' + body, body, visual, title, caption, speech, sources: [],
})

export const tutorial = {
  id: '000', audience: 'Průvodce', title: 'První let',
  blurb: 'Prozkoumej Saturn, rozběhni čas a zkus jediným odrazem opustit planetku.',
  chapters: [
    lesson('saturn', 'world', 'Na hraně prstenců',
      'Převzít řízení ti předá právě zobrazenou scénu.',
      'Ahoj. Než vyrazíme, zkus malý trik. Podívej se, kolik místa v obraze zabírají Saturnovy prstence. Teď si představ, že bys je dokázal schovat jediným pohybem ruky. Nahoře najdeš tlačítko Převzít řízení. Zkus ho. V Atlasu táhni prstem nebo myší napříč prstenci, dokud se jejich plocha nezmění v tenkou čáru. Až budeš chtít zase slyšet můj hlas, můžeš ve výkladu pokračovat.'),
    lesson('earth', 'world', 'Z druhé strany',
      'V Atlasu přibližuj dvěma prsty nebo kolečkem. Výchozí pohled obnovíš dvojklikem.',
      'Teď jsme u Země. Poznáš na ní svůj kontinent? V Atlasu si můžeš přiblížit pobřeží a přejet až na noční stranu. Stačí kolečko nebo dva prsty. Dvojitým kliknutím se dostaneš zpátky. A to nejdůležitější při pozorování? Mít měřítko. Tady se každé těleso vejde do stejného okna. Až budeš chtít vidět skutečný rozdíl mezi Zemí a Jupiterem, otevři Porovnání.'),
    lesson('mercury', 'map', 'Rozběhni čas',
      'Na mapě přepni na pohled shora a vyber režim V měřítku.',
      'Najdi na mapě Merkur. Zkus sledovat jenom jeho dráhu a spusť čas. Všimni si, kam se dostane Jupiter, než se Merkur zase vrátí. Potom přepni na pohled shora, zvol možnost V měřítku a zkus Merkur najít znovu. V obou pohledech sledujeme stejný okamžik. Změnili jsme způsob, jak na obrazovku poskládat vzdálenosti. Značky planet zůstávají zvětšené, aby se daly vybrat.'),
    lesson('bennu', 'jump', 'Když zem pod nohama uhání',
      'V Laboratoři zkus rychlost 0,15 m/s pod úhlem 30°. Po prvním pokusu obrať směr.',
      'Představ si, že stojíš na planetce Bennu. Když se rozhlédneš po kamenech kolem sebe, vypadá to, že se nehýbeš. Co by ale viděl někdo, kdo se na tebe dívá z vesmíru? V Laboratoři nastav rychlost na patnáct centimetrů za sekundu a úhel na třicet stupňů. Odraz se po směru rotace. Potom obrať směr. Rychlost ani úhel přitom neměň. Než se podíváš na výsledek, zkus si tipnout, co se stane.'),
    lesson('bennu', 'jump', 'Stejná síla, jiný osud',
      'Přepínej mezi pohledy S povrchem a Z vesmíru. Bennu tu představuje zjednodušený model.',
      'V našem modelu stačí změnit směr a z úniku se stane návrat. K rychlosti odrazu vůči povrchu totiž musíme přičíst i pohyb samotného povrchu. A u rychlosti záleží na směru. Porovnej si obě stopy nejdřív z vesmíru a potom s povrchem. Vidíš, že se při změně pohledu mění tvar čáry, ale osud skokana zůstává stejný? Tenhle pokus si klidně zopakuj s vlastními hodnotami.'),
    lesson('mars', 'surface', 'Čas vystoupit',
      'Převezmi řízení a vyzkoušej si změnu denní doby na Marsu.',
      'A jsme u Marsu. Zkus na chvíli zapomenout na práci s čísly. Rozhlédni se a nech Slunce klesnout nízko nad obzor. Sleduj, jak se mění barvy nebe. Tahle krajina je ilustrace, proto ji neber jako snímek konkrétního místa. U každé další výpravy najdeš přepis i prameny v nabídce přehrávače. Nemusíš si vybrat mezi posloucháním a objevováním. Obojí můžeš střídat, jak se ti zlíbí.'),
  ]
}

export const pad = (n, length = 2) => String(n).padStart(length, '0')
export const clock = seconds => Math.floor(seconds/60) + ':' + pad(Math.floor(seconds%60))

// Short utterances withstand browser speech timeouts. Split at sentence
// boundaries first, then at commas or whole words. Keep Czech decimals intact.
const splitter = typeof Intl.Segmenter === 'function'
  ? new Intl.Segmenter('cs', {granularity:'sentence'}) : null
export function cues(text) {
  const clean = text.replace(/\s+/gu, ' ').trim()
  const sentences = splitter
    ? Array.from(splitter.segment(clean),part=>part.segment.trim())
    : clean.split(/(?<=[?!.])\s+/u)
  let start=0
  const lines=[]
  for (let sentence of sentences) {
    while(sentence) {
      let end=sentence.length
      if(end>142){
        const fragment=sentence.slice(0,142)
        const pause=Math.max(fragment.lastIndexOf(', '),fragment.lastIndexOf(' – '),fragment.lastIndexOf('. '))
        end=pause>62?pause+1:fragment.lastIndexOf(' ')
        if(end<=0)end=142
      }
      const line=sentence.slice(0,end).trim()
      const duration=Math.max(1.45,line.split(' ').length*60/125)
      lines.push({text:line,start,end:start+duration,duration})
      start+=duration
      sentence=sentence.slice(end).trim()
    }
  }
  return lines
}

export function timeline(episode,split=cues) {
  let total=0
  const chapters=episode.chapters.map(chapter=>{
    const lines=split(chapter.speech)
    const length=lines.at(-1).end
    const start=total
    total+=length
    return {chapter,lines,length,start,end:total}
  })
  return {chapters,total}
}
