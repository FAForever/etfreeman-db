import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useUnitDataStore } from '@/stores/unitData.js'
import { transportSpeedTooltip } from '@/composables/helpers/transportTooltip'

const table = { 'LAND+TECH1': 0.15, 'LAND+TECH2': 0.3, SUBCOMMANDER: 1, 'LAND+TECH3': 0.6, 'LAND+EXPERIMENTAL': 1, COMMAND: 1, NAVAL: 1, STRUCTURE: 1, 'AIR+TECH1': 0.2 }
const transport = (Transport, categories = []) => ({ Categories: ['AIR', 'TRANSPORTATION', ...categories], Transport })
const T1 = { TransportClass: 10, SlotsSmall: 6, SlotsMedium: 2, SlotsLarge: 1 }
const stinger = { TransportClass: 1, SlotsSmall: 1, SlotsMedium: 1, SlotsLarge: 0 }
const landUnit = { Categories: ['LAND', 'TECH1'] }

const lines = (unit) => [...transportSpeedTooltip(unit)[0].matchAll(/<tr><td>(.*?)<\/td><td><b>(.*?)<\/b><\/td><\/tr>/g)].map(([, name, value]) => `${name}: ${value}`)

describe('transportSpeedTooltip', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    useUnitDataStore().setData({ units: [], transportSpeedReduction: table })
  })

  it('is off for non-transports and when the table is empty', () => {
    expect(transportSpeedTooltip(landUnit)).toBeNull()
    useUnitDataStore().setData({ units: [] })
    expect(transportSpeedTooltip(transport(T1))).toBeNull()
  })

  it('returns text and params', () => {
    const [text, params] = transportSpeedTooltip(transport(T1))
    expect(params).toBe('overlay lineitem-value widest lgfont')
    expect(text.startsWith('<div class="ta-c">Cargo reduces speed</div><table><tr><th>unit type</th><th>slows by</th></tr>')).toBe(true)
  })

  it('shows what the slots allow, in data order, hiding untransportable classes', () => {
    expect(lines(transport(T1))).toEqual(['T1 land: 0.15', 'T2 land: 0.3', 'SACU: 1', 'T3 land: 0.6'])
    expect(lines(transport(stinger))).toEqual(['T1 land: 0.15', 'T2 land: 0.3'])
  })

  it('shows ACU only for transports flagged CANTRANSPORTCOMMANDER', () => {
    expect(lines(transport(T1, ['CANTRANSPORTCOMMANDER']))).toEqual(['T1 land: 0.15', 'T2 land: 0.3', 'SACU: 1', 'T3 land: 0.6', 'ACU: 1'])
  })

  it('without any slot counts shows everything but naval and structure, ACU still needs the category', () => {
    expect(lines(transport({ TransportClass: 10 }))).toEqual(['T1 land: 0.15', 'T2 land: 0.3', 'SACU: 1', 'T3 land: 0.6', 'T4 land: 1', 'air+tech1: 0.2'])
    expect(lines(transport({ TransportClass: 10 }, ['CANTRANSPORTCOMMANDER']))).toEqual(['T1 land: 0.15', 'T2 land: 0.3', 'SACU: 1', 'T3 land: 0.6', 'T4 land: 1', 'ACU: 1', 'air+tech1: 0.2'])
    expect(lines(transport(undefined))).toHaveLength(6)
  })
})
