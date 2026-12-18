import type {Data,Run} from './game'
import {readBuild,ready} from './talent-data'
import {farmByLog,timerLocation,farms,farmBySlug,timerId,logName} from './farm-data'
import {buildId,bossRole,rotationNames,rotationLinks,savedRotation,thresholds} from './universal-apl'

export const builds=['Не отмечена','Из видео · 13/33/5','Универсал · 13/31/7','Своя сборка','Урон со щитом · 12/31/8','Свет · 32/7/12','Защита · 12/39/0','Воздаяние · 12/8/31']
export type LogProfile={hero:string,name:string,labels:string[],spec:number,farm:string,journal:string,buildLink:string,mana:boolean,preferred:string[],spent:number}
export const farmLink=(scope:LogProfile|undefined,slug:string)=>scope?scope.farm+'/'+slug:'#farm/'+slug
export const journalLink=(scope?:LogProfile,slug?:string)=>(scope?.journal||'#journal')+(slug?'/'+slug:'')
export const combined='Оружейная и Собор'
export const routePath=(name:string)=>{
 const spot=farmByLog(name)
 return spot?'#route/'+spot.slug:name===combined?'#route/monastery':'#journal'
}
export const lastRoute=(d:Data)=>farms.find(f=>f.id===d.lastRoute)
export function routeLocation(d:Data,focus:string){
 const named=farmBySlug(focus)
 if(named)return logName(named)
 if(focus==='monastery')return combined
 const active=timerLocation(d)
 if(active&&active!=='Другое')return active
 const last=lastRoute(d)
 return last?logName(last):combined
}
export const stepId=(slug:string,n:number)=>'stage-'+slug+'-'+n
export const mapKey=(slug:string)=>'map-stop-'+slug

// A saved rotation is identified by its role and mana threshold. Zero means unknown.
export {thresholds}
export const rotations=rotationNames.flatMap((name,i)=>thresholds.map(n=>({id:i*100+n,label:name+' · '+n+'%'})))
export const rotationName=(value?:number)=>rotations.find(p=>p.id===value)?.label
export function settings(d:Data){
 const a=readBuild(d)
 const build=ready(a)?buildId(a):0
 const last=Number(d['apl-last'])
 const selected=build||([1,2,3,4].includes(last)?last:2)
 const profile=savedRotation(d,selected)
 return {build,apl:profile?profile.role*100+profile.mana:0,rotationLink:rotationLinks[profile?.role===bossRole?5:selected]}
}
export function runSettings(d:Data,scope?:LogProfile){
 if(!d.timer&&!d.timed)return scope?{build:scope.spec,apl:0}:settings(d)
 return {build:Number(d.timerBuild||0),apl:Number(d.timerApl||0)}
}
export function startRun(d:Data,location:string,now:number,scope?:LogProfile):Data{
 const {build,apl}=scope?{build:scope.spec,apl:0}:settings(d),id=timerId(location)
 return {timer:now,timed:null,timerFarm:id||null,timerBuild:build,timerApl:apl,...(id&&id!==102?{lastRoute:id}:{})}
}
export const clearTimer:Data={timer:null,timed:null,timerFarm:null,timerBuild:null,timerApl:null}
export const shortStats=(r:Pick<Run,'build'|'apl'>,labels=builds)=>[r.build?labels[r.build]:'',rotationName(r.apl)].filter(Boolean).join(' · ')
export function experiments(list:Run[],where:string){
 const sets=new Map<string,Run[]>()
 for(const r of list){
  if(r.location!==where||(!r.build&&!r.apl&&r.mana==null))continue
  const key=(r.build||0)+'-'+(r.apl||0)
  if(!sets.has(key))sets.set(key,[])
  sets.get(key)!.push(r)
 }
 return Array.from(sets,([key,rs])=>{
  const count=rs.length,minutes=rs.reduce((a,r)=>a+r.minutes,0)
  const profit=rs.reduce((a,r)=>a+r.loot-r.cost,0)
  const samples=rs.filter(r=>r.mana!=null)
  const mana=samples.length?Math.round(samples.reduce((a,r)=>a+r.mana!,0)/samples.length):null
  return {key,profile:rs[0],count,rate:Math.round(profit*6000/minutes)/100,mean:Math.round(minutes*10/count)/10,mana,samples:samples.length}
 }).sort((a,b)=>b.rate-a.rate||b.count-a.count)
}
export function exportRuns(list:Run[],labels=builds){
 const field=(s:string|number)=>{
  if(typeof s==='number')return String(s).replace('.',',')
  const literal=/^\s*[=+@-]/.test(s)?"'"+s:s
  return '"'+literal.replaceAll('"','""')+'"'
 }
 const rows:(string|number)[][]=[['Дата','Место','Минуты','Добыча','Расходы','Чистыми','Золото в час','Сборка','Ротация и порог','Мана в конце, %','Заметка']]
 for(const r of list)rows.push([r.date,r.location,r.minutes,r.loot,r.cost,Math.round((r.loot-r.cost)*10000)/10000,Math.round((r.loot-r.cost)*6000/r.minutes)/100,r.build?labels[r.build]:'',rotationName(r.apl)||'',r.mana??'',r.note])
 return '\uFEFF'+rows.map(row=>row.map(field).join(';')).join('\r\n')
}
