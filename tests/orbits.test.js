import test from 'node:test'
import assert from 'node:assert/strict'
import { position, orbit, distance } from '../src/orbits.js'

// Horizons DE441, geometric barycentre vectors (targets 1–8), CENTER=@10,
// VEC_TABLE=1, OUT_UNITS=AU-D, J2000 ecliptic. Epochs in Julian days TDB.
const reference = {
  // First field = 3D error budget in au at these two test epochs.
  //         tolerance  JD 2451545.0                            JD 2460676.5
  mercury: [0.00001, [-0.13009361, -0.44728762, -0.02459831], [-0.38730301, -0.16172419,  0.02230773]],
  venus:   [0.00008, [-0.71830230, -0.03265431,  0.04101418], [ 0.45341877,  0.56221608, -0.01844136]],
  earth:   [0.00003, [-0.17715878,  0.96721935, -0.00000114], [-0.17867109,  0.96695446, -0.00005358]],
  mars:    [0.00015, [ 1.39071592, -0.01341632, -0.03446766], [-0.52168587,  1.52523458,  0.04475560]],
  jupiter: [0.01,    [ 4.00117716,  2.93857611, -0.10178528], [ 1.05603354,  4.97145234, -0.04427806]],
  saturn:  [0.03,    [ 6.40640886,  6.56998962, -0.36907643], [ 9.46106901, -1.76461425, -0.34587684]],
  uranus:  [0.01,    [14.43185661,-13.73432147, -0.23814169], [11.10363517, 16.09448694, -0.08419852]],
  neptune: [0.01,    [16.81204697,-24.99176289,  0.12722288], [29.87992696, -0.63418828, -0.67549972]],
}

for (const [id, [tolerance, atJ2000, at2025]] of Object.entries(reference)) {
  test(id + ' agrees with JPL Horizons at two epochs within the expected errors', () => {
    for (const [ms, target] of [
      [Date.UTC(2000, 0, 1, 12) - 64184, atJ2000],
      [Date.UTC(2025, 0, 1) - 69184, at2025],
    ]) {
      const { x, y, z } = position(id, ms)
      const error = Math.hypot(x - target[0], y - target[1], z - target[2])
      assert.ok(error < tolerance, id + ' error: ' + error + ' au')
      assert.equal(distance(id, new Date(ms)), Math.hypot(x, y, z))
    }
  })

  test(id + ' lies on its closed ellipse throughout the supported period', () => {
    for (let year = 1800; year <= 2050; year += 5) {
      const date = new Date(Date.UTC(year, 11, 31))
      const path = orbit(id, date, 32)
      assert.equal(path.length, 33)
      assert.deepEqual(path[0], path.at(-1))
      const perihelion = path[0], aphelion = path[16]
      const secondFocus = {
        x: perihelion.x + aphelion.x,
        y: perihelion.y + aphelion.y,
        z: perihelion.z + aphelion.z,
      }
      const length = Math.hypot(perihelion.x - aphelion.x, perihelion.y - aphelion.y, perihelion.z - aphelion.z)
      for (const { x, y, z } of [...path, position(id, date)]) {
        const total = Math.hypot(x, y, z) + Math.hypot(x - secondFocus.x, y - secondFocus.y, z - secondFocus.z)
        assert.ok(Math.abs(total - length) < 1e-12)
      }
    }
  })
}

test('the Sun stays at the origin', () => {
  const date = Date.UTC(2025, 0)
  assert.deepEqual(position('sun', date), { x: 0, y: 0, z: 0 })
  assert.equal(distance('sun', date), 0)
  assert.deepEqual(orbit('sun', date), [])
})

test('J2000 Earth perihelion and aphelion recover the published elements', () => {
  const path = orbit('earth', Date.UTC(2000, 0, 1, 12) - 64184)
  assert.equal(path.length, 257)
  const radius = ({ x, y, z }) => Math.hypot(x, y, z)
  const rmin = radius(path[0]), rmax = radius(path[128])
  assert.ok(Math.abs((rmax + rmin) / 2 - 1.00000261) < 1e-14)
  assert.ok(Math.abs((rmax - rmin) / (rmax + rmin) - 0.01671123) < 1e-14)
})

test('invalid inputs do not produce plausible positions', () => {
  assert.throws(() => position('unknown', Date.now()), RangeError)
  assert.throws(() => position('earth', new Date(NaN)), TypeError)
  assert.throws(() => orbit('earth', Date.now(), 2), RangeError)
})
