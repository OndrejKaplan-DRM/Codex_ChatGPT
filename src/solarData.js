// JSOC, Stanford. AIA: DATE-OBS (UTC) & R_SUN (original 4096 px image).
// HMI: limb margins [left, right, top, bottom] in original pixels. See SOLAR.md.
export const days = [
  {"171": ["12:00:33.351", 1585.4962], "304": ["12:00:29.129", 1585.4961], "d": "05", "Ic": [163, 163, 164, 163], "M": [161, 161, 161, 161], "b0": -3.678535},
  {"171": ["12:00:09.353", 1585.1083], "304": ["12:00:05.132", 1585.1083], "d": "06", "Ic": [164, 163, 164, 163], "M": [161, 161, 161, 161], "b0": -3.5727766},
  {"171": ["12:00:09.353", 1584.7275], "304": ["12:00:05.130", 1584.7274], "d": "07", "Ic": [164, 164, 164, 164], "M": [162, 162, 162, 162], "b0": -3.4660425},
  {"171": ["12:00:09.350", 1584.3538], "304": ["12:00:05.129", 1584.3536], "d": "08", "Ic": [165, 164, 165, 164], "M": [162, 162, 162, 162], "b0": -3.3583758},
  {"171": ["12:00:09.350", 1583.9866], "304": ["12:00:05.132", 1583.9867], "d": "09", "Ic": [165, 164, 165, 165], "M": [163, 163, 163, 163], "b0": -3.2498074},
  {"171": ["12:00:09.349", 1583.6266], "304": ["12:00:05.132", 1583.6266], "d": "10", "Ic": [165, 165, 166, 165], "M": [163, 163, 163, 163], "b0": -3.1403694},
  {"171": ["12:00:33.352", 1583.2736], "304": ["12:00:29.131", 1583.2736], "d": "11", "Ic": [166, 166, 166, 166], "M": [164, 164, 164, 164], "b0": -3.0300815},
  {"171": ["12:00:09.349", 1582.9262], "304": ["12:00:05.146", 1582.926], "d": "12", "Ic": [166, 166, 167, 166], "M": [164, 164, 164, 164], "b0": -2.9190161}
]

// Joint USAF/NOAA SRS for AR 3664, May 5–13, 2024. [location at 00 UTC, Area, NN]
export const reports = [
  ["S19E28", 310, 20],
  ["S19E14", 580, 20],
  ["S19E02", 560, 22],
  ["S20W09", 630, 37],
  ["S19W24", 1200, 62],
  ["S19W34", 1090, 81],
  ["S17W48", 2400, 58],
  ["S18W62", 2100, 43],
  ["S19W75", 1920, 28]
]

export function original(frame, key) {
  const d = frame.d
  const root = 'https://jsoc1.stanford.edu/data/'
  if (key === 'Ic' || key === 'M') return root + `hmi/images/2024/05/${d}/202405${d}_120000_${key}_4k.jpg`
  const time = frame[key][0].replace(/[:.]/g, '_')
  return root + `aia/images/2024/05/${d}/${key}/2024_05_${d}__${time}__SDO_AIA_AIA_${key}.jp2`
}

export const reportUrl = day => 'https://www.ngdc.noaa.gov/stp/space-weather/swpc-products/daily_reports/solar_region_summaries/2024/05/202405' + String(day).padStart(2, '0') + 'SRS.txt'

// Approximate orthographic projection of the interpolated SRS position at noon.
// West is to the right, south is down. B0 is CRLT_OBS in the AIA 171 metadata.
export function position(i) {
  const rad = Math.PI / 180
  const lon = v => (v[3] === 'W' ? 1 : -1) * Number(v.slice(4))
  const a = reports[i][0], b = reports[i + 1][0]
  const longitude = (lon(a) + lon(b)) * rad / 2
  const latitude = -(Number(a.slice(1,3)) + Number(b.slice(1,3))) * rad / 2
  const tilt = days[i].b0 * rad
  return {
    x: Math.sin(longitude) * Math.cos(latitude),
    y: Math.sin(tilt) * Math.cos(longitude) * Math.cos(latitude) - Math.cos(tilt) * Math.sin(latitude)
  }
}
