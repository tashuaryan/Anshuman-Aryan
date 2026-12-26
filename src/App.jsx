import { lazy, Suspense, useState } from 'react'
import { BrowserRouter, Routes, Route, useLocation, useParams } from 'react-router-dom'
import { AnimatePresence } from 'motion/react'
import Header from './components/Header'
import Footer from './components/Footer'
import PublicSidebar from './components/PublicSidebar'
import ScrollToTop from './components/ScrollToTop'
import PageTransition from './components/PageTransition'
import ProtectedRoute from './components/ProtectedRoute'
import { PageLoader } from './components/Loading'
import Home from './pages/Home'
import Category from './pages/Category'
import Article from './pages/Article'
import Portfolio from './pages/Portfolio'
import About from './pages/About'
import NotFound from './pages/NotFound'

const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'))
const Login = lazy(() => import('./pages/admin/Login'))
const ForgotPassword = lazy(() => import('./pages/admin/ForgotPassword'))
const ResetPassword = lazy(() => import('./pages/admin/ResetPassword'))
const Dashboard = lazy(() => import('./pages/admin/Dashboard'))
const Articles = lazy(() => import('./pages/admin/Articles'))
const Editor = lazy(() => import('./pages/admin/Editor'))
const Categories = lazy(() => import('./pages/admin/Categories'))
const SiteContent = lazy(() => import('./pages/admin/SiteContent'))
const PortfolioManager = lazy(() => import('./pages/admin/PortfolioManager'))
const MediaLibrary = lazy(() => import('./pages/admin/MediaLibrary'))
const Settings = lazy(() => import('./pages/admin/Settings'))
const Readers = lazy(() => import('./pages/admin/Readers'))
const ReaderLogin = lazy(() => import('./pages/ReaderLogin'))
const SavedStories = lazy(() => import('./pages/SavedStories'))
const Unsubscribe = lazy(() => import('./pages/Unsubscribe'))

function EditorRoute() {
  const { id } = useParams()
  return <Editor key={id || 'new'} />
}

function AnimatedRoutes() {
  const location = useLocation()

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<PageTransition><Home /></PageTransition>} />
        <Route path="/category/:slug" element={<PageTransition><Category /></PageTransition>} />
        <Route path="/sports" element={<PageTransition><Category slug="sports" /></PageTransition>} />
        <Route
          path="/entertainment"
          element={<PageTransition><Category slug="entertainment" /></PageTransition>}
        />
        <Route path="/article/:slug" element={<PageTransition><Article /></PageTransition>} />
        <Route path="/portfolio" element={<PageTransition><Portfolio /></PageTransition>} />
        <Route path="/about" element={<PageTransition><About /></PageTransition>} />
        <Route path="/login" element={<PageTransition><ReaderLogin /></PageTransition>} />
        <Route path="/saved" element={<PageTransition><SavedStories /></PageTransition>} />
        <Route path="/unsubscribe" element={<PageTransition><Unsubscribe /></PageTransition>} />
        <Route path="/politics" element={<PageTransition><Category slug="politics" /></PageTransition>} />
        <Route path="/culture" element={<PageTransition><Category slug="culture" /></PageTransition>} />
        <Route path="/opinion" element={<PageTransition><Category slug="opinion" /></PageTransition>} />

        <Route path="/admin/login" element={<Login />} />
        <Route path="/admin/forgot-password" element={<ForgotPassword />} />
        <Route path="/admin/reset-password" element={<ResetPassword />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="articles" element={<Articles />} />
          <Route path="new" element={<EditorRoute />} />
          <Route path="edit/:id" element={<EditorRoute />} />
          <Route path="categories" element={<Categories />} />
          <Route path="site" element={<SiteContent />} />
          <Route path="portfolio" element={<PortfolioManager />} />
          <Route path="media" element={<MediaLibrary />} />
          <Route path="settings" element={<Settings />} />
          <Route path="readers" element={<Readers />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </AnimatePresence>
  )
}

function Shell() {
  const location = useLocation()
  const isAdminArea = location.pathname.startsWith('/admin')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  if (isAdminArea) {
    return (
      <div className="min-h-screen bg-[#f4f5f8]">
        <ScrollToTop />
        <Suspense fallback={<PageLoader />}>
          <AnimatedRoutes />
        </Suspense>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <PublicSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <ScrollToTop />
      <Header
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((v) => !v)}
      />
      <main className="flex-1 overflow-x-clip">
        <Suspense fallback={<PageLoader />}>
          <AnimatedRoutes />
        </Suspense>
      </main>
      <Footer />
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Shell />
    </BrowserRouter>
  )
}
