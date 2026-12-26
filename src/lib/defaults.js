export const defaultSettings = {
  site_name: 'Anshuman Aryan',
  tagline: 'Sports, screen and everything in between, written daily.',
  hero: {
    kicker: 'Writer · Sports & Entertainment',
    title: 'Anshuman Aryan',
    subtitle: 'Sports, screen and everything in between, written daily.',
    cta_label: 'Read the latest',
    cta_link: '/sports',
    image_url: '',
  },
  footer: {
    text: 'Sports, screen and everything in between.',
    note: 'Written with care.',
  },
  social: {
    twitter: '',
    instagram: '',
    linkedin: '',
    youtube: '',
    x: '',
  },
  contact: {
    email: '',
    phone: '',
    location: '',
  },
  seo: {
    title: 'Anshuman Aryan — Sports & Entertainment Writer',
    description:
      'Stories from the stadium and the screen — sports, entertainment and everything in between by Anshuman Aryan.',
    og_image: '',
  },
  about: {
    kicker: 'About me',
    title: 'The writer behind the words',
    content:
      '<p>I am a digital content and copywriter experienced in sports media, SEO, web content and lead-generation-focused copy.</p>',
    image_url: '',
  },
  editorial: {},
}

function isPlainObject(value) {
  return value && typeof value === 'object' && !Array.isArray(value)
}

export function mergeSettings(stored) {
  if (!isPlainObject(stored)) return { ...defaultSettings }
  const merged = { ...defaultSettings }
  for (const key of Object.keys(defaultSettings)) {
    if (isPlainObject(defaultSettings[key])) {
      merged[key] = { ...defaultSettings[key], ...(isPlainObject(stored[key]) ? stored[key] : {}) }
    } else if (stored[key] !== undefined) {
      merged[key] = stored[key]
    }
  }
  for (const key of Object.keys(stored)) {
    if (!(key in merged)) merged[key] = stored[key]
  }
  return merged
}

export const defaultCategories = [
  {
    id: 'sports',
    slug: 'sports',
    name: 'Sports',
    kicker: 'Stories from the stadium',
    description: 'Match-ups, moments and the people behind the game.',
    accent: '#2457d6',
    sort_order: 1,
    is_active: true,
    subcategories: [
      { id: 'sports-nfl', name: 'NFL', slug: 'nfl', sort_order: 1 },
      { id: 'sports-ufc', name: 'UFC', slug: 'ufc', sort_order: 2 },
      { id: 'sports-cfb', name: 'College Football', slug: 'college-football', sort_order: 3 },
      { id: 'sports-nba', name: 'NBA', slug: 'nba', sort_order: 4 },
    ],
  },
  {
    id: 'entertainment',
    slug: 'entertainment',
    name: 'Entertainment',
    kicker: 'Stories from the screen',
    description: 'Movies, web series and the culture around them.',
    accent: '#0a1f44',
    sort_order: 2,
    is_active: true,
    subcategories: [
      { id: 'ent-movies', name: 'Movies', slug: 'movies', sort_order: 1 },
      { id: 'ent-web', name: 'Web Series', slug: 'web-series', sort_order: 2 },
    ],
  },
]
