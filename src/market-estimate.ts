import {recentBySlug} from './farm-update'
import type {Data} from './game'
import {farms,type Place} from './farm-data'
import {gatherFor,gatherKey,type GatherNode} from './gather-data'
import {coverage,pairedNode} from './gather-path'
import {herbsAlong,metalsAlong,objects,pairName,trackedPath,harvestRoute,wildRoute,type PairBits} from './harvest'
import {forMining,knownDuo,type Deposit} from './duo'
import {skinFor,skinHas,skinNeed,skinSkill} from './skinning'
import {combatRates,skinRates,vendorPrices,type YieldRate} from './market-rates'
import {marketFee,type Market} from './market-price'

export type PriceChoice=PairBits&{skin?:boolean,hideId?:number,ignoreSkill?:boolean,plant?:number,vein?:number,node?:number,pair?:boolean}
export type Adjustment={speed:number,cost:number}
export type Adjustments=Record<string,Adjustment>
export const usual:Adjustment={speed:100,cost:0}
export const tuningKey='oplot.yield-settings.1'
export function readAdjustments(text:string|null){
 const out:Adjustments={}
 try{
  if(!text||text.length>64000)return out
  for(const [key,val] of Object.entries(JSON.parse(text))){
   const a=val as Adjustment
   if(/^[a-z][a-z0-9-]{1,80}$/.test(key)&&key!=='constructor'&&a&&Number.isInteger(a.speed)&&a.speed>=30&&a.speed<=200&&Number.isSafeInteger(a.cost)&&a.cost>=0&&a.cost<=99999999)out[key]={speed:a.speed,cost:a.cost}
  }
 }catch{}
 return out
}
export function earnKey(f:Place,c:PriceChoice){
 const slug=f.slug
 if(c.ore||c.herbs)return trackedPath(slug,c)
 if(c.pair&&gatherFor[slug])return slug+'-pair'
 if(c.skin&&skinFor[slug]&&!skinFor[slug].route)return slug+'-skin'
 return slug
}
export type EarningsLine={id:number,units:number,ask:number,merchant:number,qty:number,daily:number|null,amount:number,sell:'auction'|'shop'|'none',thin:boolean,uncertain:boolean}
export function salesTotal(items:EarningsLine[]){
 const auction=items.reduce((a,i)=>a+(i.sell==='auction'?i.amount:0),0)
 const sell=items.reduce((a,i)=>a+(i.sell==='shop'?i.amount:0),0)
 const fee=Math.round(auction*marketFee)
 return {auction,sell,fee,net:auction+sell-fee}
}
export function priceLine(id:number,units:number,m:Market):EarningsLine{
 const merchant=vendorPrices[id]||0,[ask,qty,daily]=m.quotes[id]||[0,0,null]
 // A unique listing without any turnover is not a credible basis for a whole hour.
 const uncertain=!!ask&&qty<=2&&(daily===null||daily<1)
 const sell=!uncertain&&ask*(1-marketFee)>merchant?'auction':merchant?'shop':'none'
 const amount=Math.round(units*(sell==='auction'?ask:sell==='shop'?merchant:0))
 return {id,units,ask,merchant,qty,daily,amount,sell,thin:sell==='auction'&&(daily!==null&&daily<units||qty<3),uncertain}
}

const stones:Record<number,number>={1731:2835,1732:2836,1735:2838,2040:7912,324:12365,175404:12365,177388:12365}
const rarity:Record<number,number>={1733:.15,1734:.15,2047:.12,176589:.055,566786:.58,566788:.58,566779:.75,1628:.73,142144:.73}
const perPick:Record<number,number>={176589:1,566786:1.55,566788:1.55,1628:1.65,142144:1.65,175404:3.2,177388:3.2,566779:2.1,324:2}
type Target={node:GatherNode,herb:boolean,weight:number}
function targets(f:Place,d:Data,c:PriceChoice){
 const list:Target[]=[],slug=f.slug,g=gatherFor[slug]
 function add(node:GatherNode,herb:boolean,n:number){
  if(n>0)list.push({node,herb,weight:n*(rarity[node.objectId]??1)})
 }
 if(c.herbs||c.ore){
  const flags={...c,ore:!!c.ore,vein:c.vein||0,ignoreSkill:!!c.ignoreSkill}
  const group=(sites:Deposit[],leaf:boolean)=>{
   // A pin can have several mutually exclusive yields. Never count them as extra nodes.
   for(const p of sites)for(const id of p.types)add(objects[id],leaf,1/p.types.length)
  }
  if(c.herbs)group(herbsAlong(slug,d,flags),true)
  if(c.ore)group(c.herbs?metalsAlong(slug,d,flags):forMining(slug,d,flags),false)
 }else if(g){
  const skill=c.ignoreSkill?0:Number(d[gatherKey(g.kind)]||0)
  for(const n of g.items)if((!c.node||c.node===n.objectId)&&(!skill||n.skill<=skill))add(n,g.kind===10,coverage(slug,n.objectId).near)
  const extra=c.pair&&pairedNode(slug,d,c.ignoreSkill)
  if(extra)add(extra,g.kind!==10,coverage(slug,extra.objectId).near)
 }
 return list
}

// Counts are modelling assumptions, separate from the quoted prices.
// A denser route reduces search time but never turns all map pins into guaranteed loot.
export function expectedLoot(f:Place,d:Data,c:PriceChoice={},speed=100){
 const slug=f.slug,g=gatherFor[slug],skin=skinFor[slug],combat=combatRates[slug]
 const leather=!!skin&&!!(c.skin||skin.route||c.herbs||c.ore||f.goals.includes(7)&&(f.type!==0||['mastiffs','sunken','wailing','uldaman'].includes(slug)))
 const yieldMap=new Map<number,number>()
 const unit=(id:number,n:number)=>{if(n>0)yieldMap.set(id,(yieldMap.get(id)||0)+n)}
 const yieldFor=(table:YieldRate[]|undefined,kills:number)=>table?.forEach(([id,q])=>unit(id,kills*q/100))
 const factor=speed/100
 let plants=0,veins=0,detour=0,locked=false,limited=false
 if(g||c.herbs||c.ore){
  let group=targets(f,d,c)
  if(!c.ignoreSkill&&(d[gatherKey(10)]||d[gatherKey(11)])){
   const unrestricted=targets(f,d,{...c,ignoreSkill:true})
   if(!group.length&&unrestricted.length){group=unrestricted;locked=true}
   else if(group.length<unrestricted.length)limited=true
  }
  const weight=group.reduce((v,t)=>v+t.weight,0)
  // The number of stops saturates, even when two professions are enabled.
  // On a skinning trip, each detour displaces 55 seconds of the mob circuit.
  const pace=g?(c.herbs&&c.ore||c.pair?66:58)*weight/(weight+23):Math.min(16,weight*.67)
  const pickup=pace*factor
  if(!g)detour=pace*55/60
  for(const {node:n,herb,weight:w} of group){
   const stops=pickup*w/weight
   if(herb)plants+=stops
   else veins+=stops
   // Ordinary herbs reflect the December 17 hotfix. Exceptional plants
   // and bonus lotuses are not valued as a regular double yield.
   unit(n.itemId,stops*(perPick[n.objectId]??(herb?3.5:2.35)))
   const stone=stones[n.objectId]
   if(stone)unit(stone,stops*.75)
  }
 }
 let enemies=0,skinned=0,runs=0,coin=0,grey=0,bossValue=0,catches=0
 const skinIds:number[]=[]
 if(combat){
  const pace=combat.runs?Math.min(factor,5/combat.runs):factor
  const adjusted=pace*(1-detour/60)
  enemies=combat.pace*adjusted
  runs=(combat.runs||0)*adjusted
  coin=Math.round(enemies*combat.coin+runs*(combat.cashRun||0))
  grey=Math.round(enemies*combat.grey)
  bossValue=Math.round(runs*(combat.vendorBoss||0))
  yieldFor(combat.items,enemies)
  if(leather){
   const level=c.ignoreSkill?0:skinSkill(d)
   const preferred=skin.mobs.filter(m=>skinHas(m,c.hideId||0))
   const eligible=preferred.filter(m=>!level||level>=skinNeed(m.lo))
   const take=eligible.length?eligible:preferred
   if(!eligible.length&&preferred.length)locked=true
   else if(level&&preferred.some(m=>level<skinNeed(m.hi)))limited=true
   // Excluding species makes the desired pack less dense.
   const attempts=enemies*(combat.skin??1)*(.45+.55*take.length/skin.mobs.length)
   for(const m of take){
    const access=level&&eligible.length?Array.from({length:m.hi-m.lo+1},(_,i)=>m.lo+i).filter(n=>skinNeed(n)<=level).length/(m.hi-m.lo+1):1
    const n=attempts*access/take.length
    skinned+=n
    yieldFor(skinRates[m.id],n)
    skinIds.push(m.id)
   }
  }
 }else if(recentBySlug[slug]?.fish){
  const pool=recentBySlug[slug]!.fish!
  catches=pool.pace*factor
  yieldFor(pool.items,catches)
 }else if(slug==='fishing'){
  // Fishing schools only, excluding crates and incidental catches.
  catches=76*factor
  unit(6358,catches*.55);unit(6359,catches*.45)
 }
 const missingLayer=!!(limited&&(c.herbs&&!plants&&c.plant!==-1||c.ore&&!veins&&c.vein!==-1))
 const detail=pairName(c)||(c.pair&&g?'Травы + руда':leather?'Снятие шкур':g?g.kind===10?'Травничество':'Горное дело':catches?'Рыбная ловля':f.type===0?'Подземелье':'Открытый мир')
 return {yieldMap,coin,grey,bossValue,enemies,skinned,runs,plants,veins,detour,catches,locked,limited,missingLayer,detail,skinIds}
}
export function estimateIncome(f:Place,d:Data,m:Market,c:PriceChoice={},adjustments:Adjustments={}){
 const key=earnKey(f,c),adjust=adjustments[key]??usual
 const farm=expectedLoot(f,d,c,adjust.speed)
 const items=Array.from(farm.yieldMap,([id,units])=>priceLine(id,units,m)).sort((a,b)=>b.amount-a.amount||a.id-b.id)
 const {auction,sell,fee}=salesTotal(items)
 const vendor=farm.grey+farm.bossValue+sell
 const gross=auction+vendor+farm.coin
 const profit=gross-fee-adjust.cost
 const partial=items.some(i=>i.sell==='none'||i.uncertain||!i.ask)
 return {f,key,choice:c,adjust,items,farm,auction,sell,vendor,fee,gross,profit,partial,available:gross>0}
}
export type Estimate=ReturnType<typeof estimateIncome>
// Each row represents one hour in one mode. Never add two hourly totals.
export function incomeAtlas(d:Data,market:Market,adjustments:Adjustments={}){
 const list:Estimate[]=[]
 for(const f of farms){
  const add=(c:PriceChoice)=>list.push(estimateIncome(f,d,market,c,adjustments))
  add({})
  if(knownDuo(f.slug))add({ore:true})
  if(wildRoute(f.slug))add({herbs:true})
  if(harvestRoute(f.slug))add({ore:true,herbs:true})
 }
 return list
}
export type PriceOrder=0|1|-1
export const compareEstimate=(a:Estimate,b:Estimate,order:PriceOrder)=>
 !order?0:Number(b.available)-Number(a.available)||order*(b.profit-a.profit)
