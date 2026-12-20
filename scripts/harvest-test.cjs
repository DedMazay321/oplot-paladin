const assert=require('node:assert/strict')
module.exports=function harvestTest(m,gear){
 const {herbSites,oreSites,harvestNotes,herbMenu,metalMenu,objects,herbsAlong,metalsAlong,trailSites,skinFor,skinDefaults,
  readSkinPath,skinPath,harvestIcons,harvestOrder,harvestAllows,skinAllows,skinOrder,herbSkill,skinLarge,harvestCount,wildCount,
  harvestRoute,wildRoute,gatherFor,siteTypes,itineraries,repairFor,farmBySlug,oreBearing,project,material,plantPairs,hidePairs,
  pairedSteps,trackedPath,harvestLoot,pairKey,rankPath,rankKey,duoLink,flagsFor,groupFlags,rankDefaults,ranking,exportRanking,exportRuns,copyOf,backup,clearTimer,logName,pairMatches}=m
 const wild={...skinDefaults,herbs:true,level:-1,ignoreSkill:false}
 const both={...wild,ore:true}
 const full={'skill-herbs':300,'skill-mining':300,'skill-skinning':300}
 const onHide=Object.keys(herbSites).filter(wildRoute),onRock=Object.keys(oreSites)
 const count=(a,db)=>a.reduce((k,s)=>k+db[s].length,0)
 assert.equal(herbSkill(full),300)
 assert.equal(herbMenu.length,30)
 assert.equal(metalMenu.length,12)
 assert.equal(harvestCount,58)
 assert.equal(wildCount,50)
 assert.equal(onHide.filter(k=>skinLarge(skinFor[k])).length,39)
 assert.equal(count(onHide,herbSites),508)
 assert.equal(count(onRock,herbSites),1833)
 assert.equal(count(onRock,oreSites),923)
 assert.deepEqual(Object.keys(herbSites).sort(),Object.keys(harvestNotes).sort())
 assert.equal(new Set(Object.values(harvestNotes)).size,108)
 assert.equal(skinPath(wild),'skinning-herbs')
 assert.equal(skinPath(both),'herbs-ore')
 assert.equal(readSkinPath('herbs-ore-h324-v176588~constructor').place,'')
 assert.equal(readSkinPath('herbs-ore-h324-v176588').choice.plant,0)
 assert.equal(readSkinPath('herbs-ore-h324-v176588').choice.vein,0)
 assert.equal(readSkinPath('herbs-ore~skin-tainted').place,'')
 assert.equal(readSkinPath('skinning-herbs~heavy-hyjal').place,'')
 assert.equal(readSkinPath('skinning-herbs~skin-gorillas').place,'')
 assert.equal(readSkinPath('herbs'),undefined)
 assert.equal(duoLink('__proto__',true,true),'__proto__')
 for(const slug of Object.keys(herbSites)){
  const combo=harvestRoute(slug),c=combo?both:wild
  const p=farmBySlug(slug),t=itineraries[slug][combo?0:1]
  assert(!!p&&t.world&&repairFor(slug).shops.length&&harvestNotes[slug].length>56,slug)
  assert(combo?gatherFor[slug]&&!skinFor[slug]:p.type===1&&!!skinFor[slug])
  assert.equal(duoLink(slug,combo,true),skinPath(c,'',slug))
  const unlocked=skinPath({...c,...full,ignoreSkill:true},'',slug)
  assert.equal(unlocked,skinPath(c)+'-all~'+slug)
  assert.equal(readSkinPath(unlocked).choice.ignoreSkill,true)
  const novice={'skill-herbs':1,'skill-mining':1,'skill-skinning':1}
  assert.deepEqual(pairedSteps(p,novice,readSkinPath(unlocked).choice),pairedSteps(p,{},c))
  assert.deepEqual(harvestLoot(slug,novice,readSkinPath(unlocked).choice,p.loot),harvestLoot(slug,{},c,p.loot))
  assert.equal(readSkinPath(skinPath({...c,level:2},'video',slug)).place,slug)
  assert.equal(readSkinPath(skinPath({...c,level:2},'video',slug)).choice.level,2)
  assert.equal(readSkinPath(skinPath({...c,level:2},'video',slug)).media,'video')
  assert.equal(pairKey(readSkinPath(duoLink(slug,combo,true)).choice),pairKey(c))
  assert(combo?harvestAllows(slug,full,c):skinAllows(p,full,c),slug)
  assert(Number.isFinite(combo?harvestOrder(slug,full,c):skinOrder(p,full,c)),slug)
  const a=herbsAlong(slug,{},c),b=metalsAlong(slug,{},c)
  const steps=pairedSteps(p,full,c)
  assert.equal(steps.length,t.stops.length)
  assert.equal(pairedSteps(p,full),undefined)
  assert.equal(new Set([{},both,wild,{ore:true}].map(m=>trackedPath(slug,m))).size,4)
  const sites=a.concat(b)
  for(const id of harvestLoot(slug,full,c,p.loot)){assert(material[id],slug+' '+id);gear(id)}
  t.stops.forEach((s,i)=>{
   const prefix=(i+1)+(combo?' → '+((i+1)%t.stops.length+1):'')+' · '+s.name
   assert(steps[i].startsWith(prefix)&&!steps[i].includes('undefined'),slug)
   assert.equal(steps[i]!==prefix,sites.some(v=>v.stage===i),slug)
  })
  assert(a.length>=2&&(combo?b.length>=2:b.length===0))
  assert.equal(new Set(sites.map(s=>s.index)).size,sites.length)
  assert.equal(sites.length,herbSites[slug].length+(oreSites[slug]?.length||0))
  if(combo)for(const id of harvestIcons(slug,full,c))gear(id)
  const cam=project(t,325,300,null,sites.map(v=>v.at))
  for(const s of sites){
   assert(t.stops[s.stage],slug)
   const x=cam.left+s.at[0]*cam.w/100,y=cam.top+s.at[1]*cam.h/100
   assert(x>0&&x<325&&y>0&&y<300,slug)
   const from=(s.leaf?herbSites[slug][s.index]:oreSites[slug][s.index-a.length])
   assert.equal(s.stage,from[0])
   assert.equal(s.types.length,new Set(s.types).size)
   assert.equal(s.types.length,from[1].length)
   for(const v of s.types){
    const type=objects[v]
    gear(type.itemId)
    assert(material[type.itemId],type.item)
    assert((s.leaf?herbMenu:metalMenu).some(k=>k.objectId===v),slug)
    const pick={...c,[s.leaf?'plant':'vein']:v}
    const link=readSkinPath(skinPath(pick,'',slug))
    assert.equal(link.place,slug)
    assert.equal(link.choice[s.leaf?'plant':'vein'],v)
    const positions=trailSites(slug,s.leaf,type.skill,v)
    const actual=positions.find(q=>q.index===s.index)
    assert.deepEqual(actual.at,from[1].find(o=>o[0]===v).slice(1))
    assert(oreBearing(t,actual).gap<=(combo?2.00001:2.50001),slug)
    if(type.skill>1)assert.equal(trailSites(slug,s.leaf,type.skill-1,v).length,0)
   }
  }
  assert(siteTypes(sites).length>=1)
 }
 for(const [plant,vein] of plantPairs){
  const c={...both,plant,vein}
  const keys=onRock.filter(k=>harvestAllows(k,{},c))
  assert(keys.length,'нет пары '+plant+' '+vein)
  const loaded=readSkinPath(skinPath(c,'',keys[0]))
  assert.equal(loaded.choice.plant,plant)
  assert.equal(loaded.choice.vein,vein)
  assert(pairMatches(keys[0],{},c,objects[plant].name+' '+objects[vein].item,'',''))
 }
 for(const [plant,hideId] of hidePairs){
  const c={...wild,plant,hideId,bigOnly:true}
  const keys=onHide.filter(k=>skinAllows(farmBySlug(k),{},c))
  assert(keys.length,'нет пары шкур '+plant+' '+hideId)
  const loaded=readSkinPath(skinPath(c,'',keys[0]))
  assert.equal(loaded.choice.plant,plant)
  assert.equal(loaded.choice.hideId,hideId)
  assert(loaded.choice.bigOnly)
 }
 assert(!harvestAllows('herb-hyjal',{'skill-mining':299},{...both,vein:566779}))
 assert(harvestAllows('herb-hyjal',{'skill-mining':299},{...both,vein:566779,ignoreSkill:true}))
 assert(!skinAllows(farmBySlug('shardtooth'),{'skill-herbs':289},{...wild,plant:176588}))
 assert.equal(clearTimer.timerHerbs,null)
 const flags=['duo','herbOre','skinHerbs','plain']
 const rows=flags.map((id,i)=>({location:logName(farmBySlug(i===1?'heavy-hyjal':'skin-tainted')),date:'2026-01-03',created:Date.now()+i,loot:10+i,cost:4,minutes:20,note:'',...flagsFor(id)}))
 assert.equal(pairKey(groupFlags(rows)),'plain')
 for(const [i,group] of flags.entries()){
  const row=rows[i]
  assert.equal(pairKey(row),group)
  if(i<3)assert.equal(rankKey(rankPath(row)),group)
  const stats=ranking(rows,{...rankDefaults,group})
  assert.equal(stats.total.count,1)
  assert.equal(stats.total.rate,(row.loot-row.cost)*3)
  assert.equal(pairKey(groupFlags(stats.rows[0].list)),group)
  const saved=backup.parse(JSON.parse(copyOf({'run-flowers':row,timerOre:row.ore,timerHerbs:row.herbs}))).data
  assert.deepEqual(saved['run-flowers'],row)
  assert.equal(saved.timerHerbs,row.herbs)
 }
 assert(exportRanking(ranking(rows,rankDefaults).rows).includes('Травы + руда'))
 assert(exportRuns(rows).includes('Травы + шкуры'))
 assert.throws(()=>backup.parse(JSON.parse(copyOf({'run-new':{...rows[1],herbs:'yes'}}))))
 console.log('Травы — 58 кругов с рудой, 50 со шкурами, все 3264 отметки, альтернативы, навыки, ссылки и журнал')
}
