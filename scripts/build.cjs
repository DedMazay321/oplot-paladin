const fs = require('node:fs')
const path = require('node:path')
const {createHash} = require('node:crypto')
const esbuild = require('esbuild')
const docs = path.resolve(__dirname, '../docs')
const source = path.resolve(__dirname, '../src')
const read = f => fs.readFileSync(path.join(source, f),'utf8')
const write = (f,content) => fs.writeFileSync(path.join(docs,f),content)
const version = name => createHash('sha256').update(fs.readFileSync(path.join(docs,name))).digest('hex').slice(0,12)
const styles = ['globals','navigation','farms','farm-map','trips','backup','alchemy','classes','raid','gather','skinning','sim','ranking','duo','harvest','gear-import','market','workshop']
const css = styles.map(name => read(name+'.css')).join('\n')
for (const [,url] of css.matchAll(/url\(['"]?([^'")]+)/g)) {
  if (!url.startsWith('./') || !fs.existsSync(path.join(docs,url))) throw Error('Нет файла '+url)
}
write('oplot.css',esbuild.transformSync(css,{loader:'css',minify:true,charset:'utf8'}).code)
esbuild.buildSync({
  entryPoints:[path.join(source,'main.tsx')],
  outfile:path.join(docs,'oplot.js'),
  bundle:true, jsx:'automatic', format:'iife', target:'es2020',
  define:{'process.env.NODE_ENV':'"production"'},
  platform:'browser', minify:true, legalComments:'eof', charset:'utf8'
})
write('THIRD-PARTY.txt',['react','react-dom','scheduler','lucide-react','zod'].map(pkg=>
  pkg+'\n\n'+fs.readFileSync(path.resolve(__dirname,'../node_modules',pkg,'LICENSE'),'utf8')
).join('\n\n'))
write('index.html',read('index.html').replace('CSS_VERSION',version('oplot.css')).replace('JS_VERSION',version('oplot.js')))
write('.nojekyll','')
