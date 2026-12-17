import { bodies } from './bodies.js'
import { extras } from './extras.js'

export const worlds = [
  ...bodies.map((world, index)=>({
    ...world, parent:index?'sun':null, group:index?'planet':'star',
    color:['#ffaf50','#beb9b4','#f2ca89','#76b9ff','#eb8658','#e6b896','#e3c696','#7ed5df','#729aff'][index]
  })),
  ...extras
]
export const byId = Object.fromEntries(worlds.map(b=>[b.id,b]))
export const indexOf = id=>worlds.findIndex(b=>b.id===id)
export function getDiameterPixels(index) {
  return index===6 ? 960 : 1120
}
