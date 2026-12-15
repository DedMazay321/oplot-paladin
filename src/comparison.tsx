import {Check,Shield,Sword,Undo2} from 'lucide-react'
import {type Props,enchants} from './game'
import {wearPatch} from './hands'
import {TryButton} from './character'
import {targets} from './bis-data'
import {compare,type Piece} from './plan'
import {Row} from './ui'
function PieceView({piece}:{piece:Piece}){
 return <span className="piece">
  {piece.icon?<img src={'./gear/'+piece.icon+'.png'} width="36" height="36" alt=""/>:<span className="pieceblank">{piece.name==='Свободно'?<Shield size={18}/>:<Sword size={18}/>}</span>}
  <span>{piece.name}</span>
 </span>
}
export function Wardrobe(props:Props&{focus:string,only:boolean,filter:(on:boolean)=>void}){
 const {d,update,focus,only,filter}=props
 const all=targets.map(t=>({t,...compare(t,d)}))
 const selected=all.filter(r=>r.choice)
 const items=only?selected:all
 return <>
 <div className="listhead"><h2>На мне</h2><b className="count">{all.filter(r=>r.changed).length} из 17 обновлено</b>
 <button className={'filter '+(only?'active':'')} aria-pressed={only} onClick={()=>filter(!only)}>{only?'Все ячейки':'Мои замены · '+selected.length}</button></div>
 <div className="wearintro">Нажми на вещь справа, чтобы сравнить варианты. После смены в игре нажми «Надел». Список покупок учтёт надетые вещи без новых расходов.</div>
 <div className="comparehead"><span>Сейчас на мне</span><span>Чем заменить</span></div>
 {!items.length&&<div className="empty">Выбери замену в карточке предмета.<a className="link" href="#bis">Открыть бис-лист</a></div>}
 {items.map(r=>{
  const {t,goal,current,changed,selected,worn,hasGoal,isBis,old}=r
  const k=t.gear.key
  const other=all.find(p=>p.t.gear.key!==k&&p.current.icon===goal.icon)
  return <section className={'compareline '+(focus===k?'spot':'')} key={k} id={'gear-'+k}>
   <div className="weartop"><h3>{t.slot}</h3>
    <TryButton part={k} id={goal.icon!}/>
    {changed&&<button title={k==='reaver'?'Вернуть «Ледорез Таруна» и снять щит':'Вернуть «'+old.name+'»'} onClick={()=>update(wearPatch(d,k,0))}><Undo2 size={14}/>Как в примере</button>}
   </div>
   <div className="comparison">
    <div className="nowitem"><PieceView piece={current}/>{changed&&<span className="inbag">{current.icon?<><Check size={14}/>Надето</>:'Выбери оружие'}</span>}</div>
    <div className="goalitem">
     {worn?<span className="success">Бис надет</span>:<a href={'#bis/'+k} title="Сравнить варианты"><PieceView piece={goal}/></a>}
     <div className="wearmeta">{worn?'':other?'Надето · '+other.t.slot:(selected?'Моя замена':isBis?'Бис':'План')+(hasGoal?' · Уже есть':'')}</div>
    </div>
    {!worn&&!other?<button className="wearbtn" aria-label={'Надел · '+goal.name} onClick={()=>update(wearPatch(d,k,goal.icon!))}><Check size={15}/>Надел</button>:<a className="wearbtn" href={'#bis/'+k}>Варианты</a>}
   </div>
  </section>
 })}
 <div className={'subheading '+(focus==='enchants'?'spot':'')} id="gear-enchants">Улучшения стартовых вещей</div>
 {enchants.map((e,j)=><Row {...props} key={e} name={e} id={'ench'+j}/>)}
 </>
}
