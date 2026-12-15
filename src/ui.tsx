import {useState} from 'react'
import {Check,Play} from 'lucide-react'
import {video,gold,Props} from './game'

export function Coin({n}:{n?:number}){return <span className="money">{n!==undefined&&gold(n)}<i className="coin" role="img" aria-label="золота"/></span>}
export function Box({checked,toggle,label}:{checked:boolean,toggle:()=>void,label:string}){
 return <button type="button" className={'box '+(checked?'on':'')} role="checkbox" aria-label={label} aria-checked={checked} onClick={toggle}>{checked&&<Check size={16} strokeWidth={3.5}/>}</button>
}
export function Price({value,save,name}:{value:number,save:(n:number)=>void,name:string}){
 const [edit,write]=useState<string|null>(null)
 const valid=(s:string)=>/^\d{1,5}([.,]\d{0,4})?$/.test(s)
 return <label className="price" title="Изменить сумму в золотых"><input aria-label={name} inputMode="decimal" value={edit??String(value).replace('.',',')} onFocus={e=>e.target.select()}
  onChange={e=>{const s=e.target.value;if(s===''||valid(s)){write(s);if(s!=='')save(Number(s.replace(',','.')))}}}
  onBlur={()=>write(null)} onKeyDown={e=>{if(e.key==='Enter')e.currentTarget.blur()}}/><Coin/></label>
}
export function Stamp({time}:{time:number}){return <a className="stamp" href={video+'&t='+time+'s'} target="_blank" rel="noopener"><Play size={13} fill="currentColor"/>{Math.floor(time/60)}:{String(time%60).padStart(2,'0')}</a>}
export function Row({d,update,id,name,badge}:{id:string,name:string,badge?:string}&Props){
 const on=!!d[id]
 return <button role="checkbox" aria-checked={on} className={'task '+(on?'done':'')} onClick={()=>update({[id]:!on})}><span className={'box '+(on?'on':'')}>{on&&<Check size={16} strokeWidth={3.5}/>}</span><span>{name}</span>{badge&&<b>{badge}</b>}</button>
}
export function Bar({val,max,forecast=0}:{val:number,max:number,forecast?:number}){
 const w=(n:number)=>Math.min(100,Math.max(0,max?n/max*100:0))+'%'
 return <div className="bar" role="progressbar" aria-label="Прогресс" aria-valuenow={Math.round(Math.min(val,max)*100)/100} aria-valuemax={max}><i style={{width:w(forecast)}}/><b style={{width:w(val)}}/></div>
}
