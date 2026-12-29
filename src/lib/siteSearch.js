export function normalizeSiteSearch(value) {
  return value.normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLocaleLowerCase('vi')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

// The original stable slug retains earlier names without shipping the review table.
export function microscopeTerms(item) {
  return [item.name,item.model,item.brand,item.slug,item.seoName,item.seoTitle,
    ['LMD6','LMD7'].includes(item.model) ? 'vi phẫu cắt laser' : '',
    item.id==='hafusi3x0lmj' ? 'kim tương' : '',
    item.id==='jopto8gur3t4' ? 'kính hiển vi kỹ thuật số' : '',
    item.id==='fcjckll1dnjy' ? 'THUNDER Imager Cell' : '',
    item.id==='7yje5e70ep7d' ? 'FSC FSM súng đạn' : ''].filter(Boolean).join(' ')
}

const terminology = [
  [/\b(?:doc|soi|quan sat) (?:lam|tieu ban) mo benh hoc\b/g, 'doc tieu ban mo benh hoc'],
  [/\b(?:teaching|educational) microscope\b/g, 'kinh hien vi giang day'],
  [/\bday hoc\b/g, 'giang day'],
  [/\b(?:dung de |dung trong |cho |phuc vu )(?=doc tieu ban mo benh hoc\b|giang day\b)/g, ''],
  [/\b(?:pathology microscope|histopathology microscope)\b/g, 'kinh hien vi giai phau benh'],
  [/\b(?:soi nguoc|dao nguoc|inverted)\b/g,'dao nguoc'],
  [/\b(?:ban phau tich(?: benh pham)?|ban cat dai the|grossing (?:station|table)|trimming station)\b/g, 'ban phau tich'],
  [/\b(?:may xu ly mo(?: benh pham)?|may chuyen mo|tissue processor|tissue processing machine)\b/g, 'may xu ly mo'],
  [/\b(?:may duc (?:mo|benh pham)(?: benh pham)?|tram duc mo|tissue embedding (?:station|center|centre)|embedding station)\b/g, 'may duc mo'],
  [/\b(?:may cat (?:lat mo|vi the)|may cat mo|microtome)\b/g, 'may cat lat mo'],
  [/\b(?:be (?:cang|trai) mo|tissue (?:flotation|floating) bath|histology water bath)\b/g, 'be cang mo'],
  [/\b(?:ban say (?:lam kinh|lam|tieu ban)|slide (?:dryer|warmer))\b/g, 'ban say tieu ban'],
  [/\b(?:may (?:dan|phu) (?:lamen|lam kinh)|coverslipper|cover slipper)\b/g, 'may dan lamen'],
  [/\b(?:may in (?:ma vach |laser )?cassette|cassette printer)\b/g, 'may in cassette'],
  [/\b(?:may in (?:ma vach |laser )?(?:lam kinh|tieu ban)|slide printer)\b/g, 'may in lam kinh'],
  [/\b(?:may quet (?:lam kinh|tieu ban)|(?:whole )?slide scanner)\b/g, 'may quet tieu ban'],
  [/\b(?:hoa mo mien dich|immunohistochemistry|ihc)\b/g, 'hoa mo mien dich'],
  [/\b(?:may nhuom (?:tieu ban|lam kinh)|slide stainer)\b/g, 'may nhuom tieu ban'],
  [/\b(?:kinh hien vi ky thuat so|digital microscope)\b/g, 'kinh hien vi ky thuat so'],
  [/\b(?:kinh hien vi quang hoc|light microscope|optical microscope)\b/g, 'kinh hien vi quang hoc'],
  [/\b(?:kinh hien vi so sanh|comparison microscope)\b/g, 'kinh hien vi so sanh'],
  [/\b(?:lam kinh tich dien(?: duong)?|positively charged (?:microscope )?slides?)\b/g, 'lam kinh tich dien'],
  [/\b(?:lamen phu (?:tieu ban|lam kinh)|cover ?slips?)\b/g, 'lamen'],
  [/\b(?:sap parafin|paraffin wax|sap paraffin)\b/g, 'sap parafin'],
]

export function normalizeSearchTerms(value) {
  return terminology.reduce((text, [phrase, replacement]) => text.replace(phrase, replacement), normalizeSiteSearch(value))
}

function containsSearchTerms(query, haystack) {
  const compact = haystack.replace(/ /g, '')
  return query.split(/\s+/).every(term => haystack.includes(term) || compact.includes(term))
}

// Match application words in H1 even when the brand and model split the phrase.
// Keep the order and whole words so a long description cannot outrank the heading.
function headingMatch(query, heading) {
  const words = normalizeSearchTerms(query).split(' ')
  if (words.length < 2) return false
  let next = 0
  for (const word of normalizeSearchTerms(heading).split(' ')) {
    if (word === words[next] && ++next === words.length) return true
  }
  return false
}

export function siteSearchRank(query, title, identifiers = [], heading = '') {
  const raw = normalizeSiteSearch(query)
  if (!raw) return 0
  const compact = raw.replace(/ /g, '')
  const text = normalizeSiteSearch(title)
  if (identifiers.some(id => normalizeSiteSearch(id).replace(/ /g, '') === compact)) return 5
  if (text === raw || (heading && normalizeSiteSearch(heading) === raw)) return 4
  if (text.includes(raw) || text.replace(/ /g, '').includes(compact)) return 3
  if (normalizeSearchTerms(title).includes(normalizeSearchTerms(query))) return 2
  if (heading && headingMatch(query, heading)) return 1
  return 0
}

export function matchesSiteSearch(query, ...fields) {
  const normalizedQuery = normalizeSiteSearch(query)
  if (/^dm ?il(?:m| ?led)$/.test(normalizedQuery)) {
    return fields.some(field=>field && normalizeSiteSearch(field).replace(/ /g,'').includes(normalizedQuery.replace(/ /g,'')))
  }
  if (!normalizedQuery) return true
  const input = fields.filter(Boolean).join(' ')
  return containsSearchTerms(normalizedQuery, normalizeSiteSearch(input))
    || containsSearchTerms(normalizeSearchTerms(query), normalizeSearchTerms(input))
}
