import type {Data} from './game'
import {type Hero,type Slot,type ClassKit,type ClassBuild,type TalentTree,slots} from './class-model'
import {classTrees} from './class-trees'
import {classBuilds} from './class-builds'
import {simSpecs,simSets,pastLabels,type SimSet} from './sim-data'
import {customRanks,earlierRanks} from './class-tools'

export const profilesFor=(h:Hero,s:string)=>simSpecs[h+'/'+s]
export function simDigits(t:TalentTree,code:string){
 const trees=code.split('-'),used=[0,0,0]
 return t.nodes.map(n=>Number(trees[n.tree]?.[used[n.tree]++]||'0'))
}
export const simSplit=(code:string)=>[0,1,2].map(n=>[...(code.split('-')[n]||'')].reduce((n,v)=>n+Number(v),0)).join('/')
export const sameBuild=(a:number[],b:number[])=>a.length===b.length&&a.every((n,i)=>n===b[i])
export function selectedPreset(hero:Hero,b:ClassBuild,d:Data){
 const t=classTrees[hero],a=customRanks(d,t,b.id)||earlierRanks(d,t,b.id)?.ranks||b.ranks
 return profilesFor(hero,b.id).choices.find(c=>sameBuild(a,simDigits(t,c.code)))
}
export const setChoices=(hero:Hero,s:string)=>[...new Set(profilesFor(hero,s).choices.flatMap(c=>c.items))]
export const setSlots=(g:SimSet)=>Object.fromEntries(slots.flatMap((s,i)=>g.items[i]?[[s,g.items[i]]]:[])) as Partial<Record<Slot,number>>
export function withPresets(hero:Hero,kit:ClassKit){
 const ids=setChoices(hero,kit.id)
 if(!ids.length)return kit
 const items={...kit.items}
 slots.forEach((s,i)=>{
  const extra=ids.flatMap(id=>[simSets[id].items[i],...(s==='main'&&simSets[id].swap?[simSets[id].swap!.id]:[])]).filter(Boolean)
  if(extra.length)items[s]=[...new Set([...(items[s]||[]),...extra])]
 })
 return {...kit,items}
}
// Preserve the previous IDs so recorded runs keep their original talent splits.
// New entries have stable IDs within the class, even when two splits have identical totals.
// Run records store numeric profile IDs. Reserve old entries on preset changes.
const retired: Partial<Record<Hero,{id:number,label:string,replace?:boolean}>>={
 warlock:{id:5,label:'Колдовство · Власть над Тенями · 31/0/20'},
 mage:{id:12,label:'Лёд · критические удары · 12/5/34',replace:true},
 warrior:{id:8,label:'Защита · Танк · угроза · 3/16/32',replace:true},
}
function logIndex(hero:Hero,index:number,normalCount:number){
 const item=retired[hero]
 if(!item||index<item.id)return index
 if(!item.replace)return index+1
 return index===item.id?normalCount:index
}
export function profileLabels(hero:Hero,initial?:string[]){
 const all=classBuilds[hero]
 const out=initial?.slice()||['Не отмечена',...all.map((b,i)=>(profilesFor(hero,b.id).choices.length?'Архив · ':'')+b.name+' · '+pastLabels[hero][i])]
 for(const b of all){
  const choices=profilesFor(hero,b.id).choices
  for(const c of choices)out.push((choices.length>1||hero==='warlock'&&b.id==='affliction'?(c.label.startsWith(b.name+' · ')?c.label:b.name+' · '+c.label):b.name)+' · '+simSplit(c.code))
 }
 for(const b of all)out.push(b.name+' · Свои таланты')
 const archive=retired[hero]
 if(archive){
  if(archive.replace)out.push(out[archive.id])
  out.splice(archive.id,archive.replace?1:0,'Архив · '+archive.label)
 }
 return out
}
export function logChoice(hero:Hero,b:ClassBuild,d:Data){
 const all=classBuilds[hero],index=all.findIndex(v=>v.id===b.id),t=classTrees[hero],a=customRanks(d,t,b.id)||earlierRanks(d,t,b.id)?.ranks
 const count=hero==='paladin'?8:all.length+1
 const variants=all.flatMap(v=>profilesFor(hero,v.id).choices)
 if(a&&!sameBuild(a,b.ranks)&&!selectedPreset(hero,b,d))return logIndex(hero,count+variants.length+index,count+variants.length+all.length)
 if(hero==='paladin'&&b.id==='solo')return 4
 const current=selectedPreset(hero,b,d)
 return current?logIndex(hero,count+variants.indexOf(current),count+variants.length+all.length):1+index
}
