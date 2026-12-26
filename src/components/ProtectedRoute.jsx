import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function FullScreenMessage({ children }) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-6">
      <div className="w-full max-w-md rounded-sm border border-ink/10 bg-white p-8 text-center shadow-sm">
        {children}
      </div>
    </div>
  )
}

export default function ProtectedRoute({ children }) {
  const { session, loading, isAdmin, profile, signOut } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <FullScreenMessage>
        <p className="text-sm text-ink/60">Checking your session…</p>
      </FullScreenMessage>
    )
  }

  if (!session) {
    return (
      <Navigate
        to="/admin/login"
        replace
        state={{ from: location.pathname + location.search }}
      />
    )
  }

  if (!isAdmin) {
    return (
      <FullScreenMessage>
        <p className="font-display text-4xl">Access restricted</p>
        <p className="mt-3 text-sm text-ink/65">
          You are signed in as {profile?.email || profile?.phone || 'an account'}, but this account does not
          have admin access. Ask the site owner to grant admin permissions.
        </p>
        <button
          type="button"
          onClick={() => signOut()}
          className="mt-6 border border-ink px-4 py-2 text-xs uppercase tracking-[0.2em] transition-colors hover:bg-ink hover:text-paper"
        >
          Sign out
        </button>
      </FullScreenMessage>
    )
  }

  return children
}
