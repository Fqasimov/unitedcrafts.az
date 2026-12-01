<script setup>
import { site } from '../content/index.js'
</script>

<template>
  <article class="priv shell">
    <h1 class="t-h2">Məxfilik siyasəti</h1>
    <p class="t-meta">Bu mətn ilkin variantdır və hüquqi yoxlamadan keçməlidir.</p>

    <h2 class="t-h3">Hansı məlumatları alırıq</h2>
    <p class="t-body">
      Təklif formasında yazdığınız ad, şirkət, telefon və ya e-poçt, sifariş haqqında
      qeydlər və əlavə etdiyiniz fayl (loqo və ya brif).
    </p>

    <h2 class="t-h3">Nə üçün istifadə edirik</h2>
    <p class="t-body">
      Yalnız sorğunuza cavab vermək, təklif hazırlamaq və sifarişi icra etmək üçün.
      Məlumatları üçüncü tərəflərə satmırıq və reklam məqsədilə ötürmürük.
    </p>

    <h2 class="t-h3">Nə qədər saxlayırıq</h2>
    <p class="t-body">
      Sorğular sifariş başa çatandan sonra bir il saxlanılır, sonra silinir. İstəsəniz,
      əvvəl də silə bilərik.
    </p>

    <h2 class="t-h3">Əlaqə</h2>
    <p class="t-body">
      Məlumatlarınızla bağlı sual və ya silinmə tələbi üçün
      <a :href="`mailto:${site.email}`" class="link">{{ site.email }}</a> ünvanına yazın.
    </p>
  </article>
</template>

<style scoped>
.priv {
  display: grid;
  gap: var(--s4);
  max-width: 720px;
  padding-block: clamp(32px, 6vw, 88px) var(--section);
}
.priv h2 {
  margin-top: var(--s5);
}
</style>
