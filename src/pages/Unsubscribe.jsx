import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useSEO } from '../hooks/useSEO'
import { Eyebrow } from '../components/editorial/EditorialUI'

export default function Unsubscribe() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') || ''
  const [status, setStatus] = useState(token ? 'working' : 'invalid')
  const [message, setMessage] = useState('')

  useSEO({ title: 'Unsubscribe — Anshuman Aryan' })

  useEffect(() => {
    if (!token) return
    let cancelled = false
    async function run() {
      const { data, error } = await supabase.rpc('unsubscribe_newsletter', {
        token_input: token,
      })
      if (cancelled) return
      if (error) {
        setStatus('error')
        setMessage('Could not process this link right now. Please try again later.')
      } else if (data) {
        setStatus('done')
      } else {
        setStatus('already')
      }
    }
    run()
    return () => {
      cancelled = true
    }
  }, [token])

  return (
    <section className="mx-auto max-w-xl px-6 py-24 text-center">
      <Eyebrow>The Sunday Letter</Eyebrow>
      <h1 className="mt-4 font-display text-5xl text-navy">
        {status === 'working' && 'Updating your preference…'}
        {status === 'done' && 'You are unsubscribed'}
        {status === 'already' && 'Already unsubscribed'}
        {status === 'invalid' && 'Missing unsubscribe link'}
        {status === 'error' && 'Something went wrong'}
      </h1>
      <div className="mx-auto mt-6 h-px w-14 bg-royal/60" aria-hidden="true" />
      <p className="mt-6 text-sm leading-relaxed text-charcoal/70">
        {status === 'working' && 'One moment while we remove your address from future dispatches.'}
        {status === 'done' &&
          'No hard feelings — you will not receive future issues of the Sunday Letter. You can always read every story here anytime.'}
        {status === 'already' &&
          'This email address was already removed or the link is no longer active.'}
        {status === 'invalid' &&
          'Please use the one-click unsubscribe link from the footer of any newsletter email.'}
        {status === 'error' && message}
      </p>
      <Link to="/" className="editorial-btn mt-8">
        Return to the edition
      </Link>
    </section>
  )
}
