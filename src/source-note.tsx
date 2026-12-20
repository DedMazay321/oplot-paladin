import {ExternalLink} from 'lucide-react'
import {simRevision} from './sim-data'
import {raidSource} from './raid-data'
import {markets} from './market-price'

function Ref({href,label}:{href:string,label:string}){
 return <a className="link" href={href} target="_blank" rel="noopener noreferrer">{label} <ExternalLink size={12}/></a>
}
export function SourceNote(){
 return <details className="source-note">
  <summary>Источники и обновления <time dateTime="2026-12-20">20 декабря 2026</time></summary>
  <div>
   <section><h3>Билды и вещи</h3>
    <p>Проверены 46 вариантов талантов и 56 комплектов из <Ref href={'https://github.com/wowsims/forever/tree/'+simRevision} label="WoWSims Forever"/>. В карточках талантов с несколькими рангами заклинания указан ранг для 60-го уровня.</p>
    <p>Учтены <Ref href="https://news.blizzard.com/en-us/article/24315281/wow-forever-hotfixes-december-18-2026" label="исправления Blizzard"/> и <Ref href={raidSource} label="рейдовая добыча"/>. Для «Лат бремени» и «Наручей разрушения» конкретный босс пока не подтверждён.</p>
   </section>
   <section><h3>Добыча и аукцион</h3>
    <p>Уровни противников и награды сверены с <Ref href="https://everlookdb.com/data.html" label="EverlookDB"/>, материалы со зверей и ресурсов — с <Ref href="https://db.icy-veins.com/wow-forever/items/249427" label="таблицами сбора"/>. На карте отмечены возможные места появления.</p>
    <p>Цены Орды на европейском PvP-аукционе поступают с <Ref href={markets.fg.href} label="Forever Gold"/> и <Ref href={markets.tk.href} label="Auction House"/>. Время цен указано рядом с расчётом. Фактический заработок смотри в журнале после продажи.</p>
   </section>
  </div>
 </details>
}
