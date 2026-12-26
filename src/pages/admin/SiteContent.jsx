import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useToast } from '../../context/ToastContext'
import { useSEO } from '../../hooks/useSEO'
import { mergeSettings, defaultSettings } from '../../lib/defaults'
import RichTextEditor from '../../components/RichTextEditor'
import ImageField from '../../components/admin/ImageField'
import { PageHeader, Card, Button, Field, inputClass } from '../../components/admin/AdminUI'
import { PageLoader } from '../../components/Loading'

export default function SiteContent() {
  const toast = useToast()
  const [settings, setSettings] = useState(defaultSettings)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useSEO({ title: 'Site content — Content Studio' })

  useEffect(() => {
    let cancelled = false
    async function load() {
      const { data, error: err } = await supabase
        .from('site_settings')
        .select('data')
        .eq('id', 1)
        .maybeSingle()
      if (cancelled) return
      if (err) setError(err.message)
      else setSettings(mergeSettings(data?.data))
      setLoading(false)
    }
    load()
    return () => {
      cancelled = true
    }
  }, [])

  function setTop(key, value) {
    setSettings((prev) => ({ ...prev, [key]: value }))
  }

  function setSection(section, key, value) {
    setSettings((prev) => ({ ...prev, [section]: { ...prev[section], [key]: value } }))
  }

  async function save() {
    setSaving(true)
    setError('')
    const { error: err } = await supabase
      .from('site_settings')
      .upsert({ id: 1, data: settings, updated_at: new Date().toISOString() }, { onConflict: 'id' })
    setSaving(false)
    if (err) {
      setError(err.message)
      toast.error(err.message)
      return
    }
    toast.success('Site content saved')
  }

  if (loading) return <PageLoader label="Loading site content…" />

  return (
    <>
      <PageHeader
        kicker="Website"
        title="Site content"
        description="Edit the hero, about page, footer, contact details, social links and default SEO — no code needed."
        actions={
          <Button onClick={save} disabled={saving}>
            {saving ? 'Saving…' : 'Save all changes'}
          </Button>
        }
      />

      {error && (
        <p className="mb-5 rounded-sm border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      )}

      <div className="space-y-6">
        <Card title="Brand" description="Site name and tagline used across the header and footer.">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Site name">
              <input
                value={settings.site_name || ''}
                onChange={(e) => setTop('site_name', e.target.value)}
                className={inputClass}
              />
            </Field>
            <Field label="Tagline">
              <input
                value={settings.tagline || ''}
                onChange={(e) => setTop('tagline', e.target.value)}
                className={inputClass}
              />
            </Field>
          </div>
        </Card>

        <Card title="Home hero" description="The first thing visitors see on the homepage.">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Kicker">
              <input
                value={settings.hero.kicker || ''}
                onChange={(e) => setSection('hero', 'kicker', e.target.value)}
                className={inputClass}
              />
            </Field>
            <Field label="Hero title">
              <input
                value={settings.hero.title || ''}
                onChange={(e) => setSection('hero', 'title', e.target.value)}
                className={inputClass}
              />
            </Field>
            <Field label="Subtitle" className="md:col-span-2">
              <textarea
                value={settings.hero.subtitle || ''}
                onChange={(e) => setSection('hero', 'subtitle', e.target.value)}
                rows={2}
                className={inputClass + ' resize-y'}
              />
            </Field>
            <Field label="Primary button label">
              <input
                value={settings.hero.cta_label || ''}
                onChange={(e) => setSection('hero', 'cta_label', e.target.value)}
                className={inputClass}
              />
            </Field>
            <Field label="Primary button link" hint="e.g. /sports, /category/sports or /portfolio">
              <input
                value={settings.hero.cta_link || ''}
                onChange={(e) => setSection('hero', 'cta_link', e.target.value)}
                className={inputClass}
              />
            </Field>
            <div className="md:col-span-2 md:max-w-md">
              <ImageField
                label="Hero background image (optional)"
                value={settings.hero.image_url || ''}
                onChange={(url) => setSection('hero', 'image_url', url)}
              />
            </div>
          </div>
        </Card>

        <Card title="About page" description="Shown on /about and summarised in the portfolio intro.">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Kicker">
              <input
                value={settings.about.kicker || ''}
                onChange={(e) => setSection('about', 'kicker', e.target.value)}
                className={inputClass}
              />
            </Field>
            <Field label="Heading">
              <input
                value={settings.about.title || ''}
                onChange={(e) => setSection('about', 'title', e.target.value)}
                className={inputClass}
              />
            </Field>
          </div>

          <div className="mt-4 grid gap-6 md:grid-cols-[minmax(0,1fr)_260px]">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/55">About content</p>
              <div className="mt-1.5">
                <RichTextEditor
                  value={settings.about.content || ''}
                  onChange={(html) => setSection('about', 'content', html)}
                  placeholder="Write about yourself…"
                />
              </div>
            </div>
            <ImageField
              label="Portrait / about image"
              value={settings.about.image_url || ''}
              onChange={(url) => setSection('about', 'image_url', url)}
              aspect="aspect-[4/5]"
            />
          </div>
        </Card>

        <Card title="Contact details">
          <div className="grid gap-4 md:grid-cols-3">
            <Field label="Email">
              <input
                type="email"
                value={settings.contact.email || ''}
                onChange={(e) => setSection('contact', 'email', e.target.value)}
                className={inputClass}
              />
            </Field>
            <Field label="Phone">
              <input
                value={settings.contact.phone || ''}
                onChange={(e) => setSection('contact', 'phone', e.target.value)}
                className={inputClass}
              />
            </Field>
            <Field label="Location">
              <input
                value={settings.contact.location || ''}
                onChange={(e) => setSection('contact', 'location', e.target.value)}
                className={inputClass}
              />
            </Field>
          </div>
        </Card>

        <Card title="Social links" description="Leave blank to hide a link from the footer.">
          <div className="grid gap-4 md:grid-cols-2">
            {[
              ['twitter', 'Twitter / X URL'],
              ['instagram', 'Instagram URL'],
              ['linkedin', 'LinkedIn URL'],
              ['youtube', 'YouTube URL'],
            ].map(([key, label]) => (
              <Field key={key} label={label}>
                <input
                  value={settings.social[key] || ''}
                  onChange={(e) => setSection('social', key, e.target.value)}
                  placeholder="https://"
                  className={inputClass}
                />
              </Field>
            ))}
          </div>
        </Card>

        <Card title="Footer">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Footer line">
              <input
                value={settings.footer.text || ''}
                onChange={(e) => setSection('footer', 'text', e.target.value)}
                className={inputClass}
              />
            </Field>
            <Field label="Second footer note">
              <input
                value={settings.footer.note || ''}
                onChange={(e) => setSection('footer', 'note', e.target.value)}
                className={inputClass}
              />
            </Field>
          </div>
        </Card>

        <Card title="Default SEO">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Default page title">
              <input
                value={settings.seo.title || ''}
                onChange={(e) => setSection('seo', 'title', e.target.value)}
                className={inputClass}
              />
            </Field>
            <Field label="Default description">
              <input
                value={settings.seo.description || ''}
                onChange={(e) => setSection('seo', 'description', e.target.value)}
                className={inputClass}
              />
            </Field>
            <div className="md:max-w-md">
              <ImageField
                label="Default social share image"
                value={settings.seo.og_image || ''}
                onChange={(url) => setSection('seo', 'og_image', url)}
              />
            </div>
          </div>
        </Card>

        <div className="flex justify-end pb-6">
          <Button onClick={save} disabled={saving}>
            {saving ? 'Saving…' : 'Save all changes'}
          </Button>
        </div>
      </div>
    </>
  )
}
