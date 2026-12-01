<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'

/* An Azerbaijani calendar in place of the native date input, whose text
   follows the visitor's system language (дд.мм.гггг, mm/dd/yyyy…).
   Value is an ISO date string, "" when empty. */
const props = defineProps({
  modelValue: { type: String, default: '' },
  min: { type: String, default: '' },
  disabled: Boolean,
  id: { type: String, required: true },
  placeholder: { type: String, default: 'Tarix seçin' }
})
const emit = defineEmits(['update:modelValue'])

const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avqust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr']
const DAYS = ['bazar', 'bazar ertəsi', 'çərşənbə axşamı', 'çərşənbə', 'cümə axşamı', 'cümə', 'şənbə']
const HEAD = ['B.e', 'Ç.a', 'Ç', 'C.a', 'C', 'Ş', 'B'] // week starts on Monday

const iso = (y, m, d) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
const parse = (s) => {
  const [y, m, d] = s.split('-').map(Number)
  return { y, m: m - 1, d }
}
const cap = (s) => s[0].toUpperCase() + s.slice(1)

const todayIso = (() => {
  const t = new Date()
  return iso(t.getFullYear(), t.getMonth(), t.getDate())
})()

const open = ref(false)
const root = ref(null)
const trigger = ref(null)
const grid = ref(null)

// the month on screen
const start = parse(props.modelValue || props.min || todayIso)
const view = ref({ y: start.y, m: start.m })
const focusIso = ref(props.modelValue || props.min || todayIso)

const label = computed(() => {
  if (!props.modelValue) return ''
  const { y, m, d } = parse(props.modelValue)
  const wd = new Date(y, m, d).getDay()
  return `${d} ${MONTHS[m]} ${y}, ${DAYS[wd]}`
})

const cells = computed(() => {
  const { y, m } = view.value
  const lead = (new Date(y, m, 1).getDay() + 6) % 7 // Monday = 0
  const count = new Date(y, m + 1, 0).getDate()
  const out = Array.from({ length: lead }, () => null)
  for (let d = 1; d <= count; d++) {
    const v = iso(y, m, d)
    out.push({ d, v, off: props.min && v < props.min, today: v === todayIso })
  }
  return out
})

const canPrev = computed(() => {
  if (!props.min) return true
  const { y, m } = parse(props.min)
  return view.value.y > y || (view.value.y === y && view.value.m > m)
})

function shift(n) {
  const d = new Date(view.value.y, view.value.m + n, 1)
  view.value = { y: d.getFullYear(), m: d.getMonth() }
}

async function show() {
  if (props.disabled) return
  const s = parse(props.modelValue || props.min || todayIso)
  view.value = { y: s.y, m: s.m }
  focusIso.value = props.modelValue || (props.min > todayIso ? props.min : todayIso)
  open.value = true
  await nextTick()
  focusDay()
}

function close(returnFocus = true) {
  open.value = false
  if (returnFocus) trigger.value?.focus()
}

function pick(c) {
  if (!c || c.off) return
  emit('update:modelValue', c.v)
  close()
}

function focusDay() {
  grid.value?.querySelector(`[data-v="${focusIso.value}"]`)?.focus()
}

/* arrows move by day/week, PageUp/Down by month — the usual calendar keys */
async function onKey(e) {
  const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]
  const month = { PageUp: -1, PageDown: 1 }[e.key]
  if (e.key === 'Escape') return close()
  if (step === undefined && month === undefined) return
  e.preventDefault()
  const { y, m, d } = parse(focusIso.value)
  const next = month ? new Date(y, m + month, Math.min(d, 28)) : new Date(y, m, d + step)
  const v = iso(next.getFullYear(), next.getMonth(), next.getDate())
  if (props.min && v < props.min) return
  focusIso.value = v
  view.value = { y: next.getFullYear(), m: next.getMonth() }
  await nextTick()
  focusDay()
}

const onDoc = (e) => {
  if (open.value && !root.value?.contains(e.target)) close(false)
}
watch(open, (v) => {
  if (v) document.addEventListener('pointerdown', onDoc)
  else document.removeEventListener('pointerdown', onDoc)
})
watch(
  () => props.disabled,
  (d) => d && (open.value = false)
)
onBeforeUnmount(() => document.removeEventListener('pointerdown', onDoc))
</script>

<template>
  <div ref="root" class="dp" :class="{ 'is-open': open, 'is-off': disabled }">
    <button
      :id="id"
      ref="trigger"
      type="button"
      class="dp__field"
      :disabled="disabled"
      aria-haspopup="dialog"
      :aria-expanded="open"
      @click="open ? close() : show()"
    >
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <rect x="3" y="4.5" width="14" height="12.5" rx="1.5" stroke="currentColor" stroke-width="1.3" />
        <path d="M3 8.5h14M7 2.5v3.5M13 2.5v3.5" stroke="currentColor" stroke-width="1.3" />
      </svg>
      <span :class="{ 'dp__ph': !label }">{{ label || placeholder }}</span>
    </button>

    <Transition name="pop">
      <div v-if="open" class="dp__pop" role="dialog" aria-label="Tarix seçin" @keydown="onKey">
        <div class="dp__head">
          <button type="button" class="dp__nav" :disabled="!canPrev" aria-label="Əvvəlki ay" @click="shift(-1)">
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3L5 8l5 5" fill="none" stroke="currentColor" stroke-width="1.5" /></svg>
          </button>
          <span class="dp__title" aria-live="polite">{{ cap(MONTHS[view.m]) }} {{ view.y }}</span>
          <button type="button" class="dp__nav" aria-label="Növbəti ay" @click="shift(1)">
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.5" /></svg>
          </button>
        </div>

        <div class="dp__week" aria-hidden="true">
          <span v-for="h in HEAD" :key="h">{{ h }}</span>
        </div>

        <div ref="grid" class="dp__grid" role="grid">
          <template v-for="(c, i) in cells" :key="i">
            <span v-if="!c" />
            <button
              v-else
              type="button"
              class="dp__day t-num"
              :class="{ 'is-today': c.today, 'is-sel': c.v === modelValue }"
              :data-v="c.v"
              :disabled="c.off"
              :tabindex="c.v === focusIso ? 0 : -1"
              :aria-pressed="c.v === modelValue"
              :aria-label="`${c.d} ${MONTHS[view.m]} ${view.y}`"
              @click="pick(c)"
              @focus="focusIso = c.v"
            >
              {{ c.d }}
            </button>
          </template>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.dp {
  position: relative;
}
.dp__field {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  min-height: 48px;
  padding: 0 14px;
  background: var(--surface);
  border: 1px solid var(--rule-strong);
  border-radius: 4px;
  font-size: 1rem;
  text-align: left;
  transition:
    border-color var(--t-ui) ease,
    box-shadow var(--t-ui) ease;
}
.dp__field svg {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
  color: var(--ink-3);
}
.dp__ph {
  color: var(--ink-3);
}
.dp.is-open .dp__field,
.dp__field:focus-visible {
  outline: none;
  border-color: var(--green);
  box-shadow: 0 0 0 3px rgb(47 74 60 / 0.14);
}
.dp__field:disabled {
  opacity: 0.45;
  cursor: default;
}
@media (hover: hover) and (pointer: fine) {
  .dp__field:not(:disabled):hover {
    border-color: var(--ink-2);
  }
}

.dp__pop {
  position: absolute;
  z-index: 20;
  top: calc(100% + 6px);
  left: 0;
  width: 300px;
  padding: var(--s3);
  background: var(--surface);
  border-radius: 6px;
  box-shadow:
    0 0 0 1px var(--rule),
    0 18px 40px -18px rgb(21 27 23 / 0.35);
  transform-origin: top left;
}
.dp__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--s2);
}
.dp__title {
  font-weight: 500;
  font-size: 0.9375rem;
}
.dp__nav {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 4px;
  transition: background-color var(--t-ui) ease;
}
.dp__nav svg {
  width: 14px;
  height: 14px;
}
.dp__nav:disabled {
  opacity: 0.3;
  cursor: default;
}
.dp__week,
.dp__grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 2px;
}
.dp__week span {
  padding: 6px 0;
  text-align: center;
  font-size: 0.75rem;
  color: var(--ink-3);
}
.dp__day {
  position: relative;
  height: 36px;
  border-radius: 4px;
  font-size: 0.875rem;
  transition:
    background-color var(--t-ui) ease,
    color var(--t-ui) ease;
}
.dp__day:disabled {
  color: var(--ink-3);
  opacity: 0.45;
  cursor: default;
}
.dp__day.is-today::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 5px;
  width: 4px;
  height: 4px;
  margin-left: -2px;
  border-radius: 50%;
  background: var(--green);
}
.dp__day.is-sel {
  background: var(--ink);
  color: var(--paper);
}
.dp__day.is-sel::after {
  background: var(--paper);
}
.dp__day:focus-visible {
  outline: 2px solid var(--green);
  outline-offset: -2px;
}
@media (hover: hover) and (pointer: fine) {
  .dp__nav:not(:disabled):hover,
  .dp__day:not(:disabled):not(.is-sel):hover {
    background: var(--surface-sunk);
  }
}

/* opens from the field it belongs to; closes faster than it opens */
.pop-enter-active {
  transition:
    opacity 160ms var(--ease-out),
    transform 160ms var(--ease-out);
}
.pop-leave-active {
  transition:
    opacity 110ms ease,
    transform 110ms ease;
}
.pop-enter-from,
.pop-leave-to {
  opacity: 0;
  transform: scale(0.97) translateY(-4px);
}
@media (prefers-reduced-motion: reduce) {
  .pop-enter-from,
  .pop-leave-to {
    transform: none;
  }
}
@media (max-width: 400px) {
  .dp__pop {
    width: 100%;
  }
}
</style>
