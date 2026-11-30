<template>
  <PublicationView
    v-if="data"
    :publication="data"
    :related="related || []"
    :related-topic="relatedTopic"
  />
</template>

<script setup>
import { useScholarMeta } from '~/composables/useScholarMeta'
import { IM_LIST_FIELDS } from '~/helpers/contentFields'

const route = useRoute()
const { data } = await useAsyncData(`im-${route.params.year}-${route.params.month}-${route.params.slug}`, () =>
  queryContent('insecta_mundi', route.params.year, route.params.month, route.params.slug).findOne()
)

if (!data.value) {
  throw createError({ statusCode: 404, statusMessage: 'Article not found', fatal: true })
}

// "More on …": the most specific group of the article (e.g. the family), else the order
const cats = data.value.categories || []
const relatedTopic = cats.length ? cats[Math.min(1, cats.length - 1)] : ''
const { data: related } = await useAsyncData(`im-related-${route.params.slug}`, async () => {
  if (!relatedTopic) return []
  const list = await queryContent('insecta_mundi')
    .where({ categories: { $contains: relatedTopic }, _path: { $ne: data.value._path } })
    .sort({ date: -1 })
    .only(IM_LIST_FIELDS)
    .limit(4)
    .find()
  return list
})

// Google Scholar / reference managers
useScholarMeta(data.value, {
  journal: 'Insecta Mundi',
  issn: ['0749-6737', '1942-1354'],
  issue: data.value.issue
})
</script>
