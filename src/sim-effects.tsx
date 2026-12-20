import {ExternalLink} from 'lucide-react'
import {simRevision} from './sim-data'
import {procRates} from './sim-procs'

const project='https://github.com/wowsims/forever/blob/'+simRevision+'/'
const num=(n:number)=>String(n).replace('.',',')
const modifiers:Record<number,string>={
 278461:'Тройной урон эффекта подтверждён в том числе на двух видах крылатых зверей. Один видимый признак, например наличие крыльев, ещё не гарантирует бонус.',
 11684:'Против орков шанс повышается до 6%.',
 11815:'Против дворфов шанс повышается до 3%.',
 14557:'В крепостях и городах шанс повышается до 10%.',
 11302:'В пустошах и проклятой местности шанс повышается до 4%.',
 278229:'Урон по нескольким врагам может дать несколько попыток. Для каждой цели, по которой попало заклинание, учитывается время его произнесения.',
 278304:'Проверка идёт отдельно по каждой поражённой цели. Потоковые заклинания по площади не вызывают этот эффект.',
}
const proofs:Record<number,string>={
 278461:'docs/evidence/EV-0323-winged-enemies-are-beasts.md',
 13375:'docs/evidence/EV-0322-always-firing-equip-procs-checked-against-the-logs.md#L116',
 276742:'sim/common/forever/stat_bonus_procs_auto_gen.go#L4468-L4473',
 278229:'docs/evidence/EV-0297-soulrip-staff-and-prism-of-duality-procs.md',
 278304:'docs/evidence/EV-0297-soulrip-staff-and-prism-of-duality-procs.md'
}
const href=(id:number)=>project+(proofs[id]||'assets/database/db.json')
const ext={target:'_blank',rel:'noopener noreferrer'}
export function ProcNote({id}:{id:number}){
 const entry=procRates[id]
 if(!entry&&!proofs[id])return null
 const pct=entry?.kind===2
 const source=entry?.status===1?'По боевым журналам':entry?.status===2?'По данным игры':'Предварительная оценка'
 return <details className="ws-rate">
  <summary>WoWSims · {entry?(pct?'шанс '+num(entry.rate)+'%':'частота '+num(entry.rate)+' в мин.'):'проверка блоков'}</summary>
  {id===276742?<p>В <a href="https://www.wowhead.com/forever/ru/spell=1308777" {...ext}>описании заклинания</a> указаны 5 секунд. В <a href={project+'docs/spell_data/procs.md#L205'} {...ext}>модели WoWSims</a> шип наносит прямой урон при блоке без этой паузы. У конкретного ремня частота в игре требует проверки.</p>:
   id===13375?<p>В выборке из 82 126 блоков у 184 персонажей ответный урон отметили в 89,5% случаев. Авторы допускают смену щита в бою. По этим данным нельзя точно определить шанс срабатывания при надетом щите.</p>:
   entry&&<p><b>{source}.</b> {pct?'Указан базовый шанс при подходящем событии.':'Это коэффициент, по которому симулятор рассчитывает шанс. Реальное число срабатываний за минуту зависит от скорости, попаданий и условий боя.'} {modifiers[id]||''} {entry.icdMs?'Внутреннее восстановление — '+num(entry.icdMs/1000)+' сек.':''}</p>}
  <a href={href(id)} className="link" {...ext}>{proofs[id]?'Разбор WoWSims':'База WoWSims'} <ExternalLink size={13}/></a>
 </details>
}
