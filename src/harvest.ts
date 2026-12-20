import type {Data} from './game'
import type {Deposit} from './duo'
import {herbSites,oreSites} from './harvest-data'
import {gatherFor,gatherKey,type GatherNode} from './gather-data'

export type PairBits={ore?:boolean,herbs?:boolean}
export type HarvestChoice=PairBits&{vein:number,plant?:number,ignoreSkill:boolean}
export const pairNames={duo:'Шкуры + руда',skinHerbs:'Травы + шкуры',herbOre:'Травы + руда'}
export type PairKey=keyof typeof pairNames
export const pairPaths={duo:'skinning-ore',skinHerbs:'skinning-herbs',herbOre:'herbs-ore'}
export const rankPaths={duo:'ranking-ore',skinHerbs:'ranking-herbs',herbOre:'ranking-herbs-ore'}
export const pairKeys=Object.keys(pairNames) as PairKey[]
export const rankKey=(path?:string)=>pairKeys.find(k=>rankPaths[k]===path)
export const pairKey=({ore,herbs}:PairBits)=>herbs?ore?'herbOre':'skinHerbs':ore?'duo':'plain'
export const pairName=(r:PairBits)=>{const k=pairKey(r);return k==='plain'?'':pairNames[k]}
export const rankPath=(r:PairBits)=>{const k=pairKey(r);return k==='plain'?'ranking':rankPaths[k]}
export const flagsFor=(k:string)=>({ore:k==='duo'||k==='herbOre',herbs:k==='skinHerbs'||k==='herbOre'})
export const timerFlags=(d:Data)=>({ore:!!d.timerOre,herbs:!!d.timerHerbs})
export const groupFlags=(rows:PairBits[])=>rows.length&&rows.every(r=>pairKey(r)===pairKey(rows[0]))?rows[0]:{}
export const trackedPath=(slug:string,flags:PairBits={})=>slug+(flags.herbs?flags.ore?'-herbs-ore':'-herbs':flags.ore?'-ore':'')
export const pairKind=({ore,herbs}:PairBits)=>herbs?ore?14:15:ore?13:12
export const pairFlags=(k:number)=>({ore:k===13||k===14,herbs:k===14||k===15})
const own=(o:object,v:string|number)=>Object.prototype.hasOwnProperty.call(o,v)
export const harvestRoute=(slug:string)=>own(oreSites,slug)
export const wildRoute=(slug:string)=>own(herbSites,slug)&&!harvestRoute(slug)
export const harvestCount=Object.keys(oreSites).length
export const wildCount=Object.keys(herbSites).length-harvestCount
const menu=(kind:10|11)=>{
 const index=new Map<number,GatherNode>()
 for(const spec of Object.values(gatherFor))if(spec.kind===kind)for(const i of spec.items)index.set(i.objectId,i)
 return [...index.values()].sort((a,b)=>a.skill-b.skill||a.name.localeCompare(b.name,'ru'))
}
export const herbMenu=menu(10),metalMenu=menu(11)
export const objects:Record<number,GatherNode>=Object.fromEntries([...herbMenu,...metalMenu].map(i=>[i.objectId,i]))
const herbIds=new Set(herbMenu.map(i=>i.objectId))
export const knownPlant=(v:number)=>herbIds.has(v)
export const knownMetal=(v:number)=>own(objects,v)&&!herbIds.has(v)
export const herbSkill=(d:Data)=>Number(d[gatherKey(10)]||0)
export const plantPairs:[number,number,string][]=[
 [176588,175404,'Ледяной зев + богатый торий'],
 [176587,324,'Чумоцвет + малый торий'],
 [566786,566779,'Полынь + тяжёлый торий'],
 [1618,1731,'Мироцвет + медь']
]
export const hidePairs:[number,number,string][]=[
 [176588,8170,'Ледяной зев + грубая'],
 [566786,248825,'Полынь + сквернокожа'],
 [142142,4304,'Солнечник + плотная'],
 [1617,2318,'Сребролист + тонкая']
]
// Alternatives on one spot never add another pin. Its number and coordinates
// are stable across layer changes. The second layer starts after all herbs.
export function trailSites(slug:string,leaf:boolean,n=0,resource=0):Deposit[]{
 const db=leaf?herbSites:oreSites
 if(!own(db,slug)||resource<0)return []
 const offset=leaf?0:herbSites[slug].length
 const out:Deposit[]=[]
 db[slug].forEach(([stage,variants],j)=>{
  const choices=variants.filter(([id])=>(!resource||id===resource)&&(!n||objects[id].skill<=n))
  if(choices.length)out.push({index:j+offset,stage,leaf,at:[choices[0][1],choices[0][2]],types:choices.map(([id])=>id)})
 })
 return out
}
export function herbsAlong(slug:string,d:Data,c:HarvestChoice){
 return trailSites(slug,true,c.ignoreSkill?0:herbSkill(d),c.plant)
}
export function metalsAlong(slug:string,d:Data,c:HarvestChoice){
 return trailSites(slug,false,c.ignoreSkill?0:Number(d[gatherKey(11)]||0),c.vein)
}
export const harvestAllows=(slug:string,d:Data,c:HarvestChoice)=>harvestRoute(slug)&&herbsAlong(slug,d,c).length>0&&metalsAlong(slug,d,c).length>0
export function siteTypes(pins:Deposit[]){
 const count=new Map<number,number>()
 for(const p of pins)for(const v of p.types)count.set(v,(count.get(v)||0)+1)
 return [...count.keys()].sort((a,b)=>count.get(b)!-count.get(a)!||objects[a].skill-objects[b].skill).map(id=>objects[id])
}
export function harvestOrder(slug:string,d:Data,c:HarvestChoice&{bySkill?:boolean}){
 if(!harvestRoute(slug))return Infinity
 const h=herbsAlong(slug,d,c),o=metalsAlong(slug,d,c)
 if(!h.length||!o.length)return Infinity
 const skills=(a:Deposit[])=>a.flatMap(p=>p.types.map(v=>objects[v].skill))
 const a=skills(h),b=skills(o)
 if(c.bySkill)return Math.max(Math.min(...a),Math.min(...b))*1000+Math.min(...a)+Math.min(...b)
 // Count opportunities for both professions, giving priority to endgame materials at level 60.
 const late=!c.vein&&!c.plant&&Math.min(Math.max(...a),Math.max(...b))>=245
 const balanced=2*h.length*o.length/(h.length+o.length)
 const together=new Set(o.map(p=>p.stage))
 const common=new Set(h.filter(p=>together.has(p.stage)).map(p=>p.stage)).size
 return -(late?300:0)-balanced-common*2
}
export function harvestLoot(slug:string,d:Data,c:HarvestChoice,base:number[]){
 if(!c.herbs)return base
 const types=siteTypes([...herbsAlong(slug,d,c),...metalsAlong(slug,d,c)])
 return [...new Set([...(c.ore?[]:base),...types.map(n=>n.itemId)])]
}
export function harvestIcons(slug:string,d:Data,c:HarvestChoice){
 const a=siteTypes(herbsAlong(slug,d,c)),b=siteTypes(metalsAlong(slug,d,c))
 return [...new Set([a[0],b[0],...a.slice(1,3),...b.slice(1),...a.slice(3)].filter(Boolean).map(n=>n.itemId))].slice(0,5)
}
const normalize=(v:string)=>v.toLowerCase().replace(/ё/g,'е').replace(/[^а-яa-z0-9]/g,'')
export function pairMatches(slug:string,d:Data,c:HarvestChoice,q:string,base:string,extra:string){
 if(!q.trim())return true
 const pins=[...herbsAlong(slug,d,c),...c.ore?metalsAlong(slug,d,c):[]]
 const terms=siteTypes(pins).map(v=>v.name+' '+v.item)
 const text=normalize([base,extra,'трава травы травники травничество растения',c.ore?'руда горное дело горняк горник шахтер жилы':'шкуры звери кожа',...terms].join(' '))
 return q.split(/\s+/).every(word=>text.includes(normalize(word)))
}
