import {useEffect,useRef,useState,type ReactNode,type MouseEvent,type CSSProperties} from 'react'
import {Check,ChevronRight,Copy,Flame,Info,SlidersHorizontal,LockKeyhole,Minus,MousePointer2,Play,Plus,Redo2,RotateCcw,Shield,Sun,Swords,Undo2,UserRound,X} from 'lucide-react'
import {Rotation} from './rotation'
import {rotationLinks} from './universal-apl'
import {type Props,video} from './game'
import {block,branches,cap,changeBuild,conflict,changes,describe,universal,damageBuild,nodes,points,readBuild,repair,requirement,same,tabs,tally,target,total,withRank,type Build,type Talent} from './talent-data'

const symbols=[Sun,Shield,Swords]
const advice:Record<number,string>={
 18:'Поставь «Оплот» на 5/5, чтобы открыть «Специализацию на щитах». Держи противников перед собой.',
 24:'На 2/2 блок возвращает 4% максимальной маны не чаще раза в 3 секунды. Держи врагов перед щитом.',
 27:'Включай «Праведное неистовство» в соло и при танковании. Если танкует союзник, выключи его.',
 30:'Включай, когда враги уже перед тобой. В большой группе заряды уходят быстро.',
 32:'Постоянно используй «Священный удар», чтобы поддерживать снижение урона.',
 33:'«Священный удар» запускает «Специализацию на щитах». Используй его по готовности, в том числе на одной цели.',
 6:'Сохрани для экстренного лечения «Светом небес», если здоровье резко упало.',
 8:'На 2/2 «Освящение» стоит на 40% дешевле. Ставь его там, где враги останутся на несколько секунд.'
}
const keyTips=[33,24,31]
function Icon({t}:{t:Talent}){
 return <img src={'./talents/'+t.spell+'.jpg'} width="46" height="46" alt="" draggable={false}/>
}
function reason(t:Talent,a:Build){
 if(same(a,damageBuild)){
  if(t.index===1)return 'Сила повышает урон обычных и дополнительных атак. Она не прибавляет 10% к урону всего пака.'
  if(t.index===37)return 'Повышает шанс критического эффекта атак и заклинаний, способных наносить критический урон.'
  if(t.index===6||t.index===26)return 'В этой сборке очки отданы за дополнительный урон. Умение в ротации не используется.'
 }
 if(t.index===31)return 'Держи автоатаку на живой цели. Когда враг убегает, переключись на ближайшего, чтобы использовать накопленные атаки.'
 if(t.index===34)return a[t.index]===5?'Сохранены все 5% парирования. Это полезно, пока собираешь бойцов в одну группу.':'Каждое снятое очко уменьшает бонус к парированию на один процентный пункт.'
 if(t.spell===20143&&a[t.index]===2)return 'Бонус к броне от экипировки здесь 4%. Если приходится постоянно лечиться от физических ударов, верни вариант из видео.'
 if(t.spell===1310994)return 'Используй второе правосудие для новой цели. С «Печатью ярости» сохрани его для перехвата врага, который сорвался на союзника.'
 if(t.spell===20101)return 'Помогает в затяжных боях. Основную экономию даёт отказ от дорогих заклинаний на почти добитых врагах.'
 return advice[t.index]
}

function DamageSummary({open}:{open:(t:Talent)=>void}){
 return <section className="tal-solo tal-damage" aria-label="Урон со щитом в соло">
  <div className="tal-solo-top"><h2>Урон со щитом в соло</h2><a href="#farm/packs" className="link">К местам фарма</a></div>
  <div className="tal-trades">
   {[1,31,37].map(index=>{
    const t=nodes[index],r=damageBuild[index]
    const hint=index===1?'+10% к силе':index===31?'40% шанса после блока':'+6% к шансу крита'
    return <button type="button" key={t.key} onClick={()=>open(t)} data-diff="plus">
     <Icon t={t}/><span><b>{t.name}</b><small>{hint}</small></span><strong>{r}/{t.max}</strong>
    </button>
   })}
  </div>
  <p><b>На боссе</b> начни с «Печати праведности». <a className="link" href={rotationLinks[5]}>Ротация для боссов</a> ставит «Освящение» по готовности и меняет печать по здоровью и мане.</p>
  <p><b>На больших паках</b> можно выбрать <a className="link" href={rotationLinks[4]}>ротацию с постоянной «Печатью Света»</a>. Она экономит ману на небольших группах. Бей живучую цель, чтобы использовать дополнительные атаки «Расплаты».</p>
  <details>
   <summary>Чем отличается от «Универсала»</summary>
   <p>Сохраняются парирование, возврат маны от блоков и скидка 40% на «Освящение». Теряешь 8 ед. защиты, второе правосудие, скидку 4% на мгновенные умения и бонусы к прямому лечению. Одно очко в «Духовной концентрации» открывает путь к «Священному проводнику» и помогает при ручном лечении.</p>
   <div className="tal-damage-diff">{nodes.filter(t=>damageBuild[t.index]!==universal[t.index]).map(t=>
    <button key={t.key} type="button" onClick={()=>open(t)}><span>{t.name}</span><b data-diff={damageBuild[t.index]>universal[t.index]?'plus':'minus'}>{universal[t.index]} → {damageBuild[t.index]}</b></button>
   )}</div>
  </details>
 </section>
}

function UniversalSummary({open}:{open:(t:Talent)=>void}){
 return <section className="tal-solo" aria-label="Изменения относительно видео">
  <div className="tal-solo-top">
   <h2>Одна сборка для соло и группы</h2>
   <span>3 очка перераспределены</span>
  </div>
  <div className="tal-trades">
   {changes.map(t=>{
    const n=universal[t.index],diff=n-t.goal
    return <button type="button" key={t.key} onClick={()=>open(t)} data-diff={diff>0?'plus':'minus'}
      aria-label={t.name+' · в видео '+t.goal+' из '+t.max+', здесь '+n+' из '+t.max+'. Открыть талант'}>
     <Icon t={t}/><span><b>{t.name}</b><small>В видео {t.goal}/{t.max} · Здесь {n}/{t.max}</small></span>
     <strong>{diff>0?'+'+diff:'−'+Math.abs(diff)}</strong>
    </button>
   })}
  </div>
  <p>Мгновенные способности стоят на <b>4% меньше маны</b>. Второе правосудие восстанавливается отдельно. Бонус к броне от вещей снижается с 10% до 4%. Меткость и парирование сохранены.</p>
 </section>
}

const fights=[
 ['Соло и задания','На коротком бою хватит автоатак и «Священного удара». Если здоровья много, на долгой цели используй «Печать мудрости». Если здоровье падает, переходи на «Печать Света».'],
 ['Группы врагов','Собери бойцов перед щитом и остановись. Поставь «Освящение», включи «Щит небес». Бей одну цель под «Печатью Света». Если часто приходится лечиться, уменьши группу или верни «Крепость» 5/5 из видео.'],
 ['Элита и боссы','Держи «Праведное неистовство» в соло и при танковании. Используй «Священный удар» по готовности. На долгой цели примени «Правосудие мудрости» и продолжай атаковать. Не трать ману на «Освящение» против одного врага.'],
 ['Заклинатели','Уйди за угол и заставь противников подойти. «Священный удар» с «Клятвой щита» позволяет блокировать заклинания на 6 секунд. Сохрани «Молот правосудия» для опасного каста, если врага можно оглушить.'],
 ['Танк в группе','Включи «Праведное неистовство» и «Печать ярости». «Правосудие» этой печати заставляет врага атаковать тебя. Прибереги «Стремительное правосудие» для второй цели. Оба перехвата в профиле танка ручные.'],
 ['PvP','Переходи на ручное управление. «Благословение свободы» помогает сократить дистанцию. Береги «Молот правосудия» для контроля. Выбирай между «Божественным щитом» и «Щитом храмовника» с учётом «Воздержанности».']
]
function UniversalNotes({rotation}:{rotation:()=>void}){
 const [fight,select]=useState(0)
 return <section className="tal-fights">
  <h2>Как играть этой сборкой</h2>
  <div className="tal-cases" role="group" aria-label="Ситуация в бою">
   {fights.map(([label],i)=><button type="button" key={i} aria-pressed={i===fight} onClick={()=>select(i)}>{label}</button>)}
  </div>
  <p aria-live="polite">{fights[fight][1]}</p>
  <div className="tal-fight-links"><button className="link" onClick={rotation}>Настроить ротацию APL</button><a className="link" href="#farm">Все маршруты</a><a className="link" href="#journal">Журнал фарма</a></div>
 </section>
}

function Sheet({label,close,children}:{label:string,close:()=>void,children:ReactNode}){
 const ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{
  const el=ref.current!
  el.showModal()
  return ()=>el.close()
 },[])
 return <dialog ref={ref} aria-label={label} className="tal-sheet" onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===e.currentTarget)close()}}>
  <div className="tal-inside">
   <button className="tal-close" aria-label="Закрыть" onClick={close}><X size={20}/></button>
   {children}
  </div>
 </dialog>
}
function Description({t,a,edit,detail=false}:{t:Talent,a:Build,edit:boolean,detail?:boolean}){
 const rank=a[t.index],locked=requirement(a,t),why=reason(t,a)
 const prevent=edit&&rank>0?block(a,t,-1):''
 const explain=locked||(edit&&rank<t.max&&total(a)===cap?'Нет свободных очков. Сначала сними очко в другом месте.':'')
 return <>
  <div className="tal-title"><Icon t={t}/><div><h3>{t.name}</h3>
   <small>{branches[t.tree]} · Ранг {rank}/{t.max}</small></div></div>
  {rank>0&&<p>{describe(t,rank)}</p>}
  {rank<t.max&&<p><b>{rank?'Следующий ранг':'Первый ранг'}</b> {describe(t,rank+1)}</p>}
  {(edit||rank!==t.goal)&&<div className="tal-compare"><Play size={12} fill="currentColor"/>{t.goal?'В видео — '+t.goal+'/'+t.max:'В видео этот талант пропущен'}</div>}
  {explain&&(edit||detail)&&<p className="tal-warning"><LockKeyhole size={15}/>{explain}</p>}
  {prevent&&<p className="tal-warning"><LockKeyhole size={15}/>{prevent}</p>}
  {why&&(!edit||detail)&&<p className="tal-reason">{why}</p>}
 </>
}
type Peek={t:Talent,rect:DOMRect}
function Tooltip({peek,a,edit}:{peek:Peek,a:Build,edit:boolean}){
 const {t,rect}=peek,hasRoom=rect.right+355<window.innerWidth
 const styles:CSSProperties={left:hasRoom?rect.right+14:Math.max(6,rect.left-344),top:Math.max(8,Math.min(window.innerHeight-424,rect.top-56))}
 return <div className="tal-pop" role="tooltip" style={styles}>
  <Description t={t} a={a} edit={edit}/>
  <div className="tal-pophint">{edit?'ЛКМ +1  ·  ПКМ −1  ·  Shift + ЛКМ до максимума':'Нажми для подробностей'}</div>
 </div>
}
function Links({list,a}:{list:Talent[],a:Build}){
 return <div className="tal-paths" aria-hidden>{list.filter(t=>t.from>=0).map(t=>{
  const start=nodes[t.from],h=t.row-start.row,v=t.col-start.col
  const on=a[start.index]>=start.max
  const style={left:((start.col+.5)*25)+'%',top:((start.row+.5)*100/7)+'%',height:h*100/7+'%',width:v*25+'%'}
  return <i className={(v?'side':'down')+(on?' active':'')} key={t.index} style={style}><span/></i>
 })}</div>
}

type Edit={next:Build,prev:Build}
type Confirm={name:string,description:string,action:string,next:Build}
export function Talents({d,update,focus=''}:Props&{focus?:string}){
 const mine=readBuild(d)
 const result=nodes.find(t=>'t'+t.spell===focus)
 const rotationTab=rotationLinks.indexOf('#talents/'+focus)
 const universalMode=focus==='universal'||rotationTab===2||!!result
 const damageMode=focus==='damage'||rotationTab===4||rotationTab===5
 const edit=focus==='mine'||rotationTab===3||(!universalMode&&!damageMode&&focus!=='video'&&rotationTab!==1&&(!!d['tp-custom']||total(mine)>0))
 const rotationLink=rotationLinks[edit?3:damageMode?4:universalMode?2:1]
 const jump=()=>{
  const section=document.getElementById('tal-apl')
  section?.focus({preventScroll:true})
  section?.scrollIntoView({block:'start'})
 }
 useEffect(()=>{if(rotationTab>0)jump()},[rotationTab])
 const preset=damageMode?damageBuild:universalMode?universal:target
 const [branch,selectBranch]=useState(1)
 const [peek,hover]=useState<Peek|null>(null),[detail,inspect]=useState<Talent|null>(null)
 const [confirm,ask]=useState<Confirm|null>(null)
 const [done,remember]=useState<Edit[]>([]),[future,redo]=useState<Edit[]>([])
 const [error,warn]=useState('')
 const a=edit?mine:preset,counts=points(a),used=total(a),remaining=cap-used
 const invalid=conflict(mine),repaired=invalid?repair(mine):mine,canFix=invalid&&!conflict(repaired)&&total(repaired)<=cap
 const last=done[done.length-1],next=future[future.length-1]
 const canUndo=last&&same(mine,last.next),canRedo=next&&same(mine,next.prev)
 const matches=same(mine,preset)
 const savedUniversal=same(mine,universal)
 const activeDamage=damageMode||edit&&same(mine,damageBuild)
 const view=(mode:string)=>{
  hover(null);inspect(null);warn('')
  window.location.hash='talents/'+mode
 }
 useEffect(()=>{
  hover(null);inspect(result??null);ask(null);warn('')
  if(result)selectBranch(result.tree)
 },[focus,result])
 function dismiss(){if(result)view('universal');else inspect(null)}
 const show=(t:Talent)=>{hover(null);warn('');inspect(t)}
 useEffect(()=>{
  function hide(){hover(null)}
  function escape(e:KeyboardEvent){if(e.key==='Escape')hide()}
  window.addEventListener('keydown',escape);window.addEventListener('scroll',hide,true);window.addEventListener('resize',hide)
  return ()=>{window.removeEventListener('keydown',escape);window.removeEventListener('scroll',hide,true);window.removeEventListener('resize',hide)}
 },[])
 useEffect(()=>{
  if(!error)return
  const id=setTimeout(()=>warn(''),3200)
  return ()=>clearTimeout(id)
 },[error])
 function save(b:Build){
  if(same(b,mine))return
  remember([...(canUndo?done:[]).slice(-79),{prev:mine,next:b}])
  redo([]);warn('');update(changeBuild(mine,b))
 }
 function move(forward:boolean){
  if(forward&&canRedo){remember([...done,next]);redo(future.slice(0,-1));update(changeBuild(mine,next.next))}
  if(!forward&&canUndo){redo([...future,last]);remember(done.slice(0,-1));update(changeBuild(mine,last.prev))}
  warn('')
 }
 function apply(){
  if(!total(mine)||matches){save(preset);view('mine');return}
  const name=damageMode?'Взять сборку «Урон со щитом»?':universalMode?'Взять универсальную сборку?':'Взять сборку из видео?'
  const description='В «Моей сборке» сохранится '+points(preset).join(' / ')+'. Таланты в игре нужно поменять вручную. На сайте замену можно отменить.'
  ask({name,description,action:'Заменить',next:preset})
 }
 function clear(b?:number){
  const one=b!==undefined
  ask({name:one?'Сбросить ветку «'+branches[b]+'»?':'Сбросить все таланты?',description:one?'Очки этой ветки вернутся в запас. Другие ветки сохранятся.':'В запас вернётся 51 очко. Сборка из видео сохранится.',action:'Сбросить',next:mine.map((n,i)=>!one||nodes[i].tree===b?0:n)})
 }
 function spend(t:Talent,step:number){
  const reason=block(mine,t,step)
  if(reason){warn(reason);return}
  save(withRank(mine,t,mine[t.index]+step))
 }
 function pick(t:Talent,e:MouseEvent<HTMLButtonElement>){
  if(!edit||!e.detail||!window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 611px)').matches||(e.nativeEvent as PointerEvent).pointerType==='touch'||block(a,t,1)){
   show(t);return
  }
  spend(t,e.shiftKey?Math.min(remaining,t.max-a[t.index]):1)
 }
 function node(t:Talent){
  const r=a[t.index],locked=!!requirement(a,t),label=t.name+' · '+r+'/'+t.max
  const style={gridRow:t.row+1,gridColumn:t.col+1}
  const diff=universalMode||damageMode?r-t.goal:0
  return <button key={t.key} style={style} className={'tal-node '+(r===t.max?'full':r?'part':edit&&!locked&&remaining?'available':'unused')+(edit&&t.goal!==r?' different':'')+(locked&&r?' broken':'')}
   aria-label={label+(diff?' · В видео '+t.goal+'/'+t.max:'')} onPointerEnter={e=>{if(e.pointerType==='mouse')hover({t,rect:e.currentTarget.getBoundingClientRect()})}}
   onPointerLeave={()=>hover(null)} onBlur={()=>hover(null)}
   onFocus={e=>{if(e.currentTarget.matches(':focus-visible'))hover({t,rect:e.currentTarget.getBoundingClientRect()})}}
   onClick={e=>pick(t,e)} onContextMenu={e=>{if(edit){e.preventDefault();spend(t,-1)}}}
   onKeyDown={e=>{if(edit&&['+','=','-'].includes(e.key)){e.preventDefault();spend(t,e.key==='-'?-1:1)}}}>
   <Icon t={t}/><span>{r}/{t.max}</span>
   {edit&&t.goal!==r&&<i aria-hidden/>}
   {diff!==0&&<b aria-hidden data-diff={diff>0?'plus':'minus'}>{diff>0?'+'+diff:'−'+Math.abs(diff)}</b>}
  </button>
 }
 return <section className="tal-page">
  <div className="tal-head">
   <div><div className="server"><span>Паладин<span className="tal-spec-name"> защиты</span></span><i/>60-й уровень</div>
    <h1>Таланты</h1></div>
   <div className="tal-budget" aria-live="polite">
    <strong>{counts.map((n,b)=><span key={b} className={'spec'+b}>{n}</span>)}</strong>
    <div><b>{used} из 51</b><span>{remaining?'Свободно '+remaining:'Все очки вложены'}</span></div>
   </div>
  </div>
  <div className="tal-controls">
   <div className="tal-toggle" role="group" aria-label="Режим талантов">
    <button aria-pressed={!edit&&!universalMode&&!damageMode} onClick={()=>view('video')}><Play size={15} fill="currentColor"/>Из видео</button>
    <button aria-pressed={universalMode} onClick={()=>view('universal')}><Flame size={17}/>Универсал</button>
    <button aria-pressed={damageMode} onClick={()=>view('damage')}><Swords size={17}/>Урон со щитом</button>
    <button aria-pressed={edit} onClick={()=>view('mine')}><UserRound size={17}/>Моя сборка</button>
   </div>
   <div className="tal-tools">
    {!edit?<>{!universalMode&&!damageMode&&<a className="link tal-video-source" href={video+'&t=447s'} target="_blank" rel="noopener"><Play size={14} fill="currentColor"/>Разбор с 7:27</a>}
     <a className="tal-apl-link" href={rotationLink} onClick={e=>{e.preventDefault();jump()}}><SlidersHorizontal size={16}/>Ротация APL</a>
     <button className="tal-main" onClick={apply}>{matches?<Check size={17}/>:<Copy size={17}/>}{matches?'Моя сборка':'Взять за основу'}</button></>:
    <>
     <button aria-label="Отменить действие" title="Отменить действие" disabled={!canUndo} onClick={()=>move(false)}><Undo2 size={18}/></button>
     <button aria-label="Повторить действие" title="Повторить действие" disabled={!canRedo} onClick={()=>move(true)}><Redo2 size={18}/></button>
     <button className="tal-reset" disabled={!used} onClick={()=>clear()}><RotateCcw size={15}/>Сбросить</button>
     {!matches?<button className="tal-main" onClick={apply}><Copy size={16}/>Как в видео</button>:<span className="tal-equal"><Check size={16}/>Как в видео</span>}
    </>}
   </div>
  </div>
  {edit&&<a className="link tal-saved-rotation" href={rotationLink} onClick={e=>{e.preventDefault();jump()}}><SlidersHorizontal size={16}/>Ротация APL для моей сборки</a>}
  {universalMode&&<UniversalSummary open={t=>{selectBranch(t.tree);show(t)}}/>}
  {activeDamage&&<DamageSummary open={t=>{selectBranch(t.tree);show(t)}}/>}
  {edit&&invalid?<div className="tal-fix"><Info size={17}/><span>Для «{invalid.name}» пока не хватает очков в предыдущих рядах. {canFix?'Можно дополнить старые отметки по видео.':'Сними недоступные ранги или добавь очки выше.'}</span>
   {canFix&&<button className="link" onClick={()=>save(repaired)}>Добавить {total(repaired)-used} очк.</button>}
  </div>:<div className="tal-help">
   <MousePointer2 size={15}/>
   <span className="tal-desktop">{edit?'ЛКМ добавляет очко, ПКМ возвращает. Shift + ЛКМ даёт максимум.':'Наведи на талант, чтобы увидеть эффект. Нажми для подробностей.'}</span>
   <span className="tal-touch">{edit?'Нажми на талант, чтобы изменить ранг.':'Нажми на талант, чтобы узнать его эффект.'}</span>
   {edit&&!matches&&<span className="tal-legend"><i/>{savedUniversal?'Универсал · разница с видео':'Отличается от видео'}</span>}
  </div>}
  <div className="tal-switch" role="group" aria-label="Выбрать ветку">{branches.map((name,b)=>{
   const Sign=symbols[b]
   return <button className={'spec'+b} key={b} aria-pressed={branch===b} onClick={()=>{selectBranch(b);hover(null)}}><Sign size={17}/>{name}<b>{counts[b]}</b></button>
  })}</div>
  <div className="tal-trees">
   {tabs.map((list,b)=>{
    const Sign=symbols[b]
    return <section className={'tal-branch spec'+b+(branch===b?' current':'')} key={b} aria-label={branches[b]}>
     <div className="tal-branch-head">
      <Sign size={22} strokeWidth={1.8}/><h2>{branches[b]}</h2><strong>{counts[b]}</strong>
      {edit&&<button disabled={!counts[b]} aria-label={'Сбросить ветку «'+branches[b]+'»'} title="Сбросить ветку" onClick={()=>clear(b)}><RotateCcw size={16}/></button>}
     </div>
     <div className="tal-art">
      <div className="tal-levels" aria-hidden>{[0,5,10,15,20,25,30].map((n,row)=><span key={n} className={tally(a,b,row)>=n?'ok':''}>{n}</span>)}</div>
      <div className="tal-grid"><Links list={list} a={a}/>{list.map(node)}</div>
     </div>
    </section>
   })}
  </div>
  <div className="tal-caption"><Info size={15}/>Слева от ряда указано, сколько очков нужно вложить выше в этой ветке.</div>
  {activeDamage&&<div className="tal-damage-note">Цифры со знаком в дереве показывают разницу со сборкой из видео. Если изменить ранги в редакторе, сайт переключится на APL для своей сборки.</div>}
  <Rotation preset={rotationTab} a={a} d={d} update={update}/>
  {universalMode&&<UniversalNotes rotation={jump}/>}
  {activeDamage&&<div className="tal-fights">
   <h2>Как ускорить зачистку</h2>
   <p>На сборе двигайся боком и держи противников перед щитом. Уйди за угол, чтобы подошли маги. После остановки используй «Скованную сущность Эраникуса», если она у тебя есть. Переключайся с убегающей цели на ближайшую живую.</p>
   <p>«Гнев небес» против нежити и демонов оставлен на ручное применение. Заклинание читается 2 секунды и может задеть соседнюю группу в радиусе 20 м. Для сравнения с прежним билдом запиши время и остаток маны после трёх одинаковых сборов.</p>
   <div className="tal-fight-links"><a className="link" href="#journal">Журнал фарма</a><a className="link" href="https://mobalytics.gg/wow-forever/profile/jampanos-lz7ohi/classes/paladin-aoe-farming" target="_blank" rel="noopener">Печать и сбор паков · Jampanos</a></div>
  </div>}
  <section className="tal-tips"><h2>{universalMode||edit&&savedUniversal?'Как экономить ману':'Ключевые таланты для АоЕ-фарма'}</h2>
   <div>{(universalMode||edit&&savedUniversal?[24,8,33]:keyTips).map(index=>{
    const t=nodes[index]
    return <button key={index} onClick={()=>{selectBranch(t.tree);show(t)}}>
     <Icon t={t}/><span><b>{t.name} <em>{a[t.index]}/{t.max}</em></b><small>{reason(t,a)}</small></span><ChevronRight size={17}/>
    </button>
   })}</div>
  </section>
  <div className="tal-source">Версия 1.60.1.71346 · <a className="link" href="https://forevercraft.ru/talents/paladin/" target="_blank" rel="noopener">Данные талантов</a> · <a className="link" href="https://forevercraft.ru/abilities/paladin/" target="_blank" rel="noopener">Книга заклинаний</a> · Иконки © Blizzard Entertainment</div>
  {peek&&!detail&&!confirm&&<Tooltip peek={peek} a={a} edit={edit}/>}
  {detail&&<Sheet label={detail.name} close={dismiss}>
   <Description t={detail} a={a} edit={edit} detail/>
   {edit?<><div className="tal-adjust">
    <button aria-label="Снять очко" disabled={!!block(a,detail,-1)} onClick={()=>spend(detail,-1)}><Minus size={20}/></button>
    <div aria-live="polite"><b>{a[detail.index]} / {detail.max}</b><small>Свободно {remaining}</small></div>
    <button aria-label="Добавить очко" disabled={!!block(a,detail,1)} onClick={()=>spend(detail,1)}><Plus size={20}/></button>
   </div>
   <div className="tal-dialog-actions">
    {detail.max>1&&<button className="tal-plain" disabled={!!block(a,detail,1)} onClick={()=>spend(detail,Math.min(detail.max-a[detail.index],remaining))}>До максимума</button>}
    <button className="tal-main" onClick={()=>inspect(null)}>Готово</button>
   </div></>:<div className="tal-dialog-actions">
    <button className="tal-plain" onClick={dismiss}>Закрыть</button>
    <button className="tal-main" onClick={()=>{view('mine');selectBranch(detail.tree)}}>Моя сборка · {mine[detail.index]}/{detail.max}</button>
   </div>}
  </Sheet>}
  {confirm&&<Sheet label={confirm.name} close={()=>ask(null)}>
   <h3>{confirm.name}</h3><p>{confirm.description}</p>
   {confirm.next===preset&&<ul className="tal-review">
    {nodes.filter(t=>mine[t.index]!==preset[t.index]).map(t=><li key={t.key}>
     <Icon t={t}/><span>{t.name}</span><small>Было {mine[t.index]}/{t.max}</small><b data-diff={mine[t.index]<preset[t.index]?'plus':'minus'}>{preset[t.index]}/{t.max}</b>
    </li>)}
   </ul>}
   <div className="tal-dialog-actions"><button className="tal-plain" onClick={()=>ask(null)}>Отмена</button>
    <button className="tal-main" onClick={()=>{save(confirm.next);ask(null);view('mine')}}>{confirm.action}</button></div>
  </Sheet>}
  {error&&<div className="toast" role="status">{error}</div>}
 </section>
}
