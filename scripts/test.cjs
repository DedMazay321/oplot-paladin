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
  // The main navigation used to restrict both gathering tabs to 44px on mobile.
  const globalStyles=fs.readFileSync(path.resolve(__dirname,'../src/globals.css'),'utf8')
  assert(!/(^|[,{}])\s*nav(?!:where\()(?=[\s,{:>])/m.test(globalStyles),'Стили шапки затрагивают другие разделы')
  const {outputFiles}=esbuild.buildSync({
    stdin:{contents:['game','rare-finds','market-watch','workshop-data','workshop-value','farm-update','farm-data','skin-data','skinning','duo','duo-data','harvest','harvest-data','harvest-notes','paired-steps','market-rates','market-estimate','market-price','rank-data','gather-data','gather-yields','farm-screenshots','farm-repair','farm-mobs','farm-videos','trails','map-projection','store','run-data','consumables','recipes']
      .map(m=>"export * from './"+m+"'").join('\n'),resolveDir:path.resolve(__dirname,'../src')},
    platform:'node',bundle:true,format:'esm',write:false
  })
  const data=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'))
  const {farms,itineraries,copyOf,merge,backup,totals}=data
  const gear=id=>check('gear/'+id+'.png')
  const {camps,farmMobs,results,goldPerHundred,timerId,timerLocation,logName}=data
  const find=(q,kind=-1)=>results({},[],{q,kind,goal:-1,level:-1}).map(row=>row.f.slug)
  const {rareFinds,findNames,shopIds}=data
  assert.equal(Object.keys(findNames).length,82)
  assert.equal(Object.keys(rareFinds).length,17)
  assert(!rareFinds['brd-pockets'])
  for(const [slug,options] of Object.entries(rareFinds)){
    const rates=data.combatRates[slug]
    assert.equal(new Set(options.map(([id])=>id)).size,options.length)
    for(const [id,npc,name] of options){
      assert(shopIds.includes(id)&&rates.targets.includes(npc),slug+' '+id)
      assert(!rates.items?.some(([item])=>item===id),'Двойной учёт '+id)
      assert(farmMobs(slug).some(m=>m.name===name),slug+' '+name)
      assert(find(findNames[id]).includes(slug),slug+' '+findNames[id])
      gear(id)
    }
  }
  assert.deepEqual(find('План побега'),['alcaz'])
  assert.deepEqual(data.clips.alcaz.filter(c=>c.id==='B7JhSRZKyyA').map(c=>c.at),[46,278,463,686,1152,1470,1694])
  assert.deepEqual(find('Костеморд Несломленный'),['blackmaw'])
  assert.deepEqual(find('Туз из колоды Элементалей'),['brd-vault'])
  assert.deepEqual(find('Выкройка мундир Древобрюхов'),['blackmaw'])
  assert.equal(itineraries.blackmaw.at(-1).tab,'К кабану')
  assert.equal(itineraries['brd-vault'].at(-1).tab,'Опалитель')
  for(const [slug,id] of [['brd-vault',19268],['blackmaw',252893],['maraudon',8839],['maraudon',8845]]){
    assert(shopIds.includes(id)||id in data.vendorPrices)
    assert(!data.expectedLoot(data.farmBySlug(slug),{},{}).yieldMap.has(id))
  }
  console.log('OK • 82 редкие вещи в 17 подземельях, поиск, мобы и исключение из прогноза')
  const shots=data.screenshots
  const hash=require('node:crypto')
  const seen=new Set()
  assert.deepEqual(Object.keys(shots).sort(),farms.map(f=>f.slug).sort())
  for(const f of farms){
    const shot=shots[f.slug]
    assert(shot.caption&&shot.credit&&new URL(shot.source).protocol==='https:',f.slug)
    assert(shot.focus>=0&&shot.focus<=100)
    const cover=data.gatherTrails[f.slug]||data.skinTrails[f.slug]?.[1]||(data.recentBySlug[f.slug]&&itineraries[f.slug][0])
    if(cover){
     const file='maps/'+cover.image
     assert.equal(data.shotPath(f.slug),'./'+file)
     check(file)
     const bytes=fs.readFileSync(path.join(folder,file))
     assert.equal(bytes.toString('ascii',8,12),'WEBP')
     continue
    }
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
  console.log('OK • проверены отдельные игровые кадры с источниками · '+seen.size+'')
  assert.equal(seen.size,100)
  assert.equal(farms.length,228)
  require('./skinning-test.cjs')(data,find,gear)
  require('./duo-test.cjs')(data,gear)
  require('./harvest-test.cjs')(data,gear)
  await require('./market-test.cjs')(data,gear)
  require('./workshop-test.cjs')(data,gear)
  require('./rank-test.cjs')(data)
  require('./sources-test.cjs')(data,folder)
  assert.equal(data.gatheredPlaces.length,59)
  assert.equal(Object.keys(data.gatherFor).length,60)
  assert.equal(find('',10).length,30)
  assert.equal(find('',11).length,30)
  assert.deepEqual(find('Конелист',10),['herb-hyjal'])
  assert.deepEqual(find('Тяжелая ториевая руда',11),['heavy-hyjal'])
  assert(find('Серебряная руда',11).includes('iron'))
  assert(find('Остров Зефрис',11).includes('copper-zephras'))
  assert.equal(data.farmBySlug('iron').id,15)
  assert.equal(data.farmBySlug('herb-tirisfal').id,103)
  assert.equal(new Set(farms.map(f=>f.id)).size,228)
  let marks=0
  const checkedMarkers=new Set()
  for(const [slug,info] of Object.entries(data.gatherFor)){
   const f=data.farmBySlug(slug)
   assert(f.type===2&&info.items[0].skill===info.skill)
   assert.equal(timerId(logName(f)),f.id)
   assert.equal(timerLocation({timer:Date.now(),timerFarm:f.id}),logName(f))
   assert(f.links.length>=2&&f.steps.length>=3&&f.risk&&info.tip&&f.pin,slug)
   assert.ok(info.other,slug)
   if(info.other){
    assert.notEqual(info.kind,data.gatherFor[info.other].kind)
    assert.equal(info.map,data.gatherFor[info.other].map)
   }
   for(const node of info.items){
    assert(node.skill>=1&&node.skill<=300&&f.loot.includes(node.itemId),slug+' '+node.name)
    const points=data.nodePoints(info,node)
    assert(points.length&&points.every(p=>p.length===2&&p.every(n=>n>0&&n<100)),slug+' '+node.name)
    if(!checkedMarkers.has(points)){
     checkedMarkers.add(points)
     marks+=points.length
    }
    assert.equal(node.item,data.material[node.itemId],slug)
   }
   const t=itineraries[slug][0]
   assert.equal(t.image,info.map+'.webp')
   assert(t.stops.length>=4&&t.world&&t.returnPath.length,slug)
   assert.deepEqual(t.returnPath.at(-1),t.stops[0].at)
   assert(t.stops.every(s=>s.tip&&s.name&&s.at.every(n=>n>0&&n<100)),slug)
   assert(t.returnPath.every(a=>a.every(n=>n>0&&n<100)),slug)
   for(const [w,h] of [[320,280],[760,400],[1024,620]]){
    const cam=data.project(t,w,h,null)
    assert.equal(cam.pins.length,t.stops.length)
    assert(cam.pins.every(p=>p.x>=0&&p.x<=w&&p.y>=0&&p.y<=h),slug)
    assert(!/NaN|undefined/.test(cam.line))
   }
  }
  assert(marks>10000)
  console.log('OK • 60 маршрутов сбора •',marks,'мест появления • точки и таймеры')
  for(const id of [101,102])assert.equal(data.farmByTimer({timer:Date.now(),timerFarm:id}),undefined)
  const batch=farms.slice(71,100).map(f=>f.slug)
  assert.equal(batch.length,29)
  assert.equal(new Set(farms.map(logName)).size,228)
  assert.equal(new Set(farms.map(f=>f.slug)).size,228)
  assert.equal(timerId('Оружейная и Собор'),101)
  assert.equal(timerId('Другое'),102)
  const batch22=farms.slice(204).map(f=>f.slug)
  assert.equal(batch22.length,24)
  assert.deepEqual(find('',8),batch22)
  assert.equal(data.recentRoutes.length,22)
  assert.equal(data.recentRoutes.filter(r=>r.fish).length,5)
  assert.deepEqual(find('дьявозавр',8),['skin-devil'])
  assert.deepEqual(find('Зигрис',8),['lower-spire'])
  assert.deepEqual(find('Стилгисс',8),['brd-vault'])
  assert.deepEqual(find('надзиратель Рекс',8),['alcaz'])
  assert.deepEqual(find('кошель Черночревов',8),['blackmaw'])
  assert(!data.combatRates.blackmaw.items.some(([id])=>[14047,274964].includes(id)))
  assert(data.combatRates.alcaz.vendorBoss>0&&data.combatRates['brd-vault'].vendorBoss>0)
  assert.deepEqual(find('чудопер',8),['whimsy'])
  assert(!find('',6).includes('terrace'))
  assert(data.farmBySlug('terrace').risk.includes('Ядовитой'))
  assert.equal(data.combatRates.terrace.pace,12)
  assert.deepEqual(data.combatRates.legashi.targets,[236867,236874,236876])
  for(const key of batch22){
   const f=data.farmBySlug(key),maps=itineraries[key]
   assert(maps.length>=2&&maps[0].world)
   assert(f.links.length&&f.risk&&f.loot.every(i=>data.material[i]))
   for(const trail of maps){
    assert(trail.stops.length>=3, key)
    assert(trail.stops.every(p=>p.name&&p.tip&&p.at.every(v=>v>0&&v<100)),key)
    if(!trail.world)assert.equal(f.type,0)
   }
   if(f.type===2)assert(data.recentBySlug[key]?.fish?.items?.length)
   if(f.type===1)assert(Object.keys(maps[1].spawns).length,key)
   const {map,shops}=data.repairFor(key)
   assert(shops[0].name&&shops[0].tip)
   if(data.recentBySlug[key])assert.equal(shops[0].id,data.recentBySlug[key].repairId)
   if(['dalaran','whimsy'].includes(key))assert.notEqual(maps[0].image,map+'.webp')
  }
  const decBatch=q=>find(q,7).filter(k=>batch.includes(k))
  assert.equal(batch.filter(s=>data.farmBySlug(s).type===0).length,6)
  assert.deepEqual(decBatch('Кнутохлест'),['lashers'])
  assert.deepEqual(decBatch('Тортоллы'),['hyjal'])
  assert.deepEqual(decBatch('Тёмный заклинатель'),['corin'])
  assert.deepEqual(decBatch('Пламезавр'),['incendo'])
  assert.deepEqual(decBatch('Шерсть').sort(),['deadmines','durnholde','gnomeregan','hillfields','mosshide','mudsnout'].sort())
  assert.deepEqual(decBatch('РФК'),[])
  const previousHits=q=>find(q,7).filter(k=>fresh.includes(k))
  const fresh=['bfd','uldaman','mastiffs','kraul','angerclaw','hyenas','azuremine','zulmamwe','terrace','farholde','stockade']
  assert.deepEqual(find('',7).slice(batch22.length).slice(batch.length,batch.length+fresh.length),fresh)
  assert.deepEqual(previousHits('Хромоногая гиена'),['hyenas'])
  assert.deepEqual(previousHits('Луноречье'),['stockade'])
  assert.deepEqual(previousHits('Охранный камень'),['terrace'])
  assert.deepEqual(previousHits('Креза'),['farholde'])
  assert.deepEqual(previousHits('РФК'),['kraul'])
  assert.equal(farms.filter(f=>fresh.includes(f.slug)&&f.type===0).length,6)
  assert.deepEqual(find('',7).slice(batch22.length).slice(0,batch.length),batch)
  assert.deepEqual(find('',7).slice(batch22.length).slice(batch.length+fresh.length,batch.length+fresh.length+12),data.latestFarms)
  assert.deepEqual(find('чароплет',7),['spellbinders'])
  assert.deepEqual(find('лесопилка',6),['northridge'])
  assert.deepEqual(find('Дабири',6),['dabyrie'])
  assert.deepEqual(find('шаман из племени мертвого леса',7),['felpaw'])
  assert.deepEqual(find('Леденящая стужа',7),['keltheril'])
  assert(!find('',6).includes('tyr'))
  assert(!find('',4).includes('spellbinders'))
  assert.deepEqual(find('',7),data.newFarms)
  assert.equal(new Set(data.newFarms).size,133)
  assert.deepEqual(find('Крак',7),['alcaz','whelps','deserters','mirefin','skin-bloodfen','skin-lashers','skin-mudrock'])
  assert.deepEqual(find('Золотая жемчужина',7),['spitelash','reed','hatecrest'])
  assert.deepEqual(find('Пылевые топи',7),['alcaz','whelps','deserters','mirefin','darkmist','skin-bloodfen','skin-lashers','skin-mudrock'])
  assert.deepEqual(find('тераморский',7),['deserters'])
  assert.deepEqual(find('форум',7),['darkmist'])
  assert.equal(results({'farm-test-deserters':true},[],{kind:7,goal:-1,level:-1,q:'',rank:false,untested:true}).length,data.newFarms.length-1)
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
  assert.equal(repairFor('herb-needles').shops[0].id,3053)
  assert.equal(repairFor('iron-needles').shops[0].id,9551)
  assert.equal(data.gatherFor['herb-silverpine'].bonus.includes(2452),true)
  assert(find('Скорополох',10).includes('herb-silverpine'))
  console.log('OK • проверены метки ремонта и команды TomTom для всех маршрутов · '+farms.length+'')
  assert.deepEqual(find('',4),Object.keys(camps).filter(id=>!camps[id].scattered))
  const {clips,clipUrl,clipTime,videoOrder}=data
  assert.deepEqual(find('',5),videoOrder)
  assert.deepEqual(find('Frostadamus',5),['shardtooth','fungal','noxious','weeping','yeti','alcaz'])
  const pulls=['shore','armory','cathedral','kroldok','shardtooth','weeping','deserters','mirefin','sunny','yeti','hearthglen','northridge','dabyrie','felpaw','pirates','sorrow','dalson']
  const addedPulls=batch.filter(s=>data.largePulls[s])
  assert.equal(addedPulls.length,17)
  assert.deepEqual(find('',6),[...pulls,...fresh.filter(k=>k!=='terrace'),...addedPulls,'wells','ironclan','miners','grim'])
  const starter={level:0,goal:-1,q:'',rank:false,untested:false}
  assert.deepEqual(results({},[],{...starter,kind:6}).map(r=>r.f.slug),['shore','dabyrie','bfd','kraul','hyenas','azuremine','zanzil','hillfields','mudsnout','highborne','durnholde','mosshide','gnomeregan','wailing','deadmines','wells','miners'])
  assert(results({},[],{...starter,kind:0}).some(r=>r.f.slug==='armory'))
  assert.deepEqual(find('мурлок-волнобег',6),['shore'])
  assert.deepEqual(find('Лесоречье',6),['shore','kroldok','sunny','farholde'])
  assert.deepEqual(find('Зимние Ключи',6),['shardtooth','yeti'])
  assert.deepEqual(find('снятие шкур',6),['shardtooth','yeti','bfd','uldaman','mastiffs','angerclaw','hyenas','sunken','hyjal','wailing','ravasaur'])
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
  assert.equal(results({'farm-test-shore':true},[],{kind:6,goal:-1,level:-1,q:'',rank:false,untested:true}).length,pulls.length+fresh.length-1+addedPulls.length+4-1)
  assert.equal(clipTime(clips.weeping[0]),'7:03')
  assert.equal(goldPerHundred(camps.graveyard),null)
  assert.equal(find('мозгоед',4)[0],'ravenhill')
  assert.equal(find('Ларвальная кислота',5)[0],'grubs')
  assert.deepEqual(find('рыбалка',5),[])
  assert.equal(videoOrder.filter(k=>!data.gatherClips[k]).length,83)
  assert.equal(videoOrder.length,83+Object.keys(data.gatherClips).length)
  assert.equal(Object.values(data.gatherClips).flat().length,25)
  assert.deepEqual(find('',9),['armory','fungal','hyenas','sunken','caveyeti','incendo','gnomeregan','silvermane','wailing','deadmines','gordok'])
  assert.equal(new Set(Object.values(clips).flat().filter(c=>c.short).map(c=>c.id)).size,11)
  assert.equal(clipUrl(clips.silvermane[0]),'https://www.youtube.com/shorts/a5buAjlU9NM')
  assert.equal(data.clipLabel(clips.silvermane[0]),'Шортс')
  assert.equal(clipTime(clips.hyjal[0]),'11:25')
  assert.equal(clips.zul.find(c=>c.id==='j-CpKRMp-Sk').at,141)
  for(const slug of batch){
    const place=data.farmBySlug(slug),maps=itineraries[slug]
    const layers=maps.filter(m=>m.spawns)
    assert(layers.length,slug)
    const names=farmMobs(slug).map(m=>m.name)
    const seenNames=new Set()
    for(const layer of layers)for(const [name,positions] of Object.entries(layer.spawns)){
      assert(names.includes(name),name)
      assert(positions.length&&positions.every(p=>p.length===2&&p.every(n=>n>0&&n<100)),slug)
      seenNames.add(name)
    }
    if(place.type===1)assert.equal(seenNames.size,names.length,slug)
    assert.equal(new Set((clips[slug]||[]).map(c=>c.id+' '+c.at)).size,clips[slug]?.length??0)
    for(const map of maps){
      assert(map.stops.every(p=>p.tip&&p.name),slug)
      for(const [w,h] of [[288,205],[320,224],[600,302]]){
        const {pins}=data.project(map,w,h,null)
        for(const [i,p]of pins.entries()){
          assert(p.x>14&&p.y>14&&p.x<w-14&&p.y<h-14,slug)
          for(const q of pins.slice(0,i))assert(Math.hypot(p.x-q.x,p.y-q.y)>=28,slug+' '+map.tab+' '+w)
        }
      }
    }
  }
  assert.equal(clipTime(clips.northridge[0]),'27:35')
  assert.equal(clipTime(clips.dabyrie[0]),'19:30')
  assert.equal(clipTime(clips.zul.find(c=>c.at===749)),'12:29')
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
    if(entry.short&&!entry.at)assert.equal(url.pathname,'/shorts/'+entry.id)
    else assert.equal(url.searchParams.get('v'),entry.id)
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
    assert.equal(farm.id,farms.indexOf(farm)+(data.gatherTrails[farm.slug]||data.skinTrails[farm.slug]||farm.id>=207?3:1))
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
          if(farm.slug==='terrace')assert.equal(pull,undefined)
          else assert(pull.size&&pull.short&&pull.route&&pull.caution)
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
      for(const [page,path] of itineraries[farm.slug].entries()){
        // Some new spots begin just outside the settlement. A short approach has two ends.
        const minStops=data.skinTrails[farm.slug]&&page===0?2:3
        assert(path.stops.length>=minStops&&path.stops.every(stop=>stop.at.every(n=>n>0&&n<100)),farm.slug)
      }
    }
    farm.loot.forEach(gear)
    assert(itineraries[farm.slug]?.length,farm.slug)
    for(const map of itineraries[farm.slug])check('maps/'+map.image)
  }
  const {catalog,names,recipes,inventory,kits,shoppingList,stock,setStock,goalKey,priceKey,supplies,videoIds}=data
  for(const [id,title] of Object.entries(names)){
    assert(title)
    gear(id)
    assert.equal(fs.readFileSync(path.join(folder,'gear',id+'.png')).readUInt32BE(),0x89504e47)
  }
  assert.equal(new Set(catalog.map(r=>r.id)).size,34)
  assert(kits.every(k=>!k.need[20007]&&!k.need[20004]))
  assert.equal(kits[2].need[250335],1)
  assert.equal(kits[0].need[250341],1)
  assert.equal(inventory({[goalKey(0,20007)]:2}).wanted.some(i=>i.id===250341),false)
  assert.equal(catalog.find(i=>i.id===13452).dose,1)
  assert.equal(recipes[241650].skill,270)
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
  assert.equal(inventory({...sample,kit:1}).wanted.find(i=>i.id===13444).missing,4)
  const food=shoppingList([{id:16766,missing:3}],true)
  assert.equal(food.find(p=>p.id===7974).n,4)
  const both=shoppingList([{id:13444,missing:2},{id:20007,missing:1},{id:8766,missing:4}],true)
  assert.equal(both.find(p=>p.id===13463).n,5)
  assert.equal(both.find(p=>p.id===8766).n,4)
  console.log('OK • расходники',catalog.length,'• рецепты',Object.keys(recipes).length,'• наборы',kits.length)
  const example={blade:true,'p-blade':5.4,'run-test':{date:'2026-01-01',location:'Оружейная',note:'',minutes:10,loot:10,cost:1,created:Date.now(),build:2,mana:60}}
  for(const slug of fresh){
    const place=farms.find(f=>f.slug===slug)
    const progress={[data.favKey(place)]:true,[data.tryKey(place)]:true,[data.mapKey(slug)]:101,'run-trip':{...example['run-test'],location:logName(place)}}
    const saved=backup.parse(JSON.parse(copyOf(progress))).data
    assert.deepEqual(saved,progress)
    assert.deepEqual(results(saved,[],{...starter,kind:3,level:-1}).map(i=>i.f.slug),[slug])
  }
  const restored=backup.parse(JSON.parse(copyOf(example))).data
  const damageRun={...example['run-test'],build:4}
  assert.deepEqual(backup.parse(JSON.parse(copyOf({'run-damage':damageRun}))).data['run-damage'],damageRun)
  assert.throws(()=>backup.parse(JSON.parse(copyOf({'run-damage':{...damageRun,build:21}}))))
  assert.deepEqual(restored,example)
  const legacy={...example['run-test'],apl:45}
  const parsed=backup.parse(JSON.parse(copyOf({'run-old':legacy}))).data['run-old']
  assert.deepEqual(parsed,example['run-test'])
  assert(!data.exportRuns([parsed]).includes('Ротация'))
  assert.equal(data.experiments([legacy,{...legacy,apl:35}],legacy.location).length,1)
  assert.equal(totals(restored).runs.length,1)
  assert.equal(totals(merge(restored,{'run-test':null})).runs.length,0)
  assert.throws(()=>backup.parse(JSON.parse(copyOf({'run-test':false}))))
  assert.throws(()=>backup.parse(JSON.parse(copyOf({constructor:1}))))
  for(const file of ['index.html','oplot.css','oplot.js']){
    const text=fs.readFileSync(path.join(folder,file),'utf8')
    assert(!/\bAPL\b|\bactions\.main|call_action_list|Ротация и порог|Мой паладин|Раздел паладина|#talents\/|#gear\b|#bis\b|#aoe\b|\.\/undead\//i.test(text),'Личный раздел в '+file)
    assert(!/\/api\/progress|chatgpt|\/signin-with-|["'\x60]\/(maps|talents|gear|undead)\//i.test(text))
  }
  console.log('OK •',files.size,'изображений •',farms.length,'мест фарма • журнал и восстановление • только общие разделы')
}
test().catch(e=>{console.error(String(e.stack||e).replace(/data:text[^\n]+/g,'данные').slice(0,720));process.exitCode=1})
