import { onMounted, onUnmounted } from 'vue'

const selector = '[data-tooltip][data-tooltip-params*=overlay]'

const inRightHalf = (el, card) => {
  const box = card?.getBoundingClientRect()
  return box && el.getBoundingClientRect().left >= (box.left + box.right) / 2
}

export const useTooltipOverlay = () => {
  let tooltip = null
  let reference = null
  let stop = () => {}

  const hide = () => {
    stop()
    stop = () => {}
    tooltip?.remove()
    tooltip = null
    reference = null
  }

  const place = async el => {
    const { computePosition, autoUpdate, offset, flip, shift } = await import('@/vendor/floating-ui.dom.mjs')
    if (reference !== el) return
    const update = async () => {
      if (!el.isConnected) return hide()
      const card = el.closest('.uc')
      if (card) tooltip.style.maxWidth = card.offsetWidth - 20 + 'px'
      const placement = inRightHalf(el, card) ? 'top-end' : 'top-start'
      const { x, y } = await computePosition(el, tooltip, { placement, middleware: [offset(5), flip({ flipAlignment: false }), shift({ padding: 18 })] })
      if (reference === el) Object.assign(tooltip.style, { left: `${x}px`, top: `${y}px`, visibility: 'visible' })
    }
    await update()
    if (reference === el) stop = autoUpdate(el, tooltip, update)
  }

  const enter = ({ target, pointerType }) => {
    if (pointerType === 'touch' || !target.matches?.(selector) || !target.dataset.tooltip) return
    hide()
    reference = target
    tooltip = document.createElement('div')
    tooltip.className = 'tooltip-overlay'
    tooltip.dataset.tooltipParams = target.dataset.tooltipParams
    tooltip.textContent = target.dataset.tooltip
    document.body.append(tooltip)
    place(target)
  }

  const leave = ({ target, pointerType }) => {
    if (pointerType !== 'touch' && target === reference) hide()
  }

  onMounted(() => {
    document.addEventListener('pointerenter', enter, true)
    document.addEventListener('pointerleave', leave, true)
  })
  onUnmounted(() => {
    hide()
    document.removeEventListener('pointerenter', enter, true)
    document.removeEventListener('pointerleave', leave, true)
  })
}
