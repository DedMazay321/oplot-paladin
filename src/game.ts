export type Item={key:string,icon:number,name:string,slot:string,tip:string,price?:number,slug?:string,common?:boolean}
export const gear:Item[]=[
 {key:'blade',icon:13036,name:'Убийственный клинок',slot:'Одноручный меч',tip:'Скорость 2,70. Медленный меч подходит для «Печати Света» и «Расплаты». Сохрани Ледорез Таруна для воздаяния.',price:6,slug:'assassination-blade'},
 {key:'shield',icon:1203,name:'Эгида Штормграда',slot:'Основной щит',tip:'1867 брони и 15 выносливости. На этот щит поставь ториевый шип.',price:3.5,slug:'aegis-of-stormwind'},
 {key:'spike',icon:12645,name:'Ториевый шип для щита',slot:'Улучшение щита',tip:'Наносит ответный урон при блоке. Для установки нужен кузнец с навыком 250.',price:5,slug:'thorium-shield-spike',common:true},
 {key:'chain',icon:6041,name:'Стальная цепь для оружия',slot:'Улучшение меча',tip:'Защищает от разоружения. Попроси того же кузнеца поставить цепь на одноручку.',price:3,slug:'steel-weapon-chain',common:true},
 {key:'shoulder',icon:287014,name:"Крол'докское латное наплечье",slot:"Плечи · Крол'док",tip:'Меняй наплечье из светлостали, когда будут четыре части Крол\'дока. Пояс и сапоги пока оставь.',price:3,slug:'kroldok-warplate-pauldrons'},
 {key:'gloves',icon:287012,name:"Крол'докские латные рукавицы",slot:"Кисти рук · Крол'док",tip:'Замена Смертельных захватов. Цена доходила до 10,99 з. Если дорого, проверь лоты позже.',price:4,slug:'kroldok-warplate-gauntlets'},
 {key:'legs',icon:287013,name:"Крол'докские ножные латы",slot:"Ноги · Крол'док",tip:'Третья часть с аукциона. Для лечения понадобится ещё шлем из крепости.',price:4,slug:'kroldok-warplate-legplates'},
 {key:'silver',icon:7939,name:'Кираса из истинного серебра',slot:'Грудь · План на 50',tip:'При получении удара с вероятностью 3% восстанавливает 60–100 здоровья.',price:10,slug:'truesilver-breastplate'},
 {key:'demon',icon:12628,name:'Выкованная демоном кираса',slot:'Грудь · План на 100',tip:'При получении урона с вероятностью 3% похищает 240 здоровья за 4 секунды. Если дороже 64 з., можно подождать или выбрать вариант на 50 з.',price:64,slug:'demon-forged-breastplate'},
 {key:'spare',icon:1203,name:'Эгида Штормграда',slot:'Запасной щит',tip:'Носи в сумке и меняй, когда первый щит близок к поломке. У запасного щита своя отметка и цена.',price:3.5,slug:'aegis-of-stormwind'},
 {key:'second',icon:12645,name:'Ториевый шип для щита',slot:'Второй шип',tip:'Установи на запасной щит, если хватает золота.',price:5,slug:'thorium-shield-spike',common:true}
]
export const drops:Item[]=[
 {key:'helm',icon:275006,name:"Крол'докский латный шлем",slot:"Крепость Крол'док · Нар'гурк",tip:'Начни со шлема. Это персональная добыча. На 60-м уровне автор советует попробовать пройти в одиночку.'},
 {key:'ring',icon:275000,name:'Усиленный перстень Зармока',slot:"Крепость Крол'док · Сумеречный командир Зармок",tip:'По пути к шлему забери кольцо на блок. Надень вместо Кольца Ткача Боли.'},
 {key:'belt',icon:276742,name:'Ремень вымученных ответов',slot:'Тюрьма Алькац · Дознаватель',tip:'Ответный урон при блоке. До босса нужно зачистить первую группу. На первый раз позови одного-двух друзей.'},
 {key:'essence',icon:10455,name:'Скованная Сущность Эраникуса',slot:'Затонувший храм · Задание после Эраникуса',tip:'Используй облако, когда враги собрались. Не отдавай аксессуар Итару по следующему заданию.'}
]
export const later:Item[]=[
 {key:'uther',icon:11302,name:'Сила Утера',slot:'Аксессуар · После окупаемости',price:74,slug:'uthers-strength',tip:'Первое дорогое улучшение после демонической кирасы. Учитывается в расходах только после покупки.'},
 {key:'cuffs',icon:287023,name:'Железнокованные манжеты',slot:'Запястья',price:30,slug:'iron-wrought-cuffs',tip:'Дают 8 защиты. Пока можно оставить твои наручи.'},
 {key:'boots',icon:14549,name:'Сапоги Избежания',slot:'Ступни',price:45,slug:'boots-of-avoidance',tip:'Повышают уклонение. До замены пояса есть смысл сохранить две части светлостали.'},
 {key:'crest',icon:13375,name:'Рыцарский щит воздаяния',slot:'Стратхольм · Рамштайн Ненасытный',tip:'Полезен для добивания группы благодаря ответному урону при блоке.'},
 {key:'argent',icon:13243,name:'Защитный щит Серебряного Рассвета',slot:'Стратхольм · Задание',tip:'Подойдёт для сбора противников. Боевой щит сменишь на месте.'},
 {key:'darrow',icon:14002,name:'Сильностраж Дарроушира',slot:'Некроситет · Цепочка заданий',tip:'Запасной щит с защитой.'},
 {key:'nagel',icon:11669,name:'Кольцо Нагла',slot:'Глубины Черной горы · Повелитель големов Аргелмах',tip:'Даёт защиту и ответный урон.'}
]
// Дополнительные ячейки не входят в базовый список покупок.
const endgame:Item[]=[
 {key:'talisman',name:'Талисман Ускользания',icon:13177,slot:'Шея',tip:'Ловкость, уклонение и защита.'},
 {key:'cape',name:'Накидка авантюриста',icon:10258,slot:'Спина',tip:'Ищи вариант с бонусом к защите.',price:0},
 {key:'awareness',name:'Кольцо настороженности',icon:272409,slot:'Палец 2',tip:'Продаёт Пикс Ксиззикс в Пиратской бухте.'},
 {key:'reaver',name:'Черепокованный разрушитель',icon:13361,slot:'Правая рука',tip:'Меч с похищением здоровья.'},
 {key:'steadfast',name:'Манускрипт непреклонности',icon:279247,slot:'Реликвия',tip:'Вариант для «Щита небес».',price:0}
]
export const all=[...gear,...drops,...later,...endgame]
export const item=(key:string)=>all.find(i=>i.key===key)!
export const setKeys=['helm','shoulder','gloves','legs']
export const equip=[
 ['Голова','Шлем палача','helm'],['Шея','Зуб Гнарра'],['Плечи','Наплеч из светлостали','shoulder'],['Спина','Плащ из тайной ткани'],
 ['Грудь','Вороненая чешуйчатая броня гордыни','chest'],['Запястья','Наручи Закаленного духа','cuffs'],['Кисти рук','Смертельные захваты','gloves'],
 ['Пояс','Пояс из светлостали','belt'],['Ноги','Ножные латы из укрепленного кристалла','legs'],['Ступни','Сапоги из светлостали','boots'],
 ['Палец 1','Кольцо Ткача Боли','ring'],['Палец 2','Печать Ривендера','nagel'],['Аксессуар 1','Обжигающее копыто','essence'],
 ['Аксессуар 2','Пластита Чернорука','uther'],['Правая рука','Ледорез Таруна','blade'],['Левая рука','Свободно','shield'],['Реликвия','Манускрипт закона']
]
export const route=[
 {title:'Перед выходом',time:561,list:['Освободи сумки и почини оба щита.','Проверь специализацию «Защита», одноручный меч и щит.','Включи «Праведное неистовство» и «Ауру воздаяния».','Обнови «Печать Света» и применяй «Правосудие» по своей цели.']},
 {title:'Оружейная',time:889,list:['Начни с одной-двух групп. Двигайся боком и держи противников перед собой.','Собери мобов у дверного проёма, спрячься от заклинателей за углом.','Прижмись спиной к стене. Надень боевой щит и активируй Сущность Эраникуса, если она есть.','Не прерывай автоатаку. Применяй «Священный удар» по готовности и «Освящение».','Переключайся с убегающих на ближайших врагов. На добивании добавь «Щит небес», если хватает маны.','Собери добычу, проверь ящик с оружием и сундук.']},
 {title:'Двор Собора',time:1072,list:['Иди сюда после стабильных заходов в Оружейную. Начни с внешнего двора.','Снимай замедления «Очищением». Уведи группу под арку, за угол прохода.','Дождись отставших. Не поворачивайся спиной, чтобы догнать магов.','Добей группу, собери добычу и проверь состояние щита.']},
 {title:'Продажа и ремонт',time:1203,list:['При заполненных сумках отправляйся в Бастион в Тирисфальских лесах.','Продай добычу и почини щиты у интенданта Хасны.','Перед следующим заходом верни специализацию и обнови усиления.']}
]
export const supplies=['Сильный эликсир ловкости','Сильный эликсир защиты','Сочный стейк из волчатины','Мясо в соусе «Дыхание дракона»','Динамит «Pro-100-брос II»','Воспламеняющая смесь','Сильнейшее бесцветное лечебное зелье','Зелье свободы действий','Славная утренняя роса']
export const enchants=['Ториевый шип установлен на основной щит','Стальная цепь установлена на меч','Чары для нагрудника: поглощение','Чары для обуви: скорость передвижения','Чары для перчаток: ловкость','Чары для ожерелья: отражение','Чары для наручей: отражение']
export const video='https://www.youtube.com/watch?v=yJ69DtNVafg'
export const guide='https://mobalytics.gg/wow-forever/profile/jampanos-lz7ohi/classes/paladin-aoe-farming'
export type Run={date:string,location:string,minutes:number,loot:number,cost:number,note:string,created:number,build?:number,apl?:number,mana?:number}
export type Data=Record<string,boolean|number|Run|null>
export type Change=(d:Data)=>void
export type Props={d:Data,update:Change}
export const gold=(n:number)=>n.toLocaleString('ru-RU',{maximumFractionDigits:4})
export const sum=(list:number[])=>list.reduce((a,b)=>a+b,0)
export const quote=(d:Data,i:Item)=>Number(d['p-'+i.key]??i.price??0)
export const cost=(d:Data,i:Item)=>d[i.key]&&d['free-'+i.key]?0:quote(d,i)
export function possession(key:string,have:boolean,fromList=false):Data{
 const patch:Data={[key]:have}
 if(item(key)?.price!==undefined)patch['free-'+key]=have&&fromList?true:null
 return patch
}
export const setPrice=(key:string,n:number|null):Data=>({['p-'+key]:n,['free-'+key]:null})
// A worn substitute can cover a starter slot without creating a purchase.
export function covered(d:Data,i:Item){
 if(d[i.key])return true
 if(i.key==='blade')return !!(d['worn-reaver']||d.reaver)
 if(i.key==='shield')return !!(d['worn-crest']||d.crest)
 if(i.key==='silver'&& (d.demon||d['worn-demon']===item('demon').icon))return true
 if(i.key==='spike')return !!d.ench0
 if(i.key==='chain')return !!d.ench1
 return d['worn-'+(i.key==='silver'?'demon':i.key)]===i.icon
}
export function totals(d:Data){
 const budget=d.small?50:100
 const chest=d.small?'silver':'demon'
 const shop=gear.filter(i=>i.key==='spare'?!d.noSpare:i.key==='second'?!d.noSpare&&d.extra:i.key!==(d.small?'demon':'silver'))
 const paid=all.filter(i=>d[i.key]&&i.price!==undefined&&cost(d,i)>0)
 const fee=Number(d.fee||0)
 const spent=sum(paid.map(i=>cost(d,i)))+fee
 const need=sum(shop.filter(i=>!covered(d,i)).map(i=>cost(d,i)))
 const plan=spent+need
 const remaining=Math.round((budget-plan)*10000)/10000
 const outside=paid.filter(i=>!shop.includes(i))
 const goals=[...shop,...drops]
 const done=goals.filter(i=>covered(d,i)).length
 const runs=Object.entries(d).filter(([k,v])=>k.startsWith('run-')&&!!v).map(([id,v])=>({id,...(v as Run)})).sort((a,b)=>b.date.localeCompare(a.date)||b.created-a.created)
 const net=sum(runs.map(r=>r.loot-r.cost)), minutes=sum(runs.map(r=>r.minutes))
 return {budget,chest,shop,spent,need,plan,remaining,outside,goals,done,runs,net,minutes,fee}
}
