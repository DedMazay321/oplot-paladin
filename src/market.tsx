import {findNames,rareFinds} from './rare-finds'
import {Workshop} from './workshop'
import {recentBySlug} from './farm-update'
import {useEffect,useRef,useState} from 'react'
import {ArrowDownWideNarrow,ArrowUpNarrowWide,BookOpen,Calculator,ChartNoAxesColumn,Check,ChevronDown,ChevronRight,Coins,ExternalLink,Gavel,Info,RefreshCw,RotateCcw,SlidersHorizontal,TriangleAlert,X} from 'lucide-react'
import type {Data} from './game'
import {material,type Place} from './farm-data'
import {camps,farmMobs} from './farm-mobs'
import {skinFor} from './skinning'
import {combatRates,enemyRefs,combatObservations,skinObservations,sampleDate} from './market-rates'
import {markets,stale,type Market} from './market-price'
import {estimateIncome,priceLine,salesTotal,usual,type PriceChoice,type Estimate,type PriceOrder} from './market-estimate'
import {useMarket,refreshMarket,tuneRoute} from './market-state'

const digits=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2})
const one=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:1})
const two=(n:number)=>String(n).padStart(2,'0')
const number=(n:number)=>n>0&&n<.01?'<0,01':digits.format(n)
const gold=(c:number)=>Math.abs(c)>0&&Math.abs(c)<100?(c<0?'−':'')+'<0,01':digits.format(c/10000)
const perHour=(r:Estimate)=>r.available?'≈ '+gold(r.profit)+' з./ч':'Нет цены'
const exact=(c:number)=>[c>=10000?Math.floor(c/10000)+' з.':'',Math.floor(c/100)%100?Math.floor(c/100)%100+' с.':'',c%100||!c?c%100+' м.':''].filter(Boolean).join(' ')
const stamp=(at:number)=>{
 const d=new Date(at)
 return two(d.getUTCDate())+'.'+two(d.getUTCMonth()+1)+' · '+two(d.getUTCHours())+':'+two(d.getUTCMinutes())+' UTC'
}
const ext={target:'_blank',rel:'noreferrer noopener'} as const
const itemLink=(id:number)=>'https://foreverah.com/ru/eu/pvp-horde/item/'+id
function Credits({market}:{market:Market}){
 const src=markets[market.source]
 return <a className="mp-provider" href={src.href} {...ext}>{src.name}<ExternalLink size={12}/></a>
}

type SortProps={order:PriceOrder,change:(value:PriceOrder)=>void}
export function ProfitButton({order,change,personal=false}:SortProps&{personal?:boolean}){
 const Icon=order===-1?ArrowUpNarrowWide:ArrowDownWideNarrow
 return <button type="button" className={(personal?'farm-button':'cs-btn')+' mp-sort'} aria-pressed={!!order}
  title={order?'Вернуть обычный порядок':'Сначала маршруты с наибольшей расчётной прибылью'} onClick={()=>change(order?0:1)}><Icon size={16}/>По прибыли</button>
}
export function MarketBar({rank,onRank,order,change,compare}:SortProps&{rank?:boolean,onRank?:()=>void,compare?:string}){
 const {market,now,busy,notice,error,read}=useMarket()
 const old=stale(market,now),[show,toggle]=useState(false)
 const message=busy?'Проверяю цены…':error?old?'Сохранённые цены устарели · обновить не удалось':'Обновить не удалось · сохранённые цены':old?'Срез устарел':notice||(!read?'Резервные цены':'')
 return <div className="mp-bar" data-warn={old||error}>
  <div className="mp-bar-main">
   <div className="mp-meta">
    <Gavel size={19}/><div>
     <strong>Европа · PvP · Орда</strong>
     <span title={'Время снимка аукциона · '+new Date(market.at).toISOString()}><i/>{stamp(market.at)} <Credits market={market}/></span>
    </div>
    <button className="mp-refresh" type="button" title="Обновить цены аукциона" aria-label="Обновить цены аукциона" disabled={busy} onClick={()=>void refreshMarket(true)}><RefreshCw size={16}/></button>
   </div>
   <div className="mp-options">
    {compare&&<a className="mp-mini mp-atlas" href={compare}><ChartNoAxesColumn size={15}/>Сравнить все</a>}
    <button className="mp-flat" type="button" aria-expanded={show} onClick={()=>toggle(!show)}><Info size={15}/>Как считаем<ChevronDown size={14}/></button>
    {!!order&&<button type="button" className="mp-mini" onClick={()=>change(order===1?-1:1)} title="Изменить направление сортировки">{order===1?<ArrowDownWideNarrow size={15}/>:<ArrowUpNarrowWide size={15}/>}{order===1?'По убыванию':'По возрастанию'}</button>}
    {onRank&&<button className="mp-mini" type="button" aria-pressed={rank} onClick={onRank} title="Сортировать по фактическому чистому золоту за час"><BookOpen size={15}/>По журналу</button>}
   </div>
  </div>
  <div className="mp-status" role="status">{message}</div>
  {show&&<div className="mp-explain">
   <p><b>Оценка за час.</b> Берём ожидаемое количество материалов, умножаем на минимальный выкуп за штуку и вычитаем 5% комиссии. Прибавляем монеты и продажу вещей торговцу. Если торговец платит больше, выбираем его.</p>
   <p>Проверяем рынок при открытии и пока вкладка активна. Снимки обычно выходят раз в час. Выкуп не гарантирует продажу. Цены зависят от спроса, а добыча — от навыка, конкуренции и скорости зачистки.</p>
   <p>Нажми на сумму, чтобы увидеть добычу, изменить темп и вычесть расходы. Настройки остаются в этом браузере. «По журналу» использует только твои записи.</p>
  </div>}
 </div>
}

function Passage({result}:{result:Estimate}){
 const v=result.farm
 const rates=[
  v.runs&&['Заходов',v.runs],v.enemies&&['Целей',v.enemies],v.skinned&&['Снято шкур',v.skinned],
  v.plants&&['Кустов',v.plants],v.veins&&['Жил',v.veins],v.catches&&[result.f.slug==='whimsy'?'Чудоперов':'Уловов',v.catches]
 ].filter(Boolean) as [string,number][]
 return <div className="mp-tempo">{rates.map(([title,n])=><span key={title}>{title} <b>{number(n)}</b></span>)}</div>
}
const npcNames:Record<number,string>={3875:'Призрачный служитель',3887:'Барон Сильверлейн',7271:'Знахарь Зум’ра',4475:'Зачумленный зомби',7138:'Бродяга Железнолесья',5471:'Огр из клана Песчаного Молота',6426:'Тоскующий мертвец',6427:'Блуждающий фантазм',4293:'Провидец Алого ордена',3983:'Дознаватель Вишас',4540:'Монах Алого ордена',6487:'Чародей Доан'}
function Notes({result}:{result:Estimate}){
 const {f,farm:v}=result,rate=combatRates[f.slug],s=skinFor[f.slug],pool=recentBySlug[f.slug]?.fish
 const group=farmMobs(f.slug),camp=camps[f.slug]
 const sample=combatObservations[f.slug]
 const skins=v.skinIds.filter(id=>skinObservations[id])
 const skinCount=skins.reduce((total,id)=>total+skinObservations[id].skins,0)
 const goods=(ids:number[])=>Array.from(new Set(ids)).map(id=>material[id]).filter(Boolean).join(', ')
 const seen=(id:number)=>!!(sample&&rate?.targets.includes(id))||skins.includes(id)||f.slug==='terrace'
 const ids=Array.from(new Set([...(rate?.targets||[]),...(rate?.bosses||[]),...v.skinIds]))
 const creatures=ids.filter(id=>enemyRefs[id]).map(id=>{
  const label=s?.mobs.find(m=>m.id===id)?.name||group.find(m=>m.url.includes('/npc/'+id+'/')||m.url.includes('/npc='+id+'/')||m.url.endsWith('/npc='+id)||m.url.endsWith('-'+id))?.name
  return {id,label:label||npcNames[id]||'Цель № '+id}
 })
 return <details className="mp-notes">
  <summary>Откуда взялись количества<ChevronDown size={16}/></summary>
  {rate?.note&&<p>{rate.note}</p>}
  {sample&&<p><b>Добыча с тел · убийств в выборке — {digits.format(sample.kills)}</b> по журналам игроков на {sampleDate}. Среднее число предметов с одной цели учитывает размер пачки. {(rate?.targets.length||0)>1&&'Для каждого вида берём одинаковое число целей. '}В выборке — {goods(sample.goods)}.</p>}
  {sample?.goods.includes(7974)&&<p>За каждого вскрытого моллюска-болтуна берём одну порцию мяса. Жемчужины не учитываем.</p>}
  {!!skinCount&&<p><b>Снятие шкур · наблюдений — {digits.format(skinCount)}</b> на {sampleDate}. Данные по зверям — {goods(skins.flatMap(id=>skinObservations[id].goods))}. Для остальных материалов используем справочные оценки.</p>}
  {rate&&!rate.cashRun&&<p>Для персонажа 60-го уровня заложено {rate.runs?rate.runs+' захода по '+rate.pace/rate.runs+' целей':rate.pace+' целей за час'} при темпе 100%. {rate.runs?'В модели максимум пять заходов в час. ':''}
   {!sample&&!skinCount&&f.slug!=='terrace'&&'Для части целей используем данные классической версии или оценки по похожим противникам. '}Темп и выручка от хлама ориентировочные. Редкие рецепты и случайные дорогие вещи не планируем.</p>}
  {!!v.skinned&&<p>Количество кожи зависит от подходящих зверей, их уровня и навыка. При нескольких видах считаем, что они встречаются поровну. Шкуры входят в число убитых целей.</p>}
  {pool&&<p>{pool.note} Базовый темп в час — {pool.pace}. Фактический улов можно учесть ползунком темпа.</p>}
  {!!v.catches&&!pool&&<p>Для косяков на побережье заложено 76 подходящих рыб в час. Из них 55% — масляный черноротик и 45% — огнеперый снеппер. Сундуки и случайный улов пропускаем.</p>}
  {!!(v.plants||v.veins)&&<>
   <p>Ориентируемся на плотность подходящих точек и редкость ресурса. Альтернативы на одной отметке делят её вес. Чем плотнее маршрут, тем меньше времени уходит на поиски. Круг с двумя профессиями занимает один час.</p>
   {!!v.detour&&<p>На отклонения за ресурсами выделено около {one.format(v.detour)} мин из часа при базовом темпе. На бой и снятие шкур осталось {one.format(60-v.detour)} мин.</p>}
   {!!v.plants&&<p>В среднем берём 3,5 единицы с обычной травы. Для особых растений — от 1 до 1,65. Учтена декабрьская правка сбора. Дополнительный лотос в доход не заложен.</p>}
   {!!v.veins&&<p>Берём от 2 до 3,2 ед. руды с жилы и в среднем 0,75 камня там, где он встречается. Драгоценные камни и редкие кристаллы не учитываем.</p>}
  </>}
  <p>Округляем только отображаемые количества. Реальные цены сделок и темп отличаются. Не проданные сразу лоты, повторные залоги и дорога до зоны не учтены.</p>
  <div className="mp-sources">
   {creatures.map(({id,label})=><a key={id} href={'https://everlookdb.com/ru/npc/'+id+'/'+enemyRefs[id]} {...ext}>{label}</a>)}
   {creatures.filter(c=>seen(c.id)).map(({id,label})=><a key={'log'+id} href={'https://wowgoldscout.com/mob/'+id} {...ext}>Добыча · {label}</a>)}
   {sample?.goods.includes(7974)&&<a {...ext} href="https://everlookdb.com/ru/item/7974/zesty-clam-meat">Содержимое моллюска</a>}
   {camp?.source&&<a href={camp.source} {...ext}>Монеты и хлам</a>}
   {s&&v.skinIds.filter(id=>id===244530||id===256809||id===249224).map(id=><a key={id} href={s.mobs.find(m=>m.id===id)?.report} {...ext}>Наблюдения · {s.mobs.find(m=>m.id===id)?.name}</a>)}
   {!!(v.plants||v.veins)&&<a {...ext} href="https://github.com/Wuild/GatherLite/blob/f9a693f054213a5ca3c7a44ff5ab95dfe683b109/plugins/database/data/forever.lua">Координаты сбора</a>}
   {!!v.plants&&<a {...ext} href="https://us.forums.blizzard.com/en/wow/t/wow-forever-hotfixes-december-18-2026/2403040">Изменения травничества</a>}
   {!!v.catches&&<a {...ext} href={pool?.source||"https://www.foreverwiki.net/gold/fishing/"}>Рыбная ловля</a>}
  </div>
 </details>
}

function Breakdown({result:r}:{result:Estimate}){
 const {items,farm}=r
 return <>
  {!!items.length&&<div className="mp-list" role="table" aria-label="Добыча и цены за штуку">
   <div role="row" className="mp-head"><span role="columnheader">Добыча</span><span role="columnheader">Шт./ч</span><span role="columnheader">За 1 шт.</span><span role="columnheader">Золото/ч</span></div>
   {items.map(i=><div role="row" key={i.id}>
    <span role="cell"><a href={itemLink(i.id)} {...ext} title="Открыть на аукционе"><img src={'./gear/'+i.id+'.png'} width="28" height="28" alt=""/><span>{material[i.id]}<small>
     {i.sell==='shop'?'Торговцу':i.sell==='none'?'Вне расчёта':i.thin?'Малый объём':'Аукцион'}
     {i.sell==='auction'&&' · '+i.qty+' шт.'}
    </small></span></a></span>
    <span role="cell">{number(i.units)}</span>
    <span role="cell" title={i.ask?'Выкуп · '+exact(i.ask)+' / У торговца · '+exact(i.merchant):'Нет выкупа'}>{i.sell==='none'?'—':exact(i.sell==='shop'?i.merchant:i.ask)}</span>
    <span role="cell">{i.amount?gold(i.amount):'—'}</span>
   </div>)}
  </div>}
  {items.some(i=>i.thin)&&<p className="mp-warn">Оборот или предложение невелики. Продать всё по указанной цене может не получиться.</p>}
  {r.partial&&<p className="mp-warn">Часть позиций без надёжной цены. Если нет выкупа или видны только 1–2 штуки без оборота, учитываем цену торговца, когда она известна.</p>}
  <dl className="mp-breakdown">
   {!!r.auction&&<><dt>Аукцион до комиссии</dt><dd>{gold(r.auction)} з.</dd><dt>Комиссия 5%</dt><dd>−{gold(r.fee)} з.</dd></>}
   {!!r.sell&&<><dt>Материалы торговцу</dt><dd>{gold(r.sell)} з.</dd></>}
   {!!farm.coin&&<><dt>{r.f.slug==="brd-pockets"?"Карманы и хлам":"Монеты"}</dt><dd>{gold(farm.coin)} з.</dd></>}
   {!!farm.grey&&<><dt>Хлам торговцу</dt><dd>{gold(farm.grey)} з.</dd></>}
   {!!farm.bossValue&&<><dt>Вещи с боссов торговцу</dt><dd>{gold(farm.bossValue)} з.</dd></>}
   <dt>Расходы за час</dt><dd>{r.adjust.cost?'−'+gold(r.adjust.cost):'0'} з.</dd>
   <dt className="mp-sum">Итого за час</dt><dd className={'mp-sum'+(r.profit<0?' loss':'')}>{r.available?gold(r.profit)+' з.':'—'}</dd>
  </dl>
 </>
}
export function EstimateDialog({result,close,d,rank}:{result:Estimate,close:()=>void,d:Data,rank?:number}){
 const dialog=useRef<HTMLDialogElement>(null)
 const {market,adjustments,error,now,localOnly}=useMarket()
 const [speed,pace]=useState(result.adjust.speed)
 const [expense,spend]=useState(String(result.adjust.cost/10000).replace('.',','))
 const [saved,notice]=useState(false)
 const {key,f,choice}=result
 const valid=/^(?:\d{1,4}(?:[.,]\d{0,4})?|[.,]\d{1,4})?$/.test(expense)
 const cost=valid?Math.round(Number(expense.replace(',','.'))*10000):result.adjust.cost
 const r=estimateIncome(f,d,market,choice,{[key]:{speed,cost}})
 const changed=!valid||speed!==result.adjust.speed||cost!==result.adjust.cost
 function apply(reset=false){
  if(reset){pace(usual.speed);spend('0')}
  tuneRoute(key,reset?usual:{speed,cost})
  notice(true)
 }
 useEffect(()=>{
  const el=dialog.current!
  el.showModal()
  return ()=>el.close()
 },[])
 return <dialog className="mp-dialog" ref={dialog} onCancel={e=>{e.preventDefault();e.stopPropagation();close()}} onClick={e=>{e.stopPropagation();if(e.target===e.currentTarget)close()}} aria-label={'Расчёт дохода · '+f.name}>
  <div>
   <div className="mp-title"><div><small>{r.farm.detail} · Доход за час</small><h2>{f.name}</h2></div>
    <button type="button" aria-label="Закрыть расчёт" onClick={close}><X size={21}/></button>
   </div>
   <div className="mp-body">
    <div className="mp-total"><strong className={r.profit<0?'loss':''}>{perHour(r)}</strong>
     <div><b>Европа · PvP · Орда</b><span>{stamp(market.at)}</span></div>
    </div>
    {error||stale(market,now)?<p className="mp-warn"><TriangleAlert size={15}/> Сохранённые цены. Проверь время снимка.</p>:null}
    {r.farm.locked&&<p className="mp-warn">С текущим навыком часть добычи недоступна. Оценка показана для достаточного навыка.</p>}
    {r.farm.limited&&!r.farm.locked&&<p className="mp-warn">По навыку доступны не все ресурсы. В расчёте только те, которые уже можно собрать.</p>}
    {rank!==undefined&&rank>0&&<div className="mp-place">Текущее место в подборке · {rank}</div>}
    <Passage result={r}/>
    <div className="mp-config">
     <div className="mp-tune"><SlidersHorizontal size={15}/>Настроить под себя <span>Этот маршрут</span></div>
     <div className="mp-controls">
      <label>Темп фарма <b>{speed}%</b><input type="range" min="30" max="200" step="5" aria-label="Темп фарма" value={speed} onChange={e=>{pace(+e.target.value);notice(false)}}/></label>
      <label>Расходы, з./ч<input inputMode="decimal" aria-label="Расходы за час в золоте" aria-invalid={!valid} value={expense} placeholder="0" maxLength={10} onFocus={e=>e.target.select()} onChange={e=>{spend(e.target.value.trim());notice(false)}}/></label>
     </div>
     {!valid?<p role="alert" className="mp-warn">Укажи от 0 до 9 999,9999 золота в час.</p>:<small>Ремонт, расходники и залоги по умолчанию равны нулю.</small>}
     <div className="mp-actions">
      <button type="button" className="mp-mini" onClick={()=>apply(true)} disabled={!changed&&!adjustments[key]}><RotateCcw size={14}/>Сбросить</button>
      <span role="status">{saved?localOnly?'До перезагрузки':'Сохранено в браузере':changed?'Предпросмотр':''}</span>
      <button type="button" className="mp-save" onClick={()=>apply()} disabled={!valid||!changed}><Check size={15}/>Применить</button>
     </div>
    </div>
    <Breakdown result={r}/>
    <Notes result={r}/>
    <div className="mp-source-row">Цены выкупа за штуку · <Credits market={market}/><span>Battle.net · Срез рынка</span></div>
   </div>
  </div>
 </dialog>
}

export function MarketPrice({value,d,full=false,inspect}:{value:Estimate,d:Data,full?:boolean,inspect?:()=>void}){
 const [open,view]=useState(false)
 const customized=value.adjust.cost>0||value.adjust.speed!==100
 return <>
  <button type="button" className={'mp-price'+(full?' mp-full':'')} aria-haspopup="dialog" aria-label={'Расчёт дохода · '+value.f.name+' · '+(inspect?value.farm.detail+' · ':'')+perHour(value)} onClick={inspect||(()=>view(true))}>
   <span><Coins size={16}/><b className={value.profit<0?'loss':''}>{perHour(value)}</b></span>
   <span>{customized?<SlidersHorizontal size={14}/>:value.farm.locked||value.farm.limited||value.partial?<TriangleAlert size={15}/>:<Calculator size={15}/>}
    {value.farm.locked?'При нужном навыке':value.farm.missingLayer?'Один ресурс':value.farm.limited?'По навыку':value.partial?'Часть цен':customized?'Мой расчёт':full?'Как рассчитано':'Расчёт'}<ChevronRight size={14}/></span>
  </button>
  {open&&<EstimateDialog key={value.key} result={value} d={d} close={()=>view(false)}/>}
 </>
}
function MaraHerbs({market}:{market:Market}){
 const [counts,setCounts]=useState<Record<number,string>>({})
 const rows=[8839,8845].map(id=>priceLine(id,Number(counts[id]||0),market))
 const total=salesTotal(rows).net
 return <>
  <p>Проверь воду у старта и у принцессы на пастушью сумку (травничество 235). Призрачную поганку (245) ищи на уступе и у скалы над водой. Посмотри наверх до спуска.</p>
  <div className="mp-forage">{rows.map(x=><label key={x.id}>
   <img alt="" width={28} height={28} loading="lazy" src={'./gear/'+x.id+'.png'}/>
   <span>{material[x.id]}<small>{x.sell==='auction'?'Выкуп · '+exact(x.ask):x.sell==='shop'?'Торговец · '+exact(x.merchant):'Нет цены'}</small></span>
   <input type="text" inputMode="numeric" placeholder="0" aria-label={material[x.id]+' за заход'} value={counts[x.id]||''}
    onChange={e=>{const value=e.currentTarget.value;if(/^\d{0,3}$/.test(value))setCounts(v=>({...v,[x.id]:value}))}}/>
  </label>)}</div>
  <p aria-live="polite">За собранные травы после комиссии — <b>{exact(total)}</b> {rows.some(x=>x.units&&x.thin)&&'Низкий оборот, быстрая продажа под вопросом.'}</p>
  <p>Введи количество за один заход. Это разовая оценка, в журнал она не попадёт. В <a {...ext} href="https://www.youtube.com/watch?v=pp9Vi1p-Nmo&t=958s">примере чернокнижника</a> для ускоренного сброса использован второй аккаунт. В свой замер включай и путь обратно.</p>
 </>
}

function ExtraRoute({slug,market,now}:{slug:string,market:Market,now:number}){
 const title=slug==='maraudon'?'Травы за один заход':slug==='blackmaw'?'Костеморд и выкройка мундира':slug==='brd-vault'?'Лорд Опалитель и Туз из колоды Элементалей':slug==='alcaz'?'Как пройти дальше за паладина':''
 if(!title)return null
 const id=slug==='blackmaw'?252893:slug==='brd-vault'?19268:0,q=market.quotes[id]
 return <details className="mp-notes mp-bonus">
  <summary>{title}<ChevronDown size={16}/></summary>
  {slug==='maraudon'&&<MaraHerbs market={market}/>}
  {slug==='alcaz'&&<>
   <p>Короткий круг заканчивается у Рекса. В <a href="https://www.youtube.com/watch?v=B7JhSRZKyyA&t=46s" {...ext}>забеге паладина</a> около 25 минут уходят на двух боссов и зачистку остальных групп. У автора есть мировые усиления, расходники и «Рука Эдварда Странного». При её срабатывании следующее заклинание можно применить мгновенно в течение четырёх секунд.</p>
   <p>Если играешь с другой одноручкой, начни с одной пары солдат. Дождись, когда спадёт «Раскол брони». Перед чародейками переключись на ауру сопротивления магии льда. Отведи охрану из камер до боя с Рексом.</p>
   <p>Остались мана и защита — забери ключ и проверь дальнее крыло. Приоритет у капелланов, затем у заклинателей. Патрульного тюремщика отведи отдельно. <a {...ext} href="https://www.youtube.com/watch?v=B7JhSRZKyyA&t=1470s">Большой сбор в конце</a> потребует больше лечения. В расчёт короткого круга он не входит.</p>
  </>}
  {slug==='blackmaw'&&<>
   <p>От развилки у озера иди на восток по карте «К кабану». Обходи босса, пока не убьёшь четырёх ритуалистов. <a {...ext} href="https://wowgoldscout.com/mob/247198">Алебарда из заточенного клыка</a> выпала примерно в 35% из 588 боёв. Торговец платит за неё 6 з. 10 с. 14 м. После победы проверь холм на редкого совуха.</p>
   <p>Ещё один вариант — <a {...ext} href="https://www.youtube.com/watch?v=zJt_h8vB8Ss&t=1277s">друиды в пещере</a>. Спустись к воде, обойди рыбаков, дальше держись левой стены. Цель — «Выкройка: мундир Древобрюхов». В <a {...ext} href="https://wowgoldscout.com/mob/258516">418 боях</a> частота составила около 1,2%. В <a {...ext} href="https://www.wowhead.com/forever/item=252893/pattern-timbermaw-tunic">другой выборке</a> она выше. Это отдельная охота, в роще у входа выкройку не ищи.</p>
  </>}
  {slug==='brd-vault'&&<>
   <p>В <a {...ext} href="https://www.youtube.com/watch?v=Cc0eNb0LUPE&t=321s">полном забеге разбойника</a> есть другие боссы и кража из карманов. Для связки Харли → Верек → Стилгисс автор использует усиления и предрейдовое снаряжение. У хранилища дождись «Подготовки».</p>
   <p>Для отдельной охоты на карту открой схему «Опалитель». От четвёртой точки на тракте иди к Чёрной наковальне по мосту. Берегись отбрасывания. В <a {...ext} href="https://wowgoldscout.com/mob/9017">1 219 боях</a> туз выпал примерно в 2,8% случаев. Большинство заходов пройдут без карты.</p>
  </>}
  {!!id&&<p><a {...ext} href={itemLink(id)}>{slug==='blackmaw'?'Выкройка':'Туз из колоды Элементалей'}</a> · {q?'выкуп за штуку до комиссии — '+exact(q[0]):'нет цены.'} Дополнительная добыча в доход за час не включена.</p>}
  {slug!=='alcaz'&&<p>Орда · Европа PvP · {stamp(market.at)}{stale(market,now)?' · цены устарели':''}</p>}
 </details>
}
function RareFinds({slug,market,now}:{slug:string,market:Market,now:number}){
 const options=rareFinds[slug]
 if(!options?.length)return null
 const prices=options.map(([id,npc,name])=>({id,npc,name,q:market.quotes[id]}))
  .sort((a,b)=>(b.q?.[0]||0)-(a.q?.[0]||0)||a.id-b.id)
 return <details className="mp-notes mp-finds">
  <summary>Редкая добыча · {prices.length} <ChevronDown size={16}/></summary>
  <p>Проверь перед продажей или распылением. В журнале игроков эти вещи выпадали с указанных противников. Шанс может быть очень мал, поэтому в расчёте за час их нет.</p>
  <p>Минимальный выкуп за штуку до комиссии · Орда, Европа PvP · {stamp(market.at)}{stale(market,now)?' · цены устарели':''}</p>
  <ul>{prices.map(({id,npc,name,q})=><li key={id}>
   <img alt="" width={34} height={34} src={'./gear/'+id+'.png'} loading="lazy"/>
   <span><a {...ext} href={'https://foreverbase.org/ru/db/item/'+id+'/'}>{findNames[id]}</a>
    <a {...ext} href={'https://wowgoldscout.com/mob/'+npc} title="Журнал добычи">{name} <ExternalLink size={11}/></a>
   </span>
   <a className="mp-find-value" {...ext} aria-label={'Аукцион · '+findNames[id]+' · '+(q?exact(q[0]):'нет цены')} href={itemLink(id)}>
    {q?exact(q[0]):'Нет цены'}{q&&<small>В продаже · {q[1]} шт.</small>}
   </a>
  </li>)}</ul>
 </details>
}
export function RouteIncome({f,d,choice}:{f:Place,d:Data,choice:PriceChoice}){
 const {market,adjustments,now}=useMarket()
 return <><MarketPrice value={estimateIncome(f,d,market,choice,adjustments)} d={d} full/>
  <ExtraRoute key={f.slug} slug={f.slug} market={market} now={now}/>
  <RareFinds slug={f.slug} market={market} now={now}/>
  <Workshop f={f}/>
  {f.slug==='kroldok'&&<details className="mp-notes">
   <summary>Короткий заход к Гроксу <ChevronDown size={16}/></summary>
   <p>Остановись на второй точке внутри. Зачисти край карьера и убей Рабомучителя Грокса. Ради чертежа костра умельца к последнему боссу идти не нужно.</p>
   <p>В журнале игроков чертёж выпал примерно в 5% из 886 боёв. При таком шансе примерно в 77% серий из пяти убийств чертежа не будет. Поэтому он не включён в доход за час.</p>
   <p>{market.quotes[273101]?<>Выкуп за чертёж до комиссии — {exact(market.quotes[273101][0])} </>:<>Сейчас нет цены. </>}<a {...ext} href="https://wowgoldscout.com/mob/258966">Добыча Грокса</a> · <a {...ext} href={itemLink(273101)}>Аукцион</a></p>
  </details>}
 </>
}
