import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/authStore'
import { useCartStore } from './store/cartStore'
import AppLayout from './components/layout/AppLayout'
import AuthPage from './pages/AuthPage'
import HomePage from './pages/HomePage'
import ProductDetailsPage from './pages/ProductDetailsPage'
import CartPage from './pages/CartPage'
import OrdersPage from './pages/OrdersPage'
import GroceriesPage from './pages/GroceriesPage'
import AdminDashboard from './pages/AdminDashboard'
import InventoryPage from './pages/InventoryPage'
import StaffPanel from './pages/StaffPanel'
import LoadingScreen from './components/ui/LoadingScreen'

/**
 * Protected route — waits for BOTH auth loading AND profile loading.
 * Only redirects on role mismatch AFTER profile is confirmed loaded.
 */
function Protected({ children, roles }) {
  const { user, profile, loading, profileLoading } = useAuthStore()

  // Still initialising — show spinner
  if (loading || profileLoading) return <LoadingScreen />

  // Not logged in — go to auth
  if (!user) return <Navigate to="/auth" replace />

  // Role check — only enforce after profile is confirmed (not null due to loading)
  if (roles && profile) {
    if (!roles.includes(profile.role)) {
      return <Navigate to="/" replace />
    }
  }

  // Profile still null after loading finished means DB row missing — still allow in
  // (user is authenticated, just profile row may need creating)
  return children
}

/** Public route — redirect logged-in users away from /auth */
function Public({ children }) {
  const { user, loading, profileLoading } = useAuthStore()
  if (loading || profileLoading) return <LoadingScreen />
  if (user) return <Navigate to="/" replace />
  return children
}

export default function App() {
  const { initialize, user } = useAuthStore()
  const { fetchCart } = useCartStore()

  useEffect(() => { initialize() }, [])
  useEffect(() => { if (user) fetchCart(user.id) }, [user?.id])

  return (
    <BrowserRouter>
      <Routes>
        {/* ── Public ── */}
        <Route path="/auth" element={<Public><AuthPage /></Public>} />

        {/* ── App shell (requires auth) ── */}
        <Route path="/" element={<Protected><AppLayout /></Protected>}>

          {/* User pages */}
          <Route index element={<HomePage />} />
          <Route path="groceries" element={<GroceriesPage />} />
          <Route path="product/:id" element={<ProductDetailsPage />} />
          <Route path="cart" element={<CartPage />} />
          <Route path="orders" element={<OrdersPage />} />

          {/* Admin pages */}
          <Route path="admin" element={
            <Protected roles={['ADMIN']}>
              <AdminDashboard />
            </Protected>
          } />
          <Route path="admin/inventory" element={
            <Protected roles={['ADMIN']}>
              <InventoryPage readOnly={false} />
            </Protected>
          } />

          {/* Staff pages */}
          <Route path="staff" element={
            <Protected roles={['STAFF', 'ADMIN']}>
              <StaffPanel view="carts" />
            </Protected>
          } />
          <Route path="staff/orders" element={
            <Protected roles={['STAFF', 'ADMIN']}>
              <StaffPanel view="orders" />
            </Protected>
          } />
          <Route path="staff/inventory" element={
            <Protected roles={['STAFF', 'ADMIN']}>
              <InventoryPage readOnly={true} />
            </Protected>
          } />
        </Route>

        {/* ── Catch-all ── */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
