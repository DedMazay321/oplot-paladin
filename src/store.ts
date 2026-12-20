import {useEffect,useRef,useState} from 'react'
import {z} from 'zod'
import type {Data,Change} from './game'
import {locations} from './farm-data'

const key='oplot-paladin:progress:v1'
const amount=z.number().finite().min(0).max(1_000_000)
const run=z.object({
  date:z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  location:z.string().refine(s=>locations.includes(s)),
  minutes:z.number().int().min(1).max(1440),
  loot:amount,cost:amount,created:z.number().int().positive(),
  note:z.string().max(200),build:z.number().int().min(0).max(20).optional(),
  ore:z.boolean().optional(),herbs:z.boolean().optional(),
  mana:z.number().int().min(0).max(100).optional()
}).strip() // Older backups may contain extra fields on a run.
const field=z.string().regex(/^[a-zA-Z0-9_-]{1,70}$/).refine(k=>!(k in Object.prototype)&&k!=='prototype')
const entries=z.record(field,z.union([z.boolean(),amount,z.number().int().min(1e12).max(5e12),run]))
 .refine(d=>Object.entries(d).every(([k,v])=>k.startsWith('run-')===(typeof v==='object')))
export const backup=z.object({format:z.literal('oplot-v1'),date:z.string().datetime(),data:entries}).strict()
export function copyOf(data:Data){
  return JSON.stringify({format:'oplot-v1',date:new Date().toISOString(),data})
}
export function merge(current:Data,patch:Data){
  const next={...current}
  for(const [k,v] of Object.entries(patch)){
    if(v===null)delete next[k]
    else next[k]=v
  }
  return next
}
function read(){
  const raw=localStorage.getItem(key)
  return raw?backup.parse(JSON.parse(raw)).data:{}
}
function start(){
  try{return {d:read() as Data,saved:true}}
  catch{return {d:{} as Data,saved:false}}
}
export default function useProgress(){
  const [state,set]=useState(start)
  const latest=useRef(state)
  function apply(d:Data,saved:boolean){
    latest.current={d,saved}
    set(latest.current)
  }
  function save(d:Data){
    try {localStorage.setItem(key,copyOf(d));apply(d,true);return true}
    catch {apply(d,false);return false}
  }
  const update:Change=patch=>{
    let d=latest.current.d
    if(latest.current.saved){
      try {d=read()}catch {apply(merge(d,patch),false);return}
    }
    save(merge(d,patch))
  }
  useEffect(()=>{
    function sync(e:StorageEvent){
      if((e.key===key||e.key===null)&&latest.current.saved){
        try {apply(read(),true)}catch {apply(latest.current.d,false)}
      }
    }
    window.addEventListener('storage',sync)
    return ()=>window.removeEventListener('storage',sync)
  },[])
  return {...state,update,retry:()=>save(latest.current.d),restore:save}
}
