import {useState,type CSSProperties} from 'react'
import {BookOpen,Backpack,Network,Compass,LayoutGrid,FlaskConical,Check,Pin,Star,Shield,Swords,HeartPulse,WandSparkles,BowArrow,ChevronDown,Timer} from 'lucide-react'
import {type Props,type Data} from './game'
import {classBuilds} from './class-builds'
import {farms} from './farm-data'
import {classItems} from './class-items'
import {classTrees} from './class-trees'
import {SimDirectory} from './sim-panel'
import {profilesFor,setChoices,selectedPreset} from './sim-profiles'
import {earlierRanks} from './class-tools'
import {classList,bios,classArtSource,roleNames,readClass,writeClass,classIcon,classLink,treeIcon,classSections,type ClassLocation,type Role,type Hero} from './class-model'
import {sectionTitles,preferredBuild,mainClass,kitFor,buildFor,classImage,logProfile} from './class-guide'
import {outfit,distribution,customRanks} from './class-tools'
import {ClassGear} from './class-gear'
import {ClassTalents} from './class-talents'
import {ClassRoutes} from './class-routes'
import {Journal} from './journal'
import {RunStatus} from './run-clock'

const icons=[Backpack,Network,Compass,BookOpen]
const roleIcon={tank:Shield,melee:Swords,heal:HeartPulse,caster:WandSparkles,ranged:BowArrow}
const count=classList.reduce((sum,h)=>sum+classBuilds[h].length,0)
const hue=(hero:Hero)=>({'--hue':bios[hero].color}) as CSSProperties
const short=['Вещи','Билды','Фарм','Журнал']
const roles=Object.keys(roleIcon) as Role[]
function Artwork({hero}:{hero:Hero}){
 return <div className={'class-art art-'+hero} aria-hidden="true">
  <img alt="" className="class-scene" src={classImage(hero,'scene')}/>
  <img alt="" className="class-figure" src={classImage(hero,'full')}/>
 </div>
}
export function ClassNav({d,route,alchemy}:{d:Data,route?:ClassLocation,alchemy:boolean}){
 const main=mainClass(d)
 const spec=main?preferredBuild(main,readClass(d,main)).id:''
 return <div className={'class-nav'+(route?' in-class':'')} role="navigation" aria-label="Разделы классов">
  <a href="#classes" aria-current={!route&&!alchemy?'page':undefined}><LayoutGrid size={18}/><span>Классы</span></a>
  {route?classSections.map((s,i)=>{
   const Icon=icons[i]
   return <a key={s} href={classLink(route.hero,route.spec,s)} aria-label={sectionTitles[i]} aria-current={s===route.section?'page':undefined}><Icon size={18}/><span>{sectionTitles[i]}</span><span className="cs-short" aria-hidden>{short[i]}</span></a>
  }):<>
   {main&&<a href={classLink(main,spec)} title={'Основной класс · '+bios[main].name}><img alt="" src={classIcon(main)} width={21} height={21}/><span>{bios[main].name}</span></a>}
   <a href="#alchemy" aria-label="Алхимия и еда" aria-current={alchemy?'page':undefined}><FlaskConical size={18}/><span className="cs-alchemy">Алхимия и еда</span><span className="cs-alchemy-short" aria-hidden>Алхимия</span></a>
  </>}
 </div>
}
function Directory({d,update}:Props){
 const [role,pick]=useState<Role|''>(''),[armor,select]=useState('')
 const shown=classList.filter(h=>(!role||classBuilds[h].some(b=>b.role===role))&&(!armor||bios[h].gear===armor))
 const pinned=mainClass(d)
 return <div className="class-dir">
  <div className="cs-heading">
   <div><div className="server">ВоВ Форевер<i/>60 уровень<i/>Орда</div>
    <h1>Выбери класс</h1></div>
   <div className="cs-count"><b>{classList.length}</b> классов <i/> <b>{count}</b> профиль <i/> <b>{farms.length}</b> места фарма</div>
  </div>
  <div className="cs-filterbar">
   <div className="cs-chips" role="group" aria-label="Роль">
    <button aria-pressed={!role} onClick={()=>pick('')}>Все роли</button>
    {roles.map(k=>{const Icon=roleIcon[k];return <button key={k} aria-pressed={role===k} onClick={()=>pick(role===k?'':k)}><Icon size={16}/>{roleNames[k]}</button>})}
   </div>
   <label className="cs-select"><select aria-label="Тип брони" value={armor} onChange={e=>select(e.target.value)}>
    <option value="">Любая броня</option>
    {['Ткань','Кожа','Кольчуга','Латы'].map(t=><option key={t}>{t}</option>)}
   </select><ChevronDown size={16}/></label>
  </div>
  <SimDirectory {...{shown,role}}/>
  <div className="cs-grid">
   {shown.map(hero=>{
    const b=bios[hero],data=readClass(d,hero)
    const list=classBuilds[hero]
    const base=preferredBuild(hero,data)
    const build=role&&base.role!==role?list.find(k=>k.role===role)!:base
    const have=outfit(data,kitFor(hero,build.id),classItems).filter(r=>r.have).length
    const active=pinned===hero
    return <article className={'cs-card card-'+hero} key={hero} style={hue(hero)}>
     <a className="cs-portrait" href={classLink(hero,build.id)} aria-label={b.name+' · '+build.name+' · экипировка'}>
      <Artwork hero={hero}/>
      <div className="cs-cardtitle">
       <div className="cs-armor">{b.gear}<i/>{list.length} профиля</div>
       <h2>{b.name}</h2>
       <span>{role?build.name:b.label}</span>
       {(have>0||data.timer||data.timed)&&<small>{data.timer||data.timed?<><Timer size={14}/> {data.timer?'Идёт заход':'Есть замер'}</>:<><Check size={14}/>Вещей собрано · {have}</>}</small>}
      </div>
     </a>
     <button className="cs-pin" title={active?'Открепить класс':'Сделать основным'} aria-label={'Основной класс · '+b.name} aria-pressed={active} onClick={()=>update({'main-class':active?null:classList.indexOf(hero)+1})}><Star size={16} fill={active?'currentColor':'none'}/></button>
     <div className="cs-actions">
      {classSections.slice(0,3).map((s,i)=>{const Icon=icons[i];return <a key={s} href={classLink(hero,build.id,s)} aria-label={b.name+' · '+sectionTitles[i]}><Icon size={16}/>{i?sectionTitles[i]:'Броня'}</a>})}
     </div>
    </article>
   })}
  </div>
  {!shown.length&&<div className="cs-empty"><p>У выбранной роли нет такого типа брони.</p><button className="link" onClick={()=>{pick('');select('')}}>Сбросить фильтры</button></div>}
  <div className="cs-legend"><Star size={17} fill="currentColor"/><span>Звезда выбирает основной класс для быстрого доступа. У каждого класса свои вещи, таланты и журнал.</span></div>
 </div>
}
function ClassProfile({d:all,update:save,route}:{route:ClassLocation}&Props){
 const {hero,spec,section,focus}=route
 const b=bios[hero],list=classBuilds[hero],build=buildFor(hero,spec)!,tree=classTrees[hero]
 const d=readClass(all,hero),update=writeClass(hero,save),props={d,update}
 const scope=logProfile(hero,build,d)
 const saved=preferredBuild(hero,d)
 const isPinned=mainClass(all)===hero&&saved.id===spec
 const setMain=()=>{
  const delta:Data={'main-class':classList.indexOf(hero)+1}
  writeClass(hero,p=>save({...delta,...p}))({'main-build':list.indexOf(build)+1})
 }
 const card=sectionTitles[classSections.indexOf(section)]
 return <div className={'cs-profile profile-'+hero} style={hue(hero)}>
  <div className="cs-hero">
   <Artwork hero={hero}/>
   <div className="cs-hero-inner">
    <div className="cs-crumb"><a href="#classes">Все классы</a><i/>{b.gear}<i/>{b.resource}</div>
    <div className="cs-hrow"><h1>{b.name}</h1>
     <label className="cs-change" title="Сменить класс"><ChevronDown size={17}/>
      <select aria-label="Сменить класс" value={hero} onChange={e=>{
       const next=e.target.value as Hero
       window.location.hash=classLink(next,preferredBuild(next,readClass(all,next)).id,section)
      }}>{classList.map(h=><option value={h} key={h}>{bios[h].name}</option>)}</select>
     </label>
    </div>
    <div className="cs-meta"><span>60 уровень</span><i/><span>{roleNames[build.role]}</span><i/><span>{card}</span></div>
    <button className="cs-pin-main" onClick={setMain} aria-pressed={isPinned} disabled={isPinned}>{isPinned?<><Check size={15}/>Основной билд</>:<><Pin size={15}/>Сделать основным</>}</button>
   </div>
  </div>
  <div className={'cs-specs n'+list.length} role="navigation" aria-label="Специализации">
   {list.map(k=>{
    const old=earlierRanks(d,tree,k.id),ranks=customRanks(d,tree,k.id)||old?.ranks
    const variant=selectedPreset(hero,k,d),more=profilesFor(hero,k.id).choices.length>1
    const view=section==='gear'&&focus.split('~')[0]==='bis'&&setChoices(hero,k.id).length?'bis':section==='gear'&&focus.split('~')[0]==='raids'?'raids':''
    return <a key={k.id} aria-current={k===build?'page':undefined} href={classLink(hero,k.id,section,view)}>
     <img src={treeIcon(tree.treeIcons[k.tree])} alt="" width={38} height={38}/>
     <span><b>{k.name}</b><small>{(ranks?distribution(tree,ranks):k.totals).join('/')} · {old?'Проверь ранги':variant?(more?variant.label:roleNames[k.role]):ranks?'Свой билд':k.id==='tank'?'Пробный':roleNames[k.role]}</small></span>
    </a>
   })}
  </div>
  {section!=='journal'&&<RunStatus {...props} scope={scope}/>}
  {section==='gear'&&<ClassGear {...props} hero={hero} build={build} focus={focus} key={spec}/>}
  {section==='build'&&<ClassTalents {...props} hero={hero} build={build} focus={focus} key={spec+(focus.startsWith('t-')?'/'+focus:'')}/>}
  {section==='farm'&&<ClassRoutes {...props} hero={hero} build={build} focus={focus} scope={scope} key={spec}/>}
  {section==='journal'&&<div className="cs-journal"><Journal {...props} focus={focus} scope={scope} key={spec+'/'+focus}/></div>}
  <div className="cs-credits">Иллюстрации и значки · <a href={classArtSource(hero)} target="_blank" rel="noopener noreferrer">Blizzard Entertainment</a> · <a href={tree.source} rel="noopener noreferrer" target="_blank">ForeverCraft</a></div>
 </div>
}
export function Classes({d,update,route}:{route?:ClassLocation}&Props){
 return route?<ClassProfile d={d} update={update} route={route} key={route.hero}/>:<Directory d={d} update={update}/>
}
