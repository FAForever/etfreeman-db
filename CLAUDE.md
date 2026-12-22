# CLAUDE.md

## Project: Unit Database (FAF)
Supreme Commander: Forged Alliance Forever (FAF) unit database web application built with Vue 3.

## File Structure

### Application
**Location:** `src/`

**Entry:**
- `main.js` - App entry point
- `App.vue` - Root component with global sass imports
- `index.html` - Main HTML file

**Router:** `src/router/index.js`
- Vue Router 4 with hash mode
- Routes: `/`, `/by-type`, `/:ids` (compare)
- View preference persisted as `faf-last-view`

---

### Views: `src/views/`
- `HomeView.vue` - View A: Faction grid with horizontal filters (redirects from mobile)
- `ByTypeView.vue` - View B: Category masonry layout with vertical sidebar
- `CompareView.vue` - Unit comparison with dynamic sections, URL-based unit selection

---

### Components: `src/components/`

**App-level:**
- `app/AppSettingsPopup.vue` - App settings popup (search fields, zoom, sharp icons); opened from cog in SearchInput
- `BackgroundPicture.vue` - Background image display
- `Icon.vue` - Icon component
- `SvgSprite.vue` - SVG sprite display
- `ThumbComponent.vue` - Unit thumbnail tile (`mini` prop for compact)
- `FiltersComponent.vue` - Faction/kind/tech filters
- `Header.vue` - Version display + view switcher
- `HomeTop.vue` - Home view header

**ByType view:**
- `ByTypeSection.vue` - Section component for type-based view

**Home view:**
- `HomeSection.vue` - Tier-based section display
- `HomeSectionTier.vue` - Individual tier component
- `config.js` - Section sort scores, tier buttons, min widths

**Compare view:**
- `BackButton.vue` - Navigation back
- `FilterButton.vue` - Filter toggle
- `SectionFilters.vue` - Section visibility filters
- `SettingsPanel.vue` - Comparison settings
- `UnitRow.vue` - Row of units in comparison
- `CalculationSelect.vue` - Efficiency calculation selector
- `compare/CustomStatsPopup.vue` - Custom stats editor (uses ui/Popup shell)

**Filters:**
- `FiltersHeader.vue` - Filter header bar
- `FilterGroups.vue` - Filter group display
- `SearchInput.vue` - Search input + settings cog (dimmed unless `:focus-within`/hover) + AppSettingsPopup

**Unit detail:**
- `UnitComponent.vue` - Main unit card with dynamic layout
- `unit/sections/` - Unit data sections:
  - `Header.vue` - Unit name, icon, description
  - `Defense.vue` - HP, shields, regen
  - `Economy.vue` - Build costs, production, storage
  - `Offense.vue` - Weapon stats with DPS table
  - `Physics.vue` - Speed, acceleration, turn rate
  - `Abilities.vue` - Special abilities
  - `Intel.vue` - Radar, sonar, stealth, vision
  - `Transport.vue` - Transport capacity
  - `Veterancy.vue` - Veterancy bonuses
  - `Wreckage.vue` - Wreckage/reclaim values
  - `Enhancements.vue` - ACU/SACM upgrades
  - `index.js` - Barrel export
- `unit/helpers/` - Unit display helpers:
  - `WeaponGroup.vue` - Collapsible weapon group table rows
  - `Projectile.vue` - Projectile info display
  - `LineItem.vue` - Generic line item display
  - `Enhancement.vue` - Enhancement item display

**UI components:**
- `Popup.vue` - Shared popup shell: Teleport + fade Transition + overlay + card + close btn; slot content sizes the card (no padding in shell); `overflowVisible` prop = `overflow: visible` card modifier
- `SettingsButton.vue` - Cog tool-btn, v-model active (dim resting state styled by consumer via CSS)
- `ToggleSwitch.vue` - On/off toggle
- `Select.vue` - Dropdown select
- `Input.vue` - Text input
- `Resizer.vue` - Slide-out panel resizer
- `CostsList.vue` - Economy cost list
- `SingleCostItem.vue` - Single cost display
- `BuildtimeIcon.vue` - Build time icon
- `EnergyIcon.vue` - Energy icon
- `MassIcon.vue` - Mass icon
- `HpIcon.vue` - HP icon

---

### Stores: `src/stores/`

**`unitData.js`** - Main unit data store
- State: `units`, `unitsMap`, `version`, `unitDefaults`
- Computed: `visibleUnits`, `tierTree`, `typeTree`
- Actions: `loadData()`, `setData()`, `toggleUnitSelection()`

**`filterStore.js`** - Filter state
- State: `factions` (Set), `kinds` (Set), `tech` (Set), `search` (string), `searchFields` (Set)
- Actions: `passesFilters()`, `toggleFaction()`, `toggleSearchField()`, etc.
- Note: Factions stored lowercase: `'uef'`, `'cybran'`, `'aeon'`, `'seraphim'`

**`compare/index.js`** - Comparison view store (composes sub-stores)
- `useShowedSections.js` - Section visibility (all on by default)
- `useCompareToggles.js` - Toggle settings (compactSections, minorWeaponStats, etc.)
- `useEfficiencySettings.js` - Efficiency calculation modes (unitMode, weaponMode, invert)
- `useSettingsSaver.js` - Settings persistence to localStorage
- `sectionOrder.js` - Default section order array

**`utils/contenders.js`** - Unit selection management
- Exports: `contenders`, `toggleUnitSelection()`, `clearSelection()`, `smartSelect()`

---

### Store Utilities: `src/stores/utils/`

**`categorizer.js`** - Unit categorization
- Exports: `categorize()`, `generateTierTree()`, `generateTypeTree()`, `getTech()`, `deriveKind()`
- Adds to blueprints: `type`, `section`, `sortOrder`

**`categorizerData/`** - Categorization data
- `categorizeTables.js` - Lookup tables: `TypeById`, `TypeToSection`, `sectionByType`
- `categorizeOrders.js` - Sort orders: `SECTION_ORDER`, `customOrderModifiers`, sort functions

**`unitDecorator/`** - Unit data decoration
- `decorator.js` - Main decoration (adds DPS, fireCycle to weapons)
- `dps/index.js` - DPS API: `calculateDps()`, `calculateFiringCycle()`, `getDetailedCycle()`
- `dps/calculations.js` - Core math: `MATH_IRound()`, `calculateProjectileDamage()`, rack processing
- `dps/formatters.js` - Cycle text formatting for UI

---

### Composables: `src/composables/`

**Core:**
- `useUnitData.js` - Wrapper around unitDataStore, adds `effectiveVisibleFactions`
- `useSmartScaling.js` - Single source of truth for zoom + pixel-art icon scaling (see Key Patterns)
- `useContainerWidth.js` - Container width observation
- `useUnitsPerRow.js` - Calculate units per row for layout
- `useDoubleClickHandler.js` - Double-click event handling
- `useClickOutside.js` - Click outside detection
- `useMods.js` - Mod integration
- `useResizeWatcher.js` - Resize observation (returns `windowWidth`, `resizeFunctions` with `callAndAdd()`)
- `useRowAlignment.js` - Row alignment logic
- `useFactionColorFilter.js` - Faction color filtering
- `useTooltipOverlay.js` - Body-level overlay tooltip for elements with `overlay` in `data-tooltip-params` (lazy-loads Floating UI from `src/vendor`)

**Layout:**
- `useOptimalLayout.js` - Optimal section layout algorithm (full subset enumeration)

**Weapon:**
- `useWeaponGroups.js` - Weapon grouping by category
- `useCalcEfficiency.js` - Efficiency calculation (DPS/mass, etc.)
- `useWeaponColumns.js` - Dynamic column selection for weapon tables

**UI:**
- `useAutoShrinkTable.js` - Auto-shrink overflowing tables

**Helpers:**
- `helpers/common.js` - Common utilities: `formatNum()`, `shorten()`, `round()`, `smartRound()`, `throttle()`, `storageBool`
- `helpers/weaponHelper.js` - Weapon type helpers: `isMissile()`, `isTorpedo()`, `isAntiMissile()`, etc.
- `helpers/transportTooltip.js` - `transportSpeedTooltip(unit)`: `[html, params]` or `null` for units with the `TRANSPORTATION` category; an overlay-only HTML table (`<div class="ta-c">Cargo reduces speed</div>` + `<th>unit type</th><th>slows by</th>`, values = absolute speed units as in the game, escaped) whose rows = `unitDefaults.transportSpeedReduction` (keys are `+`-joined categories in Lua check order, from the fa `blueprints-units.lua` data comment), each shown only if the transport can carry that class: slot count > 0 (`SlotsSmall/Medium/Large` for T1/T2/T3 land + SACU) or the `CANTRANSPORTCOMMANDER` category (ACU); naval/structure/T4/unknown keys never shown; a transport with no slot counts at all (Nomads) gets the default = everything but naval and structure, with category requirements (ACU) still applied

**Weapon modules:**
- `weapon/useWeaponGrouping.js` - Weapon grouping for comparison tables
- `weapon/weaponStats.js` - Stat collection and formatting for weapon tables
- `weapon/weaponTooltips.js` - Tooltip generation for weapon stats
- `weapon/StatsCollector.js` - Stats collection utility

---

### Static Assets: `src/`

**`data/svgicons/`** - SVG icon data, auto-generated from `src/assets/img/embed_icons/*.svg` by `vite-plugin-svgmaker.js` (on dev/build start; the watcher regenerates only edited files, new files need a server restart). Icons: aeon, arrow_left, buildtime, clear, close, cog, cybran, filter, nomads, plus, seraphim, uef

**`public/`** - Public assets
- `data/` - Generated JSON data files
- `fonts/` - Font files
- `img/` - Images (ui, strategic, units)

**`sass/`** - Styles
- `abstracts/` - Variables and mixins
- `generated/` - Auto-generated sprites (git-ignored)
- `modules/` - Style modules

**`vendor/`** - Vendored third-party modules (ESLint-ignored; load only via dynamic `import()`)
- `floating-ui.dom.mjs` - Floating UI positioning engine (dom + core + utils) bundled from master: npm 1.8.0 misplaces elements under the app's CSS `zoom`. Header: reason + rebuild recipe + MIT license

---

### Tests: `src/__tests__/`
- `setup.js` - Test setup
- `stores/unitData.spec.js` - Store tests
- `stores/filterStore.spec.js` - Filter store tests
- `utils/dpsCalculator.spec.js` - DPS calculation tests (22 test cases)

---

### Data Generator: `tools/generator/`

**Purpose:** Parse FAF Lua blueprints to JSON from official FAForever repositories

**Core files:**
- `index.js` - Main generator orchestration (args: `--cached`, `--withfat`)
- `parser.js` - Lua AST parser using luaparse
  - `parseBlueprint()` - Parse unit blueprint
  - `parseProjectile()` - Parse projectile data
  - `parseProjectileScript()` - Parse projectile script (childCount, splitType)
  - `parseVersion()` - Parse version.lua
  - `parseShield()` - Parse shield.lua constants
  - `parseVeterancyConstants()` - Parse veterancy multipliers
  - `parseWreckageConstants()` - Parse wreckage multipliers
  - `extractUnitDbData()` - Parse `-- UnitDatabaseData: {json}` annotation of a projectile script (weapon fields + `tooltip`)
  - `parseUnitDbDataLines()` - Split `-- UnitDatabaseData: {json}` lines of a lua file into parsed JSON objects (shared by both extractors)
  - `extractUnitDbGlobals()` - Same annotation in the global lua files, many lines allowed (plain JSON, spread into the config by `createConfig` like the other parsers)
- `fetcher.js` - Fetch blueprints from GitHub API
- `downloader.js` - Download and cache blueprints locally

**New modules:**
- `Distillator.js` - Whitelist-based data distillation
  - `filterUnits()` - Campaign/force-exclude filtering
  - `distillUnit()` - Property whitelist distillation
- `BlueprintEnricher.js` - Unit enrichment from projectiles
  - Adds `__fragmentCount`, `Projectile` data, `childCount`, `childSplitType`, `isAntiMissileFlare`
- `CacheManager.js` - Local cache management
- `whitelist.js` - Property whitelist for distillation
- `weaponExtractor.js` - Extract specific weapons for testing

**Scripts:**
```bash
pnpm run download-blueprints    # Download to cache
pnpm run generate               # Fetch and generate (slim)
pnpm run generate:cached        # Generate from cache (slim)
pnpm run generate:fat           # Fetch and generate with fat
pnpm run generate:cached:fat    # Generate from cache with fat
```

**Outputs:** `src/public/data/{index.json, projectiles.json, version.json}` + optional `index.fat.json`

---

### Build & Config
- `vite.config.js` - Vite config (port 9001, sprite generation, Sass auto-imports)
- `vite-plugin-spritesmith.js` - PNG sprite generation plugin
- `vitest.config.js` - Testing config with `@` alias resolution
- `eslint.config.js` - ESLint flat config
- `package.json` - Scripts

---

## Key Patterns

### View Layout System
- HomeView: `.home.home_A` - Horizontal layout with top filters
- ByTypeView: `.home.home_B` - Vertical layout with sidebar filters
- `--factionCount` CSS variable controls grid columns
- View preference persisted to `faf-last-view`

### Unit Properties (added by decorator + categorizer)

**From decorator:**
- `id` - Unit blueprint ID
- `name` - Unit name from blueprint
- `description` - Unit description
- `faction` - Faction name (lowercase)
- `kind` - Basic kind (Land, Air, Naval, Base)
- `tech` - Tech level (T1, T2, T3, EXP)
- `strategicIcon` - Strategic icon path
- `icon` - Unit icon path
- `fullName` - Display name with tech prefix

**From categorizer:**
- `type` - Specific type (e.g., "T3 Assault Bot")
- `section` - High-level section (e.g., "Land")
- `sortOrder` - Numeric sort value

**Weapon properties:**
- `dps` - Damage per second
- `dpsShields` - DPS including DamageToShields bonus (if applicable)
- `fullDamage` - Total damage per projectile including fragments
- `fullSalvoDamage` - `fullDamage * cycleProjs`
- `projectileDotText` - Formatted DoT info
- `firingCycle` - `{ cycleProjs, cycleTime }`
- `__fragmentCount` - Pre-calculated fragment multiplier
- `__splitCount` - Child projectile count
- `Projectile` - Projectile cost/health data

### DPS Calculation (`stores/utils/unitDecorator/dps/`)

**Three-layer architecture:**

1. `calculations.js` - Pure math functions:
   - `MATH_IRound(val)` - Banker's rounding to 0.1
   - `calculateProjectileDamage(weapon, toShields)` - Damage per projectile
   - `getBeamDamageTicks(weapon)` - Beam damage tick count
   - `getDoTBreakdown(weapon)` - Damage over Time breakdown
   - `getSalvoInfo(weapon)` - Salvo classification
   - `getFiringCooldown(weapon)` - Firing cooldown calc
   - `processRackSequence(weapon)` - Rack/muzzle processing

2. `index.js` - Main API:
   - `calculateDps(weapon, toShields)` - DPS calculation
   - `calculateFiringCycle(weapon)` - Cycle calculation
   - `getDetailedCycle(weapon, toShields, isOneTimeUse)` - Cycle text

3. `formatters.js` - UI formatting:
   - `formatDmg()` - Damage text
   - `formatStandardBeamCycle()` - Beam cycle text
   - `formatMuzzleSalvoCycle()` - Muzzle salvo text
   - `formatMultiRackSalvoCycle()` - Multi-rack salvo text
   - `formatCommonCycle()` - Common cycle text
   - `formatNukeCycle()` - Nuke cycle text

### Weapon Grouping

**Categories:** Direct, Anti-Air, Torpedo, Depth charge, Anti-Missile, Anti-Torpedo, Nuke, Sniper mode, Kamikaze, Overcharge

**Grouped by:** `WeaponCategory`, custom mappings, special cases

**Sorted by:** DPS descending

### Tooltips
- One data source for both kinds: `data-tooltip` (text, `\n` = new line) + `data-tooltip-params` (space-separated modifiers, matched as substrings in `src/sass/modules/tooltip.sass`)
- Box mods `big`, `widest`, `lgfont` (15px, after `widest` in the map so it beats its 13px), `smfont` apply to both kinds; anchor mods `top`, `bottom`, `left`, `right`, `center`, `wider` are CSS-only
- Default: CSS `::after` inside the element (clipped by the card's `overflow: hidden`)
- `overlay` mod: `useTooltipOverlay` renders the same text/params in a body-level `.tooltip-overlay` positioned by Floating UI (offset 5, `flip({ flipAlignment: false })` = flips to the bottom only, never swaps the corner, `shift({ padding: 18 })` = min distance to the viewport edge, auto-updated): `top-start` = box starts at the element's left corner and grows right; `top-end` = starts at the right corner and grows left, chosen at hover time by geometry (element's left edge is in the right half of its `.uc` card); `max-width` = the `.uc` card width at hover time (`offsetWidth` − 20px, overrides the mod's 350px). The overlay sets the text as HTML (`innerHTML`, escape any data you interpolate; `.tooltip-overlay table` is styled for two-column tables), the CSS `::after` kind is plain text only. CSS `::after` is suppressed on hover-capable devices, touch devices keep the CSS tooltip
- Switching a tooltip between kinds = adding/removing `overlay` in its params; `adaptive` mod no longer exists

### Filter Behavior
- Faction filters stored as `Set` with lowercase values: `'uef'`, `'cybran'`, `'aeon'`, `'seraphim'`
- Empty Set = show all (applies to faction, kind, tech)
- Text filter searches configurable via settings popup (`searchFields` Set): `id`, `name`, `description`, `faction`, `kind`, `type`, `categories`, `abilities`
- Inactive filters: `filter: grayscale(1); opacity: 0.4`

### Zoom & Icon Scaling
**JS single source of truth:** `useSmartScaling.js` (App.vue) — no CSS media queries.
- `zoomModifier = manualZoomModifier || autoZoom` (auto: 1 / 1.2 @≥2500px / 1.74 @≥3500px); sets `--app-zoom` inline on `<html>` → `zoom: var(--app-zoom)`
- Size compensation pattern: `calc(1px-value / var(--app-zoom))` for elements that must stay constant-size
- Settings popup zoom range: `--app-initial-zoom` on `.asp` (captured on `focus`/`change` of the range); `.asp__range` counter-scales while dragging (`:active, :has(input:active)`) so the row stays constant while app zoom changes
- Pixel-art strategic icons (`iconsScaled`, persisted): `image-rendering: pixelated` + `zoom: calc((1 / var(--app-zoom)) * var(--…))` on `.strategic`
- `scaleRatio = 2/dpr` normalized to `[1,2)` up / `[0.5,1)` down; at zoom >1.5 (up) / >0.75 (down) intervals become `(min,max]` (`maxInclusive` flag) → boundary dprs (powers of two) snap to ratio 2. Physical size = integer multiple of native sprite px; dpr tracked via `pixelRatio` ref on resize
- Auto windows are zoom-relative: scaling on when `up <= 1.3*zoom || down >= 0.85*zoom`, direction down iff `up > 1.3*zoom` — icons follow app zoom stepwise (ratio jumps at threshold crossings)
- Two tiers: `--icon-scale-ratio` (View B mini thumbs, always when enabled) and `--secondary-icon-scaling` (View A thumbs + compare unit card, only when `scaleRatio` ∈ [0.7, 1.3×zoomModifier] — lower bound absolute: it guards against too-small down-ratios, not up)
- Vars are removed when off → consumers' `zoom: calc(...)` invalidates → native size
- localStorage keys: `zoomModifier` (removed = auto), `iconsScaled`, `scalingDown` (via `storageBool`)

### Compare View Features

**Efficiency calculations:**
- Modes: `DPS/mass`, `DPS/energy`, `DPS/BT`, `DPM/mass`, etc.
- Invertible: `mass/DPS`, etc.
- Separate for units and weapons

**Section toggles:**
- All sections visible by default
- Persisted to localStorage key `faf-compare-sections`

**Dynamic columns:**
- Only show columns with data present
- Configurable minor stat toggles

**Auto-shrink:**
- Tables auto-shrink to fit width
- Progressive font/cell reduction (11 levels)

### Layout Algorithms

**useOptimalLayout:**
- Priorities from `homeview/config.js` `sectionSortScores`: Land 1e6, Air 1e4, Naval 1e3, Support 0, Intelligence -1; unset sections default to 1 (`?? 1`)
- Sections with priority > 100 (Land/Air/Naval) form the anchor queue: each anchors one row via `mustPlace`
- Full subset enumeration (2^n) per row: fit check on real widths, selection by score = sum of effective widths (real width + `min(priority, 0) * 50` penalty for negative priorities)
- Rows sorted by rowScore = sum of priorities + row width / 100 (100px = 1 point); within a row: priority desc, then width desc
- Output is a flat section order; actual lines are drawn by CSS `flex-wrap` in `.home__units`

**useContainerWidth:**
- ResizeObserver on the container (catches scrollbar-induced shrink); no scrollbar gap subtraction

**ByTypeView:**
- Masonry layout via `@yeger/vue-masonry-wall`
- `columnWidth = base * zoomModifier` compensates the lib's zoom-insensitive `getBoundingClientRect` measurements

### Data Loading
- `store.loadData()` on startup
- Fat data loads when URL has `?fat` query parameter
- Units decorated via `decorateUnits()` after loading

### Sprite Generation
- Auto-generated on build/dev from `src/public/img/`
- Outputs to `src/sass/generated/*.sass`
- Bin-pack algorithm for optimal sheets
- Watched for hot reload

### Sass Auto-imports
Available in all `.sass`/`.vue` files:
- `@/sass/abstracts/colors.sass`
- `@/sass/abstracts/mixins.sass` (as `*`)
- `sass:color`
- `sass:math`

### Section Order
```
Land, Air, Naval, Construction - Buildpower, Structures - Weapons,
Structures - Support, Structures - Intelligence, Structures - Economy,
Structures - Factories, Experimental, Unknown
```

### Faction Order
```
uef: 1, cybran: 2, aeon: 3, seraphim: 4, nomads: 5
```

### Tier Order
```
T1: 1, T2: 2, T3: 3, EXP: 4, '': 1
```

### Weapon Columns
TYPE, DPS, DPS_PER_MASS, HP, DPS_TO_SHIELDS, DPS_TO_SHIELDS_PER_MASS,
RANGE, AOE, DEPLOY, DOT, MUZZLE_VELOCITY, FIRING_TOLERANCE, YAW,
RANDOMNESS, RANDOMNESS_MOVE, CYCLE, CYCLE_TO_SHIELDS

## Key Exports

### DPS Module
```javascript
import { calculateDps, calculateFiringCycle, getDetailedCycle } from '@/stores/utils/unitDecorator/dps/index.js'
```

### Decorator
```javascript
import { decorateUnit, decorateUnits } from '@/stores/utils/unitDecorator/decorator.js'
```

### Categorizer
```javascript
import { categorize, generateTierTree, generateTypeTree } from '@/stores/utils/categorizer.js'
```

### Stores
```javascript
import { useUnitDataStore } from '@/stores/unitData.js'
import { useFilterStore } from '@/stores/filterStore.js'
import { useCompareStore } from '@/stores/compare/index.js'
```

### Composables
```javascript
import { useWeaponGroups } from '@/composables/useWeaponGroups.js'
import { useCalcEfficiency } from '@/composables/useCalcEfficiency.js'
import { useOptimalLayout } from '@/composables/useOptimalLayout.js'
import { useWeaponColumns } from '@/composables/useWeaponColumns.js'
```

---

## TODO 2028-01-01: remove zombie SW heal payload

Generator appends a self-heal `<img onerror>` payload to every weapon `DisplayName` and `Intel.VisionRadius` in index.json (kills service workers frozen on the old faforever.github.io origin). Auto-expires 2028-01-01 (`HEAL_ACTIVE` in Distillator.js). After that date assume everyone has migrated and remove the dead code:

- `HEAL_SW`, `HEAL_ACTIVE`, `applyHealSw` in `tools/generator/Distillator.js` + its call in `tools/generator/index.js`
- both stripper lines in `src/stores/utils/unitDecorator/decorator.js` (DisplayName split, VisionRadius split + Number restore)
- the stripper test in `src/__tests__/stores/unitData.spec.js`
