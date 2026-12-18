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
  await require('./class-test.cjs')()
  const {outputFiles}=esbuild.buildSync({
    stdin:{contents:['game','alternatives','bis-data','aoe-data','hands','farm-data','farm-screenshots','farm-repair','farm-mobs','farm-videos','talent-data','trails','map-projection','store','universal-apl','run-data','consumables','recipes']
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
  const {camps,farmMobs,results,goldPerHundred,timerId,timerLocation,logName}=data
  const find=(q,kind=-1)=>results({},[],{q,kind,goal:-1,level:-1}).map(row=>row.f.slug)
  const shots=data.screenshots
  const hash=require('node:crypto')
  const seen=new Set()
  assert.deepEqual(Object.keys(shots).sort(),farms.map(f=>f.slug).sort())
  for(const f of farms){
    const shot=shots[f.slug]
    assert(shot.caption&&shot.credit&&new URL(shot.source).protocol==='https:',f.slug)
    assert(shot.focus>=0&&shot.focus<=100)
    const file='locations/'+f.slug+'.jpg'
    assert.equal(data.shotPath(f.slug),'./'+file)
    check(file)
    const bytes=fs.readFileSync(path.join(folder,file))
    assert.equal(bytes.readUInt16BE(0),0xffd8)
    assert.equal(bytes.readUInt16BE(bytes.length-2),0xffd9)
    const digest=hash.createHash('sha256').update(bytes).digest('hex')
    assert(!seen.has(digest),'Повтор скриншота '+f.slug)
    seen.add(digest)
  }
  for(const bundle of ['oplot.js','oplot.css']){
    const text=fs.readFileSync(path.join(folder,bundle),'utf8')
    assert(!/(?:solo-atlas|farm-(?:camps|discovery|expeditions|pulls|routes|videos))\.png/.test(text))
  }
  console.log('OK • проверены отдельные скриншоты и источники для всех маршрутов · '+seen.size+'')
  assert.equal(farms.length,71)
  const fresh=['bfd','uldaman','mastiffs','kraul','angerclaw','hyenas','azuremine','zulmamwe','terrace','farholde','stockade']
  assert.deepEqual(find('',8),fresh)
  assert.deepEqual(find('Хромоногая гиена',8),['hyenas'])
  assert.deepEqual(find('Луноречье',8),['stockade'])
  assert.deepEqual(find('Охранный камень',8),['terrace'])
  assert.deepEqual(find('Креза',8),['farholde'])
  assert.deepEqual(find('РФК',8),['kraul'])
  assert.equal(farms.filter(f=>fresh.includes(f.slug)&&f.type===0).length,6)
  assert.deepEqual(find('',7).slice(0,11),fresh)
  assert.deepEqual(find('',7).slice(11,23),data.latestFarms)
  assert.deepEqual(find('чароплет',7),['spellbinders'])
  assert.deepEqual(find('лесопилка',6),['northridge'])
  assert.deepEqual(find('Дабири',6),['dabyrie'])
  assert.deepEqual(find('шаман из племени мертвого леса',7),['felpaw'])
  assert.deepEqual(find('Леденящая стужа',7),['keltheril'])
  assert(!find('',6).includes('tyr'))
  assert(!find('',4).includes('spellbinders'))
  assert.deepEqual(find('',7),data.newFarms)
  assert.equal(new Set(data.newFarms).size,35)
  assert.deepEqual(find('Крак',7),['deserters','mirefin'])
  assert.deepEqual(find('Золотая жемчужина',7),['reed','hatecrest'])
  assert.deepEqual(find('Пылевые топи',7),['deserters','mirefin','darkmist'])
  assert.deepEqual(find('тераморский',7),['deserters'])
  assert.deepEqual(find('форум',7),['darkmist'])
  assert.equal(results({'farm-test-deserters':true},[],{kind:7,goal:-1,level:-1,q:'',rank:false,untested:true}).length,34)
  const {repairMap,repairFor,waypoint}=data
  for(const farm of farms){
    const {map,region,shops}=repairFor(farm.slug)
    const layer=repairMap(farm)
    assert(layer.world&&layer.title===region&&layer.image===map+'.webp',farm.slug)
    check('maps/'+layer.image)
    assert(shops.length>0&&new Set(shops.map(s=>s.id)).size===shops.length)
    assert.equal(layer.stops.length,shops.length+Number(!!farm.pin&&farm.zone===region))
    for(const s of layer.stops)assert(s.at.length===2&&s.at.every(n=>n>0&&n<100))
    for(const v of shops){
      assert(v.id&&v.name&&v.hub&&v.tip&&['Орда','Обе фракции'].includes(v.side))
      assert.equal(waypoint(v,map),'/way #'+map+' '+v.at.join(' ')+' '+v.name)
      assert(find(v.name).includes(farm.slug),v.name)
    }
  }
  assert.equal(waypoint(repairFor('ravenhill').shops[0],1434),'/way #1434 35.7 10.7 Жаклина Драмет')
  assert.equal(repairFor('dalson').map,1420)
  assert.equal(repairFor('armory').shops[1].id,2137)
  assert.equal(repairFor('kroldok').shops[0].id,256657)
  assert.equal(repairFor('shore').shops[0].id,260566)
  assert.equal(repairFor('fishing').shops.length,2)
  console.log('OK • проверены метки ремонта и команды TomTom для всех маршрутов · '+farms.length+'')
  assert.deepEqual(find('',4),Object.keys(camps).filter(id=>!camps[id].scattered))
  const {clips,clipUrl,clipTime,videoOrder}=data
  assert.deepEqual(find('',5),videoOrder)
  assert.deepEqual(find('Frostadamus',5),['shardtooth','fungal','noxious','weeping','yeti'])
  const pulls=['shore','armory','cathedral','kroldok','shardtooth','weeping','deserters','mirefin','sunny','yeti','hearthglen','northridge','dabyrie','felpaw','pirates','sorrow','dalson']
  assert.deepEqual(find('',6),[...pulls,...fresh])
  const starter={level:0,goal:-1,q:'',rank:false,untested:false}
  assert.deepEqual(results({},[],{...starter,kind:6}).map(r=>r.f.slug),['shore','dabyrie','bfd','kraul','hyenas','azuremine'])
  assert(results({},[],{...starter,kind:0}).some(r=>r.f.slug==='armory'))
  assert.deepEqual(find('мурлок-волнобег',6),['shore'])
  assert.deepEqual(find('Лесоречье',6),['shore','kroldok','sunny','farholde'])
  assert.deepEqual(find('Зимние Ключи',6),['shardtooth','yeti'])
  assert.deepEqual(find('снятие шкур',6),['shardtooth','yeti','uldaman','mastiffs','angerclaw','hyenas','terrace'])
  assert.deepEqual(find('всепожирающий слизнюк',6),['weeping'])
  assert.deepEqual(find('мозгоед',6),[])
  assert.equal(itineraries.cathedral.find(t=>t.tab==='Весь двор').stops.length,5)
  assert.equal(clipTime(clips.shore[0]),'0:35')
  for(const slug of pulls){
    const {size,short,route,caution}=data.largePulls[slug]
    assert(size&&short&&route&&caution&&clips[slug]?.length>=2)
    assert(itineraries[slug].every(t=>t.stops.every(stop=>stop.at.every(n=>n>0&&n<100))))
  }
  assert.equal(results({},[],{kind:6,goal:7,level:2,q:'',rank:false,untested:false})[0].f.slug,'shardtooth')
  assert.equal(results({'farm-test-shore':true},[],{kind:6,goal:-1,level:-1,q:'',rank:false,untested:true}).length,pulls.length+fresh.length-1)
  assert.equal(clipTime(clips.weeping[0]),'7:03')
  assert.equal(goldPerHundred(camps.graveyard),null)
  assert.equal(find('мозгоед',4)[0],'ravenhill')
  assert.equal(find('Ларвальная кислота',5)[0],'grubs')
  assert.deepEqual(find('рыбалка',5),[])
  assert.equal(videoOrder.length,48)
  assert.equal(clipTime(clips.northridge[0]),'27:35')
  assert.equal(clipTime(clips.dabyrie[0]),'19:30')
  assert.equal(clipTime(clips.zul.at(-1)),'12:29')
  for(const id of data.latestFarms){
    const [way,circuit]=itineraries[id]
    assert.equal(way.stops.at(-1).at.join(),circuit.stops[0].at.join(),id)
    assert.deepEqual(Object.keys(circuit.spawns),farmMobs(id).map(m=>m.name))
    for(const points of Object.values(circuit.spawns)){
      assert(points.length>0&&points.every(p=>p.length===2&&p.every(n=>n>0&&n<100)),id)
    }
    for (const [w,h] of [[288,205],[600,302]]){
      const {pins}=data.project(circuit,w,h,null)
      for (const [i,p] of pins.entries()){
        assert(p.x>16&&p.y>16&&p.x<w-16&&p.y<h-16,id)
        for(const q of pins.slice(0,i))assert(Math.hypot(p.x-q.x,p.y-q.y)>=28,id)
      }
    }
  }
  assert.equal(clipTime(clips.deserters[0]),'6:34')
  assert.equal(clipTime(clips.yeti[0]),'1:04:37')
  for(const [w,h] of [[288,205],[338,216],[600,302]]){
    const {pins}=data.project(itineraries.deserters[1],w,h,null)
    assert.equal(pins.length,4)
    for (const [i,p] of pins.entries()){
      assert(p.x>16&&p.y>16&&p.x<w-16&&p.y<h-16)
      for (const q of pins.slice(0,i))assert(Math.hypot(p.x-q.x,p.y-q.y)>=28)
    }
  }
  assert.equal(clipTime(clips.mirefin[1]),'5:50')
  assert.equal(clips.hearthglen[0].id,'BVvLVmXuk4M')
  for(const s of ['deserters','mirefin'])assert(data.largePulls[s].size.includes('маг'))
  for(const entry of Object.values(clips).flat()){
    assert(/^[a-zA-Z0-9_-]{11}$/.test(entry.id))
    assert(entry.author && entry.topic && Number.isInteger(entry.at) && entry.at>=0)
    const url=new URL(clipUrl(entry))
    assert.equal(url.host,'www.youtube.com')
    assert.equal(url.searchParams.get('v'),entry.id)
    assert.equal(url.searchParams.get('t'),entry.at?entry.at+'s':null)
  }
  assert.deepEqual(find('стенающий охранник'),['shadowfang'])
  assert.deepEqual(find('гниющий ужас'),['weeping'])
  assert.deepEqual(find('Зашифрованный Сумеречный текст'),['twilight'])
  assert.deepEqual(find('сатир',4),['jadefire'])
  assert.deepEqual(find('Пират Южных морей',0),[])
  assert.equal(goldPerHundred(camps.pirates),3.95)
  for(const farm of farms){
    const list=farmMobs(farm.slug)
    assert.equal(farm.id,farms.indexOf(farm)+1)
    assert.equal(timerLocation({timer:1,timerFarm:timerId(logName(farm))}),logName(farm))
    assert.equal(list.length===0,farm.type===2)
    for(const mob of list){
      assert(find(mob.name).includes(farm.slug),mob.name)
      assert(mob.tip&&mob.level&&new URL(mob.url).protocol==='https:')
    }
    if(camps[farm.slug]){
      assert(camps[farm.slug].ah.every(id=>farm.loot.includes(id)))
      assert(itineraries[farm.slug].length>=2)
      if(farm.id>=23&&farm.id<=60&&!['darkmist','gahrron','woodpaw','gordunni','tyr','keltheril'].includes(farm.slug))assert(clips[farm.slug]?.length)
      if(farm.id>=49&&farm.id<=60)assert(data.latestFarms.includes(farm.slug)&&farm.links.length>=2)
      if(farm.id>=37){
        assert(data.newFarms.includes(farm.slug))
        assert(farm.links.length&&farm.links.every(([,url])=>new URL(url).protocol==='https:'))
        assert(farm.loot.every(id=>data.material[id]))
        const [way,circuit]=itineraries[farm.slug]
        if(farm.type===0)assert(!circuit.world&&circuit.image!==way.image&&circuit.source.startsWith('https://'))
        else assert(circuit.local&&circuit.reference&&circuit.image===way.image)
        if(fresh.includes(farm.slug)){
          const pull=data.largePulls[farm.slug]
          assert(pull.size&&pull.short&&pull.route&&pull.caution)
          assert(way.world&&farm.links.length>=3&&list.length>=2&&farm.steps.length>=3&&farm.loot.length>=2)
          assert(!camps[farm.slug].source)
          for(const trail of [way,circuit])for(const point of trail.stops){
            assert(point.name&&point.tip)
            assert(point.via.every(v=>v.every(n=>n>0&&n<100)))
          }
          if(['uldaman','terrace','stockade'].includes(farm.slug))assert(clips[farm.slug]?.length)
        }
        assert(way.stops.some(s=>s.at.join(' ')===farm.pin.split(' ').map(Number).join(' ')))
        if(farm.slug==='darkmist')assert(farm.links.some(([,url])=>url.includes('reddit.com/')))
      }
      if(camps[farm.slug].source)assert(goldPerHundred(camps[farm.slug])>0)
      for(const path of itineraries[farm.slug]){
        assert(path.stops.length>=3&&path.stops.every(stop=>stop.at.every(n=>n>0&&n<100)))
      }
    }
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
  const {damageBuild,damageLimits,readBuild,rotationLinks}=data
  const damage=profileFor(damageBuild)
  assert(ready(damageBuild))
  assert.equal(damage.id,4)
  assert.equal(damage.ranks,'12/31/8')
  assert.equal(damage.reserve,45)
  assert.deepEqual(damageLimits(damage.reserve),{ground:55,three:75,shield:30,extra:85})
  for(const [id,rank] of [[20262,5],[1237268,2],[20150,2],[20177,5],[20060,5],[20117,3],[1328544,1],[20216,0]]){
    assert.equal(damageBuild[nodes.find(n=>n.spell===id).index],rank)
  }
  for(const mana of thresholds){
    const state={...saves,...changeBuild(empty,damageBuild),...saveRotation(4,0,mana)}
    assert.deepEqual(readBuild(state),damageBuild)
    assert.deepEqual(settings(state),{build:4,apl:mana,rotationLink:rotationLinks[4]})
    assert.equal(settings({...state,...changeBuild(damageBuild,universal)}).apl,45)
    const code=rotation(0,mana,damage)
    assert.equal(fileName(0,mana,damage),'WoW-Forever-12-31-8-solo-'+mana+'.txt')
    assert(!/undefined|NaN|holy_light|flash_of_light|divine_favor|swift_judgement|seal_of_(wisdom|command|fury|righteousness)|potion/.test(code))
    assert(code.includes('seal_of_light,if=player.in_combat&!buff.seal_of_light.up'))
    const casts=code.split('\n').filter(l=>l.startsWith('actions.fight'))
    const rules=name=>casts.filter(l=>l.includes('='+name+',')).map(l=>l.split(',if=')[1])
    assert.equal(casts[0],'actions.fight=holy_strike,if=target.distance<=5')
    assert.deepEqual(rules('consecration'),[
      '!player.moving&active_enemies.player.8>=4&mana.pct>='+(mana+10),
      '!player.moving&active_enemies.player.8=3&mana.pct>='+(mana+30)+'&(target.boss|target.time_to_die>6)'
    ])
    assert.deepEqual(rules('holy_shield'),['!buff.holy_shield.up&active_enemies.player.8>=1&player.health.pct<55&mana.pct>='+(mana-15)])
    assert.equal(rules('judgement').length+rules('hammer_of_wrath').length,0)
    assert(rules('exorcism')[0].includes('mana.pct>='+(mana+40)+'&target.time_to_die>10'))
    assert(casts.at(-1).includes('attack,if=target.distance<=5'))
    for(const line of code.split('\n').filter(l=>l.startsWith('actions'))){
      assert.equal(line.split('(').length,line.split(')').length)
    }
  }
  check('spells/20293.png')
  assert.equal(damage.swift||damage.favor,false)
  for(const mana of thresholds){
    const code=rotation(data.bossRole,mana,damage)
    const state={...saves,...changeBuild(empty,damageBuild),...saveRotation(4,data.bossRole,mana)}
    const saved=backup.parse(JSON.parse(copyOf(state))).data
    assert.deepEqual(settings(saved),{build:4,apl:300+mana,rotationLink:'#talents/rotation-boss'})
    assert.equal(data.rotationName(300+mana),'Соло · боссы · '+mana+'%')
    assert.equal(fileName(data.bossRole,mana,damage),'WoW-Forever-12-31-8-boss-'+mana+'.txt')
    assert(!/undefined|NaN|divine_favor|swift_judgement|seal_of_command/.test(code))
    assert(!code.includes('actions.fight+=seal_of_fury'))
    const lines=code.split('\n').filter(l=>l.startsWith('actions'))
    const ground=lines.filter(l=>l.includes('=consecration,'))
    assert.deepEqual(ground,['actions.main+=consecration,if=player.in_combat&variable.free_target&variable.near'])
    assert(lines.includes('actions.main+=variable,name=near,value=active_enemies.player.8>=1|target.distance<=8'))
    assert(lines.indexOf(ground[0])<lines.findIndex(l=>l.includes('name=fight,')))
    assert(lines.some(l=>l.includes('name=wisdom,')&&l.includes('mana.pct<='+(mana+15)+'|')&&l.includes('mana.pct<'+(mana+35)+')')))
    for(const spell of ['seal_of_light','seal_of_wisdom','seal_of_righteousness']){
      assert(lines.some(l=>l.includes('='+spell+',')&&l.includes('!buff.'+spell+'.up')))
    }
    for(const l of lines)assert.equal(l.split('(').length,l.split(')').length)
  }
  const {catalog,names,recipes,inventory,kits,shoppingList,stock,setStock,goalKey,priceKey,supplies,videoIds}=data
  for(const [id,title] of Object.entries(names)){
    assert(title)
    gear(id)
    assert.equal(fs.readFileSync(path.join(folder,'gear',id+'.png')).readUInt32BE(),0x89504e47)
  }
  assert.equal(new Set(catalog.map(r=>r.id)).size,30)
  for(const r of catalog){
    if(r.kind==='Напитки')continue
    const recipe=recipes[r.id]
    assert(recipe.amount>0&&recipe.parts.every(([id,n])=>names[id]&&n>0))
  }
  videoIds.forEach((id,i)=>{if(id)assert.equal(names[id],supplies[i])})
  const inv=inventory({})
  assert.equal(inv.done,0)
  for(const [i,kit] of kits.entries()){
    const plan=inventory({kit:i})
    assert.equal(plan.wanted.length,Object.keys(kit.need).length)
    const filled=Object.assign({kit:i},...plan.planned.map(r=>setStock(r.id,r.goal)))
    assert.equal(inventory(filled).wanted.length,0)
    assert.equal(inventory(backup.parse(JSON.parse(copyOf(filled))).data).done,plan.planned.length)
  }
  assert.equal(stock({supply1:true},13445),1)
  assert.equal(setStock(13445,3).supply1,true)
  assert.equal(setStock(13445,0).supply1,false)
  const sample={...setStock(13444,1),[goalKey(0,13444)]:4,[priceKey(13444)]:1.25}
  const plan=inventory(sample)
  assert.equal(plan.sum,3.75)
  assert.equal(totals(sample).spent,0)
  assert.equal(inventory({...sample,kit:1}).wanted.find(i=>i.id===13444).missing,4)
  const food=shoppingList([{id:16766,missing:3}],true)
  assert.equal(food.find(p=>p.id===7974).n,4)
  const both=shoppingList([{id:13444,missing:2},{id:20007,missing:1},{id:8766,missing:4}],true)
  assert.equal(both.find(p=>p.id===13463).n,5)
  assert.equal(both.find(p=>p.id===8766).n,4)
  console.log('OK • расходники',catalog.length,'• рецепты',Object.keys(recipes).length,'• наборы',kits.length)
  console.log('OK • вариантов APL проверено',(sets.length*roles.length+2)*thresholds.length)
  for(const w of weapons)check('undead/'+w.art+'.webp')
  const example={blade:true,'p-blade':5.4,'run-test':{date:'2026-01-01',location:'Оружейная',note:'',minutes:10,loot:10,cost:1,created:Date.now(),build:2,apl:45,mana:60}}
  for(const slug of fresh){
    const place=farms.find(f=>f.slug===slug)
    const progress={[data.favKey(place)]:true,[data.tryKey(place)]:true,[data.mapKey(slug)]:101,'run-trip':{...example['run-test'],location:logName(place)}}
    const saved=backup.parse(JSON.parse(copyOf(progress))).data
    assert.deepEqual(saved,progress)
    assert.deepEqual(results(saved,[],{...starter,kind:3,level:-1}).map(i=>i.f.slug),[slug])
    assert.equal(data.routePath(logName(place)),'#route/'+slug)
  }
  const restored=backup.parse(JSON.parse(copyOf(example))).data
  const damageRun={...example['run-test'],build:4,apl:35}
  assert.deepEqual(backup.parse(JSON.parse(copyOf({'run-damage':damageRun}))).data['run-damage'],damageRun)
  assert.throws(()=>backup.parse(JSON.parse(copyOf({'run-damage':{...damageRun,build:8}}))))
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
