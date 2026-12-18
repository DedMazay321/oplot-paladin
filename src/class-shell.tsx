import {useState,type CSSProperties} from 'react'
import {BookOpen,Backpack,Network,Compass,LayoutGrid,ShieldCheck,Check,Pin,Star,Shield,Swords,HeartPulse,WandSparkles,BowArrow,ChevronDown,Timer} from 'lucide-react'
import {type Props,type Data} from './game'
import {classBuilds} from './class-builds'
import {Character} from './character'
import {readHands} from './hands'
import {farms} from './farm-data'
import {classItems} from './class-items'
import {classTrees} from './class-trees'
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
function Artwork({hero,d}:{hero:Hero,d:Data}){
 return <div className={'class-art art-'+hero} aria-hidden="true">
  <img alt="" className="class-scene" src={classImage(hero,'scene')}/>
  {hero==='paladin'?<Character hands={readHands(d)}/>:<img alt="" className="class-figure" src={classImage(hero,'full')}/>}
 </div>
}
export function ClassNav({d,route}:{d:Data,route?:ClassLocation}){
 const main=mainClass(d),hero=route?.hero||main
 const spec=route?.spec||preferredBuild(main,readClass(d,main)).id
 const personal=main==='paladin'&&!d['main-build']
 return <div className={'class-nav'+(route?' in-class':'')} role="navigation" aria-label="Разделы классов">
  <a href="#classes" aria-current={!route?'page':undefined}><LayoutGrid size={18}/><span>Классы</span></a>
  {route?classSections.map((s,i)=>{
   const Icon=icons[i]
   return <a key={s} href={classLink(hero,spec,s)} aria-label={sectionTitles[i]} aria-current={s===route.section?'page':undefined}><Icon size={18}/><span>{sectionTitles[i]}</span><span className="cs-short" aria-hidden>{short[i]}</span></a>
  }):<>
   <a href={personal?'#gear':classLink(main,spec)}><img alt="" src={classIcon(main)} width={21} height={21}/><span>{personal?'Мой паладин':bios[main].name}</span></a>
   <a href={classLink(main,spec,'journal')} title={'Журнал · '+bios[main].name}><BookOpen size={18}/><span>Журнал</span></a>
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
   <div className="cs-count"><b>{classList.length}</b> классов <i/> <b>{count}</b> билд <i/> <b>{farms.length}</b> место фарма</div>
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
      <Artwork hero={hero} d={data}/>
      <div className="cs-cardtitle">
       <div className="cs-armor">{b.gear}<i/>{list.length} билда</div>
       <h2>{b.name}</h2>
       <span>{role?build.name:b.label}</span>
       {(have>0||data.timer||data.timed)&&<small>{data.timer||data.timed?<><Timer size={14}/> {data.timer?'Идёт заход':'Есть замер'}</>:<><Check size={14}/>Вещей собрано · {have}</>}</small>}
      </div>
     </a>
     <button className="cs-pin" title={active?'Основной класс':'Сделать основным'} aria-label={'Основной класс · '+b.name} aria-pressed={active} onClick={()=>update({'main-class':classList.indexOf(hero)+1})}><Star size={16} fill={active?'currentColor':'none'}/></button>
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
function PaladinTools(){
 return <div className="cs-personal">
  <a href="#gear"><ShieldCheck size={18}/>Мой паладин</a>
  <a href="#aoe">АоЕ-бис</a>
  <a href="#talents/damage">Ротации 12/31/8</a>
  <a href="#alchemy">Алхимия и еда</a>
  <a href="#farm/packs">Большие паки</a>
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
   <Artwork hero={hero} d={d}/>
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
    const ranks=customRanks(d,tree,k.id)
    return <a key={k.id} aria-current={k===build?'page':undefined} href={classLink(hero,k.id,section)}>
     <img src={treeIcon(tree.treeIcons[k.tree])} alt="" width={38} height={38}/>
     <span><b>{k.name}</b><small>{(ranks?distribution(tree,ranks):k.totals).join('/')} · {ranks?'Свой билд':k.id==='tank'?'Пробный':roleNames[k.role]}</small></span>
    </a>
   })}
  </div>
  {hero==='paladin'&&<PaladinTools/>}
  {section!=='journal'&&<RunStatus {...props} scope={scope}/>}
  {section==='gear'&&<ClassGear {...props} hero={hero} build={build} focus={focus} key={spec}/>}
  {section==='build'&&<ClassTalents {...props} hero={hero} build={build} focus={focus} key={spec+'/'+focus}/>}
  {section==='farm'&&<ClassRoutes {...props} hero={hero} build={build} focus={focus} scope={scope} key={spec}/>}
  {section==='journal'&&<div className="cs-journal"><Journal {...props} focus={focus} scope={scope} key={spec+'/'+focus}/></div>}
  <div className="cs-credits">Иллюстрации и значки · <a href={classArtSource(hero)} target="_blank" rel="noopener noreferrer">Blizzard Entertainment</a> · <a href={tree.source} rel="noopener noreferrer" target="_blank">ForeverCraft</a></div>
 </div>
}
export function Classes({d,update,route}:{route?:ClassLocation}&Props){
 return route?<ClassProfile d={d} update={update} route={route} key={route.hero}/>:<Directory d={d} update={update}/>
}
