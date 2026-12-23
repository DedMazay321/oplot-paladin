const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')

module.exports=function checkSim(data){
 const {simSpecs,simSets,simEnchants,simSwaps,simSplit,simDigits,simSource,simRevision,profilesFor,
  classList,classBuilds,classTrees,classItems,kitFor,distribution,calcLink,classPoints,validRanks,parseBuildCode,
  setChoices,setSlots,selectedPreset,outfit,outfitPatch,choicePatch,compareRows,earlierRanks,saveRanks,customRanks,
  parseClassRoute,logProfile,slots,merge,hasKey,paidKey,copyOf,backup,chosenKey,raidEntries}=data
 const variants=Object.values(simSpecs).flatMap(o=>o.choices)
 assert.equal(variants.length,45)
 assert.equal(new Set(variants.map(v=>v.code)).size,44)
 assert.equal(Object.keys(simSpecs).length,31)
 assert.equal(Object.values(simSpecs).filter(o=>o.testing).length,4)
 assert.equal(Object.keys(simSets).length,59)
 assert.equal(simSets[24].ench.head,2543)
 assert.equal(simSets[24].ench.legs,2544)
 assert.equal(Object.keys(simSwaps).length,5)
 assert.match(simRevision,/^[a-f0-9]{40}$/)
 assert(fs.statSync(path.resolve(__dirname,'../docs/WoWSims-LICENSE.txt')).size>500)
 const specWithGear=new Set(),specWithTalents=new Set(),usedSets=new Set(),usedEnchants=new Set(),replaced=new Set()
 assert.equal(Object.keys(data.procRates).filter(id=>classItems[id]).length,38)
 for(const [id,p] of Object.entries(data.procRates)){
  assert([1,2].includes(p.kind)&&[1,2,3].includes(p.status)&&p.rate>0)
  assert(p.kind!==2||p.rate<=100)
 }
 assert.equal(data.procRates[278229].rate,2)
 assert.equal(data.procRates[278304].rate,2.6)
 assert.equal(data.procRates[278304].icdMs,100)
 assert.equal(data.procRates[18202].rate,2)
 assert.equal(data.procRates[1728].status,3)
 assert(!classItems[276742].effect.includes('5 сек'))
 const all=Object.values(simSets).flatMap(s=>s.items).filter(Boolean)
 assert.equal(new Set(all).size,313)
 let total=0,transfers=0,switched=0
 for(const hero of classList){
  const tree=classTrees[hero],codes=new Set()
  for(const [ind,b] of classBuilds[hero].entries()){
   const tag=hero+'/'+b.id,kit=kitFor(hero,b.id),cfg=profilesFor(hero,b.id)
   const profile=logProfile(hero,b,{})
   const archive=hero==='paladin'?[5,6,7,4][ind]:1+ind
   assert(profile.labels[archive].includes(data.pastLabels[hero][ind]),tag+' · журнал')
   assert(profile.labels.length<=21)
   const empty=saveRanks({},tree,b.id,b.ranks.map(()=>0))
   const custom=logProfile(hero,b,empty)
   assert(custom.labels[custom.spec].includes('Свои таланты'))
   assert(!codes.has(custom.spec));codes.add(custom.spec)
   if(cfg.choices.length){
    specWithTalents.add(tag)
    assert.deepEqual(simDigits(tree,cfg.choices[0].code),b.ranks,tag+' · базовая раскладка')
    assert.equal(b.source,simSource(cfg.choices[0].p))
   }else{
    assert(cfg.note&&!b.source.includes('github.com/wowsims/'),tag)
    assert(['paladin/solo','mage/blizzard','shaman/tank','druid/restoration'].includes(tag))
   }
   for(const c of cfg.choices){
    const a=simDigits(tree,c.code)
    assert.match(c.label,/[А-Яа-яЁё]/)
    assert(c.tip&&c.p)
    assert.equal(classPoints(a),51,tag)
    assert(validRanks(tree,a),tag)
    assert.equal(simSplit(c.code),distribution(tree,a).join('/'))
    assert.equal(new URL(calcLink(tree,a)).searchParams.get('t'),c.code.split('-').map(t=>t.replace(/0+$/,'')).join('-'))
    assert.deepEqual(parseBuildCode(tree,'v1-'+a.join('')),a)
    const saved=merge({},saveRanks({},tree,b.id,a))
    const record=logProfile(hero,b,saved)
    assert.equal(selectedPreset(hero,b,saved),c)
    assert(record.labels[record.spec].includes(simSplit(c.code)))
    assert(!codes.has(record.spec));codes.add(record.spec)
    assert.equal(!c.items.length,!!cfg.testing)
    for(const n of c.items)assert(simSets[n],tag+' · '+n)
   }
   const ids=setChoices(hero,b.id)
   if(ids.length)specWithGear.add(tag)
   for(const r of outfit({},kit,classItems)){
    for(const n of r.options){
     const choice=choicePatch({},kit,classItems,r.slot,n)
     assert(choice,tag+' · замена '+n)
     const {next,affected}=choice
     assert(next.some(t=>t.slot===r.slot&&t.id===n))
     assert.equal(new Set(next.map(u=>u.id)).size,next.length)
     assert.equal(next.find(t=>t.slot==='main').item.twoHanded===true,!next.some(t=>t.slot==='off'))
     if(affected.length){
      const both=compareRows(outfit({},kit,classItems),next,r.slot,affected)
      assert(both.oldItem&&both.newItem)
      if(r.slot==='main'&&affected.includes('off'))switched++
      else transfers++
     }
    }
   }
   for(const idx of ids){
    total++
    usedSets.add(idx)
    const set=simSets[idx],goal=setSlots(set)
    assert.equal(set.items.length,slots.length)
    assert.equal(!!classItems[goal.main].twoHanded,!goal.off,tag+' · '+idx)
    assert.match(simSource(set.p),/^https:\/\/github.com\/wowsims\/forever\/blob\/[0-9a-f]{40}\/ui\/specs\//)
    const before={[chosenKey(b.id,'ring1')]:kit.items.ring1[1],[hasKey(goal.neck)]:true,[paidKey(goal.neck)]:17.81}
    const {patch,save}=outfitPatch(before,kit,goal)
    const stored=merge(before,patch)
    assert.equal(stored[paidKey(goal.neck)],17.81)
    assert(stored[hasKey(goal.neck)])
    assert(Object.keys(patch).every(k=>k.startsWith('choice-'+b.id+'-')))
    const restored=backup.parse(JSON.parse(copyOf(stored))).data
    assert.deepEqual(merge(restored,save),before)
    const worn=outfit(restored,kit,classItems)
    assert.deepEqual(worn.map(r=>r.id),set.items.filter(Boolean),tag+' · '+idx)
    assert.equal(worn.filter(r=>r.have).length,1)
    assert.equal(new Set(worn.map(r=>r.id)).size,worn.length)
    for(const r of worn){
     assert(r.item.source&&r.item.name)
     assert(!r.item.category.includes('Другая фаза'),tag+' · фаза '+r.id)
     assert(!worn.some(u=>u!==r&&data.incompatible(classItems,u.id,r.id)))
     const focus='bis~'+idx+'~'+r.slot+'~'+r.id
     assert.equal(parseClassRoute(tag+'/gear/'+focus,{}).focus,focus)
     const alt=set.changed?.[r.slot]
     if(alt){
      assert.equal(simSwaps[alt].to,r.id)
      assert(simSwaps[alt].reason&&simSwaps[alt].url.startsWith('https://'))
      replaced.add(alt)
     }
     if(raidEntries[r.id]){
      const plan=data.raidPlans[hero][b.id]
      const other=slots.find(s=>plan.items[s]?.includes(r.id))
      assert(other,tag+' · рейд '+r.id)
      if(other!==r.slot)assert(['main-off','ring1-ring2','trinket1-trinket2'].includes([r.slot,other].sort().join('-')),tag+' · слот '+r.id)
     }
    }
    for(const [slot,n] of Object.entries(set.ench)){
     assert(goal[slot]&&simEnchants[n]?.[0],tag+' · '+slot)
     assert.match(simEnchants[n][1],/^(spell|item)=\d+$/)
     usedEnchants.add(n)
    }
   }
  }
 }
 assert.equal(specWithTalents.size,27)
 assert.equal(specWithGear.size,23)
 assert.equal(usedSets.size,59)
 assert.equal(usedEnchants.size,50)
 assert.equal(replaced.size,5)
 assert.equal(total,65)
 assert.equal(data.raidEntries[278452].boss,11)
 assert.equal(data.raidEntries[278408].boss,11)
 assert.equal(data.procRates[17068].rate,2)
 const logs=h=>logProfile(h,classBuilds[h][0],{}).labels
 assert.match(logs('warlock')[5],/Архив.*Власть над Тенями.*31\/0\/20/)
 assert.match(logs('warlock')[6],/Клеймо · Тьма/)
 assert.match(logs('warlock')[8],/18\/0\/33/)
 assert.match(logs('warlock')[9],/Колдовство.*Свои таланты/)
 assert.match(logs('mage')[12],/Архив.*12\/5\/34/)
 assert.match(logs('mage')[17],/12\/3\/36/)
 assert.match(logs('warrior')[8],/Архив.*3\/16\/32/)
 assert.match(logs('warrior')[12],/угроза.*4\/15\/32/)
 for(const b of classBuilds.warlock)for(const c of profilesFor('warlock',b.id).choices){
  assert.equal(c.items.length,2)
  assert.match(simSets[c.items[0]].label,/рейд$/)
  assert.match(simSets[c.items[1]].label,/до рейдов$/)
 }
 assert(switched>0&&transfers>0)
 const daggers=kitFor('rogue','assassination')
 const last={[chosenKey('assassination','off')]:278224,[paidKey(278224)]:10,[hasKey(278224)]:true}
 assert.deepEqual(data.outdatedChoices(last,daggers,classItems).map(item=>item.id),[278224])
 assert.equal(outfit(last,daggers,classItems).find(item=>item.slot==='off').item.kind,'Кинжал')
 assert(last[hasKey(278224)]&&last[paidKey(278224)]===10)
 const spare=simSets[26].swap
 assert.equal(spare.id,9449)
 assert(simEnchants[spare.enchant])
 assert(kitFor('paladin','retribution').items.main.includes(spare.id))
 assert(!simSets[26].items.includes(spare.id))
 const k=kitFor('warrior','fury'),two=setSlots(simSets[53]),pair=setSlots(simSets[52])
 const w=outfitPatch({},k,two).patch
 assert.equal(choicePatch(w,k,classItems,'off',pair.off),undefined)
 assert.equal(outfit(w,k,classItems,true).length,17)
 assert.equal(outfit(w,k,classItems).length,16)
 assert.equal(outfit(merge(w,outfitPatch(w,k,pair).patch),k,classItems).length,17)
 const old={'talent-set-protection':true,'point-protection-12962':5}
 const legacy=earlierRanks(old,classTrees.warrior,'protection')
 assert.equal(legacy.removed.length,1)
 assert.equal(legacy.left,48)
 assert.equal(old['point-protection-12962'],5)
 const next=merge(old,saveRanks(old,classTrees.warrior,'protection',legacy.ranks))
 assert.deepEqual(customRanks(next,classTrees.warrior,'protection'),legacy.ranks)
 assert(!earlierRanks(next,classTrees.warrior,'protection'))
 assert(data.destinations({},'WoWSims').some(a=>a.href.includes('/build/v1-')))
 assert(data.destinations({},'бис WoWSims').some(a=>a.href.includes('/gear/bis~')))
 console.log('OK • WoWSims •',variants.length,'вариантов •',usedSets.size,'комплектов •',usedEnchants.size,'улучшений •',switched,'смен оружия •',transfers,'перестановок')
}
