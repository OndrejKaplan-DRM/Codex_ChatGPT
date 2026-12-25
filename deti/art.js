// All art is generated locally. A unique namespace keeps gradients and clipping
// independent even when two identical memory cards are face up at once.
const Art = (() => {
  let serial = 0
  function svg(body, box = '-100 -100 200 200', cls = '') {
    const prefix = 'v' + (++serial) + '-'
    const content = body.replaceAll('id="', 'id="' + prefix).replaceAll('url(#', 'url(#' + prefix)
    return `<svg aria-hidden="true" focusable="false" class="${cls}" viewBox="${box}" xmlns="http://www.w3.org/2000/svg">${content}</svg>`
  }
  function grad(id, colors, radial = false, coords = '') {
    const kind = radial ? 'radialGradient' : 'linearGradient'
    const stops = colors.map((s, i) => {
      const [color, opacity = 1, offset = i / (colors.length - 1)] = s.split('/')
      return `<stop stop-color="${color}" stop-opacity="${opacity}" offset="${offset}"/>`
    }).join('')
    return `<${kind} id="${id}" ${coords || (radial ? 'cx=".32" cy=".2" r=".83"' : 'x2="0" y2="1"')}>${stops}</${kind}>`
  }
  const ell = (x, y, rx, ry, fill, o = 1) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" opacity="${o}"/>`
  const path = (d, fill, o = 1) => `<path d="${d}" fill="${fill}" opacity="${o}"/>`
  const stroke = (d, color, w, o = 1) =>
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" opacity="${o}" stroke-linecap="round" stroke-linejoin="round"/>`
  function seed(n) {
    return () => {
      n = (Math.imul(1664525, n) + 1013904223) >>> 0
      return n / 4294967296
    }
  }

  function craters(mars = false) {
    const holes = mars
      ? [[-48,-56,19,12,-30],[69,-30,14,18,-20],[-68,32,14,18,-25],[43,61,15,10,-26],[-31,-76,6,4,-35],[15,75,6,4,-10],[-82,-31,6,10,10],[54,41,5,4,-20]]
      : [[-46,-53,22,15,-32],[-4,-76,9,6,-13],[-81,-22,8,14,24],[57,-53,14,11,45],[55,52,21,14,-38],[-48,62,12,8,33],[36,74,7,5,-25],[-75,39,7,11,-20],[76,-13,10,14,0],[36,-40,6,5,20],[5,83,9,5,0],[-13,-49,5,4,-15]]
    return holes.map(([x,y,a,b,r]) => `<g transform="translate(${x} ${y}) rotate(${r})">
      ${ell(0,2,a + 1,b + 2,'white',.24)}
      ${ell(0,0,a,b,mars ? '#b63227' : '#5a567d',.54)}
      ${ell(1,2,a * .87,b * .78,mars ? '#fc7750' : '#b1aac4',.66)}
    </g>`).join('')
  }

  function face(i) {
    const open = [0,3,5,7].includes(i)
    const ink = i === 0 ? '#58202a' : '#261938'
    const eye = x => `<g transform="translate(${x} 0)">
        ${ell(0,1.4,10.6,14.4,'white',.36)}
        ${ell(0,0,10.7,14.4,ink)}
        ${ell(1,4,8,9,'url(#iris)')}
        ${ell(-3.1,-5.7,3.8,4.2,'#fff')}
        ${ell(3.2,3.3,1.9,1.8,'#fff',.92)}
      </g>`
    const smile = open ? `<g>
          ${path('M-16 14Q0 17 16 14C14 39 -14 39 -16 14Z',ink)}
          ${path('M-10 26Q-1 19 10 26Q0 36 -10 26','#ff7880')}
          ${stroke('M-16 14Q0 17 16 14C14 39 -14 39 -16 14Z',ink,3)}
        </g>` :
      stroke(i === 4 ? 'M-12 15Q0 32 14 12' : 'M-13 14Q0 31 13 14', ink, 5)
    const cheek = [0,2,4,5,6].includes(i) ? '#fb5852' : '#ff86a6'
    const [y, scale, tilt] = [[-1,1.14,0],[0,1.11,4],[0,1.03,-5],[4,1,-2],[2,1.09,6],[1,.95,4],[-12,.96,-5],[-1,.99,-8],[0,1.03,4]][i]
    return `<g transform="translate(0 ${y}) rotate(${tilt}) scale(${scale})">
        ${[-1,1].map(s => ell(50*s,15,13,7.6,cheek,.78) + ell(49*s-3,13,4,1.6,'#ffe9e5',.44)).join('')}
        <g class="eyes" style="--blink:${4.2 + i * .29}s;--wait:-${i * 1.75}s">
          ${eye(-35)}${eye(35)}
        </g>
        ${smile}
        ${i === 0 || i === 4 ? stroke('M-46 -21Q-40 -27 -33 -25M33 -25Q40 -27 46 -21',ink,3.8,.78) : ''}
      </g>`
  }

  function sunRays() {
    // Two overlapping fluted silhouettes soften the joins at the base of each ray.
    let tips = ''
    for (let k=0; k<16; k++) {
      const len = k % 2 ? 126 : 137
      tips += `<g transform="rotate(${k * 22.5})">
        ${path(`M-25 -92 Q-14 -99 -6 -${len-7} Q-1 -${len + 7} 7 -${len-6} Q16 -98 25 -92 L0 -74Z`,'url(#fire)')}
        ${path(`M-11 -98 Q-4 -105 0 -${len-9}Q1 -104 14 -95Z`,'#fff38c',.48)}
      </g>`
    }
    return `<g class="rays">${tips}${ell(0,0,104,104,'#ffb11f')}</g>`
  }

  function earth() {
    // Atlantic facing, with a turquoise coastal shelf, ice caps and white cloud wisps.
    const land = [
      'M-102 -55L-66 -92 -31 -101 -21 -85 -32 -73 -27 -68 -24 -54 -36 -45 -40 -31 -56 -28 -55 -13 -69 -16 -80 -28 -92 -23Z',
      'M-73 12Q-51 8 -33 28L-22 32 -21 47 -34 55 -41 70 -53 80 -59 66 -55 54 -63 42 -78 32Z',
      'M-15 -92L10 -93 7 -76 -2 -65 -12 -68 -19 -80Z',
      'M17 -74L26 -87 78 -82 110 -26 99 4 87 -2 82 -18 66 -14 55 -26 39 -24 42 -36 32 -38 28 -28 15 -31 17 -38 4 -39 7 -51 16 -54 16 -61 33 -64 32 -72Z',
      'M55 -16L62 -4 75 2 70 17 82 24 72 43 57 54 49 67 34 69 28 54 19 44 31 34 40 27 43 6Z',
      'M72 55L75 65 64 74 61 67Z', 'M-4 -61L0 -64 1 -53 -6 -54Z'
    ]
    return `<g stroke="#43efd0" stroke-width="4" stroke-linejoin="round" paint-order="stroke">${land.map(d=>path(d,'url(#land)')).join('')}</g>
      ${path('M-105 -38Q-74 -59 -50 -42Q-28 -29 -14 -40Q-31 -32 -54 -38Q-83 -49 -102 -22M-91 46Q-64 32 -35 57Q-62 45 -92 52M-15 -80Q8 -98 35 -77L52 -79Q18 -93 -4 -97Z','#f4ffff',.88)}
      ${path('M-62 86Q-30 75 -4 85T73 63L45 105H-36Z','#f2fdff')}
      <g class="clouds">${stroke('M28 -53Q70 -43 78 -24M54 26Q77 32 98 18M-23 64Q-6 68 2 67M-100 -8L-80 -10','#fff',5,.9)}
      ${stroke('M-69 -20L-60 -20M59 33L67 34M-7 73L14 71M21 -57L32 -56','#e8feff',2.4,.85)}</g>`
  }

  function stripes(rows, angle, curve) {
    return `<g transform="rotate(${angle})">${rows.map(([y,w,c,o=1])=>
      stroke(`M-115 ${y} Q-8 ${y + curve} 115 ${y}`,c,w,o)).join('')}</g>`
  }

  function paint(i) {
    switch (i) {
      case 0:
        return [[-57,-42,7],[-42,-50,4],[44,-63,4],[61,-55,8],[54,56,4],[-68,40,4],[-60,51,6],[-38,59,3],[67,-39,3]].map(([x,y,r])=>ell(x,y,r,r,'#ff9b0a',.27)).join('')
      case 1: return craters()
      case 2:
        return `<g transform="rotate(-17)">
          ${path('M-105 -67 Q-40 -80 -26 -62T67 -51L104 -76Q60 -49 22 -75T-105 -79Z','#fff2ab')}
          ${path('M-108 -31Q-55 -62 -5 -41T107 -51L110 -26 Q53 -10 6 -29T-108 -18Z','#ffe79a')}
          ${path('M-111 32Q-50 13 -15 36T110 25V55Q63 70 -1 49T-111 68Z','#ffcf69')}
          ${stroke('M-105 43Q-73 28 -52 35M-9 68Q30 83 92 52M-52 -59Q-21 -48 -11 -51M59 -8Q77 -8 101 -20','#fff3b7',5,.79)}
          ${stroke('M-78 3Q-47 -11 -23 -6M-77 -44Q-51 -58 -4 -45M-105 87Q-41 57 -24 70','#f5842d',8,.66)}
        </g>`
      case 3: return earth()
      case 4:
        return path('M-98 -50Q-58 -23 -39 -37T42 -42Q85 -50 95 -10Q47 -25 44 -16T-40 -10Q-80 -5 -96 -23M-90 72Q-66 23 -18 42T94 18Q38 74 -11 61T-80 95','#d8422e',.44) +
          path('M-67 -88L-9 -74 22 -82 51 -79 69 -104H-59Z','#fff4d8',.93) + craters(true)
      case 5: return stripes([
        [-83,20,'#fff0c8'],[-65,12,'#cc6a45'],[-49,15,'#ffcf99'],[-39,4,'#e88652'],[-26,14,'#fff0c9'],[-13,11,'#ea8552'],[-5,4,'#c86448'],[10,24,'#ffdaaf'],[28,16,'#d57048'],[40,6,'#ffb071'],[54,18,'#ffdfb6'],[69,10,'#b65545'],[87,20,'#f59660']
      ],7,12) + `<g transform="translate(44 50) rotate(-8)">
        ${ell(0,0,28,14,'#ffc399')+ell(0,0,23,11,'#de5839')+ell(1,0,15,7,'#c43e29')}
        ${stroke('M-18 -1Q-9 -11 12 -5','#ff9060',3)}
        </g>` + stroke('M-90 30Q-73 37 -61 35M11 -34Q33 -23 55 -28T90 -20','#fffbe1',3,.57)
      case 6: return stripes([[-74,11,'#ffeab1'],[-49,16,'#f7ad59'],[-32,6,'#fff2bb'],[7,20,'#ffc26b'],[29,7,'#e79049'],[46,23,'#ffe497'],[72,11,'#ffba61']],-16,14)
      case 7: return stripes([[-88,17,'#90fff6'],[-67,9,'#20b9d1'],[-38,19,'#7df6e8'],[-23,4,'#c4fff3'],[9,15,'#28cbc8'],[51,13,'#85fff4'],[65,4,'#a8fff7'],[82,20,'#18b3ce']],77,9)
      case 8: return stripes([[-83,11,'#8bd1ff'],[-60,18,'#519aff'],[-44,5,'#abc7ff'],[-29,11,'#4060dd'],[7,12,'#409afb'],[35,16,'#5663ec'],[53,5,'#91bdff'],[67,8,'#4a94ff'],[88,16,'#506eee']],-14,10) +
        stroke('M-84 -23Q-50 -54 -12 -49M-57 69Q-27 79 -5 72M20 49Q41 44 55 38T95 9','#bce7ff',4,.78)+
        ell(58,-38,15,7,'#2c48cc',.55)
    }
  }

  function rings(front) {
    const q = front ? 0 : 1
    let d = ''
    for (const [r,w,c] of [[169,8,'#de8053'],[166,9,'#ffcb71'],[164,3,'#fff6b8'],[148,19,'#ed9354'],[149,13,'#ffe298'],[142,4,'#fff6cb'],[132,5,'#ffb96a']]) {
      const h = Math.round(r * .39)
      d += stroke(`M-${r} 0 A${r} ${h} 0 0 ${q} ${r} 0`, c, w)
    }
    return `<g transform="rotate(-17)">${d}</g>`
  }

  const palettes = [
    ['#fff993','#ffdf38','#ffbd0a','#ff9113'],
    ['#f6f1f0','#c7c0d0','#a099b3','#665782'],
    ['#fff19c','#ffc755','#ff9d30','#f17728'],
    ['#7dfaff','#32c7ff','#2380ec','#2839bc'],
    ['#ffb183','#ff7750','#ed4d35','#b22537'],
    ['#fff3c9','#fcb975','#e68b51','#ae4942'],
    ['#fff7b5','#ffe481','#f8b952','#ea7f35'],
    ['#c5fffa','#65f3e7','#32cacf','#168cba'],
    ['#9fc9ff','#538cff','#4758ec','#3429af']
  ]
  function world(i, {plain=false, small=false} = {}) {
    const colors = palettes[i]
    const rng = seed(122 + i)
    let freckles = ''
    if (!small) {
      for (let j = 0; j < 46; j++) {
        const x = Math.floor(rng()*200-100), y = Math.floor(rng()*200-100)
        freckles += ell(x,y,1+(j%3)*.65,1+(j%3)*.5,j%2?'#fff':'#44143f',j%2 ? .13 : .052)
      }
    }
    const shade = i===0 ? '#f46300' : i===6 || i===5 || i===2 ? '#902244' : '#230958'
    const base = `<defs>
      ${grad('base', colors,true)}
      ${grad('depth',['#fff/0.28/0','#fff/0/.36',shade+'/0/.58',shade+'/.16/.76',shade+'/.46/.94','#ad87fd/.22/1'],true,'cx=".5" cy=".5" fx=".24" fy=".13" r=".50"')}
      ${grad('shine',['#fff/.45/0','#fff/0/1'],true,'cx=".37" cy=".14" r=".45"')}
      ${grad('iris',['#1d1036','#58395e'])}
      ${i===0?grad('fire',['#fff952','#ffb718','#ff6616']):''}
      ${i===3?grad('land',['#cefa68','#77df5c','#22b881']):''}
      <clipPath id="crop"><circle r="99.95"/></clipPath>
    </defs>`
    const glint = stroke('M-80 -37A88 88 0 0 1 -33 -82','#fff',7,.53) +
      ell(-20,-86,4,3.3,'white',.66)
    return svg(base + `
      ${i===0?sunRays():i===6?rings(false):''}
      <g clip-path="url(#crop)">
        ${ell(0,0,100,100,'url(#base)')}
        ${paint(i)}${freckles}
        ${ell(0,0,100,100,'url(#depth)',i===0 ? .34 : .95)}
        ${ell(0,0,100,100,'url(#shine)',.65)}
        ${i===6 ? stroke('M-99 39Q-26 101 109 -1','#963435',18,.3):''}
        <circle r="98" stroke="#fffacc" stroke-opacity=".23" stroke-width="4" fill="none"/>
        ${glint}
      </g>
      ${plain?'':face(i)}
      ${i===6?rings(true):''}`, undefined, 'globe globe-' + i)
  }
  function star(on = true) {
    const shape = 'M-8 -35Q0 -53 8 -35L16 -19L34 -16Q52 -14 39 -1L26 12L29 31Q32 47 16 39L0 30L-16 39Q-32 47 -29 30L-26 12L-40 -1Q-52 -14 -34 -16L-16 -19Z'
    return svg(`<defs>${grad('star',['#fffca4','#ffdd35','#ff9913'])}</defs>
      <path d="${shape}" transform="translate(0 3)" fill="${on?'#fb8119':'#161951'}"/>
      <path d="${shape}" fill="${on?'url(#star)':'#343c84'}" stroke="${on?'#ffbf2c':'#6972bb'}" stroke-width="3"/>
      ${on?stroke('M-33 -9L-13 -12L-3 -32','#fffee1',5)+ell(15,15,3.3,3.1,'#ffed7e'):''}`,'-50 -50 100 100','star')
  }
  return {svg, grad, ell, stroke, path, seed, world, star}
})()
