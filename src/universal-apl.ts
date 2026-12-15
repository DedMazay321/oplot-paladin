export const roles=['Соло','Танк в группе','Боец в группе'] as const
export const defaultReserve=45
export const fileName=(role:number,mana:number)=>'WoW-Forever-13-31-7-'+['solo','tank','group'][role]+'-'+mana+'.txt'

// Keep the exported file, displayed thresholds and clipboard text in sync.
export function rotation(role:number,mana:number){
 const tank=role===1,solo=role===0
 const aura=role===2?'# Выключи «Праведное неистовство» вручную. Не используй «Печать ярости».':
 `actions.main+=righteous_fury,if=!player.in_combat&!buff.righteous_fury.up
${solo?'actions.main+=retribution_aura,if=!player.in_combat&!buff.retribution_aura.up':'# Выбери ауру по составу группы.'}`
 const seals=tank?
 `# Перехват через оба правосудия вручную. Держи цель под контролем.
actions.fight+=seal_of_fury,if=!buff.seal_of_fury.up&target.distance<=10`:
 `# Если вручную выбрана «Печать ярости», не расходуем её правосудие.
actions.fight+=call_action_list,name=seals,if=!buff.seal_of_fury.up&target.distance<=10`
 const judge=tank?'':
 `
# Оставляем текущую печать до истечения, пока нет причины для смены.
actions.seals=variable,name=long_fight,value=target.boss|target.time_to_die>10
actions.seals+=variable,name=sealed,value=buff.seal_of_light.up|buff.seal_of_wisdom.up|buff.seal_of_righteousness.up
actions.seals+=variable,name=need_light,value=player.health.pct<60|(variable.pack&player.health.pct<70)
actions.seals+=variable,name=healthy,value=player.health.pct>=80&(!variable.pack|player.health.pct>=90)
actions.seals+=variable,name=need_mana,value=action.seal_of_wisdom.enabled&variable.long_fight&!player.moving&variable.healthy&(mana.pct<${mana+10}|(!variable.sealed&mana.pct<${mana+18}))
actions.seals+=seal_of_light,if=variable.need_light&!buff.seal_of_light.up&(variable.long_fight|variable.pack|player.health.pct<40)
actions.seals+=seal_of_wisdom,if=variable.need_mana&!buff.seal_of_wisdom.up
actions.seals+=seal_of_light,if=!variable.sealed&!variable.need_mana&!player.moving&(variable.long_fight|(variable.pack&target.time_to_die>6))&mana.pct>20

# Второе правосудие с отдельным восстановлением. Не обновлять действующий эффект.
actions.seals+=variable,name=apply_wisdom,value=buff.seal_of_wisdom.up&!variable.need_light&!debuff.judgement_of_wisdom.any.up
actions.seals+=variable,name=apply_light,value=buff.seal_of_light.up&!variable.need_mana&!debuff.judgement_of_light.any.up&(player.health.pct<75|variable.pack)
actions.seals+=variable,name=apply_seal,value=variable.long_fight&!player.moving&(variable.apply_wisdom|variable.apply_light)
actions.seals+=swift_judgement,if=variable.apply_seal
actions.seals+=judgement,if=variable.apply_seal&((variable.apply_wisdom&mana.pct>20)|(variable.apply_light&mana.pct>${mana}))
`
 return `# WoW Forever | Паладин 60 | Универсал 13/31/7 | ${roles[role]}
# Для работы вне боя включи Work out of combat.
# Порог экономии ${mana}%. Новое «Освящение» от ${mana+10}% маны.
# Одноручка и щит. Начало боя, выбор благословения, очищение и большие защитные умения вручную.
# Включи применение лечения на себя. Перед боем проверь усиления.

actions+=call_action_list,name=main,if=!player.is_mounted

actions.main=variable,name=pack,value=active_enemies.player.8>=3
actions.main+=variable,name=free_target,value=!(target.incapacitated|target.feared|target.rooted)
actions.main+=variable,name=covered,value=buff.divine_shield.up|buff.templars_bulwark.up
actions.main+=call_action_list,name=recovery,if=(variable.covered|buff.divine_favor.up)&!player.moving&player.health.pct<55
actions.main+=flash_of_light,if=player.in_combat&!player.moving&player.health.pct<30&!variable.pack
actions.main+=hammer_of_justice,if=player.in_combat&variable.free_target&target.is_casting_interruptible&!target.boss&target.distance<=10

# Не расходовать ману на обновление коротких печатей вне боя.
${aura}
actions.main+=call_action_list,name=fight,if=player.in_combat&variable.free_target

actions.recovery=divine_favor,if=!buff.divine_favor.up&mana.pct>22
actions.recovery+=holy_light,if=mana.pct>20
actions.recovery+=flash_of_light

# Сначала удар для «Клятвы щита». Не тратить ману на добивание почти мёртвой цели.
actions.fight=holy_strike,if=target.distance<=5
actions.fight+=variable,name=pressure,value=variable.pack|target.boss|(active_enemies.player.8>=2&player.health.pct<65)
actions.fight+=holy_shield,if=!buff.holy_shield.up&active_enemies.player.8>=1&variable.pressure&player.health.pct<60&mana.pct>18
${seals}
actions.fight+=consecration,if=variable.pack&!player.moving&mana.pct>=${mana+10}&(target.boss|target.time_to_die>6)
actions.fight+=holy_shield,if=!buff.holy_shield.up&!player.moving&active_enemies.player.8>=1&variable.pressure&mana.pct>=${mana+7}&(target.boss|target.time_to_die>6)
actions.fight+=exorcism,if=active_enemies.player.8=1&target.distance<=5&mana.pct>=${mana+25}&target.time_to_die>5&(target.creature_type.undead|target.creature_type.demon)
actions.fight+=hammer_of_wrath,if=!player.moving&active_enemies.player.8=1&mana.pct>=${mana+25}&target.health.pct<=20&target.time_to_die>3
actions.fight+=attack,if=target.distance<=5
${judge}`
}
