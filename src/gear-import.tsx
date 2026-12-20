import {useEffect,useRef,useState} from 'react'
import {Check,LoaderCircle,PackageCheck,Pencil,RefreshCw,Shield,Trash2,Undo2} from 'lucide-react'
import type {Data,Props} from './game'
import type {OutfitRow} from './class-tools'
import {bios,slots,type ClassBuild,type Hero} from './class-model'
import {equipmentFrom,equipPatch,savedKey,type Outfit} from './gear-io'
import {gearCatalog,markImported,type Catalog} from './gear-compare'
import {CopyData,EditSlot,ImportBox,type Preview} from './gear-input'
import {GearReport} from './gear-report'

type Page=Props&{hero:Hero,build:ClassBuild,index:number,rows:OutfitRow[]}
function Workspace({cat,hero,d,update,build,rows,index}:Page&{cat:Catalog}){
 const saved=equipmentFrom(d)
 const [preview,set]=useState<Preview>(),[form,open]=useState(!saved),[remove,ask]=useState(false)
 const [undo,remember]=useState<{patch:Data,label:string}>(),[editing,edit]=useState(-1)
 const items=preview?.items||saved
 const top=useRef<HTMLDivElement>(null)
 const focus=()=>window.requestAnimationFrame(()=>top.current?.scrollIntoView({block:'start'}))
 const reset=()=>{edit(-1);ask(false)}
 function accept(p:Preview){
  set(p);open(false);reset();focus()
 }
 function manual(){
  accept({format:'Введено вручную',hero,items:items||slots.map(()=>null)})
  edit(0)
 }
 function save(value:Outfit|null){
  remember({patch:saved?equipPatch(saved,Number(d[savedKey])):equipPatch(null),label:value?'Комплект сохранён.':'Сохранённый комплект удалён.'})
  update(equipPatch(value));reset();set(undefined);open(!value)
 }
 const count=items?.filter(Boolean).length||0
 const toMark=items?markImported(items,d):undefined
 const missing=Object.keys(toMark?.patch||{}).length
 const stamp=saved?new Date(Number(d[savedKey])).toLocaleString('ru-RU',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'}):''
 return <section className="gi-page" aria-label="Импорт и сравнение экипировки" ref={top}>
  {form&&<section className="panel gi-box"><ImportBox {...{hero,cat,accept,manual}} cancel={items?()=>open(false):undefined}/></section>}
  {undo&&!preview&&<div className="gi-actions gi-notice" role="status">{undo.label}<button type="button" className="link" onClick={()=>{update(undo.patch);open(undo.patch[savedKey]===null?true:undo.patch[savedKey]?false:!saved);remember(undefined);reset()}}><Undo2 size={15}/>Отменить</button></div>}
  {items&&<>
   <section className="gi-box panel gi-current">
    <div className="gi-line">
     <h3><Shield size={18}/>{preview?'Предпросмотр':'Мой персонаж'} · {bios[hero].name} · {count} из 17</h3>
     <small>{preview?preview.format+' · ещё не сохранено':'Сохранено '+stamp}</small>
    </div>
    {preview?.moved&&<p>Пустые ячейки отсутствовали в файле. Вещи расставлены по типу, проверь обе руки и парные слоты.</p>}
    {preview?.level&&preview.level!==60?<p className="gi-warn">Выгрузка с {preview.level}-го уровня. Готовые профили рассчитаны на 60-й.</p>:null}
    {preview&&!preview.hero&&<p>В файле не указан класс. Убедись, что выбран «{bios[hero].name}».</p>}
    {preview&&saved&&<p>Сохранение заменит прошлый импорт этого класса. Отметки, цели, цены, таланты и журнал сохранятся.</p>}
    {editing>=0?<EditSlot initial={editing} {...{cat,hero,items}} close={()=>edit(-1)} apply={v=>accept({hero,items:v,format:'Исправлено вручную'})}/>:<div className="gi-actions">
     {preview&&<button type="button" disabled={!count} className="primary" onClick={()=>save(items)}><Check size={16}/>{saved?'Заменить сохранённый комплект':'Сохранить комплект'}</button>}
     {!form&&<button type="button" className="cs-btn" onClick={()=>{open(true);reset();focus()}}><RefreshCw size={15}/>{preview?'Другой экспорт':'Обновить из игры'}</button>}
     <button type="button" className="link" onClick={()=>{reset();edit(0)}}><Pencil size={14}/>Изменить ячейку</button>
     {preview?<button type="button" className="link" onClick={()=>{set(undefined);open(!saved);reset()}}>Отменить просмотр</button>:<>
      <CopyData key={stamp} label="Скопировать для WoWSims" get={()=>JSON.stringify({class:hero,flavor:'forever',gear:{items:items.map(p=>p?{id:p.id,...(p.enchant?{enchant:p.enchant}:{}),...(p.suffix?{random_suffix:p.suffix}:{})}:null)}})}/>
      <button type="button" className="link" aria-expanded={remove} onClick={()=>ask(!remove)}><Trash2 size={14}/>Удалить импорт</button>
     </>}
    </div>}
    {remove&&<div className="gi-actions gi-warn"><span>Удалить только сохранённый комплект класса «{bios[hero].name}»?</span>
     <button type="button" className="cs-btn" onClick={()=>save(null)}>Удалить комплект</button><button type="button" className="link" onClick={()=>ask(false)}>Отмена</button>
    </div>}
    {!preview&&!!missing&&toMark&&<div className="gi-line gi-mark">
     <small>Отметки о получении в списках «Оплота» можно обновить отдельно.</small>
     <button type="button" className="link" onClick={()=>{update(toMark.patch);remember({patch:toMark.undo,label:'Добавлены отметки · '+missing})}}><PackageCheck size={16}/>Отметить полученными · {missing}</button>
    </div>}
   </section>
   <GearReport {...{cat,hero,d,build,items,rows,index}} edit={i=>{open(false);ask(false);edit(i);focus()}}/>
  </>}
 </section>
}
export function GearImport(props:Page){
 const [cat,set]=useState<Catalog>(),[error,fail]=useState(false),[retry,reload]=useState(0)
 useEffect(()=>{
  let alive=true
  fail(false)
  gearCatalog().then(c=>{if(alive)set(c)}).catch(()=>{if(alive)fail(true)})
  return ()=>{alive=false}
 },[retry])
 return cat?<Workspace key={props.hero+'/'+props.build.id} {...props} cat={cat}/>:<div className="gi-box panel" role="status">
  {error?<><p>Справочник WoWSims не загрузился. Предыдущий комплект сохранён. Проверь соединение и обнови страницу.</p><button className="link" onClick={()=>reload(v=>v+1)}>Попробовать снова</button></>:<h3><LoaderCircle size={16}/>Загружаю справочник вещей…</h3>}
 </div>
}
