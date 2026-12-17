import fragment from './blackHole.glsl?raw'
import { WIDTH, HEIGHT, trace } from './blackHolePhysics.js'

function seedRandom(){
  let seed=4532
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
}

// A repeatable, tileable noise field for atmospheric and disk illustrations.
function textures() {
  const rand=seedRandom()
  const noise=Float32Array.from({length:65536},rand)
  function field(x,y,octaves) {
    let v=0,a=.49
    for(let i=0;i<octaves;i++){
      const xi=Math.floor(x),yi=Math.floor(y)
      let s=x-xi,t=y-yi
      s=s*s*(3-2*s); t=t*t*(3-2*t)
      const u=xi&255,w=(xi+1)&255,k=(yi&255)*256,l=((yi+1)&255)*256
      v+=a*((noise[u+k]*(1-s)+noise[w+k]*s)*(1-t)+(noise[u+l]*(1-s)+noise[w+l]*s)*t)
      a*=.54
      x*=2;y*=2
    }
    return v
  }
  const pixels=new Uint8Array(1024*1024)
  for(let i=0;i<pixels.length;i++){
    const x=i%1024,y=i>>10
    pixels[i]=Math.max(0,Math.min(255,255*(field(x/4,y/4,3)*.65+field(x/8,y/8,5)*.24+noise[(i%1024+Math.floor(i/1024)*199)&65535]*.11)))
  }
  const w=3072,h=1536
  const sky=document.createElement('canvas')
  sky.width=w;sky.height=h
  const ctx=sky.getContext('2d')
  const im=ctx.createImageData(w,h)
  const data=im.data
  for(let x=0;x<w;x++){
    const offset=.08*Math.sin(2*Math.PI*x/w+.5)
    const edge=Math.max(0,1-x/320)
    const blend=edge*edge*(3-2*edge)
    for(let y=0;y<h;y++){
      const i=4*(x+y*w)
      const b=y/h-.5+offset
      const haze=Math.exp(-22*b*b)
      const a=field(x/12,y*.071,3)
      // Blend the non-periodic low-frequency layer across the azimuth seam.
      let streak=field(x*.012,y*.03,5)
      if(blend)streak+=blend*(field((x+w)*.012,y*.03,5)-streak)
      const n=(.46*a+.54*streak)**3
      const f=110*n*haze+rand()*2.5
      const gold=.5+.5*Math.sin(.014*x+streak*4)
      data[i]=5+f*(.55+.45*gold)
      data[i+1]=8+f*.79
      data[i+2]=13+f*(1.35-.5*gold)
      data[i+3]=255
    }
  }
  ctx.putImageData(im,0,0)
  for(let i=0;i<29000;i++){
    const x=w*rand(),y=h*Math.acos(2*rand()-1)/Math.PI
    const radius=.32+rand()**5*.93
    const c=rand()
    if(i<190){
      const size=5+rand()*13
      const bloom=ctx.createRadialGradient(x,y,0,x,y,size)
      bloom.addColorStop(0,'#e1f3ffd8')
      bloom.addColorStop(.21,'#96c9ff36')
      bloom.addColorStop(1,'#699fe400')
      ctx.fillStyle=bloom
      ctx.fillRect(x-size,y-size,size*2,size*2)
    }
    ctx.fillStyle=c>.89?'#ffcdab':c>.3?'#dceaff':'#95b3ff'
    ctx.globalAlpha=.35+rand()*.65
    ctx.beginPath()
    ctx.arc(x,y,radius,0,2*Math.PI)
    ctx.fill()
  }
  return {pixels,sky}
}

export function lensRenderer(canvas) {
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false})
  if (!gl) return null
  const program=gl.createProgram()
  const vertex=`#version 300 es
  void main(){
    gl_Position=vec4(vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.,0.,1.);
  }`
  for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const sh=gl.createShader(type)
    gl.shaderSource(sh,src)
    gl.compileShader(sh)
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(sh))
    gl.attachShader(program,sh)
    gl.deleteShader(sh)
  }
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  const uniforms=Object.fromEntries(['lens','focus','angles','observer','phase','disk','sky','traceTable','noiseMap'].map(k=>[k,gl.getUniformLocation(program,k)]))
  const {pixels,sky}=textures()
  const cards=[]
  for(const [unit,name] of ['traceTable','noiseMap','sky'].entries()){
    const tex=gl.createTexture()
    cards.push(tex)
    gl.activeTexture(gl.TEXTURE0+unit)
    gl.bindTexture(gl.TEXTURE_2D,tex)
    gl.uniform1i(uniforms[name],unit)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,unit===0?gl.NEAREST:gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,unit===0?gl.NEAREST:gl.LINEAR_MIPMAP_LINEAR)
    if(unit===0)gl.texImage2D(gl.TEXTURE_2D,0,gl.R32F,WIDTH,HEIGHT+1,0,gl.RED,gl.FLOAT,null)
    if(unit===1)gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,1024,1024,0,gl.RED,gl.UNSIGNED_BYTE,pixels)
    if(unit===2)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,sky)
    if(unit>0)gl.generateMipmap(gl.TEXTURE_2D)
  }
  const data=new Float32Array(WIDTH*(HEIGHT+1))
  const debug=gl.getExtension('WEBGL_debug_renderer_info')
  const slow=debug&&/SwiftShader|llvmpipe|Software/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL))
  let previous='',fence
  return {
    slow,
    ready() {
      if(!fence)return true
      if(gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED)return false
      gl.deleteSync(fence)
      fence=null
      return true
    },
    draw(state,params){
      const key=state.r+'_'+state.E
      if(previous!==key){
        trace(state,data)
        gl.activeTexture(gl.TEXTURE0)
        gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,WIDTH,HEIGHT+1,gl.RED,gl.FLOAT,data)
        previous=key
      }
      const {x,y,focus,yaw,pitch,tilt,phase,disk}=params
      gl.viewport(0,0,canvas.width,canvas.height)
      gl.uniform2f(uniforms.lens,x,canvas.height-y)
      gl.uniform1f(uniforms.focus,focus)
      gl.uniform1f(uniforms.phase,phase)
      gl.uniform1f(uniforms.disk,disk?1:0)
      gl.uniform3f(uniforms.angles,yaw,pitch,tilt)
      gl.uniform4f(uniforms.observer,state.r,state.E,state.v,state.shadow)
      gl.drawArrays(gl.TRIANGLES,0,3)
      if(slow){
        fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
        gl.flush()
      }
    },
    destroy(){
      if(fence)gl.deleteSync(fence)
      for(const tex of cards)gl.deleteTexture(tex)
      gl.deleteProgram(program)
    },
  }
}
