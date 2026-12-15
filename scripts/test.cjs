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
    stdin:{contents:['game','alternatives','bis-data','aoe-data','hands','farm-data','talent-data','trails','store','universal-apl','run-data']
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
  for(const id of [10333,20349,20357,20423,20271,20924,10314,24239]){
    const name='spells/'+id+'.jpg'
    check(name)
    assert.equal(fs.readFileSync(path.join(folder,name)).readUInt16BE(),0xffd8)
  }
  const {target,universal,ready,profileFor,rotation,fileName,settings,saveRotation,changeBuild,thresholds,roles}=data
  const custom=target.slice()
  for(const id of [20216,1311015,20925,1328544])custom[nodes.find(n=>n.spell===id).index]=0
  custom[1]=1
  custom[17]=3
  const saves={...saveRotation(1,1,55),...saveRotation(2,0,45),...saveRotation(3,2,35)}
  const empty=target.map(()=>0)
  const sets=[target,universal,custom]
  for(const [index,set] of sets.entries()){
    assert(ready(set))
    const p=profileFor(set)
    assert.equal(p.id,index+1)
    const state=backup.parse(JSON.parse(copyOf({...saves,...changeBuild(empty,set)}))).data
    assert.equal(settings(state).apl,[155,45,235][index])
    assert.equal(settings(state).build,index+1)
    for(const role of roles.keys())for(const mana of thresholds){
      const code=rotation(role,mana,p)
      assert(!/undefined|NaN/.test(code))
      assert(code.startsWith('# WoW Forever | Паладин 60 | '+p.name+' '+p.ranks+' | '+roles[role]))
      assert(fileName(role,mana,p).includes(p.ranks.replaceAll('/','-')))
      assert(code.includes('consecration,if=variable.pack&!player.moving&mana.pct>='+(mana+10)+'&'))
      assert.equal(code.includes('swift_judgement'),index===1&&role!==1)
      for(const token of ['holy_shield','templars_bulwark','divine_favor'])assert.equal(code.includes(token),index!==2)
      assert.equal(code.includes('actions.fight+=seal_of_fury'),role===1)
      assert.equal(code.includes('actions.seals+=judgement'),role!==1)
      assert.equal(code.includes('actions.main+=righteous_fury'),role!==2)
      assert.equal(code.includes('action.seal_of_wisdom.enabled&active_enemies.player.8=1'),index===0&&role!==1)
      for(const line of code.split('\n').filter(line=>line.startsWith('actions'))){
        assert.equal(line.split('(').length,line.split(')').length)
      }
    }
  }
  assert.equal(settings({'apl-role':2,'apl-reserve':60}).apl,260)
  console.log('OK • вариантов APL проверено',sets.length*roles.length*thresholds.length)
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
