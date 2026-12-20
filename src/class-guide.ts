import {rankKey} from './harvest'
import type {Data} from './game'
import type {LogProfile} from './run-data'
import {builds} from './run-data'
import {farmBySlug,logName} from './farm-data'
import {readSkinPath,skinPath} from './skinning'
import {classBuilds} from './class-builds'
import {classKits} from './class-kits'
import {withRaid} from './raid-data'
import {classFarms} from './class-places'
import {bios,classList,classSections,isHero,classLink,readClass,type Hero,type ClassFarm,type ClassLocation,type ClassBuild,type KitItem} from './class-model'
import {classSpent} from './class-tools'
import {withPresets,profileLabels,logChoice} from './sim-profiles'

export const sectionTitles=['Экипировка','Билды','Фарм','Журнал']
export const buildFor=(hero:Hero,spec:string)=>classBuilds[hero].find(k=>k.id===spec)
export const kitFor=(hero:Hero,spec:string)=>withPresets(hero,withRaid(hero,classKits[hero].find(k=>k.id===spec)!))
export function preferredBuild(hero:Hero,d:Data){
 return classBuilds[hero][Number(d['main-build']||0)-1]||buildFor(hero,bios[hero].start)!
}
export function mainClass(d:Data):Hero|undefined{
 return classList[Number(d['main-class']||0)-1]
}

// Keep bookmarks for shared maps and logged runs. Retired sections go to the directory.
export function publicPath(hash:string){
 const path=hash.replace(/^#/,'')
 const [area,key]=path.split('/')
 if(area==='classes')return !key||!isHero(key)?'classes':path
 if(area==='alchemy')return key&&/^\d+$/.test(key)?'alchemy/'+key:'alchemy'
 if(area==='farm'||area==='route'||area==='journal'){
  const view=area==='journal'?'journal':'farm'
  const skin=key&&(area==='farm'||area==='journal')?readSkinPath(key):undefined
  const focus=area==='journal'&&(key==='ranking'||rankKey(key))?key:skin?skinPath(skin.choice,skin.media,skin.place):key&&(farmBySlug(key)||area==='farm'&&['atlas','profit','fresh','video','shorts','packs','herbs','mining'].includes(key))?key:''
  return classLink('paladin',bios.paladin.start,view,focus).slice(1)
 }
 return 'classes'
}
export function parseClassRoute(path:string,d:Data):ClassLocation|undefined{
 const [hero,id,view,focus]=path.split('/')
 if(!isHero(hero))return
 const spec=(buildFor(hero,id)||preferredBuild(hero,readClass(d,hero))).id
 const section=classSections.find(k=>k===view)||classSections.find(k=>k===id)||'gear'
 return {hero,spec,section,focus:focus||''}
}
export const fitsPlan=(p:ClassFarm,spec:string)=>p.build===spec||!!p.also?.includes(spec)
export function forSpec(hero:Hero,spec:string){
 return classFarms[hero].slice().sort((x,y)=>Number(fitsPlan(y,spec))-Number(fitsPlan(x,spec))||Number(y.build===spec)-Number(x.build===spec)||x.level-y.level)
}
export function logProfile(hero:Hero,b:ClassBuild,d:Data):LogProfile{
 const labels=hero==='paladin'?builds:profileLabels(hero)
 const spec=logChoice(hero,b,d)
 return {hero,name:bios[hero].name,spec,labels,mana:!['rogue','warrior'].includes(hero),
  farm:classLink(hero,b.id,'farm'),journal:classLink(hero,b.id,'journal'),buildLink:classLink(hero,b.id,'build'),
  preferred:forSpec(hero,b.id).map(p=>logName(farmBySlug(p.slug)!)),spent:classSpent(d)}
}
export const gearRegion=(item:KitItem)=>item.source.split(' · ')[0]
const dungeonMaps:Record<string,string>={'Мародон':'maraudon','Забытый Город (север)':'mastiffs','Стратхольм':'stratholme','Терраса Создателя':'terrace'}
export const dungeonMap=(item:KitItem)=>dungeonMaps[gearRegion(item)]
export const classImage=(h:Hero,kind:'scene'|'full')=>'./classes/art/'+h+'-'+kind+'.webp'
export const routeStage=(slug:string,n:number)=>'classStage-'+slug+'-'+n
