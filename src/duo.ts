import {harvestRoute,wildRoute} from './harvest'
import type {Data} from './game'
import type {Trail} from './trails'
import {gatherKey} from './gather-data'
import {dual,veins} from './duo-data'

export const duoPairs:[number,number,string][]=[
 [8170,324,'Грубая + малый торий'],
 [248825,566779,'Сквернокожа + тяжёлый торий'],
 [4304,2040,'Плотная + мифрил'],
 [2318,1731,'Тонкая + медь']
]
export const combinedCount=Object.keys(dual).length
export const veinMenu=Object.values(veins).sort((a,b)=>a.skill-b.skill||a.name.localeCompare(b.name,'ru'))
export const miningSkill=(d:Data)=>Number(d[gatherKey(11)]||0)
export type OreFilter={ore:boolean,herbs?:boolean,plant?:number,vein:number,ignoreSkill:boolean}
export type Deposit={index:number,stage:number,leaf?:boolean,at:[number,number],types:number[]}
export const knownDuo=(slug:string)=>Object.prototype.hasOwnProperty.call(dual,slug)
export const knownVein=(v:number)=>Object.prototype.hasOwnProperty.call(veins,v)
export const duoLink=(slug:string,ore?:boolean,herbs?:boolean)=>(herbs
 ?ore&&harvestRoute(slug)?'herbs-ore~':!ore&&wildRoute(slug)?'skinning-herbs~':''
 :ore&&knownDuo(slug)?'skinning-ore~':'')+slug
export const veinIndex=(slug:string)=>knownDuo(slug)?['шкуры руда горное дело горняк минералы',...new Set(dual[slug].sites.flatMap(([,a])=>a.map(([v])=>veins[v].name+' '+veins[v].item)))].join(' '):''
// A reported position can produce several metals. Keep one pin per site, at
// the actual position for the selected type. Never add alternative yields.
export function deposits(slug:string,n=0,vein=0){
 const out:Deposit[]=[]
 if(!knownDuo(slug))return out
 dual[slug].sites.forEach(([stage,ores],index)=>{
  const choices=ores.filter(([v])=>(!vein||vein===v)&&(!n||veins[v].skill<=n))
  if(choices.length)out.push({index,stage,at:[choices[0][1],choices[0][2]],types:choices.map(([v])=>v)})
 })
 return out
}
export const forMining=(slug:string,d:Data,c:OreFilter)=>deposits(slug,c.ignoreSkill?0:miningSkill(d),c.vein)
export function oreList(points:Deposit[]){
 const ids=[...new Set(points.flatMap(p=>p.types))]
 const count=(id:number)=>points.filter(p=>p.types.includes(id)).length
 return ids.map(id=>veins[id]).sort((a,b)=>count(b.objectId)-count(a.objectId)||a.skill-b.skill)
}
export const siteWord=(n:number)=>n+' '+(n%10===1&&n%100!==11?'точка':n%10>=2&&n%10<=4&&(n%100<12||n%100>14)?'точки':'точек')
export const atText=(p:Deposit)=>p.at.map(x=>x.toFixed(1).replace('.',',')).join(' / ')
// Use map proportions for the projection. The dotted segment is a bearing,
// not a promise of a walkable path through hills or between cave levels.
export function oreBearing(t:Trail,p:Deposit){
 const ratio=t.width/t.height
 const line=t.stops.flatMap(s=>[...s.via,s.at]).concat(t.returnPath||[])
 let best=Infinity,at=line[0],along=0
 for(let i=1;i<line.length;i++){
  const [x,y]=line[i-1],dx=(line[i][0]-x)*ratio,dy=line[i][1]-y
  const a=(p.at[0]-x)*ratio,b=p.at[1]-y
  const part=Math.max(0,Math.min(1,(a*dx+b*dy)/(dx*dx+dy*dy||1)))
  const gap=Math.hypot(a-dx*part,b-dy*part)
  if(gap<best){best=gap;along=i-1+part;at=[x+dx*part/ratio,y+dy*part]}
 }
 return {at,gap:best,along}
}
