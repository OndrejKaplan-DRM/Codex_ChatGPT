import { asset } from './assets.js'
import { icon, round } from './ui.js'

const labs = [
  ['solar','Sluneční observatoř','4 pohledy · 8 dní','solar/09-304.webp'],
  ['terrain','Soumrak na Marsu','Přistání · 5 světů','covers/mars.webp'],
  ['blackhole','Poslední signál','Sagittarius A*','covers/gravity.webp'],
  ['inside','Výprava do nitra','Řez tělesem','stills/earth.webp']
]
function laboratory(){
  return `<section class="lb-feature">
    <div class="lb-graphic" aria-hidden="true">
      <svg viewBox="0 0 760 500" fill="none">
        <defs>
          <linearGradient id="tail"><stop stop-color="#8ae3ff"/><stop offset="1" stop-color="#83dafa" stop-opacity="0"/></linearGradient>
          <radialGradient id="beacon"><stop stop-color="#b6f3ff"/><stop offset="1" stop-color="#6ac2ff" stop-opacity="0"/></radialGradient>
        </defs>
        <circle cx="380" cy="270" r="220" stroke="#a3d8ff" stroke-opacity=".23" stroke-dasharray="1 9" stroke-width="4"/>
        <circle cx="380" cy="270" r="233" stroke="#a3d8ff" stroke-opacity=".15"/>
        <circle cx="380" cy="270" r="326" stroke="#a3d8ff" stroke-opacity=".1"/>
        <path d="M288 135 Q445 18 777 47" stroke="url(#tail)" stroke-width="2"/>
        <path d="M288 135 Q445 18 777 47" stroke="#c5f6ff" stroke-dasharray="3 7" opacity=".65"/>
        <path d="M288 135 Q132 142 184 296 T457 444" stroke="#efbc7c" stroke-dasharray="2 7" stroke-width="1.7"/>
        <circle cx="512" cy="54" r="24" fill="url(#beacon)" opacity=".6"/><circle cx="512" cy="54" r="4" fill="white"/>
        <path d="M512 61V91h62" stroke="#bce8ff88"/>
        <text x="581" y="95" fill="#bef0ff" font-family="IBM Plex Mono" font-size="13">24,1 cm/s</text>
      </svg>
      <img src="${asset('stills/bennu.webp')}" alt="">
    </div>
    <div class="lb-copy">
      <div class="eyebrow"><span>01</span><i></i>Gravitační laboratoř</div>
      <h1>Skok na Bennu</h1>
      <p>Jednou dopadneš zpátky. Podruhé unikneš gravitaci planetky. Stejná rychlost, stejný úhel. Stačí se otočit.</p>
      <div class="actions">
        <button data-go="jump" class="primary">Zkusit odraz ${icon('ArrowRight',18)}</button>
        <button class="secondary" data-action="tour">${icon('Play',16)}První let</button>
      </div>
    </div>
  </section>
  <div class="lb-head"><h2>Další experimenty</h2><button data-tab="observatory">${icon('Telescope',17)} Mapa oblohy ${icon('ArrowUpRight',15)}</button></div>
  <div class="lb-list">${labs.map(([id,name,desc,image],i)=>`<button data-go="${id}">
    <img alt="" src="${asset(image)}"><div><small>0${i+2}</small>${icon('ArrowUpRight',19)}</div>
    <strong>${name}</strong><span>${desc}</span></button>`).join('')}</div>
  <div class="lb-landing"><span>Přistát na povrchu</span>${['Merkur','Venuše','Země','Měsíc','Mars'].map((name,i)=>{
    const id=['mercury','venus','earth','moon','mars'][i]
    return `<button data-go="terrain" data-id="${id}"><img src="${asset('thumbs/'+id+'.webp')}" alt="">${name}</button>`
  }).join('')}</div>`
}
export function layout(){
  return `
  <canvas id="stars" aria-hidden="true"></canvas>
  <header id="head">
    <button class="brand" data-action="home" aria-label="Orbita – úvodní pohled"><img src="${asset('orbit.svg')}" alt="">ORBITA</button>
    <nav aria-label="Hlavní navigace">
      <button data-tab="lab" aria-current="page">${icon('Rocket',18)}Laboratoř</button>
      <button data-tab="explore">${icon('Compass',18)}Atlas</button>
      <button data-tab="map">${icon('Orbit',19)}Mapa</button>
      <button data-tab="compare">${icon('Columns2',18)}Porovnání</button>
      <button data-tab="observatory">${icon('Telescope',18)}Obloha</button>
      <button data-action="cinema">${icon('Play',16)}Kino</button>
    </nav>
    <div class="tools">
      ${round('sound','Zapnout zvuk','VolumeX',19)}
      ${round('fullscreen','Celá obrazovka','Maximize',18)}
      ${round('about','Ovládání a zdroje','CircleQuestionMark',20)}
    </div>
  </header>
  <main id="lab">${laboratory()}</main>
  <main id="explore" hidden>
    <div id="scene" role="group" aria-label="Otočný 3D model">
      <div class="world"><canvas aria-hidden="true"></canvas><img alt="" draggable="false"></div>
      <div id="moons"></div>
      <div class="zoom">
        ${round('out','Oddálit','Minus',17)}
        ${round('in','Přiblížit','Plus',17)}
        <i></i>${round('reset','Výchozí pohled (R)','Scan',18)}
      </div>
      <div class="gesture">${icon('Rotate3d',18)} Tažením otáčej <i></i> ${icon('Mouse',16)} Kolečkem přibliž</div>
      <div class="static-note">Statický pohled · WebGL není dostupné</div>
    </div>
    <section class="hero">
      <div id="copy" aria-live="polite"></div>
      <div class="actions">
        <button data-action="feature" class="primary"></button>
        <button data-action="details" class="secondary">Podrobnosti ${icon('ArrowUpRight',18)}</button>
      </div>
    </section>
    <div class="dock" aria-label="Výběr tělesa" role="group"></div>
    <dialog id="drawer" aria-label="Podrobnosti">
      ${round('close','Zavřít','X',19,'close')}
      <div class="drawer-inner"></div>
    </dialog>
  </main>
  ${['map','compare','observatory','terrain','solar','jump','blackhole','inside'].map(id=>`<main id="${id}" hidden></main>`).join('')}
  <dialog id="modal" aria-label="Informace">
    ${round('close','Zavřít','X',19,'close')}
    <div class="modal-inner"></div>
  </dialog>
  <div id="cinema" hidden></div>
  <div id="resume" hidden><button data-action="resume">${icon('Play',15)}Zpět k výkladu</button>${round('dismiss','Skrýt zkratku','X',15)}</div>
  <div id="notice" role="status" hidden></div>
  `
}
