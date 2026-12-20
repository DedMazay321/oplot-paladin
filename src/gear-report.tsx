import {useEffect,useState} from 'react'
import {ArrowRight,Check,ChevronDown,ExternalLink,Gem,MapPin,Pencil,ShieldCheck} from 'lucide-react'
import type {Data} from './game'
import {classItems} from './class-items'
import {classLink,slotLabel,itemPage,slots,type ClassBuild,type Hero} from './class-model'
import {dungeonMap} from './class-guide'
import {raidEntries} from './raid-data'
import {simSets,simSource,simHome,simDate,simSwaps} from './sim-data'
import {profilesFor} from './sim-profiles'
import {hasKey,type OutfitRow} from './class-tools'
import type {Outfit,Piece} from './gear-io'
import {changesText,compareGear,pieceName,propsFor,knownItem,simTarget,targetsFor,type Catalog,type SlotResult,type Choice} from './gear-compare'
import {CopyData,GearIcon,ImportBox,external,type Preview} from './gear-input'

type Props={cat:Catalog,hero:Hero,build:ClassBuild,d:Data,items:Outfit,rows:OutfitRow[],index:number,edit:(i:number)=>void}
type Reference={items:Outfit,title:string,choice?:Choice,custom?:boolean}
const status={empty:'Нет вещи',change:'Заменить',same:'Совпадает',suffix:'Свойство',enchant:'Чары',skip:'Нет цели'}
const num=(n:number)=>n.toLocaleString('ru-RU',{maximumFractionDigits:2})
const delta=(n:number)=>(n>0?'+':'')+num(n)
function Stats({list,compact=false}:{list:SlotResult['deltas'],compact?:boolean}){
 if(!list.length)return <small>Здесь нет постоянных прибавок для сравнения.</small>
 return <div className={'gi-table'+(compact?' gi-compact':'')}>
  <table>
   <thead><tr><th>Характеристика</th><th>Сейчас</th><th>Цель</th><th>Разница</th></tr></thead>
   <tbody>{list.map(t=><tr key={t.key}><th scope="row">{t.key}</th><td>{num(t.current)}</td><td>{num(t.target)}</td><td className={t.diff>0?'gi-good':t.diff<0?'gi-low':''}>{delta(t.diff)}</td></tr>)}</tbody>
  </table>
 </div>
}
function ItemView({p,cat,empty}:{p:Piece|null,cat:Catalog,empty:string}){
 if(!p)return <div className="gi-object gi-empty">{empty}</div>
 const row=cat.items[p.id],c=classItems[p.id],bonus=propsFor(p,cat,true),level=row?.[3]||c?.level
 return <div className="gi-object">
  <GearIcon id={p.id} cat={cat}/>
  <div>
   <strong className={'cs-item-name quality-'+(row?.[4]||c?.quality||0)}>{pieceName(p.id,cat)}</strong>
   <small>{level?'Ур. '+level+' · ':''}№{p.id}{row?.[2]===4?' · Обе руки':''}</small>
   {!knownItem(p,cat)&&<small className="gi-low">Нет в справочнике</small>}
   {bonus.random&&<small>Свойство · {bonus.random}</small>}
   {bonus.affixMissing&&<small className="gi-low">{p.suffix?'Неизвестное свойство №'+p.suffix:'Свойство не указано'}</small>}
   {bonus.enchant&&<small className="gi-gem"><Gem size={12}/>{bonus.enchant}</small>}
  </div>
 </div>
}
function Result({r,cat,hero,d,edit,refSet,items}:{r:SlotResult,cat:Catalog,hero:Hero,d:Data,edit:(i:number)=>void,refSet:Reference,items:Outfit}){
 const {source,dest,state,match,slot,toSlot,i}=r,x=dest&&classItems[dest.id],choice=refSet.choice
 const changed=choice&&simSets[choice.id]?.changed?.[toSlot]
 const raw=changed&&simSwaps[changed]
 const available=!!dest&&!!d[hasKey(dest.id)]
 const both=(v:Outfit)=>i===15&&!!v[14]&&cat.items[v[14].id]?.[2]===4
 const waiting=!!dest&&!match&&available
 const actions=state==='same'?'Комплект по этой ячейке совпадает.':state==='skip'?both(refSet.items)?'В целевом комплекте двуручное оружие.':'В эталоне эта ячейка пуста.':state==='enchant'?'Вещь уже надета. Проверь только чары.':state==='suffix'?'Номер вещи совпадает. В профиле выбрано другое случайное свойство.':waiting?'Предмет отмечен как полученный. Проверь сумки или банк.':'Найди предмет для этой ячейки.'
 return <details className="gi-row">
  <summary>
   <span className="gi-slot">{slotLabel(hero,slot)}{slot!==toSlot&&<small>В профиле · {slotLabel(hero,toSlot)}</small>}</span>
   <ItemView p={source} cat={cat} empty={both(items)?'Обе руки заняты':'Пусто'}/>
   <ArrowRight className="gi-arrow" size={16}/>
   <ItemView p={dest} cat={cat} empty={both(refSet.items)?'Двуручное оружие':'Нет в профиле'}/>
   <span className={'gi-state gi-'+state}>{state==='same'&&<Check size={14}/>}{waiting?'В наличии':status[state]}</span>
   <ChevronDown size={16} className="gi-open"/>
  </summary>
  <div className="gi-detail">
   <div>
    <p>{actions}</p>
    {x&&<p><b>Где взять</b> · {x.source}</p>}
    {raw&&<p>Для Орды заменено «{raw.name}». {raw.reason}</p>}
    {x?.effect&&<small>{x.effect}</small>}
    {dest?.enchant&&state!=='same'?<p className="gi-gem">Целевые чары · {propsFor(dest,cat,true).enchant}</p>:null}
    <div className="gi-actions">
     <button type="button" className="link" onClick={()=>edit(i)}><Pencil size={14}/>Исправить ячейку</button>
     {source&&<a href={itemPage(source.id)} className="link" {...external}>Надето <ExternalLink size={13}/></a>}
     {dest&&<a href={itemPage(dest.id)} className="link" {...external}>Цель <ExternalLink size={13}/></a>}
     {choice&&dest&&<a href={classLink(hero,choice.b.id,'gear','bis~'+choice.id+'~'+toSlot+'~'+dest.id)} className="link">Замены</a>}
     {x&&choice&&dungeonMap(x)&&<a href={classLink(hero,choice.b.id,'farm',dungeonMap(x))} className="link"><MapPin size={14}/>Карта</a>}
    </div>
   </div>
   <Stats list={r.deltas} compact/>
  </div>
 </details>
}
type Mode='all'|'changes'|'raid'|'enchant'
export function GearReport({cat,hero,build,d,items,rows,index,edit}:Props){
 const options=targetsFor(hero,build,d)
 const first=options.find(p=>p.id===index)||options.find(p=>p.b.id===build.id)||
  (hero==='paladin'&&build.id==='solo'||hero==='mage'&&build.id==='blizzard'?options[0]:undefined)
 const [pick,select]=useState(String(first?.id??'own'))
 const [reference,accept]=useState<Preview>()
 const [custom,open]=useState(false),[mode,filter]=useState<Mode>('all')
 const [enchanted,include]=useState(true)
 useEffect(()=>{select(String(first?.id??'own'))},[index,build.id,hero])
 const choice=options.find(p=>String(p.id)===pick),spec=choice?.b||build
 const preset=choice&&simSets[choice.id]
 const own=slots.map(s=>{const row=rows.find(r=>r.slot===s);return row?{id:row.id,enchant:0,suffix:0}:null})
 const refSet:Reference=choice&&preset?{choice,items:simTarget(choice.id,cat),title:'WoWSims · '+spec.name+' · '+preset.label}:
  pick==='custom'&&reference?{items:reference.items,title:'Свой эталон · '+reference.format,custom:true}:
  {items:own,title:'Оплот · Мой комплект · '+build.name}
 const v=compareGear(items,refSet.items,cat,enchanted)
 const enchant=(r:SlotResult)=>r.state==='enchant'
 const raid=(r:SlotResult)=>!r.match&&!!r.dest&&!!raidEntries[r.dest.id]
 const modes:[Mode,string,SlotResult[]][]=[['all','Все ячейки',v.rows],['changes','Что изменить',v.todo],['enchant','Только чары',v.rows.filter(enchant)],['raid','Из рейдов',v.rows.filter(raid)]]
 const list=modes.find(([key])=>key===mode)![2]
 const simulator=profilesFor(hero,spec.id).sim
 const localOnly=pick==='own'
 const diff=v.stats.filter(t=>t.diff!==0)
 return <>
  <section className="panel gi-box gi-target">
   <div className="gi-line"><h3><ShieldCheck size={19}/>С чем сравнить</h3><div className="gi-actions">
    {preset&&<a href={simSource(preset.p)} className="link" {...external}>Исходный профиль <ExternalLink size={13}/></a>}
    <a className="link" href={simHome+(simulator?simulator+'/':'')} {...external}>Открыть WoWSims <ExternalLink size={13}/></a>
   </div></div>
   <div className="gi-actions gi-select">
    <select value={pick} aria-label="Целевой комплект" onChange={e=>{select(e.target.value);filter('all');open(false)}}>
     {!!options.length&&<optgroup label="WoWSims Forever · 60-й уровень">{options.map(({b,id})=><option key={id} value={id}>{b.name} · {simSets[id].label}</option>)}</optgroup>}
     <option value="own">Оплот · Мой комплект · {build.name}</option>
     {reference&&<option value="custom">Свой эталон из WoWSims</option>}
    </select>
    <button type="button" className="cs-btn" onClick={()=>open(!custom)} aria-expanded={custom}>{custom?'Закрыть':reference?'Заменить эталон':'Загрузить свой эталон'}</button>
   </div>
   {custom&&<ImportBox cat={cat} hero={hero} reference cancel={()=>open(false)} accept={p=>{accept(p);open(false);select('custom');filter('all')}}/>}
   {spec.id!==build.id&&<p className="gi-warn">Открыт билд «{build.name}». Эталон WoWSims относится к другой сборке «{spec.name}». {build.id==='solo'&&'Он рассчитан на группу и служит ориентиром для соло-фарма.'}</p>}
   {localOnly&&<p>{options.some(c=>c.b.id===build.id)?'':'Для этого билда в WoWSims нет готового набора. '}Сравнение с твоими целями в «Оплоте». Для сверки с симулятором загрузи свой эталон{options.length?' или выбери профиль сверху':''}.</p>}
   {refSet.custom&&<p>Эталон для этого просмотра · {refSet.title}. {reference?.level&&reference.level!==60?'Уровень '+reference.level+'. ':''}Сохранённые цели остаются прежними.</p>}
   {preset&&<small>{preset.tip} {preset.changed?'Для Орды учтены замены. В подробностях указаны исходные вещи. ':''}Данные WoWSims · {simDate}.</small>}
   <div className="gi-metrics" aria-live="polite">
    <div><small>Совпадают вещи</small><strong>{v.matches} из {v.planned.length}</strong><progress value={v.matches} max={v.planned.length}/></div>
    <div><small>Нужно вещей</small><strong>{v.planned.length-v.matches}</strong><small>Включая пустые ячейки</small></div>
    <div><small>Совпадают чары</small><strong>{v.effects?v.applied+' из '+v.effects:'—'}</strong><small>{v.effects?'На целевых вещах':'В эталоне не заданы'}</small></div>
   </div>
   {(refSet.custom&&v.planned.length<16||items.filter(Boolean).length<16)&&<small>Один из наборов неполный. При подсчёте характеристик пустые ячейки дают ноль. Сверяй отдельные вещи по строкам ниже.</small>}
   {v.partial&&<p className="gi-warn">Суммы неполные. {v.unknown.length?'В базе нет '+v.unknown.map(n=>'№'+n).join(', ')+'. ':''}Неопознанные эффекты и неуказанные свойства пропущены.</p>}
   <details className="gi-stats"><summary>Характеристики экипировки · отличий {diff.length}<ChevronDown size={17}/></summary>
    <label><input type="checkbox" checked={enchanted} onChange={e=>include(e.target.checked)}/>Учитывать постоянные прибавки от чар</label>
    <p>Разница показывает цель за вычетом надетого. Учтены базовые бонусы и распознанные случайные свойства. Эффекты комплектов, срабатывания, таланты и усиления в сумму не входят. Для расчёта урона используй симулятор.</p>
    <Stats list={v.stats}/>
   </details>
  </section>
  <div className="gi-line">
   <div className="cs-chips" role="group" aria-label="Фильтр отличий">{modes.map(([key,label,group])=><button type="button" key={key} aria-pressed={mode===key} onClick={()=>filter(key)}>{label} · {group.length}</button>)}</div>
   {v.todo.length>0&&<CopyData key={pick} label="Скопировать изменения" get={()=>changesText(hero,refSet.title,v.todo,cat)}/>}
  </div>
  <section className="panel gi-rows" aria-label="Сравнение по ячейкам">
   <header><span>Ячейка</span><span>На персонаже</span><span/>{choice?<a className="link" href={classLink(hero,spec.id,'gear','bis~'+choice.id)}>{refSet.title}</a>:<span>{refSet.title}</span>}<span>Статус</span></header>
   {list.map(r=><Result key={pick+'-'+r.slot} {...{r,cat,hero,d,edit,refSet,items}}/>)}
   {!list.length&&<div className="gi-box"><p>{!v.todo.length?'Все целевые вещи и чары совпадают.':'Таких отличий нет.'}</p><button className="link" onClick={()=>filter('all')}>Все ячейки</button></div>}
  </section>
  <small>Нажми на строку, чтобы увидеть источник, разницу характеристик и замены. Порядок колец, аксессуаров и взаимозаменяемого оружия учитывается автоматически.</small>
 </>
}
