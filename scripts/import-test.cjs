const assert=require('node:assert/strict')
const zlib=require('node:zlib')
const fs=require('node:fs')
const path=require('node:path')
const cat=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../docs/equipment-60.js'),'utf8').replace(/^export default /,''))
// Minimal binary fixtures for WoWSims IndividualSimSettings / Player / EquipmentSpec.
function number(n){
 let next=BigInt.asUintN(64,BigInt(n))
 const bytes=[]
 while(next>127){bytes.push(Number(next&127n)|128);next>>=7n}
 return bytes.concat(Number(next))
}
const field=(n,v)=>[...number(n*8),...number(v)]
const message=(n,v)=>[...number(n*8+2),...number(v.length),...v]
function link(items,hero=2){
 const list=items.flatMap(p=>message(1,p?[...field(1,p.id),...field(2,p.suffix),...field(3,p.enchant)]:[]))
 const player=[...message(51,[65,66,67]),...field(2,hero),...message(3,list)]
 return 'https://www.wowsims.com/forever/paladin/protection/#'+zlib.deflateSync(Buffer.from([...field(15,1),...message(3,player)])).toString('base64')
}
const json=(items,addon=false)=>JSON.stringify(addon?{class:'paladin',name:'Test',realm:'Nowhere',professions:[{name:'mining'}],gear:{items:items.map(p=>p?{id:p.id,enchant:p.enchant,random_suffix:p.suffix}:null)},level:60,flavor:'forever'}:{player:{class:'ClassPaladin',equipment:{items:items.map(p=>p?{id:p.id,enchant:p.enchant,randomSuffix:p.suffix}:{})}}})
module.exports=async function testImport(data){
 const {readOutfit,equipPatch,equipmentFrom,normalizeOutfit,compareGear,simTarget,simSets,simRevision,copyOf,backup,readClass,writeClass,merge,iconFor,propsFor,markImported,targetsFor,classBuilds,hasKey,paidKey,slots,simClasses}=data
 assert.equal(cat.revision,simRevision)
 assert.equal(cat.labels.length,40)
 assert.equal(Object.keys(cat.items).length,11479)
 for(const [id,stat,penalty] of [[278239,2,-20],[278475,13,-5],[278923,13,-15]]){
  const values=cat.items[id][6]
  assert(values.some((n,k)=>!(k%2)&&n===stat&&values[k+1]===penalty),id+' · штраф')
 }
 assert.equal(cat.items[278239][3],65)
 assert.equal(data.raidEntries[278411].boss,10)
 for(const [id,e] of Object.entries(cat.items)){
  assert(/[а-яё]/i.test(e[0]))
  const image=iconFor(+id,cat)
  if(image)assert(fs.existsSync(path.resolve(__dirname,'../docs',image)),image)
  assert(e[6].length%2===0&&e[6].every(Number.isFinite))
 }
 let count=0
 for(const [key,v] of Object.entries(simSets)){
  const items=simTarget(+key,cat)
  assert.deepEqual(normalizeOutfit(items,cat).items,items)
  const all=compareGear(items,items,cat)
  assert.equal(all.todo.length,0,key)
  assert.equal(all.applied,all.effects)
  assert.equal(all.partial,false,key)
  assert(!all.stats.some(s=>s.diff!==0))
  assert.equal(all.matches,v.items.filter(Boolean).length)
  const swapped=items.slice()
  for(let n of [10,12]){swapped[n]=items[n+1];swapped[n+1]=items[n]}
  assert.equal(compareGear(swapped,items,cat).todo.length,0)
  for(const raw of [json(items,true),json(items,false),link(items)]){
   const draft=await readOutfit(raw)
   assert.equal(draft.hero,'paladin')
   assert.deepEqual(draft.items,items)
   assert(!JSON.stringify(draft).includes('Nowhere'))
  }
  count++
 }
 const pal=simTarget(22,cat)
 const short=await readOutfit(json(pal.slice(0,16),true))
 assert.deepEqual(normalizeOutfit(short.items,cat).items,pal.slice(0,16).concat(null))
 assert.equal(normalizeOutfit([pal[0],null,pal[2]],cat).items[1],null)
 assert.equal(data.destinations({},'импорт экипировки').filter(v=>v.href.endsWith('/gear/import')).length,9)
 const change=pal.slice()
 change[0]={...change[0],enchant:0}
 const delta=compareGear(change,pal,cat)
 assert.equal(delta.todo.length,1)
 assert.equal(delta.todo[0].state,'enchant')
 assert(delta.stats.some(row=>row.diff))
 assert(compareGear(change,pal,cat,false).stats.every(row=>!row.diff))
 const druid=simTarget(3,cat)
 assert.equal(druid[6].suffix,13015)
 assert(propsFor(druid[6],cat,false).stats['Выносливость']>0)
 const wrong=druid.slice()
 wrong[6]={...wrong[6],suffix:0}
 assert.equal(compareGear(wrong,druid,cat).todo[0].state,'suffix')
 assert(compareGear(wrong,druid,cat).partial)
 const partial=pal.slice()
 partial[1]={id:999999,enchant:0,suffix:-10}
 partial[0]=null
 const mixed=await readOutfit(link(partial))
 assert.deepEqual(mixed.items,partial)
 const result=compareGear(partial,pal,cat)
 assert.deepEqual(result.unknown,[999999])
 assert.equal(result.todo[0].state,'empty')
 assert.equal(result.todo.length,2)
 const two=Object.keys(simSets).map(id=>simTarget(+id,cat)).find(items=>cat.items[items[14].id][2]===4)
 assert(two&&!two[15])
 assert.throws(()=>normalizeOutfit([...two.slice(0,15),pal[15],two[16]],cat))
 assert.equal(compareGear(pal,two,cat).rows[15].state,'skip')
 const one=Object.keys(simSets).map(id=>simTarget(+id,cat)).find(items=>items[15]&&[14,15].every(i=>cat.items[items[i].id][2]===2))
 assert(one)
 const weapons=one.slice()
 weapons[14]=one[15];weapons[15]=one[14]
 assert.equal(compareGear(weapons,one,cat).todo.length,0)
 assert.deepEqual(normalizeOutfit([pal[14],pal[15]],cat).items.slice(14,16),pal.slice(14,16))
 assert.throws(()=>normalizeOutfit([pal[0],pal[0]],cat))
 const missing=await readOutfit(JSON.stringify({items:{1:{id:123},3:{id:205},17:{id:340}}}))
 assert.equal(missing.items[1],null)
 assert.equal(missing.items[2].id,205)
 assert.equal(missing.items[16].id,340)
 for(const [id,hero] of Object.entries(simClasses)){
  const parsed=await readOutfit(link(partial,+id))
  assert.equal(parsed.hero,hero)
  for(const b of classBuilds[hero]){
   const choices=targetsFor(hero,b,{})
   assert(choices.length&&choices.every(c=>simSets[c.id]),b.id)
   if(b.id==='solo')assert.equal(choices[0].b.id,'protection')
   if(b.id==='blizzard')assert.equal(choices[0].b.id,'frost')
  }
 }
 for(const bad of ['','not json','{"class":"paladin"}','[]','[{}]','[true]','[{"id":-5}]','[{"id":1000001}]','[{"id":5,"enchant":-5}]','{"flavor":"classic","items":[1]}','[{"id":"abc"}]','{"class":"deathknight","items":[1]}',JSON.stringify(Array(18).fill(1)),'https://www.wowsims.com/forever/#oops','https://wowsims.com/forever/','https://wowsims.com/cata/#a','https://example.com/forever/#abcd','https://wowsims.com/forever/#'+zlib.deflateSync(Buffer.alloc(3200000)).toString('base64')])await assert.rejects(readOutfit(bad))
 const stamp=1800000000000
 const patch=equipPatch(partial,stamp)
 assert(Object.keys(patch).length<=90)
 assert(Object.values(patch).every(v=>v==null||typeof v==='number'))
 const original={[hasKey(pal[1].id)]:true,[paidKey(pal[1].id)]:21.2}
 let save=original
 const write=h=>writeClass(h,q=>{save=merge(save,q)})
 write('mage')(equipPatch(druid,stamp))
 write('paladin')(patch)
 const restored=backup.parse(JSON.parse(copyOf(save))).data
 assert.deepEqual(equipmentFrom(readClass(restored,'mage')),druid)
 assert.deepEqual(equipmentFrom(readClass(restored,'paladin')),partial)
 assert.equal(equipmentFrom(readClass(restored,'priest')),undefined)
 const obtained=markImported(pal,restored)
 assert(!obtained.patch[paidKey(pal[1].id)])
 assert(!obtained.patch[hasKey(pal[1].id)])
 write('mage')(equipPatch(null))
 write('paladin')(equipPatch(null))
 assert.deepEqual(save,original)
 console.log('Импорт — '+count+' наборов во всех трёх форматах, чары, свойства, оружие, резервные копии')
}
