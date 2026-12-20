import {pairKey} from './harvest'
import type {Data,Run} from './game'
import {timerId} from './farm-data'

// IDs 1–3 are retained only to label historical runs in older backups.
import {profileLabels} from './sim-profiles'
export const builds=profileLabels('paladin',['Не отмечена','Архив · 13/33/5','Архив · 13/31/7','Архив · Своя сборка','Защита · соло · 12/31/8','Архив · Свет · 32/7/12','Архив · Защита · 12/39/0','Архив · Воздаяние · 12/8/31'])
export type LogProfile={hero:string,name:string,labels:string[],spec:number,farm:string,journal:string,buildLink:string,mana:boolean,preferred:string[],spent:number}
export const farmLink=(scope:LogProfile,slug:string)=>scope.farm+'/'+slug
export const journalLink=(scope:LogProfile,slug?:string)=>scope.journal+(slug?'/'+slug:'')
export const combined='Оружейная и Собор'
export const mapKey=(slug:string)=>'map-stop-'+slug

export function runSettings(d:Data,scope:LogProfile){
 return {build:d.timer||d.timed?Number(d.timerBuild||0):scope.spec}
}
export function startRun(location:string,now:number,scope:LogProfile):Data{
 const id=timerId(location)
 return {timer:now,timed:null,timerOre:null,timerHerbs:null,timerFarm:id||null,timerBuild:scope.spec}
}
export const clearTimer:Data={timer:null,timerOre:null,timerHerbs:null,timed:null,timerFarm:null,timerBuild:null}
export const shortStats=(r:Pick<Run,'build'>,labels=builds)=>r.build?labels[r.build]||'':''
export function experiments(list:Run[],where:string){
 const sets=new Map<string,Run[]>()
 for(const r of list){
  if(r.location!==where||(!r.build&&r.mana==null))continue
  const key=String(r.build||0)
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
 const rows:(string|number)[][]=[['Дата','Место','Минуты','Добыча','Расходы','Чистыми','Золото в час','Сборка','Мана в конце, %','Шкуры + руда','Травы + руда','Травы + шкуры','Заметка']]
 for(const r of list)rows.push([r.date,r.location,r.minutes,r.loot,r.cost,Math.round((r.loot-r.cost)*10000)/10000,Math.round((r.loot-r.cost)*6000/r.minutes)/100,r.build?labels[r.build]:'',r.mana??'',pairKey(r)==='duo'?'Да':'',pairKey(r)==='herbOre'?'Да':'',pairKey(r)==='skinHerbs'?'Да':'',r.note])
 return '\uFEFF'+rows.map(row=>row.map(field).join(';')).join('\r\n')
}
