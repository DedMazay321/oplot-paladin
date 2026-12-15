import {type Data,type Item,item,all,equip,totals,covered,setKeys,route} from './game'
import {type Target,targets} from './bis-data'
import {original,readHands,weapon,shield} from './hands'
import {chosen,options} from './alternatives'
import {readBuild,ready} from './talent-data'
export {talentKeys} from './talent-data'

export const sections=['shop','loot','wear','later']
export const stages=[
 {name:'Меч и щит',ids:['blade','shield']},
 {name:'Улучшения у кузнеца',ids:['spike','chain']},
 {name:"Доспехи Крол'дока",ids:['shoulder','gloves','legs']},
 {name:'Кираса с лечением',ids:['silver','demon']},
 {name:'Запасной щит',ids:['spare','second']}
]
export const targetFor=(i:Item)=>targets.find(t=>i.key==='nagel'?t.gear.key==='awareness':t.gear.icon===i.icon||options(t.gear.key).some(o=>o.id===i.icon))
export const selectedCount=(d:Data)=>targets.filter(t=>chosen(t.gear.key,d)).length
export const routeKeys=route.flatMap((s,i)=>s.list.map((_,j)=>'r'+i+'-'+j))
export function nextStep(d:Data){
 if(d.timer||d.timed)return {label:'Фарм',title:d.timer?'Идёт заход':'Запиши добычу',action:'В журнал',href:'#journal'}
 const {shop}=totals(d)
 const hints:Record<string,string>={
  blade:'Купи одноручный меч',shield:'Купи основной щит',spike:'Купи шип для щита',chain:'Купи цепь для меча',
  shoulder:"Купи наплечье Крол'дока",gloves:"Купи рукавицы Крол'дока",legs:"Купи ножные латы Крол'дока",
  silver:'Купи кирасу с лечением',demon:'Купи кирасу с лечением',spare:'Купи запасной щит',second:'Купи второй шип'
 }
 const buy=shop.find(i=>!covered(d,i)&&!['spare','second'].includes(i.key))
 if(buy)return {label:'Аукцион',title:hints[buy.key],gear:buy,action:'Показать',tab:'shop'}
 if(!covered(d,item('helm')))return {label:'Добыча',title:"Добудь шлем Крол'дока",gear:item('helm'),action:'Где найти',tab:'loot'}
 if(!d.ench0||!d.ench1)return {label:'Улучшения',title:!d.ench0?'Установи шип на щит':'Установи цепь на оружие',gear:item(!d.ench0?'spike':'chain'),action:'Отметки',tab:'wear',jump:'enchants'}
 if(!ready(readBuild(d)))return {label:'Подготовка',title:'Проверь таланты защиты',action:'К талантам',href:'#talents'}
 return {label:'Фарм',title:'Начни с Оружейной',action:'Маршрут',href:'#route'}
}
export type Piece={name:string,icon?:number}
export function compare(t:Target,d:Data){
 const k=t.gear.key, index=targets.indexOf(t), choice=chosen(k,d)
 const list=options(k).map(o=>({name:o.name,icon:o.id}))
 const old:Piece=k==='reaver'?{name:t.current,icon:original.main}:list.find(o=>o.name===t.current)||{name:t.current}
 const starter=equip[index][2]
 const basic=starter?item(starter==='chest'?(d.small?'silver':'demon'):starter):undefined
 const prefer=basic&&(!!d[basic.key]||['blade','shield','silver','demon','essence','belt','ring',...setKeys].includes(basic.key))?basic:t.gear
 const recommended:Piece=choice?{name:choice.name,icon:choice.id}:d[k]?t.gear:prefer
 const has=(p:Piece)=>p.name===t.current||all.some(i=>i.icon===p.icon&&!!d[i.key])
 const was=[t.gear,basic,...all.filter(i=>list.some(o=>o.icon===i.icon))].find(i=>i&&d['wear-'+i.key])
 const recorded=d['worn-'+k]
 const hands=readHands(d)
 const held=k==='reaver'?weapon(hands):k==='crest'?shield(hands):null
 const current:Piece=held?{name:held.name,icon:held.id||undefined}:k==='crest'?old:
   typeof recorded==='number'?[t.gear,...list].find(p=>p.icon===recorded)||old:was||old
 const same=current.name===recommended.name||(!choice&&!!current.icon&&current.name!==old.name&&!d[k]&&['reaver','crest'].includes(k))
 const goal:Piece=same&&recommended.icon!==t.gear.icon?t.gear:recommended
 return {current,old,goal,choice,hasGoal:has(goal),isBis:goal.icon===t.gear.icon,changed:old.name!==current.name,
  worn:current.icon===goal.icon,selected:!!choice&&choice.id===goal.icon}
}
