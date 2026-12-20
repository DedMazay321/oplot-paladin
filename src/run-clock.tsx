import {pairName,timerFlags} from './harvest'
import {duoLink} from './duo'
import {useEffect,useState} from 'react'
import {Timer,Square,Play,BookOpen} from 'lucide-react'
import {timerLocation,farmByTimer,logName,type Place} from './farm-data'
import {combined,startRun,clearTimer,farmLink,journalLink,type LogProfile} from './run-data'
import type {Props} from './game'

export function RunClock({d,update,route=false,finished,farm,location,scope,ore=false,herbs=false}:{herbs?:boolean,ore?:boolean,scope:LogProfile,route?:boolean,farm?:Place,location?:string,finished?:(n:number)=>void}&Props){
 const start=Number(d.timer||0)
 const [now,tick]=useState(0),[error,warn]=useState(''),[restart,confirm]=useState(false)
 useEffect(()=>{if(!start)return;tick(Date.now());const t=setInterval(()=>tick(Date.now()),1000);return()=>clearInterval(t)},[start])
 useEffect(()=>{if(!d.timed)confirm(false)},[d.timed])
 const elapsed=Math.max(0,Math.floor((now-start)/1000))
 function timer(){
  if(!start){
   if(d.timed&&!restart){confirm(true);return}
   const time=Date.now()
   confirm(false);warn('');tick(time)
   update({...startRun(farm?logName(farm):location||(route?combined:''),time,scope),timerOre:ore||null,timerHerbs:herbs||null})
   return
  }
  const min=Math.max(1,Math.round((Date.now()-start)/60000))
  if(min>1440){update(clearTimer);warn('Таймер шёл больше суток. Введи длительность вручную в журнале.');return}
  update({timer:null,timed:min});finished?.(min);warn('')
 }
 const done=!start&&!!d.timed
 const current=farmByTimer(d)
 const pair=pairName(start||done?timerFlags(d):{ore,herbs})
 const other=(start||done)&&(farm?current?.id!==farm.id:route&&location&&location!==timerLocation(d))
 const time=now<start?'…':[Math.floor(elapsed/3600),Math.floor(elapsed/60)%60,elapsed%60].map(n=>String(n).padStart(2,'0')).join(':')
 if(other)return <div className="timer routetimer"><span><Timer size={18}/>{start?time:d.timed+' мин'} · {timerLocation(d)||'Другой заход'}</span><a className="link" href={journalLink(scope)}>{start?'К таймеру':'Записать доход'}</a></div>
 return <>
 {(route&&!farm&&current&&current.id>2)&&<a className="link timer-place" href={farmLink(scope,duoLink(current.slug,!!d.timerOre,!!d.timerHerbs))}>Текущий заход · {current.name}</a>}
 <div className={'timer '+(route?'routetimer':'')+(start?' running':'')}>
  <span><Timer size={18}/>{start?time:done?'Время захода · '+d.timed+' мин':'Таймер захода'}{pair?' · '+pair:''}</span>
  {route&&done?<a className="link" href={journalLink(scope,current?duoLink(current.slug,!!d.timerOre,!!d.timerHerbs):undefined)}><BookOpen size={16}/>Записать доход</a>:
   <button className="link" type="button" disabled={restart&&done} onClick={timer}>{start?<><Square size={13} fill="currentColor"/>Остановить</>:<><Play size={13} fill="currentColor"/>{done?'Замерить заново':farm?'Начать заход':'Запустить'}</>}</button>}
 </div>
 {restart&&done&&!route&&<div className="notice restart-note">Заменить замер на {Number(d.timed)} мин? <button type="button" className="link" onClick={timer}>Начать заново</button><button type="button" className="link" onClick={()=>confirm(false)}>Отмена</button></div>}
 {error&&<p role="alert" className="negative">{error}</p>}
 </>
}

export function RunStatus({d,update,scope}:Props&{scope:LogProfile}){
 const name=timerLocation(d)
 if(!d.timer&&!d.timed)return null
 const dest=farmByTimer(d)
 const path=dest?farmLink(scope,duoLink(dest.slug,!!d.timerOre,!!d.timerHerbs)):scope.journal
 return <section className="trip-live" aria-label="Текущий заход">
  <a href={path}>{d.timer?<Timer size={18}/>:<BookOpen size={18}/>}<span>{name||'Текущий заход'}</span></a>
  <RunClock d={d} update={update} scope={scope} route farm={dest}/>
 </section>
}
