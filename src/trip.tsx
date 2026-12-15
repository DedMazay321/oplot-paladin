import {useState} from 'react'
import {Backpack,Check,ChevronDown,Compass,Coins,Droplets,Footprints,Info,Map,Network,RotateCcw,ShieldAlert,ShieldCheck,Star,TrendingUp} from 'lucide-react'
import {FarmMap} from './farm-map'
import {View} from './farms'
import {farmByLog,farms,favKey,logName,material,stages,timerId,timerLocation,types,allRuns,type Place} from './farm-data'
import {combined,mapKey,routeLocation,routePath,stepId,settings,builds,rotationName} from './run-data'
import {readHands,describe,original} from './hands'
import {detailUrl} from './aoe-data'
import {RunClock} from './run-clock'
import {routeKeys} from './plan'
import {inventory,videoIds,stock,setStock} from './consumables'
import {Bar,Row,Stamp} from './ui'
import {type Change,type Props,route,supplies,totals,gold} from './game'

function Planner({d,update,name}:{name:string}&Props){
 const favs=farms.filter(f=>d[favKey(f)])
 const options=(list:Place[])=>list.map(f=><option key={f.id} value={logName(f)}>{f.name}</option>)
 return <label className="trip-picker">
  <span>Выбрать маршрут</span>
  <span className="select">
   <select aria-label="Выбрать маршрут" value={name} onChange={e=>{
    const location=e.target.value
    update({lastRoute:timerId(location)})
    window.location.hash=routePath(location)
   }}>
    <option value={combined}>{combined}</option>
    {favs.length>0&&<optgroup label="Избранное">{options(favs)}</optgroup>}
    {types.map((label,i)=>{
     const choices=farms.filter(f=>f.type===i&&!d[favKey(f)])
     return choices.length?<optgroup key={i} label={label}>{options(choices)}</optgroup>:null
    })}
   </select><ChevronDown size={18}/>
  </span>
 </label>
}

function Loadout({d}:Pick<Props,'d'>){
 const h=readHands(d),hasShield=!!(h.off&&h.main&&h.main!==original.main)
 const {build,apl,rotationLink}=settings(d)
 return <div className="trip-kit">
  <a href="#gear/arms" title={describe(h)}>{hasShield?<ShieldCheck size={18}/>:<ShieldAlert size={18}/>}
   <span><small>На персонаже</small>{hasShield?'Одноручка и щит':h.main===original.main?'Двуручник · сменить':!h.off?'Выбрать щит':'Выбрать оружие'}</span>
  </a>
  <a href={build?'#talents/mine':'#talents/universal'}><Network size={18}/><span><small>Таланты</small>{build?builds[build]:'Выбрать сборку'}</span></a>
  <a href={rotationLink}><Droplets size={18}/><span><small>Ротация APL</small>{rotationName(apl)||'Настроить экономию'}</span></a>
 </div>
}

function Progress({d,update,f}:{f?:Place}&Props){
 const [confirm,ask]=useState(false)
 const keys=f?f.steps.map((_,i)=>stepId(f.slug,i)):routeKeys
 const n=keys.filter(k=>d[k]).length
 const maps=f?[f.slug]:['armory','cathedral']
 const canReset=!!n||maps.some(slug=>d[mapKey(slug)])
 function reset(){
  update(Object.fromEntries([...keys,...maps.map(mapKey)].map(k=>[k,null])))
  ask(false)
 }
 return <div className="panel trip-tasks">
  <div className="heading"><Footprints size={19}/><h2>Этапы захода</h2><b>{n} / {keys.length}</b></div>
  <Bar val={n} max={keys.length}/>
  {f?f.steps.map((name,i)=><Row key={i} {...{d,update,name}} id={keys[i]}/>):route.map((part,i)=><section key={part.title}>
   <div className="trip-part"><b>{part.title}</b><Stamp time={part.time}/></div>
   {part.list.map((name,j)=><Row key={j} {...{d,update,name}} id={'r'+i+'-'+j}/>)}
  </section>)}
  <div className="trip-reset">
   {confirm?<><span>Сбросить этапы и точки на карте этого маршрута? Таймер и записи останутся.</span>
    <button className="link" onClick={reset}>Сбросить</button><button onClick={()=>ask(false)}>Отмена</button></>:
    <>{n===keys.length&&<span className="success"><Check size={16}/> Все этапы пройдены</span>}
    <button className="link" disabled={!canReset} onClick={()=>ask(true)}><RotateCcw size={15}/>Начать с первого этапа</button></>}
  </div>
 </div>
}

function Loot({f}:{f:Place}){
 return <section className="panel trip-rewards">
  <div className="heading"><Coins size={19}/><h2>Что забирать</h2></div>
  <div>{f.loot.map(id=><a target="_blank" rel="noopener" key={id} href={detailUrl(id)}><img alt="" src={'./gear/'+id+'.png'} width="30" height="30"/>{material[id]}</a>)}</div>
  <p>{f.sell}</p>
 </section>
}

export function Trip({d,update,focus}:Props&{focus:string}){
 const bag=inventory(d)
 const name=routeLocation(d,focus),f=farmByLog(name)
 const [wing,switchWing]=useState(0)
 const shown=f||farms[wing]
 const stats=allRuns(totals(d).runs,name),live=timerLocation(d)
 const runningHere=live===name
 const fav=!!d[favKey(shown)]
 const progress:Change=patch=>update({...patch,lastRoute:timerId(name)})
 return <section className="trip">
  <div className="trip-hero">
   <View f={shown}/>
   <div className="trip-heading">
    <div className="trip-eyebrow"><Map size={16}/>{shown.zone}<i/>{f?stages[shown.level]:'По видео'}</div>
    <h1>{f?f.name:name}</h1>
    <p>{f?f.subtitle:'Монастырь Алого ордена · оба крыла за один заход'}</p>
   </div>
   <Planner {...{d,update,name}}/>
  </div>
  <div className="trip-bar">
   <RunClock d={d} update={update} route farm={f} location={name}/>
   <div className="trip-rate"><TrendingUp size={17}/>{stats.count?<a href={'#journal/'+(f?.slug||'monastery')}>{gold(stats.rate!)} з./ч · Заходов {stats.count}</a>:<span>Доход появится после захода</span>}</div>
   {live&&!runningHere?<a className="link" href={routePath(live)}>К текущему заходу</a>:<a className="link" href="#farm">Все места</a>}
  </div>
  {shown.type!==2&&<Loadout d={d}/>}
  <div className="trip-grid">
   <div className="trip-map">
    <div className="trip-options">
     {!f?<div role="group" aria-label="Карта крыла">{farms.slice(0,2).map((w,i)=><button key={i} onClick={()=>switchWing(i)} aria-pressed={i===wing}>{w.name}</button>)}</div>:
     <button className="trip-fav" aria-pressed={fav} onClick={()=>update({[favKey(shown)]:!fav})}><Star size={16} fill={fav?'currentColor':'none'}/>{fav?'В избранном':'В избранное'}</button>}
     <a className="link" href={'#farm/'+shown.slug}><Compass size={15}/>О месте</a>
    </div>
    <FarmMap key={shown.slug} f={shown} d={d} update={progress}/>
    <div className="trip-notice"><Info size={17}/><span>{shown.access}</span></div>
    <Loot f={shown}/>
   </div>
   <div className="trip-side">
    <Progress key={name} f={f} d={d} update={progress}/>
    <p className="trip-risk"><ShieldAlert size={18}/>{shown.risk}</p>
    <a className="panel trip-supplies" href="#alchemy">
     <Backpack size={21}/><span>Алхимия и еда<small>{bag.kit.title} · Собрано {bag.done} из {bag.planned.length}</small></span>
     <span>{bag.wanted.length?'Добрать '+bag.wanted.length:'Открыть'} →</span>
    </a>
    {!f&&<><section className="panel sidecard"><div className="heading"><ShieldCheck size={20}/><h2>Если здоровье падает</h2></div>
     <p>Повернись лицом к группе. Используй «Божественный щит», затем «Божественное одобрение» и «Свет небес». Пока действует «Воздержанность», «Щит храмовника» недоступен.</p><Stamp time={1145}/>
    </section>
    <section className="panel tree"><div className="heading"><Backpack size={19}/><h2>Расходники из видео</h2><Stamp time={698}/></div>
     <div className="notice">Галочка означает, что есть хотя бы одна штука. Снятие отметки обнуляет запас. <a className="link" href="#alchemy">Изменить количество</a></div>
     {supplies.map((s,i)=>{
      const id=videoIds[i],key='supply'+i
      return id?<Row key={key} id={key} name={s} d={{[key]:stock(d,id)>0}} update={patch=>update(setStock(id,patch[key]?1:0))}/>:
       <Row {...{d,update}} key={key} id={key} name={s}/>
     })}
    </section></>}
   </div>
  </div>
 </section>
}
