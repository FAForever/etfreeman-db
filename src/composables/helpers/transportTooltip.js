import { useUnitDataStore } from '@/stores/unitData.js'

const RULES = {
  'LAND+TECH1': ['T1 land', 'SlotsSmall'],
  'LAND+TECH2': ['T2 land', 'SlotsMedium'],
  'LAND+TECH3': ['T3 land', 'SlotsLarge'],
  SUBCOMMANDER: ['SACU', 'SlotsLarge'],
  COMMAND: ['ACU', 'CANTRANSPORTCOMMANDER'],
  'LAND+EXPERIMENTAL': ['T4 land'],
  NAVAL: ['Naval'],
  STRUCTURE: ['Structure'],
}
const SLOTS = ['SlotsSmall', 'SlotsMedium', 'SlotsLarge']

const canCarry = (unit, transport, key) => {
  if (key === 'NAVAL' || key === 'STRUCTURE') return false
  const requirement = RULES[key]?.[1]
  if (requirement && unit.Categories.includes(requirement)) return true
  if (!SLOTS.some(slot => slot in transport)) return !requirement || SLOTS.includes(requirement)
  return !!requirement && transport[requirement] > 0
}

export const transportSpeedTooltip = (unit) => {
  if (!unit.Categories?.includes('TRANSPORTATION')) return null
  const transport = unit.Transport || {}
  const lines = Object.entries(useUnitDataStore().unitDefaults.transportSpeedReduction)
    .filter(([key]) => canCarry(unit, transport, key))
    .map(([key, value]) => `${RULES[key]?.[0] ?? key.toLowerCase()}: ${value}`)
  return lines.length ? [`Each carried unit reduces the transport's speed by:\n${lines.join('\n')}`, 'overlay lineitem-value widest'] : null
}
