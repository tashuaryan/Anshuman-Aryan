import { Component } from 'react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, message: '' }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'An unexpected error occurred.' }
  }

  componentDidCatch() {
    // Error details are already captured in state for the fallback UI.
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <div className="flex min-h-screen items-center justify-center bg-paper px-6 py-20 text-center text-charcoal">
        <div className="max-w-md border border-navy/15 bg-paper p-8 shadow-sm">
          <p className="eyebrow text-slate-blue">Something interrupted the edition</p>
          <h1 className="mt-3 font-display text-4xl text-navy">Please reload this page</h1>
          <p className="mt-3 text-sm leading-relaxed text-charcoal/70">
            If the site was just updated, a quick reload fetches the latest version.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="editorial-btn"
            >
              Reload page
            </button>
            <a href="/" className="editorial-btn-outline">
              Home
            </a>
          </div>
        </div>
      </div>
    )
  }
}
