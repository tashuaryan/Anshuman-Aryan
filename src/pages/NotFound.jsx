import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <section className="mx-auto flex max-w-3xl flex-col items-center px-6 py-28 text-center">
      <p className="font-display text-2xl italic text-accent">Page not found</p>
      <h1 className="mt-3 font-display text-7xl uppercase tracking-wide md:text-9xl">404</h1>
      <p className="mt-5 max-w-md text-ink/60">
        The page you were looking for does not exist or has been moved.
      </p>
      <Link
        to="/"
        className="mt-8 bg-ink px-6 py-3 text-xs uppercase tracking-[0.2em] text-paper transition-colors hover:bg-accent"
      >
        Back to home
      </Link>
    </section>
  )
}
