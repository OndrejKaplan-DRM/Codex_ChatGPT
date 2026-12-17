import { shapeGeometry, irregularIds } from './shapes.js'
import { textureIds } from './textureIds.js'
import { asset } from './assets.js'
import fragment from './planet.glsl?raw'
import { worlds as bodies } from './worlds.js'

const vertex = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p*2.-1.,0.,1.);
}`

const polarRatios = [1,1,1,.99665,.9941,.9351,.902,.977,.983]
// The default camera shows the mapped hemisphere where coverage is partial.
// These presentation angles do not represent a fixed epoch or obliquity.
const poses={
  moon:[6,5,.05],phobos:[22,16,0],deimos:[18,15,.01],
  io:[10,14,.2],europa:[-9,15,.1],ganymede:[13,-9,.25],callisto:[12,10,.07],
  mimas:[14,8,.2],enceladus:[21,-39,.07],tethys:[4,13,.1],dione:[-17,7,.2],
  rhea:[4,-4,.09],titan:[16,6,.1],iapetus:[3,17,.49],
  miranda:[14,-77,.96],ariel:[7,-70,.42],umbriel:[-5,-58,.03],titania:[12,-73,.04],oberon:[8,-57,.18],
  triton:[6,-46,.05],charon:[22,22,.05],ceres:[11,4,.2],pluto:[-17,18,.528],
  haumea:[15,19,.028],makemake:[11,10,.05],eris:[6,8,.14],vesta:[-18,-26,.08],
  pallas:[9,17,.04],eros:[21,5,0],bennu:[18,26,.1],arrokoth:[19,-69,0],halley:[16,-5,.04],'67p':[19,8,.02],
}
export const initialAngles = [
  // roll, camera elevation (degrees), initial texture longitude in turns
  [7, 8, .12], [0, 4, .58], [-3, 0, .1], [23, 16, .051],
  [22, 7, .18], [9, 3, 0], [24, 16, .3], [-82, 21, .03], [28, 12, .18],
  ...bodies.slice(9).map(b=>poses[b.id]||[0,8,0]),
]

// Orthographic projection on the same camera as the analytic globe shader.
// Keep the original material coordinates on irregular VTAD models.
const meshVertex = `#version 300 es
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec2 uv;
uniform vec2 size;
uniform float radius,roll,incline,rotation;
out vec3 localPosition,viewNormal;
out vec2 texcoord;
void main(){
  float sr=sin(roll),cr=cos(roll),si=sin(incline),ci=cos(incline);
  float a=-6.28318530718*rotation, s=sin(a), c=cos(a);
  vec3 up=vec3(-sr*ci,cr*ci,si),right=vec3(cr,sr,0.);
  vec3 front=cross(right,up);
  mat3 view=mat3(c*right-s*front,up,s*right+c*front);
  vec3 p=view*position;
  gl_Position=vec4(p.xy*(2.*radius)/size,-p.z*.5,1.);
  viewNormal=view*normal;
  localPosition=position;
  texcoord=uv;
}`

const meshFragment = `#version 300 es
precision highp float;
in vec3 localPosition,viewNormal;
in vec2 texcoord;
uniform sampler2D surface;
uniform bool synthetic;
uniform vec3 tint;
out vec4 color;

float hash(vec3 p){
  p=fract(p*vec3(.1031,.1030,.0973));
  p+=dot(p,p.yxz+33.33);
  return fract((p.x+p.y)*p.z);
}
float noise(vec3 p){
  vec3 i=floor(p), f=fract(p);
  vec3 u=f*f*(3.-2.*f);
  vec3 x=vec3(1.,0.,0.), y=x.yxz, z=x.yzx;
  return mix(mix(mix(hash(i),hash(i+x),u.x),mix(hash(i+y),hash(i+x+y),u.x),u.y),
    mix(mix(hash(i+z),hash(i+x+z),u.x),mix(hash(i+y+z),hash(i+1.),u.x),u.y),u.z);
}
void main(){
  vec3 n=normalize(viewNormal);
  vec3 base=texture(surface,texcoord).rgb;
  if(synthetic){
    // Grain in object space for the three illustrative rocks without maps.
    vec3 p=localPosition*13.;
    float relief=noise(p)*.37+noise(p*2.9)*.3+noise(p*8.6)*.19+noise(p*24.4)*.14;
    base=tint*(.42+.86*relief);
    n=normalize(n+vec3(dFdx(relief),dFdy(relief),0.)*1.7);
  }
  vec3 light=normalize(vec3(-.72,.44,.55));
  float day=pow(smoothstep(-.072,1.,dot(n,light)),.38);
  float edge=pow(1.-clamp(n.z,0.,1.),3.);
  vec3 rgb=vec3(.009,.013,.024)+base*(.058+day*1.095);
  rgb+=vec3(.12,.17,.29)*edge*(1.-day)*.31;
  color=vec4(rgb,1.);
}`

// Only the selected irregular body retains GPU buffers.
function createMesh(gl,program) {
  const vao=gl.createVertexArray()
  const buffers=[0,1,2,3].map(()=>gl.createBuffer())
  let current,count
  const uniform=Object.fromEntries(['size','radius','roll','incline','rotation','surface','synthetic','tint']
    .map(name=>[name,gl.getUniformLocation(program,name)]))
  return function drawMesh(body,texture,radius,roll,tilt,rotation){
    gl.useProgram(program)
    gl.bindVertexArray(vao)
    if(current!==body.id){
      const shape=shapeGeometry(body.id,180)
      for(const [index,field] of ['positions','normals','uv'].entries()){
        gl.bindBuffer(gl.ARRAY_BUFFER,buffers[index])
        gl.bufferData(gl.ARRAY_BUFFER,shape[field],gl.STATIC_DRAW)
        gl.enableVertexAttribArray(index)
        gl.vertexAttribPointer(index,index===2?2:3,gl.FLOAT,false,0,0)
      }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,buffers[3])
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,shape.indices,gl.STATIC_DRAW)
      count=shape.indices.length
      current=body.id
    }
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D,texture)
    gl.uniform1i(uniform.surface,0)
    gl.uniform1i(uniform.synthetic,!textureIds.includes(body.id))
    gl.uniform3fv(uniform.tint,body.color.slice(1).match(/../g).map(hex=>parseInt(hex,16)/255))
    gl.uniform2f(uniform.size,gl.drawingBufferWidth,gl.drawingBufferHeight)
    gl.uniform1f(uniform.radius,radius)
    gl.uniform1f(uniform.roll,roll*Math.PI/180)
    gl.uniform1f(uniform.incline,tilt*Math.PI/180)
    gl.uniform1f(uniform.rotation,rotation%1)
    gl.enable(gl.DEPTH_TEST)
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0)
    gl.disable(gl.DEPTH_TEST)
    gl.bindVertexArray(null)
  }
}

function compile(gl,vertex,fragment) {
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER,fragment]]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader))
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program))
  return program
}

export function glRenderer(canvas) {
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,premultipliedAlpha:false,depth:true})
  if (!gl) return null
  let drawMesh
  const program=compile(gl,vertex,fragment)
  const uniform = Object.fromEntries(['size','radius','roll','incline','rotation','polar','body','surface','rings','clouds','night']
    .map(name => [name,gl.getUniformLocation(program,name)]))
  const debug=gl.getExtension('WEBGL_debug_renderer_info')
  const renderer=debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):''
  // Keep only the selected world's GPU maps. A single 4K map with mipmaps
  // occupies about 43 MiB even when its JPEG is only 1 MiB.
  const cache = new Map()
  const software=/SwiftShader|llvmpipe|Software/i.test(renderer)
  let fence=null
  function texture(id) {
    if (cache.has(id)) return cache.get(id).promise
    if(id==='solid'){
      const tex=gl.createTexture()
      gl.bindTexture(gl.TEXTURE_2D,tex)
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]))
      cache.set(id,{texture:tex,promise:Promise.resolve(tex)})
      return tex
    }
    const img = new Image()
    img.src = asset('textures/'+id+(id==='ring'?'.png':'.jpg'))
    const entry = {}
    entry.promise = img.decode().then(() => {
      if (cache.get(id)!==entry) return null
      const tex = gl.createTexture()
      entry.texture=tex
      gl.bindTexture(gl.TEXTURE_2D,tex)
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
      gl.generateMipmap(gl.TEXTURE_2D)
      if(gl.getError()!==gl.NO_ERROR){
        gl.deleteTexture(tex)
        throw new Error('Texturu se nepodařilo nahrát do grafické paměti.')
      }
      return tex
    }).catch(e => {
      if(cache.get(id)===entry)cache.delete(id)
      throw e
    })
    cache.set(id,entry)
    return entry.promise
  }
  return {
    software,
    ready() {
      if(!fence)return true
      if(gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED)return false
      gl.deleteSync(fence)
      fence=null
      return true
    },
    load: async index => {
      const extra = index===6 ? ['ring'] : index===3 ? ['earth_clouds','night'] : []
      const id=bodies[index].id
      if(irregularIds.includes(id)) drawMesh??=createMesh(gl,compile(gl,meshVertex,meshFragment))
      const maps=[textureIds.includes(id)?id:'solid',...extra]
      for(const [key,entry] of cache) {
        if(maps.includes(key)) continue
        if(entry.texture) gl.deleteTexture(entry.texture)
        cache.delete(key)
      }
      return Promise.all(maps.map(texture))
    },
    draw(index,textures,radius,[roll,tilt,rotation]=initialAngles[index]){
      gl.viewport(0,0,canvas.width,canvas.height)
      const body=bodies[index]
      if(irregularIds.includes(body.id)){
        drawMesh(body,textures[0],radius,roll,tilt,rotation)
      } else {
        gl.useProgram(program)
        gl.uniform2f(uniform.size,canvas.width,canvas.height)
        gl.uniform1f(uniform.radius,radius)
        gl.uniform1f(uniform.roll,roll*Math.PI/180)
        gl.uniform1f(uniform.incline,tilt*Math.PI/180)
        gl.uniform1f(uniform.rotation,rotation%1)
        gl.uniform1f(uniform.polar,polarRatios[index]??1)
        gl.uniform1i(uniform.body,index)
        const maps = index===3 ? ['surface','clouds','night'] : ['surface','rings']
        textures.forEach((tex,i)=>{
          gl.activeTexture(gl.TEXTURE0+i)
          gl.bindTexture(gl.TEXTURE_2D,tex)
          gl.uniform1i(uniform[maps[i]],i)
        })
        gl.drawArrays(gl.TRIANGLES,0,3)
      }
      if(software){
        if(fence)gl.deleteSync(fence)
        fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
        gl.flush()
      }
    }
  }
}
