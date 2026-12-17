// Geometrized units c = Rs = 1 except fields explicitly in SI. Derivation in GRAVITY.md.
export const c = 299792458
export const Rs = 2 * 4.30e6 * 1.3271244e20 / c**2
export const clockUnit = Rs / c
export const startR = 12
export const stopR = 0.02
export const horizon = 0.64
export const criticalB = Math.sqrt(27) / 2
const energy = Math.sqrt(1 - 1/startR)
const logStart = Math.log(startR)
const logStop = Math.log(stopR)

// The playback devotes more time to the last few seconds of proper time.
export function radiusAt(progress) {
  return progress <= horizon
    ? Math.exp(logStart * (1-(progress/horizon)**2)**3)
    : Math.exp(logStop * ((progress-horizon)/(1-horizon))**2)
}
export function progressAt(r) {
  return r >= 1 ? horizon * Math.sqrt(Math.max(0,1-Math.cbrt(Math.log(r)/logStart)))
    : horizon + (1-horizon)*Math.sqrt(Math.log(r)/logStop)
}

export function observer(r, hover = false) {
  if (!(r > 0 && r <= startR+1e-8) || (hover && r <= 1)) throw new RangeError('Neplatná poloha pozorovatele.')
  r = Math.min(startR,r)
  const u = 1/r
  const f = (r - 1)/r
  const E = hover ? Math.sqrt(f) : energy
  const v = hover ? 0 : Math.sqrt(Math.max(0,u-1/startR))
  const lambda = Math.acos(Math.sqrt(r/startR))
  const tau = startR**1.5 * (lambda+Math.sin(2*lambda)/2)
  const k = Math.sqrt(startR-1)
  // 2 atanh(tan(lambda)/k), with 1 - tan²(lambda)/k² evaluated
  // algebraically. Direct atanh loses the last resolvable pulses near Rs.
  const t = r > 1 ? k*((startR+2)*lambda + startR*Math.sin(2*lambda)/2)
    + 2*Math.log1p(Math.tan(lambda)/k) - Math.log(f*startR/(startR-1)) : Infinity
  // Difference in retarded time for outward pulses at infinity (seconds).
  // An unrelated static emitter has no synchronized start pulse.
  const receive = hover ? null : r > 1 ?
    (t + startR-r + Math.log((startR-1)/(r-1)))*clockUnit : Infinity
  // Critical impact parameter in the instantaneous local sky. Branch changes
  // at the unstable circular null orbit, not at the event horizon.
  const a = criticalB*E*u, b = criticalB*v*u
  const angle = Math.asin(Math.min(1,a/Math.hypot(1,b)))
  const shadow = (r>=1.5 ? angle : Math.PI-angle) - Math.atan(b)
  return {
    r,E,v,shadow,
    proper:hover ? null : tau*clockUnit,
    receive,
    frequency:r>1 ? f/(E+v) : 0,
    tidal:2*c*c/(Rs*Rs*r**3), // longitudinal acceleration difference over two metres
    acceleration:hover ? c*c/(2*Rs*r*r*Math.sqrt(f)) : 0,
  }
}

export const PHI = 4*Math.PI
export const WIDTH = 768
export const HEIGHT = 193

// Tabulate null geodesics vs angle in their common plane. Samples crowd the
// critical cone quadratically. Row 0 has each ray's angle at infinity, rows
// 1..height hold u=1/r at equally spaced angles including the camera.
// A negative u after escape keeps the interpolated edge of the disk smooth.
export function trace(state, buffer, width=WIDTH, height=HEIGHT) {
  const {r,E,v,shadow} = state
  const delta = PHI/(height-1)
  for(let i=0;i<width;i++) {
    const s = 2*(i+.5)/width-1
    const theta = shadow + Math.sign(s)*s*s*(s<0 ? shadow : Math.PI-shadow)
    let u = 1/r
    let p = (E*Math.cos(theta)-v)*u/Math.sin(theta)
    let phiEnd = -1
    if (r<=1.5 && s<0) {
      // No line of sight to the external disk or sky on this side of
      // the cone (including negative Killing-energy rays inside Rs).
      buffer[i] = -1
      for(let j=1;j<=height;j++)buffer[width*j+i] = 2
      continue
    }
    const invB = (E-v*Math.cos(theta))*u/Math.sin(theta)
    const B2 = invB*invB
    buffer[width+i] = u
    for(let j=1;j<height;j++) {
      if(u>0 && u<100 && !(u>=2/3 && p>=0)) {
        const prev = u
        if(r<=1.5) {
          // Here escaping rays decrease u monotonically. Integrate their
          // first integral to avoid cancellation across the horizon.
          const steps = Math.max(1,Math.ceil(Math.sqrt(u)))
          const h = delta/steps
          for(let sub=0;sub<steps && u>0;sub++){
            const l1 = -Math.sqrt(Math.max(0,B2+u*u*(u-1)))
            const q2 = Math.max(0,u+.5*h*l1)
            const l2 = -Math.sqrt(Math.max(0,B2+q2*q2*(q2-1)))
            const q3 = Math.max(0,u+.5*h*l2)
            const l3 = -Math.sqrt(Math.max(0,B2+q3*q3*(q3-1)))
            const q4 = Math.max(0,u+h*l3)
            const l4 = -Math.sqrt(Math.max(0,B2+q4*q4*(q4-1)))
            const before = u
            u += h*(l1+2*l2+2*l3+l4)/6
            if (u<=0) phiEnd = delta*(j-1)+h*(sub+before/(before-u))
          }
        } else {
          // RK4 for the null Binet equation u'' = 3u²/2 − u, including turns.
          const k1 = u*(1.5*u-1)
          const q2 = Math.max(0,u+.5*delta*p)
          const p2 = p+.5*delta*k1
          const k2 = q2*(1.5*q2-1)
          const q3 = Math.max(0,u+.5*delta*p2)
          const p3 = p+.5*delta*k2
          const k3 = q3*(1.5*q3-1)
          const q4 = Math.max(0,u+delta*p3)
          const k4 = q4*(1.5*q4-1)
          u += delta*(p+2*p2+2*p3+p+delta*k3)/6
          p += delta*(k1+2*k2+2*k3+k4)/6
          if(u<=0) phiEnd = delta*(j-1+prev/(prev-u))
        }
      } else {
        const fill = u<=0 ? -1 : 2
        for(let k=j;k<height;k++) buffer[(k+1)*width+i] = fill
        break
      }
      buffer[(j+1)*width+i] = u
    }
    buffer[i] = phiEnd
  }
  return buffer
}
