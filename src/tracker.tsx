'use client'
import {SourceNote} from './source-note'
import {useEffect,useState} from 'react'
import {Classes,ClassNav} from './class-shell'
import {bios,classSections} from './class-model'
import {parseClassRoute,sectionTitles,publicPath} from './class-guide'
import {Alchemy} from './alchemy'
import {Backup} from './backup'
import {QuickSearch} from './quick-search'
import useProgress from './store'

export default function Tracker(){
 const {d,update,saved,restore,retry}=useProgress()
 const [path,visit]=useState(()=>publicPath(window.location.hash))
 const alchemy=path.split('/')[0]==='alchemy'
 const route=alchemy?undefined:parseClassRoute(path.slice(8),d)
 useEffect(()=>{
  let previous=''
  const follow=()=>{
   const next=publicPath(window.location.hash)
   if(window.location.hash&&window.location.hash!=='#'+next){
    window.history.replaceState(window.history.state,'','#'+next)
   }
   visit(next)
   const root=next.split('/').slice(0,4).join('/')
   if(previous!==root)window.scrollTo(0,0)
   previous=root
  }
  follow()
  window.addEventListener('hashchange',follow)
  return ()=>window.removeEventListener('hashchange',follow)
 },[])
 useEffect(()=>{
  const title=alchemy?'Алхимия и еда':route?bios[route.hero].name+' · '+sectionTitles[classSections.indexOf(route.section)]:'Все классы'
  document.title=title+' — Оплот'
 },[route?.hero,route?.section,alchemy])
 return <>
  <header><div className="wrap top cs-top">
   <a href="#classes" aria-label="Оплот · Все классы" className="brand"><img src="./favicon.svg" width="38" height="42" alt=""/>Оплот</a>
   <ClassNav d={d} route={route} alchemy={alchemy}/>
   <div className="tools"><QuickSearch d={d} route={route}/><Backup d={d} saved={saved} restore={restore}/></div>
  </div></header>
  <main className="wrap">
   {!saved&&<div className="warn" role="alert">Браузер не сохранил прогресс. Перед выходом скачай копию в меню «Мои данные». <button className="link" onClick={retry}>Повторить сохранение</button></div>}
   {alchemy?<Alchemy key={path} d={d} update={update} focus={path.split('/')[1]||''}/>:<Classes d={d} update={update} route={route}/>}
   <SourceNote/>
   <footer><span>Оплот <i/> ВоВ Форевер</span>
    <a href="#classes">Все классы</a><a href="#alchemy">Алхимия и еда</a>
    <a href="https://forevercraft.ru/builds/" target="_blank" rel="noopener noreferrer">Гайды по классам</a>
    <a href="https://forevermmo.ru/bis/" target="_blank" rel="noopener noreferrer">Комплекты экипировки</a>
   </footer>
  </main>
 </>
}
