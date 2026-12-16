// JPL, Approximate Positions of the Planets, Table 1 (1800–2050).
// Columns: a [au], e, I, L, longitude of perihelion, node [degrees].
// The second row for each planet gives the rates per Julian century.
const elements = {
  mercury: [
    [0.38709927, 0.20563593, 7.00497902, 252.25032350, 77.45779628, 48.33076593],
    [0.00000037, 0.00001906, -0.00594749, 149472.67411175, 0.16047689, -0.12534081],
  ],
  venus: [
    [0.72333566, 0.00677672, 3.39467605, 181.97909950, 131.60246718, 76.67984255],
    [0.00000390, -0.00004107, -0.00078890, 58517.81538729, 0.00268329, -0.27769418],
  ],
  earth: [ // Earth–Moon barycentre
    [1.00000261, 0.01671123, -0.00001531, 100.46457166, 102.93768193, 0],
    [0.00000562, -0.00004392, -0.01294668, 35999.37244981, 0.32327364, 0],
  ],
  mars: [
    [1.52371034, 0.09339410, 1.84969142, -4.55343205, -23.94362959, 49.55953891],
    [0.00001847, 0.00007882, -0.00813131, 19140.30268499, 0.44441088, -0.29257343],
  ],
  jupiter: [
    [5.20288700, 0.04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909],
    [-0.00011607, -0.00013253, -0.00183714, 3034.74612775, 0.21252668, 0.20469106],
  ],
  saturn: [
    [9.53667594, 0.05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448],
    [-0.00125060, -0.00050991, 0.00193609, 1222.49362201, -0.41897216, -0.28867794],
  ],
  uranus: [
    [19.18916464, 0.04725744, 0.77263783, 313.23810451, 170.95427630, 74.01692503],
    [-0.00196176, -0.00004397, -0.00242939, 428.48202785, 0.40805281, 0.04240589],
  ],
  neptune: [
    [30.06992276, 0.00859048, 1.77004347, -55.12002969, 44.96476227, 131.78422574],
    [0.00026291, 0.00005105, 0.00035372, 218.45945325, -0.32241464, -0.00508664],
  ],
}

const DEG = Math.PI / 180
const J2000 = Date.UTC(2000, 0, 1, 12)
const CENTURY = 36525 * 86400000

// UTC dates when the new TAI−UTC offsets came into effect.
const leapSeconds = [
  '1972-07', '1973-01', '1974-01', '1975-01', '1976-01', '1977-01', '1978-01',
  '1979-01', '1980-01', '1981-07', '1982-07', '1983-07', '1985-07', '1988-01',
  '1990-01', '1991-01', '1992-07', '1993-07', '1994-07', '1996-01', '1997-07',
  '1999-01', '2006-01', '2009-01', '2012-07', '2015-07', '2017-01',
].map(month => Date.parse(month + '-01T00:00:00Z'))

// Before modern UTC, approximate TT−UT using Espenak & Meeus (NASA).
function deltaT(year) {
  if (year < 1860) {
    const t = year - 1800
    return 13.72 - 0.332447*t + 0.0068612*t**2 + 0.0041116*t**3
      - 0.00037436*t**4 + 0.0000121272*t**5 - 0.0000001699*t**6 + 0.000000000875*t**7
  }
  if (year < 1900) {
    const t = year - 1860
    return 7.62 + 0.5737*t - 0.251754*t**2 + 0.01680668*t**3 - 0.0004473624*t**4 + t**5/233174
  }
  if (year < 1920) {
    const t = year - 1900
    return -2.79 + 1.494119*t - 0.0598939*t**2 + 0.0061966*t**3 - 0.000197*t**4
  }
  if (year < 1941) {
    const t = year - 1920
    return 21.20 + 0.84493*t - 0.076100*t**2 + 0.0020936*t**3
  }
  if (year < 1961) {
    const t = year - 1950
    return 29.07 + 0.407*t - t**2/233 + t**3/2547
  }
  const t = year - 1975
  return 45.45 + 1.067*t - t**2/260 - t**3/718
}

function centuries(date) {
  const ms = date instanceof Date ? date.getTime() : date
  if (!Number.isFinite(ms)) throw new TypeError('Expected Date or Unix milliseconds')
  let correction
  if (ms >= Date.UTC(1972, 0)) {
    let n = leapSeconds.length
    while (n > 0 && ms < leapSeconds[n - 1]) n--
    correction = 32.184 + 10 + n
  } else {
    const year = new Date(ms).getUTCFullYear()
    const start = Date.UTC(year, 0)
    correction = deltaT(year + (ms - start) / (Date.UTC(year + 1, 0) - start))
  }
  return (ms - J2000 + correction * 1000) / CENTURY
}

function ellipse(id, date) {
  if (!Object.hasOwn(elements, id)) throw new RangeError('Unknown planet: ' + id)
  const t = centuries(date)
  const [base, rates] = elements[id]
  const [a, e, inc, L, peri, node] = base.map((value, i) => value + t * rates[i])
  const w = (peri - node) * DEG
  const cw = Math.cos(w), sw = Math.sin(w)
  const cn = Math.cos(node * DEG), sn = Math.sin(node * DEG)
  const ci = Math.cos(inc * DEG), si = Math.sin(inc * DEG)
  const b = a * Math.sqrt(1 - e * e)
  const mean = (L - peri) % 360
  const M = (mean - Math.round(mean / 360) * 360) * DEG

  // Rotate by Rz(node) Rx(inc) Rz(w) from the orbital plane to the ecliptic.
  function point(E) {
    const u = a * (Math.cos(E) - e)
    const v = b * Math.sin(E)
    const p = cw * u - sw * v
    const q = sw * u + cw * v
    return { x: cn * p - sn * ci * q, y: sn * p + cn * ci * q, z: si * q }
  }
  return { e, M, point }
}

/** Heliocentric position in au. J2000 ecliptic XY, Z north. Date or Unix ms. */
export function position(id, date) {
  if (id === 'sun') return { x: 0, y: 0, z: 0 }
  const { e, M, point } = ellipse(id, date)
  let E = M
  for (let i = 0; i < 10; i++) {
    const step = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E))
    E -= step
    if (Math.abs(step) < 1e-13) break
  }
  return point(E)
}

/** Sample a closed ellipse at the requested epoch, starting at perihelion. */
export function orbit(id, date, count = 256) {
  if (id === 'sun') return []
  if (!Number.isInteger(count) || count < 3) throw new RangeError('Expected at least 3 orbit segments')
  const { point } = ellipse(id, date)
  const path = Array.from({ length: count }, (_, i) => point(2 * Math.PI * i / count))
  path.push({ ...path[0] })
  return path
}

/** Instantaneous distance from the Sun in au. */
export function distance(id, date) {
  const { x, y, z } = position(id, date)
  return Math.hypot(x, y, z)
}
