// U každé položky je přímý odkaz na zdroj popisu i obou zajímavostí.
// Přehled použitých zjištění je v ENTRY_SOURCES.md.
export const entries = {
  moon: {
    description: 'Proč na Měsíci pořád poznáš stejnou tvář, i když se při pohledu ze Země mění v srpek?',
    facts: [
      { title: 'Jeden oběh, jedna otočka', text: 'Za přibližně 27 dní se Měsíc otočí kolem osy a zároveň oběhne Zemi. Proto k nám nastavuje stále zhruba stejnou stranu. Při střídání fází se mění část, kterou vidíme osvětlenou Sluncem.' },
      { title: 'Moře bez vln', text: 'Na přivrácené straně hledej tmavé skvrny. Říkáme jim moře, ale jsou to obří pánve po nárazech, které později zalila láva.' },
    ],
    url: 'https://science.nasa.gov/moon/facts/',
  },
  phobos: {
    description: 'Za den stihne třikrát obletět Mars. Každé století je k planetě o kousek blíž.',
    facts: [
      { title: 'Pomalý sestup', text: 'Větší ze dvou marsovských měsíců se přibližuje k Marsu asi o 1,8 metru za století. Jeho dráha tedy nezůstává pořád stejná.' },
      { title: 'Obrovský Stickney', text: 'Hledej prohlubeň jménem Stickney. Kráter měří napříč přes devět kilometrů. Celý Phobos má v nejdelším směru jen zhruba 27 km.' },
    ],
    url: 'https://science.nasa.gov/mars/moons/phobos/',
  },
  deimos: {
    description: 'Menší z měsíců Marsu působí hladším dojmem. Co vyplňuje některé jeho krátery?',
    facts: [
      { title: 'Prach z nárazů', text: 'Na Deimu se po dopadech meteoritů hromadí rozemletý materiál. Vrstva této suti, které říkáme regolit, může být silná až sto metrů.' },
      { title: 'Malý i s krátery', text: 'Největší kráter měří napříč asi 2,3 km. Porovnej ho s celým měsícem, jehož nejdelší rozměr je přibližně 15 km. Částečně vyplněné krátery dodávají povrchu hladší vzhled.' },
    ],
    url: 'https://science.nasa.gov/mars/moons/deimos/',
  },
  io: {
    description: 'Kde jsou na Io velké krátery? Stovky sopek mění povrch rychleji, než vznikají nové stopy po nárazech.',
    facts: [
      { title: 'Povrch se přepisuje', text: 'Na Io jsou stovky sopek. Nové vrstvy sopečného materiálu překrývají povrch rychleji, než do něj komety a planetky stihnou vyhloubit velké krátery.' },
      { title: 'První svědek', text: 'První známky této mohutné sopečné činnosti zachytil Voyager 1 v roce 1979. Podrobný průzkum pak přinesla sonda Galileo.' },
    ],
    url: 'https://science.nasa.gov/jupiter/jupiter-moons/io/',
  },
  europa: {
    description: 'Na Europě nás zajímá hlavně to, co z oběžné dráhy nevidíme. Důkazy ukazují na oceán slané vody.',
    facts: [
      { title: 'Voda a další otázka', text: 'Silné indicie pro slaný oceán dělají z tohoto Jupiterova měsíce zajímavé místo pro hledání podmínek vhodných pro život. O samotné přítomnosti života zatím nerozhodují.' },
      { title: 'Návštěva na cestě', text: 'NASA vyslala sondu Europa Clipper 14. října 2024. Jejím úkolem je podrobně prozkoumat právě tento čtvrtý největší měsíc Jupiteru.' },
    ],
    url: 'https://science.nasa.gov/jupiter/jupiter-moons/europa/',
  },
  ganymede: {
    description: 'Větší než Merkur, a přece měsíc. Mezi měsíci má Ganymed ještě jedno magnetické prvenství.',
    facts: [
      { title: 'Polární záře u Jupiteru', text: 'Ganymed je jediný známý měsíc s vlastním magnetickým polem. Právě s ním souvisí polární záře, které se objevují v jeho atmosféře.' },
      { title: 'Dva odstíny terénu', text: 'Na snímcích ze 7. června 2021 ukázala sonda Juno krátery a nápadné rozdíly mezi tmavými a světlými plochami. Zkus obě najít na největším měsíci Sluneční soustavy.' },
    ],
    url: 'https://science.nasa.gov/jupiter/jupiter-moons/ganymede/',
  },
  callisto: {
    description: 'Jeden Galileo měsíc objevil. Druhý přinesl vodítka k možnému oceánu pod jeho povrchem.',
    facts: [
      { title: 'Čtyři najednou', text: 'V roce 1610 objevil Galileo Galilei čtyři největší měsíce Jupiteru. Callisto je mezi nimi druhý největší a v celé Sluneční soustavě mu patří třetí místo.' },
      { title: 'Jmenovec u Jupiteru', text: 'V devadesátých letech 20. století přinesla sonda Galileo data, která naznačují, že se pod povrchem Callista možná skrývá slaný oceán. Je to jedna z interpretací měření.' },
    ],
    url: 'https://science.nasa.gov/jupiter/jupiter-moons/callisto/',
  },
  mimas: {
    description: 'Jediný kráter měří na šířku skoro třetinu celého měsíce. Co po něm zbylo na opačné straně?',
    facts: [
      { title: 'Podívej se doprostřed', text: 'Uprostřed kráteru Herschel o průměru asi 130 km se zvedá vrchol vysoký přibližně šest kilometrů. Pro srovnání, stěny po obvodu dosahují asi pěti kilometrů.' },
      { title: 'Stopy na druhé straně', text: 'Zkus měsíc otočit. I trhliny na protější straně mohly vzniknout při tomtéž nárazu. Jedním z možných vysvětlení jsou rázové vlny, které prošly Mimasem.' },
    ],
    url: 'https://science.nasa.gov/saturn/moons/mimas/',
  },
  enceladus: {
    description: 'Jak odebrat vzorek oceánu pohřbeného pod ledem? Tady stačí proletět proudem nad povrchem.',
    facts: [
      { title: 'Okno do oceánu', text: 'Z puklin přezdívaných tygří pruhy tryská vodní pára a částečky ledu. Vzorky naznačují, že v oceánu pod povrchem možná vyvěrá horká voda bohatá na minerály.' },
      { title: 'Kam mizí led', text: 'Část ledových zrnek se rozptýlí podél dráhy měsíce a zásobuje Saturnův prstenec E. Sousední Dione určuje i rytmus oběhů. Než oběhne Saturn jednou, Enceladus ho oběhne dvakrát.' },
    ],
    url: 'https://science.nasa.gov/saturn/moons/enceladus/',
  },
  tethys: {
    description: 'Povrch se leskne i díky ledovým zrnkům ze sousedního měsíce. Jejich původ prozradí prstenec E.',
    facts: [
      { title: 'Led od souseda', text: 'Na povrch Tethys dopadají ledová zrnka ze Saturnova prstence E. Pocházejí z výtrysků na Enceladu a přispívají k tomu, že povrch dobře odráží světlo.' },
      { title: 'Stopa po střetu', text: 'Na západní polokouli hledej kráter Odysseus. Je široký asi 400 kilometrů. To jsou skoro dvě pětiny průměru celého měsíce.' },
    ],
    url: 'https://science.nasa.gov/saturn/moons/tethys/',
  },
  dione: {
    description: 'Co vypadalo na snímcích Voyageru jako pár světlých čárek, dostalo při průletu Cassini hloubku.',
    facts: [
      { title: 'Čáry se mění v kaňony', text: 'Průlety sondy Cassini od roku 2005 ukázaly, že se na snímcích leskly ledové stěny kaňonů. Některé se tyčí do výšky několika set metrů.' },
      { title: 'Podobná vzdálenost, jiné tempo', text: 'Dione obíhá Saturn zhruba tak daleko jako náš Měsíc Zemi. Jenže na oběh potřebuje necelé tři pozemské dny. Zkus oba měsíce postavit vedle sebe v Porovnání.' },
    ],
    url: 'https://science.nasa.gov/saturn/moons/dione/',
  },
  rhea: {
    description: 'Rhea je druhý největší měsíc Saturnu. Přesto má sotva třetinu průměru Titanu.',
    facts: [
      { title: 'Vázaný pohled', text: 'Za zhruba čtyři a půl pozemského dne Rhea oběhne Saturn a otočí se kolem osy. Kdybys ji mohl sledovat od Saturnu, viděl bys stále stejnou polokouli.' },
      { title: 'Co prozradí útesy', text: 'Ze stěn kaňonů odpadá tmavší materiál a odhaluje čerstvý světlý led. Samotné zlomy naznačují, že se kůra měsíce v minulosti pohybovala.' },
    ],
    url: 'https://science.nasa.gov/saturn/moons/rhea/',
  },
  titan: {
    description: 'Mraky, déšť, řeky a jezera. Na největším měsíci Saturnu tenhle koloběh zvládnou uhlovodíky.',
    facts: [
      { title: 'Jiná náplň jezer', text: 'Na Titanu najdeš i moře. Zdejší kapaliny zahrnují metan a etan. Titan je také jediný známý měsíc Sluneční soustavy s hustou atmosférou.' },
      { title: 'Od průletu k přeletům', text: 'Jako první zkoumal Titan Pioneer 11 při průletu soustavou Saturnu v roce 1979. Plánovaná mise Dragonfly má naopak přistávat na několika místech a zkoumat složité organické látky.' },
    ],
    url: 'https://science.nasa.gov/saturn/moons/titan/',
  },
  iapetus: {
    description: 'Když Cassini objevil Iapetus, viděl ho jen na jedné straně Saturnu. Vysvětlení najdeš otočením.',
    facts: [
      { title: 'Pozorování z roku 1671', text: 'Giovanni Cassini vídal nový měsíc západně od Saturnu. Usoudil, že k planetě obrací stále stejnou stranu a že se jeho dvě polokoule výrazně liší jasem.' },
      { title: 'O tři století později', text: 'Sondy Voyager 1 a 2 ukázaly, jak velký je rozdíl. Polokoule obrácená po směru letu je tmavá jako uhlí. Ta opačná odráží mnohem víc světla.' },
    ],
    url: 'https://science.nasa.gov/saturn/moons/iapetus/',
  },
  miranda: {
    description: 'Na Mirandě se krajina mění skoro jako podle pravítka. Původ těchto ostrých hranic je stále záhadou.',
    facts: [
      { title: 'Tři koruny', text: 'Voyager 2 v lednu 1986 zachytil neobyčejně členitý povrch. Tři oblasti zvané korony tvoří soustavy hřbetů a údolí. Od okolního terénu je oddělují ostré hranice.' },
      { title: 'Podívej se na krátery', text: 'V koronách je kráterů méně. Okolní krajina posetá stopami po dopadech je pravděpodobně starší. Vysvětlení, jak se na jediném měsíci tak rozdílné útvary sešly, je zatím víc.' },
    ],
    url: 'https://science.nasa.gov/uranus/moons/miranda/',
  },
  ariel: {
    description: 'Proč se Ariel při určitém úhlu pohledu rozzáří? Část odpovědi se možná skrývá ve stínech.',
    facts: [
      { title: 'Kam se schovají stíny', text: 'Ariel výrazně zjasní, když se pozorovatel ocitne mezi ním a Sluncem. Jedním z vysvětlení je pórovitý povrch. Ve směru osvětlení jsou jeho drobné stíny před pozorovatelem ukryté.' },
      { title: 'Světlý mezi tmavými', text: 'Z pěti největších měsíců Uranu má Ariel nejsvětlejší povrch. I tak ale žádný z této pětice neodráží víc než zhruba třetinu dopadajícího slunečního světla.' },
    ],
    url: 'https://science.nasa.gov/uranus/moons/ariel/',
  },
  umbriel: {
    description: 'Na tmavém povrchu objevil Voyager 2 světlý kruh. Je to stopa po nárazu, nebo námraza?',
    facts: [
      { title: 'Jen šestnáct procent', text: 'Umbriel odráží asi šestnáct procent světla, které na něj dopadá. Patří mu tak poslední místo v odrazivosti mezi největšími měsíci Uranu. Co jeho starý povrch ztmavilo, zatím nevíme.' },
      { title: 'Kruh na fotografii', text: 'Na snímcích z roku 1986 upoutal pozornost světlý prstenec o průměru asi 140 kilometrů. Jedna hypotéza spojuje obě možnosti. Námraza se mohla usadit u impaktního kráteru.' },
    ],
    url: 'https://science.nasa.gov/uranus/moons/umbriel/',
  },
  titania: {
    description: 'Údolí na největším měsíci Uranu dosahují délky srovnatelné s průměrem samotného měsíce.',
    facts: [
      { title: 'Zlomy ve dvou směrech', text: 'Sonda Voyager 2 zachytila na rozhraní světla a stínu soustavu údolí dlouhých až téměř 1 600 kilometrů. Zlomy probíhají ve dvou směrech a naznačují, že se kůra měsíce rozpínala.' },
      { title: 'Světlé svahy', text: 'Na stěnách údolí obrácených ke Slunci je vidět materiál, který výborně odráží světlo. Mohlo by jít o námrazu.' },
    ],
    url: 'https://science.nasa.gov/uranus/moons/titania/',
  },
  oberon: {
    description: 'Skoro dvě stě let po objevu ukázal Voyager 2 druhý největší měsíc Uranu zblízka.',
    facts: [
      { title: 'Od Herschela k Voyageru', text: 'William Herschel objevil Oberon v lednu 1787. Teprve průlet sondy Voyager 2 kolem Uranu v lednu 1986 nám dovolil tenhle vzdálený měsíc podrobněji prozkoumat.' },
      { title: 'Hora mezi krátery', text: 'V porovnání s Mirandou, Titanií a Arielem je Oberon hustě posetý krátery. Nejméně jedna hora na jeho povrchu přitom dosahuje výšky asi šesti kilometrů.' },
    ],
    url: 'https://science.nasa.gov/uranus/moons/oberon/',
  },
  triton: {
    description: 'Největší Neptunův měsíc obíhá proti směru rotace planety. Odkud mohl přicestovat?',
    facts: [
      { title: 'Přistěhovalec z dálky', text: 'Zpětný oběh odlišuje Triton od ostatních velkých měsíců. Jedním z možných vysvětlení je, že ho Neptun svou gravitací zachytil. Předtím mohl patřit k tělesům Kuiperova pásu.' },
      { title: 'Dusík nahoře i dole', text: 'Zdejší řídkou atmosféru tvoří převážně dusík s příměsí metanu. Tentýž dusík pokrývá povrch. Ve zdejším chladu ho najdeš v podobě námrazy.' },
    ],
    url: 'https://science.nasa.gov/neptune/moons/triton/',
  },
  charon: {
    description: 'Jak velký může být měsíc vedle svého světa? Průměr Charonu je zhruba polovinou průměru Pluta.',
    facts: [
      { title: 'Neobvyklá dvojice', text: 'V Porovnání si nastav Pluto a Charon. Vejdou se dva Charony vedle sebe do průměru Pluta? Když porovnáš průměry do posledního kilometru, zjistíš, že těsně ne.' },
      { title: 'Pět společníků', text: 'Charon byl objeven 22. června 1978. Ze známých měsíců Pluta je největší. Zbývající čtyři se jmenují Nix, Hydra, Kerberos a Styx.' },
    ],
    url: 'https://science.nasa.gov/dwarf-planets/pluto/moons/',
  },
  ceres: {
    description: 'Největší těleso mezi planetkami hlavního pásu má v kůře ložiska solí. Jaké soli tam najdeme?',
    facts: [
      { title: 'První hned dvakrát', text: 'Když Giuseppe Piazzi v roce 1801 objevil Ceres, našel první známé těleso pásu planetek mezi Marsem a Jupiterem. V roce 2015 se díky sondě Dawn stala první trpasličí planetou navštívenou sondou.' },
      { title: 'Ochutnávku raději vynech', text: 'V kamenité a prašné kůře se nacházejí velká ložiska solí. Představ si třeba síran hořečnatý. Pod kůrou by se mohl skrývat i plášť z vodního ledu.' },
    ],
    url: 'https://science.nasa.gov/dwarf-planets/ceres/facts/',
  },
  pluto: {
    description: 'Na Plutu najdeš ledové hory i pláně beze stop kráterů. Led tady může mít různá složení.',
    facts: [
      { title: 'Z čeho jsou hory', text: 'Nejvyšší hory Pluta se zvedají do výšky dvou až tří kilometrů. Tvoří je mohutné bloky vodního ledu. Na povrchu je místy překrývá vrstva zmrzlých plynů.' },
      { title: 'Pohyblivá pláň', text: 'Některé z nápadných plání zřejmě tvoří zmrzlý dusík. Postrádají krátery a jejich struktura připomíná konvekci. Materiál by tam mohl pomalu stoupat a zase klesat.' },
    ],
    url: 'https://science.nasa.gov/dwarf-planets/pluto/facts/',
  },
  haumea: {
    description: 'Na jednu otočku stačí asi čtyři hodiny. Tahle trpasličí planeta se kvůli tomu protáhla.',
    facts: [
      { title: 'Jak poznat rychlou rotaci', text: 'Haumea patří k nejrychleji rotujícím velkým tělesům Sluneční soustavy. Pootoč modelem a sleduj, jak se mění jeho obrys. Rychlost otáčení v atlasu je ilustrační.' },
      { title: 'Prstenec před hvězdou', text: 'Když Haumea přecházela před vzdálenou hvězdou, podařilo se odhalit prstenec. Objev byl oznámen v roce 2017. Šlo o první známý prstenec u tělesa Kuiperova pásu.' },
    ],
    url: 'https://science.nasa.gov/dwarf-planets/haumea/',
  },
  makemake: {
    description: 'Druhé nejjasnější těleso Kuiperova pásu při pohledu ze Země má velmi nenápadný doprovod.',
    facts: [
      { title: 'Soused v záři', text: 'V Kuiperově pásu vidíme ze Země jasněji už jen Pluto. Měsíc Makemake s přezdívkou MK 2 je přitom více než 1 300krát slabší než svět, který obíhá.' },
      { title: 'Proč měnit slovník', text: 'Makemake astronomové poprvé pozorovali v březnu 2005 na observatoři Palomar. Spolu s objevem Eris přispěl tento nález k debatě o tom, čemu ještě říkat planeta.' },
    ],
    url: 'https://science.nasa.gov/dwarf-planets/makemake/',
  },
  eris: {
    description: 'V datech z roku 2003 se skrýval svět velikostí podobný Plutu. Vědci ho v nich našli až roku 2005.',
    facts: [
      { title: 'Zpožděný objev', text: 'Observatoř Palomar pořídila data 21. října 2003. Objev Eris v nich přišel 5. ledna 2005. I kvůli němu se o rok později upřesnila definice planety.' },
      { title: 'Jak zvážit vzdálený svět', text: 'Malý měsíc Dysnomia oběhne Eris po téměř kruhové dráze zhruba za šestnáct dní. Právě sledování oběhu takového měsíce umožňuje odhadnout hmotnost tělesa, kolem kterého krouží.' },
    ],
    url: 'https://science.nasa.gov/dwarf-planets/eris/',
  },
  vesta: {
    description: 'Vesta se uvnitř rozdělila na kůru, plášť a jádro. Co tak malý svět dokázalo roztavit?',
    facts: [
      { title: 'Výhoda brzkého startu', text: 'Vesta vznikla už během prvních dvou milionů let Sluneční soustavy. Rozpad krátce žijících radioaktivních prvků tehdy poskytl dost tepla k tavení. Hustší materiál mohl klesnout ke středu.' },
      { title: 'Od dvojky k jedničce', text: 'Sonda Dawn obíhala Vestu od července 2011 do září 2012. Pak se vydala k Ceres, jedinému tělesu v hlavním pásu planetek s větší hmotností než Vesta.' },
    ],
    url: 'https://science.nasa.gov/solar-system/asteroids/4-vesta/',
  },
  pallas: {
    description: 'Pallas obíhá Slunce po dráze skloněné skoro o 35 stupňů. Jeden její rok trvá přes čtyři pozemské.',
    facts: [
      { title: 'Od jednoho konce dráhy ke druhému', text: 'Podle dráhových prvků JPL se vzdálenost Pallas od Slunce pohybuje přibližně od 2,13 do 3,41 astronomické jednotky. Na jeden oběh potřebuje asi 1 684 pozemských dní.' },
      { title: 'Co znamená průměr', text: 'JPL uvádí průměr 513 kilometrů, ale také rozměry 568 × 532 × 448 kilometrů. Jediné číslo tak tvar nevystihne. Detaily povrchu v atlasu jsou ilustrace.' },
    ],
    url: 'https://ssd-api.jpl.nasa.gov/sbdb.api?sstr=2&phys-par=1&full-prec=1',
  },
  eros: {
    description: 'První sonda na oběžné dráze planetky nakonec zvládla i první přistání. Její přístroje přežily.',
    facts: [
      { title: 'Schůzka na Valentýna', text: 'Po prvním průletu v prosinci 1998 musela sonda NEAR ještě několikrát upravit dráhu. Kolem planetky pojmenované po bohu lásky začala obíhat 14. února 2000.' },
      { title: 'Nečekaný signál', text: 'Dne 12. února 2001 dosedla sonda, mezitím přejmenovaná na NEAR Shoemaker, na povrch. Její přístroje pracovaly dál, přestože tým s přežitím sondy při přistání nepočítal.' },
    ],
    url: 'https://science.nasa.gov/solar-system/asteroids/433-eros/',
  },
  bennu: {
    description: 'Kameny na Bennu jsou mnohem starší než planetka sama. Než se k sobě přidaly, patřily jinému světu.',
    facts: [
      { title: 'Dvojí narozeniny', text: 'Horniny vznikly před téměř 4,6 miliardy let. Mateřské těleso pak zničila velká srážka. Z části trosek se teprve před jednou až dvěma miliardami let poskládal Bennu.' },
      { title: 'Doručeno na Zemi', text: 'Dne 24. září 2023 dorazil na Zemi vzorek z Bennu. OSIRIS-REx byla první americká mise, která odebrala vzorek z planetky a dopravila ho zpět na Zemi.' },
    ],
    url: 'https://science.nasa.gov/solar-system/asteroids/101955-bennu/',
  },
  arrokoth: {
    description: 'Mezi dvěma laloky Arrokothu se na snímku New Horizons táhne světlý límec. Co dalšího odhalila?',
    facts: [
      { title: 'Sedm minut do setkání', text: 'Na Nový rok 2019 vyfotila sonda New Horizons Arrokoth ze vzdálenosti asi 6 700 kilometrů. Do nejtěsnějšího přiblížení jí v tu chvíli zbývalo sedm minut.' },
      { title: 'Kráter, nebo propadlina?', text: 'Na menším laloku je patrná kruhová prohlubeň široká asi sedm kilometrů. Na hranici dne a noci vynikly i menší jamky. Ze samotného snímku nebylo jasné, zda je způsobily dopady, nebo třeba propadání terénu.' },
    ],
    url: 'https://science.nasa.gov/resource/kuiper-belt-object-arrokoth-2014-mu69/',
  },
  halley: {
    description: 'Roky 1531, 1607 a 1682. Tři různé komety na obloze, nebo tři návštěvy téže komety?',
    facts: [
      { title: 'Předpověď na půl století', text: 'Edmond Halley v roce 1705 porovnal dráhy komet ze všech tří pozorování. Navrhl, že jde o jediné vracející se těleso, a správně předpověděl jeho návrat na rok 1758.' },
      { title: 'Setkání s jádrem', text: 'Při návratu v roce 1986 vyfotila jádro evropská sonda Giotto. Kometa se v té době už vzdalovala od Slunce. Další návrat očekáváme v roce 2061.' },
    ],
    url: 'https://science.nasa.gov/solar-system/comets/1p-halley/',
  },
  '67p': {
    description: 'Kometa Čurjumov–Gerasimenko se na snímku objevila náhodou. Cílem pozorování byla jiná kometa.',
    facts: [
      { title: 'Druhý úlovek', text: 'Světlana Gerasimenková pořídila v září 1969 fotografickou desku s kometou 32P. Když ji prohlížel Klim Čurjumov, našel na ní i dosud neznámou kometu.' },
      { title: 'Společná cesta', text: 'V srpnu 2014 dorazila evropská sonda Rosetta s modulem Philae. U 67P se poprvé podařilo kometu obíhat a přistát na ní. V září 2016 zakončila Rosetta svou misi řízeným dopadem na povrch.' },
    ],
    url: 'https://science.nasa.gov/solar-system/comets/67p-churyumov-gerasimenko/',
  },
}
