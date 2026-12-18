import {ChevronDown,ExternalLink,MessageSquare,Play} from 'lucide-react'
import type {Place} from './farm-data'
import {clipLabel,clipUrl,clips,type Clip} from './farm-videos'

type Report=[string,string,...[string,string][]]
const reports:Record<string,Report>={
 zul:["Сравни два маршрута по боссам","Для короткого захода проверь Зум’раха, Велрату и Газ’риллу с молотом. Во втором добавь событие у пирамиды и включи ожидание между заходами в общий замер. Об усилении Анту’сула игроки спорят. Проверь его отдельно, когда хватит маны на призванных врагов.",["Обсуждение на форуме Blizzard","https://us.forums.blizzard.com/en/wow/t/zulfarrak-gold-farming/2452662?page=2"],["Отзывы о боссах","https://www.reddit.com/r/wowforever/comments/1yl3ldk/zul_farrak_changes_today/"],["Анту’сул в видео от 18 декабря","https://www.youtube.com/watch?v=Mmfk6uZtDFQ&t=865s"]],
 maraudon:["Проверка трёх боссов","Игрок за друида описывает проход до принцессы, Гизлока и Гнилопасти. В ролике есть отдельный пример за воина. Если тратится много времени на восстановление после кроколиска, сравни с кругом без него.",["Опыт друида","https://www.reddit.com/r/wowforever/comments/1yfr0zv/all_gord_farming_ways_so_far/"],["Маршрут воина","https://www.youtube.com/watch?v=zJt_h8vB8Ss&t=414s"]],
 hillfields:["Если поля заняты","Игроки Орды приходят сюда за шерстью. По той же дороге идут игроки Альянса на задание к мэру. При частых стычках проверь Синдикат в Дарнхольде на востоке этой же зоны.",["Обсуждение полей","https://www.reddit.com/r/wowforever/comments/1y9ltw1/justice_for_hillsbrad_farmers/"],["Сравнение мест с шерстью","https://www.youtube.com/watch?v=rXZDhKTMVy0"]],
 lashers:["Сколько приносит сам сад","В пятом заходе маг нашёл эпическую вещь. Для первого сравнения запиши отдельно сердца и травы. Цену редкой находки и выручку с босса вынеси за пределы обычного круга.",["Пятый заход","https://www.youtube.com/watch?v=55_vKz-KeVc&t=2745s"],["Продажа добычи","https://www.youtube.com/watch?v=55_vKz-KeVc&t=3532s"]],
 sunken:["Чем отличается сбор за мага","На форуме разбирают старый способ, который зависит от поведения драконов на уступе. На карте отмечен короткий проход от лестницы. Не провоцируй Эраникуса ради сбора всего зала.",["Тема на форуме Blizzard","https://us.forums.blizzard.com/en/wow/t/solo-mage-sunken-temple-farm-100g-per-hour/2422599"],["Контроль маны у мага","https://www.youtube.com/shorts/RI-sCgrCZlU"]],
 hyjal:["Олени или черепахи","У пруда игрокам попадалось много грубой кожи и мало сквернокожи. Проведи по 10 минут на каждом виде зверей и сопоставь стоимость реально проданной кожи. Время снятия шкур входит в замер.",["Опыт игроков","https://www.reddit.com/r/wowforever/comments/1ykonig/best_placematerial_to_skin_when_level_60/"],["Участок у пруда","https://www.reddit.com/r/wowforever/comments/1ydhdc4/alchemy_or_skinning/"]],
 gordok:["Редкая выкройка","У автора за 200 огров выпало три выкройки. Это один результат, по нему нельзя предсказать твой шанс. Для обычного круга посчитай лишь ткань, монеты и проданные вещи.",["Итоги с 200 огров","https://www.youtube.com/watch?v=CBrB-xE-w6A&t=138s"],["Выкройка в базе","https://everlookdb.com/ru/item/252892/pattern-dawn-armor"]],
 revantusk:["Что даёт близость деревни","На форуме советуют этот берег и для прокачки. На 60-м уровне проверь, окупают ли мясо и панцири время боя. Сравни доход с волками, учитывая разницу в дороге до кузнеца.",["Совет с форума","https://www.reddit.com/r/wowforever/comments/1yg00vd/best_xp_grinding_spot_horde_lvl_48/"],["Побережье в ролике","https://www.youtube.com/watch?v=pjkbeieiijQ&t=325s"]],
 mudsnout:["Как проверить скорость возрождения","В руководстве отмечают быстрое появление гноллов. Пройди двор в обе стороны. Если после сбора добычи на севере никого нет, проверь Лазуритовый рудник на западе Хилсбрада.",["Руководство по шёлку","https://www.wow-professions.com/forever/silk-cloth-farming"]],
 plaguewood:["Без травничества","В северном круге жрец собирает травы и убивает несколько видов врагов. Для оценки фарма рунной ткани сравни только выручку с нежити с таким же по времени кругом на Перекрёстке Корина.",["Сбор трав","https://www.youtube.com/watch?v=pghzLbaXHwM&t=46s"],["Районы с тканью","https://rankedboost.com/world-of-warcraft/forever/farming/runecloth/"]],
}

function Chapter({c}:{c:Clip}){
 return <a href={clipUrl(c)} target="_blank" rel="noopener noreferrer">
  <span className="farm-film-time"><Play size={13} fill="currentColor"/>{clipLabel(c)}</span>
  <span><strong>{c.topic}</strong><small>YouTube{c.short?' · Шортс':''} · {c.author}</small></span>
  <ExternalLink size={16}/>
 </a>
}

export function VideoLinks({f,preview=false,shorts=false}:{f:Place,preview?:boolean,shorts?:boolean}){
 const group=clips[f.slug]??[]
 const report=reports[f.slug]
 if(preview){
  const first=(shorts&&group.find(c=>c.short))||group[0]
  return first?<a className="farm-watch" href={clipUrl(first)} target="_blank" rel="noopener noreferrer"
   aria-label={(first.short?'Шортс':'Видео')+' · '+f.name+' · '+first.topic} title={first.topic+' · '+first.author}>
   <Play size={13} fill="currentColor"/>{clipLabel(first)}
  </a>:null
 }
 const [heading,body,...links]=report??[]
 // Show a short and several different channels before the rest of the chapters.
 const seen=new Set<string>()
 const featured:Clip[]=[],remaining:Clip[]=[]
 for(const c of group){
  if(group.length<=4||!seen.has(c.id)&&featured.length<3){
   featured.push(c)
   seen.add(c.id)
  }else remaining.push(c)
 }
 return <>
  {report&&<aside className="farm-report" aria-label="Опыт игроков">
   <h3><MessageSquare size={17}/>{heading}</h3>
   <p>{body}</p>
   <div>{links.map(([label,href])=><a key={href} className="link" href={href} target="_blank" rel="noopener noreferrer">{label}<ExternalLink size={13}/></a>)}</div>
  </aside>}
  {group.length>0&&<section className="farm-film" aria-label="Видео с YouTube">
   {featured.map(c=><Chapter key={c.id+c.at} c={c}/>)}
   {remaining.length>0&&<details><summary>Ещё фрагменты · {remaining.length}<ChevronDown size={17}/></summary>
    {remaining.map(c=><Chapter key={c.id+c.at} c={c}/>)}
   </details>}
  </section>}
 </>
}
