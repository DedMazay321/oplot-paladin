import {pairKey,harvestLoot} from './harvest'
import {RouteIncome} from './market'
import {HarvestBadge,HarvestPlan,useTrailChoice} from './harvest-panel'
import {duoLink,type OreFilter} from './duo'
import {useEffect,useRef,useState} from 'react'
import {Camera,Star,Compass,Map,BookOpen,MapPin,Copy,Check,X,PackageOpen,Footprints,Wrench,ChevronRight,ExternalLink} from 'lucide-react'
import {itineraries} from './trails'
import {screenshots,shotPath} from './farm-screenshots'
import {gatherFor} from './gather-data'
import {GatherCover,GatherBadge,ResourceList} from './gather'
import {type Props,totals,gold,detailUrl} from './game'
import {FarmMap} from './farm-map'
import {repairFor} from './farm-repair'
import {MobGuide} from './farm-mob-guide'
import {skinFor} from './skinning'
import {SkinBadge,SkinPanel} from './skinning-panel'
import {clips} from './farm-videos'
import {VideoLinks} from './farm-clips'
import {RunClock} from './run-clock'
import {journalLink,type LogProfile} from './run-data'
import {packCaption,type ClassFarm} from './class-model'
import {stages,material,allRuns,logName,favKey,tryKey,type Place} from './farm-data'

export function View({f,d,mix}:{f:Place,d?:Props['d'],mix?:OreFilter}){
 if(gatherFor[f.slug]||skinFor[f.slug]?.route)return <GatherCover {...{f,d,mix}}/>
 const shot=screenshots[f.slug]
 return <div className="farm-land" aria-hidden><img src={shotPath(f.slug)} alt="" loading="lazy" decoding="async" style={{objectPosition:'50% '+shot.focus+'%'}}/></div>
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
export function Details({f,d,update,close,q,showMap,scope,plan,approach,preferred,pair,ignoreSkill,skinMode=false,skinSelection:initialSelection,hideId=0}:{skinMode?:boolean,skinSelection?:string,hideId?:number,pair?:boolean,ignoreSkill?:boolean,preferred?:number,scope:LogProfile,plan?:ClassFarm,approach:(choice:OreFilter)=>React.ReactNode,showMap:boolean,f:Place,close:()=>void,q:string}&Props){
 const photo=useRef<HTMLDialogElement>(null)
 const shot=screenshots[f.slug]
 const dialog=useRef<HTMLDialogElement>(null)
 const openMap=useRef<(repair:boolean,object?:number,resource?:number)=>void>(null)
 const gather=gatherFor[f.slug],skin=skinFor[f.slug]
 const {choice:oreChoice,selection:skinSelection,changeMix}=useTrailChoice(f.slug,initialSelection,ignoreSkill)
 const {ore,herbs}=oreChoice,mixed=herbs&&ore
 const haul=harvestLoot(f.slug,d,oreChoice,f.loot)
 const skinFirst=!!skin&&(skinMode||!!skin.route)
 const panel=skin&&<SkinPanel base={scope?.farm} choice={oreChoice} {...{f,d,update,hideId,q,skinSelection}} show={(id,resource?:number)=>openMap.current?.(false,id,resource)}/>
 function jump(selector:string){
  const node=dialog.current?.querySelector<HTMLElement>(selector)
  if(!node)return
  node.tabIndex=-1
  node.focus({preventScroll:true})
  node.scrollIntoView({block:'start'})
 }
 const {region,shops:[vendor]}=repairFor(f.slug)
 const {runs}=totals(d)
 const {rate,count,minutes,net}=allRuns(ore||herbs?runs.filter(r=>pairKey(r)===pairKey(oreChoice)):runs,logName(f)),tried=!!d[tryKey(f)]||!!count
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
    {!gather&&!skin?.route&&<button className="farm-photo" aria-haspopup="dialog" type="button" onClick={()=>photo.current?.showModal()}><Camera size={16}/>Скриншот</button>}
    <button onClick={close} aria-label="Закрыть маршрут"><X size={21}/></button>
   </div>
   <div className="farm-jumps" role="group" aria-label="Разделы маршрута">
    <button type="button" onClick={()=>openMap.current?.(false)}><Map size={15}/>Карта</button>
    <button type="button" onClick={()=>jump(skinFirst?'.sk-hunt':'.farm-hunt')}>{skinFirst?'Шкуры':f.type===2?'Сбор':'Мобы'}</button>
    <button type="button" onClick={()=>jump('.class-approach')}>Этапы</button>
    <button type="button" onClick={()=>jump('.farm-dcols section:last-child')}>Добыча</button>
    <button type="button" onClick={()=>openMap.current?.(true)}><Wrench size={15}/>Ремонт</button>
   </div>
   </div>
   {!gather&&!skin?.route&&<dialog className="farm-photo-view" ref={photo} aria-label={'Скриншот · '+f.name}
    onCancel={e=>e.stopPropagation()}
    onClick={e=>{if(e.target===e.currentTarget)photo.current?.close()}}>
    <img src={shotPath(f.slug)} alt={shot.caption}/>
    <div className="farm-photo-caption">
     <div><strong>{shot.caption}</strong>
      <a href={shot.source} className="link" target="_blank" rel="noopener noreferrer">{shot.credit}<ExternalLink size={14}/></a>
     </div>
     <button type="button" aria-label="Закрыть скриншот" onClick={()=>photo.current?.close()}><X size={20}/></button>
    </div>
   </dialog>}
   <div className="farm-banner"><View f={f} d={d} mix={oreChoice}/><div>
    {mixed?<HarvestBadge slug={f.slug}/>:skinFirst?<SkinBadge f={f} d={d}/>:gather?<GatherBadge f={f} d={d} preferred={preferred}/>:plan?<span className={'farm-grade gr'+plan.level}>{stages[plan.level]} · {packCaption(plan.pack)}</span>:<span className="farm-grade gr1">Общая карта</span>}
    <h2>{f.name}</h2><p>{gather||skinFirst?f.zone:f.targets}</p>
   </div></div>
   <div className="farm-detail">
    <RouteIncome f={f} d={d} choice={{...oreChoice,skin:skinMode,hideId,node:preferred,pair}}/>
    <button className="farm-shop-jump" type="button" onClick={()=>openMap.current?.(true)} aria-controls="farm-guide-map">
     <Wrench size={19}/><span><b>Ремонт и продажа</b> <span>{vendor.name} · {vendor.hub}</span></span>
     <small>{region!==f.zone?region+' · ':''}{vendor.at.map(n=>n.toFixed(1).replace('.',',')).join(' / ')}</small>
     <strong>На карте <ChevronRight size={16}/></strong>
    </button>
    {skinFirst?panel:skin?<details className="sk-jump"><summary>Снятие шкур · мобы и материалы</summary>{panel}</details>:null}
    <div className="class-approach">{approach(oreChoice)}</div>
    {!gather&&!!clips[f.slug]?.length&&<p className="fine">Видео показывает местность. Класс и размер группы в ролике могут отличаться.</p>}
    <VideoLinks f={f}/>
    {skinFirst?null:mixed?<HarvestPlan slug={f.slug} choice={oreChoice} focus={skinSelection} base={scope?.farm||'#farm'} d={d} show={(id,resource?:number)=>openMap.current?.(false,id,resource)}/>:gather?<ResourceList f={f} d={d} base={scope?.farm||'#farm'} show={(id,resource?:number)=>openMap.current?.(false,id,resource)}/>:<MobGuide f={f} q={q} shared/>}
    <div id="farm-guide-map"><FarmMap mixed={oreChoice} changeMix={changeMix} f={f} d={d} update={update} skinMode={skinFirst} hideId={hideId} openMap={openMap} preferred={preferred} pair={pair} ignoreSkill={ignoreSkill}/></div>
    <Way f={f}/>
    <p>{mapAccess(f)}</p>
    <div className="farm-toolstrip">
     <button className="trip-track" type="button" onClick={()=>jump('.class-approach')}><Footprints size={16}/>{gather||skin?.route?'К этапам':'К тактике'}</button>
     <Mark {...{f,d,update}} wide/>
     <button className="farm-tried" aria-pressed={tried} disabled={!!count} onClick={()=>update({[tryKey(f)]:!tried})}><Check size={16}/>{count?'Есть в журнале':tried?'Уже пробовал':'Отметить заход'}</button>
    </div>
    <div className="farm-dcols class-loot">
     <section>
      <h3><PackageOpen size={19}/>Что забирать</h3>
      <ul>{haul.map(id=><li key={id}><a target="_blank" rel="noopener" href={detailUrl(id)}>
       <img alt="" width={33} height={33} src={'./gear/'+id+'.png'}/><span>{material[id]}</span>
      </a></li>)}</ul>
      <p>{f.sell}</p>
      {count>0&&<div className="farm-info"><strong>Твой результат · {gold(rate!)} з./ч</strong>Заходов {count} · {minutes} мин · {gold(net)} з. чистыми</div>}
     </section>
    </div>
    <div className="farm-sources"><span>Источники</span>{f.links.filter(([s])=>!/паладин/i.test(s)).map(([text,url])=><a className="link" key={url} href={url} rel="noopener" target="_blank">{text}</a>)}</div>
    <small>{f.pin&&'Координаты приблизительные. С аддоном TomTom вставь метку в чат, когда будешь в этой зоне. '}Добыча зависит от удачи. Часть карт и таблиц основана на данных классической версии.</small>
   </div>
   <div className="farm-dfoot" data-herbs={herbs}>
    <RunClock ore={ore} herbs={herbs} scope={scope} d={d} update={update} route farm={f}/>
    {!timed&&<a className="link" href={journalLink(scope,duoLink(f.slug,ore,herbs))}><BookOpen size={16}/>Внести вручную</a>}
   </div>
  </article>
 </dialog>
}
