import {useEffect,useRef,useState} from 'react'
import {ArrowUp,Camera,ListFilter} from 'lucide-react'
import {itineraries} from './trails'
import {screenshots,shotPath} from './farm-screenshots'
import {Star,Compass,Map,BookOpen,MapPin,Copy,Check,Info,ChevronDown,Shield,Timer,Search,X,TrendingUp,AlertTriangle,PackageOpen,Footprints,Coins} from 'lucide-react'
import {type Props,totals,gold,covered,item} from './game'
import {known,detailUrl} from './aoe-data'
import {FarmMap} from './farm-map'
import {repairFor} from './farm-repair'
import {Wrench,ChevronRight} from 'lucide-react'
import {MobGuide,MobPreview,PackSize} from './farm-mob-guide'
import {farmMobs} from './farm-mobs'
import {clips,clipUrl,clipTime,largePulls} from './farm-videos'
import {RunClock} from './run-clock'
import {journalLink,type LogProfile} from './run-data'
import {packCaption,type ClassFarm} from './class-model'
import {Play,ExternalLink,Layers} from 'lucide-react'
import {farms,packFarms,newFarms,latestFarms,types,stages,difficulty,purposes,material,farmBySlug,farmByTimer,results,allRuns,logName,favKey,tryKey,type Place} from './farm-data'

export function View({f}:{f:Place}){
 const shot=screenshots[f.slug]
 return <div className="farm-land" aria-hidden><img src={shotPath(f.slug)} alt="" loading="lazy" decoding="async" style={{objectPosition:'50% '+shot.focus+'%'}}/></div>
}
function PullGuide({f,preview=false,showRoute=false}:{f:Place,preview?:boolean,showRoute?:boolean}){
 const pull=largePulls[f.slug]
 if(!pull)return null
 if(preview)return <div className={'pull-preview'+(pull.level===2?' pull-warning':'')}>
  <strong><Layers size={16}/> {pull.size}</strong>
  {showRoute&&<span>{pull.short}</span>}
 </div>
 return <section className="pull-guide" aria-label="Большой пак">
  <h3><Layers size={17}/> Сбор группы · {pull.size}</h3>
  <p>{pull.route}</p>
  <p><Shield size={15}/>{pull.caution}</p>
 </section>
}
function VideoLinks({f,preview=false}:{f:Place,preview?:boolean}){
 const group=clips[f.slug]
 if(!group?.length)return null
 if(preview){
  const first=group[0]
  return <a className="farm-watch" href={clipUrl(first)} target="_blank" rel="noopener noreferrer"
   aria-label={'Видео · '+f.name+' · '+clipTime(first)} title={first.topic+' · '+first.author}>
   <Play size={13} fill="currentColor"/>{first.at?clipTime(first):'Видео'}
  </a>
 }
 return <section className="farm-film" aria-label="Видео с YouTube">
  {group.map(c=><a href={clipUrl(c)} target="_blank" rel="noopener noreferrer" key={c.id+c.at}>
   <span className="farm-film-time"><Play size={13} fill="currentColor"/>{c.at?clipTime(c):'Видео'}</span>
   <span><strong>{c.topic}</strong><small>YouTube · {c.author}</small></span>
   <ExternalLink size={16}/>
  </a>)}
 </section>
}
export function Mark({f,d,update,wide=false}:{f:Place,wide?:boolean}&Props){
 const fav=!!d[favKey(f)]
 return <button className={'farm-fav'+(wide?' wide':'')} onClick={()=>update({[favKey(f)]:!fav})} aria-pressed={fav}
  aria-label={(fav?'Убрать из избранного · ':'В избранное · ')+f.name} title={fav?'Убрать из избранного':'В избранное'}>
  <Star size={18} fill={fav?'currentColor':'none'}/>{wide&&(fav?'В избранном':'В избранное')}
 </button>
}
function Way({f}:{f:Place}){
 const [state,set]=useState(0)
 const area=itineraries[f.slug].find(t=>t.world&&!t.local)?.image.match(/^(\d+)\.webp$/)?.[1]
 const cmd='/way '+(area?'#'+area+' ':'')+f.pin+' '+f.name
 async function copy(){
  try{await navigator.clipboard.writeText(cmd);set(1)}catch{set(2)}
 }
 useEffect(()=>{if(state!==1)return;const id=setTimeout(()=>set(0),2500);return()=>clearTimeout(id)},[state])
 return <div className="farm-pin">
  <span><MapPin size={16}/>{f.zone}{f.pin?' · '+f.pin.replaceAll('.',',').replace(' ',' / '):''}</span>
  {f.pin&&<button className="link" onClick={()=>void copy()}>{state===1?<><Check size={15}/>Скопировано</>:<><Copy size={15}/>Метка цели</>}</button>}
  {state===2&&<input aria-label="Команда для чата" readOnly value={cmd} onFocus={e=>e.currentTarget.select()}/>}
 </div>
}
function Grade({f,kind}:{f:Place,kind:number}){
 const level=difficulty(f,kind)
 return <span className={'farm-grade gr'+level}>{stages[level]}</span>
}
function mapAccess(f:Place){
 const access:Record<string,string>={
  kroldok:'От Рог’мара езжай на северо-запад к пещере в скале западнее закрытых ворот.',
  zul:'От Прибамбасска двигайся на северо-запад. Для вызова Газ’риллы понадобится Молот Зул’Фаррака.',
  dalson:'От Бастиона двигайся на север к полям над Андоралом. Выбери край фермы, где нет игроков другой фракции.',
  legashi:'На севере Азшары ищи сатиров у руин. Профессия не нужна.',
  hearthglen:'Иди от лесопилки на север к поселению Алого ордена. Для богатых жил нужно горное дело 275.',
  weeping:'Вход находится в скале на востоке зоны. Для малой ториевой жилы нужно горное дело 245, для богатой — 275.'
 }
 return access[f.slug]||f.access
}
export function Details({f,d,update,close,q,kind,showMap,scope,plan,approach}:{scope?:LogProfile,plan?:ClassFarm,approach?:React.ReactNode,showMap:boolean,f:Place,close:()=>void,q:string,kind:number}&Props){
 const photo=useRef<HTMLDialogElement>(null)
 const shot=screenshots[f.slug]
 const dialog=useRef<HTMLDialogElement>(null)
 const openMap=useRef<(repair:boolean)=>void>(null)
 function jump(selector:string){
  const node=dialog.current?.querySelector<HTMLElement>(selector)
  if(!node)return
  node.tabIndex=-1
  node.focus({preventScroll:true})
  node.scrollIntoView({block:'start'})
 }
 const {region,shops:[vendor]}=repairFor(f.slug)
 const {runs}=totals(d)
 const {rate,count,minutes,net}=allRuns(runs,logName(f)),tried=!!d[tryKey(f)]||!!count
 const timed=!!(d.timer||d.timed)
 useEffect(()=>{
  const el=dialog.current!
  el.showModal()
  if(showMap)openMap.current?.(false)
  return ()=>el.close()
 },[showMap])
 return <dialog className="farm-dialog" ref={dialog} aria-label={f.name} onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===e.currentTarget)close()}}>
  <article>
   <div className="farm-bar">
   <div className="farm-dtop">
    <button className="farm-return" type="button" onClick={()=>jump('.farm-banner')} title="К началу маршрута"><Compass size={17}/><span>{f.name}</span></button>
    <button className="farm-photo" aria-haspopup="dialog" type="button" onClick={()=>photo.current?.showModal()}><Camera size={16}/>Скриншот</button>
    <button onClick={close} aria-label="Закрыть маршрут"><X size={21}/></button>
   </div>
   <div className="farm-jumps" role="group" aria-label="Разделы маршрута">
    <button type="button" onClick={()=>openMap.current?.(false)}><Map size={15}/>Карта</button>
    <button type="button" onClick={()=>jump('.farm-hunt')}>{f.type===2?'Сбор':'Мобы'}</button>
    <button type="button" onClick={()=>jump(scope?'.class-approach':'.farm-dcols section')}>Этапы</button>
    <button type="button" onClick={()=>jump('.farm-dcols section:last-child')}>Добыча</button>
    <button type="button" onClick={()=>openMap.current?.(true)}><Wrench size={15}/>Ремонт</button>
   </div>
   </div>
   <dialog className="farm-photo-view" ref={photo} aria-label={'Скриншот · '+f.name}
    onCancel={e=>e.stopPropagation()}
    onClick={e=>{if(e.target===e.currentTarget)photo.current?.close()}}>
    <img src={shotPath(f.slug)} alt={shot.caption}/>
    <div className="farm-photo-caption">
     <div><strong>{shot.caption}</strong>
      <a href={shot.source} className="link" target="_blank" rel="noopener noreferrer">{shot.credit}<ExternalLink size={14}/></a>
     </div>
     <button type="button" aria-label="Закрыть скриншот" onClick={()=>photo.current?.close()}><X size={20}/></button>
    </div>
   </dialog>
   <div className="farm-banner"><View f={f}/><div>
    {scope?plan?<span className={'farm-grade gr'+plan.level}>{stages[plan.level]} · {packCaption(plan.pack)}</span>:<span className="farm-grade gr1">Общая карта</span>:<Grade f={f} kind={kind}/>}
    <h2>{f.name}</h2><p>{f.targets}</p>
   </div></div>
   <div className="farm-detail">
    <button className="farm-shop-jump" type="button" onClick={()=>openMap.current?.(true)} aria-controls="farm-guide-map">
     <Wrench size={19}/><span><b>Ремонт и продажа</b> <span>{vendor.name} · {vendor.hub}</span></span>
     <small>{region!==f.zone?region+' · ':''}{vendor.at.map(n=>n.toFixed(1).replace('.',',')).join(' / ')}</small>
     <strong>На карте <ChevronRight size={16}/></strong>
    </button>
    {scope?<div className="class-approach">{approach}</div>:<PullGuide f={f}/>}
    {scope&&!!clips[f.slug]?.length&&<p className="fine">Видео показывает местность. Класс и размер группы в ролике могут отличаться.</p>}
    <VideoLinks f={f}/>
    <MobGuide f={f} q={q} shared={!!scope}/>
    <div id="farm-guide-map"><FarmMap f={f} d={d} update={update} openMap={openMap}/></div>
    <Way f={f}/>
    <p>{scope?mapAccess(f):f.access}</p>
    <div className="farm-toolstrip">
     {scope?<button className="trip-track" type="button" onClick={()=>jump('.class-approach')}><Footprints size={16}/>К тактике</button>:<a className="trip-track" href={'#route/'+f.slug}><Footprints size={16}/>К этапам захода</a>}
     <Mark {...{f,d,update}} wide/>
     <button className="farm-tried" aria-pressed={tried} disabled={!!count} onClick={()=>update({[tryKey(f)]:!tried})}><Check size={16}/>{count?'Есть в журнале':tried?'Уже пробовал':'Отметить заход'}</button>
    </div>
    <div className={scope?'farm-dcols class-loot':'farm-dcols'}>
     {!scope&&<section>
      <h3><Footprints size={18}/>{largePulls[f.slug]?'Первый пробный заход':'Как пройти в соло'}</h3>
      <ol>{f.steps.map((s,i)=><li key={i}>{s}</li>)}</ol>
      <div className="farm-risk"><AlertTriangle size={17}/><span>{f.risk}</span></div>
      {f.video&&<div className="farm-orig"><a href="#route/monastery" className="link">Чек-лист монастыря</a></div>}
     </section>}
     <section>
      <h3><PackageOpen size={19}/>Что забирать</h3>
      <ul>{f.loot.map(id=><li key={id}><a target="_blank" rel="noopener" href={detailUrl(id)}>
       <img alt="" width={33} height={33} src={'./gear/'+id+'.png'}/><span>{material[id]}</span>
       {!scope&&f.id===4&&known(d,id)&&<Check className="success" aria-label="Уже есть" size={16}/>}
      </a></li>)}</ul>
      <p>{f.sell}</p>
      {!scope&&f.id===4&&<a href="#aoe" className="link farm-orig">Сверить с АоЕ-бисом</a>}
      {count>0&&<div className="farm-info"><strong>Твой результат · {gold(rate!)} з./ч</strong>Заходов {count} · {minutes} мин · {gold(net)} з. чистыми</div>}
     </section>
    </div>
    <div className="farm-sources"><span>Источники</span>{f.links.filter(([s])=>!scope||!/паладин/i.test(s)).map(([text,url])=><a className="link" key={url} href={url} rel="noopener" target="_blank">{text}</a>)}</div>
    <small>{f.pin&&'Координаты приблизительные. С аддоном TomTom вставь метку в чат, когда будешь в этой зоне. '}Добыча зависит от удачи. Часть карт и таблиц основана на данных классической версии.</small>
   </div>
   <div className="farm-dfoot">
    <RunClock scope={scope} d={d} update={update} route farm={f}/>
    {!timed&&<a className="link" href={journalLink(scope,f.slug)}><BookOpen size={16}/>Внести вручную</a>}
   </div>
  </article>
 </dialog>
}

const initial={q:'',level:-1,goal:-1,kind:-1,rank:false,untested:false}
const collections:Partial<Record<number,string>>={0:'dungeons',1:'world',2:'jobs',3:'favorites',4:'dense',5:'video',6:'packs',7:'new',8:'fresh'}
type Filter=typeof initial
function Pick({items,value,name,choose}:{items:readonly string[],name:string,value:number,choose:(v:number)=>void}){
 return <label className="farm-select"><select aria-label={name} value={value} onChange={e=>choose(Number(e.target.value))}>
  <option value={-1}>{name}</option>{items.map((s,i)=><option key={i} value={i}>{s}</option>)}
 </select><ChevronDown size={16}/></label>
}
// Only keep the last list in this tab. The journal and permanent progress stay independent.
let lastList:{filter:Filter,y:number}|undefined
const linkFor=(kind:number)=>collections[kind]?'#farm/'+collections[kind]:'#farm'
function BackToFilters(){
 const [visible,show]=useState(false)
 useEffect(()=>{
  function check(){show(window.scrollY>750)}
  check()
  window.addEventListener('scroll',check,{passive:true})
  return ()=>window.removeEventListener('scroll',check)
 },[])
 return visible?<button type="button" className="back-filters" onClick={()=>{
  const filters=document.querySelector<HTMLElement>('.farm-filter')
  filters?.focus({preventScroll:true})
  filters?.scrollIntoView({block:'start'})
 }}><ArrowUp size={16}/>К фильтрам</button>:null
}
export function Farms({d,update,focus}:{focus:string}&Props){
 const collection=Number(Object.keys(collections).find(id=>collections[Number(id)]===focus)??-1)
 const restore=useRef(lastList&&(lastList.filter.kind===collection||farmBySlug(focus))?lastList:undefined)
 const [filter,set]=useState<Filter>(()=>restore.current?.filter??{...initial,kind:collection})
 const fromList=useRef(false),showMap=useRef(false)
 useEffect(()=>{
  if(!farmBySlug(focus))set(prev=>prev.kind===collection?prev:{...initial,kind:collection})
 },[collection,focus])
 useEffect(()=>{
  const y=restore.current?.y??0
  window.scrollTo(0,y)
 },[])
 useEffect(()=>{
  if(farmBySlug(focus))return
  const remember=()=>{lastList={filter,y:window.scrollY}}
  remember()
  window.addEventListener('scroll',remember,{passive:true})
  return ()=>window.removeEventListener('scroll',remember)
 },[filter,focus])
 const {runs}=totals(d)
 const chosen=farmBySlug(focus)
 useEffect(()=>{if(!chosen){fromList.current=false;showMap.current=false}},[chosen])
 const favs=farms.filter(f=>d[favKey(f)]).length
 const attempted=farms.filter(f=>d[tryKey(f)]||runs.some(r=>r.location===logName(f))).length
 const list=results(d,runs,filter)
 const prep=(!covered(d,item('blade'))&&!known(d,13361))||(!covered(d,item('shield'))&&![13375,278216,1168].some(id=>known(d,id)))
 function change(next:Partial<Filter>){
  if(next.kind!==undefined&&(collections[next.kind]||collection!==-1)){
   const nextUrl=linkFor(next.kind)
   if(window.location.hash!==nextUrl){window.history.replaceState(window.history.state,'',nextUrl);window.dispatchEvent(new Event('hashchange'))}
  }
  set(prev=>({...prev,...next}))
 }
 function close(){
  if(fromList.current&&window.history.length>1){fromList.current=false;window.history.back()}
  else window.location.replace(linkFor(filter.kind))
 }
 const current=farmByTimer(d)
 return <section className="farm-page">
  {chosen&&<Details showMap={showMap.current} key={chosen.id} f={chosen} d={d} update={update} q={filter.q} kind={filter.kind} close={close}/>}
  <div className="farm-head">
   <div><div className="server">Паладин 60<i/>Защита<i/>Орда<i/>Европа PvP</div><h1>Соло-фарм</h1></div>
   <div className="farm-track"><span>Опробовано</span><strong>{attempted} из {farms.length}</strong><div><i style={{width:100*attempted/farms.length+'%'}}/></div></div>
  </div>
  <div className="farm-spotlight">
  <div className="farm-intro" onClick={e=>{if(farmBySlug((e.target as Element).closest('a')?.hash.split('/')[1]))fromList.current=true}}>
   <Shield size={19}/><span>{filter.kind===8?<>Для первого захода попробуй <a className="link" href="#farm/kraul">Лабиринты Иглошкурых</a>. За кожей отправляйся к <a className="link" href="#farm/hyenas">гиенам в Танарисе</a>. Для проверки щита подойдут <a className="link" href="#farm/mastiffs">мастиффы Гордок</a>.</>:filter.kind===7?<>За рунной тканью начни с <a className="link" href="#farm/northridge">лесопилки</a>. Для лёгких сборов за Орду подойдёт <a className="link" href="#farm/dabyrie">усадьба Дабири</a>. За репутацией отправляйся в <a className="link" href="#farm/felpaw">деревню Сквернолапов</a>.</>:filter.kind===6?<>Возьми <a className="link" href="#gear">одноручку и щит</a>. Начни с 4–5 целей на <a className="link" href="#farm/shore">берегу мурлоков</a>. Добавляй мобов, пока хватает здоровья и маны.</>:prep?<>Для АоЕ сначала подготовь <a className="link" href="#gear">одноручку и щит</a>. Пока собираешь комплект, попробуй <a href="#farm/shadowfang" className="link">Крепость Темного Клыка</a> или <a className="link" href="#farm/iron">добычу железа</a>.</>:<>Начни с <a className="link" href="#farm/armory">Оружейной</a>. Когда справишься с двумя группами подряд без экстренного лечения, переходи во <a className="link" href="#farm/cathedral">двор Собора</a> или за латами в <a className="link" href="#farm/kroldok">Крол’док</a>.</>}</span>
  </div>
  {filter.kind===8?<button className="farm-fresh" onClick={()=>change({...initial,kind:7})}>Все обновления · {newFarms.length}<ChevronRight size={16}/></button>:<button className="farm-fresh" onClick={()=>change({...initial,kind:8})}><Compass size={17}/>{packFarms.length} новых мест<ChevronRight size={16}/></button>}
  </div>
  {!!(d.timer||d.timed)&&<div className="farm-live"><a className="link" onClick={()=>{fromList.current=!!current}} href={current?'#farm/'+current.slug:'#journal'}><Timer size={16}/>{current?.name||'Заход в журнале'}</a><RunClock d={d} update={update} route farm={current}/></div>}
  <section className="farm-filter panel" tabIndex={-1} aria-label="Подбор места">
   <div className="farm-tabs" role="group" aria-label="Тип места">
    {[-1,filter.kind===7?7:8,6,4,5,0,1,2,3].map(kind=><button key={kind} className={(kind===7||kind===8)?'farm-new':kind===6?'farm-big':kind===4?'farm-dense':kind===5?'farm-with-video':undefined} aria-pressed={filter.kind===kind} onClick={()=>change({kind})}>
     {kind===6&&<Layers size={16}/>}{kind===3&&<Star size={15}/>}{kind===5&&<Play size={13} fill="currentColor"/>}{kind===-1?'Все места':(kind===7||kind===8)?(filter.kind===7?'Обновления · '+newFarms.length:'Новые · '+packFarms.length):kind===6?'Большие паки':kind===4?'Мобы рядом':kind===5?'С видео':kind===3?'Избранное · '+favs:types[kind]}
    </button>)}
   </div>
   <div className="farm-fields">
    <label className="farm-search"><Search size={17}/><input aria-label="Поиск места, моба, торговца или добычи" placeholder="Место, моб, торговец или добыча" value={filter.q} onChange={e=>change({q:e.target.value})}/>{filter.q&&<button aria-label="Очистить поиск" onClick={()=>change({q:''})}><X size={17}/></button>}</label>
    <Pick name="Любая добыча" items={purposes} value={filter.goal} choose={goal=>change({goal})}/>
    <Pick name="Любая сложность" items={stages} value={filter.level} choose={level=>change({level})}/>
    <button className="farm-button" aria-pressed={filter.untested} onClick={()=>change({untested:!filter.untested})}>Ещё не пробовал</button>
    <button className="farm-button" aria-pressed={filter.rank} onClick={()=>change({rank:!filter.rank})}><TrendingUp size={16}/>По доходу</button>
   </div>
  </section>
  <div className="farm-count"><span role="status"><ListFilter size={15}/> {filter.kind===8?'Новые места':filter.kind===7?'Все обновления':'Найдено'} · {list.length} из {filter.kind===8?packFarms.length:filter.kind===7?newFarms.length:farms.length}</span>
   {Object.keys(initial).some(k=>filter[k as keyof Filter]!==initial[k as keyof Filter])&&<button className="link" onClick={()=>change(initial)}>Сбросить фильтры</button>}
   <a className="link" href="#journal"><BookOpen size={16}/>Журнал фарма</a>
  </div>
  {filter.rank&&<p className="farm-sortinfo">Сверху места с наибольшим доходом за час по твоим записям. Из суммы добычи вычитаются все расходы. Места без замеров идут в конце.</p>}
  {filter.kind===4&&<p className="farm-density-note">Здесь мобы стоят близко друг к другу. Для сбора нескольких групп за один бой выбери «Большие паки».<br/>Оценка за 100 мобов включает монеты и серые вещи, на Холме Печали* — монеты и продажу всей добычи торговцу. Аукцион и расходы не учтены.</p>}
  {filter.kind===6&&<p className="farm-density-note">Сложность относится к сбору нескольких групп. Ориентируйся на строку «Первая группа». В некоторых гайдах большие паки собирает маг или группа игроков.</p>}
  {filter.kind===7&&<p className="farm-density-note">В новых маршрутах с пометкой «Мобы на карте» открой «Карта и путь» → «Где фармить». Выбери противника, чтобы увидеть его точки появления. Время на картинке открывает фрагмент видео.</p>}
  {filter.kind===5&&<p className="farm-density-note">Нажми на время, чтобы открыть фрагмент на YouTube. В карточке найдёшь карту, цели и другие главы. Суммы за 100 мобов указаны без аукциона и расходов.</p>}
  {list.length?<div className="farm-grid">
   {list.map(({f,stats,tried})=><article className="farm-card panel" key={f.id}>
    <a className="farm-open" href={'#farm/'+f.slug} aria-label={'Маршрут · '+f.name+' · '+f.subtitle+' · '+(largePulls[f.slug]?.size??'')+' '+(farmMobs(f.slug).map(m=>m.name).join(', ')||'Мобы не нужны')} onClick={e=>{if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey)fromList.current=true}}>
     <div className="farm-banner"><View f={f}/>
      <div><Grade f={f} kind={filter.kind}/><h2>{f.name}</h2></div>
     </div>
     <div className="farm-body">
      <small><MapPin size={14}/>{f.zone} · {latestFarms.includes(f.slug)?'Мобы на карте':f.slug==='darkmist'?'Пробный маршрут · классика':['Данж','Мир','Профессия'][f.type]}</small>
      <PullGuide f={f} preview showRoute={filter.kind===6}/>
      <p>{f.subtitle}</p>
      <MobPreview f={f} q={filter.q}/>
      <PackSize f={f} compare={filter.kind===4||filter.kind===5}/>
      <div className="farm-loot">{f.loot.map(id=><img key={id} src={'./gear/'+id+'.png'} width={32} height={32} title={material[id]} alt={material[id]}/>)}
       <span>{stats.rate!==null?<b title={'Заходов '+stats.count+' · '+stats.minutes+' мин'} className={stats.rate<0?'negative':'success'}>{gold(stats.rate)} з./ч</b>:tried?<b className="success"><Check size={14}/> Пробовал</b>:null}</span>
      </div>
     </div>
    </a>
    <VideoLinks f={f} preview/>
    <Mark {...{f,d,update}}/>
    <div className="farm-bottom"><a className="link" href={'#farm/'+f.slug} onClick={()=>{fromList.current=true;showMap.current=true}}><Map size={16}/>Карта и путь</a>
     {current?.id===f.id&&d.timed?<a className="link" href="#journal">Записать доход</a>:
      <a className="farm-log" href={'#route/'+f.slug}><Footprints size={15}/>{current?.id===f.id?'Продолжить':'Этапы захода'}</a>}</div>
   </article>)}
  </div>:<div className="panel farm-empty"><Search size={25}/><h2>{filter.kind===3&&!favs?'Здесь будут избранные места':'Нет подходящих мест'}</h2><p>{filter.kind===3&&!favs?'Нажми звезду на карточке нужного маршрута.':'Сними ограничение по сложности или попробуй другое название.'}</p><button className="link" onClick={()=>change(initial)}>Все места</button></div>}
  {filter.kind===7&&<div className="farm-sources farm-communities"><span>Сообщества игроков</span>
   <a className="link" href="https://wowcord.ru/" target="_blank" rel="noopener noreferrer">WoW Forever · СНГ <ExternalLink size={14}/></a>
   <a className="link" href="https://discord.com/topics/1541925653283217448" target="_blank" rel="noopener noreferrer">Обсуждения · Европа PvP <ExternalLink size={14}/></a>
   <a className="link" href="https://h2a2.dev/ru/forever/discords" target="_blank" rel="noopener noreferrer">Классовые каналы Discord <ExternalLink size={14}/></a>
  </div>}
  {!chosen&&<BackToFilters/>}
  <section className="panel farm-about">
   <div><h2><Info size={18}/>Как выбрать сложность</h2><p>«Для старта» подходит для проверки снаряжения на 60-м уровне. На средней сложности сначала проверь одну группу. Для высокой пригодятся четыре части Крол’дока, лечебная кираса и щит с шипом.</p><a className="link" href="#aoe">АоЕ-бис</a> · <a className="link" href="#talents">Таланты</a></div>
   <div><h2><Coins size={18}/>Как сравнить места</h2><p>Запиши по три круга в каждом месте. Учти время в пути и затраты на ремонт. Учитывай только проданную добычу. Если достигнут лимит в пять входов за час для подземелья, переключись на открытый мир.</p><a className="link" target="_blank" rel="noopener" href="https://us.forums.blizzard.com/en/wow/t/wow-forever-hotfixes-december-11-2026/2403040">Ограничения от Blizzard</a></div>
  </section>
 </section>
}
