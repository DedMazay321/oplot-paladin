import {MapPinned,ChevronRight} from 'lucide-react'

export function SurveyLink({base}:{base:string}){
 return <a className="scout-guide" href={'./razvedka.html?from='+encodeURIComponent(base)}>
  <MapPinned size={20} aria-hidden="true"/>
  <span><b>28 новых мест фарма</b><small>8 мест для сбора групп. Отдельные карты, журнал и расчёт по одному трофею.</small></span>
  <span>Открыть карты <ChevronRight size={17} aria-hidden="true"/></span>
 </a>
}
