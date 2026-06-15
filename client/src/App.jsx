import { Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { AuthProvider, useAuth } from '@/context/AuthContext'
import { CartProvider } from '@/context/CartContext'
import { WishlistProvider } from '@/context/WishlistContext'
import HomePage from '@/pages/HomePage'
import RegisterPage from '@/pages/RegisterPage'
import LoginPage from '@/pages/LoginPage'
import AdminPage from '@/pages/AdminPage'
import MyPage from '@/pages/MyPage'
import ProductListPage from '@/pages/ProductListPage'
import ProductFormPage from '@/pages/ProductFormPage'
import ProductDetailPage from '@/pages/ProductDetailPage'
import AdminOrdersPage from '@/pages/AdminOrdersPage'
import AdminUsersPage from '@/pages/AdminUsersPage'
import CheckoutPage from '@/pages/CheckoutPage'

function PublicRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return null
  return user ? <Navigate to="/" replace /> : children
}

function PrivateRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return null
  return user ? children : <Navigate to="/login" replace />
}

function AdminRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return null
  if (!user) return <Navigate to="/login" replace />
  if (user.userType !== 'admin') return <Navigate to="/" replace />
  return children
}

function NotFoundPage() {
  const navigate = useNavigate()
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#f4f5f7', fontFamily: "'Pretendard', sans-serif" }}>
      <p style={{ fontSize: 72, fontWeight: 800, color: '#e5e7eb', lineHeight: 1 }}>404</p>
      <p style={{ fontSize: 18, fontWeight: 700, color: '#1a1a2e', margin: '16px 0 8px' }}>페이지를 찾을 수 없습니다.</p>
      <p style={{ fontSize: 14, color: '#9ca3af', marginBottom: 28 }}>주소가 잘못됐거나 삭제된 페이지입니다.</p>
      <button onClick={() => navigate('/')} style={{ padding: '12px 28px', background: '#1a1a2e', color: '#fff', border: 'none', borderRadius: 10, fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
        홈으로 돌아가기
      </button>
    </div>
  )
}

function App() {
  return (
    <AuthProvider>
      <CartProvider>
      <WishlistProvider>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
        <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
        <Route path="/mypage" element={<PrivateRoute><MyPage /></PrivateRoute>} />
        <Route path="/products/:id" element={<ProductDetailPage />} />
        <Route path="/checkout" element={<PrivateRoute><CheckoutPage /></PrivateRoute>} />
        <Route path="/admin" element={<AdminRoute><AdminPage /></AdminRoute>} />
        <Route path="/admin/products" element={<AdminRoute><ProductListPage /></AdminRoute>} />
        <Route path="/admin/products/new" element={<AdminRoute><ProductFormPage /></AdminRoute>} />
        <Route path="/admin/products/:id/edit" element={<AdminRoute><ProductFormPage /></AdminRoute>} />
        <Route path="/admin/orders" element={<AdminRoute><AdminOrdersPage /></AdminRoute>} />
        <Route path="/admin/users" element={<AdminRoute><AdminUsersPage /></AdminRoute>} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      </WishlistProvider>
      </CartProvider>
    </AuthProvider>
  )
}

export default App
