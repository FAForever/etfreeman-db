import luaparse from 'luaparse';
import WHITELIST from './whitelist.js';

export function parseBlueprint(content) {
  const ast = luaparse.parse(content, { comments: false, scope: true });

  const callStatement = ast.body[0];
  if (callStatement.type !== 'CallStatement') {
    throw new Error('Expected CallStatement');
  }

  const callExpr = callStatement.expression;
  if (callExpr.type !== 'TableCallExpression') {
    throw new Error('Expected TableCallExpression');
  }

  return astToObject(callExpr.arguments);
}

export function parseVersion(content) {
  const ast = luaparse.parse(content, { comments: false });

  for (const node of ast.body) {
    if (node.type === 'LocalStatement') {
      const versionVar = node.variables.find(v => v.name === 'Version');
      if (versionVar) {
        const idx = node.variables.indexOf(versionVar);
        const initValue = node.init[idx];
        if (initValue.type === 'StringLiteral') {
          return { version: parseString(initValue.raw) };
        }
        if (initValue.type === 'NumericLiteral') {
          return { version: String(initValue.value) };
        }
      }
    }
  }

  throw new Error('Could not parse version');
}

export function parseProjectile(content) {
  try {
    const ast = luaparse.parse(content, { comments: false, scope: true });

    if (!ast || !ast.body || ast.body.length === 0) {
      return null;
    }

    const callStatement = ast.body[0];
    if (callStatement.type !== 'CallStatement') {
      return null;
    }

    const callExpr = callStatement.expression;
    if (callExpr.type !== 'TableCallExpression') {
      return null;
    }

    const projectile = astToObject(callExpr.arguments);
    if (!projectile) return null;

    const projectileData = {}

    // Extract Fragments and FragmentId from Physics
    if (projectile.Physics) {
      if (projectile.Physics.Fragments !== undefined) {
        projectileData.fragments = projectile.Physics.Fragments
      }
      if (projectile.Physics.FragmentId !== undefined) {
        const match = projectile.Physics.FragmentId.match(/([^/]+)_proj\.bp$/i)
        if (match) {
          projectileData.fragmentId = match[1].toLowerCase()
        }
      }
    }

    // Extract Health if present
    const health = projectile.Defense?.Health
    if (health > 0) {
      projectileData.Health = health
    }

    if (projectile.Categories?.length) {
      projectileData.Categories = projectile.Categories
    }

    // Extract cost data if any cost exists
    const eco = projectile.Economy || {}
    if (eco.BuildCostMass > 0 || eco.BuildCostEnergy > 0 || eco.BuildTime > 0) {
      projectileData.Description = projectile.Description
      projectileData.BuildCostEnergy = eco.BuildCostEnergy
      projectileData.BuildCostMass = eco.BuildCostMass
      projectileData.BuildTime = eco.BuildTime
    }

    return Object.keys(projectileData).length > 0 ? projectileData : null
  } catch (error) {
    console.error(error)
    return null
  }
}

export function parseProjectileScript(content) {
  const childCountMatch = content.match(/ChildCount\s*=\s*(\d+)/)
  const splitType = /OnEnterWater[\s\S]*?OnSplit/.test(content) ? 'onWater'
    : /CLOATacticalMissileProjectile/.test(content) ? 'onDeath'
    : null

  const isAntiMissileFlare = /ClassProjectile\s*\(\s*AIMFlareProjectile\s*\)/.test(content)

  const childProjMatch = content.match(/ChildProjectileBlueprint\s*=\s*['"]([^'"]*?)['"]/)
  const childProjectileId = childProjMatch?.[1].match(/([^/]+)_proj\.bp$/i)?.[1].toLowerCase() || null

  if (!childCountMatch && !splitType && !isAntiMissileFlare && !childProjectileId) return null

  return {
    childCount: childCountMatch ? parseInt(childCountMatch[1]) : null,
    splitType, isAntiMissileFlare, childProjectileId
  }
}

function astToObject(node) {
  if (!node) return null;

  switch (node.type) {
    case 'TableConstructorExpression':
      return parseTable(node);

    case 'NumericLiteral':
      return node.value;

    case 'StringLiteral':
      return parseString(node.raw);

    case 'BooleanLiteral':
      return node.value;

    case 'NilLiteral':
      return null;

    case 'BinaryExpression':
      return evaluateBinary(node);

    case 'UnaryExpression': {
      const arg = astToObject(node.argument);
      return node.operator === '-' ? -arg : arg;
    }

    case 'TableCallExpression':
    case 'CallExpression':
      if (node.arguments?.type === 'TableConstructorExpression') {
        const obj = parseTable(node.arguments);
        obj._type = node.base.name;
        return obj;
      }
      return null;

    default:
      return null;
  }
}

function parseTable(tableNode) {
  const fields = tableNode.fields;

  const isArray = fields.every(f => f.type === 'TableValue');

  if (isArray) {
    return fields.map(f => astToObject(f.value));
  } else {
    const obj = {};
    for (const field of fields) {
      if (field.type === 'TableKeyString') {
        obj[field.key.name] = astToObject(field.value);
      } else if (field.type === 'TableKey') {
        const key = astToObject(field.key);
        obj[key] = astToObject(field.value);
      }
    }
    return obj;
  }
}

function evaluateBinary(node) {
  const left = astToObject(node.left);
  const right = astToObject(node.right);

  switch (node.operator) {
    case '+': return left + right;
    case '-': return left - right;
    case '*': return left * right;
    case '/': return left / right;
    case '%': return left % right;
    case '^': return Math.pow(left, right);
    default: return null;
  }
}

function parseString(raw) {
  if (!raw) return '';
  let str = raw.slice(1, -1).replace(/<LOC[^>]*>/, '');
  str = str.replace(/\\"/g, '"')
           .replace(/\\'/g, "'")
           .replace(/\\\\/g, '\\')
           .replace(/\\n/g, '\n')
           .replace(/\\r/g, '\r')
           .replace(/\\t/g, '\t');
  return str;
}

export function parseShield(content) {
  const overspillMatch = content.match(/SpillOverDmgMod\s*=\s*spec\.ShieldSpillOverDamageMod\s+or\s+([\d.]+)/);
  const rechargeMatch = content.match(/ShieldRechargeTime\s*=\s*spec\.ShieldRechargeTime\s+or\s+([\d.]+)/);

  if (!overspillMatch) throw new Error('Failed to parse ShieldSpillOverDamageMod from shield.lua')
  if (!rechargeMatch) throw new Error('Failed to parse ShieldRechargeTime from shield.lua')

  const overspill = parseFloat(overspillMatch[1])
  const rechargeTime = parseFloat(rechargeMatch[1])

  if (Number.isNaN(overspill)) throw new Error('ShieldSpillOverDamageMod is not a valid number')
  if (Number.isNaN(rechargeTime)) throw new Error('ShieldRechargeTime is not a valid number')

  return {
    shieldDefaultOverspill: overspill,
    shieldDefaultRechargeTime: rechargeTime
  };
}

export function parseVeterancyConstants(blueprintsUnitsContent, defaultComponentsContent) {
  const bpAst = luaparse.parse(blueprintsUnitsContent, { comments: false })

  const bpNode = bpAst.body.find(n =>
    n.type === 'LocalStatement' && n.variables.some(v => v.name === 'TechToVetMultipliers')
  )
  if (!bpNode) throw new Error('Failed to find TechToVetMultipliers in blueprints-units.lua')

  const techToVetMultipliers = astToObject(bpNode.init[0])
  if (!techToVetMultipliers) throw new Error('Failed to parse TechToVetMultipliers table')

  const defAst = luaparse.parse(defaultComponentsContent, { comments: false })

  const defNode = defAst.body.find(n =>
    n.type === 'LocalStatement' && n.variables.some(v => v.name === 'VeterancyRegenBuffs')
  )
  if (!defNode) throw new Error('Failed to find VeterancyRegenBuffs in defaultcomponents.lua')

  const veterancyRegenBuffs = astToObject(defNode.init[0])
  if (!veterancyRegenBuffs) throw new Error('Failed to parse VeterancyRegenBuffs table')

  return { techToVetMultipliers, veterancyRegenBuffs }
}

export function parseOvercharge(content) {
  const match = content.match(/local\s+energyRatio\s*=\s*([\d.]+)/)
  if (!match) throw new Error('Failed to parse energyRatio from overcharge.lua')
  return { overchargeEnergyRatio: parseFloat(match[1]) }
}

const WEAPON_KEYS = new Set(WHITELIST.Weapon.filter(k => typeof k === 'string'))
const LITERAL_TYPES = new Set(['NumericLiteral', 'StringLiteral', 'BooleanLiteral'])
export const UNIT_DB_DATA_LINE = /^[ \t]*--\s*UnitDatabaseData:\s*(\{.*\})\s*$/gm

function parseTopLevelLocals(content) {
  const ast = luaparse.parse(content, { comments: false })
  const locals = {}
  for (const node of ast.body) {
    if (node.type !== 'LocalStatement') continue
    node.variables.forEach((v, i) => {
      if (node.init[i] && LITERAL_TYPES.has(node.init[i].type)) locals[v.name] = astToObject(node.init[i])
    })
  }
  return locals
}

export function parseUnitDbDataLines(content, name = '') {
  return [...content.matchAll(UNIT_DB_DATA_LINE)].map(([, json]) => {
    try {
      return JSON.parse(json)
    } catch (e) {
      throw new Error(`UnitDatabaseData${name ? ` in ${name}` : ''}: invalid JSON: ${e.message}`)
    }
  })
}

export function extractUnitDbData(content, getFileContent) {
  const fail = (msg) => { throw new Error(`UnitDatabaseData: ${msg}`) }
  const [data, ...extra] = parseUnitDbDataLines(content)
  if (!data) return null
  if (extra.length) fail('more than one annotation line')

  const { files, tooltip, ...bpKeys } = data
  const result = { ...bpKeys }

  for (const key of Object.keys(result)) {
    const base = key.endsWith('Ticks') ? key.slice(0, -5) : key
    if (!WEAPON_KEYS.has(base)) fail(`unknown key "${key}"`)
  }
  if (tooltip !== undefined && typeof tooltip !== 'string') fail('"tooltip" must be a string')

  const sources = [parseTopLevelLocals(content)]
  if (files !== undefined) {
    if (!Array.isArray(files)) fail('"files" must be an array')
    for (const path of files) {
      const id = String(path).match(/([^/]+)_script\.lua$/i)?.[1]?.toLowerCase()
      const fileContent = id ? getFileContent(id) : null
      if (!fileContent) fail(`file not fetched: "${path}"`)
      sources.push(parseTopLevelLocals(fileContent))
    }
  }

  const resolve = (name) => {
    let value
    let count = 0
    for (const locals of sources) {
      if (name in locals) { value = locals[name]; count++ }
    }
    if (!count) fail(`no top-level literal "${name}" in scope`)
    if (count > 1) fail(`"${name}" defined in ${count} in-scope files`)
    return value
  }

  const resolveValue = (value) => {
    if (typeof value !== 'string') return value
    const whole = value.match(/^\$\{(\w+)\}$/)
    if (whole) return resolve(whole[1])
    const out = value.replace(/\$\{(\w+)\}/g, (_, n) => String(resolve(n)))
    if (out.includes('${')) fail(`unresolved placeholder in "${out.slice(0, 60)}"`)
    return out
  }

  for (const key of Object.keys(result)) {
    result[key] = resolveValue(result[key])
    if (!key.endsWith('Ticks')) continue
    const value = result[key]
    if (typeof value !== 'number') fail(`"${key}" must resolve to a number`)
    delete result[key]
    const base = key.slice(0, -5)
    if (base in result) fail(`both "${base}" and "${key}" present`)
    result[base] = value / 10
  }
  if (tooltip !== undefined) result.tooltip = resolveValue(tooltip)

  return result
}

export const CONFIG_FILES = {
  versionContent: 'version.lua',
  shieldContent: 'shield.lua',
  overchargeContent: 'overcharge.lua',
  blueprintsUnitsContent: 'blueprints-units.lua',
  defaultComponentsContent: 'defaultcomponents.lua',
  unitContent: 'unit.lua',
}

export function extractUnitDbGlobals(files) {
  const fail = (msg) => { throw new Error(`UnitDatabaseData: ${msg}`) }
  const globals = {}
  for (const [name, content] of Object.entries(files)) {
    const file = CONFIG_FILES[name]
    for (const data of parseUnitDbDataLines(content, file)) {
      for (const key of Object.keys(data)) {
        if (Object.hasOwn(globals, key)) fail(`duplicate key "${key}" in ${file}`)
      }
      Object.assign(globals, data)
    }
  }
  return globals
}

export function createConfig(files) {
  const { versionContent, shieldContent, overchargeContent, blueprintsUnitsContent, defaultComponentsContent, unitContent } = files
  console.log('\nExtracting constants...')
  return {
    ...parseVersion(versionContent),
    ...parseShield(shieldContent),
    ...parseOvercharge(overchargeContent),
    ...parseVeterancyConstants(blueprintsUnitsContent, defaultComponentsContent),
    ...parseWreckageConstants(unitContent),
    ...extractUnitDbGlobals(files),
  }
}

export function extractOnKilledStunParams(content) {
  try {
    const ast = luaparse.parse(content, { comments: false, scope: true })

    const onKilled = findOnKilledFn(ast)
    if (!onKilled) return null

    const setStunned = findCall(onKilled.body, 'SetStunned')
    if (!setStunned) return null

    const durationArg = setStunned.arguments[0]
    if (!durationArg || durationArg.type !== 'NumericLiteral') return null

    const getEnemies = findCall(onKilled.body, 'GetTrueEnemyUnitsInSphere')
    if (!getEnemies) return null

    const catsArg = getEnemies.arguments[getEnemies.arguments.length - 1]
    const { allowed, disallowed } = flattenCategories(catsArg)
    if (!allowed.length && !disallowed.length) return null

    return { duration: durationArg.value, allowed, disallowed }
  } catch (err) {
    console.warn('extractOnKilledStunParams failed:', err?.message ?? err)
    return null
  }
}

function findOnKilledFn(node) {
  if (!node || typeof node !== 'object') return null
  if (Array.isArray(node)) {
    for (const child of node) {
      const found = findOnKilledFn(child)
      if (found) return found
    }
    return null
  }
  if (node.type === 'TableKeyString' &&
      node.key?.name === 'OnKilled' &&
      node.value?.type === 'FunctionDeclaration') {
    return node.value
  }
  for (const k in node) {
    if (k === 'loc' || k === 'range') continue
    const found = findOnKilledFn(node[k])
    if (found) return found
  }
  return null
}

function findCall(node, name) {
  if (!node || typeof node !== 'object') return null
  if (Array.isArray(node)) {
    for (const child of node) {
      const found = findCall(child, name)
      if (found) return found
    }
    return null
  }
  if (node.type === 'CallExpression') {
    const base = node.base
    if (base?.type === 'Identifier' && base.name === name) return node
    if (base?.type === 'MemberExpression' && base.identifier?.name === name) return node
  }
  for (const k in node) {
    if (k === 'loc' || k === 'range') continue
    const found = findCall(node[k], name)
    if (found) return found
  }
  return null
}

function flattenCategories(node, sign = 1, out = { allowed: [], disallowed: [] }) {
  if (!node) return out
  if (node.type === 'BinaryExpression' && (node.operator === '+' || node.operator === '-')) {
    flattenCategories(node.left, sign, out)
    flattenCategories(node.right, node.operator === '-' ? -sign : sign, out)
  } else if (
    node.type === 'MemberExpression' &&
    node.base?.type === 'Identifier' && node.base.name === 'categories' &&
    node.identifier?.type === 'Identifier'
  ) {
    (sign > 0 ? out.allowed : out.disallowed).push(node.identifier.name)
  }
  return out
}

export function parseWreckageConstants(unitContent) {
  const patterns = {
    TECH1: /tech_category == 'TECH1'[\s\S]*?mass_tech_mult = ([\d.]+)/,
    TECH2: /tech_category == 'TECH2'[\s\S]*?mass_tech_mult = ([\d.]+)/,
    TECH3: /tech_category == 'TECH3'[\s\S]*?mass_tech_mult = ([\d.]+)/,
    EXPERIMENTAL: /tech_category == 'EXPERIMENTAL'[\s\S]*?mass_tech_mult = ([\d.]+)/,
    water: /if layer == 'Water' or layer == 'Sub'[\s\S]*?mass = mass \* ([\d.]+)/,
  }

  const wreckageTechMassMults = {}
  for (const [key, pattern] of Object.entries(patterns)) {
    if (key === 'water') continue

    const match = unitContent.match(pattern)
    if (!match) throw new Error(`Failed to parse ${key} mass_tech_mult from unit.lua`)

    const value = parseFloat(match[1])
    if (Number.isNaN(value)) throw new Error(`${key} mass_tech_mult is not a valid number`)
    wreckageTechMassMults[key] = value
  }

  const waterMatch = unitContent.match(patterns.water)
  if (!waterMatch) throw new Error("Failed to parse Water mass multiplier from unit.lua")

  const wreckageWaterMult = parseFloat(waterMatch[1])
  if (Number.isNaN(wreckageWaterMult)) throw new Error('Water mass multiplier is not a valid number')

  return { wreckageTechMassMults, wreckageWaterMult }
}
