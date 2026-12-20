import {pairNames,pairKey,pairKeys} from './harvest'
import {income,hour} from './profit'
export {income,hour} from './profit'
import type {Run} from './game'
import {farmByLog} from './farm-data'
import {skinFor} from './skinning'
import {gatherFor} from './gather-data'

export const rankGroups={all:'Все места',...pairNames,plain:'Без совмещённого сбора',hide:'Места снятия шкур',mine:'Круги горняков',herb:'Круги травников',dungeon:'Подземелья',world:'Открытый мир'}
export type RankGroup=keyof typeof rankGroups
export const rankDefaults={group:'all' as RankGroup,days:0,build:-1,min:1,term:''}
export type RankFilter=typeof rankDefaults

export const rankDate=(d:Date)=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
function match(row:Run,group:RankGroup){
 if(group==='all')return true
 if(group==='duo'||group==='skinHerbs'||group==='herbOre'||group==='plain')return pairKey(row)===group
 const f=farmByLog(row.location)
 if(!f)return group==='dungeon'&&row.location==='Оружейная и Собор'
 if(group==='dungeon')return f.type===0
 if(group==='world')return f.type!==0
 if(group==='hide')return !!skinFor[f.slug]
 return gatherFor[f.slug]?.kind===(group==='mine'?11:10)
}
const norm=(s:string)=>s.toLowerCase().replace(/ё/g,'е').replace(/[^а-яa-z0-9]/g,'')
export function ranking(runs:Run[],opt:RankFilter,now=new Date()){
 const end=rankDate(now)
 const start=rankDate(new Date(now.getFullYear(),now.getMonth(),now.getDate()+1-opt.days))
 const term=norm(opt.term)
 const grouped=new Map<string,Run[]>()
 for(const r of runs){
  if(!(r.minutes>0)||!Number.isFinite(r.minutes+r.loot+r.cost))continue
  if(opt.days>0&&(r.date<start||r.date>end))continue
  if(opt.build>=0&&(r.build||0)!==opt.build||!match(r,opt.group))continue
  const p=grouped.get(r.location)
  if(p)p.push(r)
  else grouped.set(r.location,[r])
 }
 const rows=Array.from(grouped,([name,list])=>{
  const f=farmByLog(name)
  const ordered=list.sort((a,b)=>b.date.localeCompare(a.date)||b.created-a.created)
  return {name,f,list:ordered,...income(list),latest:ordered[0].date}
 }).filter(r=>r.count>=opt.min&&(!term||norm([r.name,r.f?.name,r.f?.zone].join(' ')).includes(term)))
 rows.sort((a,b)=>b.rate-a.rate||b.minutes-a.minutes||b.count-a.count||a.name.localeCompare(b.name,'ru'))
 const total=income(rows.flatMap(r=>r.list))
 return {rows,total}
}
export type RankedPlace=ReturnType<typeof ranking>['rows'][number]
export function exportRanking(rows:RankedPlace[]){
 const clean=(v:string|number)=>typeof v==='number'?String(v).replace('.',','):'"'+(/^\s*[=+@-]/.test(v)?"'":'')+v.replaceAll('"','""')+'"'
 const cells:(string|number)[][]=[['Место в рейтинге','Маршрут','Зона','Золото в час','Заходов','Минуты','Выручка','Расходы','Чистая прибыль','Последний заход',...pairKeys.map(k=>'Заходы «'+pairNames[k]+'»')]]
 rows.forEach((s,i)=>cells.push([i+1,s.name,s.f?.zone||'',hour(s.rate),s.count,s.minutes,s.loot,s.cost,s.net,s.latest,...pairKeys.map(k=>s.list.filter(r=>pairKey(r)===k).length)]))
 return '\uFEFF'+cells.map(row=>row.map(clean).join(';')).join('\r\n')
}
