// Supabase Edge Function: send-newsletter
// Sends an editorial "Sunday Letter" to active subscribers via Resend.
//
// Required secrets (set in Supabase Dashboard -> Edge Functions -> Secrets):
//   RESEND_API_KEY       your Resend API key
//   NEWSLETTER_FROM      e.g. "Anshuman Aryan <hello@yourdomain.com>"
//   SITE_URL             e.g. "https://anshuman-aryan.vercel.app"
//
// Deploy with:
//   supabase functions deploy send-newsletter

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

function escapeHtml(value: string) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function buildEmailHtml(opts: {
  subject: string
  intro: string
  body: string
  siteUrl: string
  unsubscribeUrl: string
  siteName: string
}) {
  const paragraphs = opts.body
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map(
      (p) =>
        `<p style="margin:0 0 18px;font-size:16px;line-height:1.75;color:#222222;">${escapeHtml(p).replace(/\n/g, '<br/>')}</p>`
    )
    .join('')

  return `<!doctype html>
<html>
  <body style="margin:0;padding:32px 16px;background:#f8f6f1;font-family:Georgia,'Times New Roman',serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e2e6ee;">
      <tr>
        <td style="padding:36px 40px 24px;border-bottom:1px solid #e2e6ee;">
          <p style="margin:0;font-family:Arial,sans-serif;font-size:10px;letter-spacing:0.26em;text-transform:uppercase;color:#5b75a6;">The Sunday Letter</p>
          <h1 style="margin:12px 0 0;font-size:30px;font-weight:500;line-height:1.2;color:#14264a;">${escapeHtml(opts.subject)}</h1>
          <p style="margin:12px 0 0;font-family:Arial,sans-serif;font-size:12px;color:#5b75a6;">${escapeHtml(opts.intro)}</p>
        </td>
      </tr>
      <tr>
        <td style="padding:32px 40px;">
          ${paragraphs}
          <p style="margin:28px 0 0;font-size:15px;color:#14264a;">Warmly,<br/><em>${escapeHtml(opts.siteName)}</em></p>
        </td>
      </tr>
      <tr>
        <td style="padding:20px 40px;background:#f8f6f1;border-top:1px solid #e2e6ee;font-family:Arial,sans-serif;font-size:11px;line-height:1.6;color:#5b75a6;">
          <p style="margin:0;">You are receiving this because you subscribed at <a href="${escapeHtml(opts.siteUrl)}" style="color:#2f55a4;text-decoration:none;">${escapeHtml(opts.siteUrl)}</a>.</p>
          <p style="margin:6px 0 0;"><a href="${escapeHtml(opts.unsubscribeUrl)}" style="color:#14264a;text-decoration:underline;">Unsubscribe in one click</a></p>
        </td>
      </tr>
    </table>
  </body>
</html>`
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') || ''
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY') || ''
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || ''
    const resendKey = Deno.env.get('RESEND_API_KEY') || ''
    const fromEmail = Deno.env.get('NEWSLETTER_FROM') || ''
    const siteUrl = (Deno.env.get('SITE_URL') || 'https://anshuman-aryan.vercel.app').replace(/\/$/, '')

    if (!resendKey || !fromEmail) {
      return new Response(
        JSON.stringify({
          error:
            'Newsletter sending is not configured yet. Add RESEND_API_KEY and NEWSLETTER_FROM in Supabase Edge Function secrets.',
        }),
        { status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Verify caller is an authenticated admin.
    const authHeader = req.headers.get('Authorization') || ''
    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    })
    const {
      data: { user },
    } = await userClient.auth.getUser()
    if (!user) {
      return new Response(JSON.stringify({ error: 'Authentication required.' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const adminClient = createClient(supabaseUrl, serviceKey)
    const { data: profile } = await adminClient
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle()
    if (profile?.role !== 'admin') {
      return new Response(JSON.stringify({ error: 'Admin access required.' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const payload = await req.json()
    const subject = String(payload.subject || '').trim()
    const intro = String(
      payload.intro ||
        'A quiet note from Anshuman Aryan — sports, screen and stories worth keeping.'
    ).trim()
    const body = String(payload.body || '').trim()

    if (!subject || !body) {
      return new Response(JSON.stringify({ error: 'Subject and message body are required.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const { data: subscribers, error: subErr } = await adminClient
      .from('newsletter_subscribers')
      .select('email, unsubscribe_token')
      .is('unsubscribed_at', null)

    if (subErr) throw subErr
    const active = subscribers || []
    if (active.length === 0) {
      return new Response(JSON.stringify({ sent: 0, message: 'No active subscribers yet.' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    let sent = 0
    for (const sub of active) {
      const unsubscribeUrl = `${siteUrl}/unsubscribe?token=${encodeURIComponent(sub.unsubscribe_token)}`
      const html = buildEmailHtml({
        subject,
        intro,
        body,
        siteUrl,
        unsubscribeUrl,
        siteName: 'Anshuman Aryan',
      })
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [sub.email],
          subject,
          html,
          headers: {
            'List-Unsubscribe': `<${unsubscribeUrl}>`,
            'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
          },
        }),
      })
      if (res.ok) sent += 1
    }

    return new Response(JSON.stringify({ sent, total: active.length }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Unexpected error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
