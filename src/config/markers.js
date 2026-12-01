// Marker icons are served locally: the old Firebase Storage URLs are dead (Spark plan, HTTP 402).
const base = import.meta.env.BASE_URL + 'markers/'

const categories = {
  Histoire: { icon: base + 'histoire.svg', color: '#741d89' },
  Culte: { icon: base + 'culte.svg', color: '#a21414' },
  Nature: { icon: base + 'nature.svg', color: '#539312' },
  Culture: { icon: base + 'culture.svg', color: '#e66f13' },
  Parc: { icon: base + 'parc.svg', color: '#d9d217' },
}

const fallback = { icon: base + 'default.svg', color: '#435368' }

export const categoryMarker = (category) => categories[category] || fallback
export const meIcon = base + 'me.svg'
export const flagIcon = base + 'flag.svg'
export const pocoIcon = base + 'poco.svg'
