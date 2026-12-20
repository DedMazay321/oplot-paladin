import type {Data} from './game'
import type {ClassKit,KitItem,Slot,TalentTree,TalentNode} from './class-model'
import {slots} from './class-model'
import {dungeonVersions} from './raid-data'

export const classPoints=(ranks:number[])=>ranks.reduce((a,b)=>a+b,0)
export function branchPoints(t:TalentTree,ranks:number[],branch:number,before=7){
 return t.nodes.reduce((sum,n,i)=>sum+(n.tree===branch&&n.row<before?ranks[i]:0),0)
}
export const distribution=(t:TalentTree,a:number[])=>t.branches.map((_,b)=>branchPoints(t,a,b))
export const classCap=51
export const summaries=(t:TalentNode,rank:number)=>t.summary.replace(/\[([^\]]+)\]/g,(_,s:string)=>{
 const values=s.split('|')
 return values[Math.min(values.length-1,Math.max(0,rank-1))]
})
export function classRequirement(t:TalentTree,a:number[],n:TalentNode){
 const prior=t.nodes[n.from]
 if(prior&&a[n.from]<prior.max)return 'Сначала вложи '+prior.max+' из '+prior.max+' в «'+prior.name+'».'
 const above=branchPoints(t,a,n.tree,n.row)
 return above<5*n.row?'В рядах выше нужно '+5*n.row+' очков. Вложено '+above+'.':''
}
export function rankError(t:TalentTree,a:number[],i:number,delta:number){
 const n=t.nodes[i]
 if(a[i]+delta<0)return 'Нет вложенных очков.'
 if(a[i]+delta>n.max)return 'Уже достигнут максимальный ранг.'
 if(delta>0){
  if(classPoints(a)+delta>classCap)return 'Сначала освободи очки в другой ветке или в нижнем ряду.'
  return classRequirement(t,a,n)
 }
 const next=a.slice()
 next[i]+=delta
 const child=t.nodes.find((other,j)=>next[j]>0&&classRequirement(t,next,other))
 return child?'Сначала убери очки из «'+child.name+'».':''
}
export function validRanks(t:TalentTree,a:number[]){
 return a.length===t.nodes.length&&classPoints(a)<=classCap&&t.nodes.every((n,i)=>
  Number.isInteger(a[i])&&a[i]>=0&&a[i]<=n.max&&(!a[i]||!classRequirement(t,a,n)))
}
export function calcLink(t:TalentTree,a:number[]){
 const digits=t.branches.map((_,b)=>t.nodes.map((n,i)=>n.tree===b?a[i]:'').join('').replace(/0+$/,'')).join('-').replace(/-+$/,'')
 return digits?t.source+'?t='+digits+'&s='+t.version:t.source
}
export function parseBuildCode(t:TalentTree,text:string){
 if(!/^v1-[0-5]+$/.test(text))return
 const values=Array.from(text.slice(3),Number)
 return validRanks(t,values)?values:undefined
}
export const rankFlag=(s:string)=>'talent-set-'+s
const talentKey=(s:string,n:TalentNode)=>'point-'+s+'-'+n.spell
export function customRanks(d:Data,t:TalentTree,s:string){
 if(!d[rankFlag(s)])return
 const a=t.nodes.map(n=>Number(d[talentKey(s,n)]||0))
 return validRanks(t,a)?a:undefined
}
// Recover the usable portion of an older custom tree without writing it back automatically.
export function earlierRanks(d:Data,t:TalentTree,s:string){
 if(!d[rankFlag(s)]||customRanks(d,t,s))return
 const before=t.nodes.map(n=>Number(d[talentKey(s,n)]||0)),ranks=t.nodes.map(()=>0)
 let left=classCap
 for(const [i,n]of t.nodes.entries()){
  if(!Number.isInteger(before[i])||before[i]<=0||classRequirement(t,ranks,n))continue
  ranks[i]=Math.min(before[i],left,n.max)
  left-=ranks[i]
 }
 const removed=t.nodes.flatMap((n,i)=>before[i]!==ranks[i]?[n.name+' '+before[i]+' → '+ranks[i]]:[])
 return {ranks,removed,left}
}
export function saveRanks(d:Data,t:TalentTree,s:string,ranks:number[]|null){
 if(ranks&&!validRanks(t,ranks))throw Error('Некорректный набор талантов')
 const patch:Data={[rankFlag(s)]:ranks?true:null}
 t.nodes.forEach((n,i)=>{
  const k=talentKey(s,n),v=ranks?.[i]||null
  if(v!==(d[k]??null))patch[k]=v
 })
 return patch
}

export const hasKey=(id:number)=>'armor-'+id
export const paidKey=(id:number)=>'paid-'+id
export const chosenKey=(s:string,slot:Slot)=>'choice-'+s+'-'+slot
export const classSpent=(d:Data)=>Math.round(Object.keys(d).reduce((sum,k)=>k.startsWith('paid-')&&d[hasKey(Number(k.slice(5)))]?sum+Number(d[k]||0):sum,0)*10000)/10000
export type OutfitRow={slot:Slot,id:number,options:number[],item:KitItem,have:boolean}
export const incompatible=(items:Record<number,KitItem>,id:number,other:number)=>id===other||!!items[id].group&&items[id].group===items[other].group
export function outfit(d:Data,kit:ClassKit,items:Record<number,KitItem>,includeSpare=false):OutfitRow[]{
 const rows:OutfitRow[]=[]
 const preferred=(s:Slot)=>Number(d[chosenKey(kit.id,s)]||0)
 for(const slot of slots){
  const choice=preferred(slot)
  const variants=kit.items[slot]
  if(!variants?.length||!includeSpare&&slot==='off'&&rows.some(r=>r.slot==='main'&&r.item.twoHanded))continue
  // Keep archived item IDs only when a previous choice, a payment or an owned item still needs them.
  const options=variants.filter(id=>!dungeonVersions[id]||!variants.includes(dungeonVersions[id])||id===choice||!!d[hasKey(id)]||d[paidKey(id)]!=null)
  const order=options.includes(choice)?[choice,...options]:options
  const id=order.find(k=>!rows.some(r=>incompatible(items,k,r.id)))
  if(id)rows.push({slot,options,id,item:items[id],have:!!d[hasKey(id)]})
 }
 return rows
}
// A preset can use the same weapon in a different hand or exchange ring positions.
export function choicePatch(d:Data,kit:ClassKit,items:Record<number,KitItem>,slot:Slot,id:number){
 if(!kit.items[slot]?.includes(id))return
 const before=outfit(d,kit,items),curr=before.find(r=>r.slot===slot)
 if(!curr)return
 const patch:Data={[chosenKey(kit.id,slot)]:id===kit.items[slot]?.[0]?null:id}
 for(const row of before){
  if(row.slot===slot||!incompatible(items,id,row.id))continue
  const other=[curr.id,...row.options].find(n=>row.options.includes(n)&&!incompatible(items,n,id)&&
   !before.some(r=>r.slot!==row.slot&&r.slot!==slot&&incompatible(items,n,r.id)))
  if(!other)return
  patch[chosenKey(kit.id,row.slot)]=other===row.options[0]?null:other
 }
 const next=outfit({...d,...patch},kit,items)
 if(!next.some(r=>r.slot===slot&&r.id===id))return
 const affected=slots.filter(s=>s!==slot&&before.find(r=>r.slot===s)?.id!==next.find(r=>r.slot===s)?.id)
 return {patch,affected,next}
}
export function outdatedChoices(d:Data,kit:ClassKit,items:Record<number,KitItem>){
 return slots.flatMap(slot=>{
  const key=chosenKey(kit.id,slot),id=Number(d[key])
  return id&&items[id]&&!kit.items[slot]?.includes(id)?[{slot,key,id}]:[]
 })
}
export function outfitPatch(d:Data,kit:ClassKit,target:Partial<Record<Slot,number>>){
 const patch:Data={},save:Data={}
 for(const s of slots){
  const key=chosenKey(kit.id,s),options=kit.items[s],n=target[s]
  if(n&&!options?.includes(n))throw Error('Предмет не подходит для слота '+s)
  const v=n&&n!==options?.[0]?n:null
  if((d[key]??null)!==v){patch[key]=v;save[key]=d[key]??null}
 }
 return {patch,save}
}
// Split shared bonuses only when the comparison also includes a specialist stat.
export function statView(stats:Record<string,number>,others:Record<string,number>[]){
 const map={...stats}
 function split(src:string,keys:string[]){
  if(!map[src]||!others.some(s=>keys.some(k=>s[k])))return
  for(const key of keys)map[key]=(map[key]||0)+map[src]
  delete map[src]
 }
 split('Сила заклинаний',['Урон от заклинаний','Магическое лечение'])
 split('Сопротивление заклинаниям',['Сопротивление огню','Сопротивление льду','Сопротивление силам природы','Сопротивление тайной магии','Сопротивление тьме'])
 split('Сила атаки',['Сила атаки ближнего боя','Сила атаки дальнего боя'])
 return map
}
// Compare bonuses printed on the item. Broader bonuses also affect a more
// specific school, healing or ranged power. Never count them a second time.
export function printedBonus(stats:Record<string,number>,key:string){
 let v=stats[key]||0
 if(key==='Магическое лечение'||key==='Урон от заклинаний')v+=stats['Сила заклинаний']||0
 if(['Урон от магии льда','Урон от огня','Урон от тайной магии','Урон от темной магии','Урон от светлой магии','Урон от сил природы'].includes(key)){
  v+=(stats['Сила заклинаний']||0)+(stats['Урон от заклинаний']||0)
 }
 if(key==='Сила атаки ближнего боя'||key==='Сила атаки дальнего боя')v+=stats['Сила атаки']||0
 if(key.startsWith('Сопротивление ')&&key!=='Сопротивление заклинаниям')v+=stats['Сопротивление заклинаниям']||0
 return v
}
export function changeForStat(now:KitItem,next:KitItem,key:string){
 const before=printedBonus(now.stats,key),after=printedBonus(next.stats,key)
 return {before,after,gain:Math.round((after-before)*100)/100}
}
export function equipmentTotals(rows:OutfitRow[]){
 const dict:Record<string,number>={}
 for(const r of rows)for(const [k,v] of Object.entries(r.item.stats)){
  if(k!=='Урон в секунду')dict[k]=(dict[k]||0)+v
 }
 return statView(dict,[dict])
}
// Include every slot affected by the swap. Weapon DPS belongs to the individual weapon.
export function compareRows(before:OutfitRow[],after:OutfitRow[],slot:Slot,affected:Slot[]){
 const involved=(r:OutfitRow)=>r.slot===slot||affected.includes(r.slot)
 const view=(rows:OutfitRow[])=>{
  const main=rows.find(r=>r.slot===slot)!.item
  if(!affected.length)return main
  const stats=equipmentTotals(rows.filter(involved))
  if(main.stats['Урон в секунду'])stats['Урон в секунду']=main.stats['Урон в секунду']
  return {...main,stats}
 }
 return {oldItem:view(before),newItem:view(after)}
}
export const classPrices=(s:string)=>/^(?:\d{1,6})(?:[,.]\d{1,4})?$/.test(s)?Number(s.replace(',','.')):undefined
