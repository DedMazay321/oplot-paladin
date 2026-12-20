const assert=require('node:assert/strict')
module.exports=function testDuo(data,gear){
 const {dual,veins,combinedCount,deposits,forMining,knownDuo,oreBearing,duoLink,farmBySlug,skinAllows,
  skinDefaults,readSkinPath,skinPath,material,itineraries,project,skinOrder,skinFor,fullSkill}=data
 assert.equal(combinedCount,45)
 const filter={...skinDefaults,ore:true,level:-1,ignoreSkill:false}
 assert.equal(skinPath(filter),'skinning-ore')
 assert.equal(readSkinPath('skinning-ore-v999~constructor').choice.vein,0)
 assert.equal(readSkinPath('skinning-ore-v324~armory').place,'')
 assert.equal(duoLink('armory',true),'armory')
 assert(!knownDuo('constructor'))
 let total=0
 for(const [slug,info] of Object.entries(dual)){
  const f=farmBySlug(slug),t=itineraries[slug][1],s=skinFor[slug],all=deposits(slug)
  assert(info.tip.length>65&&t.world&&f.type===1,slug)
  assert(all.length>=2)
  const steps=data.pairedSteps(f,{},filter)
  assert.equal(steps.length,t.stops.length)
  assert.equal(data.trackedPath(slug,filter),slug+'-ore')
  assert(steps.every((name,i)=>name.startsWith((i+1)+' · '+t.stops[i].name)&&!name.includes('undefined')))
  total+=all.length
  assert(skinAllows(f,{},filter)&&Number.isFinite(skinOrder(f,{},filter)))
  assert(skinAllows(f,{'skill-skinning':fullSkill(s),'skill-mining':300},{...filter,wholePack:true}))
  const expected=all.filter(p=>p.types.some(v=>![1733,1734,2047].includes(v)))
  assert(expected.length>=2)
  const cam=project(t,325,300,null,all.map(p=>p.at))
  for(const p of all){
   assert(t.stops[p.stage])
   assert(oreBearing(t,p).gap<=3.00001)
   const x=cam.left+p.at[0]*cam.w/100,y=cam.top+p.at[1]*cam.h/100
   assert(x>0&&x<325&&y>0&&y<300,slug)
   for(const v of p.types){
    const type=veins[v]
    gear(type.itemId)
    assert(material[type.itemId],type.item)
    const pick={...filter,vein:v}
    const link=readSkinPath(skinPath(pick,'',slug))
    assert.equal(link.place,slug)
    assert.equal(link.choice.vein,v)
    assert.equal(link.choice.ore,true)
    const points=forMining(slug,{'skill-mining':type.skill},pick)
    const exact=points.find(q=>q.index===p.index)
    assert.deepEqual(exact.at,info.sites[p.index][1].find(o=>o[0]===v).slice(1))
    assert(oreBearing(t,exact).gap<=3.00001)
    if(type.skill>1)assert(!skinAllows(f,{'skill-mining':type.skill-1},pick))
   }
  }
 }
 assert.equal(total,268)
 for(const [hideId,vein] of data.duoPairs){
  const pair={...filter,hideId,vein,bigOnly:true}
  const known=Object.keys(dual).map(slug=>farmBySlug(slug)).filter(f=>skinAllows(f,{},pair))
  assert(known.length)
  if(vein===324)assert.equal(known.length,7)
  if(vein===566779)assert.equal(known.length,2)
  const {choice}=readSkinPath(skinPath(pair))
  assert.equal(choice.vein,vein)
  assert.equal(choice.hideId,hideId)
  assert(choice.ore&&choice.bigOnly)
 }
 assert.equal(deposits('skin-gorillas',245,324).length,11)
 assert.equal(deposits('hyjal',300).length,5)
 assert.equal(deposits('hyjal',299,566779).length,0)
 assert.equal(deposits('hyjal',300,566779).length,5)
 console.log('Шкуры + руда — все '+combinedCount+' маршрутов и '+total+' точек на карте')
}
