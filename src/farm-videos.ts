// Ссылки ведут на главу или начало нужного эпизода в ролике WoW Forever.
export type Clip={id:string,at:number,author:string,topic:string}
const clip=(id:string,at:number,author:string,topic:string):Clip=>({id,at,author,topic})
const mats=(at:number,topic:string)=>clip('jcdgCu_zXzw',at,'AzerBorn',topic)
const mono=(at:number,topic:string)=>clip('SUFI3RXfeDE',at,'The Holo Codex Channel',topic)
const paladin=(at:number,topic:string)=>clip('-4OS3UysvUk',at,'CaptnCanes',topic)
const plague=(at:number,topic:string)=>clip('yEzJNfQ5-8Q',at,'Frostadamus',topic)
const sm=(at:number,topic:string)=>clip('yJ69DtNVafg',at,'Jampanos',topic)

// Порядок подборки с видео не зависит от постоянных номеров мест в журнале.
export const clips:Partial<Record<string,Clip[]>>={
 graveyard:[mono(246,'Путь через Кладбище и первый босс'),clip('qRmSK8tl4RM',835,'Riyani','Где Орде продавать добычу после захода')],
 library:[mono(364,'Двор, псы и залы Библиотеки'),mono(442,'Чародей Доан и Алый ключ')],
 ravenhill:[clip('2dnQaBtVcNE',147,'Ryan Geldun','Бой с группой зомби · в ролике играет жрец'),clip('2dnQaBtVcNE',35,'Ryan Geldun','Почему в катакомбах уходит мана')],
 badlands:[paladin(155,'Паладин · каменные элементали'),mats(497,'Три района для добычи первородной земли')],
 winterfall:[clip('_WXVE0mPN6k',136,'Praeturian','Деревня, склон и ториевые жилы'),mats(627,'Для чего нужна огненная вода')],
 fungal:[plague(37,'Паладин · расположение двух лагерей'),plague(182,'Что собирать без профессий')],
 noxious:[plague(80,'Паладин · сундуки и цели за рецептом'),plague(97,'Адепты и маги · чего опасаться')],
 toxic:[mats(412,'Субстанция Воды в Оскверненном лесу')],
 turtles:[mats(730,'Черепахи Танариса · добыча и снятие шкур')],
 grubs:[mats(843,'Личинки и ларвальная кислота')],
 spiders:[mats(250,'Два вида пауков и места на карте Силитуса')],
 plume:[mats(592,'Где добывать первородный огонь в кратере')],
 weeping:[clip('XVvcHgYqo2M',423,'Frostadamus','Паладин · непрерывная запись сбора группы'),clip('XVvcHgYqo2M',113,'Frostadamus','Почему с мелких слизней нет добычи')],
 pirates:[paladin(230,'Паладин · как собирать бегущих пиратов')],
 hearthglen:[clip('az9EPB0A42k',0,'Azeroth Autopsy','Обзор фарма паладином · Дольный Очаг и горное дело')],
 jadefire:[mats(370,'Сатиры, ткань Скверны и демонические руны')],
 zulmashar:[mats(677,'Тролли на севере и мощные амулеты')],
 twilight:[mats(332,'Лагеря культа и сумеречные тексты')],
 air:[mats(449,'Воздушные элементали на северо-западе')],
 zul:[clip('BUBn8TzRpaI',152,'Recoil Mojo','Обзор подземелья и путь к боссам')],
 armory:[sm(889,'Паладин · Оружейная')],
 cathedral:[sm(1072,'Паладин · Собор')]
}
export const clipTime=({at}:Clip)=>Math.floor(at/60)+':'+String(at%60).padStart(2,'0')
export const clipUrl=({id,at}:Clip)=>'https://www.youtube.com/watch?v='+id+(at?'&t='+at+'s':'')
export const videoOrder=Object.keys(clips)
