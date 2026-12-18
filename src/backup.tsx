import {useRef,useState} from 'react'
import {Download,HardDrive,Upload,X,Share2,Check} from 'lucide-react'
import {backup,copyOf} from './store'
import type {Data} from './game'

export function Backup({d,saved,restore}:{d:Data,saved:boolean,restore:(d:Data)=>boolean}){
  const dialog=useRef<HTMLDialogElement>(null)
  const file=useRef<HTMLInputElement>(null)
  const [notice,report]=useState('')
  const [pending,preview]=useState<{data:Data,date:string}|null>(null)
  const [busy,reading]=useState(false)
  const [copied,mark]=useState(false)
  function download(){
    const url=URL.createObjectURL(new Blob([copyOf(d)],{type:'application/json'}))
    const link=document.createElement('a')
    link.href=url
    link.download='oplot-'+new Date().toISOString().slice(0,10)+'.json'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(url),30000)
  }
  async function select(f:File){
    reading(true);report('');preview(null)
    try{
      if(f.size>16*1024*1024)throw Error()
      const copy=backup.parse(JSON.parse(await f.text()))
      if(dialog.current?.open)preview(copy)
    }catch{report('Не удалось прочитать файл. Выбери копию «Оплота» в формате JSON до 16 МБ.')}
    finally{reading(false)}
  }
  async function share(){
    const url=new URL('./',window.location.href).href
    try {await navigator.clipboard.writeText(url);mark(true)}
    catch {window.prompt('Скопируй ссылку на сайт',url)}
  }
  return <>
    <button className={'cloud '+(!saved?'negative':'')} aria-label="Мои данные и ссылка на сайт" aria-haspopup="dialog"
      title="Мои данные и ссылка на сайт" onClick={()=>{report('');preview(null);mark(false);dialog.current?.showModal()}}>
      <HardDrive size={19}/><span>Мои данные</span>
    </button>
    <dialog className="backups" ref={dialog} aria-labelledby="data-heading">
      <div className="data-title">
        <h2 id="data-heading">Мои данные</h2>
        <button aria-label="Закрыть" onClick={()=>dialog.current?.close()}><X size={20}/></button>
      </div>
      <p>{saved?'Отметки и журналы всех классов хранятся только в этом браузере. Перед очисткой данных или сменой устройства скачай копию.':'Сохранение недоступно. Скачай копию перед выходом.'}</p>
      <div className="data-actions">
        <button onClick={download}><Download size={18}/>Скачать копию</button>
        <button disabled={busy} onClick={()=>file.current?.click()}><Upload size={18}/>Загрузить копию</button>
      </div>
      <input hidden ref={file} type="file" accept=".json,application/json" onChange={e=>{
        const f=e.target.files?.[0];e.target.value='';if(f)void select(f)
      }}/>
      {pending&&<section className="confirm-data">
        <b>Заменить текущий прогресс?</b>
        <p>Копия от {new Date(pending.date).toLocaleString('ru-RU')} заменит отметки, настройки и журналы всех классов. Записей в копии — {Object.keys(pending.data).filter(k=>k.startsWith('run-')).length}.</p>
        <div className="data-actions">
          <button onClick={()=>preview(null)}>Отмена</button>
          <button onClick={()=>{
            const ok=restore(pending.data)
            preview(null)
            report(ok?'Прогресс восстановлен.':'Копия открыта только до закрытия страницы. Браузер не смог её сохранить.')
          }}>Заменить</button>
        </div>
      </section>}
      {notice&&<p role="status">{notice}</p>}
      <div className="share-data">
        <button onClick={share}>{copied?<Check size={17}/>:<Share2 size={17}/>}{copied?'Ссылка скопирована':'Скопировать ссылку для друга'}</button>
        <p>По ссылке друг откроет сайт со своим прогрессом. В файле копии есть твои записи и заметки.</p>
      </div>
    </dialog>
  </>
}
