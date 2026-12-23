import {deposits,atText,siteWord,oreBearing,miningSkill,oreList,type Deposit,type OreFilter} from './duo'
import {trackedPath,objects,herbSkill,knownPlant,trailSites,siteTypes,herbsAlong,metalsAlong} from './harvest'
import {useEffect,useMemo,useImperativeHandle,useLayoutEffect,useRef,useState,type Ref,type PointerEvent} from 'react'
import {Map as MapIcon,SlidersHorizontal,MapPin,Wrench,Maximize2,X,Minus,Plus,Scan,Eye,EyeOff,Route,ChevronRight,ChevronLeft,Copy,Check,ExternalLink} from 'lucide-react'
import {repairFor,repairMap,waypoint} from './farm-repair'
import type {Props} from './game'
import {mapKey} from './run-data'
import {gatherFor,nodePoints} from './gather-data'
import {skinFor,skinHas,skinLayers,skinNeed,skinSkill} from './skinning'
import {skinNames} from './skin-data'
import {LayerSelect,nodeFor} from './gather'
import {zoneNodes,nodeKind,pairedNode,opposite} from './gather-path'
import type {Place} from './farm-data'
import {itineraries,type Stop,type Trail} from './trails'
import {project,whole,clamp,labelPosition,maxMapZoom,type Camera} from './map-projection'

const coord=(s:Stop)=>s.at.map(n=>n.toFixed(1).replace('.',',')).join(' / ')
function CopyPoint({stop,map,vein=false,herb=false}:{stop:Stop,map?:number,vein?:boolean,herb?:boolean}){
 const [status,set]=useState(0)
 const text=waypoint(stop,map)
 useEffect(()=>{
  if(!status)return
  const t=setTimeout(()=>set(0),status===1?2300:15000)
  return ()=>clearTimeout(t)
 },[status])
 async function copy(){
  try{await navigator.clipboard.writeText(text);set(1)}catch{set(2)}
 }
 return <div className="trail-copy">
  <button type="button" className="link" onClick={()=>void copy()} aria-label={herb?'Метка TomTom для травы':vein?'Метка TomTom для жилы':undefined} title="Вставь команду в чат в указанной зоне с аддоном TomTom">
   {status===1?<><Check size={14}/>Скопировано</>:<><Copy size={14}/>Метка TomTom</>}
  </button>
  {status===2&&(map&&!vein?<span role="status">Выдели команду выше и скопируй вручную.</span>:<input aria-label="Команда для чата" value={text} readOnly onFocus={e=>e.currentTarget.select()}/>)}
 </div>
}

type Target={x:number,y:number}
function Canvas({t,title,point,pick,hidden,service,spawns,second,gathering,centerSpawns,ores=[],onOre,selectedOre}:{ores?:Deposit[],onOre?:(p:Deposit)=>void,selectedOre?:Deposit,centerSpawns?:boolean,second?:[number,number][],gathering?:boolean,t:Trail,title:string,point:number,pick:(n:number)=>void,hidden:boolean,spawns?:[number,number][],service?:ReturnType<typeof repairFor>}){
 const vendor=service?.shops[point]
 const box=useRef<HTMLDivElement>(null)
 const [size,resize]=useState({w:480,h:320})
 const [view,setView]=useState<Camera|null>(null)
 const [failed,fail]=useState(false)
 const fingers=useRef(new Map<number,Target>())
 useLayoutEffect(()=>{
  const el=box.current!
  const measure=()=>{if(el.clientWidth>100&&el.clientHeight>100)resize({w:el.clientWidth,h:el.clientHeight})}
  measure()
  const observer=new ResizeObserver(measure)
  observer.observe(el)
  return ()=>observer.disconnect()
 },[])
 // Off-path targets can be on a lower dungeon level or a nearby side trail.
 // Fit their plotted positions once. Keep the existing manual pan and zoom controls.
 useLayoutEffect(()=>{
  if(!centerSpawns||!spawns?.length)return
  const x=spawns.map(p=>p[0]),y=spawns.map(p=>p[1])
  const w=Math.max(...x)-Math.min(...x),h=Math.max(...y)-Math.min(...y)
  const measured=box.current
  const cw=measured?.clientWidth||480,ch=measured?.clientHeight||320
  const fit=Math.min((cw-36)/t.width,(ch-36)/t.height)
  const zoom=clamp(Math.min((cw-64)*100/(t.width*fit*w||1),(ch-64)*100/(t.height*fit*h||1)),1,t.local?16:4)
  setView({x:Math.min(...x)+w/2,y:Math.min(...y)+h/2,zoom})
 },[t,centerSpawns,spawns])
 const cam=project(t,size.w,size.h,view,ores.map(p=>p.at))
 const maxZoom=maxMapZoom(t)
 const label=labelPosition(cam,size.w,size.h,point,t.stops[point].name)
 // On the zone overview keep the selected point above its neighbours.
 const visible=new Set([point])
 cam.pins.forEach((p,i)=>{
  if(!Array.from(visible).some(j=>Math.hypot(p.x-cam.pins[j].x,p.y-cam.pins[j].y)<28))visible.add(i)
 })
 function zoom(factor:number){
  setView({x:cam.x,y:cam.y,zoom:clamp(cam.zoom*factor,1,maxZoom)})
 }
 function focus(n:number){
  const [x,y]=t.stops[n].at
  setView({x,y,zoom:Math.max(cam.zoom,t.local?11:t.world?3:2)})
 }
 const lastPoint=useRef(point)
 useLayoutEffect(()=>{
  if(point!==lastPoint.current){
   lastPoint.current=point
   const p=cam.anchors[point]
   if(p.x<24||p.y<24||p.x>size.w-24||p.y>size.h-24){
    const [x,y]=t.stops[point].at
    setView({x,y,zoom:cam.zoom})
   }
  }
 },[point,cam,t,size])
 const oreX=selectedOre?.at[0],oreY=selectedOre?.at[1]
 useLayoutEffect(()=>{
  if(oreX!=null&&oreY!=null)setView({x:oreX,y:oreY,zoom:Math.min(t.local?14:7,maxMapZoom(t))})
 },[t,oreX,oreY])
 function start(e:PointerEvent<HTMLDivElement>){
  if(e.button!==0||(e.target as Element).closest('button,a'))return
  e.currentTarget.setPointerCapture(e.pointerId)
  fingers.current.set(e.pointerId,{x:e.clientX,y:e.clientY})
 }
 function move(e:PointerEvent<HTMLDivElement>){
  const old=fingers.current.get(e.pointerId)
  if(!old)return
  const next={x:e.clientX,y:e.clientY}
  fingers.current.set(e.pointerId,next)
  const partner=Array.from(fingers.current.entries()).find(([id])=>id!==e.pointerId)?.[1]
  if(partner){
   const ratio=Math.hypot(partner.x-next.x,partner.y-next.y)/Math.max(1,Math.hypot(partner.x-old.x,partner.y-old.y))
   zoom(ratio)
  }else{
   setView({x:cam.x-100*(next.x-old.x)/cam.w,y:cam.y-100*(next.y-old.y)/cam.h,zoom:cam.zoom})
  }
 }
 function end(e:PointerEvent<HTMLDivElement>){fingers.current.delete(e.pointerId)}
 return <div className="trail-frame">
  <div className="trail-viewport" ref={box} onPointerDown={start} onPointerMove={move}
   onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end} data-zoomed={cam.zoom>1.01}
   aria-label={'Карта · '+title} role="group">
   <img src={'./maps/'+t.image} alt={'Карта · '+title} draggable={false} onError={()=>fail(true)}
    style={{width:cam.w,height:cam.h,left:cam.left,top:cam.top}}/>
   {!hidden&&!failed&&<>
    {!service&&<svg className="trail-path" width={size.w} height={size.h} aria-hidden="true">
     {second?.map(([x,y],i)=><path key={'s'+i} d="M0 -1L1 0L0 1L-1 0Z" fill="#ff98e9" stroke="#351430" vectorEffect="non-scaling-stroke" strokeWidth="1.25" transform={'translate('+(cam.left+x*cam.w/100)+' '+(cam.top+y*cam.h/100)+') scale('+Math.min(7,3.8+cam.zoom*.5)+')'}/>)}
     {spawns?.map(([x,y],i)=><circle key={i} cx={cam.left+x*cam.w/100} cy={cam.top+y*cam.h/100} r={gathering?Math.min(5,2.4+cam.zoom*.42):4.5} fill="#4bf2e4" stroke="#092729" strokeWidth={gathering?1.1:1.8}/>)}
     {ores.filter(p=>selectedOre?p.index===selectedOre.index:p.stage===point).map(p=>{
      const {at}=oreBearing(t,p)
      return <line key={'ore'+p.index} stroke={p.leaf?"#aff984":"#ff98e9"} strokeWidth={ores.length>25?1.5:2.5} strokeDasharray="4 5" x1={cam.left+at[0]*cam.w/100} y1={cam.top+at[1]*cam.h/100} x2={cam.left+p.at[0]*cam.w/100} y2={cam.top+p.at[1]*cam.h/100}/>
     })}
     <polyline points={cam.line} stroke="#1b1009" strokeWidth="6"/>
     <polyline points={cam.line} stroke="#ffdc64" strokeWidth="3.3"/>
     {cam.arrows.map((p,i)=><path key={i} d="M-5 -6L7 0 -5 6Z" fill="#fff5c0" stroke="#29180a" strokeWidth="1.7" transform={'translate('+p.x+' '+p.y+') rotate('+p.angle+')'}/>)}
    </svg>}
    {!!cam.leaders.length&&<svg className="trail-path" width={size.w} height={size.h} aria-hidden="true">
     {cam.leaders.map(({p,at,i})=><g key={i}>
      <line x1={at.x} y1={at.y} x2={p.x} y2={p.y} stroke="#171108" strokeWidth="4"/>
      <line x1={at.x} y1={at.y} x2={p.x} y2={p.y} stroke="#fff1b1" strokeWidth="1.7"/>
      <circle cx={at.x} cy={at.y} r="3" fill="#fff1b1" stroke="#171108" strokeWidth="1.2"/>
     </g>)}
    </svg>}
    {ores.map(p=>{
     const x=cam.left+p.at[0]*cam.w/100,y=cam.top+p.at[1]*cam.h/100
     const name=objects[p.types[0]].name+' · '+atText(p)
     return <button type="button" className="duo-pin" data-leaf={!!p.leaf} data-dense={ores.length>35&&cam.zoom<4} key={p.index} onClick={()=>onOre?.(p)} style={{left:x,top:y}} aria-label={name} title={name} aria-pressed={selectedOre?.index===p.index} data-near={p.stage===point} tabIndex={x<8||y<8||x>size.w-8||y>size.h-8?-1:0}><i/></button>
    })}
    {label&&!selectedOre&&<span className="trail-caption" aria-hidden="true" style={label}>{t.stops[point].name}</span>}
    {cam.pins.map((p,n)=>{
     if(!visible.has(n))return null
     const shop=service?.shops[n],landmark=service&&!shop
     const name=(shop?'Ремонт и продажа':landmark?'Место фарма':'Точка '+(n+1))+' · '+t.stops[n].name
     return <button type="button" className="trail-mark" data-kind={shop?'shop':landmark?'start':kind(t,n)} style={{left:p.x,top:p.y}} key={n}
      aria-label={name} aria-pressed={landmark?undefined:point===n} title={name}
      onClick={()=>{if(!landmark)pick(n);focus(n)}} tabIndex={p.x<0||p.y<0||p.x>size.w||p.y>size.h?-1:0}>
      {shop?<Wrench size={15}/>:landmark?<MapPin size={16}/>:n+1}
     </button>
    })}
   </>}
   {failed&&<a className="link" href={t.source} target="_blank" rel="noopener">Открыть карту в справочнике ↗</a>}
  </div>
  <div className="trail-controls">
   <button type="button" aria-label="Уменьшить" disabled={cam.zoom<=1} onClick={()=>zoom(1/1.45)}><Minus size={17}/></button>
   <button type="button" aria-label="Приблизить" disabled={cam.zoom>=maxZoom} onClick={()=>zoom(1.45)}><Plus size={17}/></button>
   <button type="button" title="Показать карту целиком" onClick={()=>setView(whole)}><Scan size={16}/>Вся карта</button>
   <button type="button" title={service?'Показать все точки':'Вернуть масштаб маршрута'} onClick={()=>setView(null)}>{service?<><Wrench size={16}/>Все точки</>:<><Route size={16}/>Весь путь</>}</button>
  </div>
  {service&&vendor?<div className="trail-shops" role="group" aria-label="Ремонт и продажа">
   <strong><Wrench size={16}/>Ремонт и продажа</strong>
   {service.shops.map((v,n)=><button type="button" className="trail-shop" key={v.id} aria-pressed={n===point} onClick={()=>{pick(n);focus(n)}}>
    <b>{v.name}</b>
    <span>{v.hub} · {coord(v)}</span>
   </button>)}
   <div className="trail-shop-details" aria-live="polite">
    <span>{vendor.side} · {service.region}</span>
    {vendor.id===243855&&<span>Если кузнеца нет у метки, проверь южную часть стоянки у 68,9 · 48,4. <a href="https://foreverbase.org/ru/db/npc/243855/" rel="noopener noreferrer" target="_blank">Запасная точка</a></span>}
    <code title="Вставь в чат с аддоном TomTom">{waypoint(vendor,service.map)}</code>
    <CopyPoint key={vendor.id} stop={vendor} map={service.map}/>
    <a className="link" href={'https://www.wowhead.com/forever/ru/npc='+vendor.id} target="_blank" rel="noopener">НПС в базе<ExternalLink size={13}/></a>
   </div>
  </div>:<div className="trail-list" aria-label="Ориентиры" role="group">
   {t.stops.map((s,n)=><button key={n} type="button" aria-label={n+1+' · '+s.name} onClick={()=>{pick(n);focus(n)}} aria-pressed={n===point}>
    <span className="trail-dot" data-kind={kind(t,n)}>{n+1}</span><span>{s.name}</span>
    {t.world&&<small>{coord(s)}</small>}
   </button>)}
  </div>}
 </div>
}
function kind(t:Trail,i:number){return i===0?'start':i===t.stops.length-1?'end':'turn'}

export function FarmMap({f,d,update,openMap,preferred,pair=false,ignoreSkill=false,skinMode=false,hideId=0,mixed,changeMix}:{mixed?:OreFilter,changeMix:(patch:Partial<Pick<OreFilter,'plant'|'vein'|'ignoreSkill'>>)=>void,skinMode?:boolean,hideId?:number,f:Place,pair?:boolean,ignoreSkill?:boolean,preferred?:number,openMap?:Ref<(repair:boolean,object?:number,resource?:number)=>void>}&Partial<Props>){
 // Opening the shop never advances or resets the saved route.
 const [shop,selectShop]=useState<number|null>(null)
 const service=shop===null?undefined:repairFor(f.slug)
 const repairTab=useRef<HTMLButtonElement>(null)
 function showRepair(){selectShop(0);hide(false)}
 function back(){selectShop(null);hide(false)}
 const gather=gatherFor[f.slug],skin=skinFor[f.slug]
 const leafLayer=!!mixed?.herbs,combo=leafLayer||!!mixed?.ore,mapPage=gather?0:1
 const changeOre=(vein:number)=>changeMix({vein}),changePlant=(plant:number)=>changeMix({plant})
 const [deposit,highlight]=useState(-1)
 const [tools,openTools]=useState(false),[resetView,restore]=useState(0)
 const [onlyStep,limitStep]=useState(false)
 const anySkill=!!mixed?.ignoreSkill
 const skill=anySkill?0:miningSkill(d||{}),plantSkill=anySkill?0:herbSkill(d||{})
 const filterOre=mixed?.vein??0,filterPlant=mixed?.plant??0
 const available=combo&&!leafLayer?deposits(f.slug):[]
 const green=useMemo(()=>leafLayer?trailSites(f.slug,true,plantSkill,filterPlant):[],[leafLayer,f.slug,plantSkill,filterPlant])
 const metals=useMemo(()=>mixed?.ore?(leafLayer?trailSites(f.slug,false,skill,filterOre):filterOre!==-1?deposits(f.slug,skill,filterOre):[]):[],[mixed?.ore,leafLayer,f.slug,skill,filterOre])
 const points=useMemo(()=>{
  if(!leafLayer)return metals
  const trail=itineraries[f.slug][mapPage]
  return [...green,...metals].map(p=>({...p,along:oreBearing(trail,p).along})).sort((a,b)=>a.stage-b.stage||a.along-b.along||a.index-b.index)
 },[f.slug,mapPage,leafLayer,green,metals])
 function showOre(p:Deposit){
  openTools(false)
  switchMap(mapPage,p.stage)
  highlight(p.index)
  choose({slug:f.slug,name:active,center:false})
 }
 const level=combo&&anySkill?0:skinSkill(d||{})
 const initialMob=skin?.mobs.find(m=>skinHas(m,hideId)&&(!level||level>=skinNeed(m.lo)))||skin?.mobs.find(m=>skinHas(m,hideId))||skin?.mobs[0]
 const [resource,setResource]=useState<{slug:string,id:number}>()
 const object=gather?(resource?.slug===f.slug?resource.id:nodeFor(gather,d||{},preferred).objectId):0
 const [secondary,setSecondary]=useState<{slug:string,id:number,kind:number}>()
 const kind=gather?nodeKind(f.slug,object):10,otherKind=opposite(kind)
 const resourceNode=gather&&object?zoneNodes(f.slug,kind).find(i=>i.objectId===object):undefined
 const additional=resourceNode?(secondary?.slug===f.slug&&secondary.kind===otherKind
  ?zoneNodes(f.slug,otherKind).find(i=>i.objectId===secondary.id)
  :pair?pairedNode(f.slug,d||{},ignoreSkill,kind):undefined):undefined
 const setOther=(id:number)=>{setSecondary({slug:f.slug,id,kind:otherKind});hide(false)}
 const setObject=(id:number)=>{
  if(id&&object&&nodeKind(f.slug,id)!==kind)setSecondary({slug:f.slug,id:additional?object:0,kind})
  setResource({slug:f.slug,id});hide(false)
 }
 useImperativeHandle(openMap,()=>(repair:boolean,id?:number,resource?:number)=>{
  if(combo&&mixed&&id&&id<0){
   const herb=resource&&knownPlant(resource)?resource:undefined,metal=resource&&!herb?resource:undefined
   const c={...mixed,plant:herb||mixed.plant,vein:metal||mixed.vein}
   const list=leafLayer?[...herbsAlong(f.slug,d||{},c),...metalsAlong(f.slug,d||{},c)]
     :deposits(f.slug,mixed.ignoreSkill?0:miningSkill(d||{}),mixed.vein)
   const selected=list.find(p=>p.index===-1-id)
   if(selected){if(herb)changePlant(herb);if(metal)changeOre(metal);showOre(selected)}
  }
  if(id&&id>0&&gather&&!combo)setObject(id)
  const mob=id&&skin?.mobs.find(m=>m.id===id)
  if(mob){
   choose({slug:f.slug,name:mob.name,center:true})
   switchMap(...mob.step)
  }
  if(repair){
   showRepair()
   repairTab.current?.focus({preventScroll:true})
  }else{
   back()
   document.querySelector<HTMLButtonElement>('#farm-guide-map .trail-tabs button:not(.trail-repair-tab)[aria-pressed=true]')?.focus({preventScroll:true})
  }
  if(combo&&!repair)window.requestAnimationFrame(()=>{
   const root=document.getElementById('farm-guide-map')
   const panel=root?.querySelector(id&&id<0?'.duo-map':'.trail-spawns')
   if(panel)panel.scrollIntoView({block:'start'})
   else root?.scrollIntoView({block:'start'})
  })
  else document.getElementById('farm-guide-map')?.scrollIntoView({block:'start'})
 })
 const maps=itineraries[f.slug]
 const [local,remember]=useState(0),[wide,expand]=useState(false),[hidden,hide]=useState(false)
 const key=mapKey(trackedPath(f.slug,mixed))
 const entry=combo?mapPage*100:skinMode&&initialMob?initialMob.step[0]*100:0
 const cursor=Number(d&&update?d[key]??entry:local)
 const desired=Math.floor(cursor/100)
 const page=maps[desired]?desired:0,point=shop??(maps[page].stops[cursor%100]?cursor%100:0)
 const modal=useRef<HTMLDialogElement>(null)
 const button=useRef<HTMLButtonElement>(null)
 const t=service?repairMap(f):maps[page],s=t.stops[point],title=t.title||f.zone
 const oreLayer=combo&&!service&&page===mapPage
 const visibleSites=onlyStep?points.filter(v=>v.stage===point):points
 const selectedOre=oreLayer?points.find(p=>p.index===deposit):undefined
 const currentOre=selectedOre&&objects[selectedOre.types[0]]
 const activePin=selectedOre?visibleSites.indexOf(selectedOre):-1
 function advance(n:number){const p=visibleSites[(activePin+n+visibleSites.length)%visibleSites.length];if(p)showOre(p)}
 const [selection,choose]=useState<{slug:string,name:string,center?:boolean}>()
 const names=Object.keys(t.spawns??{})
 const layers=skin&&!service?skinLayers(skin,page):[]
 const all=layers.length>1
 const chosen=selection?.slug===f.slug?selection:undefined
 const initial=skinMode&&hideId&&initialMob&&names.includes(initialMob.name)?initialMob.name:
  skinMode&&all?'*':skinMode&&layers[0]?layers[0].name:names[0]
 const active=chosen&&(chosen.name===''||chosen.name==='*'&&all||names.includes(chosen.name))?chosen.name:initial
 const mob=layers.find(m=>m.name===active)
 const dots=active==='*'?Array.from(new Map(layers.flatMap(m=>t.spawns?.[m.name]||[]).map(p=>[p.join(','),p])).values()):t.spawns?.[active]
 const center=!!mob&&!!(chosen?.center||!chosen&&hideId&&!combo)
 function chooseMob(name:string){
  choose({slug:f.slug,name,center:true});hide(false)
  const next=layers.find(m=>m.name===name)
  if(next&&next.step[0]===page)pick(next.step[1])
 }
 useEffect(()=>{
  if(!wide)return
  const el=modal.current!
  el.showModal()
  return ()=>{el.close();button.current?.focus({preventScroll:true})}
 },[wide])
 function switchMap(n:number,step=0){
  highlight(-1)
  if(service)back()
  const value=n*100+step
  if(d&&update)update({[key]:value})
  else remember(value)
  hide(false)
 }
 function pick(n:number){if(service)selectShop(n);else switchMap(page,n)}
 const other=page+1<maps.length&&maps[page+1].tab!=='За ключом'
 const last=point===t.stops.length-1
 const inner=(wide:boolean)=><section className="trail" aria-label={'Карта и путь · '+f.name}>
  <div className="trail-heading">
   <h3><MapIcon size={18}/>{title}</h3>
   {!service&&<button type="button" aria-label={hidden?'Показать маршрут':'Скрыть маршрут'} title={hidden?'Показать маршрут':'Скрыть маршрут'} onClick={()=>hide(!hidden)}>{hidden?<EyeOff size={17}/>:<Eye size={17}/>}</button>}
   {wide?<button type="button" aria-label="Закрыть большую карту" onClick={()=>expand(false)}><X size={21}/></button>:
    <button type="button" className="trail-full" ref={button} onClick={()=>expand(true)} aria-label="Открыть большую карту" aria-haspopup="dialog"><Maximize2 size={16}/><span>Развернуть</span></button>}
  </div>
  <div className="trail-tabs" role="group" aria-label="Карты маршрута">
   {maps.map((m,i)=><button type="button" aria-pressed={!service&&page===i} key={m.tab} onClick={()=>switchMap(i)}>{i===0&&f.type===0?'До входа':m.tab}</button>)}
   <button type="button" className="trail-repair-tab" aria-pressed={!!service} ref={wide?undefined:repairTab} onClick={showRepair}><Wrench size={15}/>Ремонт</button>
  </div>
  {gather&&!combo&&!service&&<LayerSelect slug={f.slug} object={object} choose={setObject} other={additional?.objectId||0} chooseOther={setOther} pick={pick} d={d||{}}/>}
  {t.spawns&&<label className="trail-spawns">
   <span>Места появления</span>
   <select aria-label="Моб на карте" value={active} onChange={e=>chooseMob(e.target.value)}>
    {all&&<option value="*">Все цели для снятия шкур</option>}
    {names.map(name=><option key={name}>{name}</option>)}
    <option value="">{oreLayer?'Скрыть зверей':'Только маршрут'}</option>
   </select>
  </label>}
  {layers.length>0&&active!==''&&<div className="sk-map-note">
   <i/><span>{mob?<><b>{mob.name}</b> · {mob.base.map(i=>skinNames[i]).join(' ' + '·' + ' ')}</>:'Бирюзовые точки показывают возможные места появления. Один участок могут делить разные виды.'}</span>
   {mob&&all&&<button type="button" className="link" onClick={()=>chooseMob('*')}>Все звери</button>}
  </div>}
  {oreLayer&&leafLayer&&<div className="duo-map hf-map" data-tools={tools}>
   <button type="button" className="hf-fold" aria-expanded={tools} onClick={()=>openTools(!tools)} aria-label={tools?'Свернуть фильтры карты':'Развернуть фильтры карты'}>
    <span>{[true,...(gather?[false]:[])].map(leaf=>{
     const id=leaf?filterPlant:filterOre,n=leaf?green.length:metals.length
     return <span key={leaf?'h':'o'}><i/>{id>0?objects[id].name+' · от '+objects[id].skill:leaf?'Травы':'Руда'} <b>{id===-1?'скрыто':n}</b></span>
    })}{onlyStep&&<small>Только участок {point+1}</small>}</span><SlidersHorizontal size={17}/>
   </button>
   {[true,...(gather?[false]:[])].map(leaf=>{
    const pins=leaf?green:metals,filter=leaf?filterPlant:filterOre,change=leaf?changePlant:changeOre
    return <label className={leaf?'hf-leaf':''} key={leaf?'h':'o'}>
     <span><i/>{leaf?'Травы':'Руда'} · {siteWord(pins.length)}{filter>0&&<em>от {objects[filter].skill}</em>}</span>
     <select aria-label={leaf?'Трава на карте':'Руда на карте'} value={filter} onChange={e=>{change(+e.target.value);highlight(-1);hide(false)}}>
      <option value={0}>{leaf?'Все виды трав':'Все виды руды'}</option>
      {siteTypes(trailSites(f.slug,leaf)).map(n=><option key={n.objectId} value={n.objectId}>{n.name} · от {n.skill}</option>)}
      <option value={-1}>{leaf?'Скрыть травы':'Скрыть руду'}</option>
     </select>
    </label>
   })}
   {!!visibleSites.length&&<select aria-label="Перейти к ресурсу" value={selectedOre?.index??-1} onChange={e=>{
    const p=visibleSites.find(p=>p.index===+e.target.value)
    if(p)showOre(p)
    else highlight(-1)
   }}>
    <option value={-1}>Выбери точку на карте</option>
    {visibleSites.map(p=><option key={p.index} value={p.index}>{p.stage+1}. {objects[p.types[0]].name} · {atText(p)}</option>)}
   </select>}
   <div className="hf-map-tools">
    <button type="button" className="link" aria-pressed={onlyStep} onClick={()=>{limitStep(!onlyStep);hide(false)}}>Только участок {point+1} · {points.filter(p=>p.stage===point).length}</button>
    {!!(herbSkill(d||{})||gather&&miningSkill(d||{}))&&<label className="duo-unlock"><input type="checkbox" checked={anySkill} onChange={e=>{changeMix({ignoreSkill:e.target.checked});highlight(-1)}}/>Без ограничения навыка</label>}
    {(filterPlant||filterOre||onlyStep||selectedOre)?<button type="button" className="link" onClick={()=>{changeMix({plant:0,vein:0});highlight(-1);limitStep(false);openTools(false);restore(v=>v+1);hide(false)}}>Показать все виды</button>:null}
   </div>
   {!visibleSites.length&&<span role="status">{onlyStep?'На этом участке нет подходящих точек. Выбери другой номер или покажи весь круг.':'По выбранным условиям точек нет. Проверь вид ресурса и навык.'}</span>}
   {selectedOre&&currentOre&&<div className="duo-point" aria-live="polite">
    <img alt="" src={'./gear/'+currentOre.itemId+'.png'} width={26} height={26}/>
    <strong>{atText(selectedOre)} · {selectedOre.types.map(v=>objects[v].name+' ('+objects[v].skill+')').join(' / ')}</strong>
    {visibleSites.length>1&&<div className="hf-next">
     <button type="button" aria-label="Предыдущая точка сбора" onClick={()=>advance(-1)}><ChevronLeft size={17}/></button>
     <span>{activePin+1} / {visibleSites.length}</span>
     <button type="button" aria-label="Следующая точка сбора" onClick={()=>advance(1)}><ChevronRight size={17}/></button>
    </div>}
    <CopyPoint vein herb={selectedOre.leaf} map={Number.parseInt(t.image,10)||undefined} key={selectedOre.index+'-'+currentOre.objectId} stop={{at:selectedOre.at,via:[],tip:'',name:currentOre.name}}/>
   </div>}
  </div>}
  {oreLayer&&!leafLayer&&<div className="duo-map">
   <label><i/>Руда · {siteWord(points.length)}
    <select aria-label="Руда на карте" value={filterOre} onChange={e=>{changeOre(+e.target.value);highlight(-1);hide(false)}}>
     <option value={0}>Все виды руды</option>
     {oreList(available).map(o=><option key={o.objectId} value={o.objectId}>{o.name} · от {o.skill}</option>)}
     <option value={-1}>Скрыть руду</option>
    </select>
   </label>
   {!!miningSkill(d||{})&&<label className="duo-unlock"><input type="checkbox" checked={anySkill} onChange={e=>{changeMix({ignoreSkill:e.target.checked});highlight(-1)}}/>Без ограничения навыка</label>}
   {!!points.length&&<select aria-label="Перейти к жиле" value={selectedOre?.index??-1} onChange={e=>{
    const p=points.find(p=>p.index===+e.target.value)
    if(p)showOre(p)
    else highlight(-1)
   }}>
    <option value={-1}>Найти жилу на карте</option>
    {points.map(p=><option value={p.index} key={p.index}>{p.stage+1}. {objects[p.types[0]].name} · {atText(p)}</option>)}
   </select>}
   {filterOre>=0&&!points.length&&<span>По выбранным условиям жил нет.</span>}
   {selectedOre&&currentOre&&<div className="duo-point" aria-live="polite">
    <strong>{atText(selectedOre)} · {selectedOre.types.map(v=>objects[v].name+' ('+objects[v].skill+')').join(' / ')}</strong>
    <CopyPoint vein map={Number.parseInt(t.image,10)||undefined} key={'ore'+selectedOre.index+filterOre} stop={{at:selectedOre.at,via:[],tip:'',name:currentOre.name}}/>
   </div>}
  </div>}
  <Canvas ores={oreLayer?visibleSites:undefined} onOre={showOre} selectedOre={selectedOre} key={f.slug+t.tab+resetView+(skin?active||'-':'')} centerSpawns={center} {...{t,title,point,pick,hidden,service}} gathering={!!gather} second={!service&&!combo&&additional?nodePoints(gather,additional):undefined} spawns={service||gather&&combo?undefined:resourceNode?nodePoints(gather,resourceNode):dots}/>
  {service?<div className="trail-instruction trail-shop-tip">
   <button type="button" className="link" onClick={back}><ChevronLeft size={16}/>К маршруту</button>
   <p>{s.tip}</p>
  </div>:<div className="trail-instruction">
   <div className="trail-step">
    <button type="button" aria-label="Предыдущий ориентир" disabled={!point&&!page} onClick={()=>{if(point)pick(point-1);else switchMap(page-1,maps[page-1].stops.length-1)}}><ChevronLeft size={17}/></button>
    <strong aria-live="polite">{point+1} / {t.stops.length} · {s.name}</strong>
    <button type="button" aria-label={last?(other?'Открыть следующую карту':'Вернуться к старту'):'Следующий ориентир'}
     onClick={()=>{if(last&&other)switchMap(page+1);else pick(last?0:point+1)}}>
     <span>{last?(other?maps[page+1].tab:'К началу'):'Дальше'}</span><ChevronRight size={17}/>
    </button>
   </div>
   <p>{s.tip}</p>
   {t.world&&<div className="trail-pin"><span>{f.zone} · {coord(s)}</span><CopyPoint key={t.tab+point} stop={s} map={Number.parseInt(t.image,10)||undefined}/></div>}
  </div>}
  {t.note&&<p className="trail-aside">{t.note}</p>}
  <div className="trail-credit">
   {service?<span>{t.stops.length>service.shops.length?'Зелёная метка — место фарма. ':''}Ключ — торговец. Нажми на имя для приближения. Координаты примерные.</span>:
    <span>Начни с зелёной метки 1. Нажми номер, чтобы приблизить. Путь примерный.</span>}
   {(gather||combo)&&!service&&<a className="link" href="./GatherLite-LICENSE.txt" target="_blank" rel="noopener">GatherLite · лицензия<ExternalLink size={13}/></a>}
   {t.reference&&<a className="link" href={t.reference} target="_blank" rel="noopener">Точки фарма<ExternalLink size={13}/></a>}
   {f.slug==='kroldok'&&!t.world&&<a className="link" href="https://mmonerds.com/guides/kroldok-stronghold-guide-wow-forever/" target="_blank" rel="noopener">Автор схемы<ExternalLink size={13}/></a>}
   <a className="link" href={t.source} target="_blank" rel="noopener">{t.world?'Карта зоны':f.slug==='kroldok'?'Схема крепости':'План этажа'}<ExternalLink size={13}/></a>
  </div>
 </section>
 return <>{inner(false)}{wide&&<dialog className="trail-modal" ref={modal} aria-label={'Большая карта · '+f.name}
   onCancel={e=>{e.preventDefault();e.stopPropagation();expand(false)}} onClick={e=>{if(e.target===e.currentTarget)expand(false)}}>
    {inner(true)}
   </dialog>}</>
}
