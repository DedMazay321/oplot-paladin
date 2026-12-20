import {type PairBits,rankKey,rankPath,pairKey,pairName,pairNames,flagsFor,groupFlags,timerFlags} from './harvest'
import {duoLink} from './duo'
import {ranking,rankDefaults,hour} from './rank-data'
import {readSkinPath} from './skinning'
import {useState} from 'react'
import {farmByLog,farmBySlug,timerLocation,locations,logName} from './farm-data'
import {combined,runSettings,shortStats,clearTimer,farmLink,type LogProfile} from './run-data'
import {DownloadRuns,Profiles} from './run-stats'
import {Ranking} from './ranking'
import {RunClock} from './run-clock'
import {Clock,BookOpen,Pencil,Plus,Trash2,Coins,ChevronDown,TrendingUp,ReceiptText,Trophy} from 'lucide-react'
import {Props,Run,totals,gold} from './game'
import {Coin,Bar} from './ui'
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10)
const create=()=>({date:today(),location:'',minutes:'',loot:'',cost:'',ore:null as boolean|null,herbs:null as boolean|null,note:'',build:'',mana:''})
const num=(s:string)=>Number(s.replace(',','.'))
export function Journal({d,update,focus,scope}:{focus?:string,scope:LogProfile}&Props){
 const {net,minutes,runs}=totals(d)
 const {spent,labels}=scope
 const places=Array.from(new Set([...scope.preferred,...locations]))
 const hasMana=scope.mana
 const [form,set]=useState(create),[edit,editing]=useState(''),[deleting,ask]=useState(''),[error,warn]=useState('')
 const start=Number(d.timer||0)
 const mixed=readSkinPath(focus||'')
 const wanted=farmBySlug(mixed?.place||focus)
 const defaults=runSettings(d,scope)
 const build=form.build===''?defaults.build:Number(form.build)
 const [only,limit]=useState(false),[message,notify]=useState(''),[manualTime,override]=useState(false)
 const [discard,allowDiscard]=useState(false)
 const selected=wanted?logName(wanted):focus==='monastery'?combined:''
 const where=(start&&!edit&&timerLocation(d))||form.location||timerLocation(d)||selected||runs[0]?.location||scope.preferred[0]||'Оружейная'
 const mode:PairBits=edit?{}:d.timer||d.timed?timerFlags(d):mixed&&(!mixed.place||where===selected)?mixed.choice:{}
 const ore=form.ore??!!mode.ore,herbs=form.herbs??!!mode.herbs
 const rankLink=(scope.journal)+'/'+rankPath({ore,herbs})
 const rows=only?runs.filter(r=>r.location===where):runs
 const spot=farmByLog(where)
 const {rows:comparison,total}=ranking(runs,ore||herbs?{...rankDefaults,group:pairKey({ore,herbs})}:rankDefaults)
 function reset(){allowDiscard(false);set(create());editing('');warn('');override(false)}
 const duration=edit?form.minutes:start?'':d.timed&&!manualTime?String(d.timed):form.minutes
 const preview=duration&&form.loot&&[form.loot,form.cost||'0'].every(s=>/^\d{1,6}([.,]\d{0,4})?$/.test(s))&&num(duration)>0&&num(duration)<=1440?num(form.loot)-num(form.cost):null
 function save(){
  if(!form.date||!/^\d{1,4}$/.test(duration)||num(duration)<1||num(duration)>1440){warn('Укажи дату и время от 1 до 1440 минут.');return}
  if(![form.loot,form.cost||'0'].every(s=>/^\d{1,6}([.,]\d{1,4})?$/.test(s))){warn('Введи золото числом, например 12,5.');return}
  if(form.mana!==''&&(!/^\d{1,3}$/.test(form.mana)||Number(form.mana)>100)){warn('Остаток маны должен быть от 0 до 100%.');return}
  if(edit&&!d[edit]){warn('Эта запись больше не существует. Закрой редактирование.');return}
  const run:Run={location:where,...(ore?{ore:true}:{}),...(herbs?{herbs:true}:{}),date:form.date,note:form.note,minutes:num(duration),loot:num(form.loot),cost:num(form.cost),
   created:edit?(d[edit] as Run).created:Date.now(),...(build?{build}:{}),...(form.mana!==''?{mana:Number(form.mana)}:{})}
  update({...(edit?{}:clearTimer),[edit||'run-'+crypto.randomUUID()]:run})
  notify((edit?'Изменено':'Добавлено')+' · '+where+' · '+gold(run.loot-run.cost)+' з. чистыми')
  reset()
  if(!edit)set({...create(),location:where})
 }
 if(focus==='ranking'||rankKey(focus))return <Ranking key={focus} initial={rankKey(focus)} {...{runs,labels,scope}}/>
 const income=hour(total.rate)
 return <>
 <div className="pageheading trip-loghead"><h2>Итоги всех заходов</h2>{!!runs.length&&<DownloadRuns runs={runs} scope={scope}/>}<a className="link" href={scope.farm}>Все места</a></div>
 <div className="rn-jump"><a className="link" href={rankLink}><Trophy size={17}/>Рейтинг мест</a><span>{comparison.length?<>По твоим записям · {comparison[0].name} · {gold(hour(comparison[0].rate))} з./ч</>:'Сравни чистую прибыль за час по своим заходам'}</span></div>
 <div className="metrics">
 <div className="panel"><span><Coins size={18}/>Чистый доход</span><strong><Coin n={net}/></strong></div>
 <div className="panel"><span><TrendingUp size={18}/>Золото в час</span><strong><Coin n={income}/></strong></div>
 <div className="panel"><span><Clock size={18}/>Время фарма</span><strong>{Math.floor(minutes/60)} ч {minutes%60} мин</strong></div>
 </div>
 <div className="columns journal"><div className="flow"><section className="panel sidecard formcard" id="entry">
 <div className="heading"><BookOpen size={20}/><h2>{edit?'Изменить заход':'Новый заход'}</h2></div>
 <div className="trip-form-nav">{spot&&<a className="link" href={farmLink(scope,duoLink(spot.slug,ore,herbs))}>Карта · {spot.name}</a>}
 </div>
 {!edit&&<RunClock ore={ore} herbs={herbs} scope={scope} location={where} d={d} update={update} finished={minutes=>{override(false);set(f=>({...f,minutes:String(minutes)}));warn('')}}/>}
 {!edit&&!!d.timed&&<div className="restart-note trip-discard">
  {discard?<><span>Убрать замер на {Number(d.timed)} мин? История сохранится.</span>
  <button className="negative" onClick={()=>{update(clearTimer);allowDiscard(false);set({...form,location:where,minutes:''});override(false)}}>Убрать</button>
  <button onClick={()=>allowDiscard(false)}>Отмена</button></>:<button onClick={()=>allowDiscard(true)}>Сбросить замер</button>}
 </div>}
 <form onChange={()=>notify('')} onSubmit={e=>{e.preventDefault();save()}}>
 <div className="fields">
 <label>Дата<input type="date" required value={form.date} onChange={e=>set({...form,date:e.target.value})}/></label>
 <label>Локация<span className="select"><select value={where} disabled={!!start&&!edit} onChange={e=>set({...form,location:e.target.value})}>{places.map(s=><option key={s} value={s}>{s}</option>)}</select><ChevronDown size={16}/></span></label>
 </div><div className="fields triple">
 {(['minutes','loot','cost'] as const).map((k,j)=><label key={k}>{['Время, мин','Добыча, з.','Расходы, з.'][j]}<input inputMode={j?'decimal':'numeric'} required={j!==2} maxLength={11} placeholder={['15','12,50','0'][j]} disabled={k==='minutes'&&!!start&&!edit} value={k==='minutes'?duration:form[k]} onChange={e=>{if(k==='minutes')override(true);set({...form,[k]:e.target.value})}}/></label>)}
 </div>
 <div className="trip-logfields">
 <label>Сборка<span className="select"><select value={build} onChange={e=>set({...form,build:e.target.value})}>
  {labels.map((b,i)=>b.startsWith('Архив · ')&&i!==build?null:<option key={i} value={i}>{b}</option>)}
 </select><ChevronDown size={16}/></span></label>
 {hasMana&&<label>Мана в конце, %<input type="text" inputMode="numeric" maxLength={3} placeholder="0–100" value={form.mana} onChange={e=>set({...form,mana:e.target.value})}/></label>}
 </div>
 <label>Совмещённый сбор<span className="select"><select aria-label="Совмещённый сбор" value={pairKey({ore,herbs})} disabled={!!start&&!edit} onChange={e=>set({...form,...flagsFor(e.target.value)})}>
  <option value="plain">Обычный заход</option>{Object.entries(pairNames).map(([v,label])=><option key={v} value={v}>{label}</option>)}
 </select><ChevronDown size={16}/></span></label>
 <label>Заметка<input maxLength={200} placeholder="Например, сколько групп собрал" value={form.note} onChange={e=>set({...form,note:e.target.value})}/></label>
 <p className="fine">Учитывай проданную добычу, ремонт и расходники. {hasMana?'Остаток маны можно пропустить. ':''}{!edit&&(d.timer||d.timed)?'Сборка взята на момент старта.':'Проверь, с какой сборкой прошёл заход.'}</p>
 {preview!==null&&<div className="trip-preview"><span>Чистыми <b>{gold(preview)} з.</b></span><span>{gold(Math.round(preview*6000/num(duration))/100)} з./ч</span></div>}
 {message&&!error&&<p role="status" className="success">{message}</p>}
 {error&&<p role="alert" className="negative">{error}</p>}
 <div className="actions"><button type="submit" className="primary" disabled={!!start&&!edit}>{!edit&&<Plus size={18}/>}{edit?'Сохранить изменения':start?'Сначала останови таймер':'Добавить заход'}</button>{edit&&<button type="button" onClick={reset}>Отмена</button>}</div>
 </form></section>
 <div className="panel tree history"><div className="heading"><ReceiptText size={20}/><h2>История заходов</h2><b>{rows.length}</b></div>
 {!!runs.length&&<div className="trip-filter"><button aria-pressed={!only} onClick={()=>limit(false)}>Все места</button><button aria-pressed={only} onClick={()=>limit(true)}>{where}</button></div>}
 {!rows.length&&<div className="empty">{only?'Для выбранного места заходов пока нет.':'Добавь первый заход, чтобы увидеть доход за час.'}</div>}
 {rows.map(r=><div key={r.id} className="log"><div className="pair"><b>{r.location}</b><strong className={r.loot>=r.cost?'success':'negative'}><Coin n={r.loot-r.cost}/></strong></div>
 <div className="fine">{r.date.split('-').reverse().join('.')} · {r.minutes} мин · Добыча {gold(r.loot)} з. · Расходы {gold(r.cost)} з.</div>
 <div className="trip-labels">{pairName(r)&&<span>{pairName(r)}</span>}{shortStats(r,labels)&&<span>{shortStats(r,labels)}</span>}{r.mana!=null&&<b>Мана {r.mana}%</b>}</div>
 {r.note&&<p>{r.note}</p>}<div className="actions">{deleting===r.id?<><span>Удалить заход?</span><button className="negative" onClick={()=>{update({[r.id]:null});ask('');if(edit===r.id)reset()}}>Удалить</button><button onClick={()=>ask('')}>Отмена</button></>:<>
 <button onClick={()=>{editing(r.id);warn('');notify('');set({...r,ore:!!r.ore,herbs:!!r.herbs,minutes:String(r.minutes),loot:String(r.loot),cost:String(r.cost),build:String(r.build||0),mana:String(r.mana??'')});document.getElementById('entry')?.scrollIntoView()}}><Pencil size={14}/> Изменить</button>
 <button onClick={()=>ask(r.id)}><Trash2 size={14}/> Удалить</button></>}</div></div>)}
 </div></div>
 <aside>
 <Profiles scope={scope} runs={runs} location={where}/>
 {comparison.length>0&&<section className="panel sidecard spot-ranking">
  <div className="heading"><TrendingUp size={19}/><h2>Доход по местам</h2></div>
  {comparison.slice(0,5).map(s=>{const dest=farmByLog(s.name);return <div className="pair" key={s.name}>
   <div>{dest?<a href={farmLink(scope,duoLink(dest.slug,groupFlags(s.list).ore,groupFlags(s.list).herbs))}>{s.name}</a>:s.name}<small>Заходов {s.count} · {s.minutes} мин</small></div>
   <b className={s.net<0?'negative':'success'}>{gold(hour(s.rate))} з./ч</b>
  </div>})}
  <a className="link rn-foot" href={rankLink}>Полный рейтинг · {comparison.length}</a>
  <p>Чистый доход за все заходы в месте делится на суммарное время. Совместные заходы в два крыла считаются отдельно.</p>
 </section>}
 <div className="panel sidecard"><div className="heading"><Coins size={21}/><h2>Окупаемость</h2></div>
 <div className="pair"><span>Вложено в сборку</span><Coin n={spent}/></div>
 <div className="pair"><span>Доход от фарма</span><Coin n={net}/></div>
 <Bar val={Math.max(net,0)} max={spent||1}/>
 <div className="pair balance"><span>{net<spent?'До окупаемости':'Сверх затрат'}</span><Coin n={Math.abs(spent-net)}/></div>
 <p>{!spent?'Сумма вложений появится, когда отметишь первые покупки.':net>=spent?'Сборка окупилась!':income>0?'При таком темпе осталось примерно '+Math.ceil((spent-net)/income*60)+' мин.':'Для расчёта времени нужен положительный доход.'}</p>
 </div></aside></div>
 </>
}
