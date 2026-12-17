import { build } from 'esbuild'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
const bundle = await build({
 entryPoints:['src/app.js'], bundle:true, minify:true, write:false, legalComments:'inline', target:'es2021'
})
const html=await readFile('src/page.html','utf8')
const credits=await Promise.all(['three','lucide'].map(async pkg=>pkg+'\n'+await readFile('node_modules/'+pkg+'/LICENSE','utf8')))
const css=await readFile('src/style.css','utf8')
const out=html.replace('<!-- CSS -->',()=>'<style>'+css+'</style>').replace('<!-- JS -->',()=>'<script>'+bundle.outputFiles[0].text+'</script>')
await mkdir('dist',{recursive:true})
await writeFile('dist/index.html',out+'\n<!--\n'+credits.join('\n')+'\n-->')
console.log('Built dist/index.html')
