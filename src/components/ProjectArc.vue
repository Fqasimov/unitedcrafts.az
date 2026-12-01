<script setup>
import { computed, ref } from 'vue'
import Img from './Img.vue'
import { morphFrom } from '../router.js'
import { clientName } from '../content/index.js'

const props = defineProps({ projects: { type: Array, required: true } })

const SPREAD = 26 // degrees between neighbouring tiles
const tiles = computed(() =>
  props.projects.map((p, i) => ({ ...p, a: (i - (props.projects.length - 1) / 2) * SPREAD }))
)

const active = ref(null)
const shown = computed(
  () => tiles.value.find((t) => t.slug === active.value) ?? tiles.value[Math.floor(tiles.value.length / 2)]
)

const onPick = (e, slug) => morphFrom(e.currentTarget.querySelector('.tile__frame'), `project-${slug}`)
</script>

<template>
  <div class="arc">
    <div class="arc__stage" data-reveal @mouseleave="active = null">
      <span class="arc__guide" aria-hidden="true"></span>
      <RouterLink
        v-for="(t, i) in tiles"
        :key="t.slug"
        :to="`/layiheler/${t.slug}`"
        class="tile"
        :class="{ 'is-dim': active && active !== t.slug }"
        :style="{ '--a': t.a, '--i': i }"
        @mouseenter="active = t.slug"
        @focus="active = t.slug"
        @blur="active = null"
        @click="onPick($event, t.slug)"
      >
        <span class="tile__frame">
          <Img :src="t.cover" :alt="`${clientName(t)} — ${t.title}`" ratio="1/1" sizes="220px" />
        </span>
        <span class="tile__meta">
          <span>{{ clientName(t) }}</span>
          <span class="t-meta">{{ t.title }}</span>
        </span>
      </RouterLink>
    </div>

    <p class="arc__caption" aria-live="polite">
      <Transition name="cap" mode="out-in">
        <span :key="shown.slug">
          <strong>{{ clientName(shown) }}</strong>
          <span>{{ shown.title }} · {{ shown.occasion }}</span>
        </span>
      </Transition>
    </p>
  </div>
</template>

<style scoped>
.arc {
  /* each tile turns about a pivot --r below its own centre, so all five sit
     on one circle and stay tangent to it */
  --r: clamp(320px, 31vw, 450px);
  --tile: clamp(124px, 12.4vw, 184px);
  position: relative;
}
.arc__stage {
  position: relative;
  /* centre tile + drop at ±52° + rotated half-diagonal */
  height: calc(var(--tile) * 1.21 + var(--r) * 0.385);
}
.arc__guide {
  position: absolute;
  left: 50%;
  top: calc(var(--tile) / 2 + var(--r));
  --g: calc(var(--r) - var(--tile) * 0.66);
  width: calc(var(--g) * 2);
  height: calc(var(--g) * 2);
  margin: calc(var(--g) * -1) 0 0 calc(var(--g) * -1);
  border-radius: 50%;
  border: 1px solid var(--rule);
  clip-path: inset(0 0 74% 0);
  mask-image: linear-gradient(to right, transparent, #000 22%, #000 78%, transparent);
}

.tile {
  position: absolute;
  left: 50%;
  top: 0;
  width: var(--tile);
  height: var(--tile);
  margin-left: calc(var(--tile) / -2);
  transform-origin: 50% calc(var(--r) + var(--tile) / 2);
  transform: rotate(calc(var(--a) * 1deg));
  transition: opacity var(--t-ui) ease;
  border-radius: 3px;
}
.tile__frame {
  display: block;
  overflow: hidden;
  border-radius: 3px;
  box-shadow: 0 18px 40px -26px rgb(21 27 23 / 0.55);
  transition: transform 320ms var(--ease-out);
}
.tile__meta {
  display: none;
}
.tile.is-dim {
  opacity: 0.5;
}
@media (hover: hover) and (pointer: fine) {
  /* the link stays put under the pointer; the photo inside lifts */
  .tile:hover .tile__frame,
  .tile:focus-visible .tile__frame {
    transform: translateY(-12px);
  }
}

/* the authored moment: the stack fans out once, the first time it is seen */
.js .arc__stage[data-reveal] {
  opacity: 1;
  transform: none;
  filter: none;
}
.js .arc__stage[data-reveal] .tile {
  opacity: 0;
  transform: rotate(0deg) translateY(24px);
  transition:
    transform 900ms var(--ease-out),
    opacity 500ms var(--ease-out);
  transition-delay: calc(var(--i) * 60ms);
}
.js .arc__stage[data-reveal].is-in .tile {
  opacity: 1;
  transform: rotate(calc(var(--a) * 1deg));
}
.js .arc__stage[data-reveal].is-in .tile.is-dim {
  opacity: 0.5;
  transition-delay: 0ms;
}

.arc__caption {
  margin-top: var(--s5);
  min-height: 3.2em;
  text-align: center;
}
.arc__caption > span {
  display: grid;
  gap: 2px;
}
.arc__caption strong {
  font-weight: 500;
  font-size: 1.25rem;
  letter-spacing: -0.015em;
}
.arc__caption span span {
  color: var(--ink-3);
  font-size: 0.9375rem;
}
.cap-enter-active,
.cap-leave-active {
  transition:
    opacity 160ms ease,
    transform 160ms var(--ease-out);
}
.cap-enter-from {
  opacity: 0;
  transform: translateY(4px);
}
.cap-leave-to {
  opacity: 0;
}

/* small screens: a swipeable row; the fan needs width to read */
@media (max-width: 760px) {
  .arc__stage {
    height: auto;
    display: flex;
    gap: var(--s4);
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    margin-inline: calc(var(--gutter) * -1);
    padding: 0 var(--gutter) var(--s2);
    scrollbar-width: none;
  }
  .arc__guide,
  .arc__caption {
    display: none;
  }
  .tile,
  .js .arc__stage[data-reveal] .tile,
  .js .arc__stage[data-reveal].is-in .tile {
    position: static;
    flex: 0 0 72vw;
    width: auto;
    height: auto;
    margin: 0;
    transform: none;
    opacity: 1;
    scroll-snap-align: start;
  }
  .tile__meta {
    display: grid;
    gap: 2px;
    padding-top: var(--s3);
    font-weight: 500;
  }
}

@media (prefers-reduced-motion: reduce) {
  .js .arc__stage[data-reveal] .tile {
    transform: rotate(calc(var(--a) * 1deg));
  }
}
</style>
