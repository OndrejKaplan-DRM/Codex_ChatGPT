import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { extname, join, relative, resolve } from 'node:path'

const load = name => readFileSync(name,'utf8')
const media = {'.mp3':'audio/mpeg','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff':'font/woff','.woff2':'font/woff2'}
function data(file) {
  const type=media[extname(file)]
  if(!type) throw new Error('Unrecognized file '+file)
  return 'data:'+type+';base64,'+readFileSync(file).toString('base64')
}
const locales=Object.fromEntries(['stills','thumbs','textures','solar','covers','voice'].flatMap(dir=>
  readdirSync(join('dist',dir)).map(f=>{
    const file=dir+'/'+f
    return [file,data(join('dist',file))]
  })))
locales['orbit.svg']=data('dist/orbit.svg')
let html=load('dist/index.html')
const scriptPath=html.match(/<script[^>]+src="([^"]+)"/)[1]
const cssPath=html.match(/<link rel="stylesheet"[^>]+href="([^"]+)"/)[1]
const js=load(join('dist',scriptPath)).replace(/<\/script/gi,'<\\/script')
const css=load(join('dist',cssPath)).replace(/url\(["']?([^)"']+)["']?\)/g,(_,file)=>{
  if (file.startsWith('data:')) return _
  const path=resolve('dist/assets',file)
  if(relative('dist',path).startsWith('..'))throw new Error('Unexpected asset '+path)
  return 'url("'+data(path)+'")'
})
html=html.replace('./orbit.svg',locales['orbit.svg'])
  .replace(/<script[^>]+src="[^"]+"><\/script>/,'')
  .replace(/<link rel="stylesheet"[^>]+>/,()=>'<style>'+css+'</style>')
  .replace('</body>',()=>'<script type="module">\nwindow.orbitaAssets='+JSON.stringify(locales)+';\n'+js+'\n</script>\n</body>')
const licenses=['@fontsource-variable/manrope','@fontsource/ibm-plex-mono','lucide','three'].map(pkg=>
  pkg+'\n'+load('node_modules/'+pkg+'/LICENSE')).join('\n')+'\n'+load('node_modules/astronomy-engine/esm/astronomy.js').split('*/')[0]+'*/'
html=html.replace('</html>',()=> '<!--\n'+licenses.replaceAll('--','- -')+'-->\n</html>')
writeFileSync('Orbita.html',html)
console.log('Orbita.html · '+(Buffer.byteLength(html)/1048576).toFixed(1)+' MiB')
