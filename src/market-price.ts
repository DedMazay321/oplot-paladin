import {vendorPrices} from './market-rates'
import {shopIds} from './market-watch'
import {savedMarket} from './market-snapshot'

// All amounts are copper per unit. Volumes are estimates, never guaranteed sales.
export type Quote=[buyout:number,units:number,daily:number|null]
export type Market={at:number,source:'fg'|'tk',quotes:Record<number,Quote>}
export const markets={
 fg:{name:'forever-gold.de',href:'https://forever-gold.de/en/developers',url:'https://forever-gold.de/api/v1/prices/forever.pvp.horde.eu'},
 tk:{name:'auctionhouse.tk.gg',href:'https://auctionhouse.tk.gg/data/',url:'https://auctionhouse.tk.gg/api/m/eu-2-113'}
}
export const marketFee=.05
export const marketHour=3600000
export const stale=(m:Market,now:number)=>now-m.at>100*60000
export const marketKey='oplot.market.eu-pvp-horde.3'
export const fallbackMarket=savedMarket
const positive=(n:unknown):n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>0
const materials=Object.keys(vendorPrices).map(Number)
const ids=new Set([...materials,...shopIds])
export const buyout=(m:Market,id:number)=>m.quotes[id]?.[0]?m.quotes[id][0]/10000:undefined
type Json=Record<string,unknown>
const object=(o:unknown):o is Json=>!!o&&typeof o==='object'&&!Array.isArray(o)

function checked(at:unknown,source:Market['source'],quotes:Record<number,Quote>,now:number):Market|undefined{
 if(!positive(at)||at<savedMarket.at||at>now+5*60000||materials.filter(id=>quotes[id]).length<materials.length*.7)return
 return {at,source,quotes}
}
function record(quotes:Market['quotes'],id:unknown,price:unknown,qty:unknown,daily:unknown){
 if(!positive(id)||!ids.has(id)||!positive(price)||price>1e9||!positive(qty)||qty>1e9)return
 const volume=typeof daily==='number'&&Number.isFinite(daily)&&daily>=0&&daily<1e10?Math.round(daily):null
 quotes[id]=[price,qty,volume]
}
// Reject other regions, rulesets and factions, a different fee or a partial response.
// The secondary provider identifies PvP by grp=1, not by ruleset_name.
export function parseMarket(raw:unknown,source:Market['source'],now=Date.now()):Market|undefined{
 if(!object(raw)||!Array.isArray(raw.items)||raw.items.length>60000)return
 const quotes:Market['quotes']={}
 if(source==='fg'){
  if(raw.market!=='forever.pvp.horde.eu'||raw.cut!==marketFee||!positive(raw.updated))return
  for(const item of raw.items)if(object(item)&&!item.mixed)record(quotes,item.id,item.min,item.qty,item.perDay)
  return checked(raw.updated*1000,source,quotes,now)
 }
 const h=raw.house
 if(!object(h)||h.key!=='eu-2-113'||h.region!=='eu'||h.house!==113||h.grp!==1||h.faction!=='horde'||h.snapshot!==raw.t||!Array.isArray(raw.f))return
 const ask=raw.f.indexOf('ask'),qty=raw.f.indexOf('listed'),sold=raw.f.indexOf('vol24')
 if(ask<0||qty<0)return
 for(const i of raw.items)if(object(i)&&Array.isArray(i.o))record(quotes,i.id,i.o[ask],i.o[qty],i.o[sold])
 return checked(raw.t,source,quotes,now)
}
export function fromCache(json:string|null,now=Date.now()){
 try{
  if(!json||json.length>64000)return
  const parsed:unknown=JSON.parse(json)
  if(!object(parsed)||!object(parsed.market)||!positive(parsed.read)||parsed.read>now+60000)return
  const {at,source,quotes}=parsed.market
  if(!object(quotes)||source!=='fg'&&source!=='tk')return
  const out:Market['quotes']={}
  for(const id of ids){
   const q=quotes[id]
   if(Array.isArray(q))record(out,id,q[0],q[1],q[2])
  }
  const market=checked(at,source,out,now)
  if(market&&market.at<=parsed.read+300000)return {market,read:parsed.read}
 }catch{}
}
async function request(source:Market['source']){
 const controller=new AbortController(),cancel=setTimeout(()=>controller.abort(),10500)
 try{
  // Exactly one fixed market URL. No user identifiers, journal, filters or item list.
  const response=await fetch(markets[source].url,{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-cache'})
  if(!response.ok)return
  return parseMarket(await response.json(),source)
 }catch{return}
 finally{clearTimeout(cancel)}
}
export async function fetchMarket(current:Market){
 const primary=await request('fg')
 if(primary&&primary.at>=current.at&&Date.now()-primary.at<marketHour)return primary
 const other=await request('tk')
 return [primary,other].filter((m):m is Market=>!!m&&m.at>=current.at).sort((a,b)=>b.at-a.at)[0]
}
