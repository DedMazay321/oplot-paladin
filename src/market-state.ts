import {useEffect,useSyncExternalStore} from 'react'
import {marketHour,fallbackMarket,marketKey,fetchMarket,fromCache,stale,type Market} from './market-price'
import {readAdjustments,tuningKey,type Adjustment,type Adjustments,usual} from './market-estimate'

type State={market:Market,adjustments:Adjustments,read:number,now:number,busy:boolean,error:boolean,notice:string,localOnly:boolean}
const initial:State={market:fallbackMarket,adjustments:{},read:0,now:fallbackMarket.at,busy:false,error:false,notice:'',localOnly:false}
let state=initial,started=false,attempt=0
const listeners=new Set<()=>void>()
const get=()=>state
const subscribe=(notify:()=>void)=>{listeners.add(notify);return ()=>{listeners.delete(notify)}}
function change(patch:Partial<State>){
 state={...state,...patch}
 listeners.forEach(fn=>fn())
}
function stored(key:string){
 try{return window.localStorage.getItem(key)}
 catch{return null}
}
function save(key:string,value:unknown){
 try{window.localStorage.setItem(key,JSON.stringify(value));return true}
 catch{return false}
}
export function tuneRoute(key:string,value:Adjustment){
 const next={...state.adjustments}
 if(value.speed===usual.speed&&value.cost===0)delete next[key]
 else next[key]=value
 change({adjustments:next,localOnly:!save(tuningKey,next)})
}
function readLocal(){
 const cache=fromCache(stored(marketKey))
 if(cache&&cache.market.at>=state.market.at&&cache.read>=state.read)change(cache)
}
export async function refreshMarket(manual=false){
 if(state.busy)return
 const now=Date.now()
 readLocal()
 // Checking one shared market on page load/return also serves all open cards.
 if(!manual&&(now-attempt<300000||now-state.read<300000||state.read&&now-state.read<900000&&now-state.market.at<marketHour))return
 if(manual&&now-attempt<15000&&!state.error){
  change({notice:'Цены только что проверены',now})
  return
 }
 attempt=now
 change({busy:true,notice:'',now})
 const next=await fetchMarket(state.market)
 const read=Date.now()
 if(next&&next.at>=state.market.at){
  const fresh=next.at>state.market.at
  save(marketKey,{market:next,read})
  change({market:next,read,now:read,busy:false,error:false,notice:manual?(fresh?'Цены обновлены':'Новых цен пока нет'):''})
 }else change({busy:false,error:true,now:read})
}
function tick(){
 if(document.visibilityState==='hidden')return
 const now=Date.now()
 if(stale(state.market,now)!==stale(state.market,state.now)||state.notice)change({now,notice:''})
 if(now-state.read>=900000||state.error||now-state.market.at>=marketHour)void refreshMarket()
}
function detect(e:StorageEvent){
 if(e.key===marketKey)readLocal()
 if(e.key===tuningKey)change({adjustments:readAdjustments(e.newValue)})
}
let mounted=0,interval=0
function monitor(){
 if(!started){
  started=true
  change({adjustments:readAdjustments(stored(tuningKey)),now:Date.now()})
 }
 if(++mounted===1){
  document.addEventListener('visibilitychange',tick)
  window.addEventListener('storage',detect)
  interval=window.setInterval(tick,60000)
  void refreshMarket()
 }
 return ()=>{
  if(--mounted===0){
   window.clearInterval(interval)
   document.removeEventListener('visibilitychange',tick)
   window.removeEventListener('storage',detect)
  }
 }
}
export function useMarket(){
 const snapshot=useSyncExternalStore(subscribe,get,()=>initial)
 useEffect(monitor,[])
 return snapshot
}
