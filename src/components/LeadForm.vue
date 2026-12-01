<script setup>
import { computed, nextTick, reactive, ref } from 'vue'
import { filters } from '../content/index.js'
import { submitLead, LEAD_MODE } from '../lib/lead.js'
import { whatsappHref, onWhatsApp, mailHref } from '../lib/contact.js'

const props = defineProps({
  /* what the request is about, e.g. "Konsept: İkiqanadlı qutu" — passed in
     from a concept or project page so the studio sees it with the request */
  subject: { type: String, default: '' },
  idPrefix: { type: String, default: 'f' }
})
const emit = defineEmits(['clear-subject'])

const QUANTITIES = ['1–49', '50–99', '100–299', '300–499', '500–999', '1000+']
const UNSURE = 'Hələ dəqiqləşməyib'
const MAX_MB = 15

const f = reactive({
  ad: '',
  sirket: '',
  telefon: '',
  email: '',
  say: '',
  budce: '',
  tarix: '',
  tarixNamelum: false,
  fursat: '',
  qeyd: '',
  bot: ''
})
const file = ref(null)
const errors = reactive({})
const state = ref('idle') // idle | sending | sent | failed
const openedAt = Date.now()
const formEl = ref(null)

const id = (k) => `${props.idPrefix}-${k}`
const today = new Date().toISOString().slice(0, 10)

/* The native date field writes its own placeholder in the visitor's system
   language (дд.мм.гггг, mm/dd/yyyy…). Its text is hidden and this overlay
   speaks Azerbaijani instead; the browser's calendar still does the picking. */
const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avqust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr']
const dateLabel = computed(() => {
  if (!f.tarix) return ''
  const [y, m, d] = f.tarix.split('-').map(Number)
  return `${d} ${MONTHS[m - 1]} ${y}`
})
function openPicker(e) {
  try {
    e.target.showPicker?.()
  } catch {}
}

function validate() {
  for (const k of Object.keys(errors)) delete errors[k]
  if (!f.ad.trim()) errors.ad = 'Adınızı yazın.'
  if (!f.sirket.trim()) errors.sirket = 'Şirkətin adını yazın.'
  const phone = f.telefon.replace(/\D/g, '')
  const mail = f.email.trim()
  if (!phone && !mail) errors.elaqe = 'Telefon və ya e-poçtdan birini yazın — cavabı ora göndərəcəyik.'
  if (phone && phone.length < 7) errors.telefon = 'Nömrə qısa görünür. Kodla birlikdə yazın, məsələn 050 123 45 67.'
  if (mail && !/^\S+@\S+\.\S+$/.test(mail)) errors.email = 'E-poçt ünvanı tam deyil, məsələn ad@sirket.az.'
  if (f.budce && (Number(f.budce) <= 0 || Number.isNaN(Number(f.budce))))
    errors.budce = 'Büdcəni rəqəmlə yazın və ya boş saxlayın.'
  return Object.keys(errors).length === 0
}

function onFile(e) {
  const picked = e.target.files?.[0]
  delete errors.fayl
  if (!picked) return
  if (picked.size > MAX_MB * 1024 * 1024) {
    errors.fayl = `Fayl ${MAX_MB} MB-dan böyükdür. Kiçik versiyanı əlavə edin və ya e-poçtla göndərin.`
    e.target.value = ''
    return
  }
  file.value = picked
}

function clearFile() {
  file.value = null
  const input = formEl.value?.querySelector('input[type=file]')
  if (input) input.value = ''
}

async function submit() {
  // honeypot filled, or submitted faster than a person can type: drop quietly
  if (f.bot || Date.now() - openedAt < 2500) {
    state.value = 'sent'
    return
  }
  if (!validate()) {
    await nextTick()
    formEl.value?.querySelector('[aria-invalid="true"]')?.focus()
    return
  }
  state.value = 'sending'
  try {
    await submitLead(
      {
        ad: f.ad.trim(),
        sirket: f.sirket.trim(),
        telefon: f.telefon.trim(),
        email: f.email.trim(),
        say: f.say || UNSURE,
        budce: f.budce ? `${f.budce} AZN` : '',
        tarix: f.tarixNamelum || !f.tarix ? UNSURE : f.tarix,
        fursat: f.fursat,
        qeyd: f.qeyd.trim(),
        movzu: props.subject
      },
      file.value
    )
    state.value = 'sent'
  } catch {
    state.value = 'failed'
  }
}

const sizeLabel = computed(() => (file.value ? `${(file.value.size / 1024 / 1024).toFixed(1)} MB` : ''))
</script>

<template>
  <div class="lead">
    <Transition name="swap" mode="out-in">
      <div v-if="state === 'sent'" key="sent" class="lead__done" role="status">
        <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
          <circle cx="20" cy="20" r="19" stroke="currentColor" stroke-width="1.5" />
          <path d="M12 20.5l5.5 5.5L28 15" stroke="currentColor" stroke-width="1.75" />
        </svg>
        <h3 class="t-h3">Sorğunuz qəbul olundu</h3>
        <p class="t-body">
          Bir iş günü ərzində {{ f.email || f.telefon || 'göstərdiyiniz əlaqə' }} vasitəsilə
          konsept və qiymət təklifi ilə qayıdacağıq.
        </p>
        <p v-if="LEAD_MODE === 'preview'" class="lead__preview">
          Bu önizləmədir: sorğu heç yerə göndərilmədi. Saytı yayımlayanda forma
          paneldə saxlanacaq və e-poçt bildirişi gələcək.
        </p>
      </div>

      <form v-else key="form" ref="formEl" class="lead__form" novalidate @submit.prevent="submit">
        <div v-if="subject" class="lead__subject">
          <span>{{ subject }}</span>
          <button type="button" aria-label="Mövzunu sil" @click="emit('clear-subject')">
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.5" /></svg>
          </button>
        </div>

        <div class="grid">
          <div class="field">
            <label :for="id('ad')">Ad <span class="req">*</span></label>
            <input :id="id('ad')" v-model="f.ad" autocomplete="name" :aria-invalid="!!errors.ad" :aria-describedby="errors.ad ? id('ad-e') : undefined" />
            <p v-if="errors.ad" :id="id('ad-e')" class="err">{{ errors.ad }}</p>
          </div>
          <div class="field">
            <label :for="id('sirket')">Şirkət <span class="req">*</span></label>
            <input :id="id('sirket')" v-model="f.sirket" autocomplete="organization" :aria-invalid="!!errors.sirket" :aria-describedby="errors.sirket ? id('sirket-e') : undefined" />
            <p v-if="errors.sirket" :id="id('sirket-e')" class="err">{{ errors.sirket }}</p>
          </div>

          <fieldset class="field field--wide">
            <legend>Əlaqə <span class="hint">telefon və ya e-poçt — biri kifayətdir</span></legend>
            <div class="grid">
              <div>
                <label :for="id('tel')" class="sr-only">Telefon</label>
                <input :id="id('tel')" v-model="f.telefon" type="tel" inputmode="tel" autocomplete="tel" placeholder="Telefon" :aria-invalid="!!(errors.telefon || errors.elaqe)" />
                <p v-if="errors.telefon" class="err">{{ errors.telefon }}</p>
              </div>
              <div>
                <label :for="id('email')" class="sr-only">E-poçt</label>
                <input :id="id('email')" v-model="f.email" type="email" inputmode="email" autocomplete="email" placeholder="E-poçt" :aria-invalid="!!(errors.email || errors.elaqe)" />
                <p v-if="errors.email" class="err">{{ errors.email }}</p>
              </div>
            </div>
            <p v-if="errors.elaqe" class="err">{{ errors.elaqe }}</p>
          </fieldset>

          <fieldset class="field field--wide">
            <legend>Təxmini say</legend>
            <div class="chips" role="radiogroup">
              <label v-for="q in [...QUANTITIES, UNSURE]" :key="q" class="chip">
                <input v-model="f.say" type="radio" :name="id('say')" :value="q" />
                <span class="t-num">{{ q }}</span>
              </label>
            </div>
          </fieldset>

          <div class="field">
            <label :for="id('budce')">Bir hədiyyə üçün büdcə <span class="hint">istəyə bağlı</span></label>
            <div class="suffix">
              <input :id="id('budce')" v-model="f.budce" type="number" min="1" inputmode="numeric" :aria-invalid="!!errors.budce" />
              <span aria-hidden="true">AZN</span>
            </div>
            <p v-if="errors.budce" class="err">{{ errors.budce }}</p>
          </div>

          <div class="field">
            <label :for="id('tarix')">Təhvil tarixi</label>
            <div class="date" :class="{ 'is-empty': !f.tarix, 'is-off': f.tarixNamelum }">
              <input
                :id="id('tarix')"
                v-model="f.tarix"
                type="date"
                :min="today"
                :disabled="f.tarixNamelum"
                :aria-describedby="id('tarix-v')"
                @click="openPicker"
              />
              <span :id="id('tarix-v')" class="date__face" aria-hidden="true">
                {{ dateLabel || 'gg.aa.iiii' }}
              </span>
            </div>
            <label class="check">
              <input v-model="f.tarixNamelum" type="checkbox" />
              <span>Hələ dəqiqləşməyib</span>
            </label>
          </div>

          <div class="field">
            <label :for="id('fursat')">Fürsət <span class="hint">istəyə bağlı</span></label>
            <select :id="id('fursat')" v-model="f.fursat">
              <option value="">Seçin</option>
              <option v-for="o in filters.occasions" :key="o.id" :value="o.label">{{ o.label }}</option>
              <option value="Digər">Digər</option>
            </select>
          </div>

          <div class="field">
            <span class="label">Loqo və ya brif <span class="hint">istəyə bağlı</span></span>
            <label class="file" :class="{ 'has-file': file }">
              <input type="file" accept=".pdf,.png,.jpg,.jpeg,.svg,.ai,.eps,.zip" @change="onFile" />
              <span v-if="!file">Fayl seçin · {{ MAX_MB }} MB-a qədər</span>
              <span v-else class="file__name">{{ file.name }} <em class="t-num">{{ sizeLabel }}</em></span>
            </label>
            <button v-if="file" type="button" class="link file__clear" @click="clearFile">Faylı sil</button>
            <p v-if="errors.fayl" class="err">{{ errors.fayl }}</p>
          </div>

          <div class="field field--wide">
            <label :for="id('qeyd')">Qısa qeyd <span class="hint">istəyə bağlı</span></label>
            <textarea :id="id('qeyd')" v-model="f.qeyd" rows="4" placeholder="Kimə gedir, nə hiss etdirməlidir, bəyəndiyiniz bir şey varsa…"></textarea>
          </div>

          <!-- honeypot: people never see it; bots fill it -->
          <div class="hp" aria-hidden="true">
            <label>Bu sahəni boş saxlayın <input v-model="f.bot" name="bot-field" tabindex="-1" autocomplete="off" /></label>
          </div>
        </div>

        <div class="lead__foot">
          <button class="btn" type="submit" :disabled="state === 'sending'">
            {{ state === 'sending' ? 'Göndərilir…' : 'Sorğunu göndər' }}
          </button>
          <p class="t-meta">
            Göndərməklə <RouterLink to="/mexfilik" class="link">məxfilik siyasəti</RouterLink> ilə razılaşırsınız.
          </p>
        </div>

        <p v-if="state === 'failed'" class="lead__fail" role="alert">
          Sorğu göndərilmədi — bağlantıda problem ola bilər. Yenidən cəhd edin və ya
          <a class="link" :href="whatsappHref({ title: subject })" target="_blank" rel="noopener" @click="onWhatsApp('form-error')()">WhatsApp</a>,
          <a class="link" :href="mailHref()">e-poçt</a> ilə yazın.
        </p>
      </form>
    </Transition>
  </div>
</template>

<style scoped>
.lead__form {
  display: grid;
  gap: var(--s6);
}
.lead__subject {
  justify-self: start;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 8px 8px 8px 14px;
  border-radius: 4px;
  background: var(--surface-sunk);
  font-size: 0.9375rem;
}
.lead__subject button {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: 3px;
  transition: background-color var(--t-ui) ease;
}
.lead__subject svg {
  width: 14px;
  height: 14px;
}
@media (hover: hover) and (pointer: fine) {
  .lead__subject button:hover {
    background: var(--rule);
  }
}

.grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--s5) var(--s5);
}
.grid--tight {
  gap: var(--s3);
}
.field {
  display: grid;
  align-content: start;
  gap: var(--s2);
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
}
.field--wide {
  grid-column: 1 / -1;
}
.field > label,
.field > legend,
.label {
  font-size: 0.9375rem;
  font-weight: 500;
  padding: 0;
  margin-bottom: 0;
}
.field > legend {
  margin-bottom: var(--s2);
}
.req {
  color: var(--green);
}
.hint {
  font-weight: 400;
  color: var(--ink-3);
  font-size: 0.875rem;
  margin-left: 6px;
}

input:not([type='radio']):not([type='checkbox']):not([type='file']),
select,
textarea {
  width: 100%;
  min-height: 48px;
  padding: 12px 14px;
  background: var(--surface);
  border: 1px solid var(--rule-strong);
  border-radius: 4px;
  font-size: 1rem;
  transition:
    border-color var(--t-ui) ease,
    box-shadow var(--t-ui) ease;
}
textarea {
  resize: vertical;
  line-height: 1.5;
}
input::placeholder,
textarea::placeholder {
  color: var(--ink-3);
}
input:focus,
select:focus,
textarea:focus {
  outline: none;
  border-color: var(--green);
  box-shadow: 0 0 0 3px rgb(47 74 60 / 0.14);
}
input[aria-invalid='true'] {
  border-color: var(--error);
}
input:disabled {
  opacity: 0.45;
}
select {
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M4 6l4 4 4-4' fill='none' stroke='%23545b56' stroke-width='1.5'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 12px center;
  background-size: 16px;
  padding-right: 40px;
}

.date {
  position: relative;
}
/* hide the browser's own text in every engine; keep the calendar icon */
.date input {
  color: transparent;
  cursor: pointer;
}
.date input::-webkit-datetime-edit {
  color: transparent;
}
/* includes the focus highlight on the active day/month segment */
.date input::-webkit-datetime-edit-fields-wrapper {
  opacity: 0;
}
.date input::-webkit-calendar-picker-indicator {
  opacity: 0.55;
  cursor: pointer;
}
.date__face {
  position: absolute;
  left: 15px;
  top: 50%;
  translate: 0 -50%;
  pointer-events: none;
  font-size: 1rem;
  color: var(--ink);
}
.date.is-empty .date__face {
  color: var(--ink-3);
  letter-spacing: 0.04em;
}
.date.is-off .date__face {
  opacity: 0.45;
}

.suffix {
  position: relative;
}
.suffix span {
  position: absolute;
  right: 14px;
  top: 50%;
  translate: 0 -50%;
  color: var(--ink-3);
  font-size: 0.9375rem;
  pointer-events: none;
}
.suffix input {
  padding-right: 56px !important;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: var(--s2);
}
.chip input,
.check input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}
.chip span {
  display: inline-flex;
  align-items: center;
  min-height: 40px;
  padding: 0 14px;
  border-radius: 4px;
  box-shadow: inset 0 0 0 1px var(--rule-strong);
  font-size: 0.9375rem;
  cursor: pointer;
  transition:
    background-color var(--t-ui) ease,
    color var(--t-ui) ease,
    box-shadow var(--t-ui) ease;
}
.chip input:checked + span {
  background: var(--ink);
  color: var(--paper);
  box-shadow: inset 0 0 0 1px var(--ink);
}
.chip input:focus-visible + span,
.check input:focus-visible + span {
  outline: 2px solid var(--green);
  outline-offset: 2px;
}
@media (hover: hover) and (pointer: fine) {
  .chip input:not(:checked) + span:hover {
    background: var(--surface-sunk);
  }
}

.check {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  justify-self: start;
  font-size: 0.9375rem;
  color: var(--ink-2);
  cursor: pointer;
  min-height: 32px;
}
.check span::before {
  content: '';
  display: inline-block;
  width: 18px;
  height: 18px;
  margin-right: 10px;
  vertical-align: -4px;
  border-radius: 3px;
  box-shadow: inset 0 0 0 1px var(--rule-strong);
  background: var(--surface) center / 12px no-repeat;
  transition: background-color var(--t-ui) ease;
}
.check input:checked + span::before {
  background-color: var(--ink);
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12'%3E%3Cpath d='M2.5 6.2l2.3 2.3 4.7-5' fill='none' stroke='%23f3efe8' stroke-width='1.6'/%3E%3C/svg%3E");
}

.field > .file {
  position: relative;
  display: flex;
  align-items: center;
  min-height: 48px;
  padding: 0 14px;
  border: 1px dashed var(--rule-strong);
  border-radius: 4px;
  background: var(--surface);
  color: var(--ink-2);
  font-size: 0.9375rem;
  cursor: pointer;
  transition: border-color var(--t-ui) ease;
}
.file input {
  position: absolute;
  inset: 0;
  opacity: 0;
  cursor: pointer;
}
.file:focus-within {
  border-color: var(--green);
}
.file.has-file {
  border-style: solid;
  color: var(--ink);
}
.file__name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.file__name em {
  font-style: normal;
  color: var(--ink-3);
  margin-left: 6px;
}
.file__clear {
  justify-self: start;
  font-size: 0.875rem;
  color: var(--ink-2);
}
@media (hover: hover) and (pointer: fine) {
  .file:hover {
    border-color: var(--ink-2);
  }
}

.err {
  font-size: 0.875rem;
  color: var(--error);
}
.hp {
  position: absolute;
  left: -9999px;
  width: 1px;
  height: 1px;
  overflow: hidden;
}

.lead__foot {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--s3) var(--s5);
}
.lead__fail {
  padding: var(--s4);
  border-radius: 4px;
  background: rgb(155 44 44 / 0.07);
  color: var(--error);
  font-size: 0.9375rem;
}

.lead__done {
  display: grid;
  justify-items: start;
  gap: var(--s4);
  padding: var(--s7) 0;
}
.lead__done svg {
  width: 40px;
  height: 40px;
  color: var(--green);
}
.lead__preview {
  max-width: 54ch;
  padding: var(--s3) var(--s4);
  border-radius: 4px;
  background: var(--surface-sunk);
  font-size: 0.875rem;
  color: var(--ink-2);
}

.swap-enter-active,
.swap-leave-active {
  transition:
    opacity var(--t-overlay) var(--ease-out),
    transform var(--t-overlay) var(--ease-out);
}
.swap-enter-from {
  opacity: 0;
  transform: translateY(8px);
}
.swap-leave-to {
  opacity: 0;
}

@media (max-width: 640px) {
  .grid {
    grid-template-columns: 1fr;
  }
  .grid--tight {
    grid-template-columns: 1fr;
  }
}
</style>
