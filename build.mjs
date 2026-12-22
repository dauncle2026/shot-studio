import { build } from 'esbuild'
import fs from 'node:fs'

const read = p => fs.readFileSync(p, 'utf8')

const result = await build({
  entryPoints: ['main.js'],
  bundle: true,
  minify: true,
  write: false,
  loader: { '.png': 'dataurl', '.bin': 'binary', '.jpg': 'dataurl' }
})

const html =
  read('page.html')
    .replace('/*style*/', read('style.css') + '\n' + read('subject.css'))
    .replace('/*script*/', () => result.outputFiles[0].text.replaceAll('</script', '<\\/script')) +
  '<!-- ' + read('node_modules/three/LICENSE') + ' -->' +
  '<!-- Microsoft Rocketbox Male_Adult_02, posed and refined. https://github.com/microsoft/Microsoft-Rocketbox\n' +
  read('assets/Rocketbox-LICENSE.txt') + ' -->'

fs.writeFileSync('index.html', html)
