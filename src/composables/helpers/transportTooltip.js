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

const escapeHtml = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
const row = ([key, value]) => `<tr><td>${escapeHtml(RULES[key]?.[0] ?? key.toLowerCase())}</td><td><b>${escapeHtml(value)}</b></td></tr>`

export const transportSpeedTooltip = (unit) => {
  if (!unit.Categories?.includes('TRANSPORTATION')) return null
  const transport = unit.Transport || {}
  const rows = Object.entries(useUnitDataStore().unitDefaults.transportSpeedReduction)
    .filter(([key]) => canCarry(unit, transport, key))
    .map(row)
  return rows.length ? [`<div class="ta-c">Cargo reduces speed</div><table><tr><th>unit type</th><th>slows by</th></tr>${rows.join('')}</table>`, 'overlay lineitem-value widest lgfont'] : null
}
