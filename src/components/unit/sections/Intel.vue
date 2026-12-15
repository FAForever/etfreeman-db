<script setup>
import { computed } from 'vue'
import LineItem from '../helpers/LineItem.vue'
import { useCompareStore } from '@/stores/compare'

const { unit, compactOverride } = defineProps(['unit', 'compactOverride'])
const { showedSections } = useCompareStore()

const intel = unit.Intel || {}
const { VisionRadiusOnDeath, IntelDurationOnDeath } = intel
const visionTooltip = [
  unit.Air?.EnableVisionWhileFalling && 'Keeps giving vision while falling after being shot down',
  IntelDurationOnDeath && VisionRadiusOnDeath && `Gives ${VisionRadiusOnDeath} vision for ${IntelDurationOnDeath} seconds after death crash`
].filter(Boolean).join('\n')
const visionTooltipAttrs = visionTooltip && [visionTooltip, 'overlay lineitem-value widest']
const isWater = ['amph', 'sea'].includes((unit.General?.Icon || '').split('/')[0])
const intelConfig = [
  { key: 'OmniRadius', label: 'Omni radius' },
  { label: 'Vision radius', value: intel.MaxVisionRadius ? null : (intel.VisionRadius ?? 10), tooltip: visionTooltipAttrs },
  { label: 'Water vision radius', value: isWater ? (intel.WaterVisionRadius ?? 10) : null },
  { key: 'RadarRadius', label: 'Radar radius' },
  { key: 'SonarRadius', label: 'Sonar radius' },
  { key: 'RadarStealthFieldRadius', label: 'Radar Stealth radius' },
  { key: 'SonarStealthFieldRadius', label: 'Sonar Stealth radius' },
  { key: 'ReactivateTime', label: 'Reactivate Time' },
  { key: 'MaxVisionRadius', label: 'Max Vision Radius' },
  { key: 'MinVisionRadius', label: 'Min Vision Radius' },
  { key: 'RemoteViewingRadius', label: 'Remote View Radius' },
]

const intelItems = intelConfig
  .filter(item => item.value !== undefined ? item.value : intel[item.key])
  .map(item => ({ text: item.label, value: item.value !== undefined ? item.value : intel[item.key], tooltip: item.tooltip }))

const isCompact = computed(() => intelItems.length <= 3)
const isShown = computed(() => showedSections['Intel'] && intelItems.length > 0)
const expandScore = computed(() => intelItems.length / 3)

defineExpose({ name: 'Intel', isCompact, isShown, expandScore })
</script>

<template>
  <div class="uintel uc__section" v-if="isShown" :class="{ 'uc__section_compact': compactOverride ?? isCompact }">
    <div class="uc__section-query">
      <h2 class="uc__section-title">Intel</h2>
      <div class="uc__section-line">
        <LineItem v-for="item in intelItems" :text="item.text + ':'" :value="item.value" :data-tooltip="item.tooltip?.[0]" :data-tooltip-params="item.tooltip?.[1]" />
      </div>
    </div>
  </div>
</template>

<style lang="sass">

.uintel
  @container (max-width: 300px)
    .uc__section-line
      --columncount: 6
</style>
