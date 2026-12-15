import {createContext,useContext,useEffect,useRef,useState,type ReactNode,type CSSProperties} from 'react'
import {Check,ChevronRight,Eye,RotateCcw,Shield,ShieldOff,Sword,X} from 'lucide-react'
import type {Data,Props} from './game'
import {type Hands,type HandSlot,original,starter,bisHands,weapons,shields,weapon,shield,readHands,describe,handsPatch,changeHand} from './hands'

type TryItem={slot:HandSlot,id:number}
const RoomContext=createContext<(preview?:TryItem)=>void>(()=>{})

export function Character({hands}:{hands:Hands}){
 const crest=shields.findIndex(s=>s.id===hands.off)
 return <span className="undead-model" role="img" aria-label={'Андед-паладин · '+describe(hands)}>
  <img className="undead-body" src={'./undead/'+weapon(hands).art+'.webp'} width={1024} height={1536} alt="" draggable={false}/>
  {crest>=0&&<span className="undead-crest" data-row={Math.floor(crest/3)} style={{'--column':crest%3} as CSSProperties}/>}
 </span>
}
export function CharacterButton({d,mode}:{d:Data,mode:'banner'|'doll'|'small'}){
 const open=useContext(RoomContext)
 const hands=readHands(d)
 return <button type="button" className={'undead-trigger ud-'+mode} aria-haspopup="dialog" title={'На мне · '+describe(hands)}
   aria-label={'Примерить оружие. На мне · '+describe(hands)} onClick={()=>open()}>
   <Character hands={hands}/>
   <span className="ud-caption"><Eye size={16}/>{mode==='banner'?'Примерить оружие':'Примерить'}<ChevronRight size={15}/></span>
 </button>
}
export function TryButton({part,id}:{part:string,id:number}){
 const open=useContext(RoomContext)
 if(part!=='reaver'&&part!=='crest')return null
 const slot=part==='reaver'?'main':'off'
 const piece=(slot==='main'?weapons:shields).find(p=>p.id===id)
 if(!piece)return null
 return <button type="button" className="ud-try link" aria-haspopup="dialog" aria-label={'Примерить · '+piece.name} onClick={()=>open({slot,id})}><Eye size={15}/>Примерить</button>
}

const empty={id:0,name:'Без щита'}
function Choices({slot,current,change}:{slot:HandSlot,current:Hands,change:(h:Hands)=>void}){
 const right=slot==='main'
 const entries=right?weapons:[...shields,empty]
 const label=right?'Оружие':'Щит'
 const name=right?weapon(current).name:shield(current)?.name||empty.name
 return <div className="ud-choice" role="group" aria-label={label}>
  <div className="ud-choice-title">{right?<Sword size={17}/>:<Shield size={17}/>}<span>{label}</span><strong aria-live="polite">{name}</strong></div>
  <div className="ud-options">
   {entries.map(o=>{
    const active=current[slot]===o.id
    return <button type="button" key={o.id} aria-pressed={active} aria-label={o.name} title={o.name} onClick={()=>change(changeHand(current,slot,o.id))}>
     {o.id?<img src={'./gear/'+o.id+'.png'} alt="" width={45} height={45}/>:<ShieldOff size={20}/>}
     {active&&<Check size={16} strokeWidth={3} className="ud-check"/>}
    </button>
   })}
  </div>
 </div>
}
function FittingRoom({d,update,preview,close}:{preview?:TryItem,close:()=>void}&Props){
 const node=useRef<HTMLDialogElement>(null)
 const [draft,set]=useState<Hands|null>(null)
 const worn=readHands(d)
 const h=draft??(preview?changeHand(worn,preview.slot,preview.id):worn)
 const changed=h.main!==worn.main||h.off!==worn.off
 const two=h.main===original.main
 const solo=!!d['aoe-no-raids']
 useEffect(()=>{
  const el=node.current!
  el.showModal()
  return ()=>el.close()
 },[])
 const sets:[string,Hands][]=[['Пример',original],['Для старта',starter],['АоЕ-бис',bisHands(solo)]]
 function save(){
  if(!changed)return
  update(handsPatch(h))
  close()
 }
 return <dialog className="ud-room" ref={node} aria-label="Примерочная оружия"
  onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===node.current)close()}}>
  <article>
   <div className="ud-title"><h2>Примерочная</h2><button aria-label="Закрыть примерочную" onClick={close}><X size={21}/></button></div>
   <div className="ud-inside">
    <div className="ud-stage">
     <Character hands={h}/>
     <span className="ud-state">{changed?'Примерка':'На мне'}</span>
    </div>
    <div className="ud-controls">
     <p className="ud-race">Андед · Паладин · 60 уровень</p>
     <div className="ud-sets" role="group" aria-label="Готовые комплекты">
      {sets.map(([text,kit])=><button key={text} aria-pressed={kit.main===h.main&&kit.off===h.off} onClick={()=>set(kit)}>{text}</button>)}
     </div>
     <Choices slot="main" current={h} change={set}/>
     <Choices slot="off" current={h} change={set}/>
     <p className="ud-note">{two?'«Ледорез Таруна» занимает обе руки. Если выбрать щит, молот снимется.':!h.main?'Двуручный молот снят. Выбери одноручное оружие для правой руки.':!h.off?'Левая рука свободна. Для фарма в защите добавь щит.':'Оружие и щит совместимы. Можно менять их по отдельности.'}</p>
     <p className="ud-hint">«Надеть» обновит раздел «На мне». Покупки и расходы останутся прежними.</p>
    </div>
   </div>
   <div className="ud-actions">
    <button className="link" disabled={!changed} onClick={()=>set(worn)}><RotateCcw size={15}/>Сбросить</button>
    <button className="ud-cancel" onClick={close}>{changed?'Отмена':'Закрыть'}</button>
    <button className="primary" onClick={save} disabled={!changed}><Check size={16}/>{changed?'Надеть':'Надето'}</button>
   </div>
  </article>
 </dialog>
}
export function Dressing({d,update,deepLink,children}:Props&{deepLink:boolean,children:ReactNode}){
 const [request,show]=useState<{preview?:TryItem}|null>(null)
 useEffect(()=>{
  const leave=()=>show(null)
  window.addEventListener('hashchange',leave)
  return ()=>window.removeEventListener('hashchange',leave)
 },[])
 function close(){show(null);if(deepLink)window.location.replace('#gear')}
 return <RoomContext.Provider value={preview=>show({preview})}>
  {children}
  {(request||deepLink)&&<FittingRoom d={d} update={update} preview={request?.preview} close={close}/>}
 </RoomContext.Provider>
}
