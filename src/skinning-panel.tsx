import {useEffect,useState} from 'react'
import {Check,ChevronDown,ChevronRight,ExternalLink,MapPin,PawPrint,Route,Share2,ShieldAlert,Target,Users,X} from 'lucide-react'
import type {Data,Props} from './game'
import type {Place} from './farm-data'
import {itineraries} from './trails'
import {OreFields,OrePreview,OrePlan} from './duo-panel'
import {forMining,oreList,type OreFilter} from './duo'
import {skinAreas,skinNames} from './skin-data'
import {fullSkill,lowSkill,mobLevel,skinBase,skinDefaults,skinFor,skinGuide,skinHas,skinKey,skinLarge,skinMax,skinNeed,skinPath,skinPreferred,skinRange,skinRewards,skinSkill,type SkinChoice,type SkinMob,type SkinPlace} from './skinning'

const pic=(id:number)=>'./gear/'+id+'.png'
const ext={target:'_blank',rel:'noopener noreferrer'}
const normal=(s:string)=>s.toLowerCase().replace(/ё/g,'е').replace(/[^а-яa-z0-9]/g,'')
const options=Object.keys(skinNames).map(Number).filter(x=>!skinBase.includes(x)).sort((a,b)=>skinNames[a].localeCompare(skinNames[b],'ru'))
const shown=(s:SkinPlace,d:Data,hideId:number,q='')=>{
 const n=skinSkill(d),id=skinPreferred(s,hideId,q),word=normal(q)
 const score=(m:SkinMob)=>(skinHas(m,id)?0:20)+(word.length>2&&normal(m.name).includes(word)?-8:0)+(n&&skinNeed(m.lo)>n?6:0)+(m.classic?.includes(id)?3:0)
 return s.mobs.slice().sort((a,b)=>score(a)-score(b))
}
const article=(n:number)=>n===1?'цель':n<5?'цели':'целей'
const goalKey=(id:number)=>'skin-goal-'+id
const countKey=(id:number)=>'skin-collected-'+id
type Choice=(v:Partial<SkinChoice>)=>void

const soloBase='#classes/paladin/solo/farm'
function ShareSkin({base,focus,place=false}:{base?:string,focus:string,place?:boolean}){
 const [sent,setSent]=useState(false)
 useEffect(()=>{setSent(false)},[focus,base])
 useEffect(()=>{
  if(!sent)return
  const stop=window.setTimeout(()=>setSent(false),2600)
  return ()=>window.clearTimeout(stop)
 },[sent])
 const url='https://dedmazay321.github.io/oplot-paladin/'+(base||soloBase)+'/'+focus
 const label=place?'Ссылка на маршрут':'Ссылка на подборку'
 async function copy(){
  try{await navigator.clipboard.writeText(url);setSent(true)}
  catch{window.prompt('Скопируй ссылку на общую версию «Оплота»',url)}
 }
 return <button type="button" className="link sk-share" onClick={()=>void copy()} title="Откроется общая версия. Личные отметки, навык и журнал остаются у тебя.">
  {sent?<Check size={15}/>:<Share2 size={15}/>}<span aria-live="polite">{sent?'Ссылка скопирована':label}</span>
 </button>
}

function Count({d,update,id}:{id:number}&Props){
 const n=Number(d[countKey(id)]||0),goal=Number(d[goalKey(id)]||0)
 const save=(key:string,value:number)=>update({[key]:Math.min(99999,Math.max(0,Math.floor(value||0)))||null})
 return <details className="sk-count">
  <summary><Target size={16}/> {goal?skinNames[id]+' · '+n+' из '+goal:'Поставить цель по количеству'}<ChevronDown size={16}/></summary>
  <div>
   <label>Нужно<input inputMode="numeric" placeholder="0" value={goal||''} maxLength={5} onFocus={e=>e.target.select()} onChange={e=>{if(/^\d*$/.test(e.target.value))save(goalKey(id),Number(e.target.value))}}/></label>
   <label>Собрано<input inputMode="numeric" placeholder="0" value={n||''} maxLength={5} onFocus={e=>e.target.select()} onChange={e=>{if(/^\d*$/.test(e.target.value))save(countKey(id),Number(e.target.value))}}/></label>
   {[1,10].map(v=><button type="button" disabled={n===99999} key={v} onClick={()=>save(countKey(id),n+v)}>+{v}</button>)}
   {goal>0&&<span role="status">{n>=goal?<><Check size={16}/> Цель достигнута</>:'Осталось '+(goal-n)}</span>}
  </div>
  {goal>0&&<progress value={Math.min(goal,n)} max={goal} aria-label={'Цель · '+skinNames[id]}/>}
  <small>Вноси добычу вручную. У каждого материала свой счётчик.</small>
 </details>
}
export function SkinFilters({d,update,choice,change,base,focus}:{choice:SkinChoice,change:Choice,base?:string,focus:string}&Props){
 const level=skinSkill(d),n=choice.ignoreSkill?0:level
 const [raw,set]=useState<string>()
 const save=(s:string)=>{
  if(!/^\d{0,3}$/.test(s))return
  const next=Math.min(300,Number(s))
  set(next?String(next):'')
  change({ignoreSkill:false,...(!next?{wholePack:false}:{})})
  if(level!==next)update({[skinKey]:next||null})
 }
 const id=choice.hideId
 const select=(hideId:number)=>change({hideId})
 const needed=id?Math.min(...skinAreas.flatMap(s=>s.mobs.filter(m=>skinHas(m,id)).map(m=>skinNeed(m.lo)))):0
 return <section className="gh-filters gh-12 sk-filters panel" aria-label="Подбор мест для снятия шкур">
  {choice.ore&&<OreFields {...{d,update,choice,change}}/>}
  {!choice.ore&&<div className="sk-picks" role="group" aria-label="Быстрый выбор кожи">
   {skinBase.map(v=><button key={v} type="button" aria-pressed={id===v} onClick={()=>select(id===v?0:v)} title={skinNames[v]}>
    <img alt="" src={pic(v)} width={24} height={24}/>{skinNames[v].replace(' кожа','').replace(' кожи','')}
   </button>)}
  </div>}
  <div className="gh-fields">
   <label className="gh-level"><span>{choice.ore?'Снятие шкур':'Мой навык'}</span><input aria-label="Навык снятия шкур" inputMode="numeric" value={raw??(level||'')} placeholder="1–300" maxLength={3}
    onFocus={e=>e.target.select()} onChange={e=>save(e.target.value)} onBlur={()=>set(undefined)} onKeyDown={e=>{if(e.key==='Enter')e.currentTarget.blur()}}/>
    {!!level&&<button type="button" aria-label="Очистить навык снятия шкур" onClick={()=>save('')}><X size={15}/></button>}
   </label>
   <label className="gh-target">
    {id?<img src={pic(id)} alt="" width={24} height={24}/>:<PawPrint size={17}/>}
    <select aria-label="Кожа, шкура или чешуя" value={id} onChange={e=>select(Number(e.target.value))}>
     <option value={0}>Вся кожа, шкуры и чешуя</option>
     <optgroup label="Кожа">{skinBase.map(i=><option key={i} value={i}>{skinNames[i]}</option>)}</optgroup>
     <optgroup label="Шкуры, чешуя и другие материалы">{options.map(i=><option key={i} value={i}>{skinNames[i]}</option>)}</optgroup>
    </select><ChevronDown size={15}/>
   </label>
   {!choice.ore&&<label className="gh-target sk-ground"><MapPin size={16}/><select aria-label="Где снимать шкуры" value={choice.ground} onChange={e=>change({ground:+e.target.value})}>
    <option value={-1}>Везде</option><option value={1}>Открытый мир</option><option value={0}>Подземелья</option>
   </select><ChevronDown size={15}/></label>}
   <button type="button" className="gh-toggle" aria-pressed={choice.bigOnly} onClick={()=>change({bigOnly:!choice.bigOnly,...(!choice.bigOnly?{bySkill:false}:{})})}><Users size={16}/>Большие паки · 5+</button>
   <button type="button" className="gh-toggle" aria-pressed={choice.bySkill} onClick={()=>change({bySkill:!choice.bySkill})}>По навыку</button>
  </div>
  <div className="sk-hint">
   {n?<><b>Доступны цели до {skinMax(n)} ур.</b>
    <label><input type="checkbox" checked={choice.wholePack} onChange={e=>change({wholePack:e.target.checked})}/>Только если доступен весь пак</label>
    {needed>n&&<span className="sk-warn">Для «{skinNames[id]}» нужен навык от {needed}.</span>}</>:level?<button type="button" className="link" onClick={()=>change({ignoreSkill:false})}>Учитывать мой навык · {level}</button>:<span>Введи навык, чтобы отсеять недоступных зверей.</span>}
   {choice.bigOnly&&!choice.bySkill&&<span>В приоритете крупные группы с подходящей добычей.</span>}
   {id>0&&<button type="button" className="link" onClick={()=>select(0)}>Все материалы <X size={13}/></button>}
   <ShareSkin {...{base,focus}}/>
  </div>
  {!!id&&<Count key={id} {...{d,update,id}}/>}
  <details className="sk-explain"><summary>Как собирать паки и читать карту</summary>
   <p>«Ссылка на подборку» откроет у друга общую версию с теми же фильтрами по материалу, размеру группы, месту, сложности и видео. Навык, цель и отметки у каждого свои.</p>
   <p>Размеры групп рассчитаны на героя 60-го уровня. Начни с числа в строке «Проба» и добавляй по одному зверю, если хватает здоровья и маны. Для больших паков подойдут участки, где можно попробовать собрать от пяти целей.</p>
   <p>Забери обычную добычу, затем сними шкуру с каждой доступной туши. Захвати нож для снятия шкур и освободи место в сумках. Цветные точки на карте показывают возможные места появления. Часть точек общая для нескольких видов.</p>
   <p>До 10-го уровня цели достаточно навыка 1. Для 11–19-го вычти 10 из уровня и умножь на 10. Для 20-го и выше умножь уровень на 5. <a className="link" href={skinGuide} {...ext}>Таблица навыка <ExternalLink size={12}/></a> · <a className="link" href="./skinning-sources.txt" {...ext}>Источники карт и добычи</a></p>
  </details>
 </section>
}

type Card={choice?:OreFilter,f:Place,d:Data,hideId?:number,q?:string}
export function SkinBadge({f,d}:Card){
 const s=skinFor[f.slug],n=skinSkill(d)
 return <span className={'farm-grade gh-badge gh-12'+(n&&n<fullSkill(s)?' gh-short':'')}>
  {n&&n<lowSkill(s)?'Навык от '+lowSkill(s):n&&n<fullSkill(s)?'Часть целей · до '+fullSkill(s):'Навык '+skinRange(lowSkill(s),fullSkill(s))}
 </span>
}
export function SkinPreview({f,d,hideId=0,q,choice}:Card){
 const s=skinFor[f.slug],id=skinPreferred(s,hideId,q),m=shown(s,d,id,q)[0]
 const loot=Array.from(new Set([skinHas(m,id)?id:0,...m.base])).filter(Boolean)
 return <div className="sk-preview">
  <div><span className={skinLarge(s)?'sk-many':''}><Users size={14}/>До {s.group} за сбор</span><small>Проба · {s.first}</small></div>
  <b>{m.name} <i>· {mobLevel(m)} ур.</i></b>
  <span>{loot.map(v=>skinNames[v]).join(' · ')}{id>0&&m.classic?.includes(id)?' · По классической версии':''}</span>
  {choice?.ore&&<OrePreview slug={f.slug} {...{d,choice}}/>}
 </div>
}
export function skinIcons(f:Place,hideId=0,q='',d:Data={},choice?:OreFilter){
 const s=skinFor[f.slug]
 if(!s)return f.loot
 const materials=[...new Set([skinPreferred(s,hideId,q),...skinRewards(s)])].filter(Boolean)
 const ore=choice?.ore?oreList(forMining(f.slug,d,choice)).map(i=>i.itemId):[]
 return [...new Set([...materials.slice(0,2),...ore,...materials])].slice(0,5)
}

function Materials({ids,m,selected}:{ids:number[],m:SkinMob,selected:number}){
 return <div className="sk-mats">{ids.map(id=><a key={id} className={selected===id?'sk-selected':''} href={'https://forevercraft.ru/database/item/'+id+'/'} {...ext} title={skinNames[id]+' · Карточка предмета'}>
  <img loading="lazy" src={pic(id)} alt="" width={27} height={27}/><span>{skinNames[id]}{m.classic?.includes(id)&&<small>Только по классической версии</small>}{m.skinLog?.includes(id)&&<small className="sk-recorded">Есть запись снятия шкуры</small>}</span>
 </a>)}</div>
}

type PanelProps=Card&{base?:string,skinSelection?:string,show:(id:number)=>void,update:Props['update']}
export function SkinPanel({f,d,hideId=0,q='',show,update,base,skinSelection,choice={ore:false,vein:0,ignoreSkill:false}}:PanelProps){
 const s=skinFor[f.slug],n=skinSkill(d),id=skinPreferred(s,hideId,q)
 const mobs=shown(s,d,id,q)
 const loot=skinRewards(s)
 return <section className="sk-hunt gh-12" aria-label="Снятие шкур с мобов">
  <div className="sk-title"><h3><PawPrint size={19}/>Снятие шкур</h3><span>Весь пак · навык {fullSkill(s)}</span>
   <ShareSkin base={base} focus={skinSelection&&(choice.ore||!id||hideId)?skinSelection+'~'+f.slug:skinPath({...skinDefaults,level:-1,hideId:id},'',f.slug)} place/>
  </div>
  <div className="sk-plan">
   <strong><Users size={16}/>Проба · {s.first} {article(s.first)} <ChevronRight size={14}/>до {s.group} за сбор</strong>
   <p>{s.tactic}</p>
   {!s.route&&<p className="sk-fine">Здесь считаем только зверей для снятия шкур. В общей тактике маршрута могут быть и другие противники.</p>}
   <div><ShieldAlert size={16}/><span>{s.risk}</span></div>
  </div>
  <OrePlan base={base||'#farm'} slug={f.slug} {...{d,show,hideId,choice}}/>
  <div className="sk-targets">
   {mobs.map(m=>{
    const [page,stop]=m.step,t=itineraries[f.slug][page]
    const lock=n&&n<skinNeed(m.lo),part=n&&!lock&&n<skinNeed(m.hi)
    return <article key={m.id} className={id&&skinHas(m,id)?'sk-candidate':''}>
     <header><div><h4>{m.name}</h4>
      <small>{mobLevel(m)} ур.{m.elite?' · Элита':''} · Навык {skinRange(skinNeed(m.lo),skinNeed(m.hi))}</small>
     </div>
     <button type="button" onClick={()=>show(m.id)} aria-label={'На карте · '+m.name}><MapPin size={16}/>На карте</button></header>
     <div className="sk-where"><Route size={14}/>{t.tab} · {stop+1}. {t.stops[stop].name}</div>
     {lock?<div className="sk-warn">Нужно ещё {skinNeed(m.lo)-n} ед. навыка для младших целей.</div>:part?<div className="sk-warn">Снимай шкуры до {skinMax(n)} ур. Для старших не хватает {skinNeed(m.hi)-n} ед.</div>:null}
     <strong>Кожа</strong><Materials ids={m.base} m={m} selected={id}/>
     {!!m.extra.length&&<><strong>Ещё можно получить</strong><Materials ids={m.extra} m={m} selected={id}/></>}
     <div className="sk-refs">
      <a className="link" href={m.source} {...ext}>Точки и таблица <ExternalLink size={12}/></a>
      <a className="link" href={m.report} {...ext}>Добыча в «Форевер» <ExternalLink size={12}/></a>
     </div>
    </article>
   })}
  </div>
  <p className="sk-fine">Число целей — ориентир для пробного захода. Сначала обыщи тела. Материалы выпадают с разной частотой, часть чешуи встречается и в обычной добыче. Зелёная подпись означает, что игроки зафиксировали этот материал при снятии шкуры. Обычная таблица добычи не всегда отделяет снятие шкуры от обыска. <a className="link" href="./skinning-sources.txt" {...ext}>Источники</a></p>
  {s.more&&<a href={s.more[1]} className="link sk-extra" {...ext}>{s.more[0]} <ExternalLink size={12}/></a>}
  {!!id&&loot.includes(id)&&<Count {...{id,d,update}}/>}
  <details className="sk-ah">
   <summary>Цены на аукционе · Европа, PvP, Орда</summary>
   <div>{loot.map(v=><a key={v} className="link" href={'https://foreverah.com/ru/eu/pvp-horde/item/'+v} {...ext}><img loading="lazy" src={pic(v)} alt="" width={24} height={24}/>{skinNames[v]}<ExternalLink size={12}/></a>)}</div>
  </details>
 </section>
}
