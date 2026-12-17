import { planets } from './storiesPlanets.js'
import { giants } from './storiesGiants.js'
import { detours } from './storiesDetours.js'
import { routes, cases, explanations } from './storiesRoutes.js'
import { hooks } from './storiesHooks.js'

export { sources } from './storiesSources.js'

const scenes = new Map([...planets, ...giants, ...detours].map(([id, body, visual, title, caption, speech, refs]) =>
  [id, { id, body, visual, title, caption, speech, sources: refs.split(' ') }]))

// Each hook connects a particular opening scene to a particular ending.
// Preserve that pair when varying the other eight stops and three detours.
const opening = ['s1','m3','v4','e1','r2','m1','m4','j1','e2','r1']
const stops = [
  'a1 a3 a8 a7 a2 a4 a6 a5',
  'a5 a2 a4 a3 a6 a1 a7 a8',
  'a6 a7 a4 a5 a8 a1 a3 a2',
  'a3 a5 a1 a4 a2 a6 a8 a7',
  'a6 a4 a1 a8 a2 a3 a5 a7',
  'a2 a1 a3 a5 a8 a7 a4 a6',
  'a4 a2 a5 a6 a7 a3 a1 a8',
  'a6 a8 a3 a1 a4 a7 a5 a2',
  'a5 a6 a7 a2 a3 a4 a8 a1',
  'a8 a1 a3 a7 a4 a6 a2 a5',
]
// Eight two-way choices. Distinct masks differ in at least four positions
// before accounting for a scene reserved for the finale.
const masks = [0x00,0x55,0x33,0x66,0x0f,0x5a,0x3c,0x69,0xff,0xaa]

function createEpisode(index) {
  const route = index % routes.length
  const mission = (Math.floor(index / routes.length) + route) % cases.length
  const [audience, trail, path, intro] = routes[route]
  const [final, name, questionAtEnd, closing, question, answers, correct] = cases[mission]
  const [title, blurb] = hooks[route][mission]
  const anchor = route === 8 && mission === 0 ? 'e3' : opening[route]
  const choices = path.split(' ').filter(token => token[0] !== anchor[0])
  const mask = masks[mission] ^ ((route * 53) & 255)
  const ids = [anchor, ...choices.map(([prefix, first, second], i) => {
    const variants = [prefix + first, prefix + second].filter(id => id !== final)
    return variants[(mask >> i) & 1] ?? variants[0]
  })]
  const extras = stops[route].split(' ').filter(id => id !== final)
  for (const [i, position] of [2, 6, 10].entries()) ids.splice(position, 0, extras[(mission + 3 * i) % extras.length])
  ids.push(final)
  const chapters = ids.map(id => ({ ...scenes.get(id) }))
  const first = chapters[0], last = chapters.at(-1)
  first.speech = intro + ' ' + blurb + ' ' + first.speech
  first.sources = [...new Set([...first.sources, ...last.sources])]
  last.title = name
  last.speech = 'Vrátíme se k naší záhadě. ' + questionAtEnd + ' ' + last.speech + ' ' + closing
  last.quiz = { question, answers, correct, explanation: explanations[final] }
  return {
    id: String(index + 1).padStart(3, '0'), title, blurb, audience, trail,
    cover: final.startsWith('a') ? first.body : last.body, chapters,
  }
}

export const episodes = Array.from({ length: routes.length * cases.length }, (_, i) => createEpisode(i))
