// Usage: node deti/build.mjs [output.html]. No network or bundler needed.
import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const read = (file,encoding='utf8') => readFile(new URL(file,import.meta.url),encoding)
export async function standalone() {
  const font = await read('nunito.woff','base64')
  const css = (await read('space.css')).replace('nunito.woff','data:font/woff;base64,'+font)
  const license = await read('OFL.txt')
  let html = await read('index.html')
  const scripts = []
  for (const [tag,src] of html.matchAll(/<script defer src="([^"]+)"><\/script>/g)) {
    scripts.push(await read(src))
    html=html.replace(tag,'')
  }
  return html.replace('<link rel="stylesheet" href="space.css">',()=>`<style>\n/* ${license} */\n${css}\n</style>`)
    .replace('</body>',()=>`<script>\n${scripts.join('\n;\n')}\n</script>\n</body>`)
}
if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const output = process.argv[2] || new URL('../Slunecni-soustava.html',import.meta.url)
  const data = await standalone()
  await writeFile(output,data)
  console.log(`${output} (${Buffer.byteLength(data)} bytes)`)
}
