import type {Data} from './game'
import {classBuilds} from './class-builds'
import {classItems} from './class-items'
import {slots,slotLabel,gearIcon,type Hero,type Slot,type ClassBuild} from './class-model'
import {hasKey,statView} from './class-tools'
import {simSets,simRevision,simEnchants} from './sim-data'
import {selectedPreset,setChoices} from './sim-profiles'
import type {Outfit,Piece} from './gear-io'

type Stats=Record<string,number>
// Russian name, WoWSims ItemType and HandType, level, quality, bundled icon,
// pairs of [Stat enum, amount], optional points and available random suffixes.
type Entry=[string,number,number,number,number,number,number[],[number,number[]]?]
export type Catalog={
 version:number,revision:string,labels:string[],items:Record<number,Entry>
 suffixes:Record<number,[string,number[]]>,enchants:Record<number,[string,number[]]>
 wanted:Record<number,Partial<Record<Slot,number>>>
}
let database:Promise<Catalog>|undefined
export function gearCatalog(){
 // A lazy static module works with the public site's offline data policy (connect-src 'none').
 const src=new URL('./equipment-60.js?v='+simRevision.slice(0,12),document.baseURI).href
 if(!database)database=import(src).then(mod=>{
  const data=mod.default as Catalog
  if(data.version!==1||data.revision!==simRevision||data.labels.length!==40||!data.items[13361])throw Error('version')
  return data
 }).catch(e=>{database=undefined;throw e})
 return database
}
const slotType=[1,2,3,4,5,6,7,8,9,10,11,11,12,12,13,13,14]
export function fitsSlot(e:Entry,i:number){
 if(e[1]!==slotType[i])return false
 return (i!==14||e[2]!==3)&&(i!==15||e[2]!==1&&e[2]!==4)
}
export function normalizeOutfit(draft:Outfit,cat:Catalog){
 const items:Outfit=slots.map(()=>null)
 const moved=draft.some((p,i)=>!!p&&!!cat.items[p.id]&&!fitsSlot(cat.items[p.id],i))
 // Older exports omit empty slots. Only compact lists can be realigned.
 if(moved&&draft.length<17){
  for(const p of draft){
   if(!p)continue
   const e=cat.items[p.id]
   if(!e)throw Error('В неполном списке есть неизвестный предмет №'+p.id+'. Используй полный экспорт с пустыми ячейками.')
   const i=items.findIndex((v,n)=>!v&&fitsSlot(e,n))
   if(i<0)throw Error('Не удалось определить ячейку для «'+e[0]+'». Импортируй один комплект.')
   items[i]=p
  }
 }else draft.forEach((v,i)=>{
  const e=v&&cat.items[v.id]
  if(e&&!fitsSlot(e,i))throw Error('Предмет «'+e[0]+'» не подходит для ячейки №'+(i+1)+'. Проверь порядок в выгрузке WoWSims.')
  items[i]=v
 })
 if(items[14]&&cat.items[items[14].id]?.[2]===4&&items[15])throw Error('Двуручное оружие занимает обе руки. Проверь предмет для левой руки.')
 return {items,moved}
}
export const pieceName=(id:number,cat:Catalog)=>classItems[id]?.name||cat.items[id]?.[0]||'Предмет №'+id
export const knownItem=(p:Piece,cat:Catalog)=>!!(classItems[p.id]||cat.items[p.id])
export const iconFor=(id:number,cat:Catalog)=>{
 const n=cat.items[id]?.[5]
 return classItems[id]?gearIcon(classItems[id]):!n?'':n<0?'./gear/'+(-n)+'.png':'./classes/items/'+n+'.png'
}
export function propsFor(piece:Piece,cat:Catalog,enchanted:boolean){
 const {id,enchant,suffix}=piece,item=cat.items[id],stats:Stats=item?{}:{...classItems[id]?.stats}
 delete stats['Урон в секунду']
 function add(pairs:number[],factor?:number,output=stats){
  for(let i=0;i<pairs.length;i+=2){
   const key=cat.labels[pairs[i]],v=factor==null?pairs[i+1]:Math.round(pairs[i+1]*factor/10000)
   if(key&&v)output[key]=(output[key]||0)+v
  }
 }
 if(item)add(item[6])
 const custom=item?.[7],key=Math.abs(suffix)
 const random=custom?.[1].includes(key)&&custom[0]?cat.suffixes[key]:undefined
 if(custom&&random)add(random[1],custom[0])
 const effect=cat.enchants[enchant]
 if(enchanted&&effect)add(effect[1])
 const permanent:Stats={}
 if(effect)add(effect[1],undefined,permanent)
 const title=simEnchants[enchant]?.[0]||effect?.[0]||Object.entries(permanent).map(([k,v])=>k+' '+(v>0?'+':'')+v).join(', ')
 return {stats,random:random?.[0],affixMissing:!!(custom||suffix)&&!random,
  enchant:enchant?title||'Чары №'+enchant:'',effectMissing:!!enchant&&!effect}
}
export type Choice={b:ClassBuild,id:number}
export function targetsFor(h:Hero,b:ClassBuild,d:Data){
 const presets:Choice[]=[]
 const chosen=selectedPreset(h,b,d)?.items[0]
 const fallback=b.id==='solo'?'protection':b.id==='blizzard'?'frost':''
 for(const spec of [b,...classBuilds[h].filter(v=>v.id===fallback),...classBuilds[h]]){
  const ids=setChoices(h,spec.id)
  for(const id of ids.sort((x,y)=>Number(y===chosen)-Number(x===chosen))){
   if(!presets.some(p=>p.id===id))presets.push({b:spec,id})
  }
 }
 return presets
}
export function simTarget(index:number,cat:Catalog):Outfit{
 const set=simSets[index]
 return slots.map((s,i)=>set.items[i]?{id:set.items[i],enchant:set.ench[s]||0,suffix:cat.wanted[index]?.[s]||0}:null)
}
function bonus(p:Piece|null,cat:Catalog,enchanted:boolean){return p?propsFor(p,cat,enchanted).stats:{}}
const sum=(list:Stats[])=>{
 const total:Stats={}
 for(const stats of list)for(const [k,v] of Object.entries(stats))total[k]=(total[k]||0)+v
 return total
}
function compareStats(before:Stats,after:Stats){
 const pair=[before,after]
 const from=statView(before,pair),to=statView(after,pair)
 return [...new Set([...Object.keys(from),...Object.keys(to)])].map(key=>{
  const current=from[key]||0,target=to[key]||0
  return {key,current,target,diff:Math.round((target-current)*100)/100}
 }).sort((a,b)=>Math.abs(b.diff)-Math.abs(a.diff)||a.key.localeCompare(b.key,'ru'))
}
const sameId=(current:Piece|null,next:Piece|null)=>!!current&&current.id===next?.id
const rightSuffix=(current:Piece|null,next:Piece|null)=>!next?.suffix||Math.abs(current?.suffix||0)===Math.abs(next.suffix)
const rightEnchant=(current:Piece|null,next:Piece|null)=>!next?.enchant||current?.enchant===next.enchant
const score=(a:Piece|null,b:Piece|null)=>sameId(a,b)?8+Number(rightSuffix(a,b))*2+Number(rightEnchant(a,b)):0
export function compareGear(items:Outfit,target:Outfit,cat:Catalog,enchanted=true){
 const order=slots.map((_,i)=>i)
 // Keep the character's original slots on the left. Pair matching rings,
 // trinkets and swappable one-handers without reusing the same piece twice.
 for(const i of [10,12,14]){
  const j=i+1
  if(i===14&&![items[i],items[j],target[i],target[j]].every(p=>p&&cat.items[p.id]?.[2]===2))continue
  if(score(items[i],target[j])+score(items[j],target[i])>score(items[i],target[i])+score(items[j],target[j])){
   order[i]=j;order[j]=i
  }
 }
 const rows=slots.map((slot,i)=>{
  const source=items[i],dest=target[order[i]],toSlot=slots[order[i]]
  const current=bonus(source,cat,enchanted),goal=bonus(dest,cat,enchanted)
  const match=sameId(source,dest)
  const state=!dest?'skip':!source?'empty':!match?'change':!rightSuffix(source,dest)?'suffix':!rightEnchant(source,dest)?'enchant':'same'
  return {slot,toSlot,i,source,dest,state,match,current,goal,deltas:compareStats(current,goal)} as const
 })
 const planned=rows.filter(r=>r.dest)
 const matches=planned.filter(r=>r.match).length
 const todo=planned.filter(r=>r.state!=='same')
 const stats=compareStats(sum(rows.map(r=>r.current)),sum(rows.map(r=>r.goal)))
 const effects=planned.filter(r=>r.dest?.enchant)
 const applied=effects.filter(r=>r.match&&rightEnchant(r.source,r.dest)).length
 const all=[...items,...target].filter((p):p is Piece=>!!p)
 const unknown=[...new Set(all.filter(p=>!knownItem(p,cat)).map(p=>p.id))]
 const problems=all.map(p=>propsFor(p,cat,enchanted))
 return {rows,planned,matches,todo,stats,applied,effects:effects.length,unknown,
  partial:unknown.length>0||problems.some(p=>p.affixMissing||enchanted&&p.effectMissing)}
}
export type SlotResult=ReturnType<typeof compareGear>['rows'][number]
export function markImported(items:Outfit,d:Data){
 const patch:Data={},undo:Data={}
 for(const p of items)if(p&&classItems[p.id]&&!d[hasKey(p.id)]){
  patch[hasKey(p.id)]=true
  undo[hasKey(p.id)]=d[hasKey(p.id)]??null
 }
 return {patch,undo}
}
export function changesText(h:Hero,title:string,todo:SlotResult[],cat:Catalog){
 return [title,...todo.map(({slot,dest,state})=>{
  if(!dest)return ''
  const x=propsFor(dest,cat,true)
  const place=state==='enchant'?'':classItems[dest.id]?.source
  return [slotLabel(h,slot),pieceName(dest.id,cat),x.random,place,x.enchant].filter(Boolean).join(' · ')
 })].join('\n')
}
