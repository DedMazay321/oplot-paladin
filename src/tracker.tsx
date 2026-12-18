'use client'
import {useEffect,useRef,useState} from 'react'
import {Menu,X,Layers,Star,LayoutGrid} from 'lucide-react'
import {Classes,ClassNav} from './class-shell'
import {bios,classSections,forPaladin} from './class-model'
import {parseClassRoute,sectionTitles} from './class-guide'
import {packFarms} from './farm-data'
import {Backpack,Gem,Flame,BookOpen,Map,Compass,Network,Play,FlaskConical} from 'lucide-react'
import {Alchemy} from './alchemy'
import {Backup} from './backup'
import {Dressing} from './character'
import {Bis} from './bis'
import {Farms} from './farms'
import {Talents} from './talents'
import {Aoe} from './aoe'
import {Equipment} from './equipment'
import {Journal} from './journal'
import {RunStatus} from './run-clock'
import {QuickSearch} from './quick-search'
import {Trip} from './trip'
import useProgress from './store'
import {guide,video} from './game'

const pages=['Экипировка','Бис-лист','АоЕ-бис','Таланты','Соло-фарм','Алхимия и еда','Маршрут','Журнал фарма']
const ids=['gear','bis','aoe','talents','farm','alchemy','route','journal']
const icons=[Backpack,Gem,Flame,Network,Compass,FlaskConical,Map,BookOpen]
const shortLabels=['Вещи','Бис','АоЕ-бис','Таланты','Фарм','Еда и зелья','Заход','Журнал']
const pageHelp=['Покупки и примерка','Цели по слотам','Сборка для паков','Билды и ротации APL','Места, мобы и карты','Наборы и рецепты','Этапы и таймер','Доход и расходы']
function Sections({tab}:{tab:number}){
 const ref=useRef<HTMLDialogElement>(null)
 const close=()=>ref.current?.close()
 useEffect(()=>{
  window.addEventListener('hashchange',close)
  return ()=>window.removeEventListener('hashchange',close)
 },[])
 function visit(href:string){
  close()
  if(window.location.hash===href)window.scrollTo(0,0)
 }
 return <>
  <nav className="main-links" aria-label="Разделы">
   {pages.map((t,j)=>{
    const Icon=icons[j],href='#'+ids[j]
    return <a key={t} title={t} href={href} aria-label={t} onClick={()=>visit(href)} aria-current={tab===j?'page':undefined}><Icon size={18}/><span>{t}</span><span className="shortnav" aria-hidden>{shortLabels[j]}</span></a>
   })}
   <button className="site-index" type="button" aria-label="Все разделы" aria-haspopup="dialog" title="Все разделы" onClick={()=>ref.current?.showModal()}><Menu size={19}/><span>Ещё</span></button>
  </nav>
  <dialog ref={ref} className="section-menu" aria-label="Все разделы" onClick={e=>{if(e.target===e.currentTarget)close()}}>
   <section>
    <div><h2>Все разделы</h2><button aria-label="Закрыть меню" type="button" onClick={close}><X size={20}/></button></div>
    <div className="section-grid">
     <a href="#classes" onClick={()=>visit('#classes')}><LayoutGrid size={20}/><span>Все классы<small>Броня, билды и фарм</small></span></a>
     <a href={video} rel="noopener" target="_blank"><Play size={20}/><span>Видео<small>Соло-фарм паладином</small></span></a>
     {pages.map((t,j)=>{
      const Icon=icons[j],href='#'+ids[j]
      return <a key={t} href={href} aria-current={tab===j?'page':undefined} onClick={()=>visit(href)}>
       <Icon size={20}/><span>{t}<small>{pageHelp[j]}</small></span>
      </a>
     })}
    </div>
    <h3>Сразу к подборке</h3>
    <div className="section-jumps">
     <a href="#farm/fresh" onClick={()=>visit('#farm/fresh')}><Compass size={17}/>{packFarms.length} новых мест</a>
     <a href="#farm/packs" onClick={()=>visit('#farm/packs')}><Layers size={17}/>Большие паки</a>
     <a href="#farm/favorites" onClick={()=>visit('#farm/favorites')}><Star size={17}/>Избранное</a>
    </div>
   </section>
  </dialog>
 </>
}
export default function Tracker(){
 const {d:all,update,saved,restore,retry}=useProgress()
 const d=forPaladin(all)
 const props={d,update}
 const [tab,go]=useState(ids.length),[focus,focusItem]=useState(''),[section,setSection]=useState('')
 const isClass=tab===ids.length
 const route=isClass?parseClassRoute(focus,all):undefined
 useEffect(()=>{
  let previous=''
  const f=()=>{
   const path=window.location.hash.slice(1)
   const [name,key,part]=path.split('/')
   const root=path.split('/').slice(0,4).join('/')
   const isClasses=!name||name==='classes'
   go(isClasses?ids.length:Math.max(0,ids.indexOf(name)))
   setSection(name==='gear'?key||'':'')
   focusItem(isClasses?path.slice(8):(name==='gear'?part:key)||'')
   if(isClasses?previous!==root:(name!=='gear'||!key||key==='arms')&&name!=='farm')window.scrollTo(0,0)
   previous=root
  }
  f();window.addEventListener('hashchange',f);return ()=>window.removeEventListener('hashchange',f)
 },[])
 useEffect(()=>{
  const title=route?bios[route.hero].name+' · '+sectionTitles[classSections.indexOf(route.section)]:isClass?'Все классы':pages[tab]+' · Паладин'
  document.title=title+' — Оплот'
 },[route?.hero,route?.section,tab,isClass])
 return <Dressing {...props} deepLink={section==='arms'}>
 <header><div className={isClass?"wrap top cs-top":"wrap top"}><a href="#classes" aria-label="Оплот · Все классы" className="brand"><img src="./favicon.svg" width="38" height="42" alt=""/>Оплот</a>
 {isClass?<ClassNav d={all} route={route}/>:<Sections tab={tab}/>}
 <div className="tools"><QuickSearch d={d} classes={isClass} route={route}/><Backup d={all} saved={saved} restore={restore}/>
 {!isClass&&<a href="#classes" title="Все классы" aria-label="Все классы" className="videobtn cs-jump"><LayoutGrid size={16}/>Классы</a>}</div>
 </div></header>
 <main className="wrap">
 {isClass&&<Classes d={all} update={update} route={route}/> }
 {!saved&&<div className="warn" role="alert">Браузер не сохранил прогресс. Перед выходом скачай копию в меню «Мои данные». <button className="link" onClick={retry}>Повторить сохранение</button></div>}
 {(tab<4||ids[tab]==='alchemy')&&<RunStatus {...props}/>}
 {ids[tab]==='gear'&&<Equipment {...props} section={section} focus={focus}/>}
 {ids[tab]==='bis'&&<Bis key={focus} {...props} focus={focus}/>}
 {ids[tab]==='aoe'&&<Aoe key={focus} {...props} focus={focus}/>}
 {ids[tab]==='talents'&&<Talents {...props} focus={focus}/>}
 {ids[tab]==='farm'&&<Farms {...props} focus={focus}/>}
 {ids[tab]==='alchemy'&&<Alchemy key={focus} {...props} focus={focus}/>}
 {ids[tab]==='route'&&<Trip {...props} focus={focus}/>}
 {ids[tab]==='journal'&&<>
  <div className="subhero"><div className="server">Паладин защиты<i/>60 уровень</div><h1>Журнал фарма</h1></div>
  <Journal key={focus} focus={focus} {...props}/>
 </>}
 <footer><span>Оплот <i/> ВоВ Форевер</span>{isClass?<><a href="#classes">Все классы</a><a href="#gear">Раздел паладина</a><a href="https://forevercraft.ru/builds/" target="_blank" rel="noopener">Гайды по классам</a><a href="https://forevermmo.ru/bis/" target="_blank" rel="noopener">Комплекты экипировки</a></>:<><a href={guide} target="_blank" rel="noopener">Гайд автора</a><a href="https://forevercraft.ru/database/set/2135/" target="_blank" rel="noopener">База предметов</a></>}</footer>
 </main></Dressing>
}
