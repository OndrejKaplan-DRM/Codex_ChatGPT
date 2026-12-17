import { test } from 'node:test'
import { Equator, Horizon, Observer } from 'astronomy-engine'
import assert from 'node:assert/strict'
import { stations, localSky, daylight, jump, RAD, marsSatellite } from '../src/terrainPhysics.js'
import { phobos, deimos } from '../src/terrainMoons.js'

test('13 stations: horizon crossings, zenith, direction of sunrise and orthonormal local frame',()=>{
  let count=0
  for(const [id,body] of Object.entries(stations)){
    for(const i in body.sites){
      count++
      const {first,start,sunrise,noon,sunset,end,last}=daylight(id,i)
      assert.ok(first<start&&start<sunrise&&sunrise<noon&&noon<sunset&&sunset<end&&end<last)
      const get=t=>localSky(id,i,t)
      assert.ok(Math.abs(get(start).sun.alt)<1e-6&&Math.abs(get(end).sun.alt)<1e-6)
      const h=id==='earth'?9:id==='mars'?5:15
      for(const t of [sunrise,sunset])assert.ok(Math.abs(get(t).sun.alt/RAD-h)<.0001)
      assert.ok(get(first).sun.alt<0&&get(last).sun.alt<0)
      const sign=id==='venus'?-1:1
      assert.ok(get(start).sun.az*sign>0&&get(end).sun.az*sign<0)
      assert.ok(get(noon).sun.alt>get(sunset).sun.alt&&get(noon).sun.alt>get(sunrise).sun.alt)
      const {basis}=get(noon)
      for(let j=0;j<3;j++){
        assert.ok(Math.abs(Math.hypot(...basis[j])-1)<1e-9)
        assert.ok(Math.abs(basis[j].reduce((sum,x,k)=>sum+x*basis[(j+1)%3][k],0))<1e-9)
      }
      if(id==='mars')assert.ok(get(first).companions.length===2&&get(last).companions.length===2)
    }
  }
  assert.equal(count,13)
})

test('apparent discs, near and far sides of the Moon',()=>{
  const earth=localSky('earth',0,Date.UTC(2026,3,23))
  assert.ok(earth.sun.diam>.52&&earth.sun.diam<.55)
  assert.ok(earth.companions[0].diam>.48&&earth.companions[0].diam<.58)
  for(const i of [0,2]){
    const {first,last}=daylight('moon',i)
    for(let k=0;k<=60;k++){
      const body=localSky('moon',i,first+(last-first)*k/60).companions[0]
      assert.ok(body.diam>1.7&&body.diam<2.1)
      assert.ok((i===0?1:-1)*body.alt>45*RAD)
    }
  }
})

test('withheld JPL Horizons states at 00:10 TDB, 20 April 2026',()=>{
  const t=Date.UTC(2026,3,20,0,10)-69184
  for(const [data,ref,error] of [
    [phobos,[-8442.264842942423,-2136.660189838368,3566.677804745001],.16],
    [deimos,[-21397.57971483971,-5880.070971702056,7599.786976980989],.002]
  ]){
    const v=marsSatellite(data,t)
    assert.ok(Math.hypot(...v.map((q,i)=>q-ref[i]))<error)
    assert.equal(marsSatellite(data,t-601000),null)
    assert.equal(marsSatellite(data,t+6*86400000),null)
  }
})

test('the same vertical impulse on all five worlds',()=>{
  for(const {gravity:g} of Object.values(stations)){
    assert.equal(jump(0,g),0)
    assert.ok(Math.abs(jump(3.2/g,g)-5.12/g)<1e-9)
    assert.ok(jump(6.4/g,g)<1e-9)
    assert.equal(jump(6.5/g,g),0)
  }
})

// Compare the geometric, spherical-site vector path with the public
// topocentric observer path of the same engine, without atmospheric refraction.
test('day and night Sun and Moon checks against Equator + Horizon at all Earth sites',()=>{
  for (const [site,[,lat,lon]] of stations.earth.sites.entries()){
    const observer=new Observer(lat,lon,0)
    const {noon,last}=daylight('earth',site)
    for (const t of [noon,last]){
      const date=new Date(t)
      const {sun,companions}=localSky('earth',site,t)
      for (const [id,body] of [['Sun',sun],['Moon',companions[0]]]){
        const eq=Equator(id,date,observer,true,false)
        const hor=Horizon(date,observer,eq.ra,eq.dec)
        const az=(body.az/RAD+360)%360
        assert.ok(Math.abs(az-hor.azimuth)<.005)
        assert.ok(Math.abs(body.alt/RAD-hor.altitude)<.001)
      }
    }
  }
})

test('Mars moon interpolation at the largest sampled residuals in MAR099',()=>{
  // Original ten-minute indices, UTC approximated as TDB minus 69.184 s.
  const start=Date.UTC(2026,3,20)-69184
  for (const [samples,index,reference,metres] of [
    [phobos,749,[2360.736020080898,-7256.104331670568,-5199.060319110977],154.4],
    [deimos,847,[10884.47400202896,20164.92684058901,4999.859294680362],2],
  ]){
    assert.equal(samples.length,433*6)
    const v=marsSatellite(samples,start+index*600000)
    assert.ok(1000*Math.hypot(...v.map((q,i)=>q-reference[i]))<metres)
    for(const i of [0,432])assert.deepEqual(marsSatellite(samples,start+i*1200000),samples.slice(i*6,i*6+3))
  }
})
