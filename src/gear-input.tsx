import {useEffect,useRef,useState} from 'react'
import {ArrowRight,Check,Clipboard,Copy,ExternalLink,FileUp,Search,Shield,Trash2,X} from 'lucide-react'
import {bios,classLink,slots,slotLabel,wordsFor,matchesWords,type Hero} from './class-model'
import {fitsSlot,iconFor,normalizeOutfit,pieceName,propsFor,type Catalog} from './gear-compare'
import {maxImport,readOutfit,type GearDraft,type Outfit,type Piece} from './gear-io'

export const external={target:'_blank',rel:'noopener noreferrer'}
export function CopyData({get,label}:{get:()=>string,label:string}){
 const [sent,set]=useState(false)
 useEffect(()=>{
  if(!sent)return
  const stop=window.setTimeout(()=>set(false),2300)
  return ()=>window.clearTimeout(stop)
 },[sent])
 async function copy(){
  const data=get()
  try{await navigator.clipboard.writeText(data);set(true)}
  catch{window.prompt('Выдели и скопируй текст',data)}
 }
 return <button className="link" type="button" onClick={()=>void copy()}>{sent?<Check size={15}/>:<Copy size={15}/>}{sent?'Скопировано':label}</button>
}
export function GearIcon({cat,id}:{cat:Catalog,id:number}){
 const src=iconFor(id,cat)
 return src?<img loading="lazy" width={36} height={36} alt="" src={src}/>:<i className="gi-placeholder"><Shield size={20}/></i>
}
export type Preview=GearDraft&{moved?:boolean}
export function ImportBox({cat,hero,reference=false,accept,cancel,manual}:{cat:Catalog,hero:Hero,reference?:boolean,accept:(preview:Preview)=>void,cancel?:()=>void,manual?:()=>void}){
 const [message,tell]=useState(''),[raw,input]=useState(''),[busy,wait]=useState(false),[other,warn]=useState<Hero>()
 const file=useRef<HTMLInputElement>(null)
 const clear=()=>{tell('');warn(undefined)}
 async function load(value:string|File){
  clear();wait(true)
  try{
   if(typeof value!=='string'&&value.size>maxImport)throw Error('Выбери файл размером до 3 МБ.')
   const draft=await readOutfit(typeof value==='string'?value:await value.text())
   if(draft.hero&&draft.hero!==hero){
    warn(draft.hero)
    throw Error('Класс в выгрузке — «'+bios[draft.hero].name+'». Сейчас открыт класс «'+bios[hero].name+'».')
   }
   const normalized=normalizeOutfit(draft.items,cat)
   input('')
   accept({...draft,...normalized})
  }catch(e){tell(e instanceof Error?e.message:'Не удалось прочитать данные. Проверь файл и повтори импорт.')}
  finally{wait(false)}
 }
 return <div className="gi-input">
  <div className="gi-line"><h3><Clipboard size={18}/>{reference?'Свой эталон из WoWSims':'Импорт экипировки'}</h3>
   {!reference&&<a className="link" href="https://github.com/wowsims/exporter" {...external}>Аддон WoWSims Exporter <ExternalLink size={14}/></a>}
  </div>
  {!reference?<ol className="gi-how">
   <li>В игре введи <code>/wse export</code> и нажми <kbd>Ctrl+C</kbd>.</li>
   <li>Вставь текст в поле или выбери файл. Подойдёт и полная ссылка WoWSims Forever.</li>
   <li>Проверь вещи и сохрани комплект для класса «{bios[hero].name}».</li>
  </ol>:<p>Вставь JSON или ссылку с выбранной экипировкой. Этот эталон действует до выхода из сравнения.</p>}
  <textarea value={raw} disabled={busy} onChange={e=>{clear();input(e.target.value)}} rows={reference?3:4} maxLength={maxImport+1} autoComplete="off" autoCorrect="off" spellCheck={false}
   aria-label={reference?'Эталон WoWSims':'Экспорт персонажа'} placeholder="JSON из аддона, экспорт симулятора или https://wowsims.com/forever/…#…"
   onKeyDown={e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();void load(raw)}}}/>
  <div className="gi-actions">
   <button type="button" className="primary" disabled={busy||!raw.trim()} onClick={()=>void load(raw)}>{busy?'Проверяю…':reference?'Сравнить с эталоном':'Проверить вещи'}<ArrowRight size={15}/></button>
   <button type="button" className="cs-btn" disabled={busy} onClick={()=>file.current?.click()}><FileUp size={16}/>Выбрать файл</button>
   <input ref={file} type="file" hidden accept=".txt,.json,application/json,text/plain" aria-label={reference?'Файл эталона':'Файл экипировки'} onChange={e=>{
    const f=e.currentTarget.files?.[0]
    e.currentTarget.value=''
    if(f)void load(f)
   }}/>
   {manual&&<button type="button" className="link" onClick={manual} disabled={busy}>Ввести вручную</button>}
   {cancel&&<button type="button" className="link" onClick={cancel} disabled={busy}>Отмена</button>}
  </div>
  {message&&<div className="gi-warn" role="alert">{message} {other&&<a className="link" href={classLink(other,bios[other].start,'gear','import')}>Открыть импорт · {bios[other].name}</a>}</div>}
  {!reference&&<small>Текст разбирается в браузере. В прогресс записываются только номера вещей, чар и свойств с датой сохранения. Файл до 3 МБ.</small>}
 </div>
}

export function EditSlot({cat,hero,items,initial,apply,close}:{cat:Catalog,hero:Hero,items:Outfit,initial:number,apply:(items:Outfit)=>void,close:()=>void}){
 const [i,choose]=useState(initial),[query,search]=useState(''),[chosen,pick]=useState(items[initial])
 const [warning,tell]=useState('')
 const terms=wordsFor(query),entries=terms.length?Object.keys(cat.items).map(Number)
  .filter(id=>fitsSlot(cat.items[id],i)&&matchesWords(terms,[id,pieceName(id,cat)]))
  .sort((a,b)=>Number(String(b)===query)-Number(String(a)===query)||cat.items[b][3]-cat.items[a][3]):[]
 const random=chosen&&cat.items[chosen.id]?.[7]?.[1]
 const input=useRef<HTMLInputElement>(null)
 function change(p:Piece|null){pick(p);search('');tell('')}
 function confirm(p:Piece|null){
  const next=items.slice()
  next[i]=p
  if(i===14&&p&&cat.items[p.id]?.[2]===4)next[15]=null
  try{apply(normalizeOutfit(next,cat).items)}
  catch(e){tell(e instanceof Error?e.message:'Проверь предмет.')}
 }
 return <section className="gi-edit" aria-label="Редактор ячейки">
  <div className="gi-line"><h3>Изменить ячейку</h3><button type="button" className="link" onClick={close}><X size={15}/>Закрыть</button></div>
  <div className="gi-actions">
   <select aria-label="Ячейка экипировки" value={i} onChange={e=>{choose(+e.target.value);change(items[+e.target.value]);input.current?.focus()}}>
    {slots.map((s,n)=><option value={n} key={s}>{slotLabel(hero,s)}{items[n]?' · есть':''}</option>)}
   </select>
   <label className="gi-search"><Search size={16}/><input autoComplete="off" ref={input} aria-label="Название или номер предмета" placeholder="Название или номер предмета" value={query} onChange={e=>search(e.target.value)}/></label>
  </div>
  {terms.length>0&&<div className="gi-found">
   {entries.slice(0,12).map(id=><button type="button" key={id} onClick={()=>change(chosen?.id===id?chosen:{id,enchant:0,suffix:0})}>
    <GearIcon {...{cat,id}}/><span>{pieceName(id,cat)}<small>Ур. {cat.items[id][3]} · №{id}</small></span></button>)}
   {!entries.length&&<p>В этой ячейке совпадений нет. Попробуй номер предмета или другую часть названия.</p>}
   {entries.length>12&&<p>Первые 12 из {entries.length}. Уточни запрос, чтобы сузить список.</p>}
  </div>}
  {chosen&&<div className="gi-actions">
   <GearIcon cat={cat} id={chosen.id}/><strong>{pieceName(chosen.id,cat)}</strong>
   <label>Чары <select value={chosen.enchant} aria-label="Чары предмета" onChange={e=>pick({...chosen,enchant:+e.target.value})}>
    <option value="0">Без чар</option>
    {chosen.enchant>0&&!cat.enchants[chosen.enchant]&&<option value={chosen.enchant}>№{chosen.enchant}</option>}
    {Object.keys(cat.enchants).map(Number).map(n=><option key={n} value={n}>{propsFor({...chosen,enchant:n},cat,true).enchant} · {n}</option>)}
   </select></label>
   {random&&<label>Свойство <select value={Math.abs(chosen.suffix)} aria-label="Случайное свойство" onChange={e=>pick({...chosen,suffix:+e.target.value})}>
    <option value="0">Не указано</option>
    {random.map(n=><option key={n} value={n}>{cat.suffixes[n]?.[0]||'Свойство'} · {n}</option>)}
   </select></label>}
  </div>}
  {i===14&&chosen&&cat.items[chosen.id]?.[2]===4&&items[15]&&<p>Двуручное оружие займёт обе руки. В предпросмотре предмет из левой руки будет снят.</p>}
  <small>Показаны совпадения по ячейке. Учитывай класс, профессию и допустимые чары самостоятельно.</small>
  {warning&&<div className="gi-warn" role="alert">{warning}</div>}
  <div className="gi-actions"><button type="button" className="cs-btn" disabled={!chosen} onClick={()=>confirm(chosen)}>Применить к просмотру</button>
   {items[i]&&<button className="link" type="button" onClick={()=>confirm(null)}><Trash2 size={14}/>Очистить ячейку</button>}
  </div>
 </section>
}
