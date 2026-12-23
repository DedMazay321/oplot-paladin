import {MapPinned,ChevronRight} from 'lucide-react'
import {Workshop} from './workshop'

export function SurveyLink({base}:{base:string}){
 return <div className="wk-links">
  <Workshop/>
  <a className="scout-guide" href={'./razvedka.html?from='+encodeURIComponent(base)}>
   <MapPinned size={20} aria-hidden="true"/>
   <span><b>Ещё 28 мест фарма</b><small>8 мест для групп мобов · отдельные карты и журнал</small></span>
   <ChevronRight size={18} aria-hidden="true"/>
  </a>
 </div>
}
