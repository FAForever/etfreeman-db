export const formatNum = (val) => {
  if (!val) return val
  const num = +val
  if (isNaN(num)) return val
  const parts = num.toString().split('.')
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, '\u202F')
  return parts.join('.')
}

export const shorten = (num, locale = true, twoDecimals = false) => {
  const cap = (v) => twoDecimals ? round(v, 2) : v
  let short, localed = locale ? formatNum(cap(num)) : cap(num) + ''
  if (num > 1e9 - 1) short = cap(num / 1e9) + 'B'
  else if (num > 1e6 - 1) short = cap(num / 1e6) + 'M'
  else if (num > 999) short = cap(num / 1000) + 'k'
  if (short && short.length < localed.length) return short
  return localed
}

export const round = (value, decimals = 0, roundFn = Math.round) => {
  const multiplier = 10 ** decimals
  return roundFn((value || 0) * multiplier) / multiplier
}

export const smartRound = (val) => {
  const decimals = val >= 1000 ? 0 : (val >= 100 ? 1 : 2)
  return round(val, decimals)
}

export const roundIfPossible = (value, decimals) => {
  if (typeof value === 'number') return round(value, decimals)
  return value
}

export const addBr = (str, limit = 10) => {
  const words = str.split(' ')
  let res = [words[0]||''], current = words[0]?.length || 0
  for (let i = 1; i < words.length; i++) {
    if (current + words[i].length + 1 <= limit) {
      res.push(words[i])
      current += words[i].length + 1
    } else {
      res.push('<br>', words[i])
      current = words[i].length
    }
  }
  return res.join(' ')
}

export const throttle = (fn, ms) => {
  let lastCall = 0
  let timeout = null
  let lastArgs

  return (...args) => {
    lastArgs = args
    const now = performance.now()

    if (now - lastCall >= ms) {
      lastCall = now
      fn(...args)
      return
    }

    if (!timeout) {
      timeout = setTimeout(() => {
        timeout = null
        lastCall = performance.now()
        fn(...lastArgs)
      }, ms - (now - lastCall))
    }
  }
}

export const storageBool = { 'true': true, 'false': false}