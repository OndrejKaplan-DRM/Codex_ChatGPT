import { asset } from './assets.js'
import { icon, round } from './ui.js'
import { bodies } from './bodies.js'
export function layout(){
  return `
  <canvas id="stars" aria-hidden="true"></canvas>
  <header id="head">
    <button class="brand" data-action="home" aria-label="Orbita – úvodní pohled"><img src="${asset('orbit.svg')}" alt="">ORBITA</button>
    <nav aria-label="Hlavní navigace">
      <button data-tab="explore" aria-current="page">${icon('Compass',18)}Průzkum</button>
      <button data-tab="map">${icon('Orbit',19)}Mapa soustavy</button>
      <button data-tab="jump">Skok na Bennu</button>
      <button data-tab="compare">${icon('Columns2',18)}Porovnání</button>
    </nav>
    <div class="tools">
      ${round('sound','Zapnout zvuk','VolumeX',19)}
      ${round('fullscreen','Celá obrazovka','Maximize',18)}
      ${round('about','Ovládání a zdroje','CircleQuestionMark',20)}
    </div>
  </header>
  <main id="explore">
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
        <button data-action="tour" class="primary">${icon('Play',16)}Spustit prohlídku</button>
        <button data-action="details" class="secondary">Podrobnosti ${icon('ArrowUpRight',18)}</button>
      </div>
    </section>
    <div class="dock" aria-label="Výběr tělesa" role="group">
      ${round('prev','Předchozí těleso (←)','ChevronLeft',22)}
      <div class="carousel">
        ${bodies.map(({name,id},i)=>`<button data-index="${i}"><span><img src="${asset('thumbs/'+id+'.webp')}" alt="" draggable="false"></span>${name}</button>`).join('')}
      </div>
      ${round('next','Další těleso (→)','ChevronRight',22)}
    </div>
    <section class="guided" hidden>
      <div class="story" aria-live="polite"></div>
      <div class="flight">
        <div class="flight-controls">
          ${round('back','Předchozí zastávka','ChevronLeft',21)}
          ${round('pause','Pozastavit prohlídku','Pause',18)}
          ${round('forward','Další zastávka','ChevronRight',21)}
        </div>
        <div class="timeline">${bodies.map(({name},i)=>`<button title="${name}" data-index="${i}" aria-label="${name}"><i></i></button>`).join('')}</div>
        <button data-action="stop">Ukončit ${icon('X',17)}</button>
      </div>
    </section>
    <dialog id="drawer" aria-label="Podrobnosti">
      ${round('close','Zavřít','X',19,'close')}
      <div class="drawer-inner"></div>
    </dialog>
  </main>
  <div id="jump" hidden></div>
  <main id="map" hidden></main>
  <main id="compare" hidden></main>
  <dialog id="modal" aria-label="Informace">
    ${round('close','Zavřít','X',19,'close')}
    <div class="modal-inner"></div>
  </dialog>
  <div id="notice" role="status" hidden></div>
  `
}
