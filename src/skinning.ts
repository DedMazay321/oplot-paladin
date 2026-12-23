import {herbsAlong,knownPlant,knownMetal,harvestRoute,wildRoute} from './harvest'
import {forMining,knownDuo,knownVein,veinIndex} from './duo'
import type {Data} from './game'
import type {Place} from './farm-data'
import type {Stop,Trail} from './trails'
import {skinAreas,skinNames,skinPriority} from './skin-data'

type XY=[number,number]
type Entry={
 id:number,name:string,map:number,zone:string,level:0|1|2
 way:Stop[],stops:Stop[],arrival?:XY[],returnPath?:XY[],service:[string,number,string]
}
export type SkinMob={
 id:number,name:string,lo:number,hi:number,base:number[],extra:number[],elite?:boolean
 source:string,report:string,classic?:number[],skinLog?:number[]
 step:[number,number],pages:[number,XY[]][]
}
export type SkinPlace={
 slug:string,route?:Entry,tactic:string,risk:string,first:number,group:number,mobs:SkinMob[],more?:[string,string]
}
export const skinFor:Record<string,SkinPlace>=Object.fromEntries(skinAreas.map(s=>[s.slug,s]))
export const skinKey='skill-skinning'
export const skinSkill=(d:Data)=>Number(d[skinKey]||0)
export const skinNeed=(level:number)=>level<=10?1:level<20?(level-10)*10:level*5
export const skinMax=(skill:number)=>skill<1?0:skill<100?10+Math.floor(skill/10):Math.min(60,Math.floor(skill/5))
export const lowSkill=(s:SkinPlace)=>Math.min(...s.mobs.map(m=>skinNeed(m.lo)))
export const fullSkill=(s:SkinPlace)=>Math.max(...s.mobs.map(m=>skinNeed(m.hi)))
export const skinRange=(a:number,b:number)=>a===b?String(a):a+'–'+b
export const mobLevel=(m:SkinMob)=>skinRange(m.lo,m.hi)
export const skinLarge=(s:SkinPlace)=>s.group>=5
export const skinBase=[2934,2318,2319,4234,4304,8170,248825,15417]
export const skinRewards=(s:SkinPlace)=>[...new Set(s.mobs.flatMap(m=>m.base).concat(s.mobs.flatMap(m=>m.extra)))]
export const skinHas=(m:SkinMob,id:number)=>!id||m.base.includes(id)||m.extra.includes(id)
export const skinDefaults={ore:false,herbs:false,plant:0,vein:0,hideId:0,bigOnly:false,wholePack:false,ground:-1,bySkill:false}
export type SkinChoice=typeof skinDefaults&{ignoreSkill:boolean}
// Share only catalogue filters. Never serialize search text, counters, skill, journal or character data.
type SkinSelection=Pick<SkinChoice,'ore'|'herbs'|'plant'|'vein'|'bigOnly'|'hideId'|'ground'>&{level:number,ignoreSkill?:boolean}
const difficulties=['easy','medium','hard']
export function skinPath(x:SkinSelection,media='',slug=''){
 const both=x.herbs&&x.ore
 const words=both?['herbs','ore']:x.herbs?['skinning','herbs']:x.ore?['skinning','ore']:['skinning']
 if(x.herbs&&knownPlant(x.plant))words.push('h'+x.plant)
 if(x.ore&&(both?knownMetal(x.vein):knownVein(x.vein)))words.push('v'+x.vein)
 if(!both&&x.bigOnly)words.push('packs')
 if(!both&&x.hideId&&Object.prototype.hasOwnProperty.call(skinNames,x.hideId))words.push(String(x.hideId))
 if(!x.ore&&!x.herbs&&x.ground===1)words.push('world')
 if(!x.ore&&!x.herbs&&x.ground===0)words.push('dungeon')
 if((x.ore||x.herbs)&&x.ignoreSkill)words.push('all')
 if(difficulties[x.level])words.push(difficulties[x.level])
 if(media==='video'||media==='shorts')words.push(media)
 return words.join('-')+(slug&&validPlace(slug,x.ore,x.herbs)?'~'+slug:'')
}
function validPlace(slug:string,ore:boolean,herbs:boolean){
 if(herbs)return ore?harvestRoute(slug):wildRoute(slug)
 return (!ore||knownDuo(slug))&&Object.prototype.hasOwnProperty.call(skinFor,slug)
}
export function readSkinPath(focus:string){
 const [prefix,slug='']=focus.split('~')
 const [name,...parts]=prefix.split('-')
 const both=name==='herbs'&&parts[0]==='ore'
 if(name!=='skinning'&&!both)return
 const hideId=both?0:Number(parts.find(v=>/^\d+$/.test(v)&&Object.prototype.hasOwnProperty.call(skinNames,v))||0)
 const media=parts.includes('shorts')?'shorts' as const:parts.includes('video')?'video' as const:'' as const
 const herbs=both||parts[0]==='herbs',ore=both||!herbs&&parts.includes('ore')
 const pick=Number(parts.find(v=>/^v\d+$/.test(v))?.slice(1)),plant=Number(parts.find(v=>/^h\d+$/.test(v))?.slice(1))
 const choice={ore,herbs,...((ore||herbs)&&parts.includes('all')?{ignoreSkill:true}:{}),plant:herbs&&knownPlant(plant)?plant:0,vein:ore&&(both?knownMetal(pick):knownVein(pick))?pick:0,
  hideId,bigOnly:!both&&parts.includes('packs'),ground:ore||herbs?-1:parts.includes('world')?1:parts.includes('dungeon')?0:-1,
  level:difficulties.findIndex(k=>parts.includes(k))}
 const place=validPlace(slug,ore,herbs)?slug:''
 return {choice,media,place}
}
const clean=(s:string)=>s.toLowerCase().replace(/ё/g,'е').replace(/[^а-яa-z0-9]/g,'')
export const skinPreferred=(s:SkinPlace,id:number,q='')=>{
 if(id)return id
 const word=clean(q)
 if(word.length<4)return 0
 return skinRewards(s).find(i=>clean(skinNames[i])===word)||0
}
export function skinAllows(f:Place,d:Data,x:SkinChoice){
 const s=skinFor[f.slug],n=x.ignoreSkill?0:skinSkill(d)
 return !!s&&(!x.herbs||wildRoute(f.slug)&&herbsAlong(f.slug,d,x).length>0)&&(!x.ore||forMining(f.slug,d,x).length>0)&&(!x.bigOnly||skinLarge(s))&&(x.ground<0||x.ground===f.type)
  &&(!n||!x.wholePack||fullSkill(s)<=n)&&s.mobs.some(m=>skinHas(m,x.hideId)&&(!n||skinNeed(m.lo)<=n))
}
export function skinOrder(f:Place,d:Data,x:SkinChoice){
 const s=skinFor[f.slug]
 if(x.bySkill)return lowSkill(s)*1000+fullSkill(s)
 const n=x.ignoreSkill?0:skinSkill(d)
 const priority=skinPriority.indexOf(f.slug)
 const usable=s.mobs.filter(m=>!n||skinNeed(m.lo)<=n)
 const rare=x.hideId&&usable.every(m=>!skinHas(m,x.hideId)||m.classic?.includes(x.hideId))
 const secondary=x.hideId&&skinBase.includes(x.hideId)&&!usable.some(m=>m.base[0]===x.hideId)
 // Start with level-60 objectives. Keep the low-skill training route first
 // when the user requests ordering by skill or filters by a specific metal.
 const high=(x.ore||x.herbs)&&!x.plant&&!x.vein&&!x.hideId&&fullSkill(s)>=245?500:0
 const dual=x.ore||x.herbs?1000-high-30*Math.min(12,(x.herbs?herbsAlong(f.slug,d,x):forMining(f.slug,d,x)).length):0
 const large=x.bigOnly?(10-s.group)*250:0
 return (n&&fullSkill(s)>n?20000:0)+(rare?10000:0)+(secondary?5000:0)+dual+large+(priority<0?200-s.group*10:priority)
}
export const skinIndex=(s:SkinPlace)=>['снятие шкур свежевание кожевник звери скиннинг skinning',veinIndex(s.slug),s.group>=5?'большие паки':'',...skinRewards(s).map(i=>skinNames[i])].join(' ')
export const skinGuide='https://www.wow-professions.com/forever/skinning-leveling-guide'
const anchor=(i:number)=>'https://forevercraft.ru/maps/?map='+i
export const skinPlaces:Place[]=[]
export const skinTrails:Record<string,Trail[]>={}
for(const s of skinAreas){
 const r=s.route
 if(!r)continue
 const {name,id,map,zone,level,stops}=r,slug=s.slug
 const reward=skinRewards(s)
 const loot=reward.filter(i=>![249427,249428,249429].includes(i)).slice(0,5)
 const tags=reward.filter(i=>skinBase.includes(i)).map(v=>skinNames[v])
 const links:Place['links']=[['Карта зверей',s.mobs[0].source],s.more||['Таблица навыка',skinGuide]]
 skinPlaces.push({id,slug,name,type:1,level,zone,pin:stops[0].at.join(' '),
  targets:s.mobs.map(m=>m.name).join(' · '),subtitle:tags.join(' · '),goals:[7],loot,
  access:r.way[0].tip,steps:stops.map(p=>p.tip),risk:s.risk,
  sell:'Обыщи каждую тушу перед снятием шкуры. Сравни цены материалов на аукционе и запиши выручку в журнал после продажи.',links})
 const base={image:map+'.webp',title:zone,width:1002,height:668,world:true,source:anchor(map)}
 skinTrails[slug]=[
  {...base,tab:'Как добраться',stops:r.way.concat({...stops[0],via:r.arrival||[]}),note:'Линия соединяет ориентиры. На склонах держись тропы, реки переходи по мосту или вброд.'},
  {...base,tab:'Где фармить',title:name,stops,returnPath:r.returnPath,local:true,reference:s.mobs[0].source,
   ...(/пещер|тоннел|туннел|грот/.test(stops.map(p=>p.name+' '+p.tip).join(' ').toLowerCase())?{note:'Точки нанесены на карту зоны. В пещере сверяй повороты с названиями этапов, проходы могут быть на разной высоте.'}:{})}
 ]
}
export const skinLayers=(s:SkinPlace,page:number)=>s.mobs.filter(m=>m.pages.some(([p])=>p===page))
export function applySkinSpawns(trails:Record<string,Trail[]>){
 for(const s of skinAreas){
  for(const m of s.mobs)for(const [page,points] of m.pages){
   const t=trails[s.slug][page]
   const layers=t.spawns??={}
   layers[m.name]??=points
  }
 }
}
