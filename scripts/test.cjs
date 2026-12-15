const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const esbuild=require('esbuild')
const folder=path.resolve(__dirname,'../docs')
const files=new Set()
const check=f=>{
  assert(fs.existsSync(path.join(folder,f)),f)
  files.add(f)
}
async function test(){
  const {outputFiles}=esbuild.buildSync({
    stdin:{contents:['game','alternatives','bis-data','aoe-data','hands','farm-data','talent-data','trails','store']
      .map(m=>"export * from './"+m+"'").join('\n'),resolveDir:path.resolve(__dirname,'../src')},
    platform:'node',bundle:true,format:'esm',write:false
  })
  const data=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'))
  const {all,targets,options,book,choices,known,farms,itineraries,weapons,nodes,copyOf,merge,backup,totals}=data
  assert.equal(targets.length,17)
  const gear=id=>check('gear/'+id+'.png')
  all.forEach(i=>gear(i.icon))
  targets.forEach(t=>options(t.gear.key).forEach(i=>gear(i.id)))
  for(const entry of book){
    gear(entry.id)
    assert(!known({},entry.id))
    for(const a of choices(entry,false)){gear(a.id);assert(!known({},a.id))}
  }
  for(const farm of farms){
    farm.loot.forEach(gear)
    assert(itineraries[farm.slug]?.length,farm.slug)
    for(const map of itineraries[farm.slug])check('maps/'+map.image)
  }
  for(const t of nodes)check('talents/'+t.spell+'.jpg')
  for(const w of weapons)check('undead/'+w.art+'.webp')
  const example={blade:true,'p-blade':5.4,'run-test':{date:'2026-01-01',location:'Оружейная',note:'',minutes:10,loot:10,cost:1,created:Date.now(),build:2,apl:45,mana:60}}
  const restored=backup.parse(JSON.parse(copyOf(example))).data
  assert.deepEqual(restored,example)
  assert.equal(totals(restored).spent,5.4)
  assert.equal(totals(restored).runs.length,1)
  assert.equal(totals(merge(restored,{'run-test':null})).runs.length,0)
  assert.throws(()=>backup.parse(JSON.parse(copyOf({'run-test':false}))))
  assert.throws(()=>backup.parse(JSON.parse(copyOf({constructor:1}))))
  for(const file of ['index.html','oplot.css','oplot.js']){
    const text=fs.readFileSync(path.join(folder,file),'utf8')
    assert(!/\/api\/progress|chatgpt|\/signin-with-|["'\x60]\/(maps|talents|gear|undead)\//i.test(text))
  }
  console.log('OK •',files.size,'изображений •',farms.length,'мест фарма •',nodes.length,'узел дерева талантов • журнал и восстановление')
}
test().catch(e=>{console.error(e.message.slice(0,200));process.exitCode=1})
