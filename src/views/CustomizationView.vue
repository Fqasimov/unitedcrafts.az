<script setup>
import { computed, defineAsyncComponent, onMounted, reactive, ref } from 'vue'
import Img from '../components/Img.vue'
import { shapes, sizes, colors, finishes, items } from '../data/briefOptions.js'
import { watchReveal } from '../lib/reveal.js'

/* three.js only loads once someone scrolls to the builder */
const BoxPreview = defineAsyncComponent(() => import('../components/BoxPreview.vue'))

const root = ref(null)
const builder = ref(null)
const showBuilder = ref(false)

onMounted(() => {
  watchReveal(root.value)
  const io = new IntersectionObserver(
    ([e]) => {
      if (e.isIntersecting) {
        showBuilder.value = true
        io.disconnect()
      }
    },
    { rootMargin: '400px 0px' }
  )
  io.observe(builder.value)
})

const sections = [
  {
    id: 'konstruksiya',
    label: 'Qutu konstruksiyası',
    title: 'Qutunun necə açıldığı hədiyyənin yarısıdır',
    text: 'Sürgülü çekmecə, ortadan açılan iki qanad, maqnit qapaq, pəncərəli ev forması. Konstruksiyanı hədiyyənin ölçüsünə və açılış anına görə seçirik, sonra içini yuvalarla kəsirik.',
    photos: [
      { src: '/uploads/azparking-open.jpg', cap: 'İki mərtəbəli sürgülü qutu, kəsilmiş yuvalar' },
      { src: '/uploads/azintelecom-closed.jpg', cap: 'Mərkəzdən açılan ikiqanadlı qutu' },
      { src: '/uploads/meqa-open.jpg', cap: 'Qapaqlı qutu, kağız yonqar dolğu' }
    ]
  },
  {
    id: 'material',
    label: 'Məhsul və material',
    title: 'Kağız, ağac, metal — əldə hiss olunan',
    text: 'Tekstur və kətan kağız, palıd və qoz ağacı, frezlənmiş metal tutacaqlar. Hədiyyənin özünü də hazırlayırıq: taxta nimçələr, çərçivələr, əl boyası.',
    photos: [
      { src: '/uploads/wood-tray-hand.jpg', cap: 'Palıd, CNC frez və əl cilası' },
      { src: '/uploads/wood-tray-open.jpg', cap: 'Bölmələr hədiyyənin özünə görə kəsilir' }
    ]
  },
  {
    id: 'loqo',
    label: 'Loqo tətbiqi',
    title: 'Loqo bir dəfə və yerində',
    text: 'Qızıl və gümüş folqa ştamp, qabartma, tonda çap, ağacda lazer həkki. Loqonu qutunun ən sakit yerinə qoyuruq ki, brend qışqırmasın, tanınsın.',
    photos: [
      { src: '/uploads/azintelecom-detail.jpg', cap: 'Tekstur kağızda gümüş folqa' },
      { src: '/uploads/azparking-closed.jpg', cap: 'Ağ loqo, tonda qar naxışı' }
    ]
  },
  {
    id: 'kart',
    label: 'Təbrik kartı',
    title: 'Kart qutunun səsidir',
    text: 'Təbrik kartını brendin dilində yazır, qutunun ölçüsünə kəsir, folqa və ya rəngli çapla hazırlayırıq. Çərçivəyə qoyulub masada qala da bilər.',
    photos: [
      { src: '/uploads/meqa-frame.jpg', cap: 'Çərçivədə 2026 təbrik kartı' },
      { src: '/uploads/azparking-open.jpg', cap: 'Qızıl folqalı kart, dəstin mərkəzində' }
    ]
  }
]

/* builder */
const cfg = reactive({ shape: 'lid', size: 'm', color: 'forest', finish: 'gold', items: ['notebook', 'pen'] })
const toggle = (id) => {
  const i = cfg.items.indexOf(id)
  i === -1 ? cfg.items.push(id) : cfg.items.splice(i, 1)
}
const lbl = (list, id) => list.find((o) => o.id === id)?.label
const summary = computed(() =>
  [
    `Qutu: ${lbl(shapes, cfg.shape)}`,
    `Ölçü: ${lbl(sizes, cfg.size)}`,
    `Rəng: ${lbl(colors, cfg.color)}`,
    `Çap: ${lbl(finishes, cfg.finish)}`,
    `İçində: ${cfg.items.map((i) => lbl(items, i)).join(', ') || '—'}`
  ].join('; ')
)
</script>

<template>
  <div ref="root">
    <header class="head shell">
      <h1 class="t-display">Fərdiləşdirmə</h1>
      <p class="t-lead">
        Hər sifariş brendin rəngindən, tirajından və hədiyyənin kimə getdiyindən başlayır.
        Bunlar dəyişdirə biləcəyiniz hissələrdir.
      </p>
      <nav class="jump" aria-label="Bölmələr">
        <RouterLink v-for="s in sections" :key="s.id" :to="{ hash: `#${s.id}` }" class="link">{{ s.label }}</RouterLink>
        <RouterLink :to="{ hash: '#maket' }" class="link">3D maket</RouterLink>
      </nav>
    </header>

    <section v-for="s in sections" :id="s.id" :key="s.id" class="section rule-top">
      <div class="shell split">
        <p class="split__label">{{ s.label }}</p>
        <div class="split__body">
          <h2 class="t-h2" data-reveal>{{ s.title }}</h2>
          <p class="t-body sec__text" data-reveal style="--d: 60ms">{{ s.text }}</p>
        </div>
      </div>
      <div class="shell photos" :class="`photos--${s.photos.length}`">
        <figure v-for="(ph, i) in s.photos" :key="ph.src + i" class="photo" data-reveal :style="{ '--d': `${i * 60}ms` }">
          <Img :src="ph.src" :alt="ph.cap" ratio="4/5" sizes="(max-width: 760px) 92vw, 33vw" />
          <figcaption class="t-meta">{{ ph.cap }}</figcaption>
        </figure>
      </div>
    </section>

    <section id="maket" ref="builder" class="section builder">
      <div class="shell split">
        <p class="split__label">3D maket</p>
        <div class="split__body">
          <h2 class="t-h2">Qutunu özünüz yığın</h2>
          <p class="t-body sec__text">
            Təxmini maketdir: ölçü, rəng və tərkibi görmək üçün. Real materiallar və
            dəqiq ölçülər nümunə mərhələsində təsdiqlənir.
          </p>
        </div>
      </div>

      <div class="shell bld">
        <div class="bld__view">
          <span class="badge">Konsept vizualı</span>
          <BoxPreview v-if="showBuilder" :config="cfg" />
        </div>

        <div class="bld__opts">
          <fieldset>
            <legend>Konstruksiya</legend>
            <div class="opts">
              <button v-for="s in shapes" :key="s.id" class="o" :aria-pressed="cfg.shape === s.id" @click="cfg.shape = s.id">{{ s.label }}</button>
            </div>
          </fieldset>
          <fieldset>
            <legend>Ölçü</legend>
            <div class="opts">
              <button v-for="s in sizes" :key="s.id" class="o" :aria-pressed="cfg.size === s.id" @click="cfg.size = s.id">
                {{ s.label }} <span class="t-num">{{ s.note }}</span>
              </button>
            </div>
          </fieldset>
          <fieldset>
            <legend>Rəng <span>{{ lbl(colors, cfg.color) }}</span></legend>
            <div class="sw">
              <button
                v-for="c in colors"
                :key="c.id"
                :aria-pressed="cfg.color === c.id"
                :aria-label="c.label"
                :title="c.label"
                @click="cfg.color = c.id"
              >
                <i :style="{ background: c.hex }"></i>
              </button>
            </div>
          </fieldset>
          <fieldset>
            <legend>Loqo</legend>
            <div class="opts">
              <button v-for="f in finishes" :key="f.id" class="o" :aria-pressed="cfg.finish === f.id" @click="cfg.finish = f.id">{{ f.label }}</button>
            </div>
          </fieldset>
          <fieldset>
            <legend>İçindəkilər <span>{{ cfg.items.length }} seçilib</span></legend>
            <div class="opts">
              <button v-for="it in items" :key="it.id" class="o" :aria-pressed="cfg.items.includes(it.id)" @click="toggle(it.id)">{{ it.label }}</button>
            </div>
          </fieldset>

          <RouterLink :to="{ path: '/elaqe', query: { maket: summary } }" class="btn">
            Bu seçimlərlə təklif al
          </RouterLink>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.head {
  display: grid;
  gap: var(--s5);
  padding-block: clamp(32px, 6vw, 88px) var(--s8);
}
.jump {
  display: flex;
  flex-wrap: wrap;
  gap: var(--s2) var(--s5);
  margin-top: var(--s3);
  font-size: 0.9375rem;
}
.sec__text {
  margin-top: var(--s4);
}
.photos {
  margin-top: var(--s8);
  display: grid;
  gap: var(--s5);
}
.photos--3 {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
.photos--2 {
  grid-template-columns: repeat(12, minmax(0, 1fr));
}
.photos--2 .photo:first-child {
  grid-column: 4 / 8;
}
.photos--2 .photo:last-child {
  grid-column: 8 / 12;
}
.photo {
  margin: 0;
  display: grid;
  gap: var(--s3);
}

.builder {
  background: var(--surface);
}
.bld {
  margin-top: var(--s8);
  display: grid;
  grid-template-columns: 1.3fr 1fr;
  gap: var(--s7);
  align-items: start;
}
.bld__view {
  position: relative;
  aspect-ratio: 5 / 4;
  border-radius: 2px;
  overflow: hidden;
  background: var(--surface-sunk);
  position: sticky;
  top: 96px;
}
.badge {
  position: absolute;
  left: var(--s4);
  top: var(--s4);
  z-index: 2;
  padding: 4px 10px;
  border-radius: 3px;
  background: var(--ink);
  color: var(--paper);
  font-size: 0.8125rem;
}
.bld__opts {
  display: grid;
  gap: var(--s6);
}
fieldset {
  margin: 0;
  padding: 0;
  border: 0;
  display: grid;
  gap: var(--s3);
}
legend {
  padding: 0;
  margin-bottom: var(--s3);
  font-weight: 500;
  font-size: 0.9375rem;
}
legend span {
  font-weight: 400;
  color: var(--ink-3);
  margin-left: 6px;
}
.opts {
  display: flex;
  flex-wrap: wrap;
  gap: var(--s2);
}
.o {
  min-height: 40px;
  padding: 0 14px;
  border-radius: 4px;
  box-shadow: inset 0 0 0 1px var(--rule-strong);
  font-size: 0.9375rem;
  background: var(--paper);
  transition:
    background-color var(--t-ui) ease,
    color var(--t-ui) ease,
    transform var(--t-press) var(--ease-out);
}
.o span {
  font-size: 0.8125rem;
  color: var(--ink-3);
  margin-left: 4px;
}
.o[aria-pressed='true'] {
  background: var(--ink);
  color: var(--paper);
  box-shadow: none;
}
.o[aria-pressed='true'] span {
  color: var(--deep-2);
}
.o:active {
  transform: scale(0.97);
}
@media (hover: hover) and (pointer: fine) {
  .o[aria-pressed='false']:hover {
    background: var(--surface-sunk);
  }
}
.sw {
  display: flex;
  flex-wrap: wrap;
  gap: var(--s2);
}
.sw button {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  box-shadow: inset 0 0 0 1px transparent;
  transition: box-shadow var(--t-ui) ease;
}
.sw i {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  box-shadow: inset 0 0 0 1px rgb(21 27 23 / 0.16);
}
.sw button[aria-pressed='true'] {
  box-shadow: inset 0 0 0 1.5px var(--ink);
}

@media (max-width: 900px) {
  .photos--3 {
    grid-template-columns: 1fr 1fr;
  }
  .photos--2 .photo:first-child {
    grid-column: 1 / 7;
  }
  .photos--2 .photo:last-child {
    grid-column: 7 / -1;
  }
  .bld {
    grid-template-columns: 1fr;
  }
  .bld__view {
    position: relative;
    top: 0;
  }
}
@media (max-width: 560px) {
  .photos--3 {
    grid-template-columns: 1fr;
  }
}
</style>
