import { createClient } from '@supabase/supabase-js'

function escapeXml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

export default async function handler(req, res) {
  const url = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL
  const key = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY
  const host = req.headers['x-forwarded-host'] || req.headers.host || 'anshuman-aryan.vercel.app'
  const proto = req.headers['x-forwarded-proto'] || 'https'
  const siteUrl = `${proto}://${host}`.replace(/\/$/, '')

  if (!url || !key) {
    res.statusCode = 500
    res.setHeader('Content-Type', 'text/plain; charset=utf-8')
    res.end('Missing Supabase environment variables for RSS feed.')
    return
  }

  const supabase = createClient(url, key)
  const [{ data: settingsRow }, { data: articles }] = await Promise.all([
    supabase.from('site_settings').select('data').eq('id', 1).maybeSingle(),
    supabase
      .from('articles')
      .select('title, slug, summary, category, subcategory, published_at, created_at')
      .eq('published', true)
      .or(`published_at.is.null,published_at.lte.${new Date().toISOString()}`)
      .order('published_at', { ascending: false, nullsFirst: false })
      .limit(50),
  ])

  const siteName = settingsRow?.data?.site_name || 'Anshuman Aryan'
  const description =
    settingsRow?.data?.seo?.description ||
    settingsRow?.data?.tagline ||
    'Stories from the stadium and the screen.'

  const items = (articles || [])
    .map((a) => {
      const link = `${siteUrl}/article/${encodeURIComponent(a.slug)}`
      const pubDate = new Date(a.published_at || a.created_at || Date.now()).toUTCString()
      const cat = a.subcategory || a.category || ''
      return `    <item>
      <title>${escapeXml(a.title)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${escapeXml(pubDate)}</pubDate>${cat ? `\n      <category>${escapeXml(cat)}</category>` : ''}
      <description>${escapeXml(a.summary || '')}</description>
    </item>`
    })
    .join('\n')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(siteName)}</title>
    <link>${escapeXml(siteUrl)}</link>
    <description>${escapeXml(description)}</description>
    <language>en</language>
    <atom:link href="${escapeXml(siteUrl + '/api/rss')}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`

  res.statusCode = 200
  res.setHeader('Content-Type', 'application/rss+xml; charset=utf-8')
  res.setHeader('Cache-Control', 's-maxage=900, stale-while-revalidate=3600')
  res.end(xml)
}
