import {nodes,points,same,target,universal,damageBuild,type Build} from './talent-data'
import type {Data} from './game'

export const roles=['Соло','Танк в группе','Боец в группе'] as const
export const thresholds=[30,35,40,45,50,55,60]
export const buildId=(a:Build)=>same(a,target)?1:same(a,universal)?2:same(a,damageBuild)?4:3
export function profileFor(a:Build){
 const id=buildId(a)
 const rank=(spell:number)=>a[nodes.find(t=>t.spell===spell)!.index]
 return {
  id,name:['','Из видео','Универсал','Моя сборка','Урон со щитом'][id],ranks:points(a).join('/'),
  reserve:id===4?35:id===1?50:45,swift:!!rank(1310994),shield:!!rank(20925),
  favor:!!rank(20216),templar:!!rank(1311015),vow:!!rank(1328544)
 }
}
export type Profile=ReturnType<typeof profileFor>
export const rotationLinks=['','#talents/rotation-video','#talents/rotation','#talents/rotation-mine','#talents/rotation-damage']
// Preserve the original storage keys for the universal profile.
const prefix=(id:number)=>id===1?'apl-video-':id===3?'apl-mine-':id===4?'apl-damage-':'apl-'
export function savedRotation(d:Data,id:number){
 const role=d[prefix(id)+'role'],mana=d[prefix(id)+'reserve']
 if(id===4&&role!==0)return null
 return typeof role==='number'&&roles[role]&&typeof mana==='number'&&thresholds.includes(mana)?{role,mana}:null
}
export const saveRotation=(id:number,role:number,mana:number):Data=>({
 [prefix(id)+'role']:role,[prefix(id)+'reserve']:mana,'apl-last':id
})
export const limits=(mana:number)=>({ground:mana+10,shield:mana+7,damage:mana+25,wisdom:mana+10,empty:mana+18})
export const fileName=(role:number,mana:number,p:Profile)=>'WoW-Forever-'+(p.id===3?'custom-':'')+p.ranks.replaceAll('/','-')+'-'+['solo','tank','group'][role]+'-'+mana+'.txt'

export const damageLimits=(mana:number)=>({
 ground:mana,judge:mana+10,shield:mana+20,extra:mana+25
})
// A dying selected mob should not veto the floor effect on a large pack.
function damageRotation(mana:number,p:Profile){
 const cost=damageLimits(mana)
 return `# WoW Forever | Паладин 60 | ${p.name} ${p.ranks} | Соло
# Одноручка и щит. Включи Work out of combat для ауры и неистовства.
# Начни бой вручную. Перед большим сбором заранее включи «Печать Света».
# Печать остаётся до конца боя. Прямое лечение, зелья и большие защитные умения вручную.
# Освящение от ${cost.ground}% на 3+ целях. Две цели от ${cost.extra}%. Остановись перед заливкой.

actions+=call_action_list,name=main,if=!player.is_mounted

actions.main=righteous_fury,if=!player.in_combat&!buff.righteous_fury.up
actions.main+=retribution_aura,if=!player.in_combat&!buff.retribution_aura.up
actions.main+=seal_of_light,if=player.in_combat&!buff.seal_of_light.up
actions.main+=call_action_list,name=fight,if=player.in_combat&!(target.incapacitated|target.feared|target.rooted)

actions.fight=variable,name=pack,value=active_enemies.player.8>=3
actions.fight+=variable,name=durable,value=target.boss|target.time_to_die>10
actions.fight+=hammer_of_justice,if=target.is_casting_interruptible&!target.boss&target.distance<=10
actions.fight+=holy_strike,if=target.distance<=5
actions.fight+=holy_shield,if=!buff.holy_shield.up&active_enemies.player.8>=1&player.health.pct<45&mana.pct>=20

# При четырёх и более врагах не оглядываемся на время жизни одной цели.
actions.fight+=consecration,if=variable.pack&!player.moving&mana.pct>=${cost.ground}&(active_enemies.player.8>=4|target.boss|target.time_to_die>4)
actions.fight+=holy_shield,if=!buff.holy_shield.up&!player.moving&active_enemies.player.8>=1&mana.pct>=${cost.shield}&(variable.pack|target.boss)
actions.fight+=judgement,if=buff.seal_of_light.up&!player.moving&target.distance<=5&variable.durable&mana.pct>=${cost.judge}&!debuff.judgement_of_light.any.up&!debuff.judgement_of_wisdom.any.up

# На остатках пака бережём ману. Никакой автоматической смены печати.
actions.fight+=consecration,if=active_enemies.player.8=2&!player.moving&mana.pct>=${cost.extra}&target.time_to_die>8
actions.fight+=exorcism,if=active_enemies.player.8=1&target.distance<=5&!player.moving&mana.pct>=${cost.extra}&target.time_to_die>4&(target.creature_type.undead|target.creature_type.demon)
actions.fight+=hammer_of_wrath,if=active_enemies.player.8=1&!player.moving&mana.pct>=${cost.extra}&target.health.pct<=20&target.time_to_die>3
actions.fight+=attack,if=target.distance<=5
`
}

// Keep the exported file, displayed thresholds and clipboard text in sync.
export function rotation(role:number,mana:number,p:Profile){
 if(p.id===4&&role===0)return damageRotation(mana,p)
 const tank=role===1,solo=role===0
 const cost=limits(mana),video=p.id===1
 const shieldUnderPressure=p.shield?`
actions.fight+=variable,name=pressure,value=variable.pack|target.boss|(active_enemies.player.8>=2&player.health.pct<65)
actions.fight+=holy_shield,if=!buff.holy_shield.up&active_enemies.player.8>=1&variable.pressure&player.health.pct<60&mana.pct>18`:''
 const shield=p.shield?`
actions.fight+=holy_shield,if=!buff.holy_shield.up&!player.moving&active_enemies.player.8>=1&variable.pressure&mana.pct>=${cost.shield}&(target.boss|target.time_to_die>6)`:''
 const favor=p.favor?`actions.recovery=divine_favor,if=!buff.divine_favor.up&mana.pct>22
actions.recovery+=`:'actions.recovery='
 const swift=p.swift?`
actions.seals+=swift_judgement,if=variable.apply_seal`:''
 const aura=role===2?'# Выключи «Праведное неистовство» вручную. Не используй «Печать ярости».':
 `actions.main+=righteous_fury,if=!player.in_combat&!buff.righteous_fury.up
${solo?'actions.main+=retribution_aura,if=!player.in_combat&!buff.retribution_aura.up':'# Выбери ауру по составу группы.'}`
 const seals=tank?
 `# ${p.swift?'Оба правосудия':'Правосудие'} вручную для перехвата врагов.
actions.fight+=seal_of_fury,if=!buff.seal_of_fury.up&target.distance<=10`:
 `# Если вручную выбрана «Печать ярости», не расходуем её правосудие.
actions.fight+=call_action_list,name=seals,if=!buff.seal_of_fury.up&target.distance<=10`
 const judge=tank?'':
 `
# Оставляем текущую печать до истечения, пока нет причины для смены.
actions.seals=variable,name=long_fight,value=target.boss|target.time_to_die>10
actions.seals+=variable,name=sealed,value=buff.seal_of_light.up|buff.seal_of_wisdom.up|buff.seal_of_righteousness.up
actions.seals+=variable,name=need_light,value=player.health.pct<60|(variable.pack&player.health.pct<70)${video?'|(active_enemies.player.8>=2&buff.seal_of_wisdom.up)':''}
actions.seals+=variable,name=healthy,value=player.health.pct>=80&(!variable.pack|player.health.pct>=90)
actions.seals+=variable,name=need_mana,value=action.seal_of_wisdom.enabled&${video?'active_enemies.player.8=1&':''}variable.long_fight&!player.moving&variable.healthy&(mana.pct<${cost.wisdom}|(!variable.sealed&mana.pct<${cost.empty}))
actions.seals+=seal_of_light,if=variable.need_light&!buff.seal_of_light.up&(variable.long_fight|variable.pack|player.health.pct<40)
actions.seals+=seal_of_wisdom,if=variable.need_mana&!buff.seal_of_wisdom.up
actions.seals+=seal_of_light,if=!variable.sealed&!variable.need_mana&!player.moving&(variable.long_fight|(variable.pack&target.time_to_die>6))&mana.pct>20

# Не обновлять действующий эффект правосудия.
actions.seals+=variable,name=apply_wisdom,value=buff.seal_of_wisdom.up&!variable.need_light&!debuff.judgement_of_wisdom.any.up
actions.seals+=variable,name=apply_light,value=buff.seal_of_light.up&!variable.need_mana&!debuff.judgement_of_light.any.up&(player.health.pct<75|variable.pack)
actions.seals+=variable,name=apply_seal,value=variable.long_fight&!player.moving&(variable.apply_wisdom|variable.apply_light)${swift}
actions.seals+=judgement,if=variable.apply_seal&((variable.apply_wisdom&mana.pct>20)|(variable.apply_light&mana.pct>${mana}))
`
 return `# WoW Forever | Паладин 60 | ${p.name} ${p.ranks} | ${roles[role]}
# Для работы вне боя включи Work out of combat.
# Порог экономии ${mana}%. Новое «Освящение» от ${cost.ground}% маны.
# Одноручка и щит. Начало боя, выбор благословения, очищение и большие защитные умения вручную.
# Включи применение лечения на себя. Перед боем проверь усиления.

actions+=call_action_list,name=main,if=!player.is_mounted

actions.main=variable,name=pack,value=active_enemies.player.8>=3
actions.main+=variable,name=free_target,value=!(target.incapacitated|target.feared|target.rooted)
actions.main+=variable,name=covered,value=buff.divine_shield.up${p.templar?'|buff.templars_bulwark.up':''}
actions.main+=call_action_list,name=recovery,if=(variable.covered${p.favor?'|buff.divine_favor.up':''})&!player.moving&player.health.pct<55
actions.main+=flash_of_light,if=player.in_combat&!player.moving&player.health.pct<30&!variable.pack
actions.main+=hammer_of_justice,if=player.in_combat&variable.free_target&target.is_casting_interruptible&!target.boss&target.distance<=10

# Не расходовать ману на обновление коротких печатей вне боя.
${aura}
actions.main+=call_action_list,name=fight,if=player.in_combat&variable.free_target

${favor}holy_light,if=mana.pct>20
actions.recovery+=flash_of_light

# Удар в ближнем бою, затем защита и печати.
actions.fight=holy_strike,if=target.distance<=5${shieldUnderPressure}
${seals}
actions.fight+=consecration,if=variable.pack&!player.moving&mana.pct>=${cost.ground}&(target.boss|target.time_to_die>6)${shield}
actions.fight+=exorcism,if=active_enemies.player.8=1&target.distance<=5&mana.pct>=${cost.damage}&target.time_to_die>5&(target.creature_type.undead|target.creature_type.demon)
actions.fight+=hammer_of_wrath,if=!player.moving&active_enemies.player.8=1&mana.pct>=${cost.damage}&target.health.pct<=20&target.time_to_die>3
actions.fight+=attack,if=target.distance<=5
${judge}`
}
