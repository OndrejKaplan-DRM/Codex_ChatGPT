import { strict as assert } from 'node:assert'
import { readdirSync, statSync } from 'node:fs'
import { test } from 'node:test'
import { tutorial, timeline } from '../src/cinemaScript.js'
import { episodes } from '../src/episodes.js'
import { audioCues } from '../src/cinemaVoice.js'
import { voiceIndex } from '../src/voiceIndex.js'
import { worlds, byId } from '../src/worlds.js'

test('Czech recordings cover every cue and have no orphan files',()=>{
  const keys=new Set()
  for (const e of [tutorial,...episodes]) {
    const track=timeline(e,audioCues)
    assert.ok(e===tutorial ? track.total>182&&track.total<184 : track.total>600&&track.total<900,e.id)
    for (const block of track.chapters) {
      assert.ok(byId[block.chapter.body],block.chapter.body)
      for (const line of block.lines) {
        assert.ok(Object.hasOwn(voiceIndex,line.text),line.text)
        keys.add(line.text)
      }
    }
  }
  assert.equal(keys.size,722)
  assert.equal(keys.size,Object.keys(voiceIndex).length)
  const files=Object.values(voiceIndex)
  assert.deepEqual(files.sort(),readdirSync('public/voice').sort())
  for(const name of files)assert.ok(statSync('public/voice/'+name).size>1000,name)
})
test('All 42 atlas entries have a render and legible data',()=>{
  assert.equal(worlds.length,42)
  for(const [i,b] of worlds.entries()){
    assert.equal(b,byId[b.id])
    assert.ok(b.description?.length&&b.facts.length>=2,b.id)
    assert.ok(Number.isFinite(b.diameter)&&b.diameter>0,b.id)
    if(i>8)assert.ok(b.url.startsWith('https://'),b.id)
    for (const dir of ['stills','thumbs'])assert.ok(statSync('public/'+dir+'/'+b.id+'.webp').size>100,b.id)
  }
})
