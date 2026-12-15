import {type Data,item} from './game'
import {options} from './alternatives'
import {book} from './aoe-data'

export type Hands={main:number,off:number}
export type HandSlot='main'|'off'
type Model={id:number,name:string,art:string}
const basic=(key:string)=>({id:item(key).icon,name:item(key).name})
const pick=(key:string,id:number)=>options(key).find(o=>o.id===id)!
export const original:Hands={main:2915,off:0}
export const starter:Hands={main:13036,off:1203}
export const bisHands=(solo:boolean):Hands=>({main:13361,off:solo?13375:278216})
export const weapons:Model[]=[
 {id:2915,name:'Ледорез Таруна',art:'taran'},
 {...basic('blade'),art:'blade'},
 {...basic('reaver'),art:'reaver'},
 {...pick('reaver',1721),art:'viking'},
 {...pick('reaver',2243),art:'edward'}
]
// The order corresponds to the two rows in crests.webp.
export const shields:{id:number,name:string}[]=[
 basic('shield'),basic('crest'),pick('crest',1168),pick('crest',13243),pick('crest',14002),
 book.find(i=>i.id===278216)!
]
const bare:Model={id:0,name:'Свободно',art:'bare'}
export const weapon=(h:Hands)=>weapons.find(w=>w.id===h.main)??bare
export const shield=(h:Hands)=>shields.find(s=>s.id===h.off)
export const describe=(h:Hands)=>[weapon(h).name,shield(h)?.name].filter(Boolean).join(' · ')
const valid=(list:{id:number}[],value:unknown)=>list.find(p=>p.id===value)?.id||0

// 0/0 is the screenshot. A shield on its own means the two-hander was put away.
export function readHands(d:Data):Hands{
 function old(key:string,starter:string){
  const value=d['worn-'+key]
  if(typeof value==='number')return value
  const legacy=[key,starter].find(k=>d['wear-'+k])
  return legacy?item(legacy).icon:0
 }
 const main=valid(weapons,old('reaver','blade'))
 const off=valid(shields,old('crest','shield'))
 return {main:main||(!off?original.main:0),off:main===original.main?0:off}
}
export function changeHand(current:Hands,slot:HandSlot,id:number):Hands{
 if(slot==='main'){
  if(id===original.main||!valid(weapons,id))return original
  return {...current,main:id}
 }
 const off=valid(shields,id)
 if(!off&&!current.main)return original
 return {main:off&&current.main===original.main?0:current.main,off}
}
export function handsPatch(h:Hands):Data{
 const two=h.main===original.main
 return {'worn-reaver':two?0:h.main,'worn-crest':two?0:h.off}
}
export function wearPatch(d:Data,key:string,id:number):Data{
 if(key!=='reaver'&&key!=='crest')return {['worn-'+key]:id}
 return handsPatch(changeHand(readHands(d),key==='reaver'?'main':'off',id))
}
