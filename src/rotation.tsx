import {useEffect,useRef,useState} from 'react'
import {Check,Copy,Download,Droplets} from 'lucide-react'
import type {Props} from './game'
import {defaultReserve,fileName,roles,rotation} from './universal-apl'

export function Rotation({d,update}:Props){
 const savedRole=Number(d['apl-role']),savedMana=Number(d['apl-reserve'])
 const [chosen,setRole]=useState<number|null>(null),[threshold,setMana]=useState<number|null>(null)
 const role=chosen??(roles[savedRole]?savedRole:0)
 const mana=threshold??(savedMana>=30&&savedMana<=60&&savedMana%5===0?savedMana:defaultReserve)
 const same=savedRole===role&&savedMana===mana
 const [state,setState]=useState(''),[expanded,toggle]=useState(false)
 const area=useRef<HTMLTextAreaElement>(null)
 const text=rotation(role,mana)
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
  <h3>Ротация APL · 13/31/7</h3>
  <div role="group" aria-label="Роль" className="tal-cases">
   {roles.map((name,i)=><button type="button" key={name} onClick={()=>setRole(i)} aria-pressed={role===i}>{name}</button>)}
  </div>
  <p>{[
   'Начни бой сам. Включи применение лечения на себя. С включённым Work out of combat профиль поддерживает «Ауру воздаяния» и «Праведное неистовство».',
   'Профиль поддерживает «Печать ярости» в бою. Оба правосудия оставлены тебе для перехвата врагов. Когда нужна угроза, применяй «Освящение» вручную даже ниже порога.',
   'Выключи «Праведное неистовство» и сними «Печать ярости» вручную. Профиль не включает их и оставляет выбор ауры тебе.'
  ][role]}</p>
  <div className="tal-mana">
   <label htmlFor="mana-limit"><Droplets size={18}/>Порог экономии <output>{mana}%</output></label>
   <input id="mana-limit" type="range" min="30" max="60" step="5" value={mana} aria-valuetext={mana+'%'} onChange={e=>setMana(Number(e.target.value))}/>
   <div><span>Чаще атаковать</span><button className="link" onClick={()=>setMana(defaultReserve)}>Сбросить</button><span>Беречь ману</span></div>
  </div>
  <ul className="tal-rules" aria-live="polite">
   <li><b>От {mana+10}%</b><span>«Освящение» на месте от трёх врагов. Цель должна прожить дольше 6 секунд или быть боссом.</span></li>
   <li><b>От {mana+7}%</b><span>«Щит небес» под нагрузкой. При здоровье ниже 60% можно потратить ману на защиту, если её больше 18%.</span></li>
   {role!==1&&<li><b>Ниже {mana+10}%</b><span>«Печать мудрости» в долгом бою от 80% здоровья, от трёх врагов — от 90%. Если печати нет, порог для Мудрости — {mana+18}%. При падении здоровья профиль вернёт Свет.</span></li>}
   <li><b>От {mana+25}%</b><span>«Экзорцизм» и «Молот гнева» по одиночной цели, если выполнены условия заклинания.</span></li>
  </ul>
  <p className="tal-manual">«Священный удар» остаётся первым в атаке. Порог ограничивает траты. Запас маны может опуститься ниже. Очищение и большие защитные умения нажимай сам.</p>
  <div className="tal-export">
   <button type="button" className="tal-main" onClick={()=>void copy()}>{state==='done'?<Check size={17}/>:<Copy size={17}/>}{state==='done'?'Скопировано':'Скопировать APL'}</button>
   <a className="tal-plain" download={fileName(role,mana)} href={'data:text/plain;charset=utf-8,'+encodeURIComponent(text)}><Download size={17}/>Скачать .txt</a>
   <button type="button" className="link" aria-expanded={expanded} onClick={()=>toggle(!expanded)}>{expanded?'Скрыть код':'Показать код'}</button>
  </div>
  {expanded&&<textarea readOnly wrap="off" rows={10} aria-label="Текст ротации APL" ref={area} onFocus={e=>e.currentTarget.select()} value={text}/>}
  <button type="button" className="link tal-persist" disabled={same} onClick={()=>update({'apl-role':role,'apl-reserve':mana})}>{same?'Роль и порог выбраны':'Запомнить роль и порог'}</button>
  <small role="status">{state==='manual'?'Выделенный текст можно скопировать вручную. ':'Меняешь порог или роль — скопируй обновлённый текст в программу. '}Профиль составлен по твоему примеру. Проверь распознавание swift_judgement и templars_bulwark в своей программе.</small>
 </>
}
