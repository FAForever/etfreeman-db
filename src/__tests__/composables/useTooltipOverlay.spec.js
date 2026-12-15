import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { createApp } from 'vue'
import { useTooltipOverlay } from '@/composables/useTooltipOverlay'

const { computePosition, autoUpdate, cleanup } = vi.hoisted(() => ({
  computePosition: vi.fn(async () => ({ x: 120, y: 34 })),
  autoUpdate: vi.fn(),
  cleanup: vi.fn()
}))

vi.mock('@/vendor/floating-ui.dom.mjs', () => ({
  computePosition, autoUpdate,
  offset: () => ({}), flip: () => ({}), shift: () => ({}), platform: {}
}))

const mount = () => {
  const app = createApp({ setup: useTooltipOverlay, render: () => null })
  app.mount(document.createElement('div'))
  return () => app.unmount()
}

const hovered = (params = 'overlay lineitem-value widest') => {
  const el = document.createElement('div')
  el.dataset.tooltip = 'line one\nline two'
  el.dataset.tooltipParams = params
  document.body.append(el)
  return el
}

const fire = (el, type, pointerType = 'mouse') => el.dispatchEvent(new PointerEvent(type, { pointerType }))
const overlay = () => document.querySelector('.tooltip-overlay')

describe('useTooltipOverlay', () => {
  let unmount
  beforeEach(() => {
    vi.clearAllMocks()
    autoUpdate.mockReturnValue(cleanup)
    document.body.innerHTML = ''
    unmount = mount()
  })
  afterEach(() => unmount())

  it('overlay param renders the same text and params in a body-level tooltip', async () => {
    const el = hovered()
    fire(el, 'pointerenter')
    await vi.waitFor(() => expect(overlay()?.style.visibility).toBe('visible'))
    expect(overlay().textContent).toBe('line one\nline two')
    expect(overlay().dataset.tooltipParams).toBe('overlay lineitem-value widest')
    expect(overlay().style.left).toBe('120px')
    expect(overlay().style.top).toBe('34px')
    expect(overlay().style.maxWidth).toBe('')
    expect(computePosition).toHaveBeenCalledWith(el, overlay(), expect.objectContaining({ placement: 'top-start' }))
    expect(autoUpdate).toHaveBeenCalledWith(el, overlay(), expect.any(Function))
  })

  it('inside a card: grows leftwards from the right half, never wider than the card', async () => {
    const rect = (el, left, right) => { el.getBoundingClientRect = () => ({ left, right, top: 0, bottom: 0, width: right - left, height: 0 }) }
    const card = document.createElement('div')
    card.className = 'uc'
    const el = hovered()
    card.append(el)
    document.body.append(card)
    rect(card, 0, 400)
    rect(el, 210, 390)
    Object.defineProperty(card, 'offsetWidth', { value: 300 })
    fire(el, 'pointerenter')
    await vi.waitFor(() => expect(autoUpdate).toHaveBeenCalled())
    expect(computePosition).toHaveBeenCalledWith(el, overlay(), expect.objectContaining({ placement: 'top-end' }))
    expect(overlay().style.maxWidth).toBe('280px')
  })

  it('leaves plain css tooltips alone', async () => {
    fire(hovered('top widest'), 'pointerenter')
    await Promise.resolve()
    expect(computePosition).not.toHaveBeenCalled()
    expect(overlay()).toBeNull()
  })

  it('leaves touch taps to the css tooltip', async () => {
    fire(hovered(), 'pointerenter', 'touch')
    await Promise.resolve()
    expect(overlay()).toBeNull()
  })

  it('pointerleave removes the tooltip and stops tracking', async () => {
    const el = hovered()
    fire(el, 'pointerenter')
    await vi.waitFor(() => expect(autoUpdate).toHaveBeenCalled())
    fire(el, 'pointerleave')
    expect(cleanup).toHaveBeenCalledTimes(1)
    expect(overlay()).toBeNull()
  })

  it('reference removed from the dom hides the tooltip', async () => {
    const el = hovered()
    fire(el, 'pointerenter')
    await vi.waitFor(() => expect(autoUpdate).toHaveBeenCalled())
    const update = autoUpdate.mock.calls[0][2]
    el.remove()
    await update()
    expect(overlay()).toBeNull()
    expect(cleanup).toHaveBeenCalledTimes(1)
  })

  it('unmount disposes the tooltip and the listeners', async () => {
    fire(hovered(), 'pointerenter')
    await vi.waitFor(() => expect(autoUpdate).toHaveBeenCalled())
    unmount()
    expect(overlay()).toBeNull()
    fire(hovered(), 'pointerenter')
    await Promise.resolve()
    expect(overlay()).toBeNull()
  })
})
