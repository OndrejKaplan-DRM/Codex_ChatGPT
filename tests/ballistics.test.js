import test from 'node:test'
import assert from 'node:assert/strict'
import {BENNU,solveJump} from '../src/ballistics.js'

test('Bennu, the same impulse can mean escape or a return',()=>{
  const a=solveJump(),b=solveJump({sign:-1})
  assert.equal(a.outcome,'escape')
  assert.equal(b.outcome,'impact')
  assert.ok(Math.abs(b.duration-2389.8335)<.001)
  assert.ok(Math.abs(b.finish.r-BENNU.radius)<1e-8)
  const left=solveJump({sign:-1,spin:false}), right=solveJump({spin:false})
  assert.equal(left.duration,right.duration)
  assert.equal(left.longitude,-right.longitude)
})
test('circular orbit, surface reference and orbital period',()=>{
  const r=BENNU.radius+10
  const speed=Math.sqrt(BENNU.mu/r)
  const a=solveJump({speed,height:10,angle:0,spin:false})
  assert.equal(a.outcome,'orbit')
  assert.ok(Math.abs(a.duration-2*Math.PI*r/speed)<1e-6)
  assert.ok(Math.abs(a.at(a.duration/2).x+r)<1e-6)
  const b=solveJump({sign:-1})
  assert.ok(Math.abs(Math.atan2(b.at(b.duration,true).y,b.at(b.duration,true).x)-b.longitude)<1e-9)
})
test('escape threshold and distance, both directions, all launch slopes',()=>{
  for(const sign of [-1,1])for(let angle=0;angle<=90;angle+=5){
    const base=solveJump({sign,angle})
    for(const delta of [-.0001,0,.0001]){
      const x=solveJump({sign,angle,speed:base.threshold+delta})
      assert.equal(x.outcome==='escape',delta>=0)
      assert.ok(Math.abs(x.at(x.duration).r-x.r0*8)<1e-5)
    }
  }
})
test('Kepler solution agrees with independent Cartesian RK4 integration',()=>{
  for (const sign of [-1,1])for(const speed of [.02,.08,.15,.3]){
    const a=solveJump({sign,speed})
    const t=Math.min(a.duration,6000),dt=t/2000
    let s=[a.r0,0,speed*.5,a.surface+sign*speed*Math.cos(Math.PI/6)]
    const deriv=([x,y,v,w])=>{const g=-BENNU.mu/Math.hypot(x,y)**3;return [v,w,g*x,g*y]}
    const add=(a,b,k)=>a.map((v,i)=>v+b[i]*k)
    for(let i=0;i<2000;i++){
      const k1=deriv(s),k2=deriv(add(s,k1,dt/2)),k3=deriv(add(s,k2,dt/2)),k4=deriv(add(s,k3,dt))
      s=s.map((v,j)=>v+dt*(k1[j]+2*k2[j]+2*k3[j]+k4[j])/6)
    }
    const p=a.at(t)
    assert.ok(Math.hypot(p.x-s[0],p.y-s[1])<.00001)
  }
})
