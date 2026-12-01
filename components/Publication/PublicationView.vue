<template>
  <section class="container mx-auto px-6 py-10">
    <!-- Breadcrumb -->
    <nav
      class="text-sm text-ink-soft"
      aria-label="Breadcrumb"
    >
      <NuxtLink
        to="/insecta_mundi"
        class="hover:text-senary"
        ><i>Insecta Mundi</i></NuxtLink
      >
      <template v-if="year">
        <span class="mx-1.5 opacity-50">/</span>
        <NuxtLink
          :to="{ path: '/insecta_mundi', query: { year } }"
          class="hover:text-senary"
          >{{ year }}</NuxtLink
        >
      </template>
      <template v-if="publication.issue">
        <span class="mx-1.5 opacity-50">/</span>
        <span>No. {{ publication.issue }}</span>
      </template>
    </nav>

    <div class="mt-4 grid lg:grid-cols-12 gap-10">
      <!-- Main column -->
      <article class="lg:col-span-8 min-w-0">
        <p class="text-xs uppercase tracking-[0.14em] font-semibold text-senary flex flex-wrap items-center gap-x-2 gap-y-1">
          <i class="normal-case tracking-normal text-sm">Insecta Mundi</i>
          <template v-if="publication.issue"><span class="opacity-40">·</span><span>No. {{ publication.issue }}</span></template>
          <template v-if="publication.date"><span class="opacity-40">·</span><span>Published {{ longDate(publication.date) }}</span></template>
          <span class="opacity-40">·</span>
          <span class="inline-flex items-center gap-1 rounded-full bg-quaternary/20 px-2 py-0.5 text-[0.65rem] text-ink">Open access</span>
        </p>
        <h1
          class="mt-2 font-serif font-bold text-3xl sm:text-4xl leading-tight text-ink"
          v-html="publication.title"
        />

        <div
          v-if="publication?.categories?.length"
          class="mt-4 flex flex-wrap gap-1.5"
        >
          <NuxtLink
            v-for="category in publication.categories"
            :key="category"
            :to="{ path: '/insecta_mundi', query: { search: category } }"
            class="text-xs px-2.5 py-1 rounded-full bg-secondary/60 text-ink hover:bg-secondary"
            :title="`More articles on ${category}`"
          >
            {{ category }}
          </NuxtLink>
        </div>

        <!-- Authors: one line of names, numbered affiliations below (journal style) -->
        <div
          v-if="authorList.length"
          class="mt-6"
        >
          <p class="text-lg leading-relaxed text-ink">
            <template
              v-for="(au, i) in authorList"
              :key="i"
            >
              <span class="whitespace-nowrap"
                ><NuxtLink
                  :to="{ path: '/insecta_mundi', query: { search: au.name } }"
                  class="font-semibold hover:text-senary hover:underline"
                  :title="`All Insecta Mundi papers by ${au.name}`"
                  >{{ au.name }}</NuxtLink
                ><sup
                  v-if="au.aff && affiliations.length > 1"
                  class="ml-0.5 text-senary font-semibold"
                  >{{ au.aff }}</sup
                ><a
                  v-if="au.orcid"
                  :href="au.orcid"
                  target="_blank"
                  rel="noopener"
                  class="ml-1 inline-block align-[-2px]"
                  :title="`ORCID of ${au.name}: ${au.orcid.replace(/^https?:\/\/orcid.org\//, '')}`"
                  ><img
                    src="/images/orcid.svg"
                    :alt="`ORCID of ${au.name}`"
                    class="w-4 h-4"
                    loading="lazy" /></a
              ></span
              ><span v-if="i < authorList.length - 2">, </span
              ><span v-else-if="i === authorList.length - 2"> and </span>
            </template>
          </p>
          <ol
            v-if="affiliations.length"
            class="mt-3 space-y-1 text-sm text-ink-soft leading-snug"
          >
            <li
              v-for="(aff, i) in affiliations"
              :key="i"
              class="flex gap-2"
            >
              <sup
                v-if="affiliations.length > 1"
                class="mt-2 text-senary font-semibold"
                >{{ i + 1 }}</sup
              >
              <span :class="{ 'line-clamp-1': !fullAddresses && aff.length > 90 }">{{ aff }}</span>
            </li>
          </ol>
          <button
            v-if="affiliations.some((a) => a.length > 90)"
            type="button"
            class="mt-1 text-xs font-semibold text-senary hover:underline"
            @click="fullAddresses = !fullAddresses"
          >
            {{ fullAddresses ? 'Shorter addresses' : 'Show full addresses' }}
          </button>
        </div>

        <!-- Identifiers -->
        <dl class="mt-6 grid gap-2 text-sm">
          <div
            v-if="publication.doi"
            class="flex flex-wrap gap-2"
          >
            <dt class="font-semibold text-ink w-24">DOI</dt>
            <dd>
              <a
                :href="normalizedDoi(publication.doi)"
                target="_blank"
                rel="noopener noreferrer"
                class="text-senary hover:underline break-all"
                >{{ publication.doi }}</a
              >
            </dd>
          </div>
          <div
            v-if="publication.zoobank"
            class="flex flex-wrap gap-2"
          >
            <dt class="font-semibold text-ink w-24">ZooBank</dt>
            <dd>
              <a
                :href="zoobankUrl(publication.zoobank)"
                target="_blank"
                rel="noopener noreferrer"
                class="text-senary hover:underline break-all"
                >{{ publication.zoobank }}</a
              >
            </dd>
          </div>
        </dl>

        <div
          v-if="publication.comment"
          class="mt-6 p-4 border-l-4 border-quaternary bg-paper rounded-r-lg"
        >
          <p class="font-semibold text-senary">Note</p>
          <p
            class="mt-1 text-ink"
            v-html="publication.comment"
          />
        </div>

        <div class="mt-8 prose prose-neutral max-w-none prose-headings:font-serif prose-a:text-senary">
          <template v-if="publication.abstract">
            <h2>Abstract</h2>
            <p v-html="publication.abstract" />
          </template>

          <div
            v-if="publication?.keywords?.length"
            class="not-prose mt-4 flex flex-wrap items-center gap-1.5"
          >
            <span class="mr-1 text-xs uppercase tracking-wider font-semibold text-ink-soft">Keywords</span>
            <NuxtLink
              v-for="(keyword, index) in publication.keywords"
              :key="index"
              :to="{ path: '/insecta_mundi', query: { search: plain(keyword) } }"
              class="text-xs px-2.5 py-1 rounded-full border border-rule bg-white text-ink hover:border-quaternary hover:text-senary"
              :title="`Articles with the keyword ${plain(keyword)}`"
              ><span v-html="keyword"
            /></NuxtLink>
          </div>

          <template v-if="publication.resumen">
            <h2>Resumen</h2>
            <p v-html="publication.resumen" />
          </template>

          <template v-if="publication.references?.length">
            <h2>
              References <span class="text-base font-sans font-normal text-ink-soft">({{ publication.references.length }})</span>
            </h2>
            <ul class="!pl-0 list-none text-[0.95rem]">
              <li
                v-for="(reference, i) in shownReferences"
                :key="i"
                class="!pl-0"
              >
                <span class="font-semibold">{{ reference.authors }} {{ reference.year }}. </span>
                <span v-html="reference.title" />
                <span v-if="reference.pages">
                  <template v-if="/p/i.test(reference.pages)">. {{ reference.pages }}</template>
                  <template v-else>: {{ reference.pages }}. </template>
                </span>
                <a
                  v-if="reference.doi"
                  :href="normalizedDoi(reference.doi)"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="break-all"
                  >{{ normalizedDoi(reference.doi) }}</a
                >
                <span v-if="reference.url">
                  Available at
                  <a
                    :href="normalizedUrl(reference.url)"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="break-all"
                    >{{ reference.url }}</a
                  >
                </span>
                <span v-if="reference.access"> {{ reference.access }}</span>
              </li>
            </ul>
            <button
              v-if="publication.references.length > REF_LIMIT"
              type="button"
              class="not-prose mt-2 text-sm font-semibold text-senary hover:underline"
              @click="allRefs = !allRefs"
            >
              {{ allRefs ? 'Show fewer references' : `Show all ${publication.references.length} references` }}
            </button>
          </template>
        </div>

        <section
          v-if="related?.length"
          class="mt-12 border-t border-rule pt-6"
        >
          <h2 class="font-serif text-xl font-semibold text-ink">
            More on {{ relatedTopic }} in <i>Insecta Mundi</i>
          </h2>
          <ul class="mt-4 grid sm:grid-cols-2 gap-4">
            <li
              v-for="r in related"
              :key="r._path"
            >
              <NuxtLink
                :to="r._path"
                class="block h-full rounded-xl border border-rule bg-paper p-4 hover:border-quaternary"
              >
                <p class="text-xs text-ink-soft">No. {{ r.issue }} · {{ String(r.date || '').slice(0, 4) }}</p>
                <p
                  class="mt-1 font-semibold text-ink leading-snug line-clamp-3"
                  v-html="r.title"
                />
                <p class="mt-1 text-sm text-ink-soft line-clamp-1">{{ shortAuthors(r.authors) }}</p>
              </NuxtLink>
            </li>
          </ul>
          <NuxtLink
            :to="{ path: '/insecta_mundi', query: { search: relatedTopic } }"
            class="mt-3 inline-block text-sm font-semibold text-senary hover:underline"
            >All articles on {{ relatedTopic }} →</NuxtLink
          >
        </section>

        <button
          type="button"
          class="mt-10 inline-flex items-center gap-1.5 text-sm font-semibold text-ink hover:text-senary"
          @click="goBack"
        >
          <IconArrowLeft class="h-4" />
          Back
        </button>
      </article>

      <!-- Sidebar -->
      <aside class="lg:col-span-4">
        <div class="lg:sticky lg:top-20 space-y-4">
          <div class="rounded-xl border border-rule bg-paper p-5 space-y-3">
            <a
              v-if="publication.download"
              :href="publication.download"
              target="_blank"
              rel="noopener"
              class="flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-full bg-ink text-white font-semibold hover:bg-senary transition-colors"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                class="w-5 h-5"
                aria-hidden="true"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M12 4v11m0 0l-4-4m4 4l4-4M5 20h14"
                />
              </svg>
              Full-text PDF
            </a>
            <button
              type="button"
              class="flex items-center justify-center gap-2 w-full px-4 py-2 rounded-full border border-rule bg-white text-sm font-medium text-ink hover:border-quaternary hover:text-senary"
              @click="copyLink"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                class="w-4 h-4"
                aria-hidden="true"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1"
                />
              </svg>
              {{ linkCopied ? 'Link copied ✓' : 'Copy link to this article' }}
            </button>
            <a
              v-if="publication.zoobank"
              :href="zoobankUrl(publication.zoobank)"
              target="_blank"
              rel="noopener"
              class="flex items-center justify-center gap-2 w-full px-4 py-2 rounded-full border border-rule bg-white text-sm font-medium text-ink hover:border-quaternary hover:text-senary"
              title="The nomenclatural record of this article in ZooBank"
              >ZooBank record ↗</a
            >
            <p
              v-if="publication.originalissue"
              class="text-sm text-ink-soft text-center"
            >
              Related original publication
              <NuxtLink
                :to="publication.linkedoriginalurl"
                class="font-semibold text-senary hover:underline"
                >{{ publication.originalissue }}</NuxtLink
              >
            </p>

            <a
              v-if="publication.revised"
              :href="publication.revised"
              target="_blank"
              rel="noopener"
              class="flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-full bg-otenary text-white font-semibold hover:bg-senary transition-colors"
            >
              Revised manuscript
            </a>
            <p
              v-if="publication.linkedissueurl"
              class="text-sm text-ink-soft text-center"
            >
              See the related <b>erratum</b> in
              <NuxtLink
                :to="publication.linkedissueurl"
                class="font-semibold text-senary hover:underline"
                >{{ publication.linkedissue }}</NuxtLink
              >
            </p>

            <a
              v-for="(supp, index) in supplements"
              :key="index"
              :href="suppUrl(supp)"
              target="_blank"
              rel="noopener"
              class="flex items-center justify-center w-full px-4 py-2 rounded-full border border-rule bg-white text-sm font-medium text-ink hover:border-quaternary hover:text-senary"
              >{{ suppLabel(supp, index) }}</a
            >

            <dl class="grid grid-cols-2 gap-3 pt-2 text-sm">
              <div v-if="publication.issue">
                <dt class="text-xs uppercase tracking-wider text-ink-soft">Number</dt>
                <dd class="font-semibold text-ink">{{ publication.issue }}</dd>
              </div>
              <div v-if="publication.pagination">
                <dt class="text-xs uppercase tracking-wider text-ink-soft">Pages</dt>
                <dd class="font-semibold text-ink">{{ String(publication.pagination).replace(/(\d)-(\d)/g, '$1–$2') }}</dd>
              </div>
              <div v-if="publication.date">
                <dt class="text-xs uppercase tracking-wider text-ink-soft">Published</dt>
                <dd class="font-semibold text-ink">{{ publication.date }}</dd>
              </div>
              <div v-if="publication.reviseddate">
                <dt class="text-xs uppercase tracking-wider text-ink-soft">Unofficial revised version</dt>
                <dd class="font-semibold text-ink">{{ publication.reviseddate }}</dd>
              </div>
            </dl>
          </div>

          <div class="rounded-xl border border-rule bg-white p-5">
            <div class="flex items-center justify-between">
              <h2 class="font-serif text-lg font-semibold text-ink">How to cite</h2>
              <button
                type="button"
                class="text-xs font-semibold px-2.5 py-1 rounded-full border border-rule hover:border-quaternary hover:text-senary"
                @click="copyCitation"
              >
                {{ copied ? 'Copied ✓' : 'Copy' }}
              </button>
            </div>
            <div
              ref="citationRef"
              class="mt-3"
            >
              <PublicationCite
                class="text-sm text-ink"
                :publication="publication"
              />
            </div>
            <PublicationCitationDowload
              class="mt-3 text-sm"
              :publication="publication"
            />
          </div>
        </div>
      </aside>
    </div>
  </section>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import PublicationCitationDowload from './PublicationCitationDowload.vue'

const props = defineProps({
  publication: {
    type: Object,
    required: true
  },
  // a few other articles on the same group (set by the article page)
  related: {
    type: Array,
    default: () => []
  },
  relatedTopic: {
    type: String,
    default: ''
  }
})

const plain = (h = '') => String(h).replace(/<[^>]+>/g, '').trim()
const fullName = ({ first_name, last_name, suffix }) =>
  [first_name, last_name].filter(Boolean).join(' ') + (suffix ? `, ${suffix}` : '')

// Unique affiliations, numbered in order of first appearance
const affiliations = computed(() => {
  const out = []
  for (const a of props.publication.authors || []) {
    const aff = String(a.affiliation || '').trim()
    if (aff && !out.includes(aff)) out.push(aff)
  }
  return out
})
const authorList = computed(() =>
  (props.publication.authors || []).map((a) => {
    const aff = String(a.affiliation || '').trim()
    return { name: fullName(a), orcid: a.orcid || '', aff: aff ? affiliations.value.indexOf(aff) + 1 : 0 }
  })
)
const fullAddresses = ref(false)

// Supplementary files with a real link only (empty placeholders in the markdown are skipped)
const supplements = computed(() => {
  const list = Array.isArray(props.publication.supplementary) ? props.publication.supplementary : []
  return list.filter((x) => (typeof x === 'string' ? x.trim() : String(x?.url || '').trim()))
})

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
function longDate(d) {
  const [y, m, day] = String(d).split('-').map(Number)
  return y && m ? `${day ? `${day} ` : ''}${MONTHS[m - 1]} ${y}` : d
}

function shortAuthors(list = []) {
  const last = list.map((a) => a.last_name).filter(Boolean)
  return last.length > 2 ? `${last[0]} et al.` : last.join(' & ')
}

const linkCopied = ref(false)
function copyLink() {
  if (!import.meta.client) return
  navigator.clipboard.writeText(window.location.href).then(() => {
    linkCopied.value = true
    setTimeout(() => (linkCopied.value = false), 1500)
  })
}

const router = useRouter()

const citationRef = ref(null)
const copied = ref(false)

// Long reference lists are folded after the first REF_LIMIT entries
const REF_LIMIT = 15
const allRefs = ref(false)
const shownReferences = computed(() =>
  allRefs.value ? props.publication.references : (props.publication.references || []).slice(0, REF_LIMIT)
)

const year = computed(() => props.publication.date?.slice(0, 4))

const zoobankUrl = (lsid) => {
  const parts = lsid.split(':')
  const idPart = parts.slice(4).join(':')
  return `https://zoobank.org/References/${idPart}`
}

function normalizedUrl(url) {
  if (!url) return ''
  return url.startsWith('http://') || url.startsWith('https://') ? url : 'https://' + url
}

function normalizedDoi(doi) {
  if (!doi) return ''
  const clean = String(doi).replace(/^doi:\s*/i, '').trim()
  return clean.startsWith('http://') || clean.startsWith('https://') ? clean : `https://doi.org/${clean}`
}

function copyCitation() {
  if (!citationRef.value) return
  navigator.clipboard.writeText(citationRef.value.innerText.trim()).then(() => {
    copied.value = true
    setTimeout(() => (copied.value = false), 1500)
  })
}

function goBack() {
  if (import.meta.client && window.history.length > 1) router.back()
  else router.push('/insecta_mundi')
}

function suppUrl(supp) {
  return typeof supp === 'string' ? supp : supp.url
}

function suppLabel(supp, index) {
  return typeof supp === 'string' ? `Supplementary material ${index + 1}` : supp.label
}
</script>
