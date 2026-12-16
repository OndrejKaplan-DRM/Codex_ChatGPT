import { chromium } from 'playwright-core'
import { writeFileSync } from 'node:fs'
import { bodies } from '../src/bodies.js'

const browser=await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium', args:['--enable-unsafe-swiftshader']})
try {
  const page=await browser.newPage()
  page.on('console',m=>{ if(m.type()!=='debug') console.log(m.text()) })
  await page.goto('http://localhost:3000/')
  await page.evaluate(async () => {
    const { glRenderer }=await import('/src/renderer.js')
    window.canvas=document.createElement('canvas')
    window.g=glRenderer(canvas)
  })
  for(const [i,body] of bodies.entries()) {
    if(process.argv.length>2 && !process.argv.includes(body.id)) continue
    for(const thumb of [false,true]) {
      const data=await page.evaluate(async ({i,thumb})=>{
        const textures=await g.load(i)
        canvas.width=thumb?640:i===6?2200:i===7?2500:1360
        canvas.height=thumb?640:i===7?2500:1360
        g.draw(i,textures,thumb?(i===6?144:i===0?241:275):i===6?480:560)
        const out=document.createElement('canvas')
        out.width=thumb?240:canvas.width
        out.height=thumb?240:canvas.height
        const ctx=out.getContext('2d')
        ctx.imageSmoothingQuality='high'
        ctx.drawImage(canvas,0,0,out.width,out.height)
        return out.toDataURL('image/webp',.94).split(',')[1]
      },{i,thumb})
      writeFileSync('public/'+(thumb?'thumbs':'stills')+'/'+body.id+'.webp',Buffer.from(data,'base64'))
    }
  }
} finally { await browser.close() }
