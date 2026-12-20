import {pairKey,pairKeys,pairName,pairNames,pairPaths,groupFlags,type PairKey} from './harvest'
import {duoLink} from './duo'
import {useState} from 'react'
import {ArrowLeft,ChartNoAxesColumn,ChevronDown,Coins,Download,Map,Plus,Search,Timer,Trophy,X} from 'lucide-react'
import {gold,type Run} from './game'
import type {LogProfile} from './run-data'
import {rankGroups,rankDefaults,ranking,exportRanking,income,hour,type RankGroup,type RankedPlace} from './rank-data'

const period=[[0,'Всё время'],[7,'7 дней'],[30,'30 дней'],[90,'90 дней']] as const
const minutes=(n:number)=>n<60?n+' мин':Math.floor(n/60)+' ч'+(n%60?' '+n%60+' мин':'')
const stamp=(s:string)=>s.split('-').reverse().join('.')
const rate=(n:number)=>gold(hour(n))+' з./ч'
const label=(n:number)=>n<0?'negative':n>0?'success':''
const runsText=(n:number)=>n+' '+(n%100>=11&&n%100<=14?'заходов':n%10===1?'заход':n%10>1&&n%10<5?'захода':'заходов')
const buildName=(i:number,labels:string[])=>labels[i]||'Без сборки'
function save(rows:RankedPlace[]){
 const url=URL.createObjectURL(new Blob([exportRanking(rows)],{type:'text/csv;charset=utf-8'}))
 const a=document.createElement('a')
 a.href=url
 a.download='Оплот-рейтинг-мест.csv'
 document.body.appendChild(a)
 a.click()
 a.remove()
 setTimeout(()=>URL.revokeObjectURL(url),2000)
}

function Row({s,index,largest,base,log,labels}:{s:RankedPlace,index:number,largest:number,base:string,log:string,labels:string[]}){
 const [more,setMore]=useState(false)
 const modes=pairKeys.map(k=>({k,...income(s.list.filter(r=>pairKey(r)===k))})).filter(m=>m.count)
 const plain=income(s.list.filter(r=>pairKey(r)==='plain')),flags=groupFlags(s.list)
 const target=s.f?base+'/'+duoLink(s.f.slug,flags.ore,flags.herbs):''
 const history=log+(s.f?'/'+duoLink(s.f.slug,flags.ore,flags.herbs):s.name==='Оружейная и Собор'?'/monastery':'')
 return <details className="rn-row">
  <summary>
   <span className="rn-number">{index+1}</span>
   <span className="rn-name"><strong>{s.name}</strong><small>{s.f?.zone||'Сводная запись'}{s.count<3&&<em>Мало данных</em>}</small></span>
   <span className="rn-ratio" aria-hidden="true"><i className={s.rate<0?'rn-loss':''} style={{width:Math.abs(s.rate)*100/largest+'%'}}/></span>
   <span className="rn-sample"><b>{runsText(s.count)}</b><small>{minutes(s.minutes)}</small></span>
   <span className="rn-net"><b className={label(s.net)}>{gold(s.net)} з.</b><small>{stamp(s.latest)}</small></span>
   <strong className={'rn-rate '+label(s.net)}>{rate(s.rate)}</strong>
   <ChevronDown size={16}/>
  </summary>
  <div className="rn-detail">
   <div className="rn-ledger"><span>Добыча <b>{gold(s.loot)} з.</b></span><span>Расходы <b>{gold(s.cost)} з.</b></span><span>Чистыми <b>{gold(s.net)} з.</b></span><span>В среднем <b>{gold(Math.round(s.minutes*10/s.count)/10)} мин</b></span></div>
   {!!modes.length&&<div className="rn-mode">
    {modes.map(m=><span key={m.k}>{pairNames[m.k]} · {runsText(m.count)} · <b>{rate(m.rate)}</b></span>)}
    {plain.count>0&&<span>Без отметки · {runsText(plain.count)} · <b>{rate(plain.rate)}</b></span>}
   </div>}
   <div className="rn-recent">
    {(more?s.list:s.list.slice(0,4)).map((r,i)=><div key={i}>
     <span>{stamp(r.date)}</span><span>{buildName(r.build||0,labels)}{pairName(r)?' · '+pairName(r):''}</span><span>{minutes(r.minutes)}</span>
     <b className={label(r.loot-r.cost)}>{gold(income([r]).net)} з.</b>
    </div>)}
   </div>
   <div className="rn-links">
    {s.count>4&&<button type="button" className="link" onClick={()=>setMore(!more)}>{more?'Свернуть историю':'Все заходы · '+s.count}</button>}
    {target&&<a className="link" href={target}><Map size={15}/>Карта и путь</a>}
    <a className="link" href={history}><Plus size={15}/>Записать заход</a>
   </div>
  </div>
 </details>
}

export function Ranking({runs,labels,scope,initial}:{initial?:PairKey,runs:Run[],labels:string[],scope?:LogProfile}){
 const log=scope?.journal||'#journal',base=scope?.farm||'#farm'
 const [filter,set]=useState(()=>({...rankDefaults,group:initial||rankDefaults.group}))
 const {rows,total}=ranking(runs,filter)
 const pair=pairKeys.find(k=>k===filter.group),suffix=pair?'/'+pairPaths[pair]:''
 const builds=[...new Set(runs.map(r=>r.build||0))].sort((a,b)=>a-b)
 const largest=Math.max(.00001,...rows.map(s=>Math.abs(s.rate)))
 const best=rows[0]
 const active=Object.keys(rankDefaults).some(k=>filter[k as keyof typeof filter]!==rankDefaults[k as keyof typeof filter])
 return <section className="rn" aria-label="Рейтинг мест">
  <div className="rn-top">
   <div><a className="link" href={log}><ArrowLeft size={15}/>Журнал заходов</a>
   <h2><Trophy size={22}/>Рейтинг мест</h2></div>
   <div className="rn-links">{rows.length>0&&<button className="link" onClick={()=>save(rows)}><Download size={15}/>Скачать рейтинг</button>}
    <a className="rn-add" href={log+suffix}><Plus size={16}/>Добавить заход</a></div>
  </div>
  {runs.length===0?<div className="panel rn-empty">
   <ChartNoAxesColumn size={34}/><h3>{pair?pairNames[pair]+' · пока нет заходов':'Здесь появятся твои результаты'}</h3>
   <p>Запиши время захода, выручку от проданной добычи и расходы на ремонт и расходники. После первого захода увидишь чистый доход в час.</p>
   <div className="rn-links"><a className="link" href={base+suffix}><Map size={16}/>Выбрать место</a><a className="link" href={log+suffix}><Plus size={16}/>Записать результат</a></div>
  </div>:<>
   <div className="panel rn-tools">
    <div className="rn-head"><div className="rn-period" role="group" aria-label="Период рейтинга">{period.map(([n,s])=><button type="button" key={n} aria-pressed={filter.days===n} onClick={()=>set({...filter,days:n})}>{s}</button>)}</div>
    {active&&<button className="link" type="button" onClick={()=>set(rankDefaults)}><X size={14}/>Сбросить</button>}</div>
    <div className="rn-fields">
     <label><Search size={16}/><input aria-label="Поиск в рейтинге" placeholder="Место или зона" type="search" value={filter.term} onChange={e=>set({...filter,term:e.target.value})}/></label>
     <select value={filter.group} onChange={e=>set({...filter,group:e.target.value as RankGroup})} aria-label="Вид фарма">{Object.entries(rankGroups).map(([v,s])=><option key={v} value={v}>{s}</option>)}</select>
     <select value={filter.build} onChange={e=>set({...filter,build:+e.target.value})} aria-label="Сборка в рейтинге"><option value="-1">Все сборки</option>{builds.map(v=><option value={v} key={v}>{buildName(v,labels)}</option>)}</select>
     <select value={filter.min} onChange={e=>set({...filter,min:+e.target.value})} aria-label="Минимум заходов"><option value="1">От 1 захода</option><option value="3">От 3 заходов</option><option value="5">От 5 заходов</option><option value="10">От 10 заходов</option></select>
    </div>
   </div>
   {!best?<div className="panel rn-empty" role="status"><h3>По этим условиям пока нет мест</h3><p>Попробуй увеличить период или уменьшить число заходов.</p><button className="link" onClick={()=>set(rankDefaults)}>Показать все результаты</button></div>:<>
    <div className="rn-cards" aria-live="polite">
     <div className="panel"><span><Trophy size={16}/>{best.net>0?'Лучшее место':best.net<0?'Меньше всего потерь в час':'Лучший результат'}</span><strong>{best.name}</strong><small>{rate(best.rate)} · {runsText(best.count)}</small></div>
     <div className="panel"><span><Coins size={16}/>Среднее за час</span><strong className={label(total.net)}>{rate(total.rate)}</strong><small>Чистыми {gold(total.net)} з.</small></div>
     <div className="panel"><span><Timer size={16}/>Время фарма</span><strong>{minutes(total.minutes)}</strong><small>{runsText(total.count)} · Мест {rows.length}</small></div>
    </div>
    <div className="panel rn-list">
     <div className="rn-label"><span>№</span><span>Место и зона</span><span/><span>Заходы</span><span>Чистыми</span><span>Золото в час ↓</span><span/></div>
     {rows.map((s,i)=><Row key={s.name} {...{s,index:i,largest,base,log,labels}}/>)}
    </div>
    <p className="rn-note">Нажми на место, чтобы посмотреть расчёт. Из всей выручки вычитаем расходы, делим на общее время в минутах и умножаем на 60. Короткий удачный заход может завысить результат. Для сравнения выбери от трёх заходов.</p>
   </>}
  </>}
 </section>
}
