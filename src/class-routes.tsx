import {useMarket} from './market-state'
import {ProfitBoard} from './profit-board'
import {MarketBar,MarketPrice,ProfitButton} from './market'
import {estimateIncome,compareEstimate,type PriceOrder} from './market-estimate'
import {pairedSteps} from './paired-steps'
import {pairName,trackedPath,type HarvestChoice,harvestAllows,harvestOrder,harvestIcons,pairKey,pairFlags,pairKind,rankPath} from './harvest'
import {HarvestBadge,HarvestFilters,HarvestPreview,harvestSearch} from './harvest-panel'
import {useEffect,useRef,useState} from 'react'
import {Layers,Play,Clapperboard,Trophy,BookOpen,Check,Compass,ExternalLink,Map,MapPin,RotateCcw,Search,Star,ChevronDown,X,Flag,AlertTriangle} from 'lucide-react'
import {gold,totals,type Props} from './game'
import type {LogProfile} from './run-data'
import {farms,packFarms,results,types,stages,farmBySlug,farmByTimer,favKey,material,type Place} from './farm-data'
import {clips,clipUrl,clipLabel,largePulls} from './farm-videos'
import {itineraries} from './trails'
import {MobPreview} from './farm-mob-guide'
import {gatherFor,gatherKind,gatherName,gatherSlugs} from './gather-data'
import {coverage,preferredNode} from './gather-path'
import {skinFor,skinDefaults,skinAllows,skinOrder,skinPath,readSkinPath} from './skinning'
import {SkinFilters,SkinBadge,SkinPreview,skinIcons} from './skinning-panel'
import {GatherFilters,GatherSwitch,GatherBadge,GatherPreview,allows,gDefaults} from './gather'
import {Details,Mark,View} from './farms'
import {classFarms} from './class-places'
import {classItems} from './class-items'
import {hasKey,outfit} from './class-tools'
import {bios,classLink,classEvidence,packCaption,gearIcon,slotLabel,matchesWords,wordsFor,type Hero,type ClassBuild,type ClassFarm} from './class-model'
import {buildFor,fitsPlan,forSpec,routeStage,dungeonMap,kitFor} from './class-guide'

type ClassProps=Props&{hero:Hero,build:ClassBuild}
export function SearchField({value,change,label}:{value:string,change:(s:string)=>void,label:string}){
 return <label className="cs-search"><Search size={17}/><input aria-label={label} placeholder={label} type="search" value={value}
  onChange={e=>change(e.target.value)}/>{value&&<button type="button" aria-label="Очистить поиск" onClick={()=>change('')}><X size={15}/></button>}</label>
}
function Drops({hero,build,f,d}:Omit<ClassProps,'update'>&{f:Place}){
 const options=outfit(d,kitFor(hero,build.id),classItems).flatMap(r=>r.options
  .filter(id=>dungeonMap(classItems[id])===f.slug).map(id=>({id,slot:r.slot,selected:r.id===id,item:classItems[id]})))
 if(!options.length)return null
 return <details className="cs-drops">
  <summary>Вещи в этом подземелье для «{build.name}» · {options.length}</summary>
  <p>Проверь источник. Некоторые боссы находятся за пределами короткого маршрута, для них может понадобиться группа.</p>
  {options.sort((a,b)=>Number(b.selected)-Number(a.selected)).map(({id,slot,item,selected})=>
   <a href={classLink(hero,build.id,'gear',slot+'~'+id)} key={id}>
    <img alt="" src={gearIcon(item)} width={36} height={36}/>
    <span><b className={'cs-item-name quality-'+item.quality}>{item.name}</b>
    <small>{slotLabel(hero,slot)} · {selected?'В комплекте':'Замена'} · {item.source.split(' · ').slice(1).join(' · ')}</small></span>
    {!!d[hasKey(id)]&&<Check size={18} className="success" aria-label="Получено"/>}
   </a>)}
 </details>
}
function Approach({d,update,hero,build,f,p,choice}:{f:Place,p?:ClassFarm,choice?:HarvestChoice}&ClassProps){
 const g=gatherFor[f.slug]
 const skins=skinFor[f.slug]?.route
 const pair=pairName(choice||{})
 const steps=pairedSteps(f,d,choice)??(g||skins?f.steps:p?.steps||itineraries[f.slug].flatMap(m=>m.stops.map(t=>t.name)))
 const mark=(j:number)=>routeStage(trackedPath(f.slug,choice)+(g?'-gather':skins?'-skin':p?'':'-map'),j)
 const done=steps.filter((_,i)=>d[mark(i)]).length
 const use=p&&buildFor(hero,p.build)
 const fits=p&&fitsPlan(p,build.id)
 return <section className="cs-approach">
  <div className="cs-approach-head"><span>{bios[hero].name} · {pair||(skins?'Снятие шкур':g?gatherName(g.kind):use?.name||'Атлас')}</span>
   {p&&<a href={p.source} target="_blank" rel="noopener noreferrer" title={p.sourceTitle}>{classEvidence[p.evidence]}<ExternalLink size={14}/></a>}</div>
  <h3>{pair?'Ориентиры и сбор':skins?'Круг по точкам':g?'Круг сбора':p?.title||'Путь по карте'}</h3>
  {g||skins?<p>{f.access}</p>:p&&use?<div className="cs-approach-spec">
   <strong>{packCaption(p.pack)}</strong>
   <span>{!fits?'Совет для другого билда. ':build.id!==p.build?'Подходит и для твоей сборки. ':''}
    <a className="link" href={classLink(hero,p.build,'build')}>Билд · {use.name}</a>
   </span>
  </div>:skinFor[f.slug]?<p>В разделе «Снятие шкур» выбери зверя и нажми «На карте». Там же можно переключить вид зверей и свериться с маршрутом.</p>:<p>Проверь первую цель поодиночке. Расстановка и добыча могут отличаться в ВоВ Форевер.</p>}
  {p&&!fits&&<a className="cs-switch-plan" href={classLink(hero,p.build,'farm',f.slug)}>Открыть маршрут за «{use?.name}»</a>}
  <div className="cs-checklist">{steps.map((s,i)=><label key={i}>
    <input type="checkbox" checked={!!d[mark(i)]} onChange={()=>update({[mark(i)]:d[mark(i)]?null:true})}/>
    <span>{s}</span></label>)}</div>
  <div className="cs-tally"><span>Пройдено {done} из {steps.length}</span>
   <button type="button" disabled={!done} onClick={()=>update(Object.fromEntries(steps.map((_,j)=>[mark(j),null])))}><RotateCcw size={14}/>Новый круг</button></div>
  {(p||g)&&<div className="cs-risk"><AlertTriangle size={17}/><span>{g?f.risk:p?.risk}</span></div>}
  <Drops {...{hero,build,f,d}}/>
 </section>
}

type Mode='class'|'spec'|'atlas'|'fav'|'fresh'|'herbs'|'mining'|'skinning'|'mix'
type Feature=''|'packs'|'video'|'shorts'
const empty={...gDefaults,...skinDefaults,mode:'class' as Mode,kind:-1,level:-1,q:'',rank:false,profit:0 as PriceOrder,feature:'' as Feature}
const extraFilters=[['packs','Большие паки',Layers],['video','С видео',Play],['shorts','Шортсы',Clapperboard]] as const
function sectionFor(focus:string):{mode:Mode,feature:Feature}&Partial<typeof empty>{
 const shared=readSkinPath(focus)
 if(shared)return {mode:shared.choice.herbs&&shared.choice.ore?'mix':'skinning',feature:shared.media,...shared.choice}
 const [category,format]=focus.split('-')
 const mode:Mode=category==='herbs'||category==='mining'||category==='fresh'||category==='spec'||category==='fav'||category==='atlas'?category:
  extraFilters.some(([k])=>k===category)?'atlas':'class'
 const feature=extraFilters.find(([k])=>k===(format||category))?.[0]??''
 return {mode,feature}
}
function chapterFor(slug:string,feature:Feature){
 const group=clips[slug]
 return feature==='shorts'?group?.find(c=>c.short):group?.[0]
}
function matchesFeature(slug:string,feature:Feature){
 if(!feature)return true
 return feature==='packs'?!!largePulls[slug]:!!chapterFor(slug,feature)
}
export function ClassRoutes({d,update,hero,build,focus,scope}:ClassProps&{focus:string,scope:LogProfile}){
 const shared=readSkinPath(focus)
 const slug=shared?.place||focus
 const [filters,set]=useState(()=>({...empty,...sectionFor(focus)}))
 const {mode,kind,level,q,rank,feature}=filters
 const gather=gatherKind(mode),skin=mode==='skinning',mix=mode==='mix',catalog=skin||mix
 useEffect(()=>{
  if(shared||!farmBySlug(focus))set(x=>{
   const next=sectionFor(focus)
   return next.mode===x.mode&&(!shared||pairKey(shared.choice)===pairKey(x))?{...x,...next}:{...empty,...next}
  })
 },[focus])
 function choose(next:Partial<typeof empty>){
  set(x=>({...x,...next}))
  const category=next.mode??mode,format=next.feature??feature
  const key=category==='skinning'||category==='mix'?skinPath({...filters,...next},format):category==='class'&&!format?'':category+(format?'-'+format:'')
  const url=scope.farm+(key?'/'+key:'')
  if(window.location.hash!==url){
   window.history.replaceState(window.history.state,'',url)
   window.dispatchEvent(new Event('hashchange'))
  }
 }
 const plans=forSpec(hero,build.id)
 const matches=plans.filter(p=>fitsPlan(p,build.id))
 const current=farmByTimer(d)
 const {runs}=totals(d)
 const chosen=farmBySlug(slug)
 const selection=skinPath(filters,feature)
 const map=useRef(false),inside=useRef(false)
 useEffect(()=>{if(!chosen){map.current=false;inside.current=false}},[chosen])
 function close(){
  if(inside.current)window.history.back()
  else if(shared)window.location.replace(scope.farm+'/'+skinPath(shared.choice,shared.media))
  else window.location.replace(scope.farm+(chosen&&skinFor[chosen.slug]?'/'+(skin?selection:'skinning'):chosen&&gatherFor[chosen.slug]?'/'+gatherSlugs[gatherFor[chosen.slug].kind]:''))
 }
 const fav=farms.filter(f=>d[favKey(f)]).length
 const words=wordsFor(q)
 const filter={kind:mix?2:skin?12:gather||kind,level:-1,goal:-1,q,rank:false,untested:false}
 const measured=catalog&&(filters.ore||filters.herbs)?runs.filter(r=>pairKey(r)===pairKey(filters)):runs
 const {market,adjustments}=useMarket()
 const sortProfit=(profit:PriceOrder)=>set(x=>({...x,profit,rank:false,bySkill:false}))
 const costChoice=(slug:string)=>catalog?{...filters,skin}:{node:preferredNode(slug,gather?filters.node:0,q),pair:!!gather&&filters.pair,ignoreSkill:filters.ignoreSkill}
 const named=new Set(results(d,measured,filter).map(it=>it.f.slug))
 const list=results(d,measured,{...filter,q:''}).map(r=>{
  const plan=classFarms[hero].find(p=>p.slug===r.f.slug)
  return {...r,plan,match:plan&&fitsPlan(plan,build.id),order:mix?harvestOrder(r.f.slug,d,filters):skin?skinOrder(r.f,d,filters):gather?gatherFor[r.f.slug].skill:plan?plans.indexOf(plan):999}
 }).filter(r=>(mode==='class'?!!r.plan:mode==='spec'?r.match:mode==='fav'?r.fav:mode==='fresh'?packFarms.includes(r.f.slug):true)
  &&(!mix||harvestAllows(r.f.slug,d,filters))&&(!gather||allows(r.f,d,filters))&&(!skin||skinAllows(r.f,d,filters))
  &&matchesFeature(r.f.slug,feature)
  &&(level<0||(catalog?r.f.level:r.plan?.level??r.f.level)===level)
  &&(catalog&&filters.herbs?harvestSearch(r.f,d,filters,q):named.has(r.f.slug)||r.plan&&matchesWords(words,[r.plan.title,buildFor(hero,r.plan.build)?.name,r.plan.pack,r.f.name,r.f.zone,...r.plan.steps])))
  .map(r=>({...r,estimate:estimateIncome(r.f,d,market,costChoice(r.f.slug),adjustments)}))
  .sort((a,b)=>compareEstimate(a.estimate,b.estimate,filters.profit)||(rank?(b.stats.rate??-Infinity)-(a.stats.rate??-Infinity):gather&&filters.node?coverage(b.f.slug,filters.node).near-coverage(a.f.slug,filters.node).near:0)||a.order-b.order)
 const tabs:[Mode,string,number][]=[['class','Для класса',plans.length],['spec','Для билда',matches.length],['fresh','Новые',packFarms.length],['fav','Избранное',fav],['atlas','Весь атлас',farms.length]]
 const tried=list.filter(i=>i.tried).length
 const entry=(event:React.MouseEvent,useMap=false)=>{
  if(!event.ctrlKey&&!event.metaKey&&!event.shiftKey){map.current=useMap;inside.current=true}
 }
 if(focus==='profit')return <ProfitBoard d={d} base={scope.farm} enter={e=>entry(e,true)}/>
 return <div className="cs-routes">
  <div className="cs-block-title"><h2>Соло-фарм</h2><div className="rn-links"><a className="link" href={scope.journal+'/'+rankPath(catalog?filters:{})}><Trophy size={16}/>Рейтинг мест</a><a className="link" href={scope.journal}><BookOpen size={16}/>Журнал заходов</a></div></div>
  <GatherSwitch base={scope.farm} active={catalog?pairKind(filters):gather} select={k=>choose({...empty,...pairFlags(k),mode:k===14?'mix':k>=12?'skinning':k===10?'herbs':'mining'})}/>
  {mix?<HarvestFilters d={d} update={update} base={scope.farm} focus={selection} choice={filters} change={v=>choose({...v,...(v.bySkill?{rank:false,profit:0}:{})})}/>:skin?<SkinFilters d={d} update={update} base={scope.farm} focus={selection} choice={filters} change={v=>choose({...v,...(v.bySkill?{rank:false,profit:0}:v.bigOnly?{rank:false}:{})})}/>:gather?<GatherFilters k={gather} d={d} update={update} choice={filters} change={v=>set(x=>({...x,...v}))}/>:<p className="cs-note">{mode==='fresh'?'В подборке 12 лагерей, 2 места для снятия шкур, 5 рыболовных маршрутов и 5 вариантов в подземельях. Оба маршрута в Глубинах рассчитаны на разбойников. ':mode==='atlas'?'В атласе собраны места для всех классов. ':'Сначала идут места для «'+build.name+'». '}
   {feature==='shorts'?'Нажми на красную метку, чтобы открыть короткий ролик на YouTube.':feature==='video'?'Метка на картинке открывает видео. Внутри карточки собраны главы и авторы.':feature==='packs'?'Начни с указанной группы. Объединяй соседние, когда хватает здоровья и маны.':'Размер первой группы ориентировочный. Золото в час оценено по аукциону. Нажми на сумму, чтобы увидеть расчёт.'}</p>}
  <div className="cs-rfilters">
   <div className="cs-route-choices">
   <div className="cs-chips" role="group" aria-label="Подборки мест">{tabs.map(([k,label,n])=>
    <button aria-pressed={mode===k} key={k} onClick={()=>choose(gather||catalog?{...empty,mode:k}:{mode:k})}>
     {k==='fav'&&<Star size={15}/>}{label} <small>{n}</small></button>)}</div>
    <div className="cs-chips cs-route-media" role="group" aria-label="Особенности маршрута">
     {extraFilters.filter(([k])=>skin?k!=='packs':!(gather||mix)||k==='video').map(([k,label,Icon])=><button type="button" aria-pressed={feature===k} onClick={()=>choose({feature:feature===k?'':k})} key={k}><Icon size={15}/>{label}</button>)}
    </div>
   </div>
   <div className="cs-filterbar">
    <SearchField value={q} label={mix?'Зона, трава, руда или торговец':skin?filters.herbs?'Зона, зверь, кожа или трава':filters.ore?'Зона, зверь, кожа или руда':'Зона, зверь, кожа или торговец':gather?'Зона, ресурс или торговец':'Место, моб, добыча или НПС'} change={v=>set(x=>({...x,q:v}))}/>
    {!gather&&!catalog&&<label className="cs-select"><select aria-label="Тип места" value={kind} onChange={e=>{const k=+e.target.value;choose({kind:k,...(k===2?{mode:'atlas',feature:''}:{})})}}>
     <option value={-1}>Все места</option>{types.map((s,i)=><option value={i} key={i}>{s}</option>)}</select><ChevronDown size={16}/></label>}
    <label className="cs-select"><select aria-label="Сложность" value={level} onChange={e=>{const n=+e.target.value;if(catalog)choose({level:n});else set(x=>({...x,level:n}))}}>
     <option value={-1}>Любая сложность</option>{stages.map((s,i)=><option value={i} key={i}>{s}</option>)}</select><ChevronDown size={16}/></label>
    <ProfitButton order={filters.profit} change={sortProfit}/>
   </div>
  </div>
  <MarketBar compare={scope.farm+'/profit'} order={filters.profit} change={sortProfit} rank={rank} onRank={()=>set(x=>({...x,profit:0,rank:!x.rank,bySkill:false}))}/>
  <div className="cs-results" role="status"><span>Найдено {list.length} · Опробовано {tried}</span>{(kind>=0||level>=0||feature||q||rank||filters.profit!==0||mode!=='class')&&<button className="link" onClick={()=>choose(gather||catalog?{...empty,mode,ore:catalog&&filters.ore,herbs:catalog&&filters.herbs,ignoreSkill:true}:empty)}>Сбросить фильтры</button>}</div>
  {!list.length?<div className="cs-empty"><Compass size={23}/><b>{mode==='fav'&&!fav?'Отмечай места звёздочкой на карточке':'Подходящих мест в подборке нет'}</b>
   {gather||catalog?<button className="link" onClick={()=>choose({...empty,mode,ore:catalog&&filters.ore,herbs:catalog&&filters.herbs,ignoreSkill:true})}>Показать все маршруты профессии</button>:mode==='atlas'?<button className="link" onClick={()=>choose({...empty,mode:'atlas'})}>Показать весь атлас</button>:
    <button className="link" onClick={()=>choose({...empty,mode:'atlas',q,feature})}>Поискать во всём атласе</button>}</div>:
  <div className="farm-grid">{list.map(({f,stats,tried,plan,match,estimate})=>{
   const href=scope.farm+'/'+(catalog?selection+'~':'')+f.slug
   const chapter=chapterFor(f.slug,feature)
   const skinCard=skin||!!skinFor[f.slug]?.route,hideId=skin?filters.hideId:0
   return <article className="farm-card panel" key={f.slug}>
    <a className="farm-open" href={href} onClick={e=>entry(e)} aria-label={'Маршрут · '+f.name}>
     <div className="farm-banner"><View f={f} d={d} mix={catalog?filters:undefined}/><div>
      {mix?<HarvestBadge slug={f.slug}/>:skinCard?<SkinBadge {...{f,d}}/>:gatherFor[f.slug]?<GatherBadge f={f} d={d} preferred={preferredNode(f.slug,gather?filters.node:0,q)}/>:plan?<span className={'farm-grade gr'+plan.level}>{stages[plan.level]}</span>:<span className="farm-grade">Общая карта</span>}
      <h2>{f.name}</h2></div></div>
     <div className="farm-body">
      <small><MapPin size={14}/>{f.zone} · {['Данж','Мир','Профессия'][f.type]}</small>
      {mix?<HarvestPreview slug={f.slug} d={d} choice={filters}/>:skinCard?<SkinPreview {...{f,d,hideId,q}} choice={skin?filters:undefined}/>:gatherFor[f.slug]?<GatherPreview f={f} d={d} pair={!!gather&&filters.pair} ignoreSkill={filters.ignoreSkill} preferred={preferredNode(f.slug,gather?filters.node:0,q)}/>:<>
      {plan?<div className={'cs-pack'+(match?' fits':'')}>
       <b>{match?build.name:buildFor(hero,plan.build)?.name}</b><span>{packCaption(plan.pack)}</span></div>:<span className="cs-other">Без классовой тактики</span>}
      <p>{plan?.title||f.targets}</p>
      <MobPreview f={f} q={q}/></>}
      <div className="farm-loot">{(mix?harvestIcons(f.slug,d,filters):skinCard?skinIcons(f,hideId,q,d,skin?filters:undefined):gatherFor[f.slug]?f.loot.slice(0,5):f.loot).map(id=><img key={id} src={'./gear/'+id+'.png'} loading="lazy" width={32} height={32} title={material[id]} alt={material[id]}/>)}
       <span>{stats.rate!==null?<b className={stats.rate<0?'negative':'success'}>Факт · {gold(stats.rate)} з./ч</b>:tried?<b className="success"><Check size={14}/> Пробовал</b>:null}</span>
      </div>
     </div>
    </a>
    <MarketPrice value={estimate} d={d}/>
    {chapter&&<a className="farm-watch" href={clipUrl(chapter)} target="_blank" rel="noopener noreferrer"
     aria-label={(chapter.short?'Шортс':'Видео')+' · '+f.name+' · '+chapter.topic} title={chapter.topic+' · '+chapter.author}>
     <Play size={13} fill="currentColor"/>{clipLabel(chapter)}
    </a>}
    <Mark {...{f,d,update}}/>
    <div className="farm-bottom"><a className="link" href={href} onClick={e=>entry(e,true)}><Map size={16}/>Карта и путь</a>
     {current?.id===f.id&&d.timed?<a className="link" href={scope.journal}>Записать доход</a>:
      <a className="farm-log" href={href} onClick={e=>entry(e)}><Flag size={14}/>{current?.id===f.id?'Продолжить':'Этапы захода'}</a>}
    </div>
   </article>
  })}</div>}
  {chosen&&<Details key={chosen.slug+(shared?pairKey(shared.choice):'')} skinMode={skin} skinSelection={shared?skinPath(shared.choice,shared.media):catalog?selection:undefined} hideId={skin?filters.hideId:0} pair={!!gather&&filters.pair} ignoreSkill={filters.ignoreSkill} {...{d,update,close,q,scope}} f={chosen} preferred={preferredNode(chosen.slug,gather?filters.node:0,q)} showMap={map.current}
   plan={plans.find(p=>p.slug===chosen.slug)} approach={choice=><Approach choice={choice} {...{hero,build,d,update}} p={plans.find(p=>p.slug===chosen.slug)} f={chosen}/>}/>}
 </div>
}
