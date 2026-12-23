const assert=require('node:assert/strict')
module.exports=async function marketTest(m,gear){
 const {farms,farmBySlug,material,herbSites,oreSites,wildRoute,dual,gatherFor,skinFor,objects,
  expectedLoot,estimateIncome,compareEstimate,priceLine,readAdjustments,earnKey,combatRates,skinRates,enemyRefs,
  vendorPrices,parseMarket,fromCache,stale,marketHour:hour,fallbackMarket:market}=m
 const {at,quotes}=market,entries=Object.entries(quotes)
 assert(Object.keys(vendorPrices).length>=116)
 assert(Object.keys(vendorPrices).every(id=>quotes[id]),"Материалы в снимке")
 assert(quotes[250341]&&quotes[13452]&&!quotes[10258],"Проверка ассортимента")
 for(const [id,[ask,qty]] of entries){
  assert(ask>0&&qty>0,id)
  if(id in vendorPrices){assert(material[id]&&vendorPrices[id]>=0,id);gear(id)}
 }
 // Exercise each independent provider, including a non-standard column order.
 const fg={market:'forever.pvp.horde.eu',updated:at/1000,cut:.05,
  items:entries.map(([id,[min,qty,perDay]])=>({id:+id,min,qty,perDay}))}
 assert.deepEqual(parseMarket(fg,'fg',at),market)
 for(const change of [{market:'forever.pve.horde.eu'},{market:'forever.pvp.alliance.eu'},{market:'forever.pvp.horde.us'},{cut:.15},
  {updated:(at-hour)/1000},{updated:(at+hour)/1000},{items:fg.items.slice(0,20)},{items:{}},{items:fg.items.map(i=>({...i,mixed:true}))}]){
  assert.equal(parseMarket({...fg,...change},'fg',at),undefined)
 }
 const tk={t:at,house:{key:'eu-2-113',region:'eu',faction:'horde',grp:1,house:113,snapshot:at},
  f:['vol24','ask','listed'],items:entries.map(([id,[price,count,day]])=>({id:+id,o:[day,price,count]}))}
 assert.deepEqual(parseMarket(tk,'tk',at),{...market,source:'tk'})
 for(const change of [{key:'eu-1-113'},{faction:'alliance'},{grp:0},{region:'us'},{house:112},{snapshot:at-1}]){
  assert.equal(parseMarket({...tk,house:{...tk.house,...change}},'tk',at),undefined)
 }
 assert.equal(parseMarket({...tk,f:['ask']},'tk',at),undefined)
 assert.equal(parseMarket(null,'fg',at),undefined)
 assert.equal(stale(market,at+hour),false)
 assert.equal(stale(market,at+2*hour),true)
 const copy={market,read:at+10}
 assert.deepEqual(fromCache(JSON.stringify(copy),at+100),copy)
 assert.equal(fromCache(JSON.stringify(copy),at-hour),undefined)
 assert.equal(fromCache('{invalid',at),undefined)
 assert.equal(fromCache(JSON.stringify({...copy,market:{...market,quotes:{}}}),at+100),undefined)
 const quote=q=>({...market,quotes:{4306:q}})
 const herbs={...market,quotes:{8839:[2935,1000,100],8845:[2378,900,60]}}
 assert.deepEqual(m.salesTotal([priceLine(8839,10,herbs),priceLine(8845,5,herbs)]),{auction:41240,sell:0,fee:2062,net:39178})
 assert.deepEqual(m.salesTotal([]),{auction:0,sell:0,fee:0,net:0})
 assert.equal(m.salesTotal([priceLine(8839,1,{...market,quotes:{}})]).net,vendorPrices[8839])
 assert.equal(priceLine(4306,6,quote([1,100,100])).sell,'shop')
 assert.equal(priceLine(4306,6,quote([99999,2,0])).sell,'shop')
 assert.equal(priceLine(4306,6,quote([99999,1,null])).uncertain,true)
 assert.equal(priceLine(4306,6,quote([300,200,5])).thin,true)
 assert.equal(priceLine(4306,6,quote([300,200,20])).amount,1800)
 assert.equal(priceLine(12820,6,{...market,quotes:{}}).sell,'none')
 const base=(slug,choice={},d={})=>estimateIncome(farmBySlug(slug),d,market,choice)
 const keys=new Set()
 const all=[]
 function inspect(e){
  const {f,key,farm,items,profit,gross,auction,vendor,fee}=e
  assert(e.available&&Number.isSafeInteger(profit)&&profit>0,key)
  assert.equal(profit,gross-fee)
  assert.equal(gross,auction+vendor+farm.coin)
  assert.equal(fee,Math.round(auction*.05))
  assert.equal(items.length,new Set(items.map(i=>i.id)).size,key)
  assert(items.every(i=>i.units>0&&i.amount>=0&&material[i.id]&&vendorPrices[i.id]>=0),key)
  assert(farm.skinned<=farm.enemies+1e-8&&farm.runs<=5&&farm.plants+farm.veins<66,key)
  const {targets=[],bosses=[]}=combatRates[f.slug]||{}
  for(const id of [...targets,...bosses])assert(enemyRefs[id],key+' NPC '+id)
  const adjust={[key]:{speed:100,cost:42000}}
  assert.deepEqual(readAdjustments(JSON.stringify(adjust)),adjust)
  const changed=estimateIncome(f,{},market,e.choice,adjust)
  assert.equal(changed.profit,profit-42000,key)
  keys.add(key);all.push(e)
 }
 assert.equal(farms.length,228)
 for(const f of farms)inspect(base(f.slug))
 assert.equal(keys.size,228)
 assert.equal(Object.keys(combatRates).length,162)
 assert.equal(Object.keys(skinRates).length,139)
 assert.equal(Object.keys(skinFor).length,72)
 for(const [slug,skin] of Object.entries(skinFor)){
  const e=base(slug,{skin:true})
  assert(e.farm.skinned>0&&e.available,slug)
  for(const mob of skin.mobs)assert(skinRates[mob.id]?.length,slug+' '+mob.id)
 }
 for(const [slug,route] of Object.entries(gatherFor)){
  for(const n of route.items){
   const e=base(slug,{node:n.objectId})
   assert(e.available&&e.farm.yieldMap.has(n.itemId),slug+' '+n.itemId)
  }
 }
 const duos=[[Object.keys(dual),{ore:true}],[Object.keys(herbSites).filter(wildRoute),{herbs:true}],[Object.keys(oreSites),{herbs:true,ore:true}]]
 assert.deepEqual(duos.map(([slugs])=>slugs.length),[45,50,58])
 for(const [slugs,choice] of duos)for(const slug of slugs){
  const e=base(slug,choice),q=e.farm
  inspect(e)
  assert.equal(q.plants>0,!!choice.herbs,slug)
  assert.equal(q.veins>0,!!choice.ore,slug)
  if(choice.herbs&&choice.ore){
   assert(!q.skinned&&q.plants+q.veins>0)
   const pins=herbSites[slug].length+oreSites[slug].length
   assert(q.plants+q.veins<=66*pins/(pins+23)+1e-8,slug)
  }else{
   assert(q.skinned>0&&q.detour>0&&q.detour<60,slug)
   assert(q.enemies<base(slug,{skin:true}).farm.enemies,slug)
   const visits=(choice.herbs?herbSites[slug]:dual[slug].sites).length
   assert(q.plants+q.veins<=visits*.67+1e-8,slug)
  }
 }
 assert.equal(keys.size,228+153)
 const atlas=m.incomeAtlas({},market)
 assert.equal(atlas.length,381)
 assert.deepEqual(new Set(atlas.map(e=>e.key)),keys)
 for(const e of atlas){
  const link=m.duoLink(e.f.slug,e.choice.ore,e.choice.herbs)
  const focus=m.readSkinPath(link)
  const spot=focus?focus.place:link
  assert.equal(spot,e.f.slug)
  assert.equal(base(spot,focus?.choice).profit,e.profit,e.key)
 }
 for(const dir of [1,-1]){
  const ordered=[...all].sort((a,b)=>compareEstimate(a,b,dir))
  assert(ordered.every((e,i)=>!i||dir*(ordered[i-1].profit-e.profit)>=0))
  assert(compareEstimate(ordered[0],{...ordered[1],available:false},dir)<0)
 }
 assert.equal(compareEstimate(all[0],all[1],0),0)
 const armory=base('armory'),target=armory.f
 assert(estimateIncome(target,{},quote([100000,100,500])).profit>armory.profit)
 assert.equal(expectedLoot(target,{},{},200).runs,5)
 assert.equal(base('fishing').farm.catches,76)
 const boss=base('maraudon')
 assert(boss.farm.bossValue>0&&boss.vendor>=boss.farm.bossValue)
 assert(!boss.items.some(i=>i.id===17713))
 const hyjal='herb-hyjal',c={herbs:true,ore:true,plant:566786,vein:566779}
 const focused=base(hyjal,c)
 assert.deepEqual([...focused.farm.yieldMap.keys()].sort(),[objects[c.plant].itemId,objects[c.vein].itemId].sort())
 const low={'skill-herbs':1},novice={...low,'skill-mining':1}
 const partial=base(hyjal,c,low),locked=base(hyjal,c,novice)
 assert(partial.farm.limited&&partial.farm.missingLayer&&!partial.farm.plants&&partial.farm.veins>0)
 assert(locked.farm.locked&&locked.profit===focused.profit)
 assert.equal(base(hyjal,{...c,ignoreSkill:true},novice).farm.locked,false)
 assert.equal(base(hyjal,{...c,plant:-1,vein:-1}).available,false)
 assert.equal(base('skin-tainted',{herbs:true},{'skill-skinning':1}).farm.locked,true)
 assert.notEqual(earnKey(focused.f,c),earnKey(focused.f,{}))
 const faster=estimateIncome(focused.f,{},market,c,{[focused.key]:{speed:150,cost:0}})
 assert(Math.abs(faster.farm.plants-1.5*focused.farm.plants)<1e-6&&faster.profit>focused.profit)
 assert.deepEqual(readAdjustments('{"__proto__":{"cost":10,"speed":50},"constructor":{"cost":0,"speed":100},"armory":{"cost":-100,"speed":100},"cathedral":{"cost":0,"speed":250}}'),{})
 assert.deepEqual(readAdjustments('{broken'),{})
 // Simulate an unavailable endpoint, wrong faction and an outdated response without a network dependency.
 const originalFetch=global.fetch,realNow=Date.now
 const requests=[]
 let primary=fg,backup=tk
 try{
  Date.now=()=>at+100
  global.fetch=async (url,options)=>{
   requests.push({url,options})
   const data=url===m.markets.fg.url?primary:backup
   if(!data)throw Error('offline')
   return {ok:true,json:async()=>data}
  }
  assert.equal((await m.fetchMarket(market)).source,'fg')
  assert.equal(requests.length,1)
  Date.now=()=>at+hour+60000
  backup={...tk,t:at+hour,house:{...tk.house,snapshot:at+hour}}
  assert.equal((await m.fetchMarket(market)).at,at+hour)
  backup=tk
  Date.now=()=>at+100
  primary={...fg,market:'forever.pvp.alliance.eu'}
  assert.equal((await m.fetchMarket(market)).source,'tk')
  primary=null
  assert.equal((await m.fetchMarket(market)).source,'tk')
  assert.equal(await m.fetchMarket({...market,at:at+hour}),undefined)
  backup=null
  assert.equal(await m.fetchMarket(market),undefined)
  for(const {url,options} of requests){
   assert([m.markets.fg.url,m.markets.tk.url].includes(url))
   assert.equal(options.credentials,'omit')
   assert.equal(options.referrerPolicy,'no-referrer')
   assert.equal(options.redirect,'error')
  }
 }finally{global.fetch=originalFetch;Date.now=realNow}
 console.log('Доход · '+keys.size+' маршрутов и сочетаний · '+entries.length+' цен · два источника · комиссия, темп и сортировка')
}
