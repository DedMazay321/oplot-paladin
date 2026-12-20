import type {Data} from './game'
import type {Place} from './farm-data'
import {itineraries} from './trails'
import {herbsAlong,metalsAlong,siteTypes,type HarvestChoice} from './harvest'
import {forMining,siteWord} from './duo'

// Stage numbers on the combined checklist are the same ones shown on the map.
// Gathering loops use outgoing legs. On skinning paths each number denotes a pack.
export function pairedSteps(f:Place,d:Data,c?:HarvestChoice){
 if(!c||!c.herbs&&!c.ore)return
 const both=c.herbs&&c.ore
 const t=itineraries[f.slug][both?0:1]
 if(!t)return
 const herbs=c.herbs?herbsAlong(f.slug,d,c):[]
 const ores=c.ore?both?metalsAlong(f.slug,d,c):forMining(f.slug,d,{...c,ore:true}):[]
 return t.stops.map((s,i)=>{
  const a=herbs.filter(p=>p.stage===i),b=ores.filter(p=>p.stage===i)
  const targets=[a,b].filter(p=>p.length>0).map(p=>{
   const kinds=siteTypes(p)
   const label=kinds.length===1?(p[0].leaf?kinds[0].name:kinds[0].item):p[0].leaf?'Травы':'Руда'
   return label+' · '+siteWord(p.length)
  })
  const number=both?(i+1)+' → '+((i+1)%t.stops.length+1):String(i+1)
  return [number,s.name,targets.join(' · ')].filter(Boolean).join(' · ')
 })
}
