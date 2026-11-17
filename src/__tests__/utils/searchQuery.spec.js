import { describe, it, expect } from 'vitest'
import { compileSearch } from '@/stores/utils/searchQuery'

const match = (query, substrings) => {
  const p = compileSearch(query, (u, v) => u.includes(v))
  return p ? p(substrings) : null
}

describe('compileSearch', () => {
  it('plain word is a substring', () => {
    expect(match('striker', ['striker'])).toBe(true)
    expect(match('striker', ['pillar'])).toBe(false)
  })

  it('multi-word query is a single substring', () => {
    expect(match('assault bot', ['assault bot'])).toBe(true)
    expect(match('assault bot', ['assault', 'bot'])).toBe(false)
  })

  it('&& requires both', () => {
    expect(match('a && b', ['a', 'b'])).toBe(true)
    expect(match('a&&b', ['a', 'b'])).toBe(true)
    expect(match('a && b', ['a'])).toBe(false)
  })

  it('|| requires either', () => {
    expect(match('a || b', ['b'])).toBe(true)
    expect(match('a || b', ['c'])).toBe(false)
  })

  it('! negates', () => {
    expect(match('!a', ['b'])).toBe(true)
    expect(match('!a', ['a'])).toBe(false)
    expect(match('!!a', ['a'])).toBe(true)
    expect(match('!!a', ['b'])).toBe(false)
  })

  it('! binds tighter than &&', () => {
    expect(match('!a && b', ['b'])).toBe(true)
    expect(match('!a && b', ['a', 'b'])).toBe(false)
  })

  it('space between ! and group', () => {
    expect(match('! (a||b)&&c', ['c'])).toBe(true)
    expect(match('! (a||b)&&c', ['a', 'c'])).toBe(false)
  })

  it('&& binds tighter than ||', () => {
    expect(match('a||b&&c', ['b'])).toBe(false)
    expect(match('a||b&&c', ['b', 'c'])).toBe(true)
    expect(match('a||b&&c', ['a'])).toBe(true)
  })

  it('() groups', () => {
    expect(match('(a||b)&&c', ['a', 'c'])).toBe(true)
    expect(match('(a||b)&&c', ['a'])).toBe(false)
  })

  it('dangling operators and empty constructs are swallowed', () => {
    expect(match('a &&', ['a'])).toBe(true)
    expect(match('a ||', ['a'])).toBe(true)
    expect(match('a ||', ['b'])).toBe(false)
    expect(match('()', ['anything'])).toBe(true)
    expect(match('!', ['anything'])).toBe(true)
    expect(match('!!', ['anything'])).toBe(true)
    expect(match('&&!&&', ['anything'])).toBe(true)
    expect(match('!radar&&!', ['radar'])).toBe(false)
    expect(match('!radar&&!', ['sonar'])).toBe(true)
    expect(match('!radar&&!&&!&&', ['sonar'])).toBe(true)
    expect(match('&& aeon', ['aeon'])).toBe(true)
    expect(match('a && && b', ['a', 'b'])).toBe(true)
    expect(match('a && && b', ['a'])).toBe(false)
  })

  it('not is a literal word, not an operator', () => {
    expect(match('not x', ['not x'])).toBe(true)
    expect(match('not x', ['x'])).toBe(false)
    expect(match('knot', ['knot'])).toBe(true)
  })

  it('leftover tokens invalidate the query', () => {
    expect(match('striker !uef', ['striker'])).toBe(null)
    expect(match('(land||air) titan', ['land'])).toBe(null)
    expect(match('pd & shield', ['pd'])).toBe(null)
  })

  it('unclosed or stray parens invalidate the query', () => {
    expect(match('(a', ['a'])).toBe(null)
    expect(match('(', ['a'])).toBe(null)
    expect(match(')', ['a'])).toBe(null)
    expect(match('a && )', ['a'])).toBe(null)
    expect(match('a) b', ['a'])).toBe(null)
  })
})
