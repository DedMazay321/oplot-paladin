const assert=require('node:assert/strict')
module.exports=function testSkinning(data,find,gear){
 const {skinFor,skinNames,skinAreas,skinPlaces,skinHas,skinRewards,skinNeed,skinMax,skinAllows,
  skinDefaults,skinOrder,skinPreferred,skinLarge,skinKey,skinTrails,farmBySlug,itineraries,project}=data
 const choice={...skinDefaults,ignoreSkill:false}
 const {readSkinPath,skinPath}=data
 const defaults={...choice,level:-1}
 assert.equal(skinPath(defaults),'skinning')
 assert.equal(readSkinPath('skin-gorillas'),undefined)
 assert.equal(readSkinPath('skinning-999999~invalid').choice.hideId,0)
 assert.equal(readSkinPath('skinning-8170~constructor').place,'')
 const share={...defaults,hideId:8170,bigOnly:true,goal:4304,q:'секрет',wholePack:true,rank:true,[skinKey]:300}
 assert.equal(skinPath(share),'skinning-packs-8170')
 for(const s of skinAreas)for(const hideId of skinRewards(s)){
  for(const media of ['','shorts','video']){
   const x={...share,hideId,ground:farmBySlug(s.slug).type,level:farmBySlug(s.slug).level}
   const stored=readSkinPath(skinPath(x,media,s.slug))
   assert.equal(stored.media,media)
   assert.equal(stored.place,s.slug)
   assert.deepEqual(stored.choice,{ore:false,herbs:false,plant:0,vein:0,bigOnly:true,hideId,ground:x.ground,level:x.level})
  }
 }
 const candidates=(d,x={})=>skinAreas.map(s=>farmBySlug(s.slug)).filter(f=>skinAllows(f,d,{...choice,...x}))
 assert.equal(skinPlaces.length,47)
 assert.equal(skinAreas.length,72)
 assert.equal(new Set(skinAreas.map(s=>s.slug)).size,72)
 assert.equal(new Set(skinAreas.flatMap(s=>s.mobs.map(m=>m.id))).size,139)
 assert.equal(Object.keys(skinNames).length,32)
 assert.equal(skinAreas.flatMap(s=>s.mobs).reduce((n,m)=>n+m.base.length+m.extra.length,0),660)
 assert.equal(skinAreas.flatMap(s=>s.mobs).filter(m=>m.skinLog?.length).length,34)
 assert.equal(skinAreas.filter(skinLarge).length,53)
 assert.equal(candidates({}, {ground:0}).length,9)
 assert.equal(candidates({}, {ground:1,bigOnly:true}).length,48)
 assert.equal(candidates({}, {bigOnly:true}).length,53)
 const forPacks={...choice,bigOnly:true,hideId:8170}
 const rugged=candidates({},forPacks).sort((a,b)=>skinOrder(a,{},forPacks)-skinOrder(b,{},forPacks))
 assert.equal(rugged.length,17)
 assert.equal(rugged[0].slug,'shardtooth')
 assert.equal(skinAreas.filter(p=>p.mobs.some(m=>m.skinLog?.length)).length,21)
 assert(skinTrails['skin-gorillas'][1].note.includes('карту зоны'))
 assert(candidates({[skinKey]:265},{...forPacks,wholePack:true}).some(f=>f.slug==='skin-gorillas'))
 assert(!candidates({[skinKey]:250},{...forPacks,wholePack:true}).some(f=>f.slug==='skin-gorillas'))
 assert.equal(candidates({[skinKey]:300},{wholePack:true}).length,72)
 assert.deepEqual(find('',12).sort(),Object.keys(skinFor).sort())
 assert.deepEqual([1,10,11,19,20,60].map(skinNeed),[1,1,10,90,100,300])
 assert.deepEqual([0,1,9,10,99,100,299,300,305].map(skinMax),[0,10,10,11,19,20,59,60,60])
 for(let v=1;v<=300;v++)for(let lvl=1;lvl<=60;lvl++)assert.equal(skinMax(v)>=lvl,skinNeed(lvl)<=v)
 const intro=candidates({[skinKey]:1})
 assert(intro.length>0&&intro.length<skinAreas.length&&intro.every(f=>skinFor[f.slug].mobs.some(m=>m.lo<=10)))
 assert.equal(candidates({[skinKey]:1},{ignoreSkill:true}).length,72)
 const cats=farmBySlug('skin-cubs')
 assert(skinAllows(cats,{[skinKey]:150},choice))
 assert(!skinAllows(cats,{[skinKey]:150},{...choice,wholePack:true}))
 assert(skinAllows(cats,{[skinKey]:155},{...choice,wholePack:true}))
 let count=0
 for(const s of skinAreas){
  const k=s.slug,f=farmBySlug(k),pages=itineraries[k]
  assert.equal(!!s.route,!!skinTrails[k],k)
  assert(f.goals.includes(7)&&s.tactic&&s.risk&&s.first>=1&&s.group>=s.first,k)
  assert(Number.isFinite(skinOrder(f,{},choice)))
  const list=data.farmMobs(k)
  for(const m of s.mobs){
   assert(m.lo>=1&&m.hi<=60&&m.lo<=m.hi&&m.name&&m.base.length,k)
   assert(list.some(n=>n.name===m.name),m.name)
   assert(find(m.name,12).includes(k),m.name)
   assert(new URL(m.source).pathname.includes('/'+m.id)&&new URL(m.report).pathname.includes('/'+m.id),m.name)
   const [page,stop]=m.step
   assert(pages[page]?.stops[stop]&&m.pages.some(([p])=>p===page),k+' '+m.name)
   for(const [p,points] of m.pages){
    assert(points.length>0&&points.every(v=>v.length===2&&v.every(n=>n>0&&n<100)),k)
    assert.deepEqual(pages[p].spawns?.[m.name],points,k+' '+p+' '+m.name)
    count+=points.length
   }
   assert(!m.extra.some(n=>m.base.includes(n)))
   for(const id of [...m.base,...m.extra])assert(skinNames[id]&&skinHas(m,id))
  }
  for(const id of skinRewards(s)){
   assert.equal(skinPreferred(s,0,skinNames[id]),id)
   assert(find(skinNames[id],12).includes(k),k+' '+skinNames[id])
  }
  if(!s.route)continue
  assert.deepEqual(pages[0].stops.at(-1).at,pages[1].stops[0].at)
  for(const t of pages){
   assert(t.stops.every(p=>p.tip&&p.name&&p.via.every(v=>v.every(n=>n>0&&n<100))),k)
   for(const [w,h] of [[288,205],[320,224],[600,302]]){
    const {pins}=project(t,w,h,null)
    for(const [i,p]of pins.entries()){
     assert(p.x>16&&p.y>16&&p.x<w-16&&p.y<h-16,k)
     for(const q of pins.slice(0,i))assert(Math.hypot(p.x-q.x,p.y-q.y)>=28,k+' '+t.tab+' '+w)
    }
   }
  }
 }
 for(const id of Object.keys(skinNames).map(Number)){
  gear(id)
  const rows=candidates({}, {hideId:id})
  assert(rows.length&&rows.every(f=>skinFor[f.slug].mobs.some(m=>skinHas(m,id))))
 }
 assert.equal(count,2806)
 console.log('OK • снятие шкур • 72 места • 139 видов • 32 материала • '+count+' точек • карта, этажи и навык')
}
