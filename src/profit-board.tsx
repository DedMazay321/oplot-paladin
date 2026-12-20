import {useEffect,useMemo,useRef,useState} from 'react'
import {SurveyLink} from './survey-link'
import {ArrowLeft,ChevronLeft,ChevronRight,Layers,MapPin,Search,X} from 'lucide-react'
import type {Data} from './game'
import {material} from './farm-data'
import {largePulls} from './farm-videos'
import {skinFor,skinLarge} from './skinning'
import {duoLink} from './duo'
import {pairNames} from './harvest'
import {compareEstimate,incomeAtlas,type PriceOrder} from './market-estimate'
import {useMarket} from './market-state'
import {MarketBar,MarketPrice,EstimateDialog} from './market'

const kinds=['Подземелья','Открытый мир','Травничество','Горное дело','Снятие шкур','Рыбная ловля',pairNames.herbOre,pairNames.skinHerbs,pairNames.duo]
const normal=(s:string)=>s.toLowerCase().replace(/ё/g,'е').trim()
const first={query:'',mode:'',packs:false,available:false,order:1 as PriceOrder,page:0}
const count=20
// Restore this comparison only when coming back from its map. Nothing goes into the journal.
let resume:{base:string,filters:typeof first,top:number}|undefined
export function ProfitBoard({d,base,enter}:{d:Data,base:string,enter:(e:React.MouseEvent)=>void}){
 const {market,adjustments}=useMarket()
 const restore=useRef(resume?.base===base?resume:undefined)
 const [filters,set]=useState(restore.current?.filters??first)
 const {query,mode,packs,available,order}=filters
 const [selected,inspect]=useState('')
 const board=useRef<HTMLElement>(null)
 const section=useRef<HTMLDivElement>(null)
 useEffect(()=>{
  resume=undefined
  const frame=requestAnimationFrame(()=>{
   if(restore.current)window.scrollTo(0,restore.current.top)
   else board.current?.scrollIntoView({block:'start'})
  })
  return ()=>cancelAnimationFrame(frame)
 },[])
 const all=useMemo(()=>incomeAtlas(d,market,adjustments),[d,market,adjustments])
 const popup=selected?all.find(row=>row.key===selected):undefined
 const restricted=all.some(r=>r.farm.locked||r.farm.missingLayer)
 const terms=normal(query).split(/\s+/).filter(Boolean)
 const rows=all.filter(({f,farm,items})=>{
  const skin=skinFor[f.slug]
  if(mode==='Подземелья'?f.type!==0:mode==='Открытый мир'?f.type!==1:mode&&farm.detail!==mode)return false
  if(packs&&!largePulls[f.slug]&&!(skin&&skinLarge(skin)))return false
  if(available&&(farm.locked||farm.missingLayer))return false
  if(!terms.length)return true
  const words=normal([f.name,f.zone,f.targets,farm.detail,...items.map(i=>material[i.id])].join(' '))
  return terms.every(q=>words.includes(q))
 }).sort((a,b)=>compareEstimate(a,b,order))
 const pages=Math.max(1,Math.ceil(rows.length/count)),page=Math.min(pages-1,filters.page),start=page*count
 const change=(v:Partial<typeof first>)=>set(prev=>({...prev,page:0,...v}))
 const position=selected?rows.findIndex(row=>row.key===selected):-1
 const dismiss=()=>{
  inspect('')
  if(position===-1)return
  change({page:Math.floor(position/count)})
  requestAnimationFrame(()=>{
   const row=document.getElementById('mp-profit-'+selected)
   row?.querySelector('button')?.focus({preventScroll:true})
   row?.scrollIntoView({block:'nearest'})
  })
 }
 const turn=(n:number)=>{
  change({page:n})
  section.current?.scrollIntoView({block:'start'})
 }
 const open=(e:React.MouseEvent)=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return
  resume={base,filters,top:window.scrollY}
  enter(e)
 }
 return <section ref={board} className="mp-board" aria-label="Сравнение маршрутов">
  <a className="mp-back" href={base} onClick={()=>window.scrollTo(0,0)}><ArrowLeft size={16}/>К местам фарма</a>
  <h2>Прибыль маршрутов</h2>
  <p>Все классы и сочетания профессий. Нажми на название, чтобы открыть карту, или на сумму для разбора добычи и расходов.</p>
  <SurveyLink base={base}/>
  <MarketBar order={order} change={value=>change({order:value})}/>
  <div className="mp-board-list" ref={section}>
   <div className="mp-board-filter">
    <label><Search size={16}/><input aria-label="Искать по месту или добыче" type="search" value={query} placeholder="Зона, маршрут или добыча" onChange={e=>change({query:e.target.value})}/>{query&&<button aria-label="Очистить поиск" onClick={()=>change({query:''})}><X size={15}/></button>}</label>
    <select aria-label="Вид фарма" value={mode} onChange={e=>change({mode:e.target.value})}>
     <option value="">Все виды фарма</option>
     {kinds.map(k=><option key={k} value={k}>{k}</option>)}
    </select>
    {restricted&&<button className="mp-mini" type="button" aria-pressed={available} onClick={()=>change({available:!available})} title="Скрыть места, где для выбранной профессии не хватает навыка">Хватает навыка</button>}
    <button className="mp-mini" type="button" aria-pressed={packs} onClick={()=>change({packs:!packs})}><Layers size={16}/>Большие паки</button>
   </div>
   <div className="mp-board-info"><span role="status">Найдено {rows.length} из {all.length}</span>
    {(mode||query||packs||available||order!==1)&&<button type="button" onClick={()=>set(first)}>Сбросить фильтры</button>}
   </div>
   <div className="mp-rank-head"><span>№</span><span>Место и зона</span><span>Вид фарма</span><span>Добыча</span><span>Прибыль за час</span></div>
   <ol start={start+1}>
    {rows.slice(start,start+count).map((value,index)=>{
     const {key,f,farm,items,choice}=value
     return <li key={key} id={'mp-profit-'+key} className="mp-rank-row">
      <span className="mp-num" aria-hidden="true">{start+index+1}</span>
      <a href={base+'/'+duoLink(f.slug,choice.ore,choice.herbs)} onClick={open} aria-label={'Карта · '+f.name+' · '+farm.detail}>
       <b>{f.name}</b><small><MapPin size={13}/>{f.zone}</small>
      </a>
      <span className="mp-method">{farm.detail}</span>
      <span className="mp-yields">{items.slice(0,3).map(i=><img key={i.id} width="27" height="27" src={'./gear/'+i.id+'.png'} alt={material[i.id]} title={material[i.id]}/>)}{!items.length&&'Торговцу'}</span>
      <MarketPrice value={value} d={d} inspect={()=>inspect(key)}/>
     </li>
    })}
   </ol>
   {!rows.length&&<p className="mp-empty">Подходящих маршрутов нет. Проверь вид фарма или сбрось фильтры.</p>}
   {pages>1&&<div className="mp-pages">
    <button className="mp-mini" disabled={!page} type="button" onClick={()=>turn(page-1)}><ChevronLeft size={16}/>Назад</button>
    <span>Стр. {page+1} из {pages}</span>
    <button className="mp-mini" disabled={page===pages-1} type="button" onClick={()=>turn(page+1)}>Далее<ChevronRight size={16}/></button>
   </div>}
  </div>
  {popup&&<EstimateDialog d={d} key={selected} result={popup} close={dismiss} rank={position+1}/>}
 </section>
}
