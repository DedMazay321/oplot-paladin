import type {Data,Change} from './game'

export const classList=['warrior','paladin','hunter','rogue','priest','shaman','mage','warlock','druid'] as const
export type Hero=typeof classList[number]
export const classSections=['gear','build','farm','journal'] as const
export type ClassSection=typeof classSections[number]
export type Role='tank'|'heal'|'melee'|'caster'|'ranged'
export const roleNames:Record<Role,string>={tank:'Танк',heal:'Лекарь',melee:'Ближний бой',caster:'Заклинатель',ranged:'Дальний бой'}
export type Bio={name:string,gear:string,resource:string,label:string,start:string,color:string,tag:string}
export const bios:Record<Hero,Bio>={
 warrior:{name:'Воин',gear:'Латы',resource:'Ярость',label:'Ближний бой и защита',start:'fury',color:'#e4b889',tag:'вар воитель warrior'},
 paladin:{name:'Паладин',gear:'Латы',resource:'Мана',label:'Щит, урон и лечение',start:'solo',color:'#f8a6c8',tag:'пал паладин paladin'},
 hunter:{name:'Охотник',gear:'Кольчуга',resource:'Мана',label:'Питомец, лук и ловушки',start:'beastmastery',color:'#b0dc77',tag:'хант хантер охота hunter'},
 rogue:{name:'Разбойник',gear:'Кожа',resource:'Энергия',label:'Скрытность и яды',start:'combat',color:'#fae67c',tag:'рога разбой rogue'},
 priest:{name:'Жрец',gear:'Ткань',resource:'Мана',label:'Лечение и магия Тьмы',start:'shadow',color:'#edf3ff',tag:'прист priest'},
 shaman:{name:'Шаман',gear:'Кольчуга',resource:'Мана',label:'Тотемы и стихии',start:'enhancement',color:'#69b2ff',tag:'шам shaman'},
 mage:{name:'Маг',gear:'Ткань',resource:'Мана',label:'Контроль и урон по площади',start:'blizzard',color:'#70d6f1',tag:'маг mage'},
 warlock:{name:'Чернокнижник',gear:'Ткань',resource:'Мана',label:'Проклятия и демоны',start:'affliction',color:'#beadff',tag:'лок варлок warlock'},
 druid:{name:'Друид',gear:'Кожа',resource:'Мана, энергия, ярость',label:'Смена облика и лечение',start:'feral',color:'#ffa95f',tag:'дру druid'}
}
export type TalentNode={name:string,tree:number,row:number,col:number,max:number,spell:number,from:number,icon:string,summary:string}
export type TalentTree={branches:string[],treeIcons:string[],nodes:TalentNode[],version:string,source:string}
export type ClassBuild={
 id:string,name:string,tree:number,role:Role,ranks:number[],totals:number[],source:string,sourceTitle:string,calc:string,adapted:boolean,
 focus:string,steps:string[],tip:string
}
export const slotNames={
 head:'Голова',neck:'Шея',shoulder:'Плечи',back:'Спина',chest:'Грудь',wrist:'Запястья',hands:'Кисти рук',waist:'Пояс',legs:'Ноги',feet:'Ступни',
 ring1:'Кольцо 1',ring2:'Кольцо 2',trinket1:'Аксессуар 1',trinket2:'Аксессуар 2',main:'Правая рука',off:'Левая рука',ranged:'Дальний бой'
}
export type Slot=keyof typeof slotNames
export const slots=Object.keys(slotNames) as Slot[]
export const slotLabel=(hero:Hero,s:Slot)=>s==='ranged'&&['paladin','shaman','druid'].includes(hero)?'Реликвия':slotNames[s]
export type ClassKit={id:string,name:string,items:Partial<Record<Slot,number[]>>,source:string,sourceTitle:string,priorities:string[],note?:string}
export type KitItem={name:string,icon:number,level:number,quality:number,kind:string,source:string,category:string,stats:Record<string,number>,effect?:string,bind:number,speed?:number,hits?:[number,number],twoHanded?:boolean,group?:number}
export type ClassFarm={
 slug:string,level:0|1|2,pack:string,title:string,steps:string[],risk:string,source:string,sourceTitle:string,evidence:'route'|'class'|'adapted',build:string,also?:string[]
}
export const classEvidence={route:'Разбор места',class:'Гайд по классу',adapted:'Адаптация маршрута'}
export const buildTags:Record<string,string>={
 arms:'армс',fury:'фурик фури',protection:'прот',holy:'холи холик',retribution:'ретрик ретри',solo:'протопал аое паки',
 beastmastery:'бм повелитель зверей',marksmanship:'мм',survival:'сурв',assassination:'мути',combat:'комбат',subtlety:'саб',
 discipline:'дц',shadow:'шп шадоу',elemental:'элем',enhancement:'энх',restoration:'рестор рест',tank:'танк',
 arcane:'аркан',fire:'фаер фаир',frost:'фрост',blizzard:'фрост буря аое паки',affliction:'афли',demonology:'демон',destruction:'дестро',
 balance:'сова',feral:'ферал кот',guardian:'ферал мишка медведь'
}
export const packCaption=(pack:string)=>/^\d/.test(pack)?'Первая группа · '+pack+' '+(/(?:11|12|13|14)$/.test(pack)?'мобов':/1$/.test(pack)?'моб':/[2-4]$/.test(pack)?'моба':'мобов'):pack
export type ClassLocation={hero:Hero,section:ClassSection,spec:string,focus:string}
export const isHero=(key?:string):key is Hero=>classList.some(c=>key===c)
export const classLink=(hero:Hero,spec:string,section:ClassSection='gear',focus='')=>'#classes/'+hero+'/'+spec+'/'+section+(focus?'/'+focus:'')
export const classIcon=(hero:Hero)=>'./classes/art/'+hero+'-icon.jpg'
export const treeIcon=(icon:string)=>'./classes/icons/'+icon+'.jpg'
export const gearIcon=(item:KitItem)=>'./classes/items/'+item.icon+'.png'
export const itemPage=(id:number)=>'https://forevercraft.ru/database/item/'+id+'/'
export const classArtSource=(hero:Hero)=>'https://worldofwarcraft.blizzard.com/en-gb/game/classes/'+hero
export const slugText=(s:string)=>s.toLowerCase().replace(/ё/g,'е').replace(/[^а-я0-9a-z]/g,'')
export const wordsFor=(s:string)=>s.split(/\s+/).map(slugText).filter(Boolean)
export const matchesWords=(terms:string[],fields:(string|number|undefined)[])=>{
 if(!terms.length)return true
 const t=slugText(fields.join(' '))
 return terms.every(w=>t.includes(w))
}

// Keep the existing paladin keys. Other characters get a namespace in the same backup.
// Saved runs must start with "run-" to pass the original storage format and server guard.
const classField='class-'
const classRun='run-class-'
export const forPaladin=(d:Data):Data=>Object.fromEntries(Object.entries(d).filter(([k])=>!k.startsWith(classRun)&&!k.startsWith(classField)))
export function readClass(all:Data,hero:Hero):Data{
 if(hero==='paladin')return forPaladin(all)
 const base=classField+hero+'-',runs=classRun+hero+'-'
 const d:Data={}
 for(const [k,v] of Object.entries(all)){
  if(k.startsWith(runs))d['run-'+k.slice(runs.length)]=v
  else if(k.startsWith(base)){
   const key=k.slice(base.length)
   if(key&&!(key in Object.prototype)&&key!=='prototype'&&!key.startsWith('run-'))d[key]=v
  }
 }
 return d
}
export function writeClass(hero:Hero,save:Change):Change{
 if(hero==='paladin')return save
 return patch=>save(Object.fromEntries(Object.entries(patch).map(([k,v])=>[
   k.startsWith('run-')?classRun+hero+'-'+k.slice(4):classField+hero+'-'+k,v
 ])))
}
