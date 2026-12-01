<script setup>
const steps = [
  { t: 'Sorğu', d: 'Kimə gedir, neçə ədəd, hansı tarixə. Formadan və ya WhatsApp-dan yazırsınız.' },
  { t: 'Konsept', d: 'Tərkib, qutu konstruksiyası və materiallarla iki istiqamət və qiymət təklif edirik.' },
  { t: 'Nümunə', d: 'Bir real dəst yığılır: rəngi, ağırlığı, açılışı əldə yoxlanır.' },
  { t: 'İstehsal', d: 'Çap, kəsim, frez, əl işi və yığım. Hər qutu ayrıca nəzərdən keçirilir.' },
  { t: 'Təhvil', d: 'Bir ünvana təhvil və ya siyahı üzrə paylanma.' }
]
</script>

<template>
  <ol class="steps">
    <li v-for="(s, i) in steps" :key="s.t" data-reveal :style="{ '--d': `${i * 50}ms` }">
      <span class="steps__n t-num">{{ i + 1 }}</span>
      <h3 class="steps__t">{{ s.t }}</h3>
      <p class="steps__d">{{ s.d }}</p>
    </li>
  </ol>
</template>

<style scoped>
.steps {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: var(--s5);
  counter-reset: step;
}
.steps li {
  padding-top: var(--s4);
  border-top: 1px solid var(--rule-strong);
}
.steps__n {
  display: block;
  font-size: 0.875rem;
  color: var(--ink-3);
  margin-bottom: var(--s6);
}
.steps__t {
  font-size: 1.1875rem;
  letter-spacing: -0.015em;
  margin-bottom: var(--s2);
}
.steps__d {
  font-size: 0.9375rem;
  color: var(--ink-2);
  line-height: 1.55;
}
@media (max-width: 1000px) {
  .steps {
    grid-template-columns: 1fr 1fr;
    row-gap: var(--s6);
  }
}
@media (max-width: 560px) {
  .steps {
    grid-template-columns: 1fr;
  }
  .steps__n {
    margin-bottom: var(--s3);
  }
}
</style>
