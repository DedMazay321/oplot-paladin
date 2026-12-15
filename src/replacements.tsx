import {useState} from 'react'
import {Check,Copy} from 'lucide-react'
import {all,setKeys,type Props} from './game'
import type {Target} from './bis-data'
import {TryButton} from './character'
import {options,chosen,altKey,type Option} from './alternatives'

export function CopyName({name}:{name:string}){
 const [copied,confirm]=useState(false)
 async function copy(){
  try{await navigator.clipboard.writeText(name);confirm(true);setTimeout(()=>confirm(false),1300)}
  catch{window.prompt('Скопируй название предмета',name)}
 }
 return <button className={'copy '+(copied?'success':'')} title={copied?'Скопировано':'Копировать название'} aria-label={'Копировать · '+name} onClick={copy}>
  {copied?<Check size={17}/>:<Copy size={15}/>}
 </button>
}

function Alternative({option:o,t,d,update}:{option:Option,t:Target}&Props){
 const k=t.gear.key, active=chosen(k,d)?.id===o.id
 const other=k==='ring'?'awareness':k==='awareness'?'ring':''
 const taken=other&&chosen(other,d)?.id===o.id
 const label=t.current===o.name?'В примере':all.some(i=>i.icon===o.id&&d[i.key])?'Уже есть':''
 const color=o.quality===2?'greenitem':o.quality===4?'epicitem':''
 const action=active?'Снять выбор':'Выбрать'
 return <li className={'altrow'+(active?' picked':'')}>
  <div className="altitem">
   <a className="altlink" href={'https://forevercraft.ru/database/item/'+o.id+'/'} target="_blank" rel="noopener" title={'Карточка предмета · '+o.name}>
    <img className={'bisicon '+color} width="42" height="42" src={'./gear/'+o.id+'.png'} alt=""/>
    <span className={'itemname '+color}>{o.name}</span>
   </a>
   <CopyName name={o.name}/>
   <span className="altsource">{label&&<strong>{label} · </strong>}{o.source}</span>
  </div>
  <div className="alttip">{o.tip} <TryButton part={k} id={o.id}/></div>
  {taken?<span className="alttaken">Уже выбран в ячейке «Палец {other==='ring'?1:2}»</span>:
   <button className="altchoose" title={action} aria-pressed={active} aria-label={action+' · '+o.name}
    onClick={()=>update({[altKey(k)]:active?null:o.id})}>{active?<><Check size={14}/>Выбрано</>:'Выбрать'}</button>}
 </li>
}

export function Alternatives({t,d,update}:{t:Target}&Props){
 const k=t.gear.key,list=options(k)
 return <section className="alternatives" aria-label={'Чем заменить · '+t.gear.name}>
  <div className="althead"><h4>Чем заменить</h4><span>{list.length} варианта</span></div>
  {setKeys.includes(k)&&<p className="settip">Для лечения при блоке нужны четыре части комплекта. Если не хватает одной, можно надеть <a href="https://forevercraft.ru/database/item/275005/" target="_blank" rel="noopener">Крол'докский латный нагрудник</a> вместо кирасы.</p>}
  <ul className="altlist">{list.map(o=><Alternative key={o.id} t={t} option={o} d={d} update={update}/>)}</ul>
  <div className="altinfo">Выбор появится в разделе <a className="link" href={'#gear/wear/'+k}>«На мне»</a>. Расходы и счётчик бис-вещей не изменятся.</div>
  {!list.some(o=>o.name===t.current)&&<div className="olditem">В примере <b>{t.current}</b></div>}
 </section>
}
