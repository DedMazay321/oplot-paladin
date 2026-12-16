// Additional solo rotation for the exact 12/31/8 shield build.
export const bossDefault=40
export const bossLimits=(mana:number)=>({
 wisdom:mana+15,returnMana:mana+35,shield:mana+5,damage:mana+25,extra:mana+30
})

export function bossRotation(mana:number){
 const cost=bossLimits(mana)
 return `# WoW Forever | Паладин 60 | Урон со щитом 12/31/8 | Соло · боссы и паки
# Включи применение лечения на себя. Для ауры и неистовства включи Work out of combat.
# Одноручка и щит. Начни бой вручную. Благословение, очищение и большие защитные умения вручную.
# Освящение по готовности с 1 цели, включая движение. Порог экономии ${mana}% его не ограничивает.
# Свет при здоровье ниже 65% (на 3+ врагах ниже 75%), держать до 82%.
# Мудрость от ${cost.wisdom}% маны и ниже, держать до ${cost.returnMana}%. В остальное время Праведность.

actions+=call_action_list,name=main,if=!player.is_mounted

actions.main=variable,name=pack,value=active_enemies.player.8>=3
actions.main+=variable,name=free_target,value=!(target.incapacitated|target.feared|target.rooted)
actions.main+=variable,name=near,value=active_enemies.player.8>=1|target.distance<=8
actions.main+=variable,name=covered,value=buff.divine_shield.up|buff.templars_bulwark.up

# Экстренное лечение. Большие щиты активируй вручную.
actions.main+=holy_light,if=player.in_combat&variable.covered&!player.moving&player.health.pct<45&mana.pct>32
actions.main+=flash_of_light,if=player.in_combat&!player.moving&((variable.covered&player.health.pct<45)|(!variable.pack&player.health.pct<30))

# Освящение раньше других атак, даже если цель скоро умрёт.
actions.main+=consecration,if=player.in_combat&variable.free_target&variable.near
actions.main+=hammer_of_justice,if=player.in_combat&variable.free_target&target.is_casting_interruptible&!target.boss&target.distance<=10&mana.pct>=20
actions.main+=righteous_fury,if=!player.in_combat&!buff.righteous_fury.up
actions.main+=retribution_aura,if=!player.in_combat&!buff.retribution_aura.up
actions.main+=call_action_list,name=fight,if=player.in_combat&variable.free_target

# Священный удар запускает эффекты Клятвы щита. Не перезаписывай активный Щит небес.
actions.fight=holy_strike,if=target.distance<=5
actions.fight+=holy_shield,if=variable.near&!buff.holy_shield.up&player.health.pct<60&mana.pct>=20
actions.fight+=variable,name=long_fight,value=target.boss|target.time_to_die>10
actions.fight+=variable,name=light,value=player.health.pct<65|(variable.pack&player.health.pct<75)|(buff.seal_of_light.up&player.health.pct<82)
actions.fight+=variable,name=wisdom,value=!variable.light&action.seal_of_wisdom.enabled&(mana.pct<=${cost.wisdom}|(buff.seal_of_wisdom.up&mana.pct<${cost.returnMana}))
actions.fight+=variable,name=damage,value=!variable.light&!variable.wisdom&!buff.seal_of_fury.up

# Ручную Печать ярости не менять и не расходовать её Правосудие.
actions.fight+=call_action_list,name=seals,if=!buff.seal_of_fury.up&target.distance<=8
actions.fight+=holy_shield,if=variable.near&!buff.holy_shield.up&mana.pct>=${cost.shield}&(variable.long_fight|active_enemies.player.8>=2)

# Дополнительный урон только с запасом маны.
actions.fight+=hammer_of_wrath,if=variable.damage&!player.moving&active_enemies.player.8=1&mana.pct>=${cost.damage}&target.health.pct<=20&target.time_to_die>3
actions.fight+=judgement,if=variable.damage&buff.seal_of_righteousness.up&target.distance<=10&mana.pct>=${cost.damage}
actions.fight+=exorcism,if=variable.damage&active_enemies.player.8=1&target.distance<=5&mana.pct>=${cost.extra}&(target.creature_type.undead|target.creature_type.demon)
actions.fight+=attack,if=target.distance<=5

# Сначала здоровье, затем мана, затем урон. Вне боя печати не обновлять.
actions.seals=seal_of_light,if=variable.light&!buff.seal_of_light.up
actions.seals+=seal_of_wisdom,if=variable.wisdom&!buff.seal_of_wisdom.up
actions.seals+=seal_of_righteousness,if=variable.damage&!buff.seal_of_righteousness.up&(variable.long_fight|variable.pack|target.time_to_die>4)

# Не обновлять действующий эффект на цели.
actions.seals+=judgement,if=variable.long_fight&variable.wisdom&buff.seal_of_wisdom.up&!debuff.judgement_of_wisdom.any.up&mana.pct>=20
actions.seals+=judgement,if=variable.long_fight&variable.light&buff.seal_of_light.up&player.health.pct<55&!debuff.judgement_of_light.any.up&!debuff.judgement_of_wisdom.any.up&mana.pct>=${mana}
`
}
