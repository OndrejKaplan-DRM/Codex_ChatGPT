import {
  Telescope, Rocket, Navigation, Globe, Grid2x2, Search, Sparkles, Map, Library, Star, Ellipsis, ChevronDown, Waypoints, ArrowDownUp, Bookmark, Moon, ListFilter, CornerDownLeft, CircleX,
  createElement, Compass, Orbit, Columns2, AudioLines, VolumeX, Maximize, Minimize,
  CircleQuestionMark, Diameter, Sun, Clock3, Play, ArrowUpRight, ChevronLeft,
  ChevronRight, Minus, Plus, Scan, X, Pause, Move, Mouse, Info, Rotate3d, RotateCcw,
  Thermometer, Timer, CircleDot, ArrowLeft, ExternalLink, Check, ArrowRight, BookOpen,
} from 'lucide'
import { worlds as bodies, byId, indexOf } from './worlds.js'
import { asset } from './assets.js'
import { distance } from './orbits.js'

const icons={ Telescope, Rocket, Navigation, Globe, Grid2x2, Search, Sparkles, Map, Library, Star, Ellipsis, ChevronDown, Waypoints, ArrowDownUp, Bookmark, Moon, ListFilter, CornerDownLeft, CircleX, Compass,Orbit,Columns2,AudioLines,VolumeX,Maximize,Minimize,CircleQuestionMark,Diameter,Sun,Clock3,Play,ArrowUpRight,ChevronLeft,ChevronRight,Minus,Plus,Scan,X,Pause,Move,Mouse,Info,Rotate3d,RotateCcw,Thermometer,Timer,CircleDot,ArrowLeft,ExternalLink,Check,ArrowRight,BookOpen }
export function icon(name, size=20) {
  return createElement(icons[name],{width:size,height:size,'aria-hidden':'true','stroke-width':1.65}).outerHTML
}
export function round(action,label,symbol,size=19,cls=''){
  return `<button class="round ${cls}" data-action="${action}" title="${label}" aria-label="${label}">${icon(symbol,size)}</button>`
}
export const pad=n=>String(n).padStart(2,'0')
export const number=(n,d=2)=>n.toLocaleString('cs-CZ',{maximumFractionDigits:d})
const AU=149597870.7
function dist(au){
  return au*AU>=1e9 ?number(au*AU/1e9)+' mld. km':number(au*AU/1e6,1)+' mil. km'
}
export function lengthKm(km){
  return km<1?number(km*1000,1)+' m':number(km)+' km'
}
function year(days){
  if(days<1)return number(days*24)+' h'
  if(days>=730.5)return number(days/365.25,2)+' roku'
  return number(days,days>365?1:2)+' d'
}
function mass(n){
  const exp=Math.floor(Math.log10(n))
  return number(n/10**exp,4)+' × 10<sup>'+exp+'</sup> kg'
}
function lightTime(au){
  const time=Math.round(au*AU/299792.458)
  return (time>=3600?Math.floor(time/3600)+' h ':'')+Math.floor(time%3600/60)+' min '+time%60+' s'
}
function stat(symbol,key,value,hint=''){
  return `<div class="stat"${hint?' title="'+hint+'"':''}><dt>${icon(symbol,20)}${key}</dt><dd>${value}</dd></div>`
}
function family(b) {
  return bodies.filter(child=>child.group==='moon'&&child.parent===b.id)
}
function eyebrow(i) {
  const b=bodies[i]
  return `<div class="eyebrow"><span>${pad(i)}</span><i></i>${b.type}${b.group==='moon'?' · '+byId[b.parent].name:''}</div>`
}
export function intro(i){
  const b=bodies[i], children=family(b)
  const moon=b.group==='moon'
  const extra=children.length ? `<button class="cat-moon-link" data-system-index="${i}" title="Zobrazit měsíce v katalogu">${icon('Moon',14)} Měsíce v atlasu · ${children.length}${icon('ChevronRight',15)}</button>`:''
  return `
    ${eyebrow(i)}
    <h1 class="${b.name.length>11?'cat-title-xl':b.name.length>7?'cat-title-lg':''}">${b.name}</h1>
    <p class="summary">${b.description||''}</p>
    <dl class="stats">
      ${stat('Diameter','Průměr',lengthKm(b.diameter))}
      ${!i?stat('Thermometer','Teplota fotosféry',number(b.temp)+' °C'):
        moon?stat('Orbit','Velká poloosa',lengthKm(b.km),'Dráha kolem mateřského tělesa'):
        stat('Sun','Od Slunce',dist(b.au),'Velká poloosa dráhy kolem Slunce')}
      ${i?stat('Timer','Doba oběhu',year(b.period),moon?'Kolem mateřského tělesa':'Kolem Slunce'):stat('Timer','Doba rotace',number(b.rotation/24,1)+' dne')}
    </dl>${extra}`
}
const preferred={jupiter:['europa','ganymede'],saturn:['enceladus','titan'],uranus:['miranda','titania']}
function neighbors(i){
  const b=bodies[i]
  if(b.group==='moon')return [byId[b.parent]]
  return preferred[b.id]?.map(id=>byId[id]).filter(Boolean)??family(b).slice(0,2)
}
export function moons(i){
  return neighbors(i).map(({name,id},k)=>`<button class="satellite spot-${k}" data-index="${indexOf(id)}" title="Otevřít v atlasu · ${name}" aria-label="${name}">
    <img alt="" src="${asset('thumbs/'+id+'.webp')}" draggable="false"><span class="leader"></span><span class="moon-label">${name}</span></button>`).join('')
}
export function moonDetails(index,k) {return details(indexOf(neighbors(index)[k].id))}
const rows=arr=>arr.filter(Boolean).map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')
function reference(b){
  if(b.group==='moon') return b.id==='moon'?'moon':b.parent==='pluto'?'dwarf-planets/pluto/moons':b.parent+'/moons/'+b.id
  if(b.group==='dwarf') return 'dwarf-planets/'+b.id
  if(b.group==='asteroid')return b.id==='arrokoth'?'solar-system/kuiper-belt/arrokoth':'solar-system/asteroids'
  if(b.group==='comet')return 'solar-system/comets'
  return b.id+'/facts'
}
export function details(i){
  const b=bodies[i], now=new Date(), moon=b.group==='moon', planet=b.group==='planet'
  const au=planet?distance(b.id,now):null
  const velocity=b.mass?Math.sqrt(2*6.67430e-11*b.mass/(b.diameter*500)):null
  const group=moon?[byId[b.parent],...family(byId[b.parent]).filter(c=>c!==b)]:family(b)
  return `${eyebrow(i)}
    <h2>${b.name}</h2>

    <div class="segments"><button data-action="facts" aria-pressed="true">Zajímavosti</button><button data-action="parameters" aria-pressed="false">Parametry</button></div>
    <div class="text-facts">
      ${(b.facts||[]).map(({title,text},n)=>`<article><h3><span>${pad(n+1)}</span> ${title}</h3><p>${text}</p></article>`).join('')}
    </div>
    <div class="parameters" hidden>
      <dl class="values">${rows([
        ['Střední průměr',lengthKm(b.diameter)],
        b.mass!=null&&['Hmotnost',mass(b.mass)],
        b.mass!=null&&['Střední hustota',number(6*b.mass/(Math.PI*b.diameter**3*1e12),3)+' g/cm³'],
        b.gravity!=null&&['Gravitační zrychlení',b.gravity.toLocaleString('cs-CZ',{maximumSignificantDigits:4})+' m/s²'],
        velocity!=null&&['Úniková rychlost',velocity>1000?number(velocity/1000,2)+' km/s':number(velocity,2)+' m/s'],
        b.temp!=null&&['Teplota · '+b.tempNote.toLowerCase(),number(b.temp)+' °C'],
        b.rotation!=null&&['Doba rotace',number(Math.abs(b.rotation),3)+' h'],
        b.tilt!=null&&['Sklon osy',number(b.tilt,3)+'°'],
        i>0&&['Doba oběhu',number(b.period,5)+' d'],
        moon&&['Mateřské těleso',byId[b.parent].name],
        i>0&&['Velká poloosa',moon?lengthKm(b.km):number(b.au,4)+' au'],
        moon&&['Světlo přes velkou poloosu',number(b.km/299792.458,3)+' s']
      ])}</dl>
      ${i&&planet?`<h3>Právě teď <span>${now.toLocaleDateString('cs-CZ')}</span></h3>
        <dl class="values">${rows([['Od Slunce',number(au*AU/1e6,2)+' mil. km'],['Čas letu světla',lightTime(au)]])}</dl>`:''}
      <small>${b.rotation<0?'Rotace je zpětná. ':''}${b.rotation==null?'':i<9?'Rotaci měříme vůči hvězdám. ':moon?'Předpokládáme vázanou rotaci. ':'Periody jsou orientační. U malých těles jde často o odhad ze světelné křivky. '}${!i?'Různé části Slunce se otáčejí různě rychle. Hodnota platí pro šířku 16°. ':planet?'Poloha je přibližná podle modelu JPL. ':''}${velocity?'Úniková rychlost platí pro izolovanou kouli o uvedené hmotnosti a průměru. ':''}${moon?'Dráhu vztahujeme k mateřskému tělesu.':''}</small>
    </div>
    ${group.length?`<h3>${moon?'Stejná soustava':'Měsíce v atlasu'}</h3><div class="cat-related">${group.map(c=>`<button data-related="${indexOf(c.id)}"><img alt="" src="${asset('thumbs/'+c.id+'.webp')}">${c.name}</button>`).join('')}</div>`:''}
    <a class="source" href="${b.url || 'https://science.nasa.gov/'+reference(b)+'/'}" rel="noopener noreferrer" target="_blank">Pramen · ${b.name} ${icon('ExternalLink',15)}</a>`
}
export function about(){
  return `<div class="eyebrow">Orbita <i></i> Průvodce</div>
    <h2>Jak objevovat</h2>
    <button class="mode-choice" role="switch" aria-checked="${document.body.classList.contains('family')}" data-action="family"><span>Rodinný režim<small>30 rodinných výprav a jednodušší ovládání. Skryje porovnání, tabulky parametrů a pokročilá nastavení.</small></span><i></i></button>
    <p>Začni v Laboratoři. V Kině najdeš průvodce i vyprávěné výpravy. Během výkladu můžeš kdykoliv převzít řízení tlačítkem nebo klávesou T. Tlačítko Zpět k výkladu naváže od přerušené věty.</p>
    <h3>Atlas</h3>
    <p>V katalogu najdeš ${bodies.length} těles. Hledej podle názvu nebo planety, kolem které měsíc obíhá. Hvězdičkou si uložíš vlastní výběr do tohoto prohlížeče.</p>
    <dl class="values">${rows([
      ['Otáčení tělesa','Táhni myší nebo prstem'],
      ['Přiblížení','Kolečko, dva prsty, + a −'],
      ['Výchozí pohled','Dvojklik nebo R'],
      ['Katalog těles','/'],
      ['Změna tělesa','Šipky ← a →'],
      ['Pauza rotace','P nebo mezerník'],
      ['Zavření okna nebo prohlídky','Esc'],
    ])}</dl>
    <h3>Jak číst měřítko</h3>
    <p>V Atlasu jsou osvětlení, rychlost otáčení, velikosti a polohy měsíců ilustrativní. Uvedená vzdálenost od Slunce odpovídá velké poloose dráhy. Odhad aktuální vzdálenosti najdeš v parametrech planet. U měsíců uvádíme vzdálenost od mateřského tělesa.</p>
    <p>V mapě můžeš přepnout na skutečný poměr vzdáleností. Model JPL pokrývá roky 1800–2050 a pro Zemi používá těžiště soustavy Země a Měsíce. Polohy jsou přibližné a nezahrnují zpoždění světla.</p>
    <h3>Zdroje</h3>
    <p>Údaje pocházejí z <a href="https://ssd.jpl.nasa.gov/planets/phys_par.html" target="_blank" rel="noopener">JPL Solar System Dynamics</a>, <a href="https://science.nasa.gov/solar-system/" target="_blank" rel="noopener">NASA Science</a> a <a href="https://ssd.jpl.nasa.gov/planets/approx_pos.html" target="_blank" rel="noopener">modelu drah JPL</a>.</p>
    <p>Mapy menších těles pocházejí z modelů NASA Visualization Technology Applications and Development (VTAD). U hůře zmapovaných těles obsahují ilustrativní doplnění.</p>
    <p>Textury povrchů, mraků a prstenců © <a href="https://www.solarsystemscope.com/textures/" target="_blank" rel="noopener">Solar System Scope</a> pod licencí <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>. Upraveno rozlišení, barvy a osvětlení. Hvězdné pozadí je procedurální ilustrace.</p>`
}
