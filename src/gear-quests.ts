// Награды за общие задания и за версии для Орды. Для комплектов 0,5 есть несколько классовых вариантов.
const questForItem:Record<number,number> = {"10418":3321,"10455":3373,"11904":3962,"11962":4201,"12544":4004,"12545":4004,"12895":5166,"12903":5167,"13209":5213,"13958":4903,"13959":4903,"13963":4903,"13965":4974,"13966":4974,"13968":4974,"15411":5944,"15421":5944,"15805":5384,"15806":5384,"15855":5942,"16058":5944,"17705":7064,"17774":7067,"18421":7877,"18466":7499,"18467":7502,"18468":7500,"18469":7504,"18470":7506,"18471":7505,"18472":7501,"18473":7503,"18491":7489,"19106":8272,"19107":8272,"19108":8272,"19288":7907,"19289":7929,"19812":5213,"20037":8253,"20133":8258,"20134":8258,"20521":8425,"22149":8949,"22150":8949,"22272":9053,"227935":84332,"260212":91611,"260216":92065,"260217":92065,"270124":7489,"270125":7489,"275736":93848,"275738":99670,"275833":95316,"279833":95483,"279910":95926}
const path:Record<number,string> = {
 "3321": "3321/did-you-lose-this",
 "3373": "3373/the-essence-of-eranikus",
 "3962": "3962/its-dangerous-to-go-alone",
 "4004": "4004/the-princess-saved",
 "4201": "4201/the-love-potion",
 "4903": "4903/warlords-command",
 "4974": "4974/for-the-horde",
 "5166": "5166/breastplate-of-the-chromatic-flight",
 "5167": "5167/legplates-of-the-chromatic-defier",
 "5213": "5213/the-active-agent",
 "5384": "5384/kirtonos-the-herald",
 "5942": "5942/hidden-treasures",
 "5944": "5944/in-dreams",
 "7064": "7064/corruption-of-earth-and-seed",
 "7067": "7067/the-pariahs-instructions",
 "7489": "7489/lethtendriss-web",
 "7499": "7499/codex-of-defense",
 "7500": "7500/the-arcanists-cookbook",
 "7501": "7501/the-light-and-how-to-swing-it",
 "7502": "7502/harnessing-shadows",
 "7503": "7503/the-greatest-race-of-hunters",
 "7504": "7504/holy-bologna-what-the-light-wont-tell-you",
 "7505": "7505/frost-shock-and-you",
 "7506": "7506/the-emerald-dream",
 "7877": "7877/the-treasure-of-the-shendralar",
 "7907": "7907/darkmoon-beast-deck",
 "7929": "7929/darkmoon-elementals-deck",
 "8253": "8253/destroy-morphaz",
 "8258": "8258/the-darkreaver-menace",
 "8272": "8272/hero-of-the-frostwolf",
 "8425": "8425/voodoo-feathers",
 "8949": "8949/falrins-vendetta",
 "9053": "9053/a-better-ingredient",
 "84332": "84332/a-thanes-gratitude",
 "91611": "91611/deadliest-catch",
 "92065": "92065/blackmaw-reclamation",
 "93848": "93848/work-well-done",
 "95316": "95316/the-experimental-method",
 "95483": "95483/thrall-needs-to-know",
 "95926": "95926/the-dark-crystal",
 "99670": "99670/return-to-jereman"
}
const fair:Record<number,string> = {"19426":"https://www.foreverwiki.net/w/1200_Tickets_-_Orb_of_the_Darkmoon/","19491":"https://utils.im/en/wowforever/quests/7981"}
export function questLink(id:number,source:string){
 if(source.includes('Моквар'))return 'https://everlookdb.com/ru/npc/230317/mokvar'
 const q=questForItem[id]
 return q?'https://everlookdb.com/ru/quest/'+path[q]:fair[id]
}
