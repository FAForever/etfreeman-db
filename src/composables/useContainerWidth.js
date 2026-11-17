import { ref, onMounted, onUnmounted } from 'vue'

export const useContainerWidth = (containerRef) => {
  const containerWidth = ref(document.body.offsetWidth)

  let observer
  onMounted(() => {
    containerWidth.value = containerRef.value?.clientWidth ?? 0
    observer = new ResizeObserver(([entry]) => containerWidth.value = entry.contentRect.width)
    observer.observe(containerRef.value)
  })
  onUnmounted(() => observer?.disconnect())

  return { containerWidth }
}
