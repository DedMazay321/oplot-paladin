import type {Trail} from './trails'

export type Camera={x:number,y:number,zoom:number}
export const whole:Camera={x:50,y:50,zoom:1}
export const maxMapZoom=(t:Trail)=>t.local?32:t.world&&t.stops.length===2?16:8
export const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n))

type Pixel={x:number,y:number}
// Keep the line, map references and in-game waypoints fixed. Only labels move.
function spaceLabels(raw:Pixel[],w:number,h:number){
 const result=raw.map(p=>({...p}))
 const inside=(p:Pixel)=>p.x>=0&&p.x<=w&&p.y>=0&&p.y<=h
 const safe=result.filter(inside)
 const move=(p:Pixel,x:number,y:number)=>{
  p.x=clamp(p.x+x,18,w-18)
  p.y=clamp(p.y+y,18,h-18)
 }
 // Separate pairs equally, so the order of neighbours is easy to follow.
 for(let round=0;round<32;round++){
  let changed=false
  for(let i=1;i<safe.length;i++)for(let j=0;j<i;j++){
   const a=safe[i],b=safe[j],dx=a.x-b.x,dy=a.y-b.y,len=Math.hypot(dx,dy)
   if(len>=31.9)continue
   const gap=(32-len)/2,ax=len?dx/len:1,ay=len?dy/len:0
   move(a,ax*gap,ay*gap)
   move(b,-ax*gap,-ay*gap)
   changed=true
  }
  if(!changed)break
 }
 return result
}

// Project the native map without stretching it. Markers stay the same size
// when panning or zooming so a point remains selectable at either scale.
export function project(t:Trail,width:number,height:number,view:Camera|null,extra:[number,number][]=[]){
 const gutter=18
 const fit=Math.min((width-2*gutter)/t.width,(height-2*gutter)/t.height)
 const points=t.stops.flatMap(s=>[...s.via,s.at]).concat(t.returnPath||[])
 const bounds=points.concat(extra)
 const xs=bounds.map(p=>p[0]),ys=bounds.map(p=>p[1])
 const xMin=Math.min(...xs),xMax=Math.max(...xs),yMin=Math.min(...ys),yMax=Math.max(...ys)
 const bw=t.width*fit,bh=t.height*fit
 // On short loops around a building, leave room for every numbered button.
 // The fit limit still keeps the complete route and the outside margins visible.
 let autoMax=t.local?12:t.world?3.7:2.6
 if(!view){
  for(let i=1;i<t.stops.length;i++)for(let j=0;j<i;j++){
   const [x,y]=t.stops[i].at,[u,v]=t.stops[j].at
   const distance=Math.hypot((x-u)*bw/100,(y-v)*bh/100)
   if(distance>0)autoMax=Math.max(autoMax,36/distance)
  }
 }
 const margin=width<320?66:74
 const zoom=view?.zoom??clamp(Math.min((width-margin)*100/(bw*(xMax-xMin)||1),(height-margin)*100/(bh*(yMax-yMin)||1)),1,Math.min(autoMax,maxMapZoom(t)))
 const w=bw*zoom,h=bh*zoom
 const center=(v:number,screen:number,span:number)=>{
  const limit=Math.max(0,50-(screen/2-gutter)*100/span)
  return clamp(v,50-limit,50+limit)
 }
 const x=center(view?.x??(xMin+xMax)/2,width,w),y=center(view?.y??(yMin+yMax)/2,height,h)
 const left=width/2-w*x/100,top=height/2-h*y/100
 const xy=([x,y]:number[])=>({x:left+x*w/100,y:top+y*h/100})
 const vertices=points.map(xy)
 const line=vertices.map(p=>p.x+','+p.y).join(' ')
 // One chevron per sufficiently long leg. Interpolate in screen pixels.
 const arrows=t.stops.slice(1).flatMap((s,i)=>{
  const ps=[t.stops[i].at,...s.via,s.at].map(xy)
  const lengths=ps.slice(1).map((p,j)=>Math.hypot(p.x-ps[j].x,p.y-ps[j].y))
  const length=lengths.reduce((sum,n)=>sum+n,0)
  if(length<57)return []
  let offset=length*.52
  for(let j=0;j<lengths.length;j++){
   const len=lengths[j]
   if(len>=offset&&len>0){
    const {x,y}=ps[j],dx=ps[j+1].x-x,dy=ps[j+1].y-y
    return [{x:x+dx*offset/len,y:y+dy*offset/len,angle:Math.atan2(dy,dx)*180/Math.PI}]
   }
   offset-=len
  }
  return []
 })
 const anchors=t.stops.map(s=>xy(s.at))
 const pins=spaceLabels(anchors,width,height)
 const leaders=pins.flatMap((p,i)=>{
  const at=anchors[i]
  return Math.hypot(p.x-at.x,p.y-at.y)>2?[{p,at,i}]:[]
 })
 return {w,h,left,top,x,y,zoom,line,vertices,arrows,pins,leaders,anchors}
}

// Keep the active Russian place name clear of the route, including on the
// small zone overview. The step panel is always available as a fallback.
export function labelPosition(cam:ReturnType<typeof project>,width:number,height:number,index:number,name:string){
 const p=cam.pins[index],w=Math.min(width-16,name.length*8.6+22),h=26
 if(p.x<0||p.y<0||p.x>width||p.y>height)return
 const x=clamp(p.x-w/2,8,width-w-8)
 const options=[[x,p.y-h-22],[x,p.y+22],[p.x+22,p.y-h/2],[p.x-22-w,p.y-h/2]]
 for(const [left,top] of options){
  if(left<6||top<6||left+w>width-6||top+h>height-6)continue
  const hits=(x:number,y:number,d:number)=>x>=left-d&&x<=left+w+d&&y>=top-d&&y<=top+h+d
  if(cam.pins.some(q=>hits(q.x,q.y,18)))continue
  if(cam.vertices.some((q,i)=>{
   if(!i)return false
   const a=cam.vertices[i-1]
   const count=Math.ceil(Math.hypot(q.x-a.x,q.y-a.y)/10)
   for(let j=0;j<count;j++){
    if(hits(a.x+(q.x-a.x)*j/count,a.y+(q.y-a.y)*j/count,6))return true
   }
   return false
  }))continue
  return {left:left+w/2,top,maxWidth:w}
 }
}
