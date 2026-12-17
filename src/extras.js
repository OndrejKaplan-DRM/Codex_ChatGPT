// Jednotky, nejistoty a zdroje v EXTRAS.md. Neznámá hodnota je null.
import { bodies } from './bodies.js'
import { entries } from './entries.js'

const G = 6.67430e-11
const PLUTO_AU = 39.236
const rounded = (x, digits) => Number(x.toPrecision(digits))
function properties(diameter, gm, digits = 4) {
  // JPL publikuje součin GM v km³/s². Gravitace je ekvivalent pro kouli.
  if (gm == null) return { diameter, mass: null, gravity: null }
  return {
    diameter, mass: rounded(gm * 1e9 / G, digits),
    gravity: rounded(gm * 1000 / (diameter / 2) ** 2, Math.min(digits, 3)),
  }
}

function moon(id, name, parent, color, radius, gm, km, degreesPerDay, digits = 4) {
  const au = parent === 'pluto' ? PLUTO_AU : bodies.find(b => b.id === parent).au
  // PCK00011, lineární člen W. Pro synchronní rotaci je tato střední
  // perioda odhadem doby oběhu vůči hvězdám, nikoli doby mezi periapsidami.
  const period = 360 / Math.abs(degreesPerDay)
  // Vůči rotaci mateřského tělesa obíhá z tohoto výběru opačně jen Triton.
  const rotation = period * 24 * (id === 'triton' ? -1 : 1)
  return {
    id, name, parent, color, km, period, rotation, au,
    type: 'Měsíc', group: 'moon', ...properties(radius * 2, gm, digits),
  }
}

function dwarf(id, name, color, diameter, gm, au, period, rotation) {
  return {
    id, name, parent: 'sun', color, au, period, rotation,
    type: 'Trpasličí planeta', group: 'dwarf', ...properties(diameter, gm),
  }
}

function small(id, name, type, color, diameter, gm, au, period, rotation) {
  return {
    id, name, type, parent: 'sun', color, au, period, rotation,
    group: type === 'Kometa' ? 'comet' : 'asteroid', ...properties(diameter, gm, 3),
  }
}

const objects = [
  moon('moon', 'Měsíc', 'earth', '#c4c6ca', 1737.4, 4902.8, 384400, 13.17635815),
  moon('phobos', 'Phobos', 'mars', '#97867d', 11.08, .0007087, 9375, 1128.84475928),
  moon('deimos', 'Deimos', 'mars', '#b5a398', 6.2, .0000962, 23457, 285.16188899, 3),
  moon('io', 'Io', 'jupiter', '#edcc71', 1821.49, 5959.91547, 421800, 203.4889538),
  moon('europa', 'Europa', 'jupiter', '#ddc3a1', 1560.8, 3202.7121, 671100, 101.3747235),
  moon('ganymede', 'Ganymed', 'jupiter', '#b49f88', 2631.2, 9887.83275, 1070400, 50.3176081),
  moon('callisto', 'Callisto', 'jupiter', '#908782', 2410.3, 7179.2834, 1882700, 21.5710715),
  moon('mimas', 'Mimas', 'saturn', '#bcbfc3', 198.2, 2.50349, 186000, 381.9945550),
  moon('enceladus', 'Enceladus', 'saturn', '#d2ecf6', 252.1, 7.21037, 238400, 262.7318996),
  moon('tethys', 'Tethys', 'saturn', '#cfd8dd', 531.1, 41.21353, 295000, 190.6979085),
  moon('dione', 'Dione', 'saturn', '#b8c5cb', 561.4, 73.11607, 377700, 131.5349316),
  moon('rhea', 'Rhea', 'saturn', '#b5b4b1', 763.5, 153.94175, 527200, 79.6900478),
  moon('titan', 'Titan', 'saturn', '#e3b266', 2574.76, 8978.1371, 1221900, 22.5769768),
  moon('iapetus', 'Iapetus', 'saturn', '#b5a494', 734.3, 120.51511, 3561700, 4.5379572),
  moon('miranda', 'Miranda', 'uranus', '#b7b9b9', 235.8, 4.3, 129846, -254.6906892, 2),
  moon('ariel', 'Ariel', 'uranus', '#bec4c7', 578.9, 83.5, 190929, -142.8356681, 3),
  moon('umbriel', 'Umbriel', 'uranus', '#82878a', 584.7, 85.1, 265986, -86.8688923, 3),
  moon('titania', 'Titania', 'uranus', '#b9b6ae', 788.9, 226.9, 436298, -41.3514316, 3),
  moon('oberon', 'Oberon', 'uranus', '#a69d99', 761.4, 205.3, 583511, -26.7394932, 3),
  moon('triton', 'Triton', 'neptune', '#dfc7c3', 1352.6, 1428.49546, 354800, -61.2572637),
  moon('charon', 'Charon', 'pluto', '#ada5a0', 606, 106.1, 19600, 56.3625225),
  dwarf('ceres', 'Ceres', '#a9a8a2', 939.4, 62.6284, 2.765553, 1679.85, 9.07417),
  dwarf('pluto', 'Pluto', '#d5b39a', 2376.6, 1.30246e22 * G / 1e9, PLUTO_AU, 90560, -153.2928),
  dwarf('haumea', 'Haumea', '#d2d3d9', 1595, 4.006e21 * G / 1e9, 43.06029, 103208, 3.9154),
  dwarf('makemake', 'Makemake', '#c68c71', 1428, null, 45.57093, 112365, 22.8266),
  dwarf('eris', 'Eris', '#d4d8de', 2326, null, 67.93395, 204517, 15.771 * 24),
  small('vesta', 'Vesta', 'Planetka', '#b6a79b', 522.77, 17.2882844, 2.361366, 1325.39, 5.342128),
  small('pallas', 'Pallas', 'Planetka', '#9e9ead', 513, 13.63, 2.769559, 1683.5, 7.81322),
  small('eros', 'Eros', 'Planetka', '#c79e7b', 16.84, .0004463, 1.458244, 643.2, 5.27),
  small('bennu', 'Bennu', 'Planetka', '#817e7b', .48444, 4.8904e-9, 1.126391, 436.65, -4.296061),
  small('arrokoth', 'Arrokoth', 'Těleso Kuiperova pásu', '#b57258', 18.3, null, 44.05258, 106796, -15.92),
  small('halley', 'Halleyova kometa', 'Kometa', '#aaa6a1', 11, null, 17.92864, 27728, null),
  small('67p', '67P', 'Kometa', '#9b9391', 3.4, 6.622e-7, 3.462249, 2353.08, 12.7613),
]

// Zveřejňujeme jen teploty, u nichž lze stručně vymezit podmínky měření.
const conditions = {
  moon: { temp: 127, tempNote: 'Při plném osvitu', tilt: 6.68 },
  titan: { temp: -179, tempNote: 'Povrch' },
  triton: { temp: -235, tempNote: 'Povrch v roce 1989' },
  pluto: { tilt: 119.51 },
  ceres: { tilt: 4 },
  pallas: { tilt: 84 },
  bennu: { tilt: 178 },
  arrokoth: { tilt: 99 },
}

export const extras = objects.map(body => ({
  tilt: null, temp: null, tempNote: '', ...body, ...conditions[body.id],
  ...entries[body.id],
}))
