'use client'
import {useEffect,useState} from 'react'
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
export default function Tracker(){
 const {d,update,saved,restore,retry}=useProgress()
 const props={d,update}
 const [tab,go]=useState(0),[focus,focusItem]=useState(''),[section,setSection]=useState('')
 useEffect(()=>{const f=()=>{const [name,key,part]=window.location.hash.slice(1).split('/')
  go(Math.max(0,ids.indexOf(name)));setSection(name==='gear'?key||'':'');focusItem((name==='gear'?part:key)||'')
  if((name!=='gear'||!key||key==='arms')&&name!=='farm')window.scrollTo(0,0)};f();window.addEventListener('hashchange',f);return ()=>window.removeEventListener('hashchange',f)},[])
 return <Dressing {...props} deepLink={section==='arms'}>
 <header><div className="wrap top"><a href="#gear" className="brand"><img src="./favicon.svg" width="38" height="42" alt=""/>Оплот</a>
 <nav aria-label="Разделы">{pages.map((t,j)=>{const Icon=icons[j];return <a key={t} title={t} href={'#'+ids[j]} aria-label={t} onClick={()=>{if(window.location.hash==='#'+ids[j])window.scrollTo(0,0)}} aria-current={tab===j?'page':undefined}><Icon size={18}/><span>{t}</span><span className="shortnav" aria-hidden>{['Вещи','Бис','АоЕ-бис','Таланты','Фарм','Зелья','Заход','Журнал'][j]}</span></a>})}</nav>
 <div className="tools"><QuickSearch d={d}/><Backup d={d} saved={saved} restore={restore}/>
 <a href={video} target="_blank" rel="noopener" className="videobtn"><Play size={14} fill="currentColor"/>Видео</a></div>
 </div></header>
 <main className="wrap">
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
 <footer><span>Оплот <i/> ВоВ Форевер</span><a href={guide} target="_blank" rel="noopener">Гайд автора</a><a href="https://forevercraft.ru/database/set/2135/" target="_blank" rel="noopener">База предметов</a></footer>
 </main></Dressing>
}
