const assert=require('node:assert/strict')
module.exports=function workshopChecks(data,icon){
 const {products,salvage,byGain,batchPrice,shardPrice,afterSale,material,farmBySlug,fallbackMarket,
  skinRates,combatRates,skinObservations,combatObservations,suppliesAtShop}=data
 const market=(quotes)=>({quotes,source:'fg',at:1})
 assert.equal(products.length,25)
 assert.equal(new Set(products.map(p=>p.spell)).size,products.length)
 assert.equal(salvage.length,32)
 assert.equal(new Set(salvage.map(q=>q.id)).size,salvage.length)
 for(const p of products){
  assert(p.parts.length&&p.rank>0&&p.hours>=0&&p.count>0&&new URL(p.link).protocol==='https:')
  for(const id of [p.out,...p.parts.map(v=>v[0])]){
   assert(material[id]&&!/[a-z]{3,}/i.test(material[id]),id+' название')
   icon(id)
  }
  for(const own of [true,false]){
   const value=batchPrice(p,fallbackMarket,own)
   assert.equal(value.parts.reduce((n,x)=>n+x.cost,0),value.cost)
   assert.equal(value.net,afterSale(value.ask,p.count))
   if(value.gain!==null)assert.equal(value.gain,value.net-value.cost)
   assert.equal(batchPrice(p,market({}),own).gain,null)
  }
 }
 for(const s of salvage){
  const spot=farmBySlug(s.slug)
  assert(s.boss&&spot&&spot.type===0&&s.lv>=36&&s.lv<=60&&s.sale>0)
  assert.equal(s.shard,s.lv<=40?11177:s.lv<=45?11178:s.lv<=50?14343:14344)
  for(const id of [s.id,s.shard]){assert(material[id],String(id));icon(id)}
  assert.equal(shardPrice(s,market({})).gain,null)
  assert.equal(shardPrice(s,market({[s.shard]:[10000,1,null]})).gain,9500-s.sale)
 }
 const oil=products.find(p=>p.spell===7837)
 assert.deepEqual(oil.parts,[[6359,2],[3371,1]])
 assert.equal(oil.count,2)
 const shadow=market({6359:[100,12,100],3371:[60,30,1],6371:[160,30,18]})
 const bag=batchPrice(oil,shadow,true),buy=batchPrice(oil,shadow,false)
 assert.equal(bag.net,304)
 assert.equal(bag.gain,304-190-suppliesAtShop[3371])
 assert.equal(buy.gain,304-200-suppliesAtShop[3371])
 assert.deepEqual(bag.parts.map(p=>p.source),['bag','shop'])
 assert.deepEqual(buy.parts.map(p=>p.source),['auction','shop'])
 shadow.quotes[3371]=[1,5,8]
 shadow.quotes[6359]=[1,1,0]
 assert.equal(batchPrice(oil,shadow,false).gain,null)
 assert.equal(batchPrice(oil,shadow,true).cost,2*data.sellRaw[6359]+1)
 assert.equal(batchPrice(oil,shadow,true).thin,true)
 assert.deepEqual([null,-1,0,12,null,1].map(gain=>({gain})).sort(byGain).map(v=>v.gain),[12,1,0,-1,null,null])
 assert.equal(Object.keys(combatObservations).length,133)
 assert.equal(Object.keys(skinObservations).length,102)
 for(const [key,record] of Object.entries(combatObservations)){
  assert(record.kills>0&&record.goods.length>0)
  for(const it of record.goods)assert(combatRates[key].items.some(([id,q])=>id===it&&q>0),key+' '+it)
 }
 for(const [key,record] of Object.entries(skinObservations)){
  assert(record.skins>=30&&record.goods.length>0)
  for(const it of record.goods)assert(skinRates[key].some(([id,q])=>id===it&&q>0),key+' '+it)
 }
 assert(combatRates.bfd.targets.includes(4809)&&!combatRates.bfd.targets.includes(4977))
 assert(!combatRates.stratholme.items.some(([id])=>id===12808))
 assert(!farmBySlug('stratholme').loot.includes(12808))
 for(const id of [6498,6499,6500])assert(skinRates[id].find(([k])=>k===15417)[1]>100)
 console.log('OK • мастерская · '+products.length+' рецептов и '+salvage.length+' предмета · свои материалы, выкуп, торговец, нет цены, комиссия, частота добычи')
}
