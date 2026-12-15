import {useEffect,useRef,useState} from 'react'
import {Sword,Shield,BookOpen,Check,ChevronDown,ChevronUp,Coins,Gavel,Gem,MapPin,Search,ShieldCheck,Sparkles,X,Undo2} from 'lucide-react'
import {targets,Target,essentials,upgrades,enchantID,sources} from './bis-data'
import {Data,Props,guide,cost,quote,possession,setPrice,setKeys,gold} from './game'
import {Box,Bar,Price,Row,Stamp} from './ui'
import {Alternatives,CopyName} from './replacements'
import {chosen,options} from './alternatives'
import {CharacterButton,TryButton} from './character'
import {compare,selectedCount} from './plan'

const matchText=(s:string)=>s.toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я0-9]/g,'')
const filters=['Все','Нужны','Есть','Основа','Улучшения']
const krolSet="Комплект Крол'дока"
function sourceMatches(t:Target,s:string){
 if(s===krolSet)return setKeys.includes(t.gear.key)
 return !s||t.source===s||t.place===s||(s==="Крепость Крол'док"&&setKeys.includes(t.gear.key))
}
const color=(key:string)=>key==='cape'?'greenitem':key==='steadfast'?'epicitem':''
function IconItem({t}:{t:Target}){
 return <img width="44" height="44" className={'bisicon '+color(t.gear.key)} src={'./gear/'+t.gear.icon+'.png'} alt=""/>
}

export function PaperDoll({d,select,open,wear=false}:{d:Data,select:(t:Target)=>void,open:string,wear?:boolean}){
 const count=targets.filter(t=>wear?compare(t,d).changed:d[t.gear.key]).length
 const [visible,toggle]=useState(false)
 const nodes=targets.map(t=>{
  const {key}=t.gear
  const info=wear?compare(t,d):null
  const name=info?.current.name||t.gear.name,got=info?info.changed:!!d[key]
  return <button key={key} className={(got?'acquired ':'')+(open===key?'selected':'')} title={t.slot+' · '+name} aria-label={'Открыть · '+t.slot+' · '+name} onClick={()=>select(t)}>
   {info?(info.current.icon?<img className="bisicon" width="44" height="44" src={'./gear/'+info.current.icon+'.png'} alt=""/>:<span className="bisicon vacant">{key==='reaver'?<Sword size={22}/>:<Shield size={22}/>}</span>):<IconItem t={t}/>}
   {got&&<Check size={16} strokeWidth={3}/>}
  </button>
 })
 return <section className={'panel dollpanel '+(visible?'revealed':'')}>
  <div className="dollsummary">
   <div className="heading"><ShieldCheck size={21}/><h2>{wear?'Обновлено':'Собрано'}</h2><b>{count} из 17</b>
   <button className="opendoll" onClick={()=>toggle(!visible)} aria-expanded={visible}>{visible?'Скрыть':'Персонаж'}{visible?<ChevronUp size={16}/>:<ChevronDown size={16}/>}</button></div>
   <Bar val={count} max={17}/>
  </div>
  {wear&&<div className="dollhint">Нажми на значок, чтобы перейти к ячейке. Зелёным отмечены вещи, которые ты сменил.</div>}
  <div className="paperdoll">
   <CharacterButton d={d} mode="doll"/>
   <div className="dolllane">{nodes.slice(0,7)}</div>
   <div className="dolllane">{nodes.slice(7,14)}</div>
   <div className="weapons">{nodes.slice(14)}</div>
  </div>
 </section>
}

function Details({t,d,update}:{t:Target}&Props){
 const i=t.gear,paid=!!d[i.key]&&cost(d,i)>0
 return <div className="bisdetails">
  <p>{t.effect}</p>
  <div className="bisobtain"><h4>Как получить</h4><p>{t.detail}</p></div>
  <Alternatives t={t} d={d} update={update}/>
  {t.enchant&&<Row d={d} update={update} id={enchantID(t)} name={t.enchant}/>}
  {i.price!==undefined&&<div className="payline">
   <span>{paid?'Учтено в расходах':'Цена покупки, з.'}</span>
   <Price name={'Стоимость · '+i.name} value={quote(d,i)} save={n=>update({['p-'+i.key]:n})}/>
   {paid?<button className="link" onClick={()=>update({['free-'+i.key]:true})}>Получил бесплатно</button>:
    <button className="link" disabled={!quote(d,i)} onClick={()=>update({...possession(i.key,true),...setPrice(i.key,quote(d,i))})}>Учесть покупку</button>}
  </div>}
  {i.key==='awareness'&&<div className="reals"><label>Реалов в сумке <input type="number" min="0" max="99999" step="1" value={d.reals===undefined||d.reals===null?'':Number(d.reals)} placeholder="0" onChange={e=>{const n=e.target.valueAsNumber;update({reals:Number.isFinite(n)?Math.min(99999,Math.max(0,Math.floor(n))):null})}}/></label><span>{d.awareness?'Кольцо получено':Number(d.reals)>=75?'Хватает на кольцо':'Осталось собрать '+(75-Number(d.reals||0))}</span></div>}
  <div className="bislinks">
   <TryButton part={i.key} id={i.icon}/>
   <a href={'#gear/wear/'+i.key}>Сравнить с надетым</a>
   <a href={'https://forevercraft.ru/database/item/'+i.icon+'/'} target="_blank" rel="noopener">Карточка предмета</a>
   {t.reference&&<a href={t.reference} target="_blank" rel="noopener">{i.key==='helm'?'Бонусы комплекта':i.key==='cape'?'Варианты плаща':i.key==='awareness'?'Торговец':'Описание эффекта'}</a>}
   {i.slug&&<a href={'https://wowfah.com/eu/pvp/horde/item/'+i.slug} target="_blank" rel="noopener">Аукцион Орды</a>}
   {t.time&&<Stamp time={t.time}/>}
  </div>
 </div>
}

function Entry({t,d,update,opened,flip,mark,search}:{t:Target,search:string,opened:boolean,flip:()=>void,mark:()=>void}&Props){
 const selected=chosen(t.gear.key,d)
 const result=search?options(t.gear.key).find(o=>matchText(o.name).includes(search)):undefined
 const preview=result||selected
 const i=t.gear,got=!!d[i.key]
 const Source=t.source==='Аукцион'?Gavel:i.key==='awareness'?Coins:MapPin
 return <div id={'bis-'+i.key} className={'bisline '+(opened?'opened ':'')+(got?'got':'')}>
  <div className="bisentry">
   <Box checked={got} label={'Получено · '+i.name} toggle={mark}/>
   <button className="itemmain" onClick={flip} aria-expanded={opened}>
    <IconItem t={t}/>
    <span className="bistext">
      <span className="slottitle">{t.slot}{t.core&&<span className="coretag"><Gem size={12}/>Основа</span>}{i.key==='steadfast'&&<span className="tagalt">По ситуации</span>}</span>
      <span className={'itemname '+color(i.key)}>{i.name}</span>
      {!opened&&preview&&<span className="altpreview"><img width="19" height="19" src={'./gear/'+preview.id+'.png'} alt=""/><span>{preview===selected?'Моя замена':'Замена'} · {preview.name}</span></span>}
    </span>
   </button>
   <CopyName name={i.name}/>
   <button className="where" onClick={flip} aria-expanded={opened}>
    <span><Source size={15}/>{t.source}</span><small>{t.place}</small>
   </button>
   <button onClick={flip} className="more" aria-expanded={opened} aria-label={'Подробности · '+i.name}><ChevronDown size={18}/></button>
  </div>
  {opened&&<Details d={d} update={update} t={t}/>}
 </div>
}

export function Bis({d,update,focus}:Props&{focus:string}){
 const special=focus==='saved'||focus==='krol'
 const [mode,filter]=useState(focus==='saved'?5:0),[search,query]=useState(''),[source,choose]=useState(focus==='krol'?krolSet:''),[open,expand]=useState(special?'':focus),[jump,scroll]=useState(special?'board':focus)
 const saved=selectedCount(d)
 const [notice,announce]=useState<{name:string,restore:Data}|null>(null)
 const board=useRef<HTMLDivElement>(null)
 useEffect(()=>{if(!notice)return;const id=setTimeout(()=>announce(null),4000);return()=>clearTimeout(id)},[notice])
 useEffect(()=>{
  if(!jump)return
  const el=jump==='board'?board.current:document.getElementById('bis-'+jump)
  el?.scrollIntoView({block:'start'});scroll('')
 },[jump])
 function reset(n=0){filter(n);query('');choose('');expand('')}
 function select(t:Target){reset();expand(t.gear.key);scroll(t.gear.key)}
 function mark(t:Target){
  const k=t.gear.key,was=!!d[k],amount=cost(d,t.gear)
  const patch=possession(k,!was,true)
  const restore:Data=Object.fromEntries(Object.keys(patch).map(f=>[f,d[f]??null]))
  update(patch)
  announce({name:was?(amount?'Из расходов убрано '+gold(amount)+' з.':'Отметка снята'):t.gear.price!==undefined?'Получено без затрат. Цену можно учесть в карточке.':'Предмет получен',restore})
 }
 const done=targets.filter(t=>d[t.gear.key]).length,major=essentials.filter(t=>d[t.gear.key]).length,ench=upgrades.filter(t=>d[enchantID(t)]).length
 const counts=[targets.length,targets.length-done,done,essentials.length,upgrades.length]
 const term=matchText(search)
 const view=targets.filter(t=>[true,!d[t.gear.key],d[t.gear.key],t.core,t.enchant,chosen(t.gear.key,d)][mode])
  .filter(t=>sourceMatches(t,source))
  .filter(t=>matchText([t.slot,t.gear.name,t.source,t.place,t.enchant].join(' ')).includes(term)||(mode!==4&&options(t.gear.key).some(o=>matchText(o.name).includes(term))))
 const header=[['Основа сборки',major,essentials.length,3],["Комплект Крол'дока",setKeys.filter(k=>d[k]).length,4,0],['Улучшения',ench,upgrades.length,4]] as const
 return <section className="bisscreen">
  <div className="bistitle">
   <div><div className="server">Паладин защиты<i/>60 уровень</div><h1>Бис-лист</h1><p>Соло-фарм в Монастыре Алого ордена</p></div>
   <a href={guide} target="_blank" rel="noopener" className="videobtn"><BookOpen size={16}/>Гайд автора</a>
  </div>
  <div className="columns biscols">
   <div className="panel bisboard" ref={board}>
    <div className="tabbar bisbar">{filters.map((name,n)=><button key={n} onClick={()=>reset(n)} aria-pressed={mode===n}>{n===3?<Gem size={16}/>:n===4?<Sparkles size={16}/>:null}{name}{n<3&&<span>{counts[n]}</span>}</button>)}</div>
    <div className="bisfind">
     <label><Search size={17}/><input aria-label="Поиск по бис-листу" placeholder="Вещь или босс" value={search} onChange={e=>query(e.target.value)}/>{search&&<button aria-label="Очистить поиск" onClick={()=>query('')}><X size={15}/></button>}</label>
     <label><select aria-label="Источник" value={source} onChange={e=>choose(e.target.value)}><option value="">Все источники</option><option value={krolSet}>{krolSet}</option>{sources.map(s=><option key={s}>{s}</option>)}</select><ChevronDown size={16}/></label>
    </div>
    {mode!==4&&<div className="bisassist">
     <span>{mode===5?'Твои варианты до получения бис-вещей.':'Нажми на вещь, чтобы сравнить замены.'}</span>
     <button className="filter" aria-pressed={mode===5} onClick={()=>reset(mode===5?0:5)}>{mode===5?'Все вещи':'Мои замены · '+saved}</button>
    </div>}
    {source===krolSet&&mode!==4&&<div className="notice">Бонус лечения включается, когда надеты все четыре части. Так остаётся место для Выкованной демоном кирасы.</div>}
    {mode===3&&<div className="notice">Семь ключевых предметов из гайда. Начни с четырёх частей Крол'дока, затем добери кирасу, ремень и «Силу Утера».</div>}
    {mode===4&&<div className="notice">Отмечай улучшения на финальных вещах отдельно от чар на стартовой экипировке. Каждая отметка сохраняется.</div>}
    {mode===4?view.map(t=><div className="upgrade" key={t.gear.key}><button onClick={()=>select(t)}><IconItem t={t}/><span><small>{t.slot}</small><b className={color(t.gear.key)}>{t.gear.name}</b></span></button>
     <Row d={d} update={update} id={enchantID(t)} name={t.enchant!}/></div>):
     view.map(t=><Entry key={t.gear.key} search={term} t={t} d={d} update={update} mark={()=>mark(t)} opened={open===t.gear.key} flip={()=>expand(open===t.gear.key?'':t.gear.key)}/>)}
    {!view.length&&<div className="empty">{source||search?'Совпадений нет.':mode===2?'Здесь будут полученные вещи.':mode===5?'Раскрой предмет в общем списке и нажми «Выбрать» рядом с подходящей заменой.':'Все ячейки собраны!'}<button className="link" onClick={()=>reset()}>Весь список</button></div>}
    <div className="hint"><BookOpen size={16}/><span>За основу взяты 16 предметов из <a href={guide} target="_blank" rel="noopener">сборки Джампаноса от 8 декабря 2026 года</a>. Реликвия в гайде не указана. Для защиты добавлен «Манускрипт непреклонности», а твой «Манускрипт закона» подходит для старта. Рубашка и гербовая накидка в расчёт не входят.</span></div>
   </div>
   <aside>
    <PaperDoll d={d} select={select} open={open}/>
    <section className="panel bissteps">{header.map(([name,n,total,f])=><button key={name} onClick={()=>{reset(f);if(!f)choose(krolSet);scroll('board')}}><span>{name}</span><b>{n} / {total}</b></button>)}</section>
    <section className="panel sidecard explanation"><div className="heading"><Gem size={19}/><h2>Как отмечать</h2></div>
     <p>Галочка означает, что вещь уже у тебя. Она обновит и список экипировки. В «Моих заменах» собраны все выбранные варианты.</p>
     <p>Отметка здесь не добавляет расходы. Если купил предмет, открой карточку, введи цену и нажми «Учесть покупку».</p>
    </section>
   </aside>
  </div>
  {notice&&<div className="toast" role="status"><span>{notice.name}</span><button onClick={()=>{update(notice.restore);announce(null)}}><Undo2 size={16}/>Отменить</button></div>}
 </section>
}
