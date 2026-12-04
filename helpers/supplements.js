// Supplementary files of an article, keeping only real ones: the markdown often has an
// empty placeholder (supplementary: '' or a { label: '', url: '' } entry), which must not
// show a button. Accepts a single URL string, a list of URLs, or a list of { label, url }.
export function realSupplements(value) {
  const list = Array.isArray(value) ? value : value ? [value] : []
  return list.filter((x) => String(typeof x === 'string' ? x : x?.url || '').trim())
}
