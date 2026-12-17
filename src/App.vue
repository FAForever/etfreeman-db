<script setup>
import { provide } from 'vue'
import { RouterView } from 'vue-router'
import { useResizeWatcher } from '@/composables/useResizeWatcher'
import { useSmartScaling } from '@/composables/useSmartScaling'
import { useTooltipOverlay } from '@/composables/useTooltipOverlay'
import SvgSprite from '@/components/SvgSprite.vue'
import BackgroundPicture from '@/components/app/BackgroundPicture.vue'
import * as iconData from '@/data/svgicons/index.js'
import AuthorBlock from './components/AuthorBlock.vue'

const icons = Object.values(iconData)
provide('icons', Object.fromEntries(icons.map(i => [i.name, i])))
const { windowWidth, resizeFunctions } = useResizeWatcher()
useSmartScaling({ windowWidth, resizeFunctions })
useTooltipOverlay()

window.addEventListener('scroll', () => {
  if (window.pageYOffset > 0) {
    document.body.classList.add('scrolled')
  } else {
    document.body.classList.remove('scrolled')
  }
})
</script>

<template>
  <SvgSprite :icons="icons" />
  <BackgroundPicture />
  <RouterView />
  <AuthorBlock class="app__author" />
</template>

<style lang="sass">
@use './sass/normalize.sass'
@use './sass/fonts.sass'
@use './sass/abstracts/specials.sass'
@use './sass/generated/units_sprites.sass'
@use './sass/generated/nomads_sprites.sass'
@use './sass/generated/strategic_sprites.sass'
@use './sass/generated/ui_sprites.sass'
@use './sass/modules/link.sass'
@use './sass/modules/fraction.sass'
@use './sass/modules/common.sass'
@use './sass/modules/tooltip.sass'
@use './sass/modules/tool-btn.sass'
@use './sass/modules/popup.sass'

html
  --app-zoom: 1
  zoom: var(--app-zoom)

.app-bg
  zoom: calc(1 / var(--app-zoom))

body
  font-size: 16px
  display: flex
  flex-direction: column
  min-height: calc(100vh / var(--app-zoom))
  min-height: calc(100dvh / var(--app-zoom))
  background-color: #090909
  @include specials.thinScrollbar

  color: #fff
  font-family: Nunito
  --titlefont: Montserrat

.app
  &__author
    display: none
  @include for-mob
    flex-grow: 1
    display: flex
    flex-direction: column
    &__author
      display: block
      margin-top: auto
</style>