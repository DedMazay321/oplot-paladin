import {useEffect,useRef,useState} from 'react'
import {Check,ChevronDown,Copy,Download,Droplets,Shield,Swords,UserRound} from 'lucide-react'
import type {Props} from './game'
import {cap,conflict,total,type Build} from './talent-data'
import {fileName,limits,damageLimits,profileFor,roles,rotation,rotationLinks,savedRotation,saveRotation,type Profile} from './universal-apl'

const signs=[UserRound,Shield,Swords]
const spells={
 strike:[10333,'Священный удар'],light:[20349,'Печать Света'],wisdom:[20357,'Печать мудрости'],
 fury:[20423,'Печать ярости'],judge:[20271,'Правосудие'],swift:[1310994,'Стремительное правосудие'],
 ground:[20924,'Освящение'],shield:[20925,'Щит небес'],exorcism:[10314,'Экзорцизм'],hammer:[24239,'Молот гнева']
} as const
type Step=[keyof typeof spells,string]

function damageSteps(pack:boolean,mana:number){
 const cost=damageLimits(mana)
 const list:Step[]=[
  ['light','Обновляй в бою, когда печать спала. Даже на низкой мане сохраняй Свет.'],
  ['strike','Бей по готовности в ближнем бою. Удар с «Клятвой щита» помогает возвращать ману.']
 ]
 if(pack)list.push(['ground','От '+cost.ground+'% маны после остановки. На 4+ врагах ставь сразу. На трёх дождись цели с запасом жизни больше 4 сек. или выбери босса.'])
 list.push(['shield',(pack?'На паке':'На боссе')+' от '+cost.shield+'% маны. При здоровье ниже 45% щит поднимается в приоритете и доступен от 20% маны.'])
 list.push(['judge','От '+cost.judge+'% маны по боссу или цели, которая проживёт больше 10 сек. Не затирай действующее правосудие Света или Мудрости.'])
 if(!pack)list.push(['exorcism','От '+cost.extra+'% маны по нежити и демонам вблизи, если цель проживёт больше 4 сек.'],['hammer','От '+cost.extra+'% маны при здоровье цели до 20% и запасе жизни больше 3 сек.'])
 return list
}
function generalSteps(p:Profile,role:number,mana:number,pack:boolean){
 const cost=limits(mana),tank=role===1
 const list:Step[]=[['strike',p.vow?'Бей по готовности. «Клятва щита» позволяет блокировать заклинания на 6 сек.':'Бей по готовности в ближнем бою. Между ударами оставь автоатаку.']]
 if(tank){
  list.push(['fury','Поддерживай печать. '+(p.swift?'Оба правосудия оставь для ручного перехвата.':'Применяй «Правосудие» вручную, если враг ушёл к союзнику.')])
 }else{
  list.push(['light',pack?(p.id===1?'Собери врагов перед щитом. Смени Мудрость на Свет и поддерживай его до конца боя с группой.':'Держи врагов перед щитом. Если здоровье упало ниже 70%, верни Свет.'):'В затяжном бою поддерживай Свет. Если здоровье упало ниже 60%, смени Мудрость на Свет.'])
  if(p.id!==1||!pack)list.push(['wisdom','В долгом бою при здоровье от '+(pack?90:80)+'% и мане ниже '+cost.wisdom+'%. Без печати порог выше — '+cost.empty+'%.'])
  list.push(p.swift?['swift','Наложи эффект печати на босса или врага, который проживёт дольше 10 сек. Если умение не готово, используй «Правосудие».']:['judge','Выбери босса или врага, который проживёт дольше 10 сек. Не обновляй действующий эффект.'])
 }
 if(pack)list.push(['ground','Остановись, собрав хотя бы троих. Ставь от '+cost.ground+'% маны, если цель проживёт больше 6 сек. или это босс.'])
 if(p.shield)list.push(['shield',(pack?'Против группы':'Против босса')+' от '+cost.shield+'% маны. При здоровье ниже 60% щит важнее печати, если маны больше 18%.'])
 if(!pack){
  list.push(['exorcism','Только по нежити и демонам вблизи, от '+cost.damage+'% маны. До гибели цели больше 5 сек.'])
  list.push(['hammer','Остановись для добивания, если у врага осталось до 20% здоровья и больше 3 сек. жизни. Мана от '+cost.damage+'%.'])
 }
 return list
}
function Priority({p,role,mana}:{p:Profile,role:number,mana:number}){
 const [pack,showPack]=useState(true)
 const list=p.id===4?damageSteps(pack,mana):generalSteps(p,role,mana,pack)
 return <div className="apl-order">
  <div className="apl-row">
   <h3>Приоритет умений</h3>
   <div role="group" aria-label="Пример боя" className="apl-example">
    <button aria-pressed={pack} onClick={()=>showPack(true)}>3+ врага</button>
    <button aria-pressed={!pack} onClick={()=>showPack(false)}>Одна цель</button>
   </div>
  </div>
  <ol aria-label="Приоритет умений">{list.map(([key,hint])=>{
   const [id,name]=spells[key]
   return <li key={key}>
    <img src={(key==='shield'||key==='swift'?'./talents/':'./spells/')+id+'.jpg'} alt="" width="38" height="38"/>
    <div><a href={'https://forevercraft.ru/database/spell/'+id+'/'} title="Открыть описание заклинания" target="_blank" rel="noopener">{name}</a>
     <p>{hint}</p></div>
   </li>
  })}</ol>
  <p className="apl-note">Проверяй условия сверху вниз. Пропускай неподходящие действия. Код APL сам учитывает число целей.</p>
 </div>
}

function Editor({p,d,update,partial}:{p:Profile,partial:boolean}&Props){
 const saved=savedRotation(d,p.id)
 const [draft,setDraft]=useState<{role:number,mana:number}|null>(null)
 const {role,mana}=draft??saved??{role:0,mana:p.reserve}
 const changed=!saved||saved.role!==role||saved.mana!==mana
 const cost=limits(mana)
 const dmg=p.id===4?damageLimits(mana):null
 const [state,setState]=useState(''),[expanded,toggle]=useState(false)
 const area=useRef<HTMLTextAreaElement>(null)
 useEffect(()=>{if(expanded)area.current?.scrollIntoView({block:'nearest'})},[expanded])
 const text=rotation(role,mana,p)
 const special=dmg?[]:[p.swift&&role!==1?'swift_judgement':'',p.templar?'templars_bulwark':''].filter(Boolean)
 useEffect(()=>{setState('')},[text])
 useEffect(()=>{
  if(state==='manual'){area.current?.focus();area.current?.select()}
  if(state!=='done')return
  const timer=setTimeout(()=>setState(''),2300)
  return ()=>clearTimeout(timer)
 },[state])
 async function copy(){
  try{await navigator.clipboard.writeText(text);setState('done')}
  catch{toggle(true);setState('manual')}
 }
 return <>
  <div className="apl-row apl-head">
   <h2 id="apl-title">Ротация <span>{p.name} · {p.ranks}</span></h2>
   {dmg?<span className="apl-solo"><Swords size={16}/>Соло · без прямого лечения</span>:<div role="group" aria-label="Роль" className="tal-cases">
    {roles.map((name,i)=>{const Icon=signs[i];return <button key={name} onClick={()=>setDraft({role:i,mana})} aria-pressed={role===i}><Icon size={16}/>{name}</button>})}
   </div>}
  </div>
  <p className="apl-prep"><b>Перед боем</b> {[
   dmg?'Возьми одноручку и щит. Проверь «Ауру воздаяния» и «Праведное неистовство». Перед сбором включи «Печать Света» вручную. В бою APL продлит её сам.':'Возьми одноручку и щит. Включи «Праведное неистовство» и «Ауру воздаяния». Начинай бой вручную.',
   'Включи «Праведное неистовство», выбери ауру под группу. При потере угрозы используй «Правосудие» вручную.',
   'Выключи «Праведное неистовство» и сними «Печать ярости». Дождись, пока танк соберёт врагов.'
  ][role]}</p>
  {partial&&<p className="apl-warning">Предпросмотр для паладина защиты 60-го уровня. Свободные очки ещё есть. В код попали только выбранные таланты и базовые умения.</p>}
  <div className="apl-body">
   <Priority p={p} role={role} mana={mana}/>
   <div className="apl-settings">
    <h3>Настройка APL</h3>
    <div className="tal-mana">
     <label htmlFor="mana-limit"><Droplets size={18}/>Порог экономии <output>{mana}%</output></label>
     <input id="mana-limit" type="range" min="30" max="60" step="5" value={mana} aria-valuetext={mana+'%'} onChange={e=>setDraft({role,mana:Number(e.target.value)})}/>
     <div><span>Чаще атаковать</span><button className="link" onClick={()=>setDraft({role,mana:p.reserve})}>Сбросить</button><span>Беречь ману</span></div>
    </div>
    <ul className="tal-rules" aria-live="polite">
     {dmg?<><li><b>От {dmg.ground}%</b><span>Освящение на 3+ врагах</span></li>
      <li><b>От {dmg.judge}%</b><span>Правосудие Света на живучей цели</span></li>
      <li><b>От {dmg.shield}%</b><span>Щит небес на группе или боссе</span></li>
      <li><b>От {dmg.extra}%</b><span>Освящение на двух врагах, Экзорцизм и Молот гнева на одном</span></li></>:<>
     <li><b>От {cost.ground}%</b><span>Освящение на 3+ врагах</span></li>
     {p.shield&&<li><b>От {cost.shield}%</b><span>Щит небес под нагрузкой</span></li>}
     <li><b>От {cost.damage}%</b><span>Экзорцизм и Молот гнева</span></li>
     </>}
    </ul>
    <p className="apl-note">{dmg?'Если приходится пить после каждого пака, подними порог на 5%. На ходу APL не ставит «Освящение».':role===1?'Для удержания угрозы можешь ставить «Освящение» вручную ниже порога.':p.id===1?'На группе сохраняй Свет. Мудрость пригодится против одной живучей цели.':'При нехватке маны переходи на Мудрость, если хватает здоровья.'} Порог ограничивает траты, но не гарантирует остаток маны.</p>
    <button className="link tal-persist" disabled={!changed} onClick={()=>{update(saveRotation(p.id,role,mana));setDraft(null)}}>{changed?(dmg?'Запомнить порог':'Запомнить роль и порог'):<><Check size={16}/>{dmg?'Порог сохранён':'Роль и порог сохранены'}</>}</button>
    <div className="tal-export">
     <button className="tal-main" onClick={()=>void copy()}>{state==='done'?<Check size={17}/>:<Copy size={17}/>}{state==='done'?'Скопировано':'Скопировать APL'}</button>
     <a className="tal-plain" download={fileName(role,mana,p)} href={'data:text/plain;charset=utf-8,'+encodeURIComponent(text)}><Download size={17}/>Скачать .txt</a>
    </div>
    <button className="link apl-code" aria-expanded={expanded} aria-controls="apl-code" onClick={()=>toggle(!expanded)}><ChevronDown size={16}/>{expanded?'Скрыть код':'Показать код APL'}</button>
    <p role="status" className="apl-note">{state==='manual'?'Скопируй выделенный текст вручную. ':state==='done'?'Код скопирован. ':''}После изменения настроек скопируй код заново. {dmg?'Лечение и зелья оставлены тебе.':'Включи лечение на себя.'} Защитные умения и очищение применяй вручную.</p>
   </div>
  </div>
  <div id="apl-code" hidden={!expanded}>
   <textarea readOnly wrap="off" rows={12} aria-label="Текст ротации APL" ref={area} onFocus={e=>e.currentTarget.select()} value={text}/>
   <p className="apl-note">Для усилений вне боя включи «Work out of combat». {special.length>0&&'Проверь, что программа распознаёт '+special.join(' и ')+'. '}Профиль составлен для этой сборки. Проверь его на небольшой группе врагов.</p>
  </div>
 </>
}

export function Rotation({a,d,update}:{a:Build}&Props){
 const p=profileFor(a),used=total(a)
 const broken=!!conflict(a)||used>cap
 return <section id="tal-apl" tabIndex={-1} aria-labelledby="apl-title" className="tal-rotation">
  {!used||broken?<div className="apl-empty">
   <h2 id="apl-title">Ротация <span>Моя сборка</span></h2>
   <p>{broken?'Исправь распределение очков в дереве, чтобы получить код для своей сборки.':'Добавь таланты в дерево выше или открой ротацию готовой сборки.'}</p>
   <div className="tal-export"><a href={rotationLinks[1]} className="tal-plain">Из видео · 13/33/5</a><a href={rotationLinks[2]} className="tal-plain">Универсал · 13/31/7</a><a href={rotationLinks[4]} className="tal-plain">Урон со щитом · 12/31/8</a></div>
  </div>:<Editor key={p.id} p={p} d={d} update={update} partial={used<cap}/>}
 </section>
}
