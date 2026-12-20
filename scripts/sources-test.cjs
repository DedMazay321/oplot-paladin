const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
module.exports=function sources(data,folder){
 const kinds=new Set(),lotuses=new Set()
 for(const g of Object.values(data.gatherFor)){
  for(const item of g.items){
   const id=item.objectId
   kinds.add(id)
   const extra=data.nodeExtras(id,g.map,g.kind===10)
   assert(extra.every(v=>v&&/[а-яё]/i.test(v)),item.name)
   assert.equal(new Set(extra).size,extra.length)
   assert.equal(extra.some(t=>t.includes('Лотосовый коготь')),g.map===2482&&g.kind===10)
   if(data.offersLotus(id))lotuses.add(id)
  }
  assert.equal(!!g.lotus,g.items.some(n=>data.offersLotus(n.objectId)))
 }
 assert.equal(kinds.size,42)
 assert.equal(lotuses.size,9)
 assert(data.nodeExtras(324,0,false).includes('Массивный камень'))
 const html=fs.readFileSync(path.join(folder,'razvedka.html'),'utf8')
 assert(!/\/api\/progress|\.chatgpt\.site|actions\+?=|\bAPL\b|Мой паладин/i.test(html))
 assert(html.includes('← К маршрутам')&&!html.includes('.openSite{display:none}'),'На телефоне должен быть виден возврат к маршрутам')
 const start=html.lastIndexOf('})({"routes":')
 const end=html.indexOf(');\n</script>',start)
 assert(start>0&&end>start)
 const [survey,assets]=JSON.parse('['+html.slice(start+3,end)+']')
 assert.equal(survey.market.at,data.fallbackMarket.at)
 const routes=survey.routes.filter(r=>!r.known)
 assert.equal(routes.length,28)
 assert.equal(routes.filter(r=>r.mode==='group').length,8)
 const ids=new Set(survey.routes.map(r=>r.id))
 assert.equal(ids.size,survey.routes.length)
 for(const file of [...Object.values(assets.maps),...Object.values(assets.icons)]){
  assert(/^\.\/(?:maps|gear)\/[a-z0-9-]+\.(?:webp|png)$/.test(file))
  assert(fs.statSync(path.join(folder,file)).size>200,file)
 }
 for(const r of survey.routes){
  const vendor=survey.shops[r.hub]
  assert(assets.maps[r.map]&&assets.maps[vendor.map]&&vendor.at.length===2)
  assert(ids.has(r.alt))
  assert(!r.related||data.farmBySlug(r.related[0]))
  assert(r.points.every(([x,y])=>x>=0&&x<=100&&y>=0&&y<=100))
  assert(r.refs.every(([key])=>survey.refs[key]?.startsWith('https://')))
  for(const f of r.floors||[])assert(assets.maps[f.key])
  for(const row of r.options){
   assert(survey.mon[row.id].link.startsWith('https://'))
   assert(row.rate>0&&row.mean>0&&row.pace>0)
   assert(assets.icons[row.it]&&survey.market.quotes[row.it]?.[0]>0)
  }
 }
 console.log('OK • 42 ресурса, условия сбора лотосов, 28 новых карт маршрутов, 2 сравнения, ссылки, добыча и торговцы')
}
