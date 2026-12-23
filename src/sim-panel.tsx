import {useEffect,useState} from 'react'
import {Check,ChevronDown,Copy,ExternalLink,Gem,Network,PackageCheck,Undo2} from 'lucide-react'
import type {Data,Props} from './game'
import {Box} from './ui'
import {ProcNote} from './sim-effects'
import {classBuilds} from './class-builds'
import {bios,treeIcon,type Role,classLink,slots,gearIcon,slotLabel,type ClassBuild,type Hero} from './class-model'
import {classTrees} from './class-trees'
import {classItems} from './class-items'
import {kitFor} from './class-guide'
import {hasKey,outfitPatch,type OutfitRow} from './class-tools'
import {changeOwned} from './class-raids'
import {raidEntries} from './raid-data'
import {simDate,simSource,simHome,patchUrl,simSets,simSwaps,simEnchants,type SimSpec} from './sim-data'
import {profilesFor,simDigits,simSplit,sameBuild,selectedPreset,setChoices,setSlots} from './sim-profiles'

const ext={target:'_blank',rel:'noopener noreferrer'}
type Group={hero:Hero,build:ClassBuild}
const talents=(hero:Hero,spec:string,code:string)=>classLink(hero,spec,'build','v1-'+simDigits(classTrees[hero],code).join(''))
const gear=(hero:Hero,spec:string,idx:number)=>classLink(hero,spec,'gear','bis~'+idx)
function CopyText({value,title}:{value:string,title:string}){
 const [done,set]=useState(false)
 useEffect(()=>{if(done){const timer=setTimeout(()=>set(false),2300);return ()=>clearTimeout(timer)}},[done])
 async function copy(){
  try{await navigator.clipboard.writeText(value);set(true)}catch{window.prompt(title,value)}
 }
 return <button className="link" onClick={()=>void copy()}>{done?<Check size={15}/>:<Copy size={15}/>}{done?'Скопировано':title}</button>
}
function References({config,path}:{config:SimSpec,path:string}){
 return <>
  {config.sim&&!config.testing&&<a className="link" {...ext} href={simHome+config.sim+'/'}>Симулятор <ExternalLink size={13}/></a>}
  <a className="link" href={simSource(path)} {...ext}>Исходный профиль <ExternalLink size={13}/></a>
 </>
}
function OtherSpec({hero,build,equipment=false}:Group&{equipment?:boolean}){
 const link=hero==='paladin'&&build.id==='solo'?['protection','Защита для группы']:hero==='mage'&&build.id==='blizzard'?['frost','Лёд для одной цели']:undefined
 if(!link)return null
 return <a className="link" href={classLink(hero,link[0],equipment?'gear':'build',equipment?'bis':'')}>{link[1]} · WoWSims</a>
}
export function SimTalents({hero,build,a,current,preview}:Group&{a:number[],current:number[],preview:boolean}){
 const config=profilesFor(hero,build.id),t=classTrees[hero]
 const find=(r:number[])=>config.choices.find(c=>sameBuild(simDigits(t,c.code),r))
 const selected=find(a),mine=find(current),ref=selected||config.choices[0]
 if(!ref)return <div className="ws-info">
  <p>{build.focus}</p><p>{config.note}</p>
  <OtherSpec {...{hero,build}}/>
 </div>
 const label=selected===config.choices[0]?build.focus:selected?.tip
 const diff=preview?t.nodes.flatMap((n,i)=>a[i]!==current[i]?[n.name+' '+current[i]+' → '+a[i]]:[]):[]
 return <section className="ws-info panel" aria-label="Билды WoWSims">
  <div className="ws-line">
   <h3><Network size={18}/>WoWSims Forever <small>60 ур. · {simDate}</small></h3>
   {config.testing&&<strong className="ws-alert">Тестовые таланты</strong>}
   {selected?.items.length?<a className="link" href={gear(hero,build.id,selected.items[0])}>Бис для билда</a>:null}
  </div>
  <nav className="ws-choices" aria-label="Варианты талантов">
   {config.choices.map(c=><a key={c.code} aria-current={c===selected?'true':undefined}
    href={c===mine?classLink(hero,build.id,'build'):talents(hero,build.id,c.code)}>
    {c===mine&&<Check size={14} aria-label="Мой вариант"/>}{c.label} <b>{simSplit(c.code)}</b>
   </a>)}
   {!mine&&<a href={classLink(hero,build.id,'build')} aria-current={!preview?'true':undefined}><Check size={14}/>Мои таланты</a>}
  </nav>
  <p>{label||'Показана своя раскладка. Выбери вариант WoWSims, чтобы увидеть разницу перед заменой.'}</p>
  {selected===config.choices[0]&&selected.tip!==label&&<p>{selected.tip}</p>}
  {config.testing&&<p>Таланты взяты из тестового профиля лекаря. Полного набора вещей и расчёта лечения для него пока нет.</p>}
  {hero==='mage'&&<details className="ws-diff"><summary>Европа · изменения мага 23 декабря</summary>
   <p>В данных клиента 1.60.1.71619 уже повышен базовый урон отдельных заклинаний. Проценты ниже взяты из объявления Blizzard для Европы. Прибавка к общему урону зависит от экипировки и ротации.</p>
   <ul><li>Тайная магия. «Чародейские снаряды» +13%, «Чародейская вспышка» +14%, «Чародейский гнев» +19%.</li>
   <li>Огонь. «Огненная глыба» +11% и «Огненный шар» +13% только при попадании. «Огненный взрыв» +9%, «Ожог» +12%.</li></ul>
   <p>«Снежной бури» в списке нет. Для фарма ставь её там, где видишь самих противников. Из-за угла сначала выведи их на открытое место.</p>
   <a className="link" href="https://eu.forums.blizzard.com/en/wow/t/mage-tuning-incoming-23-december/653109" {...ext}>Объявление Blizzard</a>
  </details>}
  {diff.length>0&&<details className="ws-diff"><summary>Изменения в талантах · {diff.length}</summary><ul>{diff.map(item=><li key={item}>{item}</li>)}</ul></details>}
  <div className="ws-links">
   {selected&&<CopyText key={selected.code} title="Скопировать код талантов" value={selected.code}/>}
   {selected&&<References config={config} path={selected.p}/>}
   <a className="link" href={patchUrl} {...ext}>Правки игры <ExternalLink size={13}/></a>
   <a className="link" href="./WoWSims-LICENSE.txt" {...ext}>Лицензия</a>
  </div>
 </section>
}

export function SimDirectory({shown,role}:{shown:Hero[],role:Role|''}){
 const groups=shown.flatMap(h=>classBuilds[h].filter(b=>!role||b.role===role).flatMap(b=>{
  const config=profilesFor(h,b.id)
  return config.choices.length?[{h,b,config}]:[]
 }))
 const all=groups.flatMap(g=>g.config.choices)
 const sets=new Set(all.flatMap(c=>c.items))
 if(!all.length)return null
 return <details className="panel ws-library">
  <summary><Network size={18}/><b>Билды и бис-листы WoWSims</b>
   <span>Таланты · {all.length}</span><span>Комплекты · {sets.size}</span><ChevronDown size={17}/>
  </summary>
  <div className="ws-shelf">
   <p>Профили для 60-го уровня от {simDate} года. Выбери роль и тип брони выше, чтобы сократить список. Нажми на раскладку для просмотра. Изменения сохранятся после подтверждения.</p>
   {groups.map(({h,b,config})=><div key={h+b.id} className="ws-group">
    <div><img src={treeIcon(classTrees[h].treeIcons[b.tree])} alt="" width={36} height={36}/>
     <span><b>{bios[h].name}</b><small>{b.name}</small></span></div>
    <div className="ws-choices">{config.choices.map(c=><a key={c.code} href={talents(h,b.id,c.code)}>{c.label} <b>{simSplit(c.code)}</b></a>)}</div>
    {config.testing?<span className="ws-testing">Тестовые таланты</span>:<a className="link" href={classLink(h,b.id,'gear','bis')}><Gem size={15}/>Бис · {setChoices(h,b.id).length}</a>}
   </div>)}
   <p>Кошка и медведь используют одну общую гибридную раскладку. Четыре сборки без профиля WoWSims доступны в карточках классов. Для паладина это соло-фарм, для мага — «Снежная буря», для шамана — танк, для друида — лечение.</p>
  </div>
 </details>
}

export function GearOrigin({hero,build}:Group){
 const config=profilesFor(hero,build.id),count=setChoices(hero,build.id).length
 return <section className="panel cs-panel ws-origin">
  <h3><Gem size={18}/>{count?'Бис · WoWSims Forever':'Подбор экипировки'}</h3>
  {count?<><p>Открой наборы для 60-го уровня с чарами и заменами для Орды. Можно сверить каждую вещь до выбора комплекта.</p>
   <a className="link" href={classLink(hero,build.id,'gear','bis')}>Наборы WoWSims · {count}</a></>:
   <><p>{config.testing?'В WoWSims есть тестовые таланты для этого лекаря, но нет полного комплекта на 60-й уровень.':'У WoWSims нет готового комплекта под эту задачу.'} Здесь показан отдельный подбор «Оплота».</p>
   <OtherSpec {...{hero,build}} equipment/></>}
 </section>
}

type BisProps=Group&Props&{rows:OutfitRow[],index:number,onOpen:()=>void}
export function SimGear({hero,build,rows,d,update,index,onOpen}:BisProps){
 const ids=setChoices(hero,build.id),config=profilesFor(hero,build.id)
 const me=selectedPreset(hero,build,d)
 const id=ids.includes(index)?index:(me?.items[0]??ids[0])
 const preset=simSets[id],kit=kitFor(hero,build.id)
 const active=config.choices.filter(c=>c.items.includes(id))
 const [missing,limit]=useState(false),[enchants,show]=useState(true),[confirm,ask]=useState(false)
 const [undo,setUndo]=useState<{save:Data,patch:Data}>(),[onlyChanges,compare]=useState(false)
 const key=gear(hero,build.id,id)
 useEffect(()=>{ask(false);setUndo(undefined);limit(false);compare(false)},[id])
 if(!preset)return <GearOrigin {...{hero,build}}/>
 const target=setSlots(preset),spare=preset.swap
 const list=slots.flatMap((s,i)=>{
  const n=preset.items[i]
  if(!n)return []
  const current=rows.find(r=>r.slot===s)?.id
  const alt=preset.changed?.[s],enchant=preset.ench[s]
  return [{s,n,x:classItems[n],current,change:current!==n,have:!!d[hasKey(n)],enchant:enchant?simEnchants[enchant]:undefined,alt:alt?simSwaps[alt]:undefined,extra:preset.extra?.[s]}]
 })
 const changes=list.filter(r=>r.change).length,have=list.filter(r=>r.have).length
 const raids=list.filter(r=>raidEntries[r.n]).length,adjusted=list.filter(r=>r.alt).length
 const visible=list.filter(r=>(!missing||!r.have)&&(!onlyChanges||r.change))
 const canUndo=undo&&Object.entries(undo.patch).every(([k,v])=>(d[k]??null)===v)
 const newWeapon=!!rows.find(r=>r.slot==='main')?.item.twoHanded!==!!list.find(r=>r.s==='main')?.x.twoHanded
 const text=[build.name+' · '+preset.label+' · Орда',...visible.map(r=>[slotLabel(hero,r.s),r.x.name,r.extra,enchants&&r.enchant?.[0],r.x.source].filter(Boolean).join(' — '))].join('\n')
 function apply(){
  const next=outfitPatch(d,kit,target)
  update(next.patch);setUndo(next);ask(false);compare(false)
 }
 return <div className="ws-gear">
  <div className="panel ws-info">
   <div className="ws-line"><h3><Gem size={18}/>WoWSims Forever <small>60 ур. · {simDate}</small></h3>
    <div className="ws-links"><References config={config} path={preset.p}/></div>
   </div>
   <nav className="ws-choices" aria-label="Комплекты WoWSims">
    {ids.map(n=><a key={n} href={gear(hero,build.id,n)} aria-current={id===n?'true':undefined}>{simSets[n].label}</a>)}
   </nav>
   <div className="ws-links"><a className="link" href={classLink(hero,build.id,'gear','import~'+id)}><PackageCheck size={16}/>Сравнить с персонажем</a></div>
   <div className="ws-links"><span>Таланты</span>{active.map(c=><a className="link" key={c.code} href={c===me?classLink(hero,build.id,'build'):talents(hero,build.id,c.code)}>
    {c===me&&<Check size={14}/>}{c.label} · {simSplit(c.code)}</a>)}</div>
   {preset.tip&&<p>{preset.tip}</p>}
   {Object.values(preset.ench).includes(2543)&&<p>«Магический камень стремительности» даёт 1% скорости за зачарованную вещь и теперь ускоряет также произнесение заклинаний. <a className="link" {...ext} href="https://www.wowhead.com/forever/news/arcanum-of-rapidity-enchant-buffed-for-casters-in-wow-forever-hotfix-384328">Изменение чар <ExternalLink size={13}/></a></p>}
   {(!me||!active.includes(me))&&<p className="ws-alert">Твой билд отличается от указанных выше. Выбор вещей не меняет таланты.</p>}
   <p>{raids?'Из рейдов · '+raids+'. ':'Без рейдовых вещей. '}{adjusted?'Замены для Орды · '+adjusted+'. Исходные предметы и разница указаны в списке. ':''}Это готовый профиль. Личный урон и выживаемость зависят от боя и усилений.</p>
   <div className="ws-progress">
    <div><div className="cs-between"><b>Собрано {have} из {list.length}</b><span>В комплекте {list.length-changes} из {list.length}</span></div>
     <progress value={have} max={list.length} aria-label="Получено вещей WoWSims"/></div>
    {!!changes?<button className="primary" onClick={()=>ask(!confirm)} aria-expanded={confirm}>Выбрать комплект</button>:<a className="link" href={classLink(hero,build.id)}><Check size={16}/>Мой комплект</a>}
   </div>
   {confirm&&!!changes?<div className="ws-action">
    <p>Изменятся цели в разделе «Мой комплект» · {changes} из {list.length}. {newWeapon?(target.off?'Вернётся предмет для левой руки. ':'Двуручное оружие займёт обе руки. '):''}Все отметки о получении, цены и очки талантов сохранятся. Чары останутся подсказками.</p>
    <button className="cs-btn" onClick={apply}>Применить к «{build.name}»</button><button className="link" onClick={()=>ask(false)}>Отмена</button>
   </div>:canUndo&&<div className="ws-action" role="status">Новые цели выбраны. <button className="link" onClick={()=>{update(undo.save);setUndo(undefined)}}><Undo2 size={15}/>Вернуть прежний комплект</button></div>}
  </div>
  <div className="ws-line ws-toolbar">
   <div className="cs-chips" role="group" aria-label="Фильтры комплекта">
    <button aria-pressed={missing} onClick={()=>limit(!missing)}>Не получено · {list.length-have}</button>
    <button aria-pressed={onlyChanges} onClick={()=>compare(!onlyChanges)}>Отличия · {changes}</button>
    <button aria-pressed={enchants} onClick={()=>show(!enchants)}>Чары и улучшения</button>
   </div>
   {!!visible.length&&<CopyText key={id} title="Скопировать список" value={text}/>}
  </div>
  <section className="panel ws-list" aria-label="Вещи WoWSims">
   {!visible.length&&<div className="cs-empty"><PackageCheck size={22}/><p>{missing&&have===list.length?'Все вещи получены.':onlyChanges&&!changes?'Этот комплект уже выбран.':'По этим условиям вещей нет.'}</p>
    <button className="link" onClick={()=>{limit(false);compare(false)}}>Показать весь комплект</button></div>}
   {visible.map(({s,n,x,current,change,have,enchant,alt,extra})=><div key={s} className={'ws-item'+(have?' got':'')}>
    <Box label={'Получено · '+x.name} checked={have} toggle={()=>update(changeOwned(d,n,!have))}/>
    <a className="ws-compare" href={key+'~'+s+'~'+n} aria-label={'Сравнить · '+slotLabel(hero,s)+' · '+x.name}
     onClick={e=>{if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey){onOpen();ask(false)}}}>
     <img width={44} height={44} src={gearIcon(x)} alt=""/>
     <span><small>{slotLabel(hero,s)}{x.twoHanded?' · Обе руки':''} · {x.level} ур.{!change?' · В комплекте':''}</small>
      <strong className={'quality-'+x.quality}>{x.name}{extra?' · '+extra:''}</strong>
      {change&&<small>{current?'Сейчас · '+classItems[current].name:'Сейчас занято двуручным оружием'}</small>}
     </span>
     <span className="ws-source">{x.source}{[278487,278440,278990].includes(n)&&<small>{x.effect}</small>}</span>
     <span className="ws-more">Сравнить</span>
    </a>
    {enchants&&enchant&&<a className="ws-enchant" href={'https://www.wowhead.com/forever/ru/'+enchant[1]} {...ext}><Gem size={14}/>{enchant[0]} <ExternalLink size={12}/></a>}
    <ProcNote id={n}/>
    {alt&&<div className="ws-replacement"><b>Для Орды</b> вместо <a href={alt.url} {...ext}>«{alt.name}» <ExternalLink size={12}/></a>. {alt.reason}</div>}
   </div>)}
  </section>
  {spare&&(!missing||!d[hasKey(spare.id)])&&!onlyChanges&&<section className="panel ws-info">
   <div className="ws-line">
    <h3>Смена оружия в бою</h3><a className="link" {...ext} href={simSource(spare.p)}>Профиль смены оружия <ExternalLink size={13}/></a>
   </div>
   <div className="ws-spare">
    <Box label={'В запасе · '+classItems[spare.id].name} checked={!!d[hasKey(spare.id)]} toggle={()=>update(changeOwned(d,spare.id,!d[hasKey(spare.id)]))}/>
    <a className="cs-kitname" href={key+'~main~'+spare.id} onClick={e=>{if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey)onOpen()}}>
     <img width={43} height={43} src={gearIcon(classItems[spare.id])} alt=""/>
     <span><strong className={'quality-'+classItems[spare.id].quality}>{classItems[spare.id].name}</strong><small>{classItems[spare.id].source}</small></span>
    </a>
    {enchants&&<a className="link" href={'https://www.wowhead.com/forever/ru/'+simEnchants[spare.enchant][1]} {...ext}><Gem size={15}/>{simEnchants[spare.enchant][0]}</a>}
   </div>
   <p>{classItems[spare.id].effect} Отметка о запасном оружии сохраняется отдельно от прогресса основного комплекта.</p>
  </section>}
  <p className="cs-note cs-under">Нажми на вещь для сравнения и замен. Галочка отмечает получение у всех специализаций этого класса. Чары и случайные свойства подбираются отдельно и в сумму характеристик не входят.</p>
 </div>
}
