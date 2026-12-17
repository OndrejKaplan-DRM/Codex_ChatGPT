import * as T from 'three'
import { stars } from './observatoryCatalog.js'
import { asset } from './assets.js'
import { buildLand, makeRelief } from './terrainLand.js'
import { RAD, clamp } from './terrainPhysics.js'
import atmosphereShader from './terrainSky.glsl?raw'
import groundShader from './terrainGround.glsl?raw'
import focusShader from './terrainFocus.glsl?raw'

const v=(...p)=>new T.Vector3(...p)
const blend=(a,b,t)=>a.lerp(b,t)
const saturate=x=>clamp(x,0,1)
const vertexShader=`
varying vec3 world,norm;
varying vec4 lightSpace;
uniform mat4 lightMatrix;
void main(){
  mat4 m=modelMatrix;
  #ifdef USE_INSTANCING
    m*=instanceMatrix;
  #endif
  world=(m*vec4(position,1.)).xyz;
  norm=mat3(m)*normal;
  lightSpace=lightMatrix*vec4(world,1.);
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`

function starlight(){
  const coords=[], params=[]
  for(const [a,d,mag,bv] of stars){
    const c=Math.cos(d*RAD)
    coords.push(c*Math.cos(a*RAD),c*Math.sin(a*RAD),Math.sin(d*RAD))
    params.push(mag,bv)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(coords,3))
  geo.setAttribute('params',new T.Float32BufferAttribute(params,2))
  const material=new T.ShaderMaterial({
    uniforms:{strength:{value:1},scale:{value:1}},depthWrite:false,transparent:true,blending:T.AdditiveBlending,
    vertexShader:`
    attribute vec2 params;
    uniform float strength,scale;
    varying vec3 col;
    void main(){
      col=mix(vec3(.64,.79,1.),vec3(1.,.72,.47),clamp(params.y*.56,0.,1.))*strength*pow(1.7,-params.x*.53);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      gl_PointSize=scale*max(1.6,4.35-.47*params.x);
    }`,
    fragmentShader:`
    varying vec3 col;
    void main(){
      float r=distance(gl_PointCoord,vec2(.5));
      gl_FragColor=vec4(col,exp(-r*r*16.));
    }`
  })
  const obj=new T.Points(geo,material)
  obj.matrixAutoUpdate=false
  obj.frustumCulled=false
  return obj
}

export function terrainRenderer(canvas){
  const renderer=new T.WebGLRenderer({canvas,antialias:false,alpha:false})
  const gl=renderer.getContext()
  const debug=gl.getExtension('WEBGL_debug_renderer_info')
  const low=!!debug&&/swiftshader|llvmpipe|software/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL))
  let dirty=true,previous=''
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(60,1,.065,5500)
  const light=new T.OrthographicCamera(-28,28,28,-28,.01,450)
  const target=new T.WebGLRenderTarget(low?512:1024,low?512:1024,{depthTexture:new T.DepthTexture(low?512:1024,low?512:1024)})
  const depth=new T.MeshBasicMaterial({side:T.DoubleSide})
  const grain=makeRelief(), lightMatrix=new T.Matrix4(), maps={}
  const uniforms={}
  function set(values){
    for(const [k,value] of Object.entries(values)){
      if(!uniforms[k])uniforms[k]={value}
      else uniforms[k].value=value
    }
  }
  set({grain,lightMatrix,shade:target.depthTexture,time:0})
  const sky=new T.Mesh(new T.SphereGeometry(4400,36,24),new T.ShaderMaterial({
    uniforms,side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 ray;
    void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:atmosphereShader
  }))
  const star=starlight()
  sky.renderOrder=-5
  scene.add(sky,star)
  let land,id,az,cs,sn,cache=null,clock=0
  function locate(body,site,angle){
    id=body
    az=angle
    cs=Math.cos(az)
    sn=Math.sin(az)
    land?.dispose()
    const earth=id==='earth',mars=id==='mars',venus=id==='venus'
    const map=earth?'moon':'earth'
    if(!maps[map])maps[map]=new T.TextureLoader().load(asset('textures/'+map+'.jpg'),()=>{dirty=true})
    const wet=earth&&site!==1
    set({wet:+wet,dunes:+((earth||mars)&&site===1),alpine:+(wet&&site===0),
      mars:+mars,venus:+venus,atmosphere:+(earth||mars||venus),moonMap:maps[map],
      ground:earth?v(.86,.64,.36):mars?site?v(.34,.28,.26):v(.78,.45,.28):venus?v(.68,.44,.2):v(.54,.53,.52)})
    land=buildLand(scene,id,site,kind=>new T.ShaderMaterial({
      uniforms:{...uniforms,kind:{value:kind}},
      vertexShader,fragmentShader:groundShader,side:T.DoubleSide
    }),low)
    land.group.rotation.y=-az
    cache=null
    dirty=true
  }
  function height(x,z){
    return Math.max(land.wet?0:-Infinity,land.height(x*cs+z*sn,z*cs-x*sn))
  }
  function illuminate({sun,companions,basis}){
    const earth=id==='earth',mars=id==='mars',venus=id==='venus'
    const h=sun.alt/RAD
    const day=saturate((h+11)/18), sunset=day*saturate((25-h)/17)
    const power=saturate((h+sun.diam*.5)/sun.diam)
    let zenith=v(.006,.009,.018),horizon=zenith.clone(),sunCol=v(1,1,1),tint=v(1.82,1.8,1.77)
    let glow=v(.35,.52,.71)
    let fill=blend(v(.15,.16,.18),v(.31,.33,.36),day)
    if(earth){
      zenith=blend(v(.015,.021,.063),v(.06,.32,.62),day)
      horizon=blend(v(.08,.11,.21),v(.83,.9,.95),day).lerp(v(.94,.44,.26),sunset)
      tint=blend(v(1.04,1.02,.98),v(1.77,.91,.39),sunset)
      sunCol=blend(v(1,1,1),v(1,.77,.34),sunset)
      fill=blend(v(.09,.12,.19),v(.47,.53,.61),day)
    }
    if(mars){
      zenith=blend(v(.01,.012,.02),v(.64,.39,.27),day)
      horizon=blend(v(.065,.055,.085),v(.98,.73,.49),day).lerp(v(.72,.5,.38),sunset)
      tint=blend(v(1.08,.93,.87),v(.7,.82,.97),sunset)
      sunCol=blend(v(1.,.96,.89),v(.82,.93,1.),sunset)
      fill=blend(v(.1,.12,.15),v(.51,.45,.42),day)
    }
    if(venus){
      zenith=blend(v(.06,.038,.019),v(.8,.43,.09),day)
      horizon=blend(v(.09,.045,.02),v(1,.74,.35),day)
      fill=blend(v(.07,.08,.105),v(.93,.88,.69),day)
      tint=v(.14,.12,.1)
    }
    const [a,b]=companions
    set({day,sunset,sunCol,tint,horizon,zenith,glow,fill,power,glare:venus?.14:1,
      sun:v(...sun.dir),sunRad:sun.diam*RAD*.5,
      moonDir:a?v(...a.dir):v(),moonRad:a?a.diam*RAD*.5:0,
      secondDir:b?v(...b.dir):v(),secondRad:b?b.diam*RAD*.5:0})
    land.group.children.forEach(o=>Object.assign(o.material.uniforms,uniforms))
    star.material.uniforms.strength.value=venus?0:earth||mars?1.2*(1-day):1.24-.87*power
    const [x,y,z]=basis.map(row=>row.map(c=>c*3400))
    star.matrix.set(...x,0,...y,0,...z,0,0,0,0,1)
    cache=null
    dirty=true
  }
  // Allocate the extra color/depth pass only on explicit request.
  let lens
  function createLens(){
    const buffer=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1)})
    const params={
      imageMap:{value:buffer.texture},depthMap:{value:buffer.depthTexture},
      clip:{value:new T.Vector2(camera.near,camera.far)},
      pixel:{value:new T.Vector2()},strength:{value:1}
    }
    const screen=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
      uniforms:params,depthWrite:false,depthTest:false,
      vertexShader:'varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:focusShader
    }))
    screen.frustumCulled=false
    const lensCamera=new T.OrthographicCamera(-1,1,1,-1,0,1)
    return {
      draw(){
        const w=canvas.width,h=canvas.height
        buffer.setSize(w,h)
        params.pixel.value.set(1/w,1/h)
        params.strength.value=clamp(h/885,.62,1.8)
        renderer.setRenderTarget(buffer)
        renderer.render(scene,camera)
        renderer.setRenderTarget(null)
        renderer.render(screen,lensCamera)
      },
      dispose(){
        screen.geometry.dispose()
        screen.material.dispose()
        buffer.dispose()
      }
    }
  }
  function draw(point,yaw,pitch,zoom,dt,focus=false) {
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return
    const signature=[w,h,point.x,point.y,point.z,yaw,pitch,zoom,focus].join('/')
    if(!dirty&&signature===previous&&(low||!land.wet))return camera.getEffectiveFOV()
    previous=signature
    dirty=false
    const ratio=Math.min(1.65,devicePixelRatio,Math.sqrt((low?660000:2350000)/(w*h)))
    if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio)){
      renderer.setPixelRatio(ratio)
      renderer.setSize(w,h,false)
    }
    star.material.uniforms.scale.value=ratio
    camera.aspect=w/h
    camera.fov=55
    camera.zoom=zoom
    camera.updateProjectionMatrix()
    camera.position.copy(point)
    camera.rotation.set(pitch,-yaw,0,'YXZ')
    sky.position.copy(point)
    star.matrix.setPosition(point.x,point.y,point.z)
    star.matrixWorldNeedsUpdate=true
    if(!cache||cache.distanceToSquared(point)>16){
      cache=v().copy(point)
      light.position.copy(point).addScaledVector(uniforms.sun.value,210)
      light.lookAt(point)
      light.updateMatrixWorld()
      lightMatrix.multiplyMatrices(light.projectionMatrix,light.matrixWorldInverse)
      scene.overrideMaterial=depth
      star.visible=sky.visible=false
      renderer.setRenderTarget(target)
      renderer.render(scene,light)
      renderer.setRenderTarget(null)
      star.visible=sky.visible=true
      scene.overrideMaterial=null
    }
    uniforms.time.value=(clock+=dt)
    if(focus){
      lens??=createLens()
      lens.draw()
    }else{
      if(lens){lens.dispose();lens=null}
      renderer.render(scene,camera)
    }
    return camera.getEffectiveFOV()
  }
  function destroy(){
    lens?.dispose()
    land?.dispose()
    for(const o of [sky,star]){o.geometry.dispose();o.material.dispose()}
    for(const m of Object.values(maps))m.dispose()
    grain.dispose()
    target.dispose()
    depth.dispose()
    renderer.dispose()
  }
  return {locate,height,illuminate,draw,destroy}
}
