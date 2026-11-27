import { useEffect, lazy, Suspense, type ReactNode } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import PublicLayout from '@/components/layout/PublicLayout'
import AppLayout from '@/components/layout/AppLayout'
import { useUiStore } from '@/stores/ui'
import { useAuthStore } from '@/stores/auth'

// Public site (navbar + footer)
const HomePage = lazy(() => import('@/pages/public/HomePage'))
const SearchPage = lazy(() => import('@/pages/public/SearchPage'))
const PackageDetailPage = lazy(() => import('@/pages/public/PackageDetailPage'))
const PackagesPage = lazy(() => import('@/pages/public/PackagesPage'))
const DestinationsPage = lazy(() => import('@/pages/public/DestinationsPage'))
const MyTripsPage = lazy(() => import('@/pages/public/MyTripsPage'))
const CheckoutPage = lazy(() => import('@/pages/public/CheckoutPage'))
const AboutPage = lazy(() => import('@/pages/public/AboutPage'))

// Auth (blank layout)
const LoginPage = lazy(() => import('@/pages/public/LoginPage'))
const RegisterPage = lazy(() => import('@/pages/public/RegisterPage'))

// App (authenticated agency/admin)
const DashboardPage = lazy(() => import('@/pages/app/DashboardPage'))
const BookingsPage = lazy(() => import('@/pages/app/BookingsPage'))
const PackagesAdminPage = lazy(() => import('@/pages/app/PackagesAdminPage'))
const ClientsPage = lazy(() => import('@/pages/app/ClientsPage'))
const FinancialPage = lazy(() => import('@/pages/app/FinancialPage'))
const SettingsPage = lazy(() => import('@/pages/app/SettingsPage'))
const NotFoundPage = lazy(() => import('@/pages/public/NotFoundPage'))

function RequireAuth({ children }: { children: ReactNode }) {
  const isAuth = useAuthStore((s) => s.isAuthenticated())
  const location = useLocation()
  if (!isAuth) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />
  }
  return <>{children}</>
}

function PageLoader() {
  return (
    <div className="flex h-screen w-full items-center justify-center" style={{ backgroundColor: 'var(--tx-body-bg)' }}>
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
    </div>
  )
}

export default function App() {
  const applyTheme = useUiStore((s) => s.applyTheme)

  useEffect(() => {
    applyTheme()
    document.title = 'Viagens — Voos, Hotéis & Pacotes'
  }, [applyTheme])

  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Public site */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/buscar" element={<SearchPage />} />
          <Route path="/pacotes" element={<PackagesPage />} />
          <Route path="/pacotes/:slug" element={<PackageDetailPage />} />
          <Route path="/destinos" element={<DestinationsPage />} />
          <Route path="/minhas-viagens" element={<MyTripsPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/sobre" element={<AboutPage />} />
        </Route>

        {/* Auth (blank layout) */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/registro" element={<RegisterPage />} />

        {/* App (guarded, sidebar layout) */}
        <Route
          path="/app"
          element={
            <RequireAuth>
              <AppLayout />
            </RequireAuth>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route path="reservas" element={<BookingsPage />} />
          <Route path="pacotes" element={<PackagesAdminPage />} />
          <Route path="clientes" element={<ClientsPage />} />
          <Route path="financeiro" element={<FinancialPage />} />
          <Route path="configuracoes" element={<SettingsPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  )
}
