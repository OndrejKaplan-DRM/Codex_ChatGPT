import { strict as assert } from 'node:assert'
import { readFile,writeFile } from 'node:fs/promises'
import vm from 'node:vm'
import { standalone } from './build.mjs'

const html = await standalone()
assert.equal(html,await readFile(new URL('../Slunecni-soustava.html',import.meta.url),'utf8'),'Rebuild the offline edition')
assert(!html.match(/<script [^>]*src=|<link [^>]*stylesheet|url\(["']?(https?:|nunito)/))
new vm.Script(html.split('<script>')[1].split('</script>')[0])
const realm = {}
for (const name of ['worlds','art','landscape']) vm.runInNewContext(await readFile(new URL(name+'.js',import.meta.url),'utf8'),realm)
const {worlds, Art, Scene} = vm.runInNewContext('({worlds, Art, Scene})',realm)
assert.equal(worlds.length,9)
const unique = new Set()
for (const [i,w] of worlds.entries()) {
  assert.equal(w.facts.length,3)
  assert.equal(w.riddles.length,2)
  assert(w.facts.every(s=>s.length>10))
  const svg=Art.world(i)
  assert(!/NaN|undefined/.test(svg))
  for (const [,id] of svg.matchAll(/id="([^"]+)"/g)) {
    assert(!unique.has(id))
    unique.add(id)
  }
  for(const [,ref] of svg.matchAll(/url\(#([^)]+)\)/g)) assert(svg.includes('id="'+ref+'"'),ref)
}
assert.equal(new Set(worlds.flatMap(w=>w.riddles)).size,18)
for (const [,id] of html.matchAll(/icon\('([a-z]+)'\)/g)) assert(Scene.icon(id))
console.log('PASS • standalone, 9 worlds, 27 facts, 18 clues, SVG resources')

// Optional self-running browser checks. Use srcdoc to test the packaged code
// without HTTP. Isolate preferences so that no child loses a sticker during QA.
async function suite() {
  const iframe = document.querySelector('iframe')
  const log = line => document.querySelector('pre').textContent += line+'\n'
  const check=(ok,name)=>{if(!ok) throw new Error(name)}
  const frame=iframe.contentWindow
  const get=selector=>iframe.contentDocument.querySelector(selector)
  const all=selector=>[...iframe.contentDocument.querySelectorAll(selector)]
  const mode=()=>get('#game').dataset.mode
  const tap=sel=>{const node=get(sel);check(node,'Missing '+sel);node.click()}
  const wait=ms=>new Promise(r=>setTimeout(r,ms))
  const until=async fn=>{for(let n=0;n<100;n++){if(fn())return;await wait(60)}throw new Error('Timed out: '+fn)}
  const sizes=[[1366,768],[640,360],[812,375],[568,320],[1180,800],[1024,740],[768,1024],[320,568],[360,740],[420,915],[1024,1024],[1366,936],[412,892],[390,844]]
  const errors=new Set()
  async function layout() {
    for(const [w,h] of sizes) {
      iframe.width=w
      iframe.height=h
      await new Promise(requestAnimationFrame)
      for (const el of all('#game button,#game .label,h1,.story,.option,#fact,.planet .body-art')) {
        const r=el.getBoundingClientRect()
        if(!r.width || !r.height) continue
        const msg=mode()+' '+w+' '+(el.getAttribute('aria-label')||el.className)
        if(r.left<-.6 || r.top<-.6 || r.right>w+.6 || r.bottom>h+.6) errors.add('Clip '+msg)
        const button=el.closest('button')
        if(!button || mode()==='orbit') continue
        const target=iframe.contentDocument.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')
        if(target!==button) errors.add('Hit '+msg+' -> '+target?.className)
      }
    }
    log('Layout '+mode()+' × '+sizes.length)
  }
  try {
    frame.addEventListener('error',e=>errors.add(e.message))
    await iframe.contentDocument.fonts.ready
    check(all('.planet').length===9,'Map')
    tap('#settings')
    if(get('[data-act=motion]').getAttribute('aria-checked')==='true') tap('[data-act=motion]')
    tap('[data-act=close]')
    await wait(100)
    // The test runner supplies browser audio without using an output device.
    const cues=['tap','turn','miss','zoom','page','star','win',...Array.from({length:9},(_,i)=>i)]
    const peaks=[]
    for(const cue of cues) {
      const ctx=new OfflineAudioContext(1,32000,24000)
      const fakeWindow={AudioContext:class {constructor(){return ctx}}}
      const effects=soundEngine(fakeWindow,{hidden:false,addEventListener(){}})
      effects.config(true,false)
      effects.unlock()
      if (typeof cue==='number') effects.fx('world',cue)
      else effects.fx(cue)
      const wave=(await ctx.startRendering()).getChannelData(0)
      const peak=wave.reduce((v,s)=>Math.max(v,Math.abs(s)),0)
      check(peak>.005 && peak<.99,'Bad audio level for '+cue)
      peaks.push(peak)
    }
    log('PASS • '+peaks.length+' sound effects, peaks '+Math.min(...peaks).toFixed(3)+'–'+Math.max(...peaks).toFixed(3))
    await layout()
    tap('.ship')
    check(mode()==='orbit' && all('.satellite').length===9,'Orbit')
    tap('[data-act=pause]')
    tap('[data-act=pause]')
    tap('.satellite.at-3')
    tap('.back-ship')
    tap('[data-act=home]')
    for(let i=0;i<9;i++){
      tap('.planet.at-'+i)
      check(mode()==='reader','Visit '+i)
      const facts = new Set()
      for(let j=0;j<3;j++) {
        facts.add(get('#fact').textContent)
        tap('.story .pill')
        if(i===8 && j===0) await layout()
      }
      check(facts.size===3,'Facts '+i)
      tap('[data-act=home]')
    }
    check(all('.collected').length===9,'Collection')
    log('PASS • 27 stories, visits, orbits')
    tap('.score')
    await layout()
    tap('[data-act=home]')
    tap('.modes .quiz')
    await layout()
    tap('.modes .memory')
    check(all('.card').length===6,'Easy deck')
    await layout()
    tap('.card')
    tap('.card')
    check(all('.up').length===1,'Double click protection')
    tap('#settings')
    tap('[data-act=hard]')
    tap('[data-act=close]')
    check(all('.card').length===12 && !get('.up'),'Hard deck')
    await layout()
    const cards=all('.card')
    const picture=card=>card.querySelector('.front').className
    const diff=cards.find(card=>picture(card)!==picture(cards[0]))
    cards[0].click();diff.click()
    cards.find(c=>c!==diff && c!==cards[0]).click()
    check(all('.up').length===2,'Third tap must be ignored')
    await until(()=>!get('.up'))
    for(const face of new Set(cards.map(picture))){
      const pair=cards.filter(c=>picture(c)===face)
      check(pair.length===2,'Pair')
      pair.forEach(c=>c.click())
      await until(()=>pair[1].classList.contains('paired'))
    }
    await until(()=>mode()==='finish')
    await layout()
    log('PASS • matching, wrong pair, win')
    tap('[data-act=memory]')
    tap('.modes .quiz')
    await layout()
    for(let j=0;j<5;j++) {
      const current=get('.sample')
      const target=current.classList[1]
      get('.option:not(.'+target+')').click()
      check(!current.classList.contains('concealed'),'Hint')
      tap('.option.'+target)
      check(get('.correct'),'Correct choice')
      await until(()=>get('.sample')!==current)
    }
    check(mode()==='finish','Quiz win')
    log('PASS • five questions with wrong and right answers')
    tap('[data-act=home]')
    tap('.modes .quiz')
    tap('.sample')
    tap('.option.'+get('.sample').classList[1])
    tap('.modes .memory')
    await wait(1700)
    check(mode()==='memory' && all('.card').length===12,'Late callback')
    tap('[data-act=home]')
    log('PASS • switching during intermission')
    if(errors.size) throw new Error([...errors].join('\n'))
    log('PASS ALL')
  }catch(e){ log('FAIL '+e.message+'\n'+e.stack) }
}
if(process.argv[2]) {
  const test = html.replaceAll('localStorage','testStorage').replace('<script>','<script>const testStorage={getItem:()=>null,setItem:()=>{}};')
  const engine=await readFile(new URL('audio.js',import.meta.url),'utf8')
  const escaped=test.replaceAll('&','&amp;').replaceAll('"','&quot;')
  await writeFile(process.argv[2],`<!doctype html><meta charset="utf-8"><title>Orbita • QA</title><style>body{margin:0}pre{float:left;max-width:60vw;white-space:pre-wrap}iframe{transform-origin:top left;transform:scale(.38);position:fixed;left:60vw;top:0;border:none}</style><pre>Running…\n</pre><iframe title="Game" width="390" height="844" srcdoc="${escaped}"></iframe><script>function soundEngine(window,document){${engine}\nreturn Sound}\nwindow.onload=${suite.toString()}</script>`)
}
