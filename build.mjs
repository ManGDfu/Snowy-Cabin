import { build } from 'esbuild'
import { readFile, writeFile } from 'node:fs/promises'
const bundle = await build({
  entryPoints: ['src/app.js'],
  bundle: true,
  minify: true,
  write: false,
  legalComments: 'inline',
  target: 'es2021',
})
const html = await readFile('src/page.html', 'utf8')
const credits = await Promise.all(
  ['three', 'lucide'].map(
    async (pkg) => pkg + '\n' + (await readFile('node_modules/' + pkg + '/LICENSE', 'utf8')),
  ),
)
credits.push('tracking.js\n' + (await readFile('node_modules/tracking/LICENSE.md', 'utf8')))
const css = await readFile('src/style.css', 'utf8')
const out = html
  .replace('<!-- CSS -->', () => '<style>' + css + '</style>')
  .replace('<!-- JS -->', () => '<script>' + bundle.outputFiles[0].text + '</script>')
if (!out.includes('<script>') || !out.includes('<style>')) throw Error('模板缺少构建占位符')
await writeFile('index.html', out + '\n<!--\n' + credits.join('\n') + '\n-->')
console.log('Built index.html')
