export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

export function formatDate(value, opts = {}) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: opts.long ? 'long' : 'short',
    year: 'numeric',
  })
}

export function stripHtml(html) {
  return String(html || '')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim()
}

export function countWords(html) {
  const text = stripHtml(html)
  if (!text) return 0
  return text.split(/\s+/).filter(Boolean).length
}

export function readingMinutes(html) {
  const words = countWords(html)
  return Math.max(1, Math.round(words / 200))
}

export function toLocalInput(value) {
  if (!value) return ''
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function fromLocalInput(value) {
  if (!value) return null
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return null
  return d.toISOString()
}

export function articleStatus(article) {
  if (!article) return 'draft'
  if (!article.published) return 'draft'
  if (article.published_at && new Date(article.published_at).getTime() > Date.now()) {
    return 'scheduled'
  }
  return 'published'
}

export function normalizePhone(value) {
  const raw = String(value || '').trim()
  if (!raw) return ''
  if (raw.startsWith('+')) return '+' + raw.replace(/\D/g, '')
  const digits = raw.replace(/\D/g, '')
  if (!digits) return ''
  // Default to India (+91) for local formats like 9876543210 or 09876543210.
  if (digits.length === 10 && /^[6-9]/.test(digits)) return '+91' + digits
  if (digits.length === 11 && digits.startsWith('0') && /^[6-9]/.test(digits.slice(1))) {
    return '+91' + digits.slice(1)
  }
  if (digits.length === 12 && digits.startsWith('91') && /^[6-9]/.test(digits.slice(2))) {
    return '+' + digits
  }
  return '+' + digits
}

export function excerpt(text, length = 160) {
  const clean = stripHtml(text)
  if (clean.length <= length) return clean
  return clean.slice(0, length).trimEnd() + '…'
}

export function safeExternalUrl(value) {
  const trimmed = String(value || '').trim()
  if (!trimmed) return ''
  return /^https?:\/\//i.test(trimmed) ? trimmed : ''
}

export function normalizeExternalUrl(value) {
  const trimmed = String(value || '').trim()
  if (!trimmed) return ''
  if (/^javascript:/i.test(trimmed) || /^data:/i.test(trimmed)) return ''
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
}
