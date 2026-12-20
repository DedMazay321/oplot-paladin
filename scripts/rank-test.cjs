const assert=require('node:assert/strict')
module.exports=function testRuns(data){
 const {ranking,rankDefaults,income,exportRanking,exportRuns,copyOf,backup,clearTimer,logName,farmBySlug}=data
 const now=new Date(2026,0,4,0,35)
 const row={created:1,location:logName(farmBySlug('skin-gorillas')),build:4,note:'Личная заметка',date:'2026-01-04',minutes:10,loot:15.10,cost:5.10}
 const other={...row,location:'Оружейная',minutes:30,loot:9,cost:1}
 const logs=[{...row,ore:true},{...row,created:2,minutes:50,loot:8,cost:4,build:1,date:'2025-12-29'},other,{...other,location:'Оружейная и Собор',cost:10,date:'2025-12-28'}]
 const calc=(o={},list=logs)=>ranking(list,{...rankDefaults,...o},now)
 assert.deepEqual(calc({},[]).rows,[])
 assert.equal(calc().rows[0].name,other.location)
 assert.equal(calc().rows[1].rate,14)
 assert.equal(calc().rows[2].rate,-2)
 assert.equal(calc().total.rate,10.5)
 assert.equal(data.allRuns(logs,row.location).rate,14)
 assert.equal(data.allRuns([{...row,minutes:60,loot:0.0001,cost:0}],row.location).rate,0.0001)
 assert.equal(calc({group:'hide'},[{...row,cost:1,loot:1.001,minutes:60}]).total.net,0.001)
 assert.equal(calc({group:'hide'}).total.minutes,60)
 assert.equal(calc({group:'duo'}).total.rate,60)
 assert.equal(calc({group:'plain'}).total.minutes,110)
 assert.equal(calc({group:'dungeon'}).total.count,2)
 assert.equal(calc({group:'world'}).total.count,2)
 assert.equal(calc({group:'mine'}).total.count,0)
 assert.equal(calc({term:'ун горо'}).total.net,14)
 assert.equal(calc({build:1}).total.count,1)
 assert.equal(calc({min:2}).rows.length,1)
 assert.equal(calc({min:3}).rows.length,0)
 assert.equal(calc({days:7}).total.count,3)
 assert.equal(calc({days:30},[{...row,date:'2026-01-05'}]).total.count,0)
 assert.equal(calc({},[{...row,minutes:0}]).total.count,0)
 assert.equal(calc({},[{...row,cost:0.11,loot:0.11}]).total.net,0)
 assert.equal(income([{minutes:30,cost:0.1,loot:0.3},{minutes:30,cost:0.2,loot:0}]).rate,0)
 assert.equal(calc({},logs.slice(1)).total.count,3)
 const first=calc({},[{...other,loot:99},...logs.slice(0,2)]).rows[0]
 assert.equal(first.rate,196)
 assert(!exportRanking(calc().rows).includes(row.note))
 assert.equal(exportRanking(calc({group:'duo'}).rows).split('\r\n').length,2)
 assert(exportRuns(logs).includes('"Да"'))
 assert.equal(clearTimer.timerOre,null)
 const saved=backup.parse(JSON.parse(copyOf({'run-duo':logs[0],timerOre:true}))).data
 assert.deepEqual(saved['run-duo'],logs[0])
 assert.equal(saved.timerOre,true)
 assert.throws(()=>backup.parse(JSON.parse(copyOf({'run-duo':{...row,ore:'да'}}))))
 console.log('Рейтинг — взвешенная прибыль, период, профессии, сборки, резервная копия и CSV')
}
