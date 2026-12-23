import {combatRates,combatObservations} from './market-rates'
import {useEffect,useState} from 'react'
import {Check,Copy,Crosshair,ExternalLink,Fish,Pickaxe} from 'lucide-react'
import {material,type Place} from './farm-data'
import {farmMobs,mobTerms,camps,goldPerHundred,type FarmMob} from './farm-mobs'

const simple=(s:string)=>s.toLowerCase().replaceAll('ё','е').replace(/[^а-я0-9a-z]/g,'')
function pick(list:FarmMob[],query:string){
 const terms=query.split(/\s+/).map(simple).filter(w=>w.length>=2)
 let best=0,selected=0
 list.forEach((m,index)=>{
  const hay=simple(mobTerms(m))
  const score=terms.reduce((s,w)=>s+(hay.includes(w)?w.length:0),0)
  if(score>best){best=score;selected=index}
 })
 return selected
}
function Gathering({f}:{f:Place}){
 const ore=f.slug==='iron',Sign=ore?Pickaxe:Fish
 return <span className="farm-gather"><Sign size={17}/>{ore?'Ищи залежи железа':f.slug==='fish-azshara'?'Ищи скопления воды':f.slug==='fish-hyjal'?'Лови в озере':f.slug==='fish-tanaris'?'Лови в море':'Ищи косяки рыб'} · мобы не нужны</span>
}
export function MobPreview({f,q}:{f:Place,q:string}){
 const list=farmMobs(f.slug)
 if(!list.length)return <Gathering f={f}/>
 const m=list[pick(list,q)]
 return <span className="farm-prey">
  <Crosshair size={17} aria-hidden/>
  <span>{m.name}</span>
  {list.length>1&&<b aria-label={'Ещё целей — '+(list.length-1)}>+{list.length-1}</b>}
 </span>
}
function CopyMob({name}:{name:string}){
 const [copied,mark]=useState(false)
 useEffect(()=>{if(copied){const id=setTimeout(()=>mark(false),1700);return()=>clearTimeout(id)}},[copied])
 async function copy(){
  try{await navigator.clipboard.writeText(name);mark(true)}
  catch{window.prompt('Скопируй имя моба',name)}
 }
 return <button className="farm-mob-copy" aria-label={(copied?'Скопировано · ':'Скопировать имя · ')+name} title={copied?'Скопировано':'Скопировать имя'} onClick={()=>void copy()}>
  {copied?<Check size={17} className="success"/>:<Copy size={16}/>}
 </button>
}
const generalTip=(s:string)=>s
 .replace('Дождись подхода десяти мелких крабов и поставь «Освящение» у постамента.','Ориентир для волны мелких крабов — постамент. Подготовь умения заранее.')
 .replace('перед щитом','перед собой')
 .replace('вне «Освящения»','в стороне')
 .replace('пока дозорные стоят на «Освящении»','пока остальные ещё подходят')
 .replace('Разверни щит ко всей группе','Развернись к группе')
 .replace('вместе с пиратами на «Освящении»','вместе с пиратами')
 .replace('Разверни щит к группе','Развернись к группе')
export function MobGuide({f,q,shared=false}:{f:Place,q:string,shared?:boolean}){
 const list=farmMobs(f.slug)
 if(!list.length)return <div className="farm-hunt farm-resource"><Gathering f={f}/></div>
 const selected=pick(list,q)
 return <section className="farm-hunt" aria-label="Кого фармить">
  <div className="farm-hunt-head">
   <h3><Crosshair size={18}/>Кого фармить</h3>
   <button className="link" onClick={()=>document.getElementById('farm-guide-map')?.scrollIntoView({block:'start'})}>К карте</button>
  </div>
  <ul>{list.map((m,i)=><li className={selected>0&&selected===i?'hunt-match':''} key={m.name}>
   <div className="farm-mob-name">
    <div><a target="_blank" rel="noopener" href={m.url} title="Открыть в базе">{m.name} <ExternalLink size={13}/></a><CopyMob name={m.name}/></div>
    <div><b className={m.role==='Босс'?'hunt-boss':m.role==='Основная цель'?'hunt-main':m.role==='По пути'?'':'hunt-danger'}>{m.role}</b>
     <span>{/^\d/.test(m.level)?'Ур. '+m.level:m.level}</span></div>
   </div>
   <p>{shared?generalTip(m.tip):m.tip}</p>
  </li>)}</ul>
  <FarmValue f={f} shared={shared}/>
 </section>
}
type Camp=NonNullable<(typeof camps)[string]>
const packLabel=({pack}:Camp)=>pack+(pack==='1'?' моб':/[234]$/.test(pack)?' моба':' мобов')
function estimate(camp:Camp){
 const amount=goldPerHundred(camp)
 return amount===null?null:'≈ '+amount.toLocaleString('ru-RU',{maximumFractionDigits:1})+' з. за 100 мобов'
}
function LootNote({f}:{f:Place}){
 const sample=combatObservations[f.slug],rate=combatRates[f.slug]
 if(sample&&rate?.items?.length){
  const count=rate.runs?rate.pace/rate.runs:100
  const fmt=(n:number)=>n.toLocaleString('ru-RU',{maximumFractionDigits:2})
  const cash=rate.items.filter(([id])=>sample.goods.includes(id)).map(([id,yield100])=>material[id]+' × '+fmt(yield100*count/100))
  return <p>Ориентир {rate.runs?'за заход ('+count+' целей)':'на 100 целей'} — {cash.join(', ')}. Размер выборки — {fmt(sample.kills)}. {rate.vendorBoss?'Продажа вещей с боссов учтена в расчёте за час отдельно.':''}</p>
 }
 if(rate?.note)return <p>{rate.note}</p>
 return <p>Запусти таймер и запиши выручку, чтобы сравнить её с расчётом за час.</p>
}
function FarmValue({f,shared}:{f:Place,shared:boolean}){
 const camp=camps[f.slug]
 if(!camp)return null
 const vendor=f.slug==='sorrow'?'монеты и продажа всей добычи торговцу':'только монеты и серые вещи'
 return <div className="farm-value">
  <div><strong>{shared?'Ценность добычи':<>Первая группа · {packLabel(camp)}</>}</strong>{camp.source&&<a href={camp.source} className="link" target="_blank" rel="noopener">Как оценивали <ExternalLink size={13}/></a>}</div>
  {camp.source?<p><b>{estimate(camp)}</b> · {vendor}. Оценка по данным классической версии до вычета расходов.{f.slug==='sorrow'&&' По тем же данным, на холме 50 точек появления нежити. Мобы возвращаются примерно через 5 минут.'}</p>:<LootNote f={f}/>}
  {camp.ah.length>0&&<div><span>Цены Орды · Европа PvP</span>{camp.ah.map(id=><a key={id} href={'https://foreverah.com/ru/eu/pvp-horde/item/'+id} target="_blank" rel="noopener">{material[id]} <ExternalLink size={12}/></a>)}</div>}
 </div>
}
export function PackSize({f,compare}:{f:Place,compare:boolean}){
 const camp=camps[f.slug]
 return camp?<span className="farm-pack">
  <span>Первая группа · {packLabel(camp)}</span>
  {compare&&camp.source&&<strong>{estimate(camp)}{f.slug==='sorrow'?'*':''}</strong>}
 </span>:null
}
