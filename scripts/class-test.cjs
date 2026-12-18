const assert=require('node:assert/strict')
const esbuild=require('esbuild')
const path=require('node:path')
const fs=require('node:fs')

module.exports=async function checkClasses(){
 const modules=['game','store','run-data','farm-data','class-model','class-tools','class-guide','class-builds','class-trees','class-kits','class-items','class-starter','class-places']
 const {outputFiles}=esbuild.buildSync({
  stdin:{contents:modules.map(m=>"export * from './"+m+"'").join('\n')+"\nexport {destinations} from './quick-search'",resolveDir:path.resolve(__dirname,'../src')},
  platform:'node',bundle:true,format:'esm',write:false,jsx:'automatic',define:{'process.env.NODE_ENV':'"production"'}
 })
 const data=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'))
 const {classList,bios,classBuilds,classTrees,classKits,classItems,classFarms,starter,classLink,readClass,writeClass,forPaladin,
  customRanks,saveRanks,classPoints,distribution,calcLink,classRequirement,validRanks,parseBuildCode,parseClassRoute,rankError,summaries,
  buildFor,preferredBuild,kitFor,gearIcon,treeIcon,classIcon,classImage,chosenKey,hasKey,paidKey,classPrices,slotLabel,outfit,dungeonMap,
  logProfile,logName,runSettings,startRun,shortStats,exportRuns,classSpent,farmBySlug,farmByTimer,farms,favKey,routeStage,publicPath,mainClass,
  totals,backup,copyOf,merge,destinations}=data
 const asCopy=d=>backup.parse(JSON.parse(copyOf(d))).data
 const images=new Set()
 const art=f=>{
  assert(f.startsWith('./classes/'))
  assert(fs.statSync(path.resolve(__dirname,'../docs',f)).size>200,'Маленький файл '+f)
  images.add(f)
 }
 assert.deepEqual(classList,['warrior','paladin','hunter','rogue','priest','shaman','mage','warlock','druid'])
 for(const obj of [classBuilds,classTrees,classFarms,classKits,starter])assert.deepEqual(Object.keys(obj).sort(),[...classList].sort())
 assert.equal(parseClassRoute('nonexistent/fury',{}),undefined)
 assert.deepEqual(buildFor('paladin','solo').totals,[12,31,8])
 assert.equal(mainClass({}),undefined)
 assert.equal(mainClass({'main-class':2}),'paladin')
 for(const area of ['#gear','#gear/arms','#aoe','#bis','#talents/damage','#talents/rotation','#talents/rotation-boss','#talents/mine','#unknown']){
  assert.equal(publicPath(area),'classes',area)
 }
 assert.equal(publicPath('#alchemy/13444'),'alchemy/13444')
 assert.equal(publicPath('#journal'),'classes/paladin/solo/journal')
 assert.equal(publicPath('#farm/armory'),'classes/paladin/solo/farm/armory')
 for(const focus of ['fresh','packs','video','shorts'])assert.equal(publicPath('#farm/'+focus),'classes/paladin/solo/farm/'+focus)
 assert.equal(publicPath('#route/stratholme'),'classes/paladin/solo/farm/stratholme')
 assert.equal(classPrices('12,3456'),12.3456)
 assert.equal(classPrices('1.00001'),undefined)
 assert.equal(classPrices('-1'),undefined)
 let all={small:true,'worn-reaver':13036,'t0-0':5}
 const places=new Set(),ids=new Set(),steps=new Set()
 const now=Date.now()
 let count=0,branches=0,nodes=0,slots=0,options=0,routes=0
 const log=(hero,b)=>b.id+'-'+hero
 const caps={warrior:4,paladin:4,hunter:3,rogue:2,priest:1,shaman:3,mage:1,warlock:1,druid:2}
 const armor={'Латы':4,'Кольчуга':3,'Кожа':2,'Ткань':1}
 const noOff=/двуруч|Посох|Древковое/
 for(const hero of classList){
  const tree=classTrees[hero],specs=classBuilds[hero],trips=classFarms[hero]
  const select=writeClass(hero,patch=>{all=merge(all,patch)})
  assert(preferredBuild(hero,{}))
  assert.equal(preferredBuild(hero,{}).id,bios[hero].start)
  assert.equal(tree.branches.length,3)
  branches+=tree.branches.length
  assert.equal(new Set(tree.nodes.map(t=>t.spell)).size,tree.nodes.length)
  assert.equal(new Set(tree.nodes.map(t=>[t.tree,t.row,t.col].join('/'))).size,tree.nodes.length)
  assert.equal(new Set(specs.map(b=>b.id)).size,specs.length)
  assert.deepEqual(specs.map(b=>b.id),classKits[hero].map(k=>k.id))
  assert.equal(new Set(specs.map(b=>b.tree)).size,3)
  assert.equal(new Set(trips.map(p=>p.slug)).size,trips.length)
  assert.equal(new Set(trips.map(p=>p.level)).size,3)
  assert(trips.length>=12)
  art(classIcon(hero));art(classImage(hero,'scene'));art(classImage(hero,'full'))
  tree.treeIcons.forEach(i=>art(treeIcon(i)))
  tree.nodes.forEach((n,j)=>{
   nodes++
   art(treeIcon(n.icon))
   assert(n.row>=0&&n.row<7&&n.col>=0&&n.col<4&&n.tree>=0&&n.tree<3)
   assert(n.from<j&&n.from>=-1)
   if(n.from>=0)assert.equal(tree.nodes[n.from].tree,n.tree)
   for(let rank=1;rank<=n.max;rank++){
    const effect=summaries(n,rank)
    assert(/[а-я]/i.test(effect)&&!/[\[\]{}@]|undefined|NaN/.test(effect),hero+' · '+n.name+' · '+effect)
   }
  })
  for(const p of trips){
   routes++
   assert(farmBySlug(p.slug),p.slug)
   places.add(p.slug)
   assert(p.title&&p.risk&&p.pack&&p.steps.length===3&&/^https:\/\//.test(p.source))
   assert(['route','class','adapted'].includes(p.evidence))
   for(const step of p.steps){assert(!steps.has(step),step);steps.add(step)}
   for(const k of [p.build,...p.also])assert(buildFor(hero,k),hero+' '+p.slug+' '+k)
  }
  for(const b of specs){
   count++
   const id=log(hero,b),kit=kitFor(hero,b.id)
   const scope=logProfile(hero,b,{})
   assert.equal(scope.labels[scope.spec].includes(b.totals.join('/')),true,id)
   assert.equal(scope.mana,!['rogue','warrior'].includes(hero))
   assert(trips.some(r=>r.build===b.id),id+' без места фарма')
   assert(b.steps.length===3&&b.tip&&b.focus)
   assert.equal(new URL(b.source).protocol,'https:')
   for(const tab of ['gear','build','farm','journal']){
    const href=classLink(hero,b.id,tab)
    assert.equal(publicPath(href),href.slice(1))
    assert.equal(parseClassRoute(publicPath(href).slice(8),{}).section,tab)
   }
   assert(validRanks(tree,b.ranks),id+' · неверный порядок очков')
   assert.equal(classPoints(b.ranks),51)
   assert.deepEqual(distribution(tree,b.ranks),b.totals)
   assert.equal(calcLink(tree,b.ranks),b.calc,id+' · ссылка')
   assert.deepEqual(parseBuildCode(tree,'v1-'+b.ranks.join('')),b.ranks)
   assert.equal(parseBuildCode(tree,'v1-'+'5'.repeat(b.ranks.length)),undefined)
   assert.equal(parseBuildCode(tree,'v1-555X'),undefined)
   assert.equal(parseBuildCode(tree,'v1-'),undefined)
   assert.equal(parseClassRoute(classLink(hero,b.id,'build').slice(9),{}).spec,b.id)
   const a=b.ranks.slice()
   for(let j=0;j<a.length;j++){
    assert(rankError(tree,a,j,1),id+' · 52-е очко')
    if(a[j])assert(!classRequirement(tree,a,tree.nodes[j]))
   }
   for(let step=0;step<51;step++){
    const j=a.findLastIndex((v,i)=>v>0&&!rankError(tree,a,i,-1))
    assert(j>=0,id+' · нельзя снять очко')
    a[j]--
    assert(validRanks(tree,a))
   }
   select(saveRanks(readClass(all,hero),tree,b.id,a))
   assert.deepEqual(customRanks(readClass(asCopy(all),hero),tree,b.id),a)
   select(saveRanks(readClass(all,hero),tree,b.id,b.ranks))
   assert.deepEqual(customRanks(readClass(all,hero),tree,b.id),b.ranks)
   const rows=outfit({},kit,classItems)
   assert.equal(rows.length,kit.items.off.length?17:16)
   assert.equal(new Set(rows.flatMap(r=>r.options)).size,rows.flatMap(r=>r.options).length,id+' · повтор предмета в двух слотах')
   assert(kit.priorities.length>=3&&kit.source)
   const patch={}
   for(const row of rows){
    slots++
    assert(row.options.length>1&&row.id===row.options[0],id+' · '+row.slot)
    const drop=starter[hero][b.id][row.slot]
    assert(row.options.includes(drop)&&['Задание','Добыча'].includes(classItems[drop].category),id+' без замены '+row.slot)
    assert(!/призыв рейдовой|реалов|Моквар/.test(classItems[drop].source),id+' · '+drop)
    patch[chosenKey(kit.id,row.slot)]=drop
    assert(slotLabel(hero,row.slot))
    for(const n of row.options){
     ids.add(n);options++
     const gear=classItems[n]
     assert(gear?.name&&gear.kind&&gear.source&&gear.category&&gear.icon&&gear.level&&gear.quality,n)
     assert(Object.keys(gear.stats).length||gear.effect,n)
     assert(!armor[gear.kind]||armor[gear.kind]<=caps[hero],id+' · '+gear.kind)
     if(row.slot==='main')assert.equal(noOff.test(gear.kind),!kit.items.off.length,id+' · '+n)
     if(dungeonMap(gear))assert(farmBySlug(dungeonMap(gear)))
     art(gearIcon(gear))
    }
   }
   select(patch)
   const changed=outfit(readClass(all,hero),kit,classItems)
   for(const row of changed)assert.equal(row.id,starter[hero][b.id][row.slot])
   const timer=startRun(scope.preferred[0],now,scope)
   assert.equal(timer.timerBuild,scope.spec)
   assert.deepEqual(Object.keys(timer).sort(),['timed','timer','timerBuild','timerFarm'])
   assert.equal(logName(farmByTimer(timer)),scope.preferred[0])
   assert.equal(runSettings(timer,scope).build,scope.spec)
   const record={date:'2026-12-01',location:scope.preferred[0],created:now,build:scope.spec,minutes:12,loot:15.5,cost:1.5,note:id}
   select({['run-'+id]:record})
   assert(exportRuns([record],scope.labels).includes(scope.labels[scope.spec]))
   assert.equal(shortStats(record,scope.labels),scope.labels[scope.spec])
  }
  select({[favKey(farmBySlug(trips[0].slug))]:true,[routeStage(trips[0].slug,0)]:true,[hasKey(17713)]:true,[paidKey(17713)]:classList.indexOf(hero)+0.25})
 }
 assert.equal(places.size,farms.length)
 assert.equal(routes,183)
 for(const f of farms.slice(71))assert(classFarms.paladin.some(p=>p.slug===f.slug&&p.build==='solo'),f.slug)
 for(const hero of classList)assert(classFarms[hero].filter(p=>farms.slice(71).some(f=>f.slug===p.slug)).length>=4,hero)
 assert.equal(ids.size,Object.keys(classItems).length)
 const copy=asCopy(all)
 assert.deepEqual(copy,all)
 assert(Object.keys(copy).every(k=>k.length<=70))
 assert.equal(forPaladin(copy)['worn-reaver'],13036)
 assert.equal(forPaladin(copy)['t0-0'],5)
 for(const hero of classList){
  const d=readClass(copy,hero),runs=totals(d).runs
  assert.equal(runs.length,classBuilds[hero].length)
  assert(runs.every(r=>r.note.endsWith('-'+hero)))
  assert.equal(classSpent(d),classList.indexOf(hero)+0.25)
  assert.equal(Object.keys(d).filter(k=>k.startsWith('farm-star-')).length,1)
  assert.equal(totals(d).net,14*runs.length)
  if(hero!=='paladin')assert.equal(d['t0-0'],undefined)
  writeClass(hero,p=>{all=merge(all,p)})({[runs[0].id]:null})
  assert.equal(totals(readClass(all,hero)).runs.length,runs.length-1)
 }
 assert.equal(totals(forPaladin(all)).runs.length,classBuilds.paladin.length-1)
 assert.equal(destinations({},'друид медведь')[0].href,'#classes/druid/guardian/build')
 assert.equal(destinations({},'маг снежная буря')[0].href.includes('/mage/'),true)
 assert(destinations({},'Тюрбан чароплета').some(x=>x.href.includes('/gear/head~22267')))
 for(const q of ['APL','апл','Мой паладин','ротация','примерка оружия']){
  assert.equal(destinations({},q).length,0,q)
 }
 for(const hero of classList){
  const route=parseClassRoute(hero,{})
  for(const entry of destinations({},'',{route})){
   assert.equal(publicPath(entry.href),entry.href.slice(1),entry.name)
  }
 }
 assert(destinations({},'Зелье').some(x=>x.href.startsWith('#alchemy/')))
 assert(destinations({},'Крак').some(x=>x.href.includes('/farm/mirefin')))
 console.log('OK •',classList.length,'классов •',branches,'веток •',count,'билд •',nodes,'талантов •',routes,'тактики •',steps.size,'этапов')
 console.log('OK •',slots,'слотов •',options,'вариантов •',ids.size,'предметов •',images.size,'файлов • раздельные журналы и резервное копирование')
}
