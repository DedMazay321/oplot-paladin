import {useEffect,useState} from 'react'
import {Check,ChevronDown,ChevronRight,Copy,ExternalLink,Leaf,MapPin,Pickaxe,Share2} from 'lucide-react'
import type {Data,Props} from './game'
import type {Place} from './farm-data'
import {repairFor} from './farm-repair'
import {itineraries} from './trails'
import {gatherFor,gatherSourceFor,gatherKey,type GatherNode} from './gather-data'
import {SkillPicker} from './gather'
import {skinNames} from './skin-data'
import {skinFor,skinPath,readSkinPath,skinRewards,skinHas,skinLarge,skinSkill,skinNeed,fullSkill,type SkinChoice} from './skinning'
import {siteWord,atText,knownDuo,type OreFilter,type Deposit} from './duo'
import {herbSites,oreSites} from './harvest-data'
import {harvestNotes} from './harvest-notes'
import {herbMenu,metalMenu,herbsAlong,metalsAlong,objects,siteTypes,plantPairs,hidePairs,wildRoute,harvestRoute,herbSkill,pairMatches,type HarvestChoice} from './harvest'

// Keep the map, loot, stage checklist and copied link on the same local selection.
// The character's profession levels never leave the profile.
export function useTrailChoice(slug:string,section?:string,ignoreSkill=false){
 const route=readSkinPath(section||''),initial=route?.choice
 const herbs=!!initial?.herbs&&(initial.ore?harvestRoute(slug):wildRoute(slug))
 const ore=!!initial?.ore&&(herbs||knownDuo(slug))
 const key=slug+'~'+section+'~'+ignoreSkill
 type Patch=Partial<Pick<OreFilter,'plant'|'vein'|'ignoreSkill'>>
 const [local,set]=useState<{key:string,patch:Patch}>()
 const changeMix=(patch:Patch)=>set(old=>({key,patch:{...old?.key===key?old.patch:{},...patch}}))
 const choice={ore,herbs,plant:initial?.plant||0,vein:initial?.vein||0,ignoreSkill:!!initial?.ignoreSkill||ignoreSkill,...local?.key===key?local.patch:{}}
 const selection=route&&(herbs||ore)?skinPath({...route.choice,...choice},route.media):section
 return {choice,selection,changeMix}
}

const pic=(id:number)=>'./gear/'+id+'.png'
const ext={target:'_blank',rel:'noopener noreferrer'}
const soloBase='#classes/paladin/solo/farm'
export function ShareRoute({base,focus,place=false}:{base?:string,focus:string,place?:boolean}){
 const [sent,setSent]=useState(false)
 useEffect(()=>{setSent(false)},[focus,base])
 useEffect(()=>{
  if(!sent)return
  const stop=window.setTimeout(()=>setSent(false),2600)
  return ()=>window.clearTimeout(stop)
 },[sent])
 const url='https://dedmazay321.github.io/oplot-paladin/'+(base||soloBase)+'/'+focus
 const label=place?'Ссылка на маршрут':'Ссылка на подборку'
 async function copy(){
  try{await navigator.clipboard.writeText(url);setSent(true)}
  catch{window.prompt('Скопируй ссылку на общую версию «Оплота»',url)}
 }
 return <button type="button" className="link sk-share" onClick={()=>void copy()} title="Откроется общая версия. Личные отметки, навык и журнал остаются у тебя.">
  {sent?<Check size={15}/>:<Share2 size={15}/>}<span aria-live="polite">{sent?'Ссылка скопирована':label}</span>
 </button>
}

export function harvestSearch(f:Place,d:Data,c:SkinChoice,q:string){
 if(!q.trim())return true
 const skin=skinFor[f.slug]
 const mobs=skin?[...skinRewards(skin).map(id=>skinNames[id]),...skin.mobs.map(m=>m.name),skinLarge(skin)?'большие паки':'']:[]
 const shops=repairFor(f.slug).shops.flatMap(x=>[x.name,x.hub])
 return pairMatches(f.slug,d,c,q,f.zone+' '+f.name,[...mobs,...shops].join(' '))
}

type FilterProps={choice:SkinChoice,change:(x:Partial<SkinChoice>)=>void,base?:string,focus?:string}&Props
const hides=Object.keys(herbSites).filter(wildRoute)
const mixes=Object.keys(oreSites)
// Recount the other resource as the user selects a material or enters a skill.
// Count routes, not pins, so a busy region cannot inflate the menu.
function opportunities(d:Data,c:SkinChoice,leaf:boolean){
 const counts=new Map<number,number>()
 const n=c.ignoreSkill?0:skinSkill(d)
 for(const slug of c.ore?mixes:hides){
  if(!c.ore){
   const s=skinFor[slug]
   if(c.bigOnly&&!skinLarge(s)||n&&c.wholePack&&fullSkill(s)>n||!s.mobs.some(m=>skinHas(m,c.hideId)&&(!n||skinNeed(m.lo)<=n)))continue
  }else if(!((leaf?metalsAlong:herbsAlong)(slug,d,c)).length)continue
  const sites=(leaf?herbSites:oreSites)[slug]
  for(const id of new Set(sites.flatMap(([,a])=>a.map(v=>v[0]))))counts.set(id,(counts.get(id)||0)+1)
 }
 return counts
}
function ResourceField({d,update,choice,change,leaf}:FilterProps&{leaf:boolean}){
 const k=leaf?10:11,n=choice.ignoreSkill?0:Number(d[gatherKey(k)]||0)
 const menu=leaf?herbMenu:metalMenu,id=leaf?choice.plant:choice.vein
 const current=objects[id],Icon=leaf?Leaf:Pickaxe
 const counts=opportunities(d,choice,leaf)
 const valid=(i:GatherNode)=>counts.has(i.objectId)&&(!n||i.skill<=n)
 const inactive=menu.filter(i=>!valid(i))
 const option=(i:GatherNode)=><option key={i.objectId} value={i.objectId}>{i.name} · от {i.skill}{!counts.has(i.objectId)?' · нет сочетаний':n&&i.skill>n?' · мало навыка':''}</option>
 return <div className={'gh-fields hf-choice gh-'+k}>
  <SkillPicker {...{k,d}} paired update={patch=>{change({ignoreSkill:false});update(patch)}}/>
  <label className="gh-target">
   {current?<img src={pic(current.itemId)} alt="" width={24} height={24}/>:<Icon size={17}/>}
   <select aria-label={leaf?'Вид травы':'Вид рудной жилы'} value={id} onChange={e=>change(leaf?{plant:+e.target.value}:{vein:+e.target.value})}>
    <option value={0}>{leaf?'Все виды трав':'Все виды руды'}</option>
    {menu.filter(valid).map(option)}
    {!!inactive.length&&<optgroup label="При других условиях">{inactive.map(option)}</optgroup>}
   </select><ChevronDown size={16}/>
  </label>
 </div>
}
export function HarvestFields(props:FilterProps){
 const {d,choice:c,change}=props
 const n=c.ignoreSkill?0:herbSkill(d),m=c.ignoreSkill?0:Number(d[gatherKey(11)]||0)
 const a=objects[c.plant],b=objects[c.vein]
 const blocked=n&&a?.skill>n?a:m&&b?.skill>m?b:undefined
 const reset=()=>change({plant:0,vein:0,hideId:0,bigOnly:false})
 return <div className={'duo-fields hf-fields gh-'+(c.ore?14:15)}>
  <div className="duo-quick" role="group" aria-label="Сочетания с травами">
   <strong>{c.ore?'Быстрый выбор':'Паки от 5 целей'}</strong>
   {(c.ore?plantPairs:hidePairs).map(([plant,id,name])=>{
    const active=c.plant===plant&&(c.ore?c.vein===id:c.bigOnly&&c.hideId===id)
    const second=c.ore?objects[id]:undefined
    return <button type="button" aria-pressed={active} key={plant} title={objects[plant].name+' · от '+objects[plant].skill+' + '+(second?second.name+' · от '+second.skill:skinNames[id])}
      onClick={()=>active?reset():change({plant,vein:c.ore?id:0,hideId:c.ore?0:id,bigOnly:!c.ore,bySkill:false})}>
     <span><img src={pic(objects[plant].itemId)} width={24} height={24} alt=""/><img src={pic(second?.itemId||id)} width={24} height={24} alt=""/></span>{name}
    </button>
   })}
  </div>
  <div className="hf-tools">
   <ResourceField {...props} leaf/>
   {c.ore&&<ResourceField {...props} leaf={false}/>}
  </div>
  {blocked&&<div className="sk-warn" role="status">Для «{blocked.name}» нужен навык {blocked.skill}. Не хватает {blocked.skill-(blocked===a?n:m)}.</div>}
  <div className="hf-help">
   <p>{c.ore?'Зелёные листки обозначают травы, розовые ромбы — жилы. Возьми кирку.':'Возьми нож для снятия шкур. Сначала зачисти группу и сними шкуры, затем проверь зелёные листки рядом с тропой.'}</p>
   <div>{c.ore&&<button type="button" className="gh-toggle" aria-pressed={c.bySkill} onClick={()=>change({bySkill:!c.bySkill})}>По навыку</button>}
    {(!!herbSkill(d)||c.ore&&!!d[gatherKey(11)]||!c.ore&&!!skinSkill(d))&&<button type="button" className="gh-toggle" aria-pressed={c.ignoreSkill} onClick={()=>change({ignoreSkill:!c.ignoreSkill})}>{c.ignoreSkill?'Учитывать навыки':'Любой навык'}</button>}
    {c.ore&&props.focus&&<ShareRoute base={props.base} focus={props.focus}/>}
   </div>
  </div>
  {c.ore&&<details className="gh-learn"><summary>Как выбрать круг и читать карту</summary>
   <p>Введи навыки от 1 до 300 или оставь поля пустыми. На каждом круге есть места обоих типов. Вначале показаны маршруты с ценными ресурсами высокого уровня и участками, где можно собирать и травы, и руду. Для прокачки выбери «По навыку».</p>
   <p>Двигайся по золотой линии. На карте можно скрыть слой или выбрать точку и скопировать метку для TomTom. На мини-карте у скал проверь «Поиск минералов», на открытых участках — «Поиск трав».</p>
   <p>Мы взяли отметки не дальше 2% высоты карты от линии пути. В одном месте могут появляться разные ресурсы. Часть отметок находится на другом ярусе. Количество точек не гарантирует добычу.</p>
  </details>}
 </div>
}

export function HarvestFilters(props:FilterProps){
 return <section className="gh-filters gh-14 panel" aria-label="Подбор трав и руды"><HarvestFields {...props}/></section>
}
type Preview={slug:string,d:Data,choice:HarvestChoice}
const label=(items:GatherNode[],leaf:boolean)=>{
 const names=[...new Set(items.map(v=>leaf?v.name:v.item))]
 return names.slice(0,2).join(' · ')+(names.length>2?' +'+(names.length-2):'')
}
export function PlantPreview({slug,d,choice}:Preview){
 const plants=herbsAlong(slug,d,choice),items=siteTypes(plants)
 if(!items.length)return null
 return <div className="duo-preview hf-preview">
  <strong><Leaf size={14}/>{siteWord(plants.length)} · от {Math.min(...items.map(i=>i.skill))}</strong>
  <span>{label(items,true)}</span>
 </div>
}
export function HarvestPreview({slug,d,choice}:Preview){
 const ore=metalsAlong(slug,d,choice),items=siteTypes(ore)
 return <div className="sk-preview hf-preview-box">
  <PlantPreview {...{slug,d,choice}}/>
  {items.length>0&&<div className="duo-preview">
   <strong><Pickaxe size={14}/>{siteWord(ore.length)} · от {Math.min(...items.map(i=>i.skill))}</strong>
   <span>{label(items,false)}</span>
  </div>}
 </div>
}
export function HarvestBadge({slug}:Pick<Preview,'slug'>){
 return <span className="farm-grade gh-badge gh-14">{gatherFor[slug]?.kind===10?'От полян к жилам':'От жил к травам'}</span>
}

function TypeList({pins,show,leaf}:{pins:Deposit[],show:(id:number,resource?:number)=>void,leaf:boolean}){
 const items=siteTypes(pins)
 if(!items.length)return null
 return <div className={'hf-types'+(leaf?' hf-leaf':'')}>
  {items.map(i=>{
   const spots=pins.filter(p=>p.types.includes(i.objectId))
   return <div key={i.objectId}>
    <button type="button" onClick={()=>show(-1-spots[0].index,i.objectId)} title="Показать первую точку на карте" aria-label={'На карте · '+i.name}>
     <img src={pic(i.itemId)} width={30} height={30} alt=""/>
     <span>{i.name}<small>Навык {i.skill} · {siteWord(spots.length)}</small></span><MapPin size={15}/>
    </button>
    <a className="link" {...ext} title="Открыть в базе" aria-label={'Справка · '+i.name} href={'https://www.wowhead.com/forever/ru/object='+i.objectId}><ExternalLink size={14}/></a>
   </div>
  })}
 </div>
}
function CopyTrail({slug}:{slug:string}){
 const [status,set]=useState(false)
 const t=itineraries[slug][0],map=gatherFor[slug].map
 useEffect(()=>{if(status){const id=window.setTimeout(()=>set(false),2300);return ()=>window.clearTimeout(id)}},[status])
 async function copy(){
  const path=t.stops.map((s,i)=>'/way #'+map+' '+s.at.join(' ')+' '+(i+1)+' '+s.name).join('\n')
  try{await navigator.clipboard.writeText(path);set(true)}catch{window.prompt('Скопируй метки TomTom',path)}
 }
 return <button type="button" className="link" onClick={()=>void copy()}><Copy size={15}/>{status?'Скопировано':'Все ориентиры TomTom'}</button>
}
export function HarvestPlan({slug,d,choice,show,base,hideId=0,focus}:Preview&{show:(id:number,resource?:number)=>void,base:string,hideId?:number,focus?:string}){
 const both=harvestRoute(slug)
 if(!both&&!wildRoute(slug))return null
 const single=base+'/'+(both?slug:'skinning'+(hideId?'-'+hideId:'')+'~'+slug)
 if(!choice.herbs)return <a className="duo-jump hf-jump" href={base+'/'+(both?'herbs-ore':'skinning-herbs'+(hideId?'-'+hideId:''))+'~'+slug}><Leaf size={16}/>{both?'Травы и руда на одном круге':'Добавить травы на маршрут'}<ChevronRight size={16}/></a>
 const h=herbsAlong(slug,d,choice),o=both?metalsAlong(slug,d,choice):[]
 const t=itineraries[slug][both?0:1]
 const all=[...h,...o],items=siteTypes(all)
 const src=new Set(items.map(i=>gatherSourceFor(i.objectId)))
 return <section className={'duo-plan hf-plan gh-15'+(both?' farm-hunt':'')} aria-label={both?'Травы и руда по пути':'Травы по пути'}>
  <header><h4><Leaf size={17}/>Травы · {siteWord(h.length)}{both&&<><Pickaxe size={17}/>Руда · {siteWord(o.length)}</>}</h4>
   <a className="link" href={single}>{both?'Обычный круг':'Только шкуры'}</a></header>
  <p>{harvestNotes[slug]}</p>
  {(!h.length||both&&!o.length)&&<p className="sk-warn">Часть ресурсов скрыта. В фильтрах карты можно показать все виды или снять ограничение навыка.</p>}
  {both&&<div className="hf-links"><CopyTrail slug={slug}/>{focus&&<ShareRoute base={base} focus={focus+'~'+slug} place/>}</div>}
  <div className="hf-stages">
   {t.stops.map((s,i)=>{
    const a=h.filter(v=>v.stage===i),b=o.filter(v=>v.stage===i)
    if(!a.length&&!b.length)return null
    return <div key={i}><span><b>{i+1}{both?' → '+((i+1)%t.stops.length+1):''}</b>{s.name}</span>
     {[a,b].map((v,j)=>v.length?<button key={j} className={j?'hf-pink':''} type="button" title={objects[v[0].types[0]].name+' · '+atText(v[0])} onClick={()=>show(-1-v[0].index)} aria-label={(j?'Руда':'Травы')+' на карте · '+s.name}>
      {j?<Pickaxe size={14}/>:<Leaf size={14}/>}{v.length}<MapPin size={13}/>
     </button>:both?<span key={j} className="hf-skip">—</span>:null)}
    </div>
   })}
  </div>
  <small>Нажми на число точек, чтобы приблизить первую. {both?'Стрелка соединяет номера соседних ориентиров.':'Цифра слева обозначает ближайшую группу зверей.'} Пунктир показывает направление от тропы. На склонах сверяйся с мини-картой.</small>
  <details className="hf-items" open={!both}><summary>Виды ресурсов и навыки · {items.length}</summary>
   <TypeList pins={h} leaf show={show}/><TypeList pins={o} leaf={false} show={show}/>
  </details>
  {items.length>0&&<details className="gh-ah"><summary>На аукционе · Европа, PvP, Орда</summary>
   <div>{[...new Map(items.map(n=>[n.itemId,n])).values()].map(n=><a target="_blank" rel="noopener noreferrer" key={n.itemId} href={'https://foreverah.com/ru/eu/pvp-horde/item/'+n.itemId}>
    <img alt="" width={24} height={24} src={pic(n.itemId)}/>{n.item}<ExternalLink size={12}/></a>)}</div>
  </details>}
  <small>Возможные места в пределах {both?'2':'2,5'}% высоты карты от маршрута. Альтернативные ресурсы на одной отметке считаются один раз. Точка может быть пустой. {Array.from(src).map(url=><a key={url} {...ext} className="link" href={url}>{url.includes('github')?'GatherLite':url.includes('foreverbase')?'Foreverbase':'Forever Wiki'} <ExternalLink size={12}/></a>)}</small>
 </section>
}
