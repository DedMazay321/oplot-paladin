import {useEffect,useRef,useState} from 'react'
import {ArrowRight,ChevronDown,ChevronRight,ExternalLink,Hammer,RefreshCw,Search,X} from 'lucide-react'
import {farmBySlug,material,type Place} from './farm-data'
import {products,salvage} from './workshop-data'
import {batchPrice,shardPrice,byGain} from './workshop-value'
import {stale} from './market-price'
import {refreshMarket,useMarket} from './market-state'

type Tab='craft'|'shard'
const ext={target:'_blank',rel:'noopener noreferrer'} as const
const icon=(id:number)=>'./gear/'+id+'.png'
const itemUrl=(id:number)=>'https://foreverbase.org/ru/db/item/'+id+'/'
const live=(id:number)=>'https://foreverah.com/ru/eu/pvp-horde/item/'+id
const stamp=(at:number)=>new Intl.DateTimeFormat('ru-RU',{hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit',timeZone:'UTC'}).format(at)
const cash=(val:number)=>{
 const n=Math.abs(val)
 return [n>=10000?Math.floor(n/10000)+' з.':'',Math.floor(n%10000/100)?Math.floor(n%10000/100)+' с.':'',n%100||!n?n%100+' м.':''].filter(Boolean).join(' ')
}
const match=(s:string)=>s.toLowerCase().replaceAll('ё','е').replace(/[^а-яa-z0-9]/g,'')
function Difference({gain}:{gain:number|null}){
 return <b className="wk-gain" data-value={gain===null?'nil':gain>0?'plus':gain<0?'minus':'zero'}>
  {gain===null?'Нет цены':(gain>0?'+':gain<0?'−':'')+cash(gain)}
 </b>
}
function ResultName({id,qty=1}:{id:number,qty?:number}){
 return <span className="wk-label"><img width={35} height={35} alt="" src={icon(id)} loading="lazy"/><span>{material[id]}{qty>1&&' × '+qty}</span></span>
}
const skills=Array.from(new Set(products.map(c=>c.skill))).sort((a,b)=>a.localeCompare(b,'ru'))
const places=Array.from(new Set(salvage.map(q=>q.slug)))

function WorkshopDialog({start,f,close}:{start:Tab,f?:Place,close:()=>void}){
 const ref=useRef<HTMLDialogElement>(null)
 const {market,now,busy,notice,error}=useMarket()
 const [tab,setTab]=useState(start),[own,setOwn]=useState(true),[filter,setFilter]=useState('')
 const [q,setQ]=useState(''),[local,setLocal]=useState(!!f)
 const key=match(q).replaceAll('герод','ирод')
 useEffect(()=>{
  const el=ref.current!
  el.showModal()
  return ()=>el.close()
 },[])
 const recipes=products.filter(p=>(!local||!f||p.parts.some(([id])=>f.loot.includes(id)))&&(!filter||p.skill===filter)
  &&[p.out,...p.parts.map(x=>x[0])].some(id=>match(material[id]).includes(key)))
  .map(p=>batchPrice(p,market,own)).sort(byGain)
 const drops=salvage.filter(x=>(!local||!f||f.slug===x.slug)&&(!filter||x.slug===filter)
  &&[material[x.shard],material[x.id],x.boss,farmBySlug(x.slug)?.name||''].some(name=>match(name).replaceAll('герод','ирод').includes(key))).map(x=>shardPrice(x,market)).sort(byGain)
 const crafting=tab==='craft'
 const choose=(next:Tab)=>{setTab(next);setFilter('');setQ('');setLocal(next===start&&!!f)}
 const reset=()=>{setQ('');setFilter('');setLocal(false)}
 const total=crafting?recipes.length:drops.length
 return <dialog ref={ref} className="wk-dialog" aria-label="Что выгоднее после фарма" onCancel={e=>{e.preventDefault();e.stopPropagation();close()}} onClick={e=>{e.stopPropagation();if(e.target===e.currentTarget)close()}}>
  <section className="wk-page">
   <div className="wk-top">
    <div><h2>Что выгоднее после фарма</h2><span>Европа PvP · Орда · {stamp(market.at)} UTC</span></div>
    <button className="wk-close" type="button" onClick={close} aria-label="Закрыть сравнение"><X size={20}/></button>
   </div>
   <div className="wk-tabs" role="group" aria-label="Способ сравнения">
    <button type="button" aria-pressed={crafting} onClick={()=>choose('craft')}>Изготовление · {products.length}</button>
    <button type="button" aria-pressed={!crafting} onClick={()=>choose('shard')}>Распыление · {salvage.length}</button>
   </div>
   <div className="wk-scroll">
    <div className="wk-date">
     <span role="status">{stale(market,now)?'Цены устарели. Проверь лоты перед покупкой.':error?'Показан сохранённый снимок.':notice||'Комиссия 5% учтена. В доход за час результат не добавляется.'}</span>
     <button type="button" disabled={busy} onClick={()=>void refreshMarket(true)}><RefreshCw size={14}/>{busy?'Проверяем…':'Обновить цены'}</button>
    </div>
    {crafting?<><div className="wk-mode" role="group" aria-label="Источник материалов">
     <button type="button" aria-pressed={own} onClick={()=>setOwn(true)}>Своё сырьё</button>
     <button type="button" aria-pressed={!own} onClick={()=>setOwn(false)}>Купить сырьё</button>
    </div>
    <p>{own?'Разница между продажей готовой партии и продажей сырья. Для своего сырья берём более выгодную цену после комиссии или у торговца.':'Из цены готовой партии после комиссии вычитаем покупку всех материалов по минимальному выкупу.'} Колбы, воду, древесину и специи покупаем там, где дешевле. Расчёт за одно применение рецепта.</p></>
    :<p>Для ненужной редкой вещи сравниваем цену у торговца и продажу одного осколка после комиссии. Учитывается требуемый уровень персонажа. Проверь, что предмет можно распылить. <a {...ext} href="https://www.wow-professions.com/forever/disenchanting-guide">Таблица распыления <ExternalLink size={12}/></a></p>}
    {local&&f&&<button type="button" className="wk-local" onClick={reset}>Только «{f.name}» <X size={14}/> Показать все</button>}
    <div className="wk-fields">
     <label><Search size={16}/><input aria-label="Искать по названию" type="search" placeholder={crafting?'Рецепт или материал':'Вещь, босс или подземелье'} value={q} onChange={e=>setQ(e.target.value)}/></label>
     <select aria-label={crafting?'Профессия':'Подземелье'} value={filter} onChange={e=>{setFilter(e.target.value);setLocal(false)}}>
      <option value="">{crafting?'Все профессии':'Все подземелья'}</option>
      {(crafting?skills:places).map(s=><option key={s} value={s}>{crafting?s:farmBySlug(s)?.name}</option>)}
     </select>
    </div>
    <div className="wk-sort"><span>{crafting?'Рецептов':'Предметов'} · {total}</span><span>{crafting?'Разница за партию':'Разница за вещь'} ↓</span></div>
    {!total&&<div className="wk-none">Совпадений нет. <button type="button" onClick={reset}>Сбросить фильтры</button></div>}
    {crafting?recipes.map(({p,parts,cost,ask,net,gain,qty,daily,thin})=><details key={p.out} className="wk-row">
     <summary>
      <span className="wk-main"><ResultName id={p.out} qty={p.count}/><small>{p.skill} · {p.rank}{p.hours?' · раз в '+p.hours+' ч':''}</small></span>
      <span className="wk-result"><Difference gain={gain}/><small>{gain==null?'Проверь цены':gain>0?'Изготовить':gain===0?'Поровну':own?'Продать сырьё':'Пропустить'}{thin?' · мало данных':''}</small></span>
      <ChevronDown size={16}/>
     </summary>
     <div className="wk-info">
      {parts.map(m=><div key={m.id} className="wk-part">
       <a href={m.source==='shop'?itemUrl(m.id):live(m.id)} {...ext}><img src={icon(m.id)} width={22} height={22} alt=""/>{material[m.id]} × {m.n}</a>
       <span>{m.source==='bag'?'Своё сырьё':m.source==='shop'?'Торговец':'Аукцион'}</span><b>{m.known?cash(m.cost):'—'}</b>
      </div>)}
      <div className="wk-ledger"><span>Стоимость материалов</span><strong>{parts.every(x=>x.known)?cash(cost):'—'}</strong>
       <span>Выкуп за штуку × {p.count}</span><strong>{ask?cash(ask)+' × '+p.count:'—'}</strong>
       <span>Продажа партии после комиссии</span><strong>{ask?cash(net):'—'}</strong>
      </div>
      <p>Выставлено {qty} шт. {daily!=null?'Оценка продаж за сутки — '+daily+' шт. ':''}{thin?'При небольшом обороте проверь спрос. ':''}{gain==null?'Нет цены или не хватает лотов. ':''}{p.note}</p>
      <div className="wk-refs"><a {...ext} href={p.link}>Состав <ExternalLink size={12}/></a>
       {!!p.recipe&&<a {...ext} href={itemUrl(p.recipe)}>Рецепт <ExternalLink size={12}/></a>}
       {p.ref&&<a {...ext} href={p.ref[1]}>{p.ref[0]} <ExternalLink size={12}/></a>}
       <a {...ext} href={live(p.out)}>На аукционе <ExternalLink size={12}/></a></div>
     </div>
    </details>):drops.map(({x,net,gain,thin})=><details key={x.id} className="wk-row">
     <summary><span className="wk-main"><ResultName id={x.id}/><small>{x.boss} · {x.lv} ур.</small></span>
      <span className="wk-result"><Difference gain={gain}/><small>{gain==null?'Проверь цену':gain>0?'Распылить':gain<0?'Торговцу':'Поровну'}</small></span><ChevronDown size={16}/>
     </summary>
     <div className="wk-info"><div className="wk-part">
      <a href={live(x.shard)} {...ext}><img src={icon(x.shard)} alt="" width={24} height={24}/>{material[x.shard]}</a><span>После комиссии</span><b>{gain===null?'—':cash(net)}</b></div>
      <p>{farmBySlug(x.slug)?.name} · требуется {x.lv} ур.</p>
      <div className="wk-ledger"><a href={itemUrl(x.id)} {...ext}>Вещь торговцу <ExternalLink size={12}/></a><strong>{cash(x.sale)}</strong></div>
      {thin&&<p>Для осколка мало данных о продажах. Проверь спрос.</p>}
     </div>
    </details>)}
    <p className="wk-foot">Расчёт предполагает продажу по указанной цене. Плата за повторное выставление, покупка рецепта и инструментов, скидки у торговца и время в пути не учтены. При нескольких лотах выкуп всей партии может оказаться дороже.</p>
   </div>
  </section>
 </dialog>
}

export function Workshop({f}:{f?:Place}){
 const [open,setOpen]=useState(false)
 const shard=!!f&&salvage.some(q=>q.slug===f.slug)
 if(f&&!shard&&!products.some(p=>p.parts.some(([id])=>f.loot.includes(id))))return null
 return <>
  <button type="button" className={f?'wk-mini':'wk-link'} onClick={()=>setOpen(true)} aria-haspopup="dialog">
   <Hammer size={f?16:21} aria-hidden="true"/>
   {f?<>{shard?'Распылить или продать торговцу':'Продать сырьё или переработать'}<ArrowRight size={16}/></>:<>
    <span><b>Что выгоднее после фарма</b><small>Продажа, изготовление и распыление по ценам Орды</small></span><ChevronRight size={18}/></>}
  </button>
  {open&&<WorkshopDialog start={shard?'shard':'craft'} f={f} close={()=>setOpen(false)}/>}
 </>
}
