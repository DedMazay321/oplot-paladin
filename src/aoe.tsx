import {useEffect,useState} from 'react'
import {BookOpen,Check,ChevronDown,Flame,Hammer,Layers,MapPin,Search,ShieldPlus,Undo2,X} from 'lucide-react'
import {type Props,type Data,setKeys,guide,item} from './game'
import {aoeKey,byPlace,choices,detailUrl,type Entry,groupName,inUse,known,loadout,raid,slotNames,tier} from './aoe-data'
import {CharacterButton,TryButton} from './character'
import {CopyName} from './replacements'
import {Bar,Box} from './ui'

type Pict={id:number,name:string,quality:number}
const quality=(i:Pict)=>i.quality===2?'greenitem':i.quality===4?'epicitem':''
function Pic({i,size=44}:{i:Pict,size?:number}){
 return <img className={'bisicon '+quality(i)} alt="" src={'./gear/'+i.id+'.png'} width={size} height={size}/>
}
const F=(value:string)=>value.toLowerCase().replace(/ё/g,'е').replace(/[^а-я0-9a-z]/g,'')
function Slot({i,solo,d,open,flip,mark}:{i:Entry,solo:boolean,d:Data,open:boolean,flip:()=>void,mark:(p:Pict)=>void}){
 const got=known(d,i.id),on=inUse(d,i.id),list=choices(i,solo)
 return <article id={'aoe-'+i.slot} className={'aoerow'+(got?' owned':'')+(open?' expanded':'')}>
  <div className="aoeline">
   <Box checked={got} label={'Есть · '+i.name} toggle={()=>mark(i)}/>
   <button className="aoeitem" aria-expanded={open} onClick={flip}>
    <Pic i={i}/>
    <span>
     <small>{slotNames[i.slot]}{on&&<b>На мне</b>}{i.where===raid&&<em>Рейд</em>}</small>
     <strong className={'itemname '+quality(i)}>{i.name}</strong>
    </span>
   </button>
   <CopyName name={i.name}/>
   <button className="aoesource" aria-expanded={open} onClick={flip}><span>{i.where}</span><small>{i.who}</small></button>
   <button className="more" aria-expanded={open} aria-label={'Подробности · '+i.name} onClick={flip}><ChevronDown size={18}/></button>
  </div>
  {open&&<div className="aoedetails">
   <strong>{i.stats}</strong>
   <p>{i.why}</p>
   <p className="aoenote">{i.note}</p>
   <div className="aoeactions">
    <TryButton part={i.slot} id={i.id}/>
    <a className="link" href={detailUrl(i.id)} target="_blank" rel="noopener">Карточка предмета</a>
    {i.where===raid&&<a className="link" href="https://foreverchanges.pro/ru/raids/hyjal-summit" target="_blank" rel="noopener">Добыча рейда</a>}
    <a className="link" href={'#bis/'+i.slot}>Вариант из гайда</a>
   </div>
   <h3>Чем заменить</h3>
   <ul className="aoealts">{list.map(p=><li key={p.id} className={known(d,p.id)?'owned':''}>
    <Box checked={known(d,p.id)} label={'Есть замена · '+p.name} toggle={()=>mark(p)}/>
    <a className="aoeitem" href={detailUrl(p.id)} target="_blank" rel="noopener"><Pic i={p} size={38}/><span><strong className={'itemname '+quality(p)}>{p.name}</strong><small>{p.source}</small></span></a>
    <CopyName name={p.name}/>
    <p>{p.tip} <TryButton part={i.slot} id={p.id}/></p>
   </li>)}</ul>
   <div className="altinfo">Галочка у замены означает, что она у тебя есть. Для прогресса нужны основные вещи выбранной сборки.</div>
  </div>}
 </article>
}
function Overview({d,items,choose,open}:{d:Data,items:Entry[],choose:(i:Entry)=>void,open:string}){
 const [show,reveal]=useState(false)
 const done=items.filter(i=>known(d,i.id)).length
 const set=items.filter(i=>setKeys.includes(i.slot)&&known(d,i.id)).length
 return <section className={'panel aoeoverview'+(show?' showkit':'')}>
  <div className="aoetally">
   <div className="heading"><ShieldPlus size={21}/><h2>Собрано</h2><b>{done} из 17</b>
    <button className="opendoll" aria-expanded={show} onClick={()=>reveal(!show)}>{show?'Скрыть':'Ячейки'}<ChevronDown size={15}/></button>
   </div>
   <Bar val={done} max={17}/>
  </div>
  <CharacterButton d={d} mode="small"/>
  <div className="aoekit">
   {items.map(i=><button className={(known(d,i.id)?'complete ':'')+(open===i.slot?'focused':'')} key={i.slot} title={slotNames[i.slot]+' · '+i.name} aria-label={'Перейти · '+i.name} onClick={()=>choose(i)}>
    <Pic i={i} size={41}/>{known(d,i.id)&&<Check size={16} strokeWidth={3}/>}
   </button>)}
  </div>
  <div className="aoeset">
   <div className="heading"><h3>Комплект Крол’дока</h3><b className={set===4?'success':''}>{set} / 4</b></div>
   <p>Надень шлем, наплечье, рукавицы и поножи для лечения при блоке. На грудь поставь кирасу с похищением здоровья.</p>
  </div>
 </section>
}

function Mods({d,update,items}:Props&{items:Entry[]}){
 return <section className="panel aoemods">
  <div className="heading"><Hammer size={19}/><h2>У кузнеца</h2></div>
  {['spike','chain'].map((key,j)=>{
   const mod=item(key),target=items.find(i=>i.slot===(j?'reaver':'crest'))!
   const cid='aoe-mod-'+target.id
   const done=!!(d[cid]??(target.id===item(target.slot).icon&&d['bis-enchant-'+target.slot]))
   return <div key={key} className="modline">
    <Box label={'Установлено · '+mod.name} checked={done} toggle={()=>update({[cid]:!done})}/>
    <div><a href={detailUrl(mod.icon)} target="_blank" rel="noopener">{mod.name}</a><small>{target.name}</small></div><CopyName name={mod.name}/>
   </div>
  })}
  <p>Отмечай после установки. На запасной щит понадобится отдельный шип.</p>
 </section>
}
function Notes(){
 return <details className="panel aoemethod">
  <summary><BookOpen size={17}/>Как я подбирал вещи<ChevronDown size={16}/></summary>
  <p>Цель — стабильный соло-фарм Оружейной и двора Собора на 60-м уровне. Сначала сохраняем лечение от комплекта и кирасы, затем добавляем урон за блок и за полученные удары.</p>
  <p>На 14 декабря 2026 года в выгрузке 33 015 записей предметов и 545 комплектов. У 24 234 предметов есть полные записи. После фильтра по уровню, классу и ячейкам осталось 9 025 кандидатов, включая вещи низкого уровня и разных фракций.</p>
  <p>Автоматический поиск по эффектам и характеристикам помог отобрать варианты для сравнения. Проверил источники выбранных вещей для Орды. Тестовые и неподтверждённые записи не использую как цели.</p>
  <p>Это рекомендация для групп ближнего боя. Результат меняется с размером группы, сезоном и частотой срабатываний. Тестов урона на твоём персонаже не было.</p>
  <div className="aoerefs">
   <a className="link" href="https://forevercraft.ru/database/" target="_blank" rel="noopener">Каталог предметов</a>
   <a className="link" href="https://forevercraft.ru/database/set/2135/" target="_blank" rel="noopener">Бонусы Крол’дока</a>
   <a className="link" href="https://foreverchanges.pro/ru/raids/hyjal-summit" target="_blank" rel="noopener">Вершина Хиджала</a>
   <a className="link" href={guide} target="_blank" rel="noopener">Гайд Джампаноса</a>
  </div>
 </details>
}

export function Aoe(props:Props&{focus?:string}){
 const {d,update}=props,solo=!!d['aoe-no-raids']
 const [open,expand]=useState(props.focus||''),[places,sort]=useState(false),[missing,filter]=useState(false)
 const [q,setQ]=useState(''),[jump,scroll]=useState(props.focus||'')
 const [notice,announce]=useState<{name:string,restore:Data}|null>(null)
 const items=loadout(solo),term=F(q)
 const match=items.filter(i=>(!missing||!known(d,i.id))&&F([i.name,i.where,i.who,slotNames[i.slot],groupName(i)].join(' ')).includes(term))
 const groups=(places?byPlace(match):tier.map(g=>g.name)).map(name=>({name,rows:match.filter(i=>(places?i.where:groupName(i))===name)})).filter(g=>g.rows.length)
 function showAll(){filter(false);setQ('')}
 function choose(i:Entry){showAll();expand(i.slot);scroll(i.slot)}
 useEffect(()=>{if(!jump)return;document.getElementById('aoe-'+jump)?.scrollIntoView({block:'start'});scroll('')},[jump])
 useEffect(()=>{if(!notice)return;const id=setTimeout(()=>announce(null),4500);return()=>clearTimeout(id)},[notice])
 function mark(p:Pict){
  const k=aoeKey(p.id),on=known(d,p.id)
  announce({name:on?'Отметка снята':'Есть · '+p.name,restore:{[k]:d[k]??null}})
  update({[k]:!on})
 }
 const n=items.filter(i=>!known(d,i.id)).length
 return <section className="aoepage">
  <div className="aoeheading">
   <div><div className="server">Паладин защиты<i/>60-й уровень</div><h1>АоЕ-бис</h1>
   <p>Экипировка для соло-фарма с одноручкой и щитом</p></div>
   <div className="modes">
    <div className="switcher" role="group" aria-label="Доступ к рейдам">
     {['С рейдами','Без рейдов'].map((m,j)=><button key={m} aria-pressed={solo===!!j} onClick={()=>{if(solo!==!!j){update({'aoe-no-raids':!!j});showAll();expand('')}}}>{m}</button>)}
    </div>
    <p>{solo?'Без рейдовой добычи. В подземельях может понадобиться группа.':'4 вещи с Вершины Хиджала. Без ограничения по золоту.'}</p>
   </div>
  </div>
  <div className="columns aoecols">
   <section className="panel aoeboard">
    <div className="aoebar">
     <button aria-pressed={!places} onClick={()=>sort(false)}><Layers size={17}/>По роли</button>
     <button aria-pressed={places} onClick={()=>sort(true)}><MapPin size={17}/>Где добыть</button>
     <button className="filter" aria-pressed={missing} onClick={()=>filter(!missing)}>{missing?'Показать всё':'Нужны · '+n}</button>
    </div>
    <div className="aoefind">
     <label><Search size={17}/><input aria-label="Поиск АоЕ-бис" value={q} placeholder="Вещь, ячейка, место или босс" onChange={e=>setQ(e.target.value)}/>{q&&<button aria-label="Очистить поиск" onClick={()=>setQ('')}><X size={16}/></button>}</label>
    </div>
    {groups.map(g=><section key={g.name}>
     <div className="grouphead"><span>{g.name}</span><small>{missing?'Осталось '+g.rows.length:g.rows.filter(i=>known(d,i.id)).length+' / '+g.rows.length}</small></div>
     {g.rows.map(i=><Slot key={i.id} i={i} open={open===i.slot} flip={()=>expand(open===i.slot?'':i.slot)} solo={solo} d={d} mark={mark}/>)}
    </section>)}
    {!match.length&&<div className="empty">{missing&&!n?'Все 17 ячеек собраны!':'Нет совпадений.'}<button className="link" onClick={showAll}>Весь комплект</button></div>}
    <div className="hint"><Flame size={16}/><span>Галочка отмечает полученную вещь только в АоЕ-бисе. Общие предметы сохраняют отметки при переключении режима. Расходы не меняются.</span></div>
   </section>
   <aside>
    <Overview d={d} items={items} choose={choose} open={open}/>
    <Mods {...props} items={items}/>
    <Notes/>
    <a className="link aoeroute" href="#route">Открыть маршрут фарма</a>
   </aside>
  </div>
  {notice&&<div className="toast" role="status"><span>{notice.name}</span><button onClick={()=>{update(notice.restore);announce(null)}}><Undo2 size={16}/>Отменить</button></div>}
 </section>
}
