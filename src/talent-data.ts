import type {Data} from './game'

// WoW Forever 1.60.1.71346, https://forevercraft.ru/talents/paladin/
// Rows, columns and prerequisite indices are zero-based. Keep the old 18 storage keys.
export const branches=['Свет','Защита','Воздаяние']
export const cap=51
export const nodes=[
 {tree:0,row:0,col:1,spell:20205,name:'Духовная концентрация',max:5,goal:5,key:'t0-0',from:-1,effect:'При получении урона с шансом {14}% избегаешь задержки при применении «Света небес», «Вспышки Света» и «Дозора Света».'},
 {tree:0,row:0,col:2,spell:20262,name:'Божественная сила',max:5,goal:0,key:'tal-20262',from:-1,effect:'Сила увеличивается на {2}%.'},
 {tree:0,row:1,col:0,spell:20237,name:'Исцеляющий Свет',max:3,goal:3,key:'t0-1',from:-1,effect:'«Свет небес», «Вспышка Света» и «Шок небес» исцеляют на {4}% сильнее.'},
 {tree:0,row:1,col:1,spell:1310899,name:'Благоговение',max:2,goal:2,key:'t0-2',from:-1,effect:'При чтении заклинаний сохраняется {15}% обычного восстановления маны.'},
 {tree:0,row:1,col:2,spell:20224,name:'Улучшенные печати',max:5,goal:0,key:'tal-20224',from:-1,effect:'Печати и все варианты «Правосудия» наносят на {3}% больше урона.'},
 {tree:0,row:1,col:3,spell:429144,name:'Очищающая сила',max:2,goal:0,key:'tal-429144',from:-1,effect:'«Очищение» и «Омовение» обходятся на {10}% дешевле. «Экзорцизм» и «Гнев небес» восстанавливаются на {17|33}% быстрее.'},
 {tree:0,row:2,col:0,spell:20216,name:'Божественное одобрение',max:1,goal:1,key:'t0-3',from:-1,effect:'После активации следующий «Свет небес», «Шок небес» или «Вспышка Света» гарантированно даст критический эффект.'},
 {tree:0,row:2,col:1,spell:20210,name:'Свечение',max:5,goal:0,key:'tal-20210',from:3,effect:'Критическое исцеление «Вспышкой Света», «Светом небес», «Дозором Света» или «Шоком небес» с шансом {20}% возвращает половину базовых затрат маны.'},
 {tree:0,row:2,col:2,spell:1237268,name:'Священный проводник',max:2,goal:2,key:'t0-4',from:-1,effect:'«Освящение», «Экзорцизм», «Гнев небес» и «Молот гнева» требуют на {20}% меньше маны.'},
 {tree:0,row:3,col:0,spell:1310904,name:'Божественная точность',max:2,goal:0,key:'tal-1310904',from:-1,effect:'Шанс попасть магией Света выше на {4}%. Эффекты немоты на тебе заканчиваются на {10}% быстрее.'},
 {tree:0,row:3,col:1,spell:426065,name:'Прилив Света',max:2,goal:0,key:'tal-426065',from:-1,effect:'После критического эффекта «Вспышки Света» или «Шока небес» следующий «Свет небес» читается на {0,5|1} сек. быстрее. Бонус действует 15 сек.'},
 {tree:0,row:3,col:2,spell:1328548,name:'Клятва Света',max:1,goal:0,key:'tal-1328548',from:-1,effect:'На час выбери одного союзника. Бонус к исцелению этой цели достигает 600 ед. для «Света небес», 175 для «Вспышки Света» и 345 для «Шока небес».'},
 {tree:0,row:4,col:0,spell:1310905,name:'Освященная земля',max:2,goal:0,key:'tal-1310905',from:-1,effect:'Первые четыре цели в «Освящении» получают на {5}% больше урона от твоей магии Света.'},
 {tree:0,row:4,col:1,spell:1311606,name:'Шок небес',max:1,goal:0,key:'tal-1311606',from:-1,effect:'Удар по врагу на 129–139 ед. урона либо мгновенное лечение союзника на 132–142 ед. здоровья.'},
 {tree:0,row:4,col:2,spell:1328550,name:'Безграничный Свет',max:2,goal:0,key:'tal-1328550',from:13,effect:'При лечении союзников без твоей «Клятвы Света» шанс критического эффекта «Шока небес» растёт на {15}%.'},
 {tree:0,row:5,col:2,spell:5923,name:'Священная сила',max:5,goal:0,key:'tal-5923',from:-1,effect:'Бонус критического исцеления магией Света увеличивается на {10}%.'},
 {tree:0,row:6,col:1,spell:1310911,name:'Дозор Света',max:1,goal:0,key:'tal-1310911',from:13,effect:'Отметь союзника на 30 сек. Следующий «Шок небес» по нему исцелит его и группу на 325–344 ед. и не запустит перезарядку. Активна только одна отметка.'},
 {tree:1,row:0,col:1,spell:20257,name:'Божественный интеллект',max:5,goal:0,key:'tal-20257',from:-1,effect:'Интеллект увеличивается на {2}%.'},
 {tree:1,row:0,col:2,spell:20127,name:'Оплот',max:5,goal:5,key:'t1-0',from:-1,effect:'При получении урона в ближнем бою с шансом 10% получаешь +{6}% к вероятности блока. Эффект пропадёт после 5 блоков или через 10 сек.'},
 {tree:1,row:1,col:0,spell:20189,name:'Точность',max:3,goal:3,key:'t1-1',from:-1,effect:'Шанс попадания увеличивается на {1}%.'},
 {tree:1,row:1,col:1,spell:20174,name:'Помощь стража',max:2,goal:0,key:'tal-20174',from:-1,effect:'«Благословение защиты» восстанавливается на {1} мин. быстрее. «Благословение свободы» держится на {3} сек. дольше.'},
 {tree:1,row:1,col:3,spell:1224697,name:'Священный долг',max:2,goal:2,key:'t1-2',from:-1,effect:'«Божественный щит», «Божественная защита» и «Щит храмовника» восстанавливаются на {30} сек. быстрее. «Воздержанность» длится на {5} сек. меньше.'},
 {tree:1,row:2,col:0,spell:1311015,name:'Щит храмовника',max:1,goal:1,key:'t1-3',from:-1,effect:'На 8 сек. получаешь щит объёмом в полный запас здоровья. Накладывает «Воздержанность» на минуту и недоступен, пока она действует.'},
 {tree:1,row:2,col:1,spell:20487,name:'Улучшенный молот правосудия',max:3,goal:0,key:'tal-20487',from:-1,effect:'«Молот правосудия» можно повторить на {5} сек. раньше.'},
 {tree:1,row:2,col:2,spell:20150,name:'Специализация на щитах',max:2,goal:2,key:'t1-4',from:18,effect:'Щит поглощает на {15}% больше урона. Блок с шансом {50}% возвращает 4% максимальной маны. Эффект срабатывает раз в 3 сек. или реже.'},
 {tree:1,row:2,col:3,spell:20143,name:'Крепость',max:5,goal:5,key:'t1-5',from:-1,effect:'Броня от экипировки увеличивается на {2}%.'},
 {tree:1,row:3,col:0,spell:1310994,name:'Стремительное правосудие',max:1,goal:0,key:'tal-1310994',from:22,effect:'Активирует эффект твоей печати на противнике без потери печати. Перезарядка не зависит от обычного «Правосудия».'},
 {tree:1,row:3,col:1,spell:20468,name:'Улучшенное праведное неистовство',max:3,goal:3,key:'t1-6',from:-1,effect:'Под «Праведным неистовством» ты получаешь на {4}% меньше урона.'},
 {tree:1,row:3,col:2,spell:20096,name:'Предчувствие',max:5,goal:5,key:'t1-7',from:-1,effect:'Навык защиты повышается на {4}.'},
 {tree:1,row:4,col:0,spell:1328546,name:'Стоицизм',max:2,goal:0,key:'tal-1328546',from:-1,effect:'Оглушение и подчинение на тебе длятся на {10}% меньше.'},
 {tree:1,row:4,col:1,spell:20925,name:'Щит небес',max:1,goal:1,key:'t1-8',from:-1,effect:'На 10 сек. шанс блока растёт на 30%. Каждый блок тратит один из 4 зарядов и наносит 62 ед. урона Светом с бонусом 20% к угрозе.'},
 {tree:1,row:4,col:2,spell:20177,name:'Расплата',max:5,goal:2,key:'t1-9',from:-1,effect:'Шанс дополнительной атаки после блока составляет {8}%, после непериодического критического удара по тебе — {20}%. Запас до 4 атак. Блок даёт атаку не чаще раза в 1,5 сек.'},
 {tree:1,row:5,col:2,spell:1311034,name:'Железная вера',max:3,goal:3,key:'t1-10',from:-1,effect:'«Священный удар» создаёт на {10}% больше угрозы и под «Праведным неистовством» на 6 сек. снижает получаемый урон на {2}%.'},
 {tree:1,row:6,col:1,spell:1328544,name:'Клятва щита',max:1,goal:1,key:'t1-11',from:30,effect:'«Священный удар» восстанавливается на 4 сек. быстрее, бьёт щитом и запускает «Щит небес» и «Специализацию на щитах» без затрат зарядов и перезарядки. На 6 сек. можешь блокировать заклинания.'},
 {tree:2,row:0,col:1,spell:20060,name:'Отражение',max:5,goal:5,key:'t2-0',from:-1,effect:'Шанс парировать атаку увеличивается на {1}%.'},
 {tree:2,row:0,col:2,spell:20101,name:'Благодарение',max:5,goal:0,key:'tal-20101',from:-1,effect:'Мгновенные способности и заклинания требуют на {2}% меньше маны.'},
 {tree:2,row:1,col:0,spell:25956,name:'Улучшенное правосудие',max:2,goal:0,key:'tal-25956',from:-1,effect:'«Правосудие» восстанавливается на {1} сек. быстрее.'},
 {tree:2,row:1,col:1,spell:20117,name:'Приговор',max:3,goal:0,key:'tal-20117',from:-1,effect:'Шанс критического эффекта атак и заклинаний увеличивается на {2}%.'},
 {tree:2,row:1,col:2,spell:1311074,name:'Священное правосудие',max:3,goal:0,key:'tal-1311074',from:-1,effect:'«Правосудие» с шансом {33|66|100}% возвращает {20}% маны, потраченной на соответствующую печать.'},
 {tree:2,row:2,col:0,spell:9452,name:'Подтверждение',max:3,goal:0,key:'tal-9452',from:-1,effect:'Удары в ближнем бою могут ослабить силу атаки противника на {67} ед. на 30 сек.'},
 {tree:2,row:2,col:1,spell:9453,name:'Непоколебимая вера',max:2,goal:0,key:'tal-9453',from:-1,effect:'Страх и дезориентация на тебе длятся на {10}% меньше.'},
 {tree:2,row:2,col:2,spell:20375,name:'Печать повиновения',max:1,goal:0,key:'tal-20375',from:-1,effect:'Удары иногда наносят ещё 70% урона оружия магией Света. «Правосудие» наносит 68–74 ед. урона, а по оглушённой или парализованной цели — 136–148. Активна одна печать.'},
 {tree:2,row:2,col:3,spell:26022,name:'Погоня за справедливостью',max:2,goal:0,key:'tal-26022',from:-1,effect:'Передвигаешься на {8|15}% быстрее пешком и верхом. Другие бонусы скорости с этим эффектом не складываются.'},
 {tree:2,row:3,col:0,spell:9799,name:'Око за око',max:2,goal:0,key:'tal-9799',from:-1,effect:'Атакующий получает обратно {5}% урона от своего критического удара, вплоть до половины твоего максимального здоровья.'},
 {tree:2,row:3,col:1,spell:1311087,name:'Священный вершитель',max:1,goal:0,key:'tal-1311087',from:-1,effect:'«Священный удар» наносит на 20% больше урона и продлевает все эффекты «Правосудия» на противнике.'},
 {tree:2,row:3,col:3,spell:20111,name:'Специализация на двуручном оружии',max:3,goal:0,key:'tal-20111',from:-1,effect:'С двуручным оружием физический урон и урон Светом возрастают на {2}%, а угроза снижается на {7|14|20}%.'},
 {tree:2,row:4,col:0,spell:1328370,name:'Изгнание зла',max:2,goal:0,key:'tal-1328370',from:-1,effect:'«Изгнание нежити» срабатывает на {0,5|1} сек. быстрее и восстанавливается на {5} сек. раньше. Можно изгонять демонов.'},
 {tree:2,row:4,col:1,spell:20066,name:'Покаяние',max:1,goal:0,key:'tal-20066',from:-1,effect:'Лишает гуманоида возможности действовать на 6 сек. Любой урон снимает эффект.'},
 {tree:2,row:4,col:2,spell:20049,name:'Отмщение',max:3,goal:0,key:'tal-20049',from:41,effect:'После непериодического критического удара физический урон и урон Светом возрастают на {1}% на 30 сек. Эффект складывается до 5 раз.'},
 {tree:2,row:5,col:2,spell:1311084,name:'Воитель Света',max:5,goal:0,key:'tal-1311084',from:-1,effect:'Бонус к урону заклинаний достигает {12}% от интеллекта. «Молот гнева» применяется на {0,2|0,4|0,6|0,8|1} сек. быстрее.'},
 {tree:2,row:6,col:1,spell:1310735,name:'Освобожденный гнев',max:1,goal:0,key:'tal-1310735',from:47,effect:'Ближние атаки сохраняют до 3 копий печати на 15 сек. Удар с другой печатью расходует запас, давая каждой старой копии отдельный шанс сработать.'}
].map((node,index)=>({...node,index}))
export type Talent=typeof nodes[number]
export type Build=number[]
export const tabs=branches.map((_,b)=>nodes.filter(t=>t.tree===b))
export const target=nodes.map(t=>t.goal)
// New preset, keyed by spell ID. Keep old video ranks and boolean saves intact.
const overrides=new Map([[20143,2],[1310994,1],[20101,2]])
export const universal=nodes.map(t=>overrides.get(t.spell)??t.goal)
// Соло с одноручкой. Ранги заданы явно, чтобы правки других пресетов не меняли этот билд.
const damageRanks=new Map<number,number>([
 [20205,1],[20262,5],[1310899,2],[429144,2],[1237268,2],
 [20127,5],[20189,3],[1224697,2],[1311015,1],[20150,2],[20143,2],
 [20468,3],[20096,3],[20925,1],[20177,5],[1311034,3],[1328544,1],
 [20060,5],[20117,3]
])
export const damageBuild=nodes.map(t=>damageRanks.get(t.spell)??0)
export const changes=nodes.filter(t=>universal[t.index]!==t.goal)
export const talentKeys=nodes.filter(t=>t.goal).map(t=>t.key)
export const total=(a:Build)=>a.reduce((s,n)=>s+n,0)
export const tally=(a:Build,b:number,row=7)=>tabs[b].reduce((s,t)=>s+(t.row<row?a[t.index]:0),0)
export const points=(a:Build)=>tabs.map((_,b)=>tally(a,b))
export const same=(a:Build,b:Build)=>a.every((rank,i)=>rank===b[i])
export function readBuild(d:Data):Build{
 return nodes.map(t=>{
  const raw=d[t.key]
  if(raw===true)return t.goal
  return typeof raw==='number'&&Number.isInteger(raw)&&raw>=0&&raw<=t.max?raw:0
 })
}
export function changeBuild(old:Build,next:Build):Data{
 const patch:Data={'tp-custom':true}
 nodes.forEach((t,i)=>{if(next[i]!==old[i])patch[t.key]=next[i]})
 return patch
}
export function describe(t:Talent,rank:number){
 return t.effect.replace(/\{([\d,|]+)\}/g,(_,s:string)=>s.includes('|')?s.split('|')[rank-1]:String(Number(s)*rank))
}
export function requirement(a:Build,t:Talent){
 const from=nodes[t.from]
 if(from&&a[t.from]<from.max)return 'Нужен талант «'+from.name+'» '+from.max+'/'+from.max+'.'
 const current=tally(a,t.tree,t.row)
 if(current<t.row*5)return 'В предыдущих рядах ветки «'+branches[t.tree]+'» нужно '+(t.row*5)+' очков. Сейчас вложено '+current+'.'
 return ''
}
export const conflict=(a:Build)=>nodes.find(t=>a[t.index]>0&&!!requirement(a,t))
export const ready=(a:Build)=>total(a)===cap&&!conflict(a)
export function block(a:Build,t:Talent,delta:number):string{
 const r=a[t.index]+delta
 if(r<0)return 'Нет вложенных очков.'
 if(r>t.max)return 'Максимальный ранг.'
 if(delta>0){
  const reason=requirement(a,t)
  if(reason)return reason
  if(total(a)+delta>cap)return 'Все очки распределены. Сними очко с другого таланта.'
 }else{
  const next=withRank(a,t,r)
  const lost=tabs[t.tree].find(n=>next[n.index]&&!requirement(a,n)&&requirement(next,n))
  if(lost)return 'Сначала снизь ранг таланта «'+lost.name+'».'
 }
 return ''
}
export const withRank=(a:Build,t:Talent,n:number)=>a.map((r,j)=>t.index===j?n:r)
// Old checklists could have deep talents selected without their prerequisites.
// Fill only missing earlier ranks in guide order and only on explicit request.
export function repair(a:Build){
 const b=a.slice()
 for(const t of nodes){
  if(!a[t.index])continue
  if(t.from>=0)b[t.from]=nodes[t.from].max
  for(const n of tabs[t.tree]){
   if(n.row>=t.row)break
   const missing=t.row*5-tally(b,t.tree,t.row)
   if(missing>0)b[n.index]+=Math.min(missing,Math.max(0,n.goal-b[n.index]))
  }
 }
 return b
}
