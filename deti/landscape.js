const Scene = (() => {
  const {svg, grad, ell, stroke, path, seed} = Art
  const fills = `<defs>
    ${grad('metal',['#fff','#e4efff','#90a8eb'],false,'x1=".2" y1=".1" x2=".85" y2=".84"')}
    ${grad('glass',['#1d325e','#0f1943','#274695','#3a87e0'],true,'cx=".44" cy=".2" r=".9"')}
    ${grad('coral',['#ff9874','#ff5359','#cb2550'])}
    ${grad('lens',['#eaffff','#65e8ff','#128eee','#345bd9'],true)}
    ${grad('fire',['#fff59d','#ffcb28','#ff6827'])}
  </defs>`
  function rocket() {
    return svg(fills + `<g transform="rotate(42 50 50)">
      <g class="plume">${path('M39 72Q34 86 50 108Q65 87 61 72Z','url(#fire)')}
      ${path('M45 75Q42 82 50 97Q57 81 55 75Z','#fffbe1')}</g>
      ${path('M37 67H63L61 78H39Z','#6e77b9')}
      ${path('M32 43Q14 54 18 82L36 66H64L82 82Q86 55 68 43Z','url(#coral)')}
      ${path('M50 0Q20 23 34 71H66Q79 23 50 0','url(#metal)')}
      ${path('M50 0Q37 10 34 25Q50 29 66 25Q63 10 50 0','url(#coral)')}
      ${stroke('M42 17L47 10','#ffb9a1',3)}
      ${ell(50,44,13,13,'#6a77b2') + ell(50,44,10,10,'url(#lens)')}
      ${stroke('M43 43Q44 38 49 37','white',2.8)}
      ${path('M50 58Q41 71 50 89Q59 71 50 58Z','url(#coral)')}
    </g>`,'0 0 100 104','rocket')
  }
  function astronaut() {
    const suit = 'url(#metal)'
    return svg(fills + `
      ${ell(80,175,53,8,'#0d1747',.48)}
      <g class="suit">
        <g transform="rotate(-8 80 114)">
          <rect x="34" y="77" width="57" height="62" rx="14" fill="#758cd1"/>
          <rect x="34" y="82" width="20" height="39" rx="8" fill="#b3cdf9"/>
          ${stroke('M65 131L58 159M94 133L100 159','#878ed0',26)}
          ${stroke('M63 136L57 162M92 136L98 162','#ecf6ff',21)}
          ${stroke('M50 147L68 151M87 153L107 149','#ff6b54',6)}
          ${ell(54,165,17,11,suit)+ell(101,165,17,11,suit)}
          ${stroke('M40 172L65 172M89 172L113 172','#4f5caa',6)}
          ${stroke('M48 102Q30 113 23 128','#9eafe8',21)}
          ${stroke('M49 101Q30 111 23 126','#eff6ff',17)}
          ${stroke('M20 115L33 123','#ff7654',6)}
          ${ell(22,130,11,12,suit)}
          <g class="wave">
            ${stroke('M103 110Q132 114 140 86','#8fa5de',22)}
            ${stroke('M104 108Q132 110 139 85','#fafaff',18)}
            ${stroke('M128 89L145 96','#ff684b',7)}
            ${ell(143,80,11,13,suit)}
            ${stroke('M139 82L130 77M138 76L138 68M146 78L149 69','#fff',7)}
          </g>
          <rect x="44" y="88" width="68" height="55" rx="21" fill="url(#metal)"/>
          ${stroke('M49 132Q76 140 107 132','#758bc5',6)}
          <rect x="61" y="105" width="38" height="24" rx="6" fill="#899fd9"/>
          <rect x="64" y="107" width="32" height="18" rx="4" fill="white"/>
          <rect x="68" y="111" width="16" height="10" rx="3" fill="#36a4ee"/>
          ${ell(90,116,3.8,3.8,'#ff8154')}
          ${stroke('M41 39L29 10','#b3cbff',4)}
          ${ell(28,9,6,6,'url(#coral)')}
          ${ell(74,96,39,9,'#6677af')+ell(74,91,40,9,'#ff7755')}
          ${ell(74,53,57,47,'url(#metal)')}
          ${ell(79,54,46,36,'#6576b5')+ell(80,54,43,33,'url(#glass)')}
          ${stroke('M47 48Q53 30 77 28','#b0ecff',6,.87)}
          ${stroke('M94 79Q110 75 114 64','#62d5ff',3,.7)}
          <g class="eyes">${ell(69,55,3.5,6.6,'#a8fdff')+ell(99,55,3.5,6.6,'#a8fdff')}</g>
          ${stroke('M78 63Q84 71 90 63','#b4fcff',3.3)}
          ${ell(20,54,10,17,'#8097ce')+ell(19,54,7,14,'#efeffe')+ell(18,55,4,9,'#fc715e')}
        </g>
      </g>`,'0 0 164 186','astronaut')
  }
  function flag() {
    return svg(fills + `
      ${ell(24,128,24,4,'#10194c',.68)}
      ${stroke('M24 128L24 15','#9ab0ed',5)}
      ${stroke('M23 118L23 16','white',2)}
      ${ell(24,12,6,6,'url(#metal)')}
      <g class="flag">${path('M26 20C55 4 70 35 103 20L98 42L103 64C68 78 54 48 26 63Z','url(#coral)')}
        ${stroke('M29 22C56 10 71 37 100 23','#ffada1',3)}
        ${path('M60 26L65 36L76 39L68 46L69 57L59 51L49 55L51 44L44 36L55 36Z','#fff5a4')}
      </g>`,'0 0 110 134','flagpole')
  }

  function icon(id) {
    const s = (d, w=2.6) => stroke(d,'currentColor',w)
    let shape
    switch (id) {
      case 'sound': case 'silent': case 'voice':
        shape = path('M2 9Q2 8 3 8H6L11 4Q13 2 13 5V19Q13 22 11 20L6 16H3Q2 16 2 15Z','currentColor') +
          s(id==='silent' ? 'M17 9L22 15M22 9L17 15':'M16 8Q20 12 16 16M19 4Q27 12 19 20',2.15)
        break
      case 'settings':
        shape = '<circle cx="12" cy="12" r="6.4" stroke="currentColor" stroke-width="4" fill="none"/>' +
          Array.from({length:8},(_,i)=>`<g transform="rotate(${45*i} 12 12)">${s('M12 3L12 1.8',3.6)}</g>`).join('')
        break
      case 'full': shape = s('M3 9V4Q3 3 4 3H9M15 3H20Q21 3 21 4V9M3 15V20Q3 21 4 21H9M15 21H20Q21 21 21 20V15'); break
      case 'close': shape = s('M5 5L19 19M19 5L5 19',3.7); break
      case 'home': shape = path('M2 10L10 3Q12 1 14 3L22 10Q25 13 21 13H20V20Q20 22 18 22H14V15H10V22H6Q4 22 4 20V13H3Q-1 13 2 10Z','currentColor'); break
      case 'pause': shape = s('M8 5V19M16 5V19',5); break
      case 'play': shape = path('M5 4Q5 1 8 3L21 11Q23 12 21 14L8 21Q5 23 5 20Z','currentColor'); break
      case 'check': shape = s('M4 13L9 18L20 6',3.8); break
      case 'page': shape = s('M12 6Q6 2 2 5V19Q6 16 12 20Q18 16 22 19V5Q18 2 12 6V20',2.4); break
      case 'again': shape = s('M19 10A8 8 0 1 0 18 18M19 4V10H13',3); break
      case 'motion': shape = s('M2 8H12A3 3 0 1 0 9 5M6 12H19A3 3 0 1 1 16 15M2 17H10A2 2 0 1 1 8 19',2.2); break
      case 'hint': shape = s('M9 21H15M8 17C8 13 4 13 4 9A8 8 0 0 1 20 9C20 13 16 13 16 17ZM12 17V12',2.4); break
      default: throw new Error('Unknown icon: ' + id)
    }
    return svg(shape,'0 0 24 24','icon')
  }

  function badge(id) {
    let shape = ''
    switch(id) {
      case 'discover':
        shape = stroke('M48 50L26 89M48 50L53 88M48 50L79 82','#30488e',9) + stroke('M48 50L26 85M48 50L53 84M48 50L78 80','#edfaff',6) +
          ell(48,50,12,12,'#233d79') + ell(48,49,7,7,'#ff9650') +
          `<g transform="rotate(-24 48 41)">
            <rect x="8" y="31" width="34" height="15" rx="5" fill="#24408c"/>
            <rect x="19" y="26" width="39" height="24" rx="5" fill="url(#metal)"/>
            <rect x="35" y="21" width="46" height="34" rx="6" fill="url(#fire)"/>
            <rect x="62" y="17" width="20" height="42" rx="5" fill="#fff6cb"/>
            ${ell(81,38,12,21,'#2559a3')+ell(82,38,9,17,'url(#lens)')}
            ${stroke('M41 28H55M12 35H16','#fffbbe',4)}
          </g>`
        break
      case 'quiz':
        shape = stroke('M57 55L85 84','#932858',20)+stroke('M58 54L85 81','#ff6056',16)+stroke('M59 52L68 60','#f5eefe',17)+
          ell(40,39,35,35,'#825080')+ell(40,37,34,34,'url(#metal)')+ell(40,37,27,27,'#3050ab')+ell(40,39,25,24,'url(#lens)')+
          stroke('M21 34Q22 25 32 22','white',4,.88)+stroke('M35 32Q39 23 48 29Q54 35 45 40L42 43V45','#fff',6)+ell(42,53,3.6,3.6,'white')
        break
      case 'memory':
        shape = `<g transform="rotate(-14 40 56)">
          <rect x="9" y="12" width="56" height="72" rx="11" fill="#ff647f" stroke="#ffe0bf" stroke-width="5"/>
          ${stroke('M17 25L27 25','#ffbbb4',4)}
        </g><g transform="rotate(12 60 59)">
          <rect x="34" y="19" width="54" height="72" rx="11" fill="#4252cc" stroke="#fff" stroke-width="5"/>
          <rect x="39" y="24" width="44" height="62" rx="7" fill="#7680ff"/>
          ${path('M61 33L67 47L82 48L71 59L74 74L61 67L48 74L51 59L40 48L55 47Z','url(#fire)')}
        </g>`
    }
    return svg(fills + shape, '0 0 100 100','badge')
  }

  function ground() {
    // Layered basalt hills with foreshortened crater rims.
    const rng = seed(714)
    let detail = ''
    for (let n=0; n<85; n++) {
      const x = Math.round(rng()*1600), slope=Math.abs(x/800-1)
      const y = Math.round(215 - 96 * slope * slope + rng() * 74)
      const w = Math.round(3 + 25 * rng()**3)
      detail += `<g transform="translate(${x} ${y}) rotate(${(800-x)*.012})">
        ${ell(0,0,w*1.1,w*.32,'#8e93fc',.5)+ell(0,-2,w,w*.3,'#222e79',.8)}
      </g>`
    }
    for (const [x,y,a] of [[-12,166,1.3],[52,140,.62],[201,158,.4],[303,181,.52],[1308,184,.65],[1396,160,.45],[1490,152,.56],[1541,133,1.2],[1602,119,.75],[269,179,.23],[1440,169,.26]]) {
      detail += `<g transform="translate(${x} ${y}) scale(${a})">
        ${ell(0,0,45,7,'#232769',.7)}
        ${path('M-34 -2L-25 -22L-4 -38L16 -32L34 -7L12 0Z','#34378f')}
        ${path('M-34 -2L-25 -22L-4 -38L16 -32L-5 -24Z','#929efb')}
        ${path('M-34 -2L-4 -25L8 -8L1 0Z','#616ad3')}
        ${path('M-23 -22L-4 -38L16 -32L-3 -33Z','#c6ceff')}
      </g>`
    }
    const edge = 'M-20 99C162 125 213 177 460 180Q818 221 1130 178C1350 173 1516 105 1620 103'
    return `<svg aria-hidden="true" viewBox="0 0 1600 260" preserveAspectRatio="none">
      <defs>${grad('soil',['#888ffa','#5960c9','#27338b','#222563'])}${grad('hill',['#6868c5','#393685','#202763'])}</defs>
      ${path('M0 56Q52 53 73 79Q115 79 174 129L249 139Q272 120 310 141L377 156L484 143L532 172L839 189L1220 151Q1287 133 1299 128L1366 137L1426 97L1486 102L1552 60L1600 54V260H0Z','url(#hill)')}
      ${path('M0 81L54 99L79 94L133 131L251 157L340 152L380 177L702 193L826 207L1199 162L1344 162L1399 137L1477 126L1530 104L1600 96V260H0Z','#5254b4')}
      ${path(edge+'V260H-20Z','url(#soil)')}
      ${stroke(edge,'#afb2ff',4,.8)}
      ${detail}
      ${path('M-10 197Q100 163 298 215T1009 260Q1348 193 1650 189V260H-10Z','#171f6d',.29)}
    </svg>`
  }
  // Paint a small multi-octave nebula once per viewport, then draw crisp stars
  // at device resolution. Only a handful of glints animate after that.
  function nebula(ctx, w, h, rng) {
    const fog = document.createElement('canvas')
    fog.width = 530
    fog.height = 330
    const c = fog.getContext('2d')
    const im = c.createImageData(530,330)
    const grid = Float32Array.from({ length: 65536 }, rng)
    const at = (x,y) => grid[(x & 255) + (y & 255)*256]
    const smooth = x => x*x*(3-2*x)
    function noise(x,y) {
      const a = Math.floor(x), b = Math.floor(y), u = smooth(x-a), v = smooth(y-b)
      return (at(a,b)*(1-u)+at(a+1,b)*u)*(1-v) + (at(a,b+1)*(1-u)+at(a+1,b+1)*u)*v
    }
    for (let j=0; j<330; j++) for(let i=0; i<530; i++) {
      const x = i/530, y=j/330
      let grain = 0
      for (let scale=1; scale<=64; scale*=2) grain += (noise(x*6*scale+4, y*4*scale+2)-.5) / Math.pow(scale,.6)
      const wave = y - .78 + .62*x - grain*.21
      const mist = Math.max(0, .66 + grain) * Math.exp(-wave*wave*24)
      const edge = Math.pow(Math.abs(x-.5)*2,2)
      const blue = Math.exp(-(((x-.64)*2)**2 + (y-.75)**2)*7)
      const violet = Math.exp(-(((x-.95)*2.5)**2 + (y-.36)**2)*4) + Math.exp(-((x*2)**2 + (y-.72)**2)*10)
      const n = (j*530+i)*4
      im.data[n] = 9+mist*26+violet*25+16*y*y+grain*5
      im.data[n+1] = 15+mist*23+blue*17+10*y+grain*6
      im.data[n+2] = 51+mist*68+blue*26+violet*39+edge*6+43*y+grain*11
      im.data[n+3] = 255
    }
    c.putImageData(im,0,0)
    ctx.drawImage(fog,0,0,w,h)
  }
  function sky() {
    const canvas = document.getElementById('sky')
    const w=innerWidth, h=innerHeight, ratio=Math.min(devicePixelRatio || 1,2)
    if (canvas.width===Math.round(w*ratio) && canvas.height===Math.round(h*ratio) && canvas.dataset.ready) return
    canvas.dataset.ready='true'
    canvas.width = Math.round(w*ratio)
    canvas.height = Math.round(h*ratio)
    const ctx = canvas.getContext('2d',{alpha:false})
    ctx.scale(ratio,ratio)
    const rng = seed(77)
    nebula(ctx,w,h,rng)
    const count=Math.max(300,Math.min(w*h/1040,2200))
    for (let n=0; n<count; n++) {
      const x=rng()*w, y=rng()*h, r=.35+Math.pow(rng(),5)*1.5
      ctx.fillStyle = ['#d3deff','#75b9ff','#fff1d2','#ae94ff','#fff'][n%5]
      ctx.globalAlpha = .23 + rng()*.7
      if (r > 1.4) {
        ctx.shadowBlur = 7
        ctx.shadowColor = '#91baff'
      }
      ctx.beginPath()
      ctx.arc(x,y,r,0,2*Math.PI)
      ctx.fill()
      ctx.shadowBlur=0
    }
    ctx.globalAlpha=1
    const glints = [[14,15,12],[30,7,9],[63,16,9],[79,16,15],[94,24,7],[6,33,8],[21,66,8],[26,77,14],[59,44,12],[40,48,9],[73,50,8],[95,65,13],[60,77,11],[79,77,8],[5,70,12],[48,86,6],[86,42,6],[21,28,8]]
    const spark = 'M0 -10Q1 -1 8 0Q1 1 0 10Q-1 1 -8 0Q-1 -1 0 -10'
    document.getElementById('twinkles').innerHTML = glints.map(([x,y,r],i)=>`<i style="left:${x}%;top:${y}%;width:${r * 1.6}px;animation-delay:-${i*.7}s;color:${['#ffe28a','#96eaff','#fbc1fc','#b1a3ff'][i%4]}">${svg(path(spark,'currentColor'),'-10 -10 20 20')}</i>`).join('') +
      '<b class="shoot"></b><b class="shoot two"></b>'
  }
  function start() {
    sky()
    document.getElementById('horizon').innerHTML=ground()
    let timer
    window.addEventListener('resize',()=>{clearTimeout(timer); timer=setTimeout(sky,125)})
  }
  return {start, rocket, astronaut, flag, icon, badge}
})()
