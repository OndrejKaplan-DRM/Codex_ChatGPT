import { chromium } from 'playwright-core'
import { readFileSync } from 'node:fs'
import { strict as assert } from 'node:assert'
import { bodies } from '../src/bodies.js'

const url=process.argv[2]
async function open(page) {
  if(url) return page.goto(url)
  // Load the exported bytes in an empty document without any network.
  await page.context().setOffline(true)
  await page.setContent(readFileSync('Orbita.html','utf8'))
}
const browser=await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium', args:['--enable-unsafe-swiftshader']})
try {
  const page=await browser.newPage({viewport:{width:1280,height:800},reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',m=>{console.error(m.message);errors.push(m.message)})
  page.on('requestfailed',r=>{if(r.failure()?.errorText!=='net::ERR_ABORTED')errors.push(r.url().slice(0,100))})
  page.setDefaultTimeout(7500)
  const click=name=>page.click('[data-action="'+name+'"]')
  const title=async name=>assert.equal(await page.locator('#copy h1').innerText(),name)
  const tab=name=>page.click('nav [data-tab="'+name+'"]')
  const gl=()=>page.waitForFunction(()=>!document.querySelector('.world canvas').hidden&&!document.querySelector('#scene').classList.contains('static')&&document.querySelector('.world img').hidden)
  await open(page)
  await title('Saturn')
  await gl()
  await click('moon-1')
  assert.equal(await page.locator('#modal h2').innerText(),'Titan')
  await page.keyboard.press('Escape')
  await click('sound')
  await page.waitForSelector('[data-action=sound][aria-pressed=true]')
  await click('sound')
  await click('about')
  await page.click('#modal [data-action=close]')
  await click('details')
  await click('parameters')
  assert.match(await page.locator('.parameters').innerText(),/116\s464/)
  await page.click('#drawer [data-action=close]')
  for(let i=0;i<9;i++){
    await page.click('.carousel [data-index="'+i+'"]')
    await title(bodies[i].name)
    await gl()
  }
  console.log('All 9 WebGL models, details, controls and moons OK')
  await click('in')
  await page.mouse.move(840,325)
  await page.mouse.down()
  await page.mouse.move(995,360,{steps:5})
  await page.mouse.up()
  await click('reset')
  assert.equal(await page.locator('#scene').evaluate(el=>el.classList.contains('magnified')),false)
  await click('tour')
  await click('pause')
  for(let i=0;i<9;i++){
    assert.equal(await page.locator('.story h2').innerText(),bodies[i].name)
    await click('forward')
  }
  await title('Neptun')
  await click('prev')
  await title('Uran')
  await click('tour')
  await click('stop')
  await click('prev')
  await title('Neptun')
  console.log('Guided tour, forward/back and reset OK')
  await tab('map')
  await page.click('.om-date')
  await page.fill('.om-picker input','2025-01-01T00:00')
  await page.click('.om-picker button[type=submit]')
  assert.match(await page.locator('.om-date').innerText(),/2025/)
  await page.click('.om-play')
  await page.waitForTimeout(300)
  await page.click('.om-play')
  await page.click('.om-scale button:last-child')
  await page.click('.om-scale button:first-child')
  await page.click('.om-body[aria-label$="Země"]')
  await title('Země')
  await tab('compare')
  await page.click('.cmp-swap')
  await page.locator('.cmp-pick').first().click()
  await page.locator('#cmp-list-0 button').nth(6).click()
  await page.locator('.cmp-stat').nth(2).click()
  await page.locator('.cmp-world').first().click()
  await title('Saturn')
  console.log('UTC picker, simulation, scale, comparison and both explorer links OK')
  for(const [width,height] of [[320,568],[390,844],[844,390],[768,1024],[1024,768],[1440,900]]){
    await page.setViewportSize({width,height})
    await page.waitForTimeout(160)
    const problems=await page.evaluate(()=>{
      const keys=['.tools','.actions','nav','.dock','.zoom','.hero','.brand','.carousel [aria-pressed=true]']
      const boxes=keys.map(k=>document.querySelector(k).getBoundingClientRect())
      const result=[]
      boxes.forEach((rect,i)=>{
        if(rect.top<-.5||rect.left<-.5||rect.right>innerWidth+.5||rect.bottom>innerHeight+.5)result.push(keys[i]+' clipped')
      })
      const overlap=(a,b)=>a.top<b.bottom && a.bottom>b.top && a.left<b.right && a.right>b.left
      if(overlap(boxes[1],boxes[3])) result.push('actions/dock overlap')
      if(overlap(boxes[2],boxes[0])) result.push('nav/tools overlap')
      if(overlap(boxes[6],boxes[2])) result.push('nav/brand overlap')
      return result
    })
    assert.deepEqual(problems,[],width+'px '+problems.join(', '))
  }
  await page.waitForFunction(()=>[...document.images].every(img=>!img.getAttribute('src')||img.naturalWidth>0))
  assert.deepEqual(errors,[])
  const fallback=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'})
  const disableGl=()=>{
    const get=HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext=function(type,...args){return type==='webgl2'?null:get.call(this,type,...args)}
  }
  if (url) await fallback.addInitScript(disableGl)
  else await fallback.evaluate(disableGl)
  await open(fallback)
  await fallback.waitForSelector('#scene.static img:visible')
  await fallback.click('.dock [data-action=prev]')
  await fallback.waitForFunction(()=>document.querySelector('.world img').naturalWidth===1360)
  console.log('Six responsive sizes and fallback OK')
}finally{await browser.close()}
