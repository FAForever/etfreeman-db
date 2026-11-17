import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { useSetSaver } from '@/composables/useSetSaver.js'
import { compileSearch } from './utils/searchQuery.js'

export const useFilterStore = defineStore('filters', () => {
  const factions = ref(new Set(['uef', 'cybran', 'aeon', 'seraphim']))
  const kinds = ref(new Set())
  const tech = ref(new Set())
  const search = ref('')
  const searchFields = useSetSaver('faf-search-fields', ['id', 'name', 'description', 'faction', 'kind'])

  const searchPredicate = computed(() => {
    const q = search.value.trim().toLowerCase()
    if (!q) return null
    const fields = [...searchFields.value]
    return compileSearch(q, (unit, v) => fields.some(field =>
      Array.isArray(unit[field]) ? unit[field].some(x => x.toLowerCase().includes(v)) : unit[field]?.toLowerCase().includes(v)))
  })
  const searchError = computed(() => !!search.value.trim() && !searchPredicate.value)

  const passesFilters = (unit) => {
    const factionMatch = !factions.value.size || factions.value.has(unit.faction)
    const kindMatch = !kinds.value.size || kinds.value.has(unit.kind)
    const techMatch = !tech.value.size || tech.value.has(unit.tech)

    const textMatch = searchPredicate.value ? searchPredicate.value(unit) : !searchError.value

    return factionMatch && kindMatch && techMatch && textMatch
  }

  const toggleFaction = (f) => factions.value.has(f) ? factions.value.delete(f) : factions.value.add(f)
  const toggleKind = (k) => kinds.value.has(k) ? kinds.value.delete(k) : kinds.value.add(k)
  const toggleTech = (t) => tech.value.has(t) ? tech.value.delete(t) : tech.value.add(t)
  const toggleSearchField = (f) => searchFields.value.has(f) ? searchFields.value.delete(f) : searchFields.value.add(f)

  const effectiveVisibleFactions = computed(() => factions.value.size ? [...factions.value] : ['uef', 'cybran', 'aeon', 'seraphim', 'nomads'])

  return {
    factions, kinds, tech, search, searchFields, searchError,
    effectiveVisibleFactions,
    passesFilters, toggleFaction, toggleKind, toggleTech, toggleSearchField
  }
})
