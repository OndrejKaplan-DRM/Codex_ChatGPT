import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { episodes, sources } from '../src/episodes.js'
import { timeline } from '../src/cinemaScript.js'

const unique = items => new Set(items).size
const scenes = episodes.map(e => e.chapters.map(c => c.id))
const visual = {
  world: null, map: null, stars: ['earth'], surface: ['earth','moon','mercury','venus','mars'],
  inside: ['sun','mars','earth','uranus','jupiter'], jump: ['bennu'], solar: ['sun'], blackhole: ['sun'],
}
test('Výpravy 001–100 mají vlastní úvod, název a různé sady kapitol', () => {
  assert.equal(episodes.length,100)
  for(const key of ['title','blurb'])assert.equal(unique(episodes.map(e=>e[key])),100)
  assert.equal(unique(scenes.flat()),44)
  assert.equal(unique(scenes.map(ids=>[...ids].sort().join(','))),100)
  const overlap = scenes.flatMap((ids,i) => scenes.slice(i+1).map(other => ids.filter(id=>other.includes(id)).length))
  const fraction = overlap.reduce((sum,n)=>sum+n,0)/(overlap.length*13)
  assert.ok(fraction>.30 && fraction<.36)
  assert.ok(Math.max(...overlap)<=10)
  for(const [i,e] of episodes.entries()) {
    assert.equal(e.id,String(i+1).padStart(3,'0'))
    assert.ok(['Rodiny','Objevitelé','Znalci'].includes(e.audience))
    assert.ok(e.chapters[0].speech.includes(e.blurb))
    assert.equal(e.chapters.length,13)
    assert.equal(unique(scenes[i]),13)
    for(const planet of 'smverjtun')assert.ok(scenes[i].some(id=>id.startsWith(planet)))
    const {answers,correct,explanation}=e.chapters.at(-1).quiz
    assert.ok(answers[correct] && explanation && unique(answers)===3)
  }
})
test('Každá kapitola má doložené prameny a dostupný obraz', () => {
  const cited=new Set()
  for(const e of episodes) {
    assert.ok(existsSync(new URL('../public/thumbs/'+e.cover+'.webp',import.meta.url)))
    for(const c of e.chapters) {
      assert.ok(c.title && c.caption && c.speech && c.sources.length)
      assert.ok(Object.hasOwn(visual,c.visual))
      if(visual[c.visual])assert.ok(visual[c.visual].includes(c.body))
      assert.ok(existsSync(new URL('../public/stills/'+c.body+'.webp',import.meta.url)))
      for(const id of c.sources) {
        cited.add(id)
        assert.ok(sources[id]?.title)
        assert.ok(['science.nasa.gov','ssd.jpl.nasa.gov','ssd-api.jpl.nasa.gov','www.ox.ac.uk'].includes(new URL(sources[id].url).hostname))
      }
    }
  }
  assert.deepEqual(cited,new Set(Object.keys(sources)))
})
test('Časová osa dává při základním tempu 10–15 minut a zachová celý výklad', () => {
  for(const e of episodes) {
    const {total,chapters}=timeline(e)
    assert.ok(total>=600 && total<=900,e.id)
    for(const {lines,chapter} of chapters) {
      assert.equal(lines.map(line=>line.text).join(' '),chapter.speech.replace(/\s+/gu,' ').trim())
      assert.ok(lines.every(line=>line.text.length<=142 && line.duration>0))
    }
  }
})
