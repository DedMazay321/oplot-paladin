import {useEffect,useState} from 'react'
import {Backpack,Check,ChevronDown,Copy,Droplets,ExternalLink,Flame,FlaskConical,Minus,Plus,Search,Shield,ShoppingBasket,Utensils,X} from 'lucide-react'
import {detailUrl,type Props} from './game'
import {Bar,Box,Coin,CopyName} from './ui'
import {catalog,kinds,inventory,goalKey,priceKey,kits,setStock,shoppingList,type StockItem} from './consumables'
import {names,recipes} from './recipes'
import {PriceStamp} from './price-stamp'
import {useMarket} from './market-state'
import {buyout} from './market-price'

const icons=[Backpack,Droplets,Shield,Flame]
const tabs=['Все','В наборе',...kinds]
const norm=(s:string)=>s.toLowerCase().replaceAll('ё','е')
type Plan=ReturnType<typeof inventory>
function Picture({id,size=42}:{id:number,size?:number}){
 return <img className="alc-img" src={'./gear/'+id+'.png'} width={size} height={size} alt=""/>
}
function Counter({label,value,save,defer=false}:{label:string,value:number,save:(n:number)=>void,defer?:boolean}){
 const [draft,edit]=useState<string|null>(null)
 return <div className="alc-number">
  <button aria-label={'Уменьшить · '+label} disabled={!value} onClick={()=>save(value-1)}><Minus size={14}/></button>
  <input aria-label={label} inputMode="numeric" value={draft??value} onFocus={e=>e.target.select()}
   onBlur={()=>{if(draft!==null&&Number(draft)!==value)save(Number(draft));edit(null)}}
   onKeyDown={e=>{if(e.key==='Enter')e.currentTarget.blur()}}
   onChange={e=>{const v=e.target.value;if(/^\d{0,3}$/.test(v)){edit(v);if(v&&!defer)save(Number(v))}}}/>
  <button aria-label={'Увеличить · '+label} disabled={value===999} onClick={()=>save(value+1)}><Plus size={14}/></button>
 </div>
}
function Details({row:r,index,update}:{row:StockItem,index:number,update:Props['update']}){
 const [edit,write]=useState<string|null>(null)
 const recipe=recipes[r.id]
 const batches=recipe?Math.ceil(Math.max(1,r.missing)/recipe.amount):0
 return <div className="alc-details">
  <p>{r.use}</p>
  {r.id===12217&&<p><a className="link" target="_blank" rel="noopener" href="https://github.com/wowsims/forever/pull/1774">Изменения расчёта WoWSims</a> также затронули масло Тьмы и масло льда.</p>}
  {r.id===250336&&<p>Выбери один вариант восстановления. Этот эликсир пересекается с эликсирами крови волшебника и тролля.</p>}
  {r.id===250341&&<p>Эликсир можно сочетать с «Благословением мудрости». Пока действует благословение, колодец маны в лагере не даёт дополнительного восстановления. После окончания благословения эффект колодца возвращается.</p>}
  {r.kind==='Еда'&&r.id!==12217&&<p>Для бонуса ешь сидя не меньше 10 секунд.</p>}
  {r.kind==='Зелья'&&r.id!==8956&&<p>Общее время восстановления зелий — 2 мин.</p>}
  {r.kind==='Настои'&&<p>Действует только один настой. Эффект сохраняется после смерти.</p>}
  <div className="alc-edit">
   <div><small>Брать на час</small>
    <Counter label={'Брать на час · '+r.name} value={r.goal} defer save={n=>update({[goalKey(index,r.id)]:n})}/>
   </div>
   <label><small>Цена за штуку</small><span className="alc-unit"><input placeholder="—" inputMode="decimal" aria-label={'Цена за штуку · '+r.name}
    value={edit??(r.price===null?'':String(r.price).replace('.',','))} onFocus={e=>e.target.select()} onBlur={()=>write(null)}
    onChange={e=>{const v=e.target.value;if(!v||/^\d{1,5}([.,]\d{0,4})?$/.test(v)){write(v);update({[priceKey(r.id)]:v?Number(v.replace(',','.')):null})}}}/><Coin/></span></label>
   {r.goal>0&&<button className="link" onClick={()=>update({[goalKey(index,r.id)]:0})}>Убрать из набора</button>}
  </div>
  {r.marketPrice!==undefined&&<p>{r.manual?<button className="link" onClick={()=>{write(null);update({[priceKey(r.id)]:null})}}>Вернуть цену аукциона · {String(r.marketPrice).replace('.',',')} з.</button>:'Подставлена минимальная цена выкупа за штуку. Можно указать свою.'}</p>}
  {recipe&&<div className="alc-recipe">
   <b>{recipe.craft} {recipe.estimate?'≈ ':''}{recipe.skill}</b>
   <span> · За раз — {recipe.amount} шт.{recipe.station?' · '+recipe.station:''}</span>
   {recipe.estimate&&<small>Требуемый навык указан ориентировочно.</small>}
   {recipe.station==='рядом с железной печью'&&<p>Для блюда достаточно навыка 275. Чтобы установить <a className="link" target="_blank" rel="noopener" href="https://www.wow-professions.com/forever/iron-oven">железную печь</a>, нужен навык 300. Можно пользоваться чужой печью. Установленная печь работает 15 минут. Рецепт блюда можно передавать и покупать на аукционе.</p>}
   {[250335,250341,250336].includes(r.id)&&<p>За Орду рецепт продаёт <a className="link" target="_blank" rel="noopener" href="https://foreverbase.org/ru/db/npc/248196/">аптекарь Дюрель</a> в Степях, к западу от Перекрёстка, 49,9 · 29,5. Нужно {r.id===250336?'уважение и 180':'дружелюбие и 120'} торговых обязательств.</p>}
   {(r.id===13933||r.id===13935)&&<p>Рецепт Орды продаёт <a className="link" target="_blank" rel="noopener" href="https://www.wowhead.com/forever/ru/npc=8145">Шиендра Высокая Трава</a> в Фераласе, 74,4 / 42,8. Для готовки нужна железная печь.</p>}
   {r.id===241650&&<p>В рецепте указан навык 250. Для обучения у аптекаря Ренферрела подготовь 270 и выполни задание <a className="link" href="https://www.wowhead.com/forever/ru/quest=91920" target="_blank" rel="noopener">«Дикие глаза»</a>. Гробница в Серебряном бору, 42,9 · 40,9.</p>}
   {r.id===13446&&<p>На горе Хиджал пройди задание <a className="link" target="_blank" rel="noopener" href="https://everlookdb.com/ru/item/255729/manual-major-healing-potion">«Отдых без боли»</a>. Начало для Орды у 12,9 · 52,9.</p>}
   <div className="alc-parts">{r.missing?'На недостающие '+r.missing+' шт.':'На одно изготовление'}{batches>1?' · Изготовлений — '+batches:''}</div>
   <div className="alc-chips">{recipe.parts.map(([id,n])=><a target="_blank" rel="noopener" key={id} href={detailUrl(id)}><Picture id={id} size={24}/>{names[id]} <b>×{n*batches}</b></a>)}</div>
  </div>}
  <div className="alc-links">
   <a className="link" href={detailUrl(r.id)} target="_blank" rel="noopener">Предмет <ExternalLink size={13}/></a>
   {recipe&&<a className="link" href={'https://forevercraft.ru/database/spell/'+recipe.spell+'/'} target="_blank" rel="noopener">Изготовление <ExternalLink size={13}/></a>}
   {recipe?.book&&<a className="link" href={detailUrl(recipe.book)} target="_blank" rel="noopener">Рецепт <ExternalLink size={13}/></a>}
  </div>
 </div>
}

function Product({row:r,index,update,open,toggle,missingOnly}:{row:StockItem,index:number,update:Props['update'],open:boolean,toggle:()=>void,missingOnly:boolean}){
 const ready=r.goal>0&&!r.missing
 const set=(n:number)=>update(setStock(r.id,n))
 return <div id={'supply-'+r.id} className={'alc-product'+(open?' is-open':'')+(ready?' is-ready':'')}>
  <div className="alc-item">
   {r.goal?<Box checked={ready} label={(ready?'Обнулить запас · ':'Отметить полный запас · ')+r.name} toggle={()=>set(ready?0:r.goal)}/>:
    <button className="alc-add" title={'Добавить в набор · '+r.dose+' шт.'} aria-label={'Добавить в набор · '+r.name}
      onClick={()=>update({[goalKey(index,r.id)]:r.dose})}><Plus size={16}/></button>}
   <button className="alc-pic" aria-label={'Показать сведения · '+r.name} onClick={toggle}><Picture id={r.id}/></button>
   <div className="alc-label">
    <div><button onClick={toggle} aria-expanded={open}>{r.name}</button><CopyName name={r.name}/></div>
    <p>{r.effect}</p>
   </div>
   <div className="alc-count">
    <Counter label={'В сумке · '+r.name} value={r.have} defer={missingOnly} save={set}/>
    {r.goal?<span className={ready?'success':''}>{ready?'Собрано':'Нужно '+r.goal+' шт.'}</span>:<button className="link" onClick={()=>update({[goalKey(index,r.id)]:r.dose})}>В набор</button>}
   </div>
   <button className="more" aria-label={'Подробности · '+r.name} aria-expanded={open} onClick={toggle}><ChevronDown size={18}/></button>
  </div>
  {open&&<Details row={r} index={index} update={update}/>}
 </div>
}

function Basket({plan,select}:{plan:Plan,select:(id:number)=>void}){
 const [craft,mode]=useState(false),[copied,mark]=useState(false)
 const {wanted,planned,unpriced,sum}=plan
 const rows=shoppingList(wanted,craft)
 const text=rows.map(i=>i.name+' × '+i.n).join('\n')
 useEffect(()=>{mark(false)},[text])
 useEffect(()=>{if(copied){const id=setTimeout(()=>mark(false),1900);return()=>clearTimeout(id)}},[copied])
 async function copy(){
  try{await navigator.clipboard.writeText(text);mark(true)}
  catch{window.prompt('Скопируй список',text)}
 }
 return <section className="panel alc-basket" id="alc-list">
  <div className="alc-title"><ShoppingBasket size={20}/><h2>Осталось собрать</h2><b>{wanted.length}</b></div>
  {!wanted.length?<p className="alc-empty">{planned.length?'Всё собрано. Хорошего фарма!':'В наборе пока пусто. Добавь предметы кнопкой «+».'}</p>:<>
   <div className="alc-method" role="group" aria-label="Список покупок">
    <button aria-pressed={!craft} onClick={()=>mode(false)}>Готовые вещи</button>
    <button aria-pressed={craft} onClick={()=>mode(true)}>Реагенты</button>
   </div>
   {craft&&<p className="alc-tip">Расчёт на недостающее количество с учётом выхода по рецепту. Напитки бери готовыми. Запасы самих реагентов не вычитаются.</p>}
   <ul>{rows.map(i=><li key={i.id}>
    {craft&&!catalog.some(s=>s.id===i.id)?<a href={detailUrl(i.id)} target="_blank" rel="noopener"><Picture id={i.id} size={27}/>{i.name}</a>:
     <button onClick={()=>select(i.id)}><Picture id={i.id} size={27}/>{i.name}</button>}
    <b>×{i.n}</b>
   </li>)}</ul>
   {!craft&&<div className="alc-sum">
    {unpriced<wanted.length&&<div><b>{unpriced?'Итого без части цен':'Итого к покупке'}</b><Coin n={sum}/></div>}
    <p>{unpriced?'Без цены — '+unpriced+'. Укажи цену за штуку в карточке.':'Цены аукциона с учётом ручных правок.'} Бюджет экипировки не меняется.</p>
   </div>}
   <button className="primary alc-copy" onClick={()=>void copy()}>{copied?<Check size={17}/>:<Copy size={17}/>}{copied?'Скопировано':craft?'Скопировать реагенты':'Скопировать список'}</button>
  </>}
 </section>
}

export function Alchemy({d,update,focus}:Props&{focus:string}){
 const {market}=useMarket()
 const plan=inventory(d,id=>buyout(market,id)),{index,kit,all,planned,done}=plan
 const [category,choose]=useState(0),[query,type]=useState(''),[open,show]=useState(Number(focus)||0)
 const [missingOnly,limit]=useState(false)
 const [jump,move]=useState(Number(focus)||0)
 useEffect(()=>{
  if(jump){
   const item=document.getElementById('supply-'+jump)
   item?.scrollIntoView({block:'start'})
   move(0)
  }
 },[jump])
 function reset(){choose(0);type('');limit(false);show(0)}
 function select(id:number){reset();show(id);move(id)}
 const hits=all.filter(i=>{
  if(missingOnly&&!i.missing)return false
  if(category===1&&!i.goal||category>1&&i.kind!==tabs[category])return false
  const recipe=recipes[i.id]
  const terms=norm([i.name,i.effect,i.kind,i.use,recipe?.craft,recipe?.station,...(recipe?.parts.map(([id])=>names[id])||[])].join(' '))
  return norm(query).trim().split(/\s+/).every(w=>terms.includes(w))
 })
 const inKit=hits.filter(i=>i.goal),rest=hits.filter(i=>!i.goal)
 const modified=all.some(i=>i.goal!==(kit.need[i.id]||0))
 return <section className="alchemy">
  <div className="alc-head">
   <div><div className="server">ВоВ Форевер<i/>Все классы</div><h1>Алхимия и еда</h1></div>
   <a className="link" href="#classes">Все классы →</a>
  </div>
  <div className="panel alc-plan">
   <div className="alc-kit">
    <div className="alc-title"><FlaskConical size={20}/><h2>Набор на час</h2></div>
    <div className="alc-choices" role="group" aria-label="Набор на час">{kits.map((entry,i)=>{
     const Sign=icons[i]
     return <button key={i} aria-pressed={i===index} onClick={()=>{update({kit:i});reset()}}><Sign size={16}/>{entry.title}</button>
    })}</div>
    <p>{kit.tip} Количество можно менять.</p>
     <PriceStamp/>
   </div>
   <div className="alc-progress">
    <div>Собрано позиций <b>{done} из {planned.length}</b></div>
    <Bar val={done} max={Math.max(1,planned.length)}/>
    <button className="link" onClick={()=>document.getElementById('alc-list')?.scrollIntoView({block:'start'})}>Список покупок и реагенты ↓</button>
   </div>
  </div>
  <div className="alc-layout">
   <div className="panel alc-catalog" id="alc-catalog">
    <div className="alc-filters">
     <div className="alc-fields">
      <label className="alc-search"><Search size={17}/><input type="search" value={query} aria-label="Поиск расходников" placeholder="Название, эффект или реагент" onChange={e=>type(e.target.value)}/></label>
      <button className="alc-only" role="checkbox" aria-checked={missingOnly} onClick={()=>limit(!missingOnly)}><span className={'box'+(missingOnly?' on':'')}>{missingOnly&&<Check size={16}/>}</span>Только недостающее</button>
     </div>
     <div className="alc-tabs" role="group" aria-label="Категория расходников">{tabs.map((label,i)=><button key={i} aria-pressed={i===category} onClick={()=>choose(i)}>{label}</button>)}</div>
    </div>
    {[inKit,rest].map((rows,j)=>!rows.length?null:<div key={j}>
     <div className="alc-sub"><span>{j?'Другие варианты':'В наборе'} · {rows.length}</span><span>В сумке</span></div>
     {rows.map(r=><Product key={r.id} row={r} index={index} update={update} missingOnly={missingOnly} open={open===r.id} toggle={()=>show(open===r.id?0:r.id)}/>)}
    </div>)}
    {!hits.length&&<div className="alc-nothing">
     <p>{!plan.wanted.length&&missingOnly?'Ничего докупать не нужно.':'По этим условиям ничего нет.'}</p>
     <button className="link" onClick={reset}><X size={15}/>Сбросить фильтры</button>
    </div>}
   </div>
   <div className="alc-side">
    <Basket plan={plan} select={select}/>
    <button className="link alc-return" onClick={()=>document.getElementById('alc-catalog')?.scrollIntoView({block:'start'})}>К списку расходников ↑</button>
    <section className="panel alc-help">
     <div className="alc-title"><Utensils size={18}/><h2>Перед выходом</h2></div>
     <p>Галочка заполняет запас до цели. Снятие галочки обнуляет остаток. Для точного количества введи число или нажми «−» и «+».</p>
     <p>Нажми на название, чтобы открыть рецепт и изменить количество на час. Запас общий для всех наборов, цели сохраняются отдельно.</p>
     {planned.some(r=>r.id===20004||r.id===20007)&&<p className="alc-risk">В наборе есть эликсир племени Зандалар. Доступность рецепта в текущей фазе не подтверждена. Проверь замену в карточке.</p>}
     {planned.filter(r=>[250341,250336,20007].includes(r.id)).length>1&&<p className="alc-risk">Оставь один эликсир на восстановление маны. Бонусы не складываются.</p>}
     {planned.filter(r=>[13452,9187].includes(r.id)).length>1&&<p className="alc-risk">Ловкость от эликсира мангуста и сильного эликсира ловкости не складывается. Выбери один из них.</p>}
     {planned.filter(r=>r.kind==='Настои').length>1&&<p className="alc-risk">В наборе несколько настоев. Одновременно действует только один.</p>}
     {planned.filter(r=>r.kind==='Еда'&&r.id!==12217).length>1&&<p className="alc-risk">В наборе несколько блюд. Выбери один бонус сытости перед боем.</p>}
     {modified&&<details><summary>Вернуть исходный набор</summary>
      <p>Изменятся только цели на час для набора «{kit.title}». Количество в сумке и цены сохранятся.</p>
      <button className="link" onClick={()=>{update(Object.fromEntries(all.map(i=>[goalKey(index,i.id),null])));reset()}}>Восстановить цели</button>
     </details>}
    </section>
   </div>
  </div>
  <div className="alc-sources">Данные ВоВ Форевер <a className="link" target="_blank" rel="noopener" href="https://news.blizzard.com/en-gb/article/24315281/wow-forever-hotfixes-december-18-2026">Исправления Blizzard</a>
   {['Алхимия','Кулинария','Первая помощь'].map((name,i)=><a key={name} className="link" target="_blank" rel="noopener" href={'https://forevercraft.ru/professions/'+['alchemy','cooking','first-aid'][i]+'/'}>{name}</a>)}
  </div>
 </section>
}
