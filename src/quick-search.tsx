import {useCallback,useEffect,useRef,useState,type KeyboardEvent as KeyEvent} from 'react'
import {BookOpen,Compass,MapPin,Network,Search,SlidersHorizontal,Swords,X,FlaskConical,type LucideIcon} from 'lucide-react'
import {catalog} from './consumables'
import {names,recipes} from './recipes'
import {type Data,totals,drops,later} from './game'
import {farms,packFarms,material,purposes,timerLocation,favKey} from './farm-data'
import {repairFor} from './farm-repair'
import {farmMobs,mobTerms} from './farm-mobs'
import {branches,nodes} from './talent-data'
import {targets} from './bis-data'
import {options} from './alternatives'
import {choices,loadout,slotNames} from './aoe-data'
import {routeLocation,routePath,settings} from './run-data'
import {rotationLinks} from './universal-apl'
import {classBuilds} from './class-builds'
import {classTrees} from './class-trees'
import {classFarms} from './class-places'
import {classItems} from './class-items'
import {classList,bios,buildTags,classLink,classIcon,treeIcon,gearIcon,roleNames,slots,slotLabel,type ClassLocation} from './class-model'
import {buildFor,kitFor,sectionTitles} from './class-guide'

type Destination={name:string,hint:string,href:string,image?:string,icon?:LucideIcon,keywords?:string}
const icon=(id:number)=>'./gear/'+id+'.png'
const aplLinks:Destination[]=[['Из видео','13/33/5'],['Универсал','13/31/7'],['Моя сборка','По выбранным талантам'],['Урон со щитом','12/31/8 · Паки со Светом'],['Боссы · урон со щитом','12/31/8 · Освящение по готовности']].map(([label,hint],i)=>({
 name:'Ротация APL · '+label,hint,
 href:rotationLinks[i+1],icon:SlidersHorizontal,keywords:'апл апи api порог экономия маны ротации'+(i===4?' зулфаррак дпс dps босс':'')
}))
const clean=(s:string)=>s.toLowerCase().replaceAll('ё','е').replace(/[^а-я0-9a-z]/g,'')
function shortcuts(d:Data):Destination[]{
 const place=timerLocation(d)||routeLocation(d,'')
 const {rotationLink}=settings(d)
 return [
  {name:place,hint:d.timer?'Текущий заход':d.timed?'Записать доход':'Маршрут и этапы',href:d.timed?'#journal':routePath(place),icon:Compass,keywords:'таймер карта'},
  aplLinks.find(link=>link.href===rotationLink)!,
  {name:packFarms.length+' новых мест',hint:'Соло-фарм · карты и маршруты',href:'#farm/fresh',icon:MapPin,keywords:'новинки новые данжи'},
  {name:'Большие паки',hint:'Соло-фарм · сбор групп',href:'#farm/packs',icon:Compass,keywords:'массовый аое'},
  {name:'Избранное',hint:'Сохранённые места фарма',href:'#farm/favorites',icon:MapPin},
  {name:'Универсал · 13/31/7',hint:'Таланты для соло и группы',href:'#talents/universal',icon:Network,keywords:'билд'},
  {name:'Урон со щитом · 12/31/8',hint:'Соло · боссы и большие паки',href:'#talents/damage',icon:Swords,keywords:'билд аое дпс урон'},
  {name:'Примерка оружия',hint:'Одноручка и щит',href:'#gear/arms',icon:Swords,keywords:'персонаж модель'},
  {name:'Алхимия и еда',hint:'Наборы на час и рецепты',href:'#alchemy',icon:FlaskConical,keywords:'зелья расходники эликсиры реагенты кулинария настои вода бафы'},
  {name:'Журнал фарма',hint:'Доход и сравнение сборок',href:'#journal',icon:BookOpen,keywords:'золото мана расходы окупаемость'},
 ]
}

function classEntries(route?:ClassLocation,quick=false):Destination[]{
 const links:Destination[]=[{name:'Все классы',hint:'Броня, билды и места фарма',href:'#classes',icon:Network}]
 const roster=classList.slice().sort((a,b)=>Number(b===route?.hero)-Number(a===route?.hero))
 for(const h of roster){
  const bio=bios[h],t=classTrees[h],info=bio.gear+' '+bio.tag
  const specs=classBuilds[h].slice().sort((a,b)=>Number(b.id===route?.spec)-Number(a.id===route?.spec))
  const def=specs.find(b=>b.id===(h===route?.hero?route.spec:bio.start))||specs[0]
  links.push({name:bio.name,hint:bio.gear+' · '+bio.label,image:classIcon(h),href:'#classes/'+h,keywords:info+' броня'})
  if(quick){
   if(route?.hero===h)for(const [i,s] of (['gear','build','farm','journal'] as const).entries()){
    links.push({name:sectionTitles[i],hint:bio.name+' · '+def.name,image:classIcon(h),href:classLink(h,def.id,s)})
   }
   continue
  }
  for(const b of specs){
   const image=treeIcon(t.treeIcons[b.tree]),hint=bio.name+' · '+b.name
   const keywords=[info,b.totals.join('/'),roleNames[b.role],buildTags[b.id],b.role==='heal'?'хил':'',h==='druid'&&b.id==='restoration'?'дерево':''].join(' ')
   links.push({name:hint,hint:'Таланты · '+b.totals.join('/'),image,href:classLink(h,b.id,'build'),keywords:'билд '+keywords})
   links.push({name:'Экипировка · '+hint,hint:'Комплект и замены',image,href:classLink(h,b.id),keywords:'броня бис до рейдов '+keywords})
   links.push({name:'Фарм · '+hint,hint:'Маршруты и мобы',image,href:classLink(h,b.id,'farm'),keywords:'места данжи '+keywords})
   const kit=kitFor(h,b.id)
   for(const s of slots)for(const id of kit.items[s]||[]){
    const x=classItems[id]
    links.push({name:x.name,hint:hint+' · '+slotLabel(h,s),image:gearIcon(x),href:classLink(h,b.id,'gear',s+'~'+id),keywords:[id,x.source,x.kind,bio.tag,buildTags[b.id]].join(' ')})
   }
  }
  links.push({name:'Журнал · '+bio.name,hint:'Заходы и доходы',image:classIcon(h),href:classLink(h,def.id,'journal'),keywords:'золото '+info})
  for(const n of t.nodes){
   links.push({name:n.name,hint:bio.name+' · '+t.branches[n.tree],image:treeIcon(n.icon),href:classLink(h,def.id,'build','t-'+n.spell),keywords:'талант '+bio.tag+' '+n.spell})
  }
  for(const p of classFarms[h]){
   const f=farms.find(x=>x.slug===p.slug)!
   const b=buildFor(h,p.build)!
   links.push({name:f.name,hint:bio.name+' · '+b.name+' · '+p.title,image:classIcon(h),href:classLink(h,b.id,'farm',p.slug),keywords:['фарм',bio.tag,buildTags[p.build],f.zone,f.targets,...f.loot.map(k=>material[k]),...farmMobs(f.slug).map(mobTerms)].join(' ')})
  }
 }
 return links
}

type SearchContext={classes?:boolean,route?:ClassLocation}
export function destinations(d:Data,q:string,context:SearchContext={}){
 const first=shortcuts(d),query=clean(q)
 if(!query)return context.classes?classEntries(context.route,true):first
 if(['апл','апи','apl','api'].includes(query))return aplLinks
 const solo=!!d['aoe-no-raids']
 const entries:Destination[]=[...first,...aplLinks,
  ...catalog.map(i=>({name:i.name,hint:i.kind+' · '+i.effect,href:'#alchemy/'+i.id,image:icon(i.id),keywords:[i.id,'расходники',recipes[i.id]?.craft,...(recipes[i.id]?.parts.map(p=>names[p[0]])||[])].join(' ')})),
  {name:'Сборка из видео · 13/33/5',hint:'Таланты',href:'#talents/video',icon:Network,keywords:'билд'},
  {name:'Моя сборка',hint:'Редактор талантов',href:'#talents/mine',icon:Network},
  {name:'Список покупок',hint:'Аукцион · цены и бюджет',href:'#gear',icon:BookOpen},
  {name:'Мои замены',hint:'Сохранённые вещи',href:'#bis/saved',icon:Swords},
  {name:'Оружейная и Собор',hint:'Полный маршрут из видео',href:'#route/monastery',icon:Compass,keywords:'Монастырь Алого ордена МАО'},
  ...farms.map(f=>({name:f.name,hint:'Карта · '+f.zone,href:'#farm/'+f.slug,icon:MapPin,keywords:[f.targets,f.subtitle,f.access,...farmMobs(f.slug).map(mobTerms),...repairFor(f.slug).shops.flatMap(v=>[v.name,v.hub]),...f.goals.map(j=>purposes[j]),...f.loot.map(id=>material[id]),d[favKey(f)]?'избранное':''].join(' ')})),
  ...nodes.map(t=>({name:t.name,hint:'Таланты · '+branches[t.tree],href:'#talents/t'+t.spell,image:'./talents/'+t.spell+'.jpg',keywords:String(t.spell)}))]
 for(const [j,list] of [totals(d).shop,drops,later].entries()){
  for(const i of list)entries.push({name:i.name,hint:['Аукцион','Добыча','На будущее'][j]+' · '+i.slot,href:'#gear/'+['shop','loot','later'][j]+'/'+i.key,image:icon(i.icon),keywords:String(i.icon)})
 }
 for(const t of targets){
  const href='#bis/'+t.gear.key
  entries.push({name:t.gear.name,hint:'Бис-лист · '+t.slot,href,image:icon(t.gear.icon),keywords:[t.gear.icon,t.place,t.source,t.current,t.enchant].join(' ')})
  for(const o of options(t.gear.key))entries.push({name:o.name,hint:'Замена · '+t.slot,href,image:icon(o.id),keywords:o.id+' '+o.source})
 }
 for(const item of loadout(solo)){
  const href='#aoe/'+item.slot
  entries.push({name:item.name,hint:'АоЕ-бис · '+slotNames[item.slot],href,image:icon(item.id),keywords:[item.id,item.who,item.where].join(' ')})
  for(const o of choices(item,solo))entries.push({name:o.name,hint:'АоЕ-замена · '+slotNames[item.slot],href,image:icon(o.id),keywords:o.id+' '+o.source})
 }
 const heroes=classEntries(context.route)
 if(context.classes)entries.unshift(...heroes)
 else entries.push(...heroes)
 const words=q.split(/\s+/).map(clean).filter(Boolean)
 const found=entries.flatMap(item=>{
  const label=clean(item.name),text=label+clean(item.hint)+clean(item.keywords||'')
  if(!words.every(w=>text.includes(w)))return []
  const score=label===query?0:label.startsWith(query)?1:label.includes(query)?2:words.every(w=>label.includes(w))?3:4
  return [{item,score}]
 }).sort((a,b)=>a.score-b.score)
 const seen=new Set<string>()
 return found.map(r=>r.item).filter(r=>{
  const key=r.href+'|'+r.name
  if(seen.has(key))return false
  seen.add(key);return true
 })
}

function Finder({d,close,context}:{d:Data,close:()=>void,context:SearchContext}){
 const ref=useRef<HTMLDialogElement>(null)
 const [q,set]=useState(''),[active,mark]=useState(0)
 const options=destinations(d,q,context)
 const current=Math.min(active,options.length-1)
 useEffect(()=>{
  const el=ref.current!
  el.showModal()
  el.querySelector('input')?.focus()
  window.addEventListener('hashchange',close)
  return ()=>{window.removeEventListener('hashchange',close);el.close()}
 },[close])
 function select(e:KeyEvent<HTMLInputElement>){
  if(e.nativeEvent.isComposing||!options.length)return
  if(e.key==='Enter'){e.preventDefault();document.getElementById('found-'+current)?.click()}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
   e.preventDefault()
   const i=(current+(e.key==='ArrowDown'?1:-1)+options.length)%options.length
   mark(i);document.getElementById('found-'+i)?.scrollIntoView({block:'nearest'})
  }
 }
 return <dialog className="finder" ref={ref} aria-label="Поиск по Оплоту" onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===e.currentTarget)close()}}>
  <section>
   <div className="finder-field"><Search size={20}/>
    <input role="combobox" aria-label="Искать по сайту" aria-expanded="true" aria-controls="finder-list" aria-autocomplete="list" aria-activedescendant={current>=0?'found-'+current:undefined} autoComplete="off" placeholder="Предмет, талант, моб, торговец или место" value={q}
     onKeyDown={select} onChange={e=>{set(e.target.value);mark(0);ref.current?.querySelector('ul')?.scrollTo(0,0)}}/>
    <button aria-label="Закрыть поиск" onClick={close}><X size={20}/></button>
   </div>
   <div className="finder-label" role="status">{clean(q)?'Найдено · '+options.length:'Быстрый доступ'}</div>
   <ul id="finder-list" role="listbox" aria-label="Результаты поиска">
    {options.map((r,i)=>{
     const Icon=r.icon||MapPin
     return <li key={r.href+r.name} role="presentation">
      <a href={r.href} role="option" aria-selected={current===i} id={'found-'+i} tabIndex={-1}
       onPointerMove={()=>{if(i!==current)mark(i)}} onClick={close}>
       {r.image?<img src={r.image} width={36} height={36} alt=""/>:<i><Icon size={20}/></i>}
       <span>{r.name}<small>{r.hint}</small></span>
      </a>
     </li>
    })}
   </ul>
   {!options.length&&<p>Совпадений нет. Попробуй часть названия или номер предмета.</p>}
   <div className="finder-foot"><kbd>Enter</kbd> открыть <kbd>Esc</kbd> закрыть</div>
  </section>
 </dialog>
}

export function QuickSearch({d,...context}:{d:Data}&SearchContext){
 const [open,show]=useState(false)
 const close=useCallback(()=>show(false),[])
 useEffect(()=>{
  function shortcut(e:KeyboardEvent){
   if(e.defaultPrevented||e.repeat||e.isComposing||document.querySelector('dialog[open]'))return
   if((e.target as HTMLElement)?.closest?.('input,textarea,select,[contenteditable=true]'))return
   if(((e.ctrlKey||e.metaKey)&&e.code==='KeyK')||(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey)){
    e.preventDefault();show(true)
   }
  }
  window.addEventListener('keydown',shortcut)
  return ()=>window.removeEventListener('keydown',shortcut)
 },[])
 return <><button type="button" className="find-open" aria-label="Поиск по сайту" aria-haspopup="dialog" aria-keyshortcuts="Control+k Meta+k /" title="Поиск по сайту · Ctrl + K" onClick={()=>show(true)}><Search size={18}/></button>
  {open&&<Finder d={d} close={close} context={context}/>}</>
}
