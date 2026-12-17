import test from 'node:test'
import assert from 'node:assert/strict'
import {
  observer, trace, radiusAt, progressAt, startR, stopR, horizon, Rs, clockUnit,
  WIDTH, HEIGHT,
} from '../src/blackHolePhysics.js'

const close=(a,b,tol=1e-8)=>assert.ok(Math.abs(a-b)<tol,`${a} vs ${b}, tolerance ${tol}`)

test('timeline is invertible and snaps exactly to the horizon',()=>{
  close(radiusAt(0),startR)
  assert.equal(radiusAt(horizon),1)
  close(radiusAt(1),stopR)
  for(const r of [12,7,3,1.5,1.01,1.00001,1,.999,.1,.02])close(radiusAt(progressAt(r)),r)
  for(let i=1;i<=10000;i++)assert.ok(radiusAt(i/10000)<radiusAt((i-1)/10000))
})

test('proper time increases through Rs and the outward pulse ceases to escape',()=>{
  close(Rs/1e6,12698.975327,.000001)
  assert.equal(observer(12).proper,0)
  assert.equal(observer(12).receive,0)
  close(observer(1).proper,2736.94189,.00001)
  close(observer(.02).proper-observer(1).proper,28.89888,.00001)
  for(const r of [1,.5,.02]){
    const s=observer(r)
    assert.equal(s.frequency,0)
    assert.equal(s.receive,Infinity)
    assert.throws(()=>observer(r,true),RangeError)
  }
  for(const r of [0,-1,12.001,Infinity,NaN])assert.throws(()=>observer(r),RangeError)
  let proper=-1,receive=-1
  for(const r of [12,9,3,1.5,1.1,1.01,1.0001,1.000001,1.00000001,1+Number.EPSILON]){
    const s=observer(r)
    assert.ok(s.proper>proper && s.receive>receive && Number.isFinite(s.receive))
    proper=s.proper
    receive=s.receive
  }
})

test('frequency shift from independent pulse timing and the hovering observer',()=>{
  for(const r of [11,5,3,1.5,1.1,1.01,1.001]){
    const a=observer(r+1e-6),b=observer(r-1e-6)
    const s=observer(r),h=observer(r,true)
    close((b.proper-a.proper)/(b.receive-a.receive),s.frequency,1e-7)
    close((b.proper-a.proper)/clockUnit*s.v,2e-6,1e-12)
    close(h.frequency,Math.sqrt(1-1/r))
    assert.ok(s.frequency<h.frequency)
    assert.equal(s.acceleration,0)
    close(s.tidal/observer(r/2).tidal,1/8)
  }
  const attempt=observer(radiusAt(.565))
  assert.ok(attempt.frequency>.01 && attempt.frequency<.02)
  assert.ok(observer(attempt.r,true).frequency>.16)
  assert.ok(observer(1.001,true).acceleration>observer(1.1,true).acceleration)
})

test('Synge static cone, falling cone and change of branch at the photon sphere',()=>{
  for(const r of [12,6,2,1.51,1.49,1.1,1.01]){
    const h=observer(r,true),s=observer(r)
    close(Math.sin(h.shadow)**2,27*(r-1)/(4*r**3))
    assert.equal(h.shadow>Math.PI/2,r<1.5)
    // Local aberration applied to the static view.
    const beta=s.v/s.E
    close(Math.cos(s.shadow),(Math.cos(h.shadow)+beta)/(1+beta*Math.cos(h.shadow)))
  }
  close(observer(1.5,true).shadow,Math.PI/2,1e-7)
  const crossing=observer(1)
  close(crossing.shadow,2*Math.atan(2/(Math.sqrt(27)*crossing.E)))
})

test('outgoing sky rays agree with separate midpoint quadrature of the first integral',()=>{
  const data=new Float32Array(WIDTH*(HEIGHT+1))
  for(const r of [12,1.5,1,.75,.1,.02]){
    const s=observer(r)
    trace(s,data)
    assert.ok(data.every(Number.isFinite))
    assert.equal(data[0],-1)
    for(const i of [500,600,690]){
      const l=2*(i+.5)/WIDTH-1
      const angle=s.shadow+l*l*(Math.PI-s.shadow)
      if(s.E*Math.cos(angle)>=s.v)continue // Only monotonic paths.
      const invB=(s.E-s.v*Math.cos(angle))/(r*Math.sin(angle))
      let phi=0
      const du=1/(20000*r)
      for(let j=0;j<20000;j++){
        const u=(j+.5)*du
        phi+=du/Math.sqrt(invB**2+u*u*(u-1))
      }
      close(data[i],phi,1e-5)
    }
  }
})

test('both clocks match independent quadrature of the radial equations of motion',()=>{
  // z = sqrt(startR-r) removes the integrable singularity at release.
  const E=Math.sqrt(1-1/startR)
  for(const end of [11,3,1.5,radiusAt(.565),1.01,1,.1,.02]){
    const steps=65536
    const dz=Math.sqrt(startR-end)/steps
    let proper=0,receive=0
    for(let i=0;i<=steps;i++){
      const z=dz*i, r=startR-z*z
      const w=(i===0||i===steps)?1:i%2?4:2
      const dTau=2*Math.sqrt(startR*r)
      proper+=dTau*w
      if(end>1)receive+=(E*dTau+2*z)/(1-1/r)*w
    }
    const s=observer(end)
    close(s.proper,proper*dz/3*clockUnit,1e-8)
    if(end>1)close(s.receive,receive*dz/3*clockUnit,.0001)
  }
  const r=radiusAt(.565)
  close(observer(r).frequency*100,1.386,.0005)
  close(observer(r,true).frequency*100,16.229,.0005)
})

test('bending past a radial turning point agrees with two independent integrals',()=>{
  const data=new Float32Array(WIDTH*(HEIGHT+1))
  for(const r of [12,8,4,2]){
    const s=observer(r)
    trace(s,data)
    for(const i of [402,450,480,500]){
      const l=2*(i+.5)/WIDTH-1
      const theta=s.shadow+l*l*(Math.PI-s.shadow)
      assert.ok(s.E*Math.cos(theta)>s.v)
      const invB=(s.E-s.v*Math.cos(theta))/(r*Math.sin(theta))
      // Locate the outer turning point in u=1/r without the renderer's RK4.
      let lo=1/r, hi=2/3
      for(let j=0;j<54;j++){
        const u=(lo+hi)/2
        if(invB**2+u**2*(u-1)>0)lo=u
        else hi=u
      }
      const turn=(lo+hi)/2
      // u = turn-z² and factoring out (turn-u) make the integrand regular.
      function arc(from){
        const dz=Math.sqrt(turn-from)/8000
        let phi=0
        for(let j=0;j<8000;j++){
          const u=turn-(dz*(j+.5))**2
          phi+=2*dz/Math.sqrt(turn+u-(turn**2+turn*u+u**2))
        }
        return phi
      }
      close(data[i],arc(1/r)+arc(0),1e-5)
    }
  }
})
