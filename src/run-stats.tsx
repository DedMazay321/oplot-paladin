import type {Run} from './game'
import {gold} from './game'
import {builds,experiments,rotationName,exportRuns,type LogProfile} from './run-data'
import {ChartNoAxesCombined,Download,Droplets} from 'lucide-react'

export function DownloadRuns({runs,scope}:{runs:Run[],scope?:LogProfile}){
 function download(){
  const url=URL.createObjectURL(new Blob([exportRuns(runs,scope?.labels)],{type:'text/csv;charset=utf-8'}))
  const a=document.createElement('a')
  a.href=url
  a.download='Оплот-'+(scope?.name||'Паладин')+'-заходы-'+new Date().toISOString().slice(0,10)+'.csv'
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),2000)
 }
 return <button type="button" className="link" onClick={download}><Download size={15}/>Скачать CSV</button>
}

export function Profiles({runs,location,rotationLink,scope}:{runs:Run[],location:string,rotationLink:string,scope?:LogProfile}){
 const groups=experiments(runs,location)
 return <section className="panel sidecard trip-compare">
  <div className="heading"><ChartNoAxesCombined size={19}/><h2>Сравнение сборок</h2></div>
  <div className="trip-scope">{location}</div>
  {groups.map(g=><div key={g.key} className="trip-sample">
   <div><b>{(scope?.labels||builds)[g.profile.build||0]}</b><span className={g.rate>=0?'success':'negative'}>{gold(g.rate)} з./ч</span></div>
   {(!scope||!!g.profile.apl)&&<div className="trip-minor">{rotationName(g.profile.apl)||'Без отметки APL'}</div>}
   <div className="trip-minor">Заходов {g.count} · В среднем {gold(g.mean)} мин</div>
   {g.mana!==null&&<>
    <div className="trip-tank"><span><Droplets size={15}/>Мана в конце</span><strong>{g.mana}%</strong></div>
    <div className="mana-strip" role="meter" aria-label="Средний остаток маны" aria-valuenow={g.mana} aria-valuemin={0} aria-valuemax={100}><i style={{width:g.mana+'%'}}/></div>
    <div className="trip-minor">Замеров маны {g.samples} из {g.count}</div>
   </>}
  </div>)}
  <p>{scope&&groups.length<2?'Запиши два захода с разными билдами в одном месте, чтобы сравнить доход за час.':!groups.length?'Выбери сборку или ротацию при записи захода. Укажи, сколько маны осталось после последнего боя.':groups.length===1?'Для сравнения попробуй другой порог маны на том же маршруте.':'Доход рассчитан по суммарному времени. Сравнивай похожие по размеру группы и одинаковые маршруты.'}</p>
  <a className="link" href={scope?.buildLink||rotationLink}>{scope?'Открыть таланты':'Настроить ротацию'}</a>
 </section>
}
