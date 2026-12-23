import {useEffect,useRef,useState} from 'react'
import {nodeExtras,offersLotus} from './gather-yields'
import {SurveyLink} from './survey-link'
import {coverage,zoneNodes,opposite,nodeKind,pairedNode} from './gather-path'
import {Check,ChevronDown,ChevronRight,Copy,ExternalLink,Leaf,MapPin,Pickaxe,Route,Waypoints,X} from 'lucide-react'
import type {Data,Props} from './game'
import {farmBySlug,type Place} from './farm-data'
import {itineraries} from './trails'
import {combinedCount,forMining,type OreFilter} from './duo'
import {harvestCount,wildCount,harvestRoute,herbsAlong,metalsAlong} from './harvest'
import {skinAreas} from './skin-data'
import {skinFor} from './skinning'
import {gatherFor,gatherName,gatherKey,gatherKinds,gatherSlugs,gatherSourceFor,gatherTitles,herbUpdate,type GatherNode,type ResourceKind,type GatherRoute} from './gather-data'

const pic=(id:number)=>'./gear/'+id+'.png'
const profession=(k:ResourceKind)=>k===10?'травничества':'горного дела'
const routes=(k:ResourceKind)=>Object.values(gatherFor).filter(x=>x.kind===k)
export const routeCount=(k:ResourceKind)=>routes(k).length
const options=(k:ResourceKind)=>Array.from(new Map(routes(k).flatMap(x=>x.items.map(i=>[i.objectId,i] as const))).values()).sort((a,b)=>a.skill-b.skill||a.name.localeCompare(b.name,'ru'))
const skill=(d:Data,k:ResourceKind)=>Number(d[gatherKey(k)]||0)
const matches=(node:GatherNode,n:number)=>!n||node.skill<=n
const ext={target:'_blank',rel:'noopener noreferrer'}
export const gDefaults={node:0,pair:false,ignoreSkill:false}
export type GatherChoice=typeof gDefaults
export function allows(f:Place,d:Data,choice:GatherChoice){
 const g=gatherFor[f.slug]
 if(!g)return false
 const level=choice.ignoreSkill?0:skill(d,g.kind)
 return (!choice.pair||!!pairedNode(f.slug,d,choice.ignoreSkill))&&g.items.some(i=>(!choice.node||choice.node===i.objectId)&&matches(i,level))
}
export function nodeFor(g:GatherRoute,d:Data,preferred=0){
 return g.items.find(i=>i.objectId===preferred)||g.items.find(i=>matches(i,skill(d,g.kind)))||g.items[0]
}
export function GatherSwitch({base,active,select}:{base:string,active:number,select:(k:ResourceKind|12|13|14|15)=>void}){
 return <>{!active&&<SurveyLink base={base}/>}<nav className="gh-switch" aria-label="Маршруты сбора">
  {gatherKinds.map(k=><a key={k} className={'gh-mode gh-'+k} href={base+'/'+gatherSlugs[k]} aria-current={active===k?'page':undefined} onClick={e=>{
    if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey){e.preventDefault();select(k)}
   }}>
   <img alt="" src={pic(k===10?13463:10620)} width={41} height={41}/>
   <span><strong>{gatherName(k)}</strong><small>{k===10?'От мироцвета до конелиста':'От меди до тяжёлого тория'}</small></span>
   <b>{routeCount(k)}</b><ChevronRight size={17}/>
  </a>)}
  <a className="gh-mode gh-12" href={base+'/skinning'} aria-current={active===12?'page':undefined} onClick={e=>{
    if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey){e.preventDefault();select(12)}
   }}>
   <img alt="" src={pic(4304)} width={41} height={41}/>
   <span><strong>Снятие шкур</strong><small>Паки зверей, кожа и чешуя</small></span>
   <b>{skinAreas.length}</b><ChevronRight size={17}/>
  </a>
  <a className="gh-mode gh-13" href={base+'/skinning-ore'} aria-current={active===13?'page':undefined} onClick={e=>{
    if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey){e.preventDefault();select(13)}
   }}>
   <span className="duo-icons" aria-hidden="true"><img src={pic(8170)} alt="" width={32} height={32}/><img src={pic(10620)} alt="" width={27} height={27}/></span>
   <span><strong>Шкуры + руда</strong><small>Две профессии за круг</small></span>
   <b>{combinedCount}</b><ChevronRight size={17}/>
  </a>
  {([[14,'herbs-ore','Травы + руда','Поляны и склоны за круг',10620,harvestCount],
     [15,'skinning-herbs','Травы + шкуры','Растения по пути к зверям',8170,wildCount]] as const).map(([k,path,label,note,icon,count])=>
   <a className={'gh-mode gh-'+k} key={k} href={base+'/'+path} aria-current={active===k?'page':undefined} onClick={e=>{
    if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey){e.preventDefault();select(k)}
   }}>
    <span className="duo-icons" aria-hidden="true"><img src={pic(13463)} alt="" width={32} height={32}/><img src={pic(icon)} alt="" width={27} height={27}/></span>
    <span><strong>{label}</strong><small>{note}</small></span><b>{count}</b><ChevronRight size={17}/>
   </a>)}
 </nav></>
}
export function SkillPicker({d,update,k,paired}:{k:ResourceKind,paired?:boolean}&Props){
 const n=skill(d,k)
 const [raw,set]=useState<string>()
 const save=(value:string)=>{
  if(!/^\d{0,3}$/.test(value))return
  const next=Math.min(300,Number(value))
  set(next?String(next):'')
  if(n!==next)update({[gatherKey(k)]:next||null})
 }
 return <label className="gh-level"><span>{paired?gatherName(k):'Мой навык'}</span><input aria-label={'Навык '+profession(k)} type="text" inputMode="numeric"
   value={raw??(n||'')} onFocus={e=>e.target.select()} placeholder="1–300" maxLength={3}
   onChange={e=>save(e.target.value)} onBlur={()=>set(undefined)}
   onKeyDown={e=>{if(e.key==='Enter')e.currentTarget.blur()}}/>
  {n>0&&<button type="button" aria-label={'Очистить навык '+profession(k)} onClick={()=>save('')}><X size={15}/></button>}
 </label>
}
export function GatherFilters({k,d,update,choice,change}:{k:ResourceKind,choice:GatherChoice,change:(v:Partial<GatherChoice>)=>void}&Props){
 const h=k===10,n=skill(d,k),nodes=options(k)
 const target=nodes.find(i=>i.objectId===choice.node)
 const blocked=!!n&&!choice.ignoreSkill&&target&&target.skill>n
 return <section aria-label={'Подбор маршрута '+profession(k)} className={'gh-filters gh-'+k+' panel'}>
  <div className="gh-fields">
   <SkillPicker key={k} {...{k,d}} paired={choice.pair} update={patch=>{change({ignoreSkill:false});update(patch)}}/>
   {choice.pair&&<SkillPicker key={opposite(k)} k={opposite(k)} d={d} paired update={patch=>{change({ignoreSkill:false});update(patch)}}/>}
   <label className="gh-target">
    {target?<img alt="" width={24} height={24} src={pic(target.itemId)}/>:h?<Leaf size={17}/>:<Pickaxe size={17}/>}
    <select aria-label={h?'Выбрать траву':'Выбрать жилу'} value={choice.node} onChange={e=>change({node:+e.target.value})}>
     <option value={0}>{h?'Все растения':'Все виды жил'}</option>
     {nodes.map(i=><option key={i.objectId} value={i.objectId}>{i.name} · {i.skill}</option>)}
    </select><ChevronDown size={16}/>
   </label>
   <button className="gh-toggle" aria-pressed={choice.pair} onClick={()=>change({pair:!choice.pair})}><Waypoints size={16}/>Обе профессии</button>
   {(!!n||choice.pair&&!!skill(d,opposite(k)))&&<button className="gh-toggle" aria-pressed={choice.ignoreSkill} onClick={()=>change({ignoreSkill:!choice.ignoreSkill})}>Любой навык</button>}
  </div>
  <div className="gh-hint" role="status">{blocked?<><span>Для «{target.name}» нужен навык {target.skill}. Не хватает {target.skill-n}.</span> <button className="link" onClick={()=>change({ignoreSkill:true})}>Показать заранее</button></>:<>
    {choice.ignoreSkill?'Ограничение по навыку снято.':n?'Показаны места хотя бы с одним доступным ресурсом.':'Укажи навык профессии, чтобы отобрать доступные места.'}
    {' '}{choice.pair?'К первому ресурсу подобран второй у того же пути. Для каждого учитывается его навык. Пустое поле снимает ограничение.':'Число рядом с названием ресурса означает нужный навык.'}
   </>}
  </div>
  <details className="gh-learn">
   <summary>{h?'Что взять и где искать лотос':'Что взять и как поднять навык'}</summary>
   <p>{h?'Включи «Поиск трав». На Хиджале чары «Лотосовый коготь» на перчатках дают шанс получить лотос смерти с любой травы.':'Возьми шахтёрскую кирку, освободи место под руду и камни, включи «Поиск минералов». Навык в начале можно повышать и переплавкой. На 245 доступны малые ториевые жилы, на 275 богатые, на 300 тяжёлые.'}</p>
   <p>«У пути» показывает число известных мест появления в полосе до 3% высоты карты от линии. Это ориентир для сравнения кругов. Часть точек может быть в пещерах или на другом ярусе.</p>
   <p>Проверь обучение у наставника перед пределами 75, 150 и 225. В стандартном интерфейсе игры переключай поиск на мини-карте между травами и минералами. В «Оплоте» обе группы можно видеть одновременно.</p>
   <p>В режиме «Обе профессии» карта сначала предлагает обычный ресурс у маршрута. Редкие замены можно выбрать на самой карте.</p>
   {h&&<p><b>Если играешь за таурена,</b> перед сбором используй <a className="link" {...ext} href="https://foreverdb.net/ru/spell/20552">«Проращивание»</a>. Сначала собери копию растения, затем оригинал, если хватает навыка. Копию можно собрать без травничества. Восстановление — 15 мин. <a className="link" {...ext} href="https://www.youtube.com/watch?v=lVJaUcA8Bd0">Пример на лотосе <ExternalLink size={13}/></a></p>}
   {h&&<p>Не хватает нескольких очков навыка? <a className="link" {...ext} href="https://db.icy-veins.com/wow-forever/items/10841">Чай из златошипа</a> после 10 секунд питья даёт 15 навыка на 15 минут. В фильтр введи итоговое значение и верни прежнее, когда усиление закончится.</p>}
   <p>В «Наследии» бонус <a className="link" {...ext} href="https://foreverwow.com/professions/legacy-perks/">«Обильная жатва»</a> повышает шанс получить дефицитный материал. За каждый ранг прибавляется 20% к этому шансу. В расчёт обычного сбора бонус не включён.</p>
   {h&&<p>С 17 декабря среднее количество трав с обычного узла удвоено. Исключения — дефицитные материалы и особые ресурсы зон или заданий. У девяти видов трав есть шанс 1–3% на дополнительный чёрный лотос. В карточках он отмечен как попутная находка. <a className="link" {...ext} href={herbUpdate}>Изменения от разработчиков <ExternalLink size={13}/></a></p>}
   <a className="link" {...ext} href={'https://www.wow-professions.com/forever/'+(h?'herbalism':'mining')+'-leveling-guide'}>Обучение от 1 до 300 <ExternalLink size={13}/></a>
  </details>
 </section>
}

export function GatherCover({f,d={},mix}:{f:Place,d?:Data,mix?:OreFilter}){
 const ref=useRef<HTMLDivElement>(null)
 const [visible,reveal]=useState(false)
 useEffect(()=>{
  const el=ref.current
  if(!el||typeof IntersectionObserver==='undefined'){reveal(true);return}
  const io=new IntersectionObserver(entries=>{
   if(entries.some(i=>i.isIntersecting)){reveal(true);io.disconnect()}
  },{rootMargin:'500px 0px'})
  io.observe(el)
  return ()=>io.disconnect()
 },[])
 const skin=skinFor[f.slug]?.route
 const t=itineraries[f.slug][skin?1:0]
 if(!visible)return <div ref={ref} className="farm-land gh-land" aria-hidden="true"/>
 const path=t.stops.flatMap(s=>s.via.concat([s.at])).concat(t.returnPath||[])
 const xs=path.map(p=>p[0]*10.02),ys=path.map(p=>p[1]*6.68)
 const x=Math.min(...xs),y=Math.min(...ys),width=Math.max(...xs)-x,height=Math.max(...ys)-y
 const w=Math.min(1002,Math.max(skin?156:420,width*1.35,height*3.1)),h=w*.44
 const left=Math.max(0,Math.min(1002-w,x+width/2-w/2)),top=Math.max(0,Math.min(668-h,y+height/2-h*.43))
 const p=xs.map((a,i)=>a.toFixed(1)+','+ys[i].toFixed(1)).join(' ')
 const dots=Object.values(t.spawns||{}).flat()
 const plants=mix?.herbs?herbsAlong(f.slug,d,mix):[]
 const minerals=mix?.ore?mix.herbs?metalsAlong(f.slug,d,mix):forMining(f.slug,d,mix):[]
 return <div className={'farm-land gh-land'+(skin?' sk-land':'')} aria-hidden="true">
  <svg viewBox={[left,top,w,h].join(' ')} preserveAspectRatio="xMidYMid slice">
   <image href={'./maps/'+t.image} width={1002} height={668}/>
   {dots.map(([x,y],j)=><circle cx={x*10.02} cy={y*6.68} r={w*.007} fill="#64efe7" stroke="#0a2226" strokeWidth={w*.003} key={j}/>)}
   <polyline stroke="#21150b" strokeWidth={w*.014} points={p} fill="none" strokeLinejoin="round"/>
   <polyline stroke="#ffde73" strokeWidth={w*.006} points={p} fill="none" strokeLinejoin="round"/>
    {plants.map(({at:[x,y],index})=><path key={'h'+index} d="M-1 1Q-1 -1 1 -1Q1 1 -1 1Z" transform={'translate('+x*10.02+' '+y*6.68+') scale('+w*.009+')'} fill="#b3f578" stroke="#1b3510" strokeWidth=".32"/>)}
    {minerals.map(({at:[x,y],index})=><path key={'m'+index} d="M0 -1L1 0L0 1L-1 0Z" transform={'translate('+x*10.02+' '+y*6.68+') scale('+w*.009+')'} fill="#f697df" stroke="#2b1022" strokeWidth=".31"/>)}
   {t.stops.map(({at:[x,y]},j)=><circle cx={x*10.02} cy={y*6.68} r={w*(j ? .012 : .017)} stroke="#1b1610" strokeWidth={w*.0045} fill={j?'#ffde73':'#78f6c4'} key={j}/>)}
  </svg>
 </div>
}
export function GatherBadge({f,d,preferred=0}:{f:Place,d:Data,preferred?:number}){
 const g=gatherFor[f.slug],node=nodeFor(g,d,preferred),n=skill(d,g.kind)
 return <span className={'farm-grade gh-badge gh-'+g.kind+(!matches(node,n)?' gh-short':'')}>{gatherName(g.kind)} · {node.skill}</span>
}
export function GatherPreview({f,d,preferred=0,pair=false,ignoreSkill=false}:{f:Place,d:Data,preferred?:number,pair?:boolean,ignoreSkill?:boolean}){
 const secondary=pair?pairedNode(f.slug,d,ignoreSkill):undefined
 const g=gatherFor[f.slug],n=skill(d,g.kind),primary=nodeFor(g,d,preferred)
 const info=coverage(f.slug,primary.objectId)
 return <div className={'gh-preview gh-'+g.kind}>
  <p>{primary.name} <b>{info.near?'У пути · '+info.near:'В стороне от пути'}</b></p>
  {secondary?<p className="gh-preview-pair"><img alt="" src={pic(secondary.itemId)} width={22} height={22}/> {secondary.name} <b>У пути · {coverage(f.slug,secondary.objectId).near}</b></p>:
   <span>{g.items.filter(i=>i!==primary).map(i=>i.name).slice(0,3).join(' · ')||g.tip}</span>}
  <small><Route size={14}/>{itineraries[f.slug][0].stops.length} {itineraries[f.slug][0].stops.length===4?'ориентира':'ориентиров'}
   {secondary?' · Второй навык от '+secondary.skill:n>0?' · Доступно '+g.items.filter(i=>matches(i,n)).length+' из '+g.items.length:g.other?' · Обе профессии':''}
  </small>
 </div>
}

export function ResourceList({f,d,show,base}:{f:Place,d:Data,show:(object:number)=>void,base:string}){
 const g=gatherFor[f.slug],n=skill(d,g.kind)
 const also=Object.keys(gatherFor).filter(k=>k!==f.slug&&gatherFor[k].map===g.map)
 const lotus=g.lotus&&g.items.filter(t=>offersLotus(t.objectId))
 return <section className={'farm-hunt gh-hunt gh-'+g.kind}>
  <h3>{g.kind===10?<Leaf size={18}/>:<Pickaxe size={18}/>}Что собирать</h3>
  {harvestRoute(f.slug)&&<a className="duo-jump hf-jump" href={base+'/herbs-ore~'+f.slug}><Leaf size={17}/>Травы и руда на одном круге <ChevronRight size={16}/></a>}
  <p>Нажми на ресурс, чтобы показать точки на карте. {n?'Твой навык — '+n+'.':'Рядом с названием указан требуемый навык.'}</p>
  <div className="gh-nodes">{g.items.map((i,j)=><button type="button" key={i.objectId} onClick={()=>show(i.objectId)}>
   <img alt="" src={pic(i.itemId)} width={38} height={38}/>
   <span><b>{i.name}</b><small>{g.kind===11?i.item:j?'По пути':'Основная цель'}</small></span>
   <strong className={n?matches(i,n)?'success':'gh-locked':''}>{n&&matches(i,n)?<Check size={14}/>:null}{i.skill}</strong><MapPin size={16}/>
  </button>)}</div>
  <details className="gh-learn gh-drops">
   <summary>{g.kind===10?'Что даёт каждая трава':'Что даёт каждая жила'}</summary>
   <p>Дополнительная добыча выпадает случайно. Нажми на название, чтобы открыть таблицу сбора.</p>
   <dl>{g.items.map(i=>{
    const drops=nodeExtras(i.objectId,g.map,g.kind===10)
    return <div key={i.objectId}><dt><a className="link" href={'https://db.icy-veins.com/wow-forever/objects/'+i.objectId} {...ext}>{i.name} <ExternalLink size={12}/></a></dt>
     <dd>{g.kind===11&&<b>{i.item}</b>}{drops.length>0?<span>{drops.join(' · ')}</span>:<span>Дополнительная добыча не отмечена</span>}</dd>
    </div>
   })}</dl>
  </details>
  {g.bonus.length>0&&<p><b>Другие находки на маршруте</b> · {g.bonus.map(i=>gatherTitles[i]).join(', ')}.</p>}
  {g.bonus.some(id=>[249399,249424,249274].includes(id))&&<p>Вместе с травой иногда попадаются редкие материалы. При требовании к сбору 15–125 возможен кудрявый лишайник, 150–220 — розовая шляпка, 230–300 — змеелоза. Учитывается требование травы, а не твой текущий навык. <a className="link" href="https://wowgrind.com/herbalism-guide/" {...ext}>Подробности</a></p>}
  {g.bonus.includes(2452)&&<p>Скорополох собирается вместе с магорозой или остротёрном. Отдельной точки у него нет.</p>}
  {lotus&&<p>Дополнительный чёрный лотос может попасться при сборе следующих трав — {lotus.map(i=>i.name.toLowerCase()).join(', ')}. <a className="link" {...ext} href={herbUpdate}>Условия <ExternalLink size={13}/></a></p>}
  <p>{g.tip}</p>
  {also.length>0&&<div className="gh-pair"><strong>В этой же зоне</strong>{also.map(slug=>
   <a key={slug} href={base+'/'+slug} onClick={e=>{if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey){e.preventDefault();window.location.replace(base+'/'+slug)}}}>
    <img alt="" src={pic(gatherFor[slug].items[0].itemId)} width={25} height={25}/>{farmBySlug(slug)?.name} · {gatherFor[slug].skill}<ChevronRight size={15}/>
   </a>)}</div>}
  <details className="gh-ah">
   <summary>Цены на аукционе · Европа, PvP, Орда</summary>
   <p>Открой ресурс на аукционе и сверь дату последнего обновления. В журнал вноси выручку после продажи.</p>
   <div>{Array.from(new Set([...g.items.map(i=>i.itemId),...g.bonus])).map(id=>
    <a key={id} href={'https://foreverah.com/ru/eu/pvp-horde/item/'+id} {...ext}>
     <img src={pic(id)} alt="" width={24} height={24} loading="lazy"/>{gatherTitles[id]}<ExternalLink size={12}/>
    </a>)}</div>
  </details>
  <div className="gh-references">
   {g.items.map(i=><a key={i.objectId} href={'https://www.wowhead.com/forever/ru/object='+i.objectId} {...ext}>{i.name}<ExternalLink size={11}/></a>)}
  </div>
 </section>
}

export function LayerSelect({slug,object,choose,other,chooseOther,d,pick}:{slug:string,object:number,choose:(n:number)=>void,other:number,chooseOther:(n:number)=>void,d:Data,pick:(n:number)=>void}){
 const g=gatherFor[slug]
 const selected=nodeKind(slug,object),alternate=opposite(selected)
 const item=zoneNodes(slug,selected).find(i=>i.objectId===object)
 const extra=zoneNodes(slug,alternate).find(i=>i.objectId===other)
 const [copied,mark]=useState('')
 const t=itineraries[slug][0],info=coverage(slug,object)
 const options=(set:ResourceKind,nearby=false)=>zoneNodes(slug,set).map(i=>{
  const count=nearby?coverage(slug,i.objectId).near:0
  return <option key={i.objectId} value={i.objectId}>{i.name} · {i.skill}{nearby?' · '+count+' у пути':''}</option>
 })
 function legend(i:GatherNode,k:ResourceKind,second=false){
  const c=coverage(slug,i.objectId),level=skill(d,k)
  return <div className={'gh-legend'+(second?' gh-second':'')}>
   <i/><span title="Точки в пределах 3% высоты карты от линии">{extra?i.name:'Возможных точек'} · {c.total} в зоне, {c.near} у пути</span>
   {!!level&&level<i.skill&&<span className="gh-locked">До сбора не хватает {i.skill-level} ед. навыка.</span>}
   {second&&!!c.best&&<button type="button" className="link" onClick={()=>pick(c.from)} title={t.stops[c.from].name}>Участок {c.from+1} → {c.to+1}</button>}
   <a className="link" href={gatherSourceFor(i.objectId)} {...ext}>Источник точек <ExternalLink size={12}/></a>
  </div>
 }
 async function copyAll(){
  const path=t.stops.map((s,j)=>'/way #'+g.map+' '+s.at.join(' ')+' '+(j+1)+' '+s.name).join('\n')
  try{await navigator.clipboard.writeText(path);mark('Скопировано');setTimeout(()=>mark(''),2200)}catch{window.prompt('Скопируй метки TomTom',path)}
 }
 return <div className="gh-layer">
  <div>{item&&<img src={pic(item.itemId)} width={29} height={29} alt=""/>}
   <select aria-label="Ресурс на карте" value={object} onChange={e=>choose(+e.target.value)}>
    <option value={0}>Только маршрут</option>
    <optgroup label={gatherName(g.kind)}>{options(g.kind)}</optgroup>
    <optgroup label={gatherName(opposite(g.kind))}>{options(opposite(g.kind))}</optgroup>
   </select>
   {item&&<select aria-label="Второй ресурс на карте" className={extra?'gh-has-second':''} value={extra?.objectId||0} onChange={e=>chooseOther(+e.target.value)}>
    <option value={0}>{extra?'Убрать второй ресурс':alternate===10?'+ Добавить траву':'+ Добавить руду'}</option>
    {options(alternate,true)}
   </select>}
   <button type="button" className="link" title="Скопировать все ориентиры в порядке обхода" onClick={()=>void copyAll()}><Copy size={15}/>{copied||'Все метки TomTom'}</button>
  </div>
  {item&&legend(item,selected)}
  {extra&&legend(extra,alternate,true)}
  {item&&<div className="gh-detour">
   {item.objectId!==g.items[0].objectId&&<span>Золотая линия · {g.items[0].name.toLowerCase()}.</span>}
   {info.best?<button type="button" className="link" onClick={()=>pick(info.from)} title="Перейти к началу участка">
    <Route size={14}/>Где искать · {info.from+1} → {info.to+1} · {t.stops[info.from].name}<ChevronRight size={14}/>
   </button>:<span>Эти точки в стороне от маршрута. Уменьши масштаб, чтобы увидеть всю зону.</span>}
  </div>}
 </div>
}
