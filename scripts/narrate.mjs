// Use the player's Czech tokenization for both synthesis and coverage checks.
import { tutorial, timeline } from '../src/cinemaScript.js'
import { episodes } from '../src/episodes.js'

const programmes = [tutorial, ...episodes].map(episode => ({
  id: episode.id,
  sentences: timeline(episode).chapters.flatMap(block => block.lines.map(line => line.text))
}))
console.log(JSON.stringify(programmes))
