import {itineraries} from './trails'
import {gatherFor,nodePoints,gatherKey,type ResourceKind,type GatherNode} from './gather-data'
import type {Data} from './game'

export const opposite=(kind:ResourceKind):ResourceKind=>kind===10?11:10
const layers=new Map<string,GatherNode[]>()
export function zoneNodes(slug:string,k:ResourceKind){
 const g=gatherFor[slug]
 if(!g)return []
 const key=slug+'-'+k
 const hit=layers.get(key)
 if(hit)return hit
 const profiles=[g,...Object.values(gatherFor).filter(x=>x.map===g.map&&x!==g)]
 const nodes=Array.from(new Map(profiles.filter(p=>p.kind===k).flatMap(p=>p.items.map(n=>[n.objectId,n] as const))).values())
 layers.set(key,nodes)
 return nodes
}
export function nodeKind(slug:string,id:number):ResourceKind{
 const k=gatherFor[slug].kind
 return !id||zoneNodes(slug,k).some(n=>n.objectId===id)?k:opposite(k)
}

export function pairedNode(slug:string,d:Data,ignoreSkill=false,kind=gatherFor[slug].kind){
 const k=opposite(kind),level=ignoreSkill?0:Number(d[gatherKey(k)]||0)
 let pick:GatherNode|undefined,best=0
 const rare=(n:GatherNode)=>[1733,1734,2047,176589].includes(n.objectId)
 for(const n of zoneNodes(slug,k)){
  if(level&&n.skill>level)continue
  const {near}=coverage(slug,n.objectId)
  if(near&&(!pick||Number(rare(n))<Number(rare(pick))||rare(n)===rare(pick)&&near>best)){best=near;pick=n}
 }
 return pick
}

const normalize=(s:string)=>s.toLowerCase().replace(/ё/g,'е').trim()
export function preferredNode(slug:string,selected=0,q=''){
 const spec=gatherFor[slug],term=normalize(q)
 if(!spec)return 0
 if(selected&&spec.items.some(i=>i.objectId===selected))return selected
 if(term.length<3)return 0
 const names=spec.items.filter(i=>normalize(i.name).includes(term)||normalize(i.item).includes(term))
 return names.find(i=>normalize(i.name)===term)?.objectId||(names.length===1?names[0].objectId:0)
}

type Coverage={near:number,total:number,from:number,to:number,best:number}
const cache=new Map<string,Coverage>()
// Count each possible spawn at most once, even at a junction. The threshold
// is 3% of the map height, measured in the map's original aspect ratio.
export function coverage(slug:string,id:number):Coverage{
 const key=slug+'-'+id
 const known=cache.get(key)
 if(known)return known
 const g=gatherFor[slug]
 const node=g&&zoneNodes(slug,nodeKind(slug,id)).find(i=>i.objectId===id)
 const t=itineraries[slug]?.[0]
 if(!node||!t)return {near:0,total:0,from:0,to:0,best:0}
 const marks=nodePoints(g,node)
 const count=t.stops.map(()=>0),scale=t.width/t.height
 const lines=t.stops.flatMap(({at},from)=>{
  const next=t.stops[from+1]
  const points=[at,...(next?[...next.via,next.at]:t.returnPath||[])]
  return points.slice(1).map(([x,y],j)=>{
   const [u,v]=points[j],dx=(x-u)*scale,dy=y-v
   return {from,u,v,dx,dy,len:dx*dx+dy*dy||1}
  })
 })
 for(const [x,y] of marks){
  let closest=9,index=-1
  for(const {from,u,v,dx,dy,len} of lines){
   const a=(x-u)*scale,b=y-v,f=Math.max(0,Math.min(1,(a*dx+b*dy)/len))
   const distance=(a-dx*f)**2+(b-dy*f)**2
   if(distance<closest){index=from;closest=distance}
  }
  if(index>=0)count[index]++
 }
 const best=Math.max(...count),from=count.indexOf(best)
 const result={near:count.reduce((sum,n)=>sum+n,0),total:marks.length,from,to:(from+1)%count.length,best}
 cache.set(key,result)
 return result
}
