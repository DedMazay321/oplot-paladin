import {ChevronDown,ChevronRight,MapPin,Pickaxe} from 'lucide-react'
import type {Props,Data} from './game'
import type {SkinChoice} from './skinning'
import {dual,veins,duoSource} from './duo-data'
import {duoPairs,veinMenu,forMining,knownDuo,miningSkill,oreList,siteWord,type OreFilter} from './duo'
import {SkillPicker} from './gather'
import {itineraries} from './trails'

const pic=(v:number)=>'./gear/'+v+'.png'
const ext={target:'_blank',rel:'noopener noreferrer'}
export function OreFields({d,update,choice,change}:Props&{choice:SkinChoice,change:(x:Partial<SkinChoice>)=>void}){
 const n=miningSkill(d),vein=veins[choice.vein]
 return <div className="duo-fields gh-13">
  <div className="duo-quick" role="group" aria-label="Готовые сочетания для больших паков">
   <strong>Паки от 5 целей</strong>
   {duoPairs.map(([hideId,vein,label])=>{
    const active=choice.bigOnly&&choice.hideId===hideId&&choice.vein===vein
    return <button type="button" aria-pressed={active} key={vein} title={veins[vein].name+' · от '+veins[vein].skill}
     onClick={()=>change(active?{hideId:0,vein:0,bigOnly:false}:{hideId,vein,bigOnly:true,bySkill:false})}>
     <span><img src={pic(hideId)} alt="" width={24} height={24}/><img src={pic(veins[vein].itemId)} alt="" width={24} height={24}/></span>{label}
    </button>
   })}
  </div>
  <div className="gh-fields">
   <SkillPicker k={11} paired d={d} update={patch=>{change({ignoreSkill:false});update(patch)}}/>
   <label className="gh-target">
    {vein?<img src={pic(vein.itemId)} alt="" width={24} height={24}/>:<Pickaxe size={17}/>}
    <select aria-label="Вид рудной жилы" value={choice.vein} onChange={e=>change({vein:+e.target.value})}>
     <option value={0}>Все виды руды</option>
     {veinMenu.map(i=><option key={i.objectId} value={i.objectId}>{i.name} · от {i.skill}</option>)}
    </select><ChevronDown size={15}/>
   </label>
   {n>0&&choice.ignoreSkill&&<button type="button" className="link" onClick={()=>change({ignoreSkill:false})}>Учитывать навыки</button>}
  </div>
  {n>0&&!choice.ignoreSkill&&vein&&vein.skill>n&&<span className="sk-warn">Для этой жилы нужен навык {vein.skill}. Выбери другую руду.</span>}
  <p>Возьми нож и кирку. Собирай группы вдоль жёлтой линии. Сняв шкуры, проверяй розовые ромбы. Отмечены возможные жилы в пределах 3% высоты карты от пути. <a className="link" {...ext} href={duoSource}>Данные GatherLite</a></p>
 </div>
}

export function OrePreview({slug,d,choice}:{slug:string,d:Data,choice:OreFilter}){
 const points=forMining(slug,d,choice),items=oreList(points)
 if(!points.length)return null
 const types=[...new Set(items.map(i=>i.item))]
 return <div className="duo-preview">
  <strong><Pickaxe size={14}/>{siteWord(points.length)} · от {Math.min(...items.map(i=>i.skill))}</strong>
  <span>{types.slice(0,2).join(' · ')}{types.length>2?' +'+(types.length-2):''}</span>
 </div>
}
export function OrePlan({slug,d,base,hideId,choice,show}:{slug:string,d:Data,base:string,hideId:number,choice:OreFilter,show:(id:number)=>void}){
 if(!knownDuo(slug))return null
 const url=base+'/skinning'+(choice.ore?'':'-ore')+(hideId?'-'+hideId:'')+'~'+slug
 if(!choice.ore)return <a className="duo-jump" href={url}><Pickaxe size={16}/>Добавить руду на маршрут <ChevronRight size={16}/></a>
 const points=forMining(slug,d,choice),items=oreList(points)
 const n=miningSkill(d)
 return <section className="duo-plan gh-13" aria-label="Горное дело по пути">
  <header><h4><Pickaxe size={17}/>Руда по пути · {siteWord(points.length)}</h4><a className="link" href={url}>Только шкуры</a></header>
  <p>{dual[slug].tip}</p>
  {!points.length&&<p className="sk-warn">Здесь нет жил под выбранный навык и фильтр. На карте можно показать все виды.</p>}
  {!!points.length&&<>
   <div className="duo-types">{items.map(i=><a href={'https://www.wowhead.com/forever/object='+i.objectId} {...ext} key={i.objectId}>
    <img alt="" src={pic(i.itemId)} width={29} height={29}/>
    <span>{i.name}<small>{i.item} · навык {i.skill}</small></span>
   </a>)}</div>
   <div className="duo-steps">{itineraries[slug][1].stops.map((s,i)=>{
    const entries=points.filter(p=>p.stage===i)
    if(!entries.length)return null
    return <button key={i} type="button" aria-label={'Жилы на карте · '+s.name} onClick={()=>show(-1-entries[0].index)}><b>{i+1}</b><span>{s.name}</span><small>{siteWord(entries.length)}</small><MapPin size={16}/></button>
   })}</div>
  </>}
  <small>{!!n&&!choice.ignoreSkill?'Навык '+n+'. ':''}Подсказка описывает весь круг. Фильтры оставляют на карте только подходящие точки. В одном месте могут появляться разные жилы. Количество точек не гарантирует добычу. Включи «Поиск минералов» и проверяй высоту в пещерах. Пунктир показывает направление к жиле. <a {...ext} className="link" href={duoSource}>Координаты</a> · <a {...ext} className="link" href="https://www.wow-professions.com/forever/mining-leveling-guide">Навык</a></small>
 </section>
}
