import {useCallback,useEffect,useRef,useState,type KeyboardEvent as KeyEvent} from 'react'
import {MapPin,Network,Search,X,FlaskConical,type LucideIcon} from 'lucide-react'
import {catalog} from './consumables'
import {names,recipes} from './recipes'
import type {Data} from './game'
import {farms,material,purposes,favKey} from './farm-data'
import {repairFor} from './farm-repair'
import {farmMobs,mobTerms} from './farm-mobs'
import {classBuilds} from './class-builds'
import {classTrees} from './class-trees'
import {profilesFor,simDigits,simSplit,setChoices} from './sim-profiles'
import {simSets,simEnchants} from './sim-data'
import {classFarms} from './class-places'
import {classItems} from './class-items'
import {raidEntries,gearSets,dungeonVersions} from './raid-data'
const archivedIds:Record<number,string>=Object.fromEntries(Object.entries(dungeonVersions).map(([id,current])=>[current,id]))
import {skinFor,skinIndex,lowSkill} from './skinning'
import {gatherFor,gatherName,gatherKinds,gatherSlugs} from './gather-data'
import {classList,bios,buildTags,classLink,classIcon,treeIcon,readClass,gearIcon,roleNames,slots,slotLabel,type ClassLocation} from './class-model'
import {buildFor,kitFor,sectionTitles,mainClass,preferredBuild} from './class-guide'

type Destination={name:string,hint:string,href:string,image?:string,icon?:LucideIcon,keywords?:string}
const icon=(id:number)=>'./gear/'+id+'.png'
const clean=(s:string)=>s.toLowerCase().replaceAll('ё','е').replace(/[^а-я0-9a-z]/g,'')
function classEntries(d:Data,route?:ClassLocation,quick=false):Destination[]{
 const links:Destination[]=[{name:'Все классы',hint:'Броня, билды и места фарма',href:'#classes',icon:Network}]
 const pinned=route?.hero||mainClass(d)
 const roster=classList.slice().sort((a,b)=>Number(b===pinned)-Number(a===pinned))
 for(const h of roster){
  const bio=bios[h],t=classTrees[h],info=bio.gear+' '+bio.tag
  const specs=classBuilds[h].slice().sort((a,b)=>Number(b.id===route?.spec)-Number(a.id===route?.spec))
  const progress=readClass(d,h)
  const def=(h===route?.hero?buildFor(h,route.spec):undefined)||preferredBuild(h,progress)
  links.push({name:bio.name,hint:bio.gear+' · '+bio.label,image:classIcon(h),href:'#classes/'+h,keywords:info+' броня'})
  if(h===(pinned||'paladin')){
   for(const k of gatherKinds)links.push({name:gatherName(k),hint:'Карты сбора · '+bio.name,href:classLink(h,def.id,'farm',gatherSlugs[k]),icon:MapPin,keywords:k===10?'фарм травы травник гербализм':'фарм горник горняк руды жилы'})
   links.push({name:'Шкуры + руда',hint:'Снятие шкур и горное дело за круг',icon:MapPin,keywords:'фарм свежевание шкура шкуры скиннинг кожа рыть руда горняк жила совмещённые маршруты',href:classLink(h,def.id,'farm','skinning-ore')})
   links.push({name:'Травы + руда',hint:'Травничество и горное дело · два навыка',icon:MapPin,keywords:'фарм травник горник трава руда минералы жилы совмещённые маршруты',href:classLink(h,def.id,'farm','herbs-ore')})
   links.push({name:'Травы + шкуры',hint:'Травничество и снятие шкур · группы зверей',icon:MapPin,keywords:'фарм травник свежевание трава скиннинг кожа паки звери совмещённые маршруты',href:classLink(h,def.id,'farm','skinning-herbs')})
   links.push({name:'Снятие шкур',hint:'Звери, кожа и большие паки',icon:MapPin,keywords:'фарм свежевание шкура шкуры скиннинг кожа кожевник skinning',href:classLink(h,def.id,'farm','skinning')})
   if(!quick)for(const f of farms.filter(f=>skinFor[f.slug])){
    const skin=skinFor[f.slug]
    links.push({name:f.name,hint:f.zone+' · Снятие шкур от '+lowSkill(skin),image:'./gear/'+skin.mobs[0].base[0]+'.png',href:classLink(h,def.id,'farm',f.slug),keywords:[skinIndex(skin),...skin.mobs.map(m=>m.name),...repairFor(f.slug).shops.flatMap(v=>[v.name,v.hub])].join(' ')})
   }
   if(!quick)for(const f of farms.filter(f=>gatherFor[f.slug])){
    const g=gatherFor[f.slug]
    links.push({name:f.name,hint:f.zone+' · '+gatherName(g.kind)+' '+g.skill,image:'./gear/'+g.items[0].itemId+'.png',href:classLink(h,def.id,'farm',f.slug),keywords:[f.targets,...f.loot.map(k=>material[k]),...repairFor(f.slug).shops.flatMap(v=>[v.name,v.hub])].join(' ')})
   }
  }
  if(quick){
   if(pinned===h)for(const [i,s] of (['gear','build','farm','journal'] as const).entries()){
    links.push({name:sectionTitles[i],hint:bio.name+' · '+def.name,image:classIcon(h),href:classLink(h,def.id,s)})
   }
   continue
  }
  for(const b of specs){
   const image=treeIcon(t.treeIcons[b.tree]),hint=bio.name+' · '+b.name
   const keywords=[info,b.totals.join('/'),roleNames[b.role],buildTags[b.id],b.role==='heal'?'хил':'',h==='druid'&&b.id==='restoration'?'дерево':''].join(' ')
   links.push({name:hint,hint:'Таланты · '+b.totals.join('/'),image,href:classLink(h,b.id,'build'),keywords:'билд '+keywords})
   links.push({name:'Экипировка · '+hint,hint:'Комплект и замены',image,href:classLink(h,b.id),keywords:'броня бис до рейдов '+keywords})
   links.push({name:'Рейдовые замены · '+hint,hint:'Добыча, жетоны и комплекты Т1',image,href:classLink(h,b.id,'gear','raids'),keywords:'рейды рейд хиджал обитель ониксия т1 t1 '+keywords})
   links.push({name:'Фарм · '+hint,hint:'Маршруты и мобы',image,href:classLink(h,b.id,'farm'),keywords:'места данжи '+keywords})
   const kit=kitFor(h,b.id)
   const sim=profilesFor(h,b.id),tags='WoWSims Forever вовсимс симкрафт симулятор '+bio.name+' '+b.name+' '+bio.tag
   for(const c of sim.choices){
    const digits=simDigits(t,c.code)
    links.push({name:'WoWSims · '+c.label,hint:hint+' · '+simSplit(c.code),image,
     href:classLink(h,b.id,'build','v1-'+digits.join('')),keywords:[tags,'билд таланты',c.code,simSplit(c.code)].join(' ')})
   }
   for(const id of setChoices(h,b.id)){
    const set=simSets[id]
    links.push({name:'Бис · '+hint+' · '+set.label,hint:'WoWSims · 60 ур. · вещи и чары',image,
     href:classLink(h,b.id,'gear','bis~'+id),keywords:[tags,'экипировка bis чары',...Object.values(set.ench).map(n=>simEnchants[n][0])].join(' ')})
   }
   for(const s of slots)for(const id of kit.items[s]||[]){
    if(dungeonVersions[id])continue
    const x=classItems[id]
    links.push({name:x.name,hint:hint+' · '+slotLabel(h,s),image:gearIcon(x),href:classLink(h,b.id,'gear',s+'~'+id),keywords:[id,archivedIds[id],x.source,x.kind,x.category,raidEntries[id]?.tokenName,gearSets[raidEntries[id]?.set||0]?.name,bio.tag,buildTags[b.id]].join(' ')})
   }
  }
  links.push({name:'Импорт экипировки · '+bio.name,hint:'Сравнить персонажа с WoWSims',image:classIcon(h),href:classLink(h,def.id,'gear','import'),keywords:'импорт шмот сравнение персонажа чары броня экипировка профиль симулятор wse exporter wowsims json '+info})
  links.push({name:'Рейтинг мест · '+bio.name,hint:'Чистая прибыль за час',image:classIcon(h),href:classLink(h,def.id,'journal','ranking'),keywords:'золото доход зч журнал голд в час прибыль '+info})
  links.push({name:'Журнал · '+bio.name,hint:'Заходы и доходы',image:classIcon(h),href:classLink(h,def.id,'journal'),keywords:'золото '+info})
  for(const n of t.nodes){
   links.push({name:n.name,hint:bio.name+' · '+t.branches[n.tree],image:treeIcon(n.icon),href:classLink(h,def.id,'build','t-'+n.spell),keywords:'талант '+bio.tag+' '+n.spell})
  }
  for(const p of classFarms[h]){
   const f=farms.find(x=>x.slug===p.slug)!
   const b=buildFor(h,p.build)!
   links.push({name:f.name,hint:bio.name+' · '+b.name+' · '+p.title,image:classIcon(h),href:classLink(h,b.id,'farm',p.slug),keywords:['фарм',bio.tag,buildTags[p.build],f.zone,f.targets,...f.loot.map(k=>material[k]),...farmMobs(f.slug).map(mobTerms),...repairFor(f.slug).shops.flatMap(v=>[v.name,v.hub]),...f.goals.map(j=>purposes[j]),progress[favKey(f)]?'избранное':''].join(' ')})
  }
 }
 links.push({name:'Алхимия и еда',hint:'Зелья, еда и рецепты',href:'#alchemy',icon:FlaskConical,keywords:'расходники эликсиры реагенты кулинария настои вода бафы'})
 return links
}

type SearchContext={route?:ClassLocation}
export function destinations(d:Data,q:string,context:SearchContext={}){
 const query=clean(q)
 const entries=classEntries(d,context.route,!query)
 if(!query)return entries
 for(const i of catalog){
  entries.push({name:i.name,hint:i.kind+' · '+i.effect,href:'#alchemy/'+i.id,image:icon(i.id),keywords:[i.id,'расходники',recipes[i.id]?.craft,...(recipes[i.id]?.parts.map(p=>names[p[0]])||[])].join(' ')})
 }
 const words=q.split(/\s+/).map(clean).filter(Boolean)
 const found=entries.flatMap(item=>{
  const label=clean(item.name)
  const text=[item.name,item.hint,item.keywords].join(' ').toLowerCase().replaceAll('ё','е')
  const compact=clean(text)
  // For short terms match words, allowing a prefix on the word being typed.
  if(!words.every((w,i)=>{
   if(!compact.includes(w))return false
   if(w.length>3||/\d/.test(w))return true
   return text.split(/[^а-яa-z0-9]+/).some(t=>i===words.length-1?t.startsWith(w):t===w)
  }))return []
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
