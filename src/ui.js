import {
  createElement, Compass, Orbit, Columns2, AudioLines, VolumeX, Maximize, Minimize,
  CircleQuestionMark, Diameter, Sun, Clock3, Play, ArrowUpRight, ChevronLeft,
  ChevronRight, Minus, Plus, Scan, X, Pause, Move, Mouse, Info, Rotate3d, RotateCcw,
  Thermometer, Timer, CircleDot, ArrowLeft, ExternalLink, Check, ArrowRight, BookOpen,
} from 'lucide'
import { bodies } from './bodies.js'
import { distance } from './orbits.js'

const icons={ Compass,Orbit,Columns2,AudioLines,VolumeX,Maximize,Minimize,CircleQuestionMark,Diameter,Sun,Clock3,Play,ArrowUpRight,ChevronLeft,ChevronRight,Minus,Plus,Scan,X,Pause,Move,Mouse,Info,Rotate3d,RotateCcw,Thermometer,Timer,CircleDot,ArrowLeft,ExternalLink,Check,ArrowRight,BookOpen }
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
function year(days){
  if(days>=730.5)return number(days/365.25,2)+' roku'
  const value=Math.round(days*10)/10
  return number(value)+(Number.isInteger(value)?' dní':' dne')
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
export function intro(i) {
  const b=bodies[i]
  return `
    <div class="eyebrow"><span>${pad(i)}</span><i></i>${b.type}</div>
    <h1>${b.name}</h1>
    <p class="summary">${b.description}</p>
    <dl class="stats">
      ${stat('Diameter','Průměr',number(b.diameter)+' km')}
      ${i?stat('Sun','Vzdálenost od Slunce',dist(b.au),'Velká poloosa dráhy. Aktuální vzdálenost najdeš v parametrech.'):stat('Thermometer','Teplota fotosféry',number(b.temp)+' °C')}
      ${i?stat('Orbit','Doba oběhu',year(b.period)):stat('Timer','Doba rotace',number(b.rotation/24,1)+' dne')}
    </dl>`
}
export const satellites = {
  3:[['Měsíc',3475,384400,27.32,'moon',2]],
  5:[['Europa',3122,671100,3.55,'ice',null],['Ganymed',5268,1070400,7.15,'rock',2]],
  6:[['Enceladus',504,238000,1.37,'ice',1],['Titan',5150,1221900,15.95,'titan',2]],
  7:[['Titania',1578,436000,8.71,'rock',null]],
  8:[['Triton',2707,354800,5.88,'ice',2]]
}
export function moons(index) {
  return (satellites[index]||[]).map(([name,,,,style],k)=>`<button class="satellite spot-${k} ${style}" data-action="moon-${k}" title="${name} – informace o měsíci" aria-label="${name}">
    <span class="orb"></span><span class="leader"></span><span class="moon-label">${name}</span></button>`).join('')
}
export function moonDetails(index,k) {
  const [name,d,km,days,style,fact]=satellites[index][k]
  const note={
    Titania:'Titania je největší měsíc Uranu. Na jejím ledovém povrchu objevila sonda Voyager 2 roku 1986 rozsáhlý systém kaňonů a zlomů. Mohly vzniknout při rozpínání měsíce, když v jeho nitru mrzla voda.',
    Europa:'Pod popraskaným ledovým krunýřem Europy se nejspíš skrývá slaný oceán. Jupiterova gravitace měsíc při oběhu střídavě natahuje a stlačuje. Uvolněné teplo může pomáhat udržet vodu v kapalném stavu.'
  }
  return `
    <span class="orb ${style}"></span>
    <div class="eyebrow">Měsíc <i></i> ${bodies[index].name}</div>
    <h2>${name}</h2><p>${note[name]||bodies[index].facts[fact].text}</p>
    <dl class="values">${rows([['Průměr',number(d)+' km'],['Velká poloosa dráhy',number(km)+' km'],['Doba oběhu',number(days)+' dne']])}</dl>
    <small>Vzhled, velikost a poloha měsíce v průzkumu jsou ilustrativní.</small>`
}
const rows=arr=>arr.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')
export function details(i){
  const b=bodies[i], now=new Date(), au=distance(b.id,now)
  return `<div class="eyebrow">${pad(i)}<i></i>${b.type}</div>
    <h2>${b.name}</h2>
    <div class="segments"><button data-action="facts" aria-pressed="true">Zajímavosti</button><button data-action="parameters" aria-pressed="false">Parametry</button></div>
    <div class="text-facts">
      ${b.facts.map(({title,text},n)=>`<article><h3><span>${pad(n+1)}</span> ${title}</h3><p>${text}</p></article>`).join('')}
    </div>
    <div class="parameters" hidden>
      <dl class="values">${rows([
        ['Střední průměr',number(b.diameter)+' km'],
        ['Hmotnost',mass(b.mass)],
        ['Gravitační zrychlení',number(b.gravity)+' m/s²'],
        ['Teplota · '+b.tempNote.toLowerCase(),number(b.temp)+' °C'],
        ['Doba rotace',number(Math.abs(b.rotation))+' h'],
        ['Sklon osy',number(b.tilt,3)+'°'],
        ...(i?[['Doba oběhu',number(b.period)+' d'],['Velká poloosa',number(b.au,4)+' au']]:[])
      ])}</dl>
      ${i?`<h3>Právě teď <span>${now.toLocaleDateString('cs-CZ')}</span></h3>
        <dl class="values">${rows([['Od Slunce',number(au*AU/1e6,2)+' mil. km'],['Čas letu světla',lightTime(au)]])}</dl>`:''}
      <small>${b.rotation<0?'Rotace je zpětná. ':''}Rotaci měříme vůči hvězdám.${i?' Poloha je přibližná podle modelu JPL.':' Různé části Slunce se otáčejí různě rychle. Hodnota platí pro šířku 16°.'}</small>
    </div>
    <a class="source" href="https://science.nasa.gov/${b.id}/facts/" rel="noopener noreferrer" target="_blank">NASA Science · ${b.name} ${icon('ExternalLink',15)}</a>`
}
export function about(){
  return `<div class="eyebrow">Orbita <i></i> Průvodce</div>
    <h2>Jak objevovat</h2>
    <dl class="values">${rows([
      ['Otáčení tělesa','Táhni myší nebo prstem'],
      ['Přiblížení','Kolečko, dva prsty, + a −'],
      ['Výchozí pohled','Dvojklik nebo R'],
      ['Změna tělesa','Šipky ← a →'],
      ['Pauza rotace či letu','P nebo mezerník'],
      ['Zavření okna nebo prohlídky','Esc'],
    ])}</dl>
    <h3>Jak číst měřítko</h3>
    <p>V průzkumu jsou osvětlení, rychlost otáčení, velikosti a polohy měsíců ilustrativní. Uvedená vzdálenost od Slunce odpovídá velké poloose dráhy. Odhad aktuální vzdálenosti najdeš v parametrech tělesa.</p>
    <p>V mapě můžeš přepnout na skutečný poměr vzdáleností. Model JPL pokrývá roky 1800–2050 a pro Zemi používá těžiště soustavy Země a Měsíce. Polohy jsou přibližné a nezahrnují zpoždění světla.</p>
    <h3>Zdroje</h3>
    <p>Údaje pocházejí z <a href="https://ssd.jpl.nasa.gov/planets/phys_par.html" target="_blank" rel="noopener">JPL Solar System Dynamics</a>, <a href="https://science.nasa.gov/solar-system/" target="_blank" rel="noopener">NASA Science</a> a <a href="https://ssd.jpl.nasa.gov/planets/approx_pos.html" target="_blank" rel="noopener">modelu drah JPL</a>.</p>
    <p>Textury povrchů, mraků a prstenců © <a href="https://www.solarsystemscope.com/textures/" target="_blank" rel="noopener">Solar System Scope</a> pod licencí <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>. Upraveno rozlišení, barvy a osvětlení. Hvězdné pozadí je procedurální ilustrace.</p>`
}
