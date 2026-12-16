import { asset } from './assets.js'
import fragment from './planet.glsl?raw'
import { bodies } from './bodies.js'

const vertex = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p*2.-1.,0.,1.);
}`

const polarRatios = [1,1,1,.99665,.9941,.9351,.902,.977,.983]
export const initialAngles = [
  // roll, camera elevation (degrees), initial texture longitude in turns
  [7, 8, .12], [0, 4, .58], [-3, 0, .1], [23, 16, .051],
  [22, 7, .18], [9, 3, 0], [24, 16, .3], [-82, 21, .03], [28, 12, .18],
]

export function glRenderer(canvas) {
  const gl = canvas.getContext('webgl2', {alpha:true,antialias:false,premultipliedAlpha:false,depth:false})
  if (!gl) return null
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
  gl.useProgram(program)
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
      const maps=[bodies[index].id,...extra]
      for(const [key,entry] of cache) {
        if(maps.includes(key)) continue
        if(entry.texture) gl.deleteTexture(entry.texture)
        cache.delete(key)
      }
      return Promise.all(maps.map(texture))
    },
    draw(index,textures,radius,[roll,tilt,rotation]=initialAngles[index]){
      gl.viewport(0,0,canvas.width,canvas.height)
      gl.uniform2f(uniform.size,canvas.width,canvas.height)
      gl.uniform1f(uniform.radius,radius)
      gl.uniform1f(uniform.roll,roll*Math.PI/180)
      gl.uniform1f(uniform.incline,tilt*Math.PI/180)
      gl.uniform1f(uniform.rotation,rotation%1)
      gl.uniform1f(uniform.polar,polarRatios[index])
      gl.uniform1i(uniform.body,index)
      const maps = index===3 ? ['surface','clouds','night'] : ['surface','rings']
      textures.forEach((tex,i)=>{
        gl.activeTexture(gl.TEXTURE0+i)
        gl.bindTexture(gl.TEXTURE_2D,tex)
        gl.uniform1i(uniform[maps[i]],i)
      })
      gl.drawArrays(gl.TRIANGLES,0,3)
      if(software){
        if(fence)gl.deleteSync(fence)
        fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
        gl.flush()
      }
    }
  }
}
