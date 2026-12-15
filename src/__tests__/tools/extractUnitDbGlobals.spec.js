import { describe, it, expect } from 'vitest'
import { extractUnitDbGlobals } from '../../../tools/generator/parser.js'

describe('extractUnitDbGlobals', () => {
  it('returns an empty object when no file carries an annotation', () => {
    expect(extractUnitDbGlobals({ versionContent: '-- UnitDatabaseData: see the guide\nlocal x = 1\n' })).toEqual({})
  })

  it('collects every annotation line of every file', () => {
    expect(extractUnitDbGlobals({
      shieldContent: 'local overspill = 0.15\n',
      unitContent: '-- UnitDatabaseData: {"transportSpeedReduction": {"TECH1": 0.15}}\r\n',
      blueprintsUnitsContent: '-- UnitDatabaseData: {"transportMinSpeedMult": 0.3}\n-- UnitDatabaseData: {"transportSpeedCap": 0.7}\n',
    })).toEqual({
      transportSpeedReduction: { TECH1: 0.15 },
      transportMinSpeedMult: 0.3,
      transportSpeedCap: 0.7,
    })
  })

  it('accepts an indented annotation line', () => {
    expect(extractUnitDbGlobals({ blueprintsUnitsContent: '    -- UnitDatabaseData: {"a": 1}\r\n' })).toEqual({ a: 1 })
  })

  it('fails on invalid JSON, naming the file', () => {
    expect(() => extractUnitDbGlobals({ unitContent: '-- UnitDatabaseData: {"a": }\n' })).toThrow('in unit.lua: invalid JSON')
  })

  it('fails on a key defined by two annotations', () => {
    expect(() => extractUnitDbGlobals({ unitContent: '-- UnitDatabaseData: {"a": 1}\n-- UnitDatabaseData: {"a": 2}\n' })).toThrow('duplicate key "a" in unit.lua')
  })
})
