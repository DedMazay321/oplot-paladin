import {useEffect,useState} from 'react'
import {Check,ChevronDown,ChevronRight,Copy,Crown,ExternalLink,PackageCheck,Star,Ticket,Users} from 'lucide-react'
import {gold,type Data,type Props} from './game'
import {Box} from './ui'
import {classItems} from './class-items'
import {classLink,slots,gearIcon,slotLabel,matchesWords,wordsFor,type Hero,type ClassBuild,type Slot} from './class-model'
import {kitFor} from './class-guide'
import {hasKey,changeForStat,compareRows,choicePatch,type OutfitRow} from './class-tools'
import {bosses,gearSets,raidPlans,raidEntries,raids,raidSizes,raidSource,bonusSource,tierSource,tierQuest,setFor,palNotes} from './raid-data'
import {SearchField} from './class-routes'

const wantKey=(id:number)=>'raid-want-'+id
const tokenKey=(id:number)=>'raid-token-'+id
const headRewards=[18403,18404,18406]
const headUsed=(d:Data,id:number)=>headRewards.find(i=>i!==id&&d[hasKey(i)])
export const wowItem=(id:number)=>'https://www.wowhead.com/forever/ru/item='+id
const src=(boss:number)=>bosses[boss].fragment.startsWith('https://')?bosses[boss].fragment:raidSource+'#'+bosses[boss].fragment
const external={target:'_blank',rel:'noopener noreferrer'}
type RaidProps=Props&{hero:Hero,build:ClassBuild,rows:OutfitRow[]}

export function changeOwned(d:Data,id:number,have:boolean):Data{
 const token=raidEntries[id]?.token
 return {[hasKey(id)]:have||null,...(have&&token&&d[tokenKey(token)]?{[tokenKey(token)]:null}:{})}
}
function setCount(rows:OutfitRow[],set:number){return rows.filter(r=>setFor[r.id]===set).length}
function setLoss(rows:OutfitRow[],current:number,target:number){
 const group=setFor[current]
 if(!group||group===setFor[target])return
 const count=setCount(rows,group)
 if(gearSets[group].bonuses[count])return 'Без бонуса за '+count+' ч. · '+gearSets[group].name
}
export function SetChange({rows,after}:{rows:OutfitRow[],after:OutfitRow[]}){
 const groups=[...new Set([...rows,...after].map(r=>setFor[r.id]).filter(Boolean))]
 return <>{groups.map(set=>{
  const x=gearSets[set],count=setCount(rows,set),next=setCount(after,set)
  if(count===next)return null
  const bonus=x.bonuses[Math.max(next,count)]
  return <div key={set} className={'rd-set-change'+(bonus?next<count?' loss':' gain':'')}>
   <b>{x.name} · {count} → {next}</b>
   {bonus&&<span>{next<count?'Потеряешь бонус за ':'Откроешь бонус за '}{Math.max(next,count)} ч. {bonus}</span>}
  </div>
 })}</>
}
function Wish({id,d,update}:Props&{id:number}){
 const active=!!d[wantKey(id)]
 return <button className="rd-star" aria-label={(active?'Убрать из целей · ':'Добавить в цели · ')+classItems[id].name}
  title={active?'Убрать из целей':'Добавить в цели'} aria-pressed={active} onClick={()=>update({[wantKey(id)]:active?null:true})}>
  <Star size={17} fill={active?'currentColor':'none'}/>
 </button>
}
export function RaidInfo({hero,build,id,d,update,slot}:Omit<RaidProps,'rows'>&{id:number,slot:Slot}){
 const e=raidEntries[id],have=!!d[hasKey(id)]
 if(!e)return null
 const {boss,token,quest}=e,used=quest&&headUsed(d,id)
 const info=hero==='paladin'&&['solo','protection'].includes(build.id)?palNotes[id]?.[build.id==='solo'?0:1]:undefined
 const ready=!!token&&!!d[tokenKey(token)]
 return <div className="rd-info">
  {info&&<p>{info}</p>}
  {!!token&&<>
   <div className="rd-token"><img src={'./classes/items/'+e.tokenIcon+'.png'} width={32} height={32} alt=""/>
    <a className="link" {...external} href={wowItem(token)}>{e.tokenName}<ExternalLink size={13}/></a>
    {!have&&<button className="cs-btn" aria-pressed={ready} onClick={()=>update({[tokenKey(token)]:ready?null:true})}>
     {ready?<Check size={15}/>:<Ticket size={15}/>}Жетон в сумке</button>}
   </div>
   <p>Положи жетон в сумку. На горе Хиджал у почтового ящика возле башни найди <a className="link" {...external} href="https://www.wowhead.com/forever/ru/npc=268044">Лорена Рейвенлока</a> (68,6 / 47,6) и возьми задание.</p>
   <p>{tierQuest[slot]} Вернись и выбери «{classItems[id].name}» из комплекта «{gearSets[e.set!].name}».</p>
   {!have&&ready&&<small>Один жетон подходит нескольким специализациям. Получение вещи снимет отметку о жетоне.</small>}
  </>}
  {quest&&<p>За голову Ониксии Орда получает задание «Победа Орды». После Тралла поговори с Властителем Рунтаком в Долине Силы. В задании <a className="link" {...external} href="https://www.wowhead.com/forever/ru/quest=7491">«На виду у всех»</a> можно выбрать только одну награду.</p>}
  {used&&<strong className="negative">Уже отмечена другая награда за голову Ониксии — {classItems[used].name}.</strong>}
  {e.translated&&<small>Рабочий перевод названия. Для поиска используй номер предмета {id}.</small>}
  <div className="rd-links">
   <Wish id={id} {...{d,update}}/><a className="link" {...external} href={id===278408||id===278452?"https://www.icy-veins.com/wow-forever/nythus-the-dreambound-boss-guide/":src(boss)}>Таблица добычи<ExternalLink size={13}/></a>
   {token&&<a className="link" {...external} href={tierSource}>Задания Т1<ExternalLink size={13}/></a>}
  </div>
 </div>
}

export function SetProgress({rows,id,d}:{rows:OutfitRow[],id:number,d:Data}){
 const options=[...new Set(rows.flatMap(r=>r.options).filter(i=>setFor[i]===id))]
 const plan=setCount(rows,id)
 const relevant=rows.filter(r=>r.options.some(i=>setFor[i]===id))
 const got=Math.min(options.filter(i=>!!d[hasKey(i)]).length,relevant.filter(r=>r.options.some(i=>setFor[i]===id&&!!d[hasKey(i)])).length)
 const have=rows.filter(r=>setFor[r.id]===id&&r.have).length
 const set=gearSets[id]
 if(!set||!options.length)return null
 return <details className="rd-set panel" open={plan>0||got>0}>
  <summary><span><b>{set.name}</b><small>Выбрано {plan} · Есть в {got} из {relevant.length} яч.</small></span><ChevronDown size={16}/></summary>
  <div className="rd-set-body">
   <div className="rd-set-icons">{options.map(i=><img key={i} alt={classItems[i].name} title={classItems[i].name+(d[hasKey(i)]?' · Получено':'')} width={34} height={34}
    className={(rows.some(r=>r.id===i)?'selected ':'')+(d[hasKey(i)]?'got':'')} src={gearIcon(classItems[i])}/>)}</div>
   <p>Выбрано и получено · {have}. Золотым отмечены бонусы плана, зелёным — бонусы уже полученных частей плана.</p>
   {Object.entries(set.bonuses).map(([v,t])=><div key={v} className={'rd-bonus '+(have>=+v?'success':plan>=+v?'rd-planned':'')}><b>{v}</b><span>{t}</span></div>)}
   <a className="link" href={id>=2098&&id<=2115?bonusSource:'https://www.wowhead.com/forever/ru/item-set='+id} {...external}>Бонусы комплекта <ExternalLink size={13}/></a>
  </div>
 </details>
}
export function OtherSets({rows,d}:{rows:OutfitRow[],d:Data}){
 const used=Array.from(new Set(rows.map(r=>setFor[r.id]))).filter(id=>id&&id<2098&&setCount(rows,id)>=2)
 return <>{used.map(id=><SetProgress key={id} {...{rows,id,d}}/>)}</>
}
type Target={id:number,slot:Slot,current:number,boss:number,change?:ReturnType<typeof compareRows>,affected:Slot[]}
export function RaidList({hero,build,d,update,rows,onOpen}:RaidProps&{onOpen:()=>void}){
 const [group,change]=useState(-1),[q,setQ]=useState(''),[slot,pick]=useState('')
 const [stat,chooseStat]=useState('')
 const [missing,limit]=useState(false),[tier,onlySet]=useState(false),[stars,onlyStars]=useState(false)
 const [copied,mark]=useState(false)
 useEffect(()=>{if(copied){const timer=setTimeout(()=>mark(false),2200);return ()=>clearTimeout(timer)}},[copied])
 const plan=raidPlans[hero][build.id]
 const kit=kitFor(hero,build.id)
 const possible=slots.filter(s=>kit.items[s]?.some(n=>raidEntries[n]))
 const list:Target[]=slots.flatMap(base=>(plan.items[base]||[]).map(id=>{
  const s=possible.find(s=>s===slot&&kit.items[s]?.includes(id))||rows.find(r=>r.id===id)?.slot||base
  const choice=choicePatch(d,kit,classItems,s,id),current=rows.find(r=>r.slot===s)?.id||0
  const change=choice?compareRows(rows,choice.next,s,choice.affected):undefined
  return {id,slot:s,current,boss:raidEntries[id].boss,change,affected:choice?.affected||[]}
 }))
 const all=list.filter(x=>d[hasKey(x.id)]).length
 const fields=new Set(list.flatMap(x=>Object.keys(classItems[x.id].stats)))
 if(fields.has('Сила заклинаний')){
  fields.add('Магическое лечение')
  fields.add('Урон от заклинаний')
 }
 if(build.role==='ranged')fields.add('Сила атаки дальнего боя')
 const gain=(x:Target,key=stat)=>x.change?changeForStat(x.change.oldItem,x.change.newItem,key):{before:0,after:0,gain:0}
 const useful=[...fields].filter(k=>list.some(x=>gain(x,k).gain>0)).sort((a,b)=>a.localeCompare(b,'ru'))
 const wanted=list.filter(x=>d[wantKey(x.id)]).length
 const link=(x:Target)=>classLink(hero,build.id,'gear','raids~'+x.slot+'~'+x.id)
 const matches=list.filter(x=>{
  const i=classItems[x.id],e=raidEntries[x.id]
  return (!stat||gain(x).gain>0)&&(!missing||!d[hasKey(x.id)])&&(!tier||!!e.token)&&(!stars||d[wantKey(x.id)])&&(!slot||slot===x.slot)&&
   matchesWords(wordsFor(q),[x.id,slotLabel(hero,x.slot),i.name,i.kind,i.source,i.effect,e.tokenName,e.token,e.set&&gearSets[e.set].name,...Object.keys(i.stats)])
 })
 const visible=matches.filter(t=>group<0||bosses[t.boss].raid===group).sort((a,b)=>a.boss-b.boss)
 const top=stat?visible.reduce<Target|undefined>((best,x)=>!best||gain(x).gain>gain(best).gain?x:best,undefined):undefined
 const reset=()=>{setQ('');pick('');chooseStat('');change(-1);limit(false);onlySet(false);onlyStars(false)}
 async function copy(){
  const s=['Добыча · '+build.name,...visible.map(x=>[classItems[x.id].source,slotLabel(hero,x.slot),classItems[x.id].name,raidEntries[x.id].tokenName].filter(Boolean).join(' — '))].join('\n')
  try{await navigator.clipboard.writeText(s);mark(true)}catch{window.prompt('Скопируй список',s)}
 }
 return <div className="rd-list">
  <div className="rd-head panel">
   <div className="rd-prose">
    <h3><Crown size={18}/>С чего начать</h3><p>{plan.tip}</p>
   </div>
   <div className="rd-top">{plan.first.map(id=>{
    const i=classItems[id],x=list.find(t=>t.id===id)!
    return <a key={id} href={link(x)} onClick={onOpen}><img alt="" src={gearIcon(i)} width={42} height={42}/>
     <span><strong className={'quality-'+i.quality}>{i.name}</strong><small>{bosses[x.boss].name}</small></span>
     {d[hasKey(id)]?<Check size={16} className="success"/>:<ChevronRight size={15}/>}</a>
   })}</div>
  </div>
  {group<=0&&<details className="rd-bag panel">
   <summary><img src="./gear/294110.png" width={34} height={34} alt=""/><span>Сумка на 22 ячейки <small>Вершина Хиджала · 20 игроков · один раз</small></span><ChevronDown size={18}/></summary>
   <div><p>«Мешок многих мелочей» привязывается к персонажу. Чтобы получить его за один рейд, сдавай задания по пути.</p>
    <ol><li>После Бандалары поговори с прилетевшим вороном. Возьми <a className="link" {...external} href="https://everlookdb.com/ru/quest/93314/the-gods-of-the-summit">«Боги вершины»</a>. Перед Советом Шипов сдай задание у подножия лестницы.</li>
    <li>Возьми <a className="link" {...external} href="https://everlookdb.com/ru/quest/99600/the-darkness-below">«Тьма в глубинах»</a> до боя с Нифием. После победы сдай задание и возьми <a className="link" {...external} href="https://everlookdb.com/ru/quest/99602/the-wild-king-must-die">«Смерть Дикому Королю»</a>.</li>
    <li>После Дикого Короля вернись порталом к Нифию и забери сумку. Если сдал задание до исправления и сумку не получил, проверь бюро находок в Пиратской бухте, 28,6 / 74,8.</li></ol>
    <a className="link" {...external} href="https://www.method.gg/wow-forever/how-to-get-the-big-bauble-bag-in-wow-forever">Путь по рейду <ExternalLink size={13}/></a>
   </div>
  </details>}
  <div className="rd-layout"><div>
   <div className="rd-tabs" role="group" aria-label="Рейды">
    {['Все рейды',...raids].map((r,k)=>{
     const n=k-1,count=n<0?matches.length:matches.filter(t=>bosses[t.boss].raid===n).length
     return <button key={r} aria-pressed={n===group} onClick={()=>change(n)}>{r} <b>{count}</b></button>
    })}
   </div>
   <div className="cs-filterbar rd-filter">
    <SearchField value={q} label="Вещь, босс, жетон или характеристика" change={setQ}/>
    <label className="cs-select"><select aria-label="Слот для рейдовой замены" value={slot} onChange={e=>pick(e.target.value)}>
     <option value="">Все слоты</option>
     {possible.map(s=><option key={s} value={s}>{slotLabel(hero,s)}</option>)}
    </select><ChevronDown size={16}/></label>
    <label className="cs-select rd-sort"><select aria-label="Что повысить" title={stat||'Что повысить'} value={stat} onChange={e=>chooseStat(e.target.value)}>
     <option value="">Что повысить</option>
     {stat&&!useful.includes(stat)&&<option value={stat}>{stat}</option>}
     {useful.map(k=><option key={k} value={k}>{k}</option>)}
    </select><ChevronDown size={16}/></label>
   </div>
   <div className="rd-limits cs-chips">
    <button aria-pressed={stars} onClick={()=>onlyStars(!stars)}><Star size={15}/>Мои цели · {wanted}</button>
    <button aria-pressed={tier} onClick={()=>onlySet(!tier)}>Только Т1</button>
    <button aria-pressed={missing} onClick={()=>limit(!missing)}>Ещё нет</button>
    <button className="link" disabled={!visible.length} onClick={()=>void copy()}>{copied?<Check size={15}/>:<Copy size={15}/>}{copied?'Скопировано':'Список'} · {visible.length}</button>
   </div>
   {stat&&<div className="rd-tally" role="status">
    <div><strong>{stat} · с прибавкой {visible.length}</strong><button className="link" onClick={()=>chooseStat('')}>Убрать параметр</button></div>
    {top&&<a href={link(top)} onClick={onOpen}>
     <img src={gearIcon(classItems[top.id])} width={34} height={34} alt=""/>
     <span>Наибольшая прибавка · <strong className="success">+{gold(gain(top).gain)}</strong><br/>{classItems[top.id].name} вместо «{classItems[top.current].name}»</span><ChevronRight size={16}/>
    </a>}
    <small>Если замена затрагивает вторую руку или парный слот, его характеристики тоже входят в сравнение. Учитываются постоянные характеристики, включая общие бонусы к выбранной школе магии. Эффекты при срабатывании и комплекты оцени отдельно.</small>
   </div>}
   {!visible.length&&<div className="panel cs-empty"><PackageCheck size={22}/><p>{stars&&!wanted?'Поставь звезду рядом с нужной вещью. Она появится в твоих целях.':'По таким условиям предметов нет.'}</p><button className="link" onClick={reset}>Сбросить фильтры</button></div>}
   {raids.map((r,n)=>{
    const targets=visible.filter(x=>bosses[x.boss].raid===n)
    if(!targets.length)return null
    return <section className="rd-raid panel" key={r}>
     <div className="rd-raid-name"><h3>{r}</h3><span><Users size={15}/>{raidSizes[n]} игроков</span></div>
     {targets.map((x,j)=>{
      const {id,boss,slot:s,current}=x,i=classItems[id],e=raidEntries[id],owned=!!d[hasKey(id)]
      const used=e.quest&&headUsed(d,id)
      const delta=stat&&gain(x),loss=setLoss(rows,current,id)
      return <div key={id}>
       {boss!==targets[j-1]?.boss&&<a className="rd-boss" href={src(boss)} {...external}>{bosses[boss].name}{boss===21?' · тайник':''}<ExternalLink size={13}/></a>}
       <div className={'rd-row'+(owned?' got':'')}>
        <Box label={'Получено · '+i.name} checked={owned} toggle={()=>update(changeOwned(d,id,!owned))}/>
        <a href={link(x)} onClick={onOpen} aria-label={'Сравнить · '+i.name+' · '+slotLabel(hero,s)}>
         <img width={42} height={42} src={gearIcon(i)} alt="" loading="lazy"/>
         <span><small>{slotLabel(hero,s)} · {i.kind} · ур. {i.level}</small><strong className={'quality-'+i.quality}>{i.name}</strong>
          {e.token&&<small className={d[tokenKey(e.token)]?'success':'rd-gold'}>{d[tokenKey(e.token)]?'Жетон в сумке · ':''}Т1 · {e.tokenName}</small>}
          {e.quest&&<small className={used?'negative':'rd-gold'}>{used?'Уже выбрана другая награда':'За голову Ониксии · одна награда на выбор'}</small>}
          {e.translated&&<small>Рабочий перевод · № {id}</small>}
          {!current&&<small className="rd-gold">Сначала выбери одноручное оружие</small>}
          {!!x.affected.length&&<small className="rd-gold">Также изменится · {x.affected.map(slot=>slotLabel(hero,slot)).join(', ')}</small>}
          {[278487,278440,278990].includes(id)&&<small>{i.effect}</small>}
          {delta&&<small className="rd-rise">{stat} · <b>{gold(delta.before)} → {gold(delta.after)} (+{gold(delta.gain)})</b></small>}
          {loss&&<small className="rd-loss">{loss}</small>}
         </span>
         <span className="rd-compare">{id===current?'В комплекте':'Сравнить'}<ChevronRight size={15}/></span>
        </a>
        <Wish {...{id,d,update}}/>
       </div>
      </div>
     })}
    </section>
   })}
  </div>
  <aside className="cs-side">
   <section className="panel cs-panel rd-help">
    <h3>Добыча · {all} из {list.length}</h3>
    <progress value={all} max={list.length} aria-label="Получено рейдовых вариантов"/>
    <p>Это варианты замены по роли. Собирать все вещи не нужно. Нажми на название, чтобы сравнить с выбранной вещью и узнать, как получить замену.</p>
    <p>Выбери «Что повысить», чтобы найти прибавку к отдельной характеристике. Для блокирования есть два показателя — рейтинг шанса и величина поглощения.</p>
    <p>Звезда добавляет цель. Галочка отмечает добычу и сохраняет текущий комплект.</p>
   </section>
   <SetProgress id={plan.tier} {...{rows,d}}/>
   {plan.tier===2103&&<SetProgress id={2102} {...{rows,d}}/>}
   {plan.tier===2108&&<SetProgress id={2135} {...{rows,d}}/>}
   <OtherSets {...{rows,d}}/>
   <div className="panel cs-panel rd-refs">
    <h3>Первая фаза</h3>
    <p>Требуется рейдовая группа. Размер указан у каждого рейда. Чтобы получить часть Т1, забери жетон и выполни задание.</p>
    <a className="link" href="https://github.com/wowsims/forever/blob/master/assets/database/db.json" {...external}>Параметры вещей · WoWSims <ExternalLink size={13}/></a>
    <a className="link" href="https://www.wowhead.com/news/over-350-items-buffed-from-onyxia-barrow-deeps-hyjal-summit-in-wow-forever-384226" {...external}>Изменения вещей <ExternalLink size={13}/></a>
    <a className="link" href={raidSource} {...external}>Добыча по боссам <ExternalLink size={13}/></a>
    <a className="link" href={tierSource} {...external}>Как обменять жетон <ExternalLink size={13}/></a>
    <a className="link" href="https://worldofwarcraft.blizzard.com/en-us/news/24320506/" {...external}>Расписание рейдов <ExternalLink size={13}/></a>
   </div>
  </aside></div>
 </div>
}
