import {useEffect,useRef,useState,type CSSProperties} from 'react'
import {Check,Copy,ExternalLink,Flag,Minus,MousePointer2,Plus,RotateCcw,Swords,Undo2,X,Compass,Lightbulb,Network} from 'lucide-react'
import type {Props} from './game'
import {Training} from './skill-rank'
import {classTrees} from './class-trees'
import {SimTalents} from './sim-panel'
import {profilesFor,simDigits,sameBuild} from './sim-profiles'
import {classLink,treeIcon,type ClassBuild,type Hero,type TalentTree} from './class-model'
import {classImage,forSpec,fitsPlan} from './class-guide'
import {farmBySlug} from './farm-data'
import {classCap,classPoints,distribution,rankError,summaries,parseBuildCode,saveRanks,customRanks,earlierRanks,calcLink,classRequirement} from './class-tools'

type NodeInfo={t:TalentTree,a:number[],i:number}
function TalentText({t,a,i}:NodeInfo){
 const n=t.nodes[i],rank=a[i],need=classRequirement(t,a,n)
 return <>
  <div className="ct-talent-heading">
   <img width={44} height={44} alt="" src={treeIcon(n.icon)}/>
   <div><b>{n.name}</b><small>{t.branches[n.tree]} · Ранг {rank}/{n.max}</small></div>
  </div>
  <div className="ct-effect">
   {!rank&&<strong>Первый ранг</strong>}<p>{summaries(n,rank||1)}</p>
   {rank>0&&rank<n.max&&<><strong>Следующий ранг</strong><p>{summaries(n,rank+1)}</p></>}
   {need&&<small>{need}</small>}
  </div>
 </>
}
function TalentDialog({t,a,i,close,change,frozen}:{close:()=>void,change:(next:number[])=>void,frozen:boolean}&NodeInfo){
 const ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{const el=ref.current!;el.showModal();return ()=>el.close()},[])
 const n=t.nodes[i],down=rankError(t,a,i,-1),up=rankError(t,a,i,1)
 const adjust=(by:number)=>{if(!frozen&&!rankError(t,a,i,by))change(a.map((x,j)=>i===j?x+by:x))}
 return <dialog ref={ref} aria-label={n.name} className="ct-dialog" onClick={e=>{if(e.target===e.currentTarget)close()}} onCancel={e=>{e.preventDefault();close()}}>
  <section>
   <button className="cs-x" onClick={close} aria-label="Закрыть талант"><X size={19}/></button>
   <TalentText t={t} a={a} i={i}/>
   <Training spell={n.spell}/>
   {!frozen&&<div className="ct-adjust">
    <button className="cs-btn" aria-label="Убрать очко" title={down||'Убрать очко'} disabled={!!down} onClick={()=>adjust(-1)}><Minus size={19}/></button>
    <strong aria-live="polite">{a[i]} / {n.max}</strong>
    <button className="cs-btn" aria-label="Вложить очко" title={up||'Вложить очко'} disabled={!!up} onClick={()=>adjust(1)}><Plus size={19}/></button>
    <span>Свободно <b>{classCap-classPoints(a)}</b></span>
   </div>}
   <p role="status">{frozen?'Прими сборку по ссылке, чтобы менять таланты.':down&&a[i]>0?down:a[i]<n.max&&classPoints(a)===classCap?'Все очки распределены. Сними очко в другом таланте.':'Изменения ранга сохраняются сразу.'}</p>
   <button className="primary" onClick={close}>Готово</button>
  </section>
 </dialog>
}
function Connections({t,a,b}:{t:TalentTree,a:number[],b:number}){
 return <svg viewBox="0 0 400 700" preserveAspectRatio="none" aria-hidden="true">
 {t.nodes.map((n,i)=>{
  if(n.tree!==b||n.from<0)return null
  const p=t.nodes[n.from],on=p.max===a[n.from]
  const x=p.col*100+50,y=p.row*100+50,tx=n.col*100+50,ty=n.row*100+50
  const horizontal=p.row===n.row
  return <g key={i} className={on?'unlocked':''}>
   <line x1={x} y1={y} x2={tx} y2={ty}/>
   <path transform={'translate('+(tx-(horizontal?36:0))+' '+(ty-(horizontal?0:38))+') rotate('+(horizontal?-90:0)+')'} d="M-9,-6 L0,4 L9,-6 Z"/>
  </g>
 })}</svg>
}
function Tactics({hero,build}:{hero:Hero,build:ClassBuild}){
 const places=forSpec(hero,build.id).filter(p=>fitsPlan(p,build.id)).slice(0,3)
 return <div className="ct-lower">
  <section className="panel cs-panel">
   <h3><Swords size={19}/>Как играть за «{build.name}»</h3>
   <ol>{build.steps.map((s,i)=><li key={i}>{s}</li>)}</ol>
   <div className="ct-tip"><Lightbulb size={18}/>{build.tip}</div>
   <a className="link" href={build.source} target="_blank" rel="noopener noreferrer">{build.adapted&&build.source!==build.calc?'Основа адаптации · ':''}{build.sourceTitle} <ExternalLink size={14}/></a>
  </section>
  <section className="panel cs-panel">
   <h3><Compass size={19}/>Где попробовать</h3>
   {places.map(p=><a className="ct-place" key={p.slug} href={classLink(hero,build.id,'farm',p.slug)}>
    <span><b>{farmBySlug(p.slug)!.name}</b><small>{p.title}</small></span></a>)}
   <a className="link" href={classLink(hero,build.id,'farm')}>Все места фарма</a>
  </section>
 </div>
}
type Hover={i:number,rect:DOMRect}
function Popover({t,a,peek}:{t:TalentTree,a:number[],peek:Hover}){
 const {rect,i}=peek,w=330
 const style={left:rect.right+w+20<window.innerWidth?rect.right+12:Math.max(6,rect.left-w-12),
 top:Math.max(10,Math.min(window.innerHeight-338,rect.top-40)),width:w}
 return <div className="ct-tooltip" role="tooltip" style={style}><TalentText {...{t,a,i}}/></div>
}
export function ClassTalents({hero,build,d,update,focus}:{hero:Hero,build:ClassBuild,focus:string}&Props){
 const t=classTrees[hero],preset=build.ranks
 const shared=parseBuildCode(t,focus)
 const saved=customRanks(d,t,build.id),legacy=earlierRanks(d,t,build.id),current=saved||legacy?.ranks||preset
 const a=shared||current,points=distribution(t,a)
 const [selected,select]=useState(focus.startsWith('t-')?t.nodes.findIndex(n=>n.spell===Number(focus.slice(2))):-1)
 const [peek,hover]=useState<Hover>(),[pasted,notify]=useState(false)
 const [confirm,ask]=useState<''|'reset'|'zero'>(''),[history,set]=useState<number[][]>([])
 const [page,show]=useState(selected>=0?t.nodes[selected].tree:build.tree)
 const [err,report]=useState('')
 const total=classPoints(a)
 const match=profilesFor(hero,build.id).choices.find(c=>sameBuild(simDigits(t,c.code),a))
 useEffect(()=>{ask('');report('');hover(undefined);notify(false)},[focus])
 useEffect(()=>{
  const hide=()=>hover(undefined)
  window.addEventListener('scroll',hide,true)
  window.addEventListener('resize',hide)
  return ()=>{window.removeEventListener('scroll',hide,true);window.removeEventListener('resize',hide)}
 },[])
 useEffect(()=>{if(pasted){const tm=setTimeout(()=>notify(false),2300);return ()=>clearTimeout(tm)}},[pasted])
 const ownLink=classLink(hero,build.id,'build')
 const dismiss=()=>window.location.replace(ownLink)
 function change(next:number[],back=false){
  if(back)set(h=>h.slice(0,-1))
  else set(h=>[...h.slice(-40),current])
  ask('');report('');hover(undefined)
  update(saveRanks(d,t,build.id,next.every((n,i)=>n===preset[i])?null:next))
 }
 function shift(i:number,by:number){
  if(shared)return
  const issue=rankError(t,a,i,by)
  if(issue){report(issue);return}
  change(a.map((r,j)=>i===j?r+by:r))
 }
 async function share(){
  const url='https://dedmazay321.github.io/oplot-paladin/'+ownLink+'/v1-'+a.join('')
  try{await navigator.clipboard.writeText(url);notify(true)}catch{window.prompt('Скопируй ссылку на таланты',url)}
 }
 const wrong=focus&&!shared&&!focus.startsWith('t-')
 return <div className="class-talents">
  <div className="cs-block-title">
   <h2>{build.name} <span>{points.join(' / ')}</span></h2>
   <a className="link" target="_blank" rel="noopener noreferrer" href={calcLink(t,a)}>Калькулятор ForeverCraft<ExternalLink size={15}/></a>
  </div>
  <SimTalents {...{hero,build,a,current}} preview={!!shared}/>
  {legacy&&!shared&&<div className="ct-shared">
   <div><b>Дерево изменилось · свободно {legacy.left}</b><p>{legacy.removed.join(' · ')}. Старые очки сохранены до первого изменения или подтверждения.</p></div>
   <button className="cs-btn" onClick={()=>change(current)}>Сохранить исправление</button>
  </div>}
  {wrong&&<div className="cs-risk" role="alert">Ссылка на таланты повреждена. Показана твоя сборка без изменений.</div>}
  {shared&&<div className="ct-shared">
   <div><b>{match?'Просмотр · '+match.label:'Просмотр билда по ссылке'}</b><p>{sameBuild(a,current)?'У тебя уже выбраны эти таланты.':'При выборе изменятся только таланты «'+build.name+'». Экипировка останется прежней.'}</p></div>
   {!sameBuild(a,current)&&<button className="cs-btn" onClick={()=>{change(shared);dismiss()}}>Принять билд</button>}
   <button className="link" onClick={dismiss}>Мой вариант</button>
  </div>}
  <div className="ct-controls">
   <div className="ct-counter"><Network size={20}/><span><b>{total} из {classCap}</b> {total===classCap?'очков':'· свободно '+(classCap-total)}</span>
    <small>{shared?'Просмотр':legacy?'После правок':match?'WoWSims':saved?'Своя сборка':build.adapted?'Адаптация':'Рекомендация'}</small></div>
   {!shared&&<>
    <button className="cs-btn" disabled={!history.length} onClick={()=>change(history[history.length-1],true)} title="Отменить последнее изменение"><Undo2 size={16}/>Назад</button>
    <button className="cs-btn" disabled={!total} onClick={()=>ask('zero')}>С нуля</button>
    <button className="cs-btn" disabled={!saved&&!legacy} onClick={()=>ask('reset')}><RotateCcw size={15}/>Вернуть билд</button>
   </>}
   <button className="cs-btn" onClick={()=>void share()}>{pasted?<Check size={16}/>:<Copy size={16}/>}{pasted?'Ссылка скопирована':'Поделиться'}</button>
  </div>
  {confirm&&<div className="ct-shared"><span>{confirm==='zero'?'Освободить все очки для своей сборки?':'Вернуть базовый билд '+build.totals.join('/')+'?'}</span>
   <button className="cs-btn" onClick={()=>change(confirm==='zero'?a.map(()=>0):preset)}>{confirm==='zero'?'Освободить':'Вернуть'}</button>
   <button onClick={()=>ask('')}>Отмена</button></div>}
  <div className="ct-instructions"><MousePointer2 size={15}/><span>Нажми на талант для описания и смены ранга. <span>Правый клик снимает очко, Shift и клик добавляют.</span></span></div>
  {err&&<div className="cs-risk" role="status">{err}<button aria-label="Закрыть подсказку" onClick={()=>report('')}><X size={16}/></button></div>}
  <div className="ct-branch-nav">{t.branches.map((name,b)=><button key={b} aria-pressed={page===b} onClick={()=>show(b)}><span>{name}</span><b>{points[b]}</b></button>)}</div>
  <div className="ct-canopy">
   {t.branches.map((name,b)=><section key={b} aria-label={name} className={'ct-branch ct-'+b+(page===b?' current':'')} style={{'--scene':'url("'+classImage(hero,'scene')+'")'} as CSSProperties}>
    <div className="ct-branch-heading"><img src={treeIcon(t.treeIcons[b])} alt="" width={28} height={28}/><h3>{name}</h3><b>{points[b]}</b></div>
    <div className="ct-branch-body">
     <div className="ct-scale" aria-hidden>{[0,5,10,15,20,25,30].map(n=><span key={n} className={points[b]>=n?'lit':''}>{n}</span>)}</div>
     <div className="ct-net">
      <Connections {...{t,a,b}}/>
      {t.nodes.map((n,i)=>{
       if(n.tree!==b)return null
       const rank=a[i],available=!classRequirement(t,a,n)&&total<classCap
       const indicate=(el:HTMLElement)=>{if(selected<0&&window.matchMedia('(hover:hover) and (min-width:720px)').matches)hover({i,rect:el.getBoundingClientRect()})}
       return <button key={n.spell} className={'ct-node '+(rank===n.max?'full':rank?'part':available?'available':'unused')+(rank!==preset[i]?' changed':'')}
        style={{gridColumn:n.col+1,gridRow:n.row+1}} aria-label={n.name+' · '+rank+' из '+n.max} aria-haspopup="dialog"
        onMouseEnter={e=>indicate(e.currentTarget)} onMouseLeave={()=>hover(undefined)}
        onFocus={e=>{if(e.currentTarget.matches(':focus-visible'))indicate(e.currentTarget)}} onBlur={()=>hover(undefined)}
        onClick={e=>{if(e.shiftKey&&!shared){shift(i,1);return}hover(undefined);select(i)}}
        onContextMenu={e=>{if(!shared&&window.matchMedia('(hover:hover)').matches){e.preventDefault();shift(i,-1)}}}>
        <img src={treeIcon(n.icon)} width={46} height={46} alt=""/><span>{rank}/{n.max}</span></button>
      })}
     </div>
    </div>
   </section>)}
  </div>
  {peek&&selected<0&&<Popover {...{peek,t,a}}/>}
  {selected>=0&&<TalentDialog i={selected} t={t} a={a} change={change} frozen={!!shared} close={()=>{select(-1);if(focus.startsWith('t-'))dismiss()}}/>}
  <p className="ct-legend"><Flag size={15}/> Числа слева показывают, сколько очков нужно вложить выше. Стрелка требует полного ранга предыдущего таланта. Точка отмечает отличие от рекомендации.</p>
  {!sameBuild(a,preset)&&<p className="cs-note">Советы ниже относятся к базовой раскладке {build.totals.join('/')}. Для других вариантов смотри подсказку над деревом.</p>}
  <Tactics {...{hero,build}}/>
 </div>
}
