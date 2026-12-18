import {useEffect,useRef,useState} from 'react'
import {Check,ChevronDown,ExternalLink,Copy,X,Coins,PackageCheck,SlidersHorizontal,Undo2,ShieldCheck,Map as MapIcon,MapPin,Layers} from 'lucide-react'
import {gold,type Data,type Props} from './game'
import {Box,Coin} from './ui'
import {classItems} from './class-items'
import {bios,classLink,gearIcon,itemPage,slotLabel,matchesWords,wordsFor,type Hero,type ClassBuild,type Slot,type KitItem} from './class-model'
import {kitFor,gearRegion,dungeonMap} from './class-guide'
import {hasKey,paidKey,chosenKey,classPrices,equipmentTotals,outfit,type OutfitRow} from './class-tools'
import {starter} from './class-starter'
import {SearchField} from './class-routes'

const nameClass=(i:KitItem)=>'cs-item-name quality-'+i.quality
const value=(n:number)=>(n>0?'+':'')+gold(n)
function Stats({item,other}:{item:KitItem,other?:KitItem}){
 const all=Array.from(new Set([...Object.keys(item.stats),...Object.keys(other?.stats||{})]))
 return <>
 {all.length>0&&<div className="cs-statline">{all.map(k=>{
  const n=item.stats[k]||0,delta=n-(other?.stats[k]||0)
  return <span key={k} className={n===0?'gone':''}>{k} <b>{gold(n)}</b>
   {other&&delta!==0&&<em className={delta>0?'success':'negative'}>{value(Math.round(delta*100)/100)}</em>}</span>
 })}</div>}
 {item.effect&&<p>{item.effect}</p>}
 </>
}
function Payment({d,update,id}:Props&{id:number}){
 const [edit,input]=useState<string>()
 const n=Number(d[paidKey(id)]||0)
 return <label className="cs-price">Цена в золотых
  <input type="text" inputMode="decimal" maxLength={11} value={edit??(n?String(n).replace('.',','):'')} placeholder="0"
   aria-label={'Цена · '+classItems[id].name} onFocus={e=>e.target.select()}
   onChange={e=>{
    const v=e.currentTarget.value
    if(!/^\d{0,6}([.,]\d{0,4})?$/.test(v))return
    input(v)
    const price=classPrices(v.replace(/^([.,])/,'0$1').replace(/[.,]$/,''))
    if(v===''||price!==undefined)update({[paidKey(id)]:price||null})
   }}
   onKeyDown={e=>{if(e.key==='Enter')e.currentTarget.blur()}} onBlur={()=>input(undefined)}/>
 </label>
}
type GearProps=Props&{hero:Hero,build:ClassBuild}
function Compare({hero,d,update,build,row,close,match}:{row:OutfitRow,close:()=>void,match?:number}&GearProps){
 const {id:current,options,slot,item}=row
 const ref=useRef<HTMLDialogElement>(null)
 const [compare,toggle]=useState(true)
 const [notice,set]=useState('')
 useEffect(()=>{
  const el=ref.current!
  el.showModal()
  if(match&&match!==current)el.querySelector<HTMLElement>('[data-item="'+match+'"]')?.scrollIntoView({block:'center'})
  return ()=>el.close()
 },[])
 const own=(id:number)=>!!d[hasKey(id)]
 const choose=(id:number,take=false)=>{
  update({[chosenKey(build.id,slot)]:id===options[0]?null:id,...(take?{[hasKey(id)]:true}:{})})
  set((take?'Получено · ':'Выбрано · ')+classItems[id].name)
 }
 return <dialog className="cs-compare" ref={ref} aria-label={'Замены · '+slotLabel(hero,slot)}
  onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===e.currentTarget)close()}}>
  <section>
   <div className="cs-modal-title">
    <div><small>{bios[hero].name} · {build.name}</small><h2>{slotLabel(hero,slot)}</h2></div>
    <button aria-pressed={compare} className="cs-btn" onClick={()=>toggle(!compare)}><SlidersHorizontal size={16}/>Разница</button>
    <button className="cs-x" aria-label="Закрыть замены" onClick={close}><X size={20}/></button>
   </div>
   <div className="cs-modal-content">
    <p className="cs-note">В комплекте <strong className={nameClass(item)}>{item.name}</strong>. {compare?'Цветные числа показывают изменение характеристик при замене.':''}</p>
    {options.map((id,i)=>{
     const x=classItems[id],chosen=current===id,have=own(id)
     return <article className={'cs-option'+(chosen?' chosen':'')+(match===id?' matched':'')} key={id} data-item={id}>
      <div className="cs-option-top">
       <img alt="" width={49} height={49} src={gearIcon(x)}/>
       <div><small>{[i===0?'Основной вариант':'Замена',starter[hero][build.id][slot]===id&&'Без покупок',chosen&&'В комплекте'].filter(Boolean).join(' · ')}</small>
        <a className={nameClass(x)} href={itemPage(id)} target="_blank" rel="noopener noreferrer">{x.name} <ExternalLink size={14}/></a>
        <small>{x.kind} · Ур. предмета {x.level} · {x.bind===1?'Персональный при получении':'Персональный при надевании'}</small>
       </div>
      </div>
      <Stats item={x} other={!chosen&&compare?item:undefined}/>
      <div className="cs-source"><b>{x.category}</b><span>{x.source}</span>
       {dungeonMap(x)&&<a className="link" href={classLink(hero,build.id,'farm',dungeonMap(x))}><MapIcon size={14}/>Карта подземелья</a>}
       {x.bind===2&&<a className="link" href={'https://foreverah.com/ru/eu/pvp-horde/item/'+id} target="_blank" rel="noopener noreferrer">Аукцион <ExternalLink size={13}/></a>}</div>
      <div className="cs-option-footer">
       {!chosen&&<button className="cs-btn" onClick={()=>choose(id)}>{have?'Выбрать полученную':'Выбрать'}</button>}
       <button className="cs-btn" aria-pressed={have} onClick={()=>{
        if(!have)choose(id,true)
        else{update({[hasKey(id)]:null});set('Отметка снята · '+x.name)}
       }}>{have?<><Check size={16}/>Получено</>:chosen?'Отметить полученным':'Выбрать и отметить'}</button>
       {have&&<Payment d={d} update={update} id={id}/>}
      </div>
     </article>
    })}
    <p className="cs-note">Предметы одного класса общие для его билдов. У каждой сборки свой выбор вещей. Для золота можно ввести до четырёх знаков после запятой.</p>
   </div>
   <div className="cs-modal-end"><span role="status">{notice}</span><button className="primary" onClick={close}>Готово</button></div>
  </section>
 </dialog>
}

export function ClassGear({d,update,hero,build,focus}:GearProps&{focus:string}){
 const b=bios[hero],kit=kitFor(hero,build.id),entry=starter[hero][build.id]
 const rows=outfit(d,kit,classItems)
 const [slot,idText]=focus.split('~')
 const open=rows.find(row=>row.slot===slot)
 const [q,setQ]=useState(''),[source,setSource]=useState(''),[missing,limit]=useState(false)
 const [confirm,ask]=useState<''|'base'|'drop'>(''),[undo,revert]=useState<Data>(),[notice,setNotice]=useState('')
 const [copied,mark]=useState(false),fromList=useRef(false)
 const [grouped,group]=useState(false)
 useEffect(()=>{if(!open)fromList.current=false},[open?.slot])
 useEffect(()=>{if(copied){const timer=setTimeout(()=>mark(false),2200);return ()=>clearTimeout(timer)}},[copied])
 const have=rows.filter(r=>r.have),todo=rows.filter(r=>!r.have)
 const spent=have.reduce((sum,r)=>sum+Number(d[paidKey(r.id)]||0),0)
 const stats=equipmentTotals(rows)
 const categories=Array.from(new Set(rows.flatMap(r=>r.options.map(i=>classItems[i].category))))
 const matches=(s:Slot,id:number)=>{
  const x=classItems[id]
  return (!source||source===x.category)&&matchesWords(wordsFor(q),[slotLabel(hero,s),id,x.name,x.source,x.kind,x.category,x.effect,...Object.keys(x.stats)])
 }
 const list=rows.filter(r=>(!missing||!r.have)&&r.options.some(i=>matches(r.slot,i)))
 const pick=(r:OutfitRow)=>matches(r.slot,r.id)?r.id:r.options.find(i=>matches(r.slot,i))!
 const groups=new Map<string,OutfitRow[]>()
 for(const r of list){
  const key=grouped?gearRegion(classItems[pick(r)]):''
  if(!groups.has(key))groups.set(key,[])
  groups.get(key)!.push(r)
 }
 const blocks=Array.from(groups).sort((a,b)=>b[1].length-a[1].length)
 const isMain=rows.every(r=>r.id===r.options[0])
 const isDrop=rows.every(r=>r.id===entry[r.slot])
 function swap(){
  if(!confirm)return
  const patch:Data={},save:Data={}
  for(const r of rows){
   const key=chosenKey(kit.id,r.slot)
   const id=confirm==='drop'?entry[r.slot]:undefined
   if(id&&!r.options.includes(id))continue
   const next=id&&r.options[0]!==id?id:null
   if((d[key]??null)!==next){save[key]=d[key]??null;patch[key]=next}
  }
  update(patch);ask('');revert(save)
  setNotice(confirm==='drop'?'Выбраны вещи из добычи и заданий.':'Возвращены основные варианты.')
 }
 async function copy(){
  const missingRows=grouped?todo.slice().sort((a,b)=>a.item.source.localeCompare(b.item.source,'ru')):todo
  const s=[b.name+' · '+build.name,...missingRows.map(r=>slotLabel(hero,r.slot)+' — '+r.item.name+' · '+r.item.source)].join('\n')
  try{await navigator.clipboard.writeText(s);mark(true)}catch{window.prompt('Скопируй список',s)}
 }
 function close(){if(fromList.current)window.history.back();else window.location.replace(classLink(hero,kit.id))}
 return <div className="cs-gear">
  <div className="cs-block-title">
   <h2>Экипировка до рейдов</h2>
   <button className="link" onClick={()=>void copy()} disabled={!todo.length}>{copied?<Check size={16}/>:<Copy size={16}/>}{copied?'Список скопирован':todo.length?'Скопировать недостающее':'Всё собрано'}</button>
  </div>
  <div className="cs-gearlayout">
   <div>
    <div className="cs-filterbar">
     <SearchField value={q} label="Вещь, характеристика или босс" change={setQ}/>
     <label className="cs-select"><select aria-label="Способ получения" value={source} onChange={e=>setSource(e.currentTarget.value)}>
      <option value="">Все источники</option>{categories.map(s=><option key={s}>{s}</option>)}
     </select><ChevronDown size={16}/></label>
     <button className="cs-btn" aria-pressed={missing} onClick={()=>limit(!missing)}>Осталось · {todo.length}</button>
    </div>
    <div className="cs-kit-sort"><div className="cs-chips" role="group" aria-label="Группировка вещей">
     <button aria-pressed={!grouped} onClick={()=>group(false)}><Layers size={15}/>По слотам</button>
     <button aria-pressed={grouped} onClick={()=>group(true)}><MapPin size={15}/>По местам</button>
    </div><span role="status">{list.length} из {rows.length} слотов</span></div>
    {blocks.map(([name,groupRows])=><div className="panel cs-kitrows" key={name}>
     {grouped?<div className="cs-region"><b>{name}</b>
      {dungeonMap(classItems[pick(groupRows[0])])&&<a className="link" href={classLink(hero,kit.id,'farm',dungeonMap(classItems[pick(groupRows[0])]))}><MapIcon size={15}/>Карта</a>}
      <span>{groupRows.length}</span></div>:
     <div className="cs-kithead"><span>Слот и предмет</span><span>Где взять</span><span>Замены</span></div>}
     {groupRows.map(r=>{
      const match=pick(r)
      const x=classItems[match],same=match===r.id
      return <div key={r.slot} className={'cs-kitrow'+(r.have?' have':'')}>
       <Box label={'Получено · '+r.item.name} checked={r.have} toggle={()=>update({[hasKey(r.id)]:r.have?null:true})}/>
       <a href={classLink(hero,kit.id,'gear',r.slot+(same?'':'~'+match))} aria-label={slotLabel(hero,r.slot)+' · '+r.item.name+' · замены'}
        onClick={e=>{if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey){fromList.current=true;revert(undefined);ask('')}}}>
        <span className="cs-kitname">
         <img width={43} height={43} src={gearIcon(r.item)} alt=""/>
         <span><small>{slotLabel(hero,r.slot)}{r.id!==r.options[0]?' · Замена':''}{r.have&&Number(d[paidKey(r.id)])>0?' · '+gold(Number(d[paidKey(r.id)]))+' з.':''}</small>
          <strong className={nameClass(r.item)}>{r.item.name}</strong></span>
        </span>
        <span className="cs-kitsource">{same?r.item.source:<><b>В заменах · {x.name}</b> {x.source}</>}</span>
        <span className="cs-kitmore">{r.options.filter(i=>i!==r.id).slice(0,2).map(i=><img key={i} title={classItems[i].name} src={gearIcon(classItems[i])} width={28} height={28} alt=""/>)}
         {r.options.length>3&&<small>+{r.options.length-3}</small>}<span className="cs-narrow-count">{r.options.length-1} шт.</span></span>
       </a>
      </div>
     })}
    </div>)}
     {!list.length&&<div className="panel cs-empty"><PackageCheck size={21}/><p>{missing&&!todo.length?'Комплект собран.':'В комплекте и заменах совпадений нет.'}</p>
      <button className="link" onClick={()=>{limit(false);setQ('');setSource('')}}>Показать все вещи</button></div>}
    {!kit.items.off?.length&&<p className="cs-note cs-under">Двуручное оружие занимает обе руки. Отдельная вещь для левой руки не нужна.</p>}
   </div>
   <div className="cs-side">
    <section className="panel cs-panel cs-kit-summary">
     <div className="cs-between"><h3><ShieldCheck size={18}/>Собрано</h3><b>{have.length} из {rows.length}</b></div>
     <progress value={have.length} max={rows.length} aria-label="Прогресс комплекта"/>
     <div className="cs-between"><span><Coins size={16}/> На комплект</span><Coin n={spent}/></div>
     <div className="cs-chips" aria-label="Выбор комплекта">
      <button aria-pressed={isMain} onClick={()=>ask(isMain?'':'base')}>Основной</button>
      <button aria-pressed={isDrop} onClick={()=>ask(isDrop?'':'drop')}>Без покупок</button>
     </div>
     {confirm?<div className="cs-confirm"><p>{confirm==='drop'?'Выбрать добычу и награды за задания':'Заменить текущие вещи основными вариантами'}? Все отметки и цены сохранятся.</p>
      <button className="link" onClick={swap}>Применить</button><button onClick={()=>ask('')}>Отмена</button></div>:
     undo?<div className="cs-confirm" role="status"><p>{notice}</p><button className="link" onClick={()=>{update(undo);revert(undefined)}}><Undo2 size={15}/>Отменить выбор</button></div>:
     <p>Открой строку, чтобы сравнить замены и указать цену. Вариант «Без покупок» состоит из добычи и наград за задания. Для части вещей нужна группа.</p>}
    </section>
    <section className="panel cs-panel">
     <h3><SlidersHorizontal size={17}/>Приоритеты</h3>
     <ol>{kit.priorities.map(p=><li key={p}>{p}</li>)}</ol>
     {kit.note&&<p>{kit.note}</p>}
     <p>Для «{build.name}» иногда выгоднее взять более лёгкую броню ради нужных характеристик. Перед сменой проверь доступность задания и требования профессии.</p>
     <a className="link" href={kit.source} target="_blank" rel="noopener noreferrer">Основа подбора · {kit.sourceTitle}<ExternalLink size={14}/></a>
    </section>
    <details className="panel cs-panel">
     <summary>Характеристики комплекта</summary>
     <div className="cs-totals">{Object.entries(stats).map(([name,n])=><div key={name}><span>{name}</span><b>{gold(n)}</b></div>)}</div>
     <p>Сумма постоянных показателей всех выбранных вещей. Значения рейтингов указаны в единицах. Эффекты, комплекты, таланты и чары в расчёт не входят.</p>
    </details>
   </div>
  </div>
  {open&&<Compare key={open.slot} row={open} {...{d,update,hero,build,close}} match={Number(idText)||undefined}/>}
 </div>
}
