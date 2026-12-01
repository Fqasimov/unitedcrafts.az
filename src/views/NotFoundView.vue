<template>
  <section class="nf shell">
    <h1 class="t-display">Bu səhifə tapılmadı</h1>
    <p class="t-lead">Ünvan dəyişmiş və ya konsept kataloqdan çıxarılmış ola bilər.</p>
    <div class="nf__acts">
      <RouterLink to="/kataloq" class="btn">Kataloqa keç</RouterLink>
      <RouterLink to="/" class="btn btn--ghost">Ana səhifə</RouterLink>
    </div>
  </section>
</template>

<style scoped>
.nf {
  display: grid;
  justify-items: start;
  gap: var(--s5);
  padding-block: var(--s10) var(--section);
}
.nf__acts {
  display: flex;
  gap: var(--s3);
}
</style>
