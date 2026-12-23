import type {Market} from './market-price'
import {suppliesAtShop,sellRaw,type Product,type Salvage} from './workshop-data'

// Расчёт за одно применение рецепта. У каждого лота своя комиссия.
export function afterSale(ask:number,count=1){
 const total=ask*count
 return total-Math.round(total*.05)
}
export function batchPrice(p:Product,market:Market,own:boolean){
 const parts=p.parts.map(([id,n])=>{
  const [ask=0,qty=0,daily=null]=market.quotes[id]||[]
  const shop=suppliesAtShop[id]
  // Покупные расходники в обоих режимах берём у более дешёвого продавца.
  const source=shop&&(!ask||shop<=ask||qty<n)?'shop':own&&!shop?'bag':'auction'
  const vendor=(sellRaw[id]||0)*n
  const cost=source==='shop'?shop*n:source==='bag'?Math.max(afterSale(ask,n),vendor):ask*n
  const known=source==='shop'||(ask>0&&(source==='bag'||qty>=n))
  return {id,n,ask,shop,cost,known,source,qty,daily}
 })
 const [ask=0,qty=0,daily=null]=market.quotes[p.out]||[]
 const cost=parts.reduce((s,v)=>s+v.cost,0)
 const net=afterSale(ask,p.count)
 const known=ask>0&&parts.every(v=>v.known)
 const gain=known?net-cost:null
 const thin=qty<p.count||daily===null||daily<p.count||parts.some(v=>v.source!=='shop'&&(v.qty<v.n||v.daily===0))
 return {p,parts,cost,ask,qty,daily,net,gain,thin}
}

export function shardPrice(x:Salvage,market:Market){
 const [ask=0,qty=0,daily=null]=market.quotes[x.shard]||[]
 const net=afterSale(ask)
 return {x,ask,qty,net,gain:ask?net-x.sale:null,thin:!qty||daily===null||daily<1}
}
export const byGain=(a:{gain:number|null},b:{gain:number|null})=>
 a.gain==null?Number(b.gain!=null):b.gain==null?-1:b.gain-a.gain
