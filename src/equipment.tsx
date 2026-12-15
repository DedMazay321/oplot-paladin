import {useEffect,useState} from 'react'
import {Check,ChevronDown,Copy,Wallet,ShieldCheck,SlidersHorizontal,Gavel,PackageOpen,Shirt,Star,Settings2,Info,CheckCheck,Undo2,Castle,Map,ClipboardList} from 'lucide-react'
import {type Props,type Item,type Data,totals,cost,item,drops,setKeys,later,possession,setPrice,gold,sum,covered} from './game'
import {routeLocation,routePath} from './run-data'
import {nextStep,stages,targetFor,sections,selectedCount} from './plan'
import {CharacterButton,TryButton} from './character'
import {PaperDoll} from './bis'
import {Wardrobe} from './comparison'
import {Box,Coin,Price,Bar,Row} from './ui'

function Guide({d,follow}:{d:Data,follow:()=>void}){
 const {done,goals}=totals(d)
 const step=nextStep(d)
 const place=routeLocation(d,'')
 return <div className="hero mainhero"><CharacterButton d={d} mode="banner"/><div className="heroinner">
  <div className="server"><span>Андед · 60 уровень</span><i/>Орда<i/>Европа PvP</div>
  <h1>Паладин защиты</h1>
  <a className="place trip-place" href={routePath(place)}><Castle size={18}/>Маршрут · {place}</a>
  <div className="progress"><div><span>Стартовая экипировка</span><b>{done} из {goals.length}</b><strong>{Math.round(done/goals.length*100)}%</strong></div><Bar val={done} max={goals.length}/></div>
  <div className="nextgoal">
   {step.gear?<img src={'./gear/'+step.gear.icon+'.png'} width="42" height="42" alt=""/>:<Map size={30}/>}
   <div><small>Дальше · {step.label}</small><strong>{step.title}</strong></div>
   {step.href?<a href={step.href} className="primary">{step.action}</a>:<button className="primary" onClick={follow}>{step.action}</button>}
  </div>
 </div></div>
}

function Line({d,update,i,opened:open,flip,markGear}:{i:Item,opened:boolean,flip:()=>void,markGear:(i:Item,free?:boolean)=>void}&Props){
 const related=targetFor(i),[copied,mark]=useState(false)
 const on=!!d[i.key],skip=!on&&covered(d,i)
 async function copy(){
  try{await navigator.clipboard.writeText(i.name)}
  catch{const a=document.createElement('textarea');a.value=i.name;document.body.appendChild(a);a.select();const ok=document.execCommand('copy');a.remove();if(!ok){window.prompt('Скопируй название предмета',i.name);return}}
  mark(true);setTimeout(()=>mark(false),1600)
 }
 return <div id={'gear-'+i.key} className={'line '+(on?'bought ':'')+(open?'expanded':'')}>
  <div className="gearRow">
   <Box checked={on} label={i.name+' · '+i.slot} toggle={()=>markGear(i)}/>
   <button className="thumb" onClick={flip} title="Сведения о предмете"><img className={i.common?'common':''} src={'./gear/'+i.icon+'.png'} alt={i.slot} width="44" height="44"/></button>
   <div className="cell"><div className="name"><button className={i.common?'common':''} onClick={flip} aria-expanded={open}>{i.name}</button><button className="copy" onClick={copy} title="Скопировать название" aria-label={'Скопировать '+i.name}>{copied?<Check size={16}/>:<Copy size={15}/>}</button></div><div className="slot">{copied?'Название скопировано':i.slot}{skip&&<span className="success"> · {i.price===undefined?'Уже надето':'Можно пропустить'}</span>}{on&&i.price!==undefined&&<span className="success"> · {cost(d,i)?'Куплено':'Без затрат'}</span>}</div></div>
   {i.price!==undefined&&<div className="amount"><Price value={cost(d,i)} name={'Цена · '+i.slot} save={p=>update(setPrice(i.key,p))}/></div>}
   <button className="more" onClick={flip} aria-label={'Подробности · '+i.name} aria-expanded={open}><ChevronDown size={18}/></button>
  </div>
  {open&&<div className="itemtip">{skip&&i.price!==undefined&&<p className="success">Эта покупка уже не нужна. Стоимость исключена из плана. Если всё же купишь вещь, отметь её для учёта расходов.</p>}<p>{i.tip}</p>
   <a target="_blank" rel="noopener" href={'https://forevercraft.ru/database/item/'+i.icon+'/'}>Характеристики</a>
   {i.slug&&<a target="_blank" rel="noopener" href={'https://wowfah.com/eu/pvp/horde/item/'+i.slug}>Аукцион Орды</a>}
   {related&&<TryButton part={related.gear.key} id={i.icon}/>}
   {related&&<a href={'#bis/'+related.gear.key}>Варианты замены</a>}
   {i.price!==undefined&&cost(d,i)>0&&<button className="link" onClick={()=>markGear(i,true)}>Уже есть без затрат</button>}
   {i.price!==undefined&&cost(d,i)!==i.price&&<button className="link" onClick={()=>update(setPrice(i.key,null))}>Вернуть цену <Coin n={i.price}/></button>}
  </div>}
 </div>
}

function Budget({d,update}:Props){
 const {budget,spent,need,plan,remaining,outside,fee,chest}=totals(d)
 const [settings,show]=useState(false)
 const spare=(!d.noSpare&&!d.spare?item('spare').price!:0)+(!d.noSpare&&d.extra&&!d.second?item('second').price!:0)
 return <section className="panel sidecard budget">
  <div className="heading"><Wallet size={21}/><h2>Бюджет</h2><button className="budgetsettings" aria-label="Настроить бюджет" aria-expanded={settings} onClick={()=>show(!settings)}><Settings2 size={16}/>{settings?'Закрыть':'Настроить'}</button></div>
  <div className="switcher">{[50,100].map(b=><button key={b} aria-label={'Бюджет '+b+' золотых'} aria-pressed={budget===b} onClick={()=>update({small:b===50})}><Coin n={b}/></button>)}</div>
  <div className="budgetchest"><img src={'./gear/'+item(chest).icon+'.png'} width="28" height="28" alt=""/><span>{item(chest).name}</span></div>
  <div className="pair"><span>Потрачено</span><strong><Coin n={spent}/></strong></div>
  <Bar val={spent} max={budget} forecast={plan}/>
  <div className="pair"><span>Осталось купить</span><Coin n={need}/></div>
  <div className="pair"><span>Всего по плану</span><Coin n={plan}/></div>
  <div className={'pair balance '+(remaining<0?'negative':'')}><span>{remaining<0?'Не хватает':'После покупок'}</span><Coin n={Math.abs(remaining)}/></div>
  {outside.length>0&&<p className="fine">В расходах также учтены {outside.map(i=>i.name).join(', ')}.</p>}
  {remaining<0&&<div className="warn">План превышает бюджет. {spare>0?<button className="link" onClick={()=>update({noSpare:true})}>Убрать запасной щит из плана</button>:budget===50?'Проверь цены или выбери план на 100 золотых.':'Сверь цены на аукционе и стоимость услуг.'}</div>}
  {settings&&<div className="preferences">
   <button className="toggleline" role="checkbox" aria-checked={!d.noSpare} onClick={()=>update({noSpare:!d.noSpare})}><span className={'box '+(!d.noSpare?'on':'')}>{!d.noSpare&&<Check size={16}/>}</span>Запасной щит</button>
   {!d.noSpare&&<Row d={d} update={update} id="extra" name="Второй шип"/>}
   <div className="pair"><span>Услуги кузнеца и чары</span><Price name="Услуги кузнеца и чары" value={fee} save={fee=>update({fee})}/></div>
   <p className="fine">При смене бюджета меняется кираса. Ранее оплаченные вещи остаются в расходах.</p>
  </div>}
 </section>
}

function SetCard({d,markGear}:{d:Data,markGear:(i:Item)=>void}){
 const count=setKeys.filter(k=>covered(d,item(k))).length
 return <section className="panel sidecard setcard">
  <div className="heading"><ShieldCheck size={22}/><h2>Комплект Крол'дока</h2><b>{count}/4</b></div>
  <div className="setrow">{setKeys.map(k=><button key={k} role="checkbox" aria-checked={!!d[k]} data-covered={covered(d,item(k))} onClick={()=>markGear(item(k))} title={item(k).name}>
    <img height="52" width="52" src={'./gear/'+item(k).icon+'.png'} alt={item(k).name}/>{covered(d,item(k))&&<Check size={16}/>}
  </button>)}</div>
  <p className={count===4?'success':''}>{count===4?'Комплект собран. Надень все четыре части для лечения при блоке.':!covered(d,item('helm'))?"Шлем падает с Нар'гурка в Крепости Крол'док. Остальные части ищи на аукционе.":'Шлем получен. Собери остальные части на аукционе.'}</p>
  <a href="#bis/krol" className="link setlink">Где взять все части</a>
  <div className="bonus">{['+100 брони','+5 защиты','Шанс восстановить 14–23 здоровья при блоке'].map((s,j)=><div key={s} className={count>=j+2?'success':''}><b>{j+2}</b>{s}</div>)}</div>
 </section>
}
const tabs=['Аукцион','Добыча','На мне','Позже'],icons=[Gavel,PackageOpen,Shirt,Star]
export function Equipment(props:Props&{section:string,focus:string}){
 const {d,update,section,focus}=props
 const tab=Math.max(0,sections.indexOf(section)),{shop,spent}=totals(d)
 const [spot,setSpot]=useState(focus)
 const [only,onlyChosen]=useState(false)
 const [hide,filter]=useState(false),[opened,expand]=useState(''),[notice,announce]=useState<{name:string,restore:Data}|null>(null)
 const [copied,mark]=useState(false)
 const items=[shop,drops,[],later][tab]
 const done=items.filter(i=>covered(d,i)).length
 const left=items.filter(i=>!hide||!covered(d,i))
 const buying=shop.filter(i=>!covered(d,i))
 const groups=tab?[{name:'',items:left}]:stages.map(g=>({name:g.name,items:left.filter(i=>g.ids.includes(i.key))}))
 const reveal=(key:string)=>{
  filter(false);expand(key);setSpot(key);onlyChosen(false)
  if(key||section&&section!=='arms')requestAnimationFrame(()=>{
   const row=key&&document.getElementById('gear-'+key)
   const head=section==='wear'?document.querySelector('.wardrobecols'):document.getElementById('equipment')
   const target=row||head
   target?.scrollIntoView({block:'start'})
  })
 }
 useEffect(()=>{reveal(focus);mark(false)},[section,focus])
 useEffect(()=>{if(!notice)return;const id=setTimeout(()=>announce(null),4400);return()=>clearTimeout(id)},[notice])
 function follow(){
  const step=nextStep(d)
  if(step.href)return
  const key=step.jump||step.gear!.key
  if(step.tab===sections[tab])reveal(key)
  else window.location.hash='gear/'+step.tab+'/'+key
 }
 function switchTab(n:number){
  if(tab===n)return
  window.location.hash='gear/'+sections[n]
 }
 function markGear(i:Item,free=false){
  const have=free||!d[i.key]
  const patch=possession(i.key,have,free)
  const restore:Data=Object.fromEntries(Object.keys(patch).map(f=>[f,d[f]??null]))
  const delta=totals({...d,...patch}).spent-spent
  const name=delta>0?'В расходы добавлено '+gold(delta)+' з.':delta<0?'Из расходов убрано '+gold(-delta)+' з.':have?'Отмечено без затрат':'Отметка снята'
  update(patch);announce({restore,name})
 }
 async function copyAll(){
  const lines=Array.from(new Set(buying.map(i=>i.name))).map(name=>{
   const same=buying.filter(i=>i.name===name)
   return name+(same.length>1?' × '+same.length:'')
  }).join('\n')
  try{await navigator.clipboard.writeText(lines);mark(true);setTimeout(()=>mark(false),1800)}
  catch{window.prompt('Скопируй список покупок',lines)}
 }
 return <>
 <Guide d={d} follow={follow}/>
 <div className={'columns gearcols '+(tab===2?'wardrobecols':'')}>
  <div className={'panel '+(tab===2?'closet':'board')} id="equipment">
   <div className="tabbar geartabs">{tabs.map((t,j)=>{const Icon=icons[j];return <button key={t} aria-pressed={tab===j} onClick={()=>switchTab(j)}><Icon size={18}/>{t}</button>})}</div>
   {tab===2?<Wardrobe {...props} only={only} filter={onlyChosen} focus={spot}/>:<>
    <div className="listhead"><h2>{['Список покупок','Добыча с боссов','','На будущее'][tab]}</h2><b className="count">{done} / {items.length}</b><button className={'filter '+(hide?'active':'')} aria-pressed={hide} onClick={()=>filter(!hide)}><SlidersHorizontal size={15}/>{hide?'Показать всё':'Только нужное'}</button></div>
    {tab===0&&<div className="shoppinghelp"><p>Укажи цену за штуку в золотых и поставь галочку после покупки. В списке примерные цены.</p>
     {buying.length>0&&<button className="link" onClick={copyAll}>{copied?<Check size={16}/>:<ClipboardList size={16}/>}{copied?'Скопировано':'Скопировать список'}</button>}</div>}
    {tab===3&&<div className="notice">Эти улучшения не обязательны для старта. После покупки их цена войдёт в расходы.</div>}
    {tab===1&&<div className="notice">Начни со шлема для бонуса четырёх частей. Нажми на название, чтобы узнать подробности.</div>}
    {groups.map(g=>g.items.length>0&&<section key={g.name}>
     {g.name&&<div className="grouphead"><span>{g.name}</span>{g.items.every(i=>covered(d,i))?<span className="success"><Check size={15}/> Готово</span>:<small>Осталось <Coin n={sum(g.items.filter(i=>!covered(d,i)).map(i=>cost(d,i)))}/></small>}</div>}
     {g.items.map(i=><Line key={i.key} i={i} d={d} update={update} opened={opened===i.key} flip={()=>expand(opened===i.key?'':i.key)} markGear={markGear}/>)}
    </section>)}
    {!left.length&&<div className="empty"><CheckCheck/>Все предметы отмечены.<button className="link" onClick={()=>filter(false)}>Показать всё</button></div>}
    {tab===0&&<div className="hint"><Info size={16}/> <span>Оценки на 8–13 декабря 2026 года. Цены не обновляются автоматически. Нажми на название, чтобы открыть аукцион или отметить вещь без затрат.</span></div>}
   </>}
  </div>
  <aside>{tab===2?<PaperDoll d={d} wear select={t=>reveal(t.gear.key)} open={spot}/>:<><Budget {...props}/><SetCard d={d} markGear={markGear}/><section className="panel sidecard"><div className="heading"><Shirt size={20}/><h2>Твоя экипировка</h2></div>
  <p>Здесь показан пример экипировки до перехода в защиту. Пояс и сапоги из светлостали можно оставить до получения ремня.</p>
  <a className="link setlink" href="#gear/wear">Сравнить по ячейкам</a>
  {!!selectedCount(d)&&<a className="link setlink" href="#bis/saved">Мои замены · {selectedCount(d)}</a>}</section></>}</aside>
 </div>
 {notice&&<div className="toast" role="status"><span>{notice.name}</span><button onClick={()=>{update(notice.restore);announce(null)}}><Undo2 size={16}/>Отменить</button></div>}
 </>
}
