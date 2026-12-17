import test from 'node:test'
import assert from 'node:assert/strict'
import { stars, constellations } from '../src/observatoryCatalog.js'
import { DAY, observer, obscuration, eclipseAfter, adjacentEclipse, eclipseFrame, shadowRoute } from '../src/observatoryPhysics.js'

const near = (x,y,eps) => assert.ok(Math.abs(x-y)<eps, x+' differs from '+y)
const site = n => {
  const {lat,lon} = shadowRoute(n)
  return observer(lat,lon)
}
const august=Date.UTC(2026,7,12)

test('Hipparcos identifiers, cutoff and complete original linework',()=>{
  assert.equal(stars.length,5041)
  assert.equal(new Set(stars.map(s=>s[4])).size,5041)
  assert.equal(stars.filter(s=>s[5]).length,215)
  assert.ok(stars.every(([ra,dec,v])=>0<=ra&&ra<360&&Math.abs(dec)<=90&&v<=6))
  assert.equal(constellations.length,23)
  for(const [,,,,lines] of constellations)for(const edge of lines)assert.ok(edge.flat().every(Number.isFinite))
})

test('Circular area, including internal tangency and both total and annular phases',()=>{
  assert.equal(obscuration(2,1,1),0)
  assert.equal(obscuration(0,1,1.1),1)
  assert.equal(obscuration(.5,1,.5),.25)
  near(obscuration(1,1,1),2/3-Math.sqrt(3)/(2*Math.PI),1e-10)
})

test('Prague loses the Sun before last contact. Burgos reaches totality.',()=>{
  const prague=eclipseAfter('sun',august,site(0))
  assert.equal(prague.kind,'partial')
  assert.ok(prague.contacts[1].alt>0&&prague.contacts[2].alt<0)
  near(eclipseFrame('sun',prague.peak,site(0)).covered,.863,.002)
  assert.equal(eclipseAfter('sun',august,site(700)).kind,'partial')
  assert.equal(eclipseAfter('sun',august,site(720)).kind,'total')
  const burgos=eclipseAfter('sun',august,site(1000))
  assert.equal(burgos.kind,'total')
  assert.equal(eclipseFrame('sun',burgos.peak,site(1000)).covered,1)
  near((burgos.contacts[3].at-burgos.contacts[1].at)/1000,107,2)
  const next=adjacentEclipse('sun',prague.peak,1,site(0))
  near(adjacentEclipse('sun',next.peak,-1,site(0)).peak,prague.peak,1000)
})

test('NASA GSFC central line, 12 August 2026 at 18:28 UT and 18:30 UT',()=>{
  for(const [minute,lat,lon,duration,alt,az] of [
    [28,43+22.3/60,-6-11.3/60,109.3,10,281],
    [30,41+49/60,-3-11.1/60,104.6,8,283],
  ]){
    const obs=observer(lat,lon)
    const {peak,contacts}=eclipseAfter('sun',august,obs)
    const frame=eclipseFrame('sun',peak,obs)
    near(peak,Date.UTC(2026,7,12,18,minute),15000)
    near((contacts[3].at-contacts[1].at)/1000,duration,4)
    near(frame.alt,alt,1)
    near(frame.az,az,1)
  }
})

test('Global lunar shadow, 28 August 2026, NASA catalogue 09709',()=>{
  const a=eclipseAfter('moon',august+16*DAY,site(0))
  assert.equal(a.kind,'partial')
  // NASA catalogues TD 04:14:04, delta T 75 s.
  near(a.peak,Date.UTC(2026,7,28,4,12,49),30000)
  near(eclipseFrame('moon',a.peak,site(0)).covered,a.coverage,.00001)
  assert.deepEqual(a.contacts.map(t=>t.code),['P1','U1','MAX','U4','P4'])
})
