import {useState} from 'react'
import {Check,Copy} from 'lucide-react'
import {gold} from './game'

export function Coin({n}:{n?:number}){return <span className="money">{n!==undefined&&gold(n)}<i className="coin" role="img" aria-label="золота"/></span>}
export function Box({checked,toggle,label}:{checked:boolean,toggle:()=>void,label:string}){
 return <button type="button" className={'box '+(checked?'on':'')} role="checkbox" aria-label={label} aria-checked={checked} onClick={toggle}>{checked&&<Check size={16} strokeWidth={3.5}/>}</button>
}
export function CopyName({name}:{name:string}){
 const [copied,confirm]=useState(false)
 async function copy(){
  try{await navigator.clipboard.writeText(name);confirm(true);setTimeout(()=>confirm(false),1300)}
  catch{window.prompt('Скопируй название предмета',name)}
 }
 return <button className={'copy '+(copied?'success':'')} title={copied?'Скопировано':'Копировать название'} aria-label={'Копировать · '+name} onClick={copy}>
  {copied?<Check size={17}/>:<Copy size={15}/>}
 </button>
}
export function Bar({val,max,forecast=0}:{val:number,max:number,forecast?:number}){
 const w=(n:number)=>Math.min(100,Math.max(0,max?n/max*100:0))+'%'
 return <div className="bar" role="progressbar" aria-label="Прогресс" aria-valuenow={Math.round(Math.min(val,max)*100)/100} aria-valuemax={max}><i style={{width:w(forecast)}}/><b style={{width:w(val)}}/></div>
}
