import {bios,classList,isHero,slots,type Hero} from './class-model'
import type {Data} from './game'

export type Piece={id:number,enchant:number,suffix:number}
export type Outfit=(Piece|null)[]
export type GearDraft={hero?:Hero,level?:number,items:Outfit,format:string}
export const maxImport=3*1024*1024
export const savedKey='wse-time'
export const simClasses:Partial<Record<number,Hero>>={1:'warrior',2:'paladin',3:'hunter',4:'rogue',5:'priest',7:'shaman',8:'mage',9:'warlock',11:'druid'}
const isMap=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v)
function classOf(raw:unknown){
 if(raw==null||raw===0||raw===''||raw==='ClassUnknown')return
 if(typeof raw!=='string'&&typeof raw!=='number')throw Error('Не удалось определить класс.')
 const key=String(raw).toLowerCase().replace(/^class[_ -]?/,'').trim()
 const hero=isHero(key)?key:simClasses[Number(key)]||classList.find(h=>bios[h].name.toLowerCase()===key)
 if(!hero)throw Error('Неизвестный класс. Проверь, что экспорт сделан для WoW Forever.')
 return hero
}
function numeric(raw:unknown,title:string,signed=false){
 if(raw==null)return 0
 if(typeof raw!=='number'&&!(typeof raw==='string'&&/^-?\d+$/.test(raw)))throw Error('Неверное поле «'+title+'».')
 const v=Number(raw)
 if(!Number.isSafeInteger(v)||v>(signed?500000:1000000)||v<(signed?-499999:0))throw Error('Проверь значение поля «'+title+'».')
 return v
}
function piece(item:unknown,i:number):Piece|null{
 if(item==null)return null
 const v=isMap(item)?item:{id:item}
 const id=numeric(v.id??v.itemId??v.item_id,'предмет в ячейке '+(i+1))
 const enchant=numeric(isMap(v.enchant)?v.enchant.effectId??v.enchant.effect_id:v.enchant??v.enchantId??v.enchant_id,'чары')
 const suffix=numeric(v.randomSuffix??v.random_suffix??v.suffix,'свойство',true)
 if(!id&&(enchant||suffix||Object.keys(v).some(k=>!['id','itemId','item_id','enchant','randomSuffix','random_suffix'].includes(k))))throw Error('В ячейке '+(i+1)+' нет номера предмета. Пустую ячейку обозначь {} или null.')
 return id?{id,enchant,suffix}:null
}
function parseJson(obj:unknown,format?:string):GearDraft{
 if(!isMap(obj)&&!Array.isArray(obj))throw Error('Нужен экспорт экипировки из WoWSims.')
 const top=isMap(obj)?obj:{items:obj}
 const player=isMap(top.player)?top.player:top
 const flavor=player.flavor??top.flavor
 if(flavor!=null&&String(flavor).toLowerCase()!=='forever')throw Error('Это другая версия игры. Выгрузи экипировку из WoW Forever.')
 const gear=player.gear??player.equipment??player
 let raw=isMap(gear)?gear.items:gear
 if(isMap(raw)){
  const fields=Object.keys(raw)
  if(fields.length&&fields.every(k=>/^(?:[1-9]|1[0-7])$/.test(k))){
   const dict=raw
   raw=slots.map((_,i)=>dict[i+1]??null)
  }else if(fields.length&&fields.every(k=>slots.some(s=>s===k))){
   const dict=raw
   raw=slots.map(s=>dict[s]??null)
  }
 }
 if(!Array.isArray(raw)||!raw.length)throw Error('В экспорте нет экипировки. Включи её при экспорте персонажа в WoWSims.')
 if(raw.length>slots.length)throw Error('Больше 17 ячеек. Вставь один комплект персонажа из WoW Forever.')
 const items=raw.map(piece)
 if(!items.some(Boolean))throw Error('Все ячейки пусты. Проверь экспорт экипировки.')
 const hero=classOf(player.class??top.class)
 const level=numeric(player.level??top.level,'уровень')
 return {hero,level:level||undefined,items,format:format||(player.gear?'WoWSims Exporter':player.equipment?'WoWSims · JSON':'Список вещей')}
}

// WoWSims Forever, proto/ui.proto, api.proto and common.proto. Only the player,
// class and equipped gear fields are needed. Skip names, settings, bags and logs.
const badLink=()=>Error('Не удалось прочитать ссылку. Скопируй полную ссылку WoWSims Forever с экипировкой или выбери экспорт JSON.')
function fields(bytes:Uint8Array,visit:(key:number,value:number|Uint8Array)=>void){
 let offset=0
 function read(){
  let n=0
  for(let i=0;i<10;i++){
   if(offset>=bytes.length)throw badLink()
   const b=bytes[offset++]
   if(i<5)n|=(b&127)<<(7*i)
   if(b<128)return n>>>0
  }
  throw badLink()
 }
 while(offset<bytes.length){
  const tag=read(),key=tag>>>3,wire=tag&7
  if(!key)throw badLink()
  if(wire===0)visit(key,read()|0)
  else if(wire===2){
   const size=read()
   if(size>bytes.length-offset)throw badLink()
   visit(key,bytes.subarray(offset,offset+size))
   offset+=size
  }else if(wire===1||wire===5){
   offset+=wire===1?8:4
   if(offset>bytes.length)throw badLink()
  }else throw badLink()
 }
}
function simData(bytes:Uint8Array){
 let hero=0
 const items:Record<string,number>[]=[]
 fields(bytes,(tag,p)=>{
  if(tag!==3||typeof p==='number')return
  fields(p,(n,v)=>{
   if(n===2&&typeof v==='number')hero=v
   if(n!==3||typeof v==='number')return
   fields(v,(k,item)=>{
    if(k!==1||typeof item==='number')return
    if(items.length>=17)throw badLink()
    const slot:Record<string,number>={}
    fields(item,(i,value)=>{
     if(i<=3&&typeof value==='number')slot[['','id','randomSuffix','enchant'][i]]=value
    })
    items.push(slot)
   })
  })
 })
 return {class:hero,items}
}
async function fromLink(raw:string){
 let url:URL
 try{url=new URL(raw)}catch{throw badLink()}
 if(url.protocol!=='https:'||!['wowsims.com','www.wowsims.com','wowsims.github.io'].includes(url.hostname)||!/^\/forever(?:\/|$)/.test(url.pathname))throw Error('Подходит ссылка с сайта WoWSims Forever. Сторонние адреса не открываются.')
 if(!url.hash)throw Error('В ссылке нет данных. В WoWSims нажми «Экспорт» и скопируй ссылку полностью, вместе с частью после #.')
 if(typeof DecompressionStream==='undefined')throw Error('Этот браузер не умеет читать сжатые ссылки. В WoWSims выбери экспорт JSON.')
 let parsed:unknown
 try{
  const blob=atob(decodeURIComponent(url.hash.slice(1)).replace(/-/g,'+').replace(/_/g,'/'))
  const stream=new Blob([Uint8Array.from(blob,c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('deflate')).getReader()
  const buffers:Uint8Array[]=[]
  let size=0
  while(true){
   const r=await stream.read()
   if(r.done)break
   size+=r.value.length
   if(size>maxImport){await stream.cancel();throw badLink()}
   buffers.push(r.value)
  }
  const bytes=new Uint8Array(size)
  let pos=0
  for(const buf of buffers){bytes.set(buf,pos);pos+=buf.length}
  parsed=simData(bytes)
 }catch{throw badLink()}
 return parseJson(parsed,'Ссылка WoWSims')
}
export async function readOutfit(text:string):Promise<GearDraft>{
 if(text.length>maxImport)throw Error('Файл слишком большой. Ограничение для одного комплекта — 3 МБ.')
 const raw=text.trim()
 if(!raw)throw Error('Вставь данные персонажа или выбери файл.')
 if(/^https?:\/\//i.test(raw))return fromLink(raw)
 let data:unknown
 try{data=JSON.parse(raw)}catch{throw Error('Не получилось прочитать JSON. Скопируй весь текст из окна /wse export без дополнительных строк.')}
 return parseJson(data)
}

// Persist only slot numbers, effects and a date. A numeric representation keeps
// imports compatible with the existing backup and private progress schemas.
const field=(i:number,k:string)=>'wse-'+i+'-'+k
export function equipPatch(items:Outfit|null,now=Date.now()):Data{
 const patch:Data={[savedKey]:items?now:null}
 slots.forEach((s,i)=>{
  const item=items?.[i]
  patch[field(i,'i')]=item?.id||null
  patch[field(i,'e')]=item?.enchant||null
  patch[field(i,'s')]=item?.suffix?(item.suffix>0?item.suffix*2:1-2*item.suffix):null
 })
 return patch
}
export function equipmentFrom(d:Data):Outfit|undefined{
 if(typeof d[savedKey]!=='number')return
 const values=slots.map((_,i)=>{
  const read=(k:string)=>{const v=d[field(i,k)];return typeof v==='number'&&Number.isInteger(v)&&v>0&&v<=1e6?v:0}
  const id=read('i'),s=read('s')
  return id?{id,enchant:read('e'),suffix:s%2?(1-s)/2:s/2}:null
 })
 return values.some(Boolean)?values:undefined
}
