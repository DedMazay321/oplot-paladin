import {ExternalLink,RefreshCw} from 'lucide-react'
import {buyout,markets,stale} from './market-price'
import {useMarket,refreshMarket} from './market-state'
const date=(t:number)=>new Date(t).toLocaleString('ru-RU',{timeZone:'UTC',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})+' UTC'
export function PriceStamp({id}:{id?:number}){
 const {market,now,busy,notice,error,read}=useMarket()
 const amount=id?buyout(market,id):undefined
 const tag=stale(market,now)?'Цены устарели':error?'Обновить не удалось':!read&&!busy?'Сохранённые цены':''
 const src=markets[market.source]
 return <div className="price-stamp">
  {id&&<strong>{amount!==undefined?'Выкуп от '+amount.toLocaleString('ru-RU',{maximumFractionDigits:4})+' з.':'Нет точной цены'}</strong>}
  <a aria-label={'Цены аукциона · '+src.name} title={src.name} href={src.href} rel="noopener noreferrer" target="_blank">Орда · Европа PvP <ExternalLink size={13}/></a>
  <span>{date(market.at)}</span>
  <button type="button" className="link" disabled={busy} onClick={()=>void refreshMarket(true)}><RefreshCw size={14}/>{busy?'Проверяю…':'Обновить цены'}</button>
  <span className={tag?'price-alert':''} role="status">{busy?'':tag||notice}</span>
 </div>
}
