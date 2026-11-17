// shortcut: single & | ! ( ) inside a term are dropped, not escaped
export const compileSearch = (query, test) => {
  const tokens = (query.match(/\|\||&&|!|\(|\)|[^&|!()]+/g) ?? [])
    .map(t => t.trim()).filter(Boolean)
  let i = 0
  let ok = true

  const factor = () => {
    const t = tokens[i]
    if (!t || t === '&&' || t === '||' || t === ')') return null
    i++
    if (t === '!') { const f = factor(); return f ? u => !f(u) : null }
    if (t === '(') { const f = expr(); if (tokens[i] === ')') i++; else ok = false; return f }
    return u => test(u, t)
  }
  const term = () => {
    const fs = [factor()]
    while (tokens[i] === '&&') { i++; fs.push(factor()) }
    const valid = fs.filter(Boolean)
    return valid.length ? u => valid.every(f => f(u)) : null
  }
  const expr = () => {
    const fs = [term()]
    while (tokens[i] === '||') { i++; fs.push(term()) }
    const valid = fs.filter(Boolean)
    return valid.length ? u => valid.some(f => f(u)) : null
  }

  const p = expr()
  return ok && i >= tokens.length ? (p ?? (() => true)) : null
}
