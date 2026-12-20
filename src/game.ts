export const supplies=['Сильный эликсир ловкости','Сильный эликсир защиты','Сочный стейк из волчатины','Мясо в соусе «Дыхание дракона»','Динамит «Pro-100-брос II»','Воспламеняющая смесь','Сильнейшее бесцветное лечебное зелье','Зелье свободы действий','Славная утренняя роса']
export type Run={date:string,location:string,minutes:number,loot:number,cost:number,note:string,created:number,build?:number,mana?:number,ore?:boolean,herbs?:boolean}
export type Data=Record<string,boolean|number|Run|null>
export type Change=(d:Data)=>void
export type Props={d:Data,update:Change}
export const gold=(n:number)=>n.toLocaleString('ru-RU',{maximumFractionDigits:4})
export const sum=(list:number[])=>list.reduce((a,b)=>a+b,0)
export const detailUrl=(id:number)=>'https://forevercraft.ru/database/item/'+id+'/'
export function totals(d:Data){
 const runs=Object.entries(d).filter(([k,v])=>k.startsWith('run-')&&!!v).map(([id,v])=>({id,...(v as Run)})).sort((a,b)=>b.date.localeCompare(a.date)||b.created-a.created)
 const net=sum(runs.map(r=>r.loot-r.cost)), minutes=sum(runs.map(r=>r.minutes))
 return {runs,net,minutes}
}
