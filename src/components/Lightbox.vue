<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import Img from './Img.vue'
import manifest from '../generated/images.json'

const ratioOf = (src) => (manifest[src] ? manifest[src].w / manifest[src].h : 1)

const props = defineProps({
  items: { type: Array, required: true }, // [{ src, alt, render? }]
  index: { type: Number, default: -1 }
})
const emit = defineEmits(['update:index'])

const dlg = ref(null)
const current = computed(() => props.items[props.index])
const many = computed(() => props.items.length > 1)

watch(
  () => props.index,
  async (i) => {
    await nextTick()
    if (i >= 0 && !dlg.value.open) dlg.value.showModal()
    if (i < 0 && dlg.value?.open) dlg.value.close()
  }
)

const go = (d) => emit('update:index', (props.index + d + props.items.length) % props.items.length)
const close = () => emit('update:index', -1)

function onKey(e) {
  if (!many.value) return
  if (e.key === 'ArrowRight') go(1)
  if (e.key === 'ArrowLeft') go(-1)
}
</script>

<template>
  <dialog ref="dlg" class="lb" aria-label="Foto qalereya" @close="close" @keydown="onKey" @click.self="close">
    <div v-if="current" class="lb__inner">
      <Transition name="lbimg" mode="out-in">
        <figure :key="current.src" class="lb__fig" :style="{ '--r': ratioOf(current.src) }">
          <Img :src="current.src" :alt="current.alt" sizes="92vw" eager />
          <figcaption>
            <span v-if="current.render" class="lb__render">Konsept vizualı</span>
            {{ current.alt }}
          </figcaption>
        </figure>
      </Transition>

      <div class="lb__bar">
        <span v-if="many" class="t-num">{{ index + 1 }} / {{ items.length }}</span>
        <div class="lb__btns">
          <template v-if="many">
            <button aria-label="Əvvəlki" @click="go(-1)">
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3L5 8l5 5" fill="none" stroke="currentColor" stroke-width="1.5" /></svg>
            </button>
            <button aria-label="Növbəti" @click="go(1)">
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.5" /></svg>
            </button>
          </template>
          <button aria-label="Bağla" @click="close">
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" stroke-width="1.5" /></svg>
          </button>
        </div>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.lb {
  width: 100vw;
  height: 100dvh;
  max-width: none;
  max-height: none;
  margin: 0;
  padding: 0;
  border: 0;
  background: rgb(14 19 16 / 0.94);
  color: var(--paper);
}
.lb[open] {
  animation: lb-in var(--t-overlay) var(--ease-out);
}
.lb::backdrop {
  background: transparent;
}
@keyframes lb-in {
  from {
    opacity: 0;
  }
}
.lb__inner {
  height: 100%;
  display: grid;
  grid-template-rows: 1fr auto;
  padding: var(--s5) var(--gutter) var(--s4);
  pointer-events: none;
}
.lb__fig {
  margin: 0;
  display: grid;
  place-items: center;
  align-content: center;
  gap: var(--s3);
  min-height: 0;
  pointer-events: auto;
}
.lb__fig :deep(.img) {
  width: min(100%, calc((100dvh - 150px) * var(--r, 1)));
  max-height: calc(100dvh - 150px);
  background-color: transparent;
}
.lb__fig :deep(img) {
  object-fit: contain;
}
figcaption {
  font-size: 0.9375rem;
  color: var(--deep-2);
  text-align: center;
}
.lb__render {
  display: inline-block;
  margin-right: 8px;
  padding: 2px 8px;
  border-radius: 3px;
  background: rgb(243 239 232 / 0.14);
  color: var(--paper);
  font-size: 0.8125rem;
}
.lb__bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: var(--s4);
  pointer-events: auto;
  color: var(--deep-2);
  font-size: 0.9375rem;
}
.lb__btns {
  display: flex;
  gap: var(--s2);
  margin-left: auto;
}
.lb__btns button {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 4px;
  color: var(--paper);
  box-shadow: inset 0 0 0 1px rgb(243 239 232 / 0.22);
  transition:
    background-color var(--t-ui) ease,
    transform var(--t-press) var(--ease-out);
}
.lb__btns button:active {
  transform: scale(0.97);
}
.lb__btns svg {
  width: 16px;
  height: 16px;
}
@media (hover: hover) and (pointer: fine) {
  .lb__btns button:hover {
    background: rgb(243 239 232 / 0.1);
  }
}

.lbimg-enter-active,
.lbimg-leave-active {
  transition:
    opacity 200ms ease,
    transform 240ms var(--ease-out);
}
.lbimg-enter-from {
  opacity: 0;
  transform: scale(0.98);
}
.lbimg-leave-to {
  opacity: 0;
}
</style>
