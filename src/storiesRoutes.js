// Pořadí zastávek sleduje otázku vypravěčky, ne vzdálenost od Slunce.
// U každé zastávky jsou dvě přijatelné odbočky, první má přednost.
export const routes = [
  ['Rodiny', 'Ztracený paprsek', 's12 v21 m21 e31 r12 j32 u31 n14 t12',
    'Představ si, že máš jediný sluneční paprsek a musíš ho někam doručit. Cestou se může odrazit, změnit směr nebo předat svou energii něčemu jinému. Nechám tě volit, kterou stopu budeš sledovat.'],
  ['Objevitelé', 'Závod bez motorů', 's31 m31 v32 e14 r32 j42 t13 u14 n32',
    'Do pomyslného závodu přihlašuji měsíc, sondu i celé planety. Každý závodník si s sebou veze nějaký pohyb už na startu. Všímej si, kdy se nám při cestování hodí a kdy se ho potřebujeme zbavit.'],
  ['Znalci', 'Průzkum naslepo', 'v41 e24 s14 m24 r42 j14 t32 u24 n24',
    'Na dnešní výpravu zavřeme na chvíli kryt objektivu. Ještě pořád máme k dispozici rádiové vlny, měření polí i polohy okolních těles. Zkus u každého závěru oddělit to, co přístroj změřil, od toho, co jsme z výsledku usoudili.'],
  ['Rodiny', 'Kufr pro osm světů', 'e14 m21 v13 r12 s42 j21 t41 u23 n14',
    'Představ si, že si na cestu do vesmíru můžeš vzít jen tři věci z domova. Mně v kufru přistálo několik opravdu zvláštních kousků. Na každé zastávce můžeš jeden vyměnit. Schválně, co si necháš až do konce?'],
  ['Objevitelé', 'Kam se poděla voda', 'e41 v14 m24 r21 s31 j41 t34 u23 n31',
    'Dnes vyšetřujeme zmizení celé řeky. Na stole máme fotografie koryt, ledových plání a světů, na kterých bychom sotva našli kapku. Kde nám krajina dovolí poznat, co tudy teklo, a kde bude lepší sáhnout po vzorku?'],
  ['Znalci', 'Nevěrné hodiny', 's23 m13 v32 e13 u14 j24 t21 r34 n42',
    'Zkus si se mnou postavit hodiny z pohybu nebeských těles. Vyber událost, která se vrací, a předem se rozhodni, vůči čemu její návrat změříš. Dostaneme různé odpovědi i na zdánlivě jednoduchou otázku, kolik dní má jeden rok.'],
  ['Objevitelé', 'Archiv dávných nehod', 's34 m42 v43 e42 r24 j34 t13 u12 n34',
    'Mám před sebou krabici důkazů a žádné svědky. V ní úlomky, snímky hlubokých jizev a pár podivných drah. Budeme zkoušet číst historii pozpátku. Nejdřív si všimni, která stopa mohla přežít nejdéle.'],
  ['Rodiny', 'Příšery pod peřinou', 'v14 s41 e23 m24 r41 j12 u24 t42 n13',
    'Podíváme se pod přikrývky z mraků, ledu a rozpálených plynů. Zkus vždycky napřed uhodnout, co pod nimi čeká. Moje oblíbené překvapení je něco docela obyčejného, co dostalo v hloubce vlastnosti, které bys doma těžko poznal.'],
  ['Znalci', 'Kresba silou', 's24 e23 r43 m31 v34 j14 u43 t32 n23',
    'Kdyby šlo gravitaci a magnetickému poli dát barvy, naše mapa by vypadala docela jinak. V dnešním pokusu budeme tyhle dvě neviditelné příčiny odlišovat podle následků. Všímej si, co se stane s kamenem a co s nabitou částicí.'],
  ['Objevitelé', 'Poslední políčko filmu', 'e34 s42 m43 v42 r12 j23 t24 u31 n41',
    'Máme místo na poslední obrázek z cesty a potřebujeme ho vybrat tak, aby sám vyprávěl příběh. Dávej si stranou důkazy. Smí se do výběru dostat také snímek, kterému jsme pomohli odhalením něčeho pro lidské oko neviditelného?'],
]

// Každý případ má vlastní otázku, návrat k výchozí situaci a krátkou kontrolu úsudku.
export const cases = [
  ['a1','Druhý Měsíc','Kdo osvětluje tmavou část měsíčního srpku?','Až příště zahlédneš takový slabý obrys, zkus si představit pohled z druhé strany. Na měsíčním nebi právě svítíme my.',
    'Od čeho se světlo před dopadem na noční stranu Měsíce odrazilo?', ['Od Země','Od Marsu','Od Venuše'],0],
  ['a5','Odraz bez návratu','Dokážeš na Bennu uniknout pouhým otočením před skokem?','Stejný odraz stačil na dva různé konce. Než příště někomu řekneš, jak rychle se pohybuješ, přidej ještě dvě slova. Vůči čemu?',
    'Kdy ti rotace v našem pokusu nejvíc pomůže?', ['Při skoku kolmo vzhůru','Při odrazu po směru rotace','Proti rotaci'],1],
  ['t3','Láhev z oceánu','Kde může sonda ochutnat moře bez vrtání do ledu?','Do lahve z naší výpravy bych napsala jméno Enceladus. Vodní pára a ledová zrnka z výtrysků nám otevřely okno do skrytého oceánu.',
    'Kde hledat další led z výtrysků Enceladu?', ['Na povrchu Venuše','V oblacích Jupiteru','V prstenci E'],2],
  ['a7','Za poslední zatáčkou','Jak se k nám dostane světlo zpoza černé díry?','Můžeš vidět až za překážku, pokud světlo přiletí vhodnou oklikou. Sebelepší dalekohled ale nedokáže přijmout zprávu vyslanou zevnitř horizontu.',
    'Odkud pochází obraz zadní části disku?', ['Z plynu vně horizontu','Ze středu černé díry','Z povrchu uvnitř horizontu'],0],
  ['v3','Ukradené poledne','Jak se do jediné otočky Venuše vůči hvězdám vejdou dva sluneční dny?','Na věž na Venuši bych namontovala dva ciferníky. Jeden pro polohu Slunce, druhý pro hvězdy. Každý by ukazoval správně a málokdy by se shodly.',
    'Co Venuši trvá přibližně 117 pozemských dní?', ['Celý oběh kolem Slunce','Jedna otočka vůči hvězdám','Od poledne k dalšímu poledni'],2],
  ['a4','Starší než domov','Jak může být kámen starší než planetka, na níž ležel?','Z pouště v Utahu bych dnes poslala pohled se dvěma daty narození. Jedno patří materiálu, druhé chvíli, kdy se jeho kousky spojily v nový svět.',
    'Co je v příběhu Bennu starší?', ['Dnešní planetka','Materiál jejích kamenů','Přistávací kapsle'],1],
  ['n2','Neviditelný soused','Prozradí jeden svět přítomnost jiného ještě před objevem dalekohledem?','Na začátku stačily dvě značky, které k sobě nepasovaly. O kus dál z nich vyšla celá nová planeta. Proto má smysl dobře si schovat i nepovedenou předpověď.',
    'Čí pohyb přivedl astronomy k Neptunu?', ['Jupiterův','Uranův','Merkurův'],1],
  ['t4','Déšť do hořáku','Kde mají moře ze surovin, které u nás mohou hořet?','Pohlednici s jezerem si klidně necháme na lednici. Jen mapu koupališť z ní raději dělat nebudeme. Na Titanu se nám známá krajina poskládala z nezvyklých surovin.',
    'Co se může na Titanu vracet z mraků na zem jako déšť?', ['Kapalné železo','Roztavená hornina','Metan'],2],
  ['a3','Chybějící milimetr','Proč někdy Měsíc při zatmění nechá okraj Slunce rozsvícený?','Když teď znovu natáhneš ruku s mincí před domácí lampu, nezapomeň, že v ruce držíš i druhé měřítko. Stačí o kousek změnit vzdálenost.',
    'Jak se mění zdánlivý průměr Měsíce, když se vzdaluje?', ['Zmenšuje se','Roste','Zůstává stejný'],0],
  ['a8','Dva portréty','Kterému ze dvou různě modrých Neptunů se dá věřit?','Podepiš oba snímky. Jeden nám poslouží jako mapa oblaků a druhý jako vzorek barev. Bez popisku by nám v albu chyběla důležitá část objevu.',
    'Co ukázalo srovnatelné zpracování záběrů Uranu a Neptunu?', ['Obě planety jsou červené','Barevně se sobě podobají','Neptun nemá oblaka'],1],
]

// Feedback is keyed by the scene that supplies its evidence.
export const explanations = {
  a1: 'Slunce osvětlí Zemi, ta přisvítí Měsíci a z jeho povrchu se část světla vrátí k nám.',
  a5: 'Po směru rotace se k vodorovné složce rychlosti odrazu přičítá i rychlost plošiny.',
  t3: 'Většina ledových zrnek padá zpět na Enceladus. Část ale unikne a doplňuje prstenec E.',
  a7: 'Světlo obchází černou díru po zakřivené dráze. Zevnitř horizontu k nám žádný paprsek nedoletí.',
  v3: 'Oběh a zpětná rotace spolu zkracují sluneční den. Otočka vůči hvězdám přitom trvá asi 243 pozemských dní.',
  a4: 'Stará hornina přežila rozpad dřívějšího světa. Z některých úlomků se později sestavila dnešní planetka.',
  n2: 'Odchylky v pohybu Uranu pomohly vypočítat místo, kam se měl Galle v Berlíně podívat.',
  t4: 'Metan se na Titanu dokáže vypařit, srazit v oblacích a vrátit na povrch jako déšť.',
  a3: 'Čím dál je kotouč stejného rozměru, tím menší úhel na obloze zabírá. Zkus to s mincí před domácí lampou.',
  a8: 'Výraznou modř na známých snímcích Neptunu ovlivnily úpravy pro zvýraznění detailů atmosféry.',
}
