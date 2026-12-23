import {ExternalLink} from 'lucide-react'
import {simRevision} from './sim-data'
import {raidSource} from './raid-data'
import {markets} from './market-price'

function Ref({href,label}:{href:string,label:string}){
 return <a className="link" href={href} target="_blank" rel="noopener noreferrer">{label} <ExternalLink size={12}/></a>
}
export function SourceNote(){
 return <details className="source-note">
  <summary>Источники и обновления <time dateTime="2026-12-23">23 декабря 2026</time></summary>
  <div>
   <section><h3>Таланты и экипировка</h3>
    <p>Проверены 45 вариантов талантов и 59 комплектов для 60-го уровня по <Ref href={'https://github.com/wowsims/forever/tree/'+simRevision+'/ui/specs'} label="WoWSims Forever"/>. Обновлены чары в 13 комплектах. <Ref href="https://www.wowhead.com/forever/news/arcanum-of-rapidity-enchant-buffed-for-casters-in-wow-forever-hotfix-384328" label="Камень стремительности"/> теперь ускоряет и произнесение заклинаний.</p>
    <p>Учтены <Ref href="https://eu.forums.blizzard.com/en/wow/t/mage-tuning-incoming-23-december/653109" label="правки мага в Европе"/> и <Ref href="https://www.wowhead.com/forever/news/nerfs-to-dragonbreath-chili-and-oil-consumables-in-wow-forever-384329" label="изменения масел и чили"/>. В <Ref href={raidSource} label="рейдовой добыче"/> уточнены две награды <Ref href="https://www.icy-veins.com/wow-forever/nythus-the-dreambound-boss-guide/" label="Нифия"/>. Для «Наручей разрушения» босс пока не подтверждён.</p>
   </section>
   <section><h3>Фарм и цены</h3>
    <p>Добавлены 24 маршрута. В 17 подземельях отмечены 82 редкие вещи для продажи. Их цены не входят в доход за час. <Ref href="https://www.wowhead.com/forever/news/another-mage-gold-farm-removed-shapers-terrace-hotfixed-in-wow-forever-384321" label="Терраса Создателя"/> исключена из больших сборов. У <Ref href="https://www.wowhead.com/forever/news/another-solo-farm-bites-the-dust-rogue-dmt-nerfed-384327" label="дани Гордока"/> изменились условия для разбойников.</p>
    <p>Предметы и уровни проверены по <Ref href="https://everlookdb.com/data.html" label="EverlookDB"/>. Для 133 маршрутов и 102 видов зверей обновлены количества материалов по <Ref href="https://wowgoldscout.com/" label="журналам добычи"/>. В расчёте каждого места указаны источники и допущения.</p>
    <p>Выкуп за штуку на аукционе Орды в Европе PvP проверяем через <Ref href={markets.fg.href} label="Forever Gold"/> и <Ref href={markets.tk.href} label="Auction House"/>. Время цен указано отдельно. Для фактического дохода запиши в журнал продажи и расходы.</p>
   </section>
  </div>
 </details>
}
