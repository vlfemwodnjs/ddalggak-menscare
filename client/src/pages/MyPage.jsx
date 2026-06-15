import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { useWishlist } from '@/context/WishlistContext'
import api from '@/api/axios'
import Modal from '@/components/Modal'
import Empty from '@/components/Empty'

const TABS = [
  { key: 'dashboard', label: '대시보드' },
  { key: 'orders', label: '주문 목록' },
  { key: 'cart', label: '장바구니' },
  { key: 'wishlist', label: '찜 목록' },
  { key: 'profile', label: '내 정보' },
]

const STATUS_LABEL = {
  pending:   '주문 접수',
  preparing: '배송 준비',
  shipping:  '배송 중',
  delivered: '배송 완료',
  cancelled: '취소됨',
}
const STATUS_COLOR = {
  pending:   { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
  preparing: { color: '#4F7FFF', bg: 'rgba(79,127,255,0.1)' },
  shipping:  { color: '#a78bfa', bg: 'rgba(167,139,250,0.1)' },
  delivered: { color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
  cancelled: { color: '#9ca3af', bg: 'rgba(156,163,175,0.1)' },
}

export default function MyPage() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const { wishlistIds, toggleWishlist } = useWishlist()
  const [activeTab, setActiveTab] = useState('dashboard')

  // 대시보드용 요약 데이터
  const [orderCount, setOrderCount] = useState(0)
  const [cartCount, setCartCount] = useState(0)

  const refreshSummary = useCallback(() => {
    api.get('/orders/my').then(({ data }) => setOrderCount(data.length)).catch(() => {})
    api.get('/cart').then(({ data }) => setCartCount(data.items?.length ?? 0)).catch(() => {})
  }, [])

  useEffect(() => { refreshSummary() }, [refreshSummary])

  return (
    <div style={s.page} className="page-r">
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        .menu-item:hover { background: rgba(255,255,255,0.06) !important; }
        .side-btn:hover { background: rgba(255,255,255,0.1) !important; }
        .stat-card { transition: transform 0.15s, box-shadow 0.15s; }
        .stat-card:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,0,0,0.09) !important; }
        .qty-btn:hover { background: #e5e7eb !important; }
        .del-btn:hover { color: #e53e3e !important; }
        .filter-btn:hover { border-color: #4F7FFF !important; color: #4F7FFF !important; }
        .checkout-btn:hover:not(:disabled) { background: #3a6dee !important; }
        .cancel-btn:hover { color: #e53e3e !important; }
        .modal-close:hover { background: #e5e7eb !important; }
        .modal-confirm:hover:not(:disabled) { background: #3a6dee !important; }
        @media (max-width: 768px) {
          .sidebar-r   { width: 100% !important; min-width: unset !important; position: static !important; flex-direction: row !important; padding: 0 !important; align-items: center !important; flex-wrap: nowrap !important; overflow-x: auto !important; }
          .sidebar-top-r { display: none !important; }
          .menu-list-r { flex-direction: row !important; gap: 0 !important; overflow-x: auto !important; flex: unset !important; }
          .menu-item   { padding: 14px 16px !important; font-size: 13px !important; border-radius: 0 !important; flex-shrink: 0 !important; }
          .sidebar-bottom-r { display: none !important; }
          .main-r      { margin-left: 0 !important; padding: 24px 16px !important; }
          .page-r      { flex-direction: column !important; }
        }
      `}</style>

      {/* 사이드바 */}
      <aside style={s.sidebar} className="sidebar-r">
        <div style={s.sidebarTop} className="sidebar-top-r">
          <div style={s.logo} onClick={() => navigate('/')}>
            <div style={s.logoDot} />
            <span style={s.logoText}>딸깍맨즈케어</span>
          </div>
          <span style={s.myBadge}>MY PAGE</span>
        </div>

        <nav style={s.menuList} className="menu-list-r">
          {TABS.map((tab) => (
            <div
              key={tab.key}
              className="menu-item"
              onClick={() => setActiveTab(tab.key)}
              style={{
                ...s.menuItem,
                background: activeTab === tab.key ? 'rgba(79,127,255,0.15)' : 'transparent',
                color: activeTab === tab.key ? '#fff' : 'rgba(255,255,255,0.45)',
              }}
            >
              <MenuIcon name={tab.key} active={activeTab === tab.key} />
              {tab.label}
            </div>
          ))}
        </nav>

        <div style={s.sidebarBottom} className="sidebar-bottom-r">
          <div style={s.profile}>
            <div style={s.avatar}>{user?.name?.[0] ?? '?'}</div>
            <div>
              <div style={s.profileName}>{user?.name}님</div>
              <div style={s.profileEmail}>{user?.email}</div>
            </div>
          </div>
          <div style={s.sideBtns}>
            <button className="side-btn" onClick={logout} style={s.sideBtn}>로그아웃</button>
          </div>
        </div>
      </aside>

      {/* 콘텐츠 */}
      <main style={s.main} className="main-r">
        {activeTab === 'dashboard' && (
          <Dashboard user={user} setActiveTab={setActiveTab} orderCount={orderCount} cartCount={cartCount} wishCount={wishlistIds.length} />
        )}
        {activeTab === 'orders'   && <Orders />}
        {activeTab === 'cart'     && <Cart onCartChange={refreshSummary} />}
        {activeTab === 'wishlist' && <Wishlist wishlistIds={wishlistIds} toggleWishlist={toggleWishlist} />}
        {activeTab === 'profile'  && <Profile user={user} />}
      </main>
    </div>
  )
}

/* ── 대시보드 ── */
function Dashboard({ user, setActiveTab, orderCount, cartCount, wishCount }) {
  const [recentOrders, setRecentOrders] = useState([])

  useEffect(() => {
    api.get('/orders/my').then(({ data }) => setRecentOrders(data.slice(0, 3))).catch(() => {})
  }, [])

  const cards = [
    { label: '주문 내역', value: `${orderCount}건`, color: '#4F7FFF', bg: 'rgba(79,127,255,0.08)', tab: 'orders' },
    { label: '장바구니', value: `${cartCount}개`, color: '#10b981', bg: 'rgba(16,185,129,0.08)', tab: 'cart' },
    { label: '적립 포인트', value: '0P', color: '#f59e0b', bg: 'rgba(245,158,11,0.08)', tab: null },
    { label: '찜 목록', value: `${wishCount}개`, color: '#a78bfa', bg: 'rgba(167,139,250,0.08)', tab: 'wishlist' },
  ]

  return (
    <div>
      <div style={c.head}>
        <span style={c.badge}>DASHBOARD</span>
        <h1 style={c.title}>안녕하세요, {user?.name}님</h1>
        <p style={c.sub}>딸깍맨즈케어 마이페이지입니다.</p>
      </div>

      <div style={c.statsGrid}>
        {cards.map((card) => (
          <div
            key={card.label}
            className="stat-card"
            onClick={() => card.tab && setActiveTab(card.tab)}
            style={{ ...c.statCard, borderTop: `3px solid ${card.color}`, cursor: card.tab ? 'pointer' : 'default' }}
          >
            <div style={{ ...c.statValue, color: card.color, background: card.bg }}>{card.value}</div>
            <span style={c.statLabel}>{card.label}</span>
          </div>
        ))}
      </div>

      <div style={c.section}>
        <h2 style={c.sectionTitle}>최근 주문</h2>
        {recentOrders.length === 0
          ? <Empty text="아직 주문 내역이 없습니다." />
          : recentOrders.map(order => <OrderRow key={order._id} order={order} />)
        }
      </div>
    </div>
  )
}

/* ── 주문 목록 ── */
function Orders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('전체')
  const [cancelTarget, setCancelTarget] = useState(null)
  const [cancelLoading, setCancelLoading] = useState(false)

  useEffect(() => {
    api.get('/orders/my')
      .then(({ data }) => setOrders(data))
      .finally(() => setLoading(false))
  }, [])

  async function handleCancel() {
    setCancelLoading(true)
    try {
      const { data } = await api.patch(`/orders/${cancelTarget._id}/cancel`)
      setOrders(prev => prev.map(o => o._id === data._id ? data : o))
      setCancelTarget(null)
    } catch (err) {
      alert(err.response?.data?.message || '취소 실패')
    } finally {
      setCancelLoading(false)
    }
  }

  const FILTERS = ['전체', '주문 접수', '배송 준비', '배송 중', '배송 완료', '취소됨']
  const filtered = filter === '전체'
    ? orders
    : orders.filter(o => STATUS_LABEL[o.status] === filter)

  return (
    <div>
      <div style={c.head}>
        <span style={c.badge}>ORDERS</span>
        <h1 style={c.title}>주문 목록</h1>
        <p style={c.sub}>나의 주문 내역을 확인하세요.</p>
      </div>

      <div style={c.filterRow}>
        {FILTERS.map((f) => (
          <button
            key={f}
            className="filter-btn"
            onClick={() => setFilter(f)}
            style={{ ...c.filterBtn, ...(f === filter ? c.filterBtnActive : {}) }}
          >
            {f}
          </button>
        ))}
      </div>

      {loading ? (
        <Empty text="불러오는 중..." />
      ) : filtered.length === 0 ? (
        <Empty text="주문 내역이 없습니다." />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {filtered.map(order => (
            <OrderRow key={order._id} order={order} onCancel={() => setCancelTarget(order)} />
          ))}
        </div>
      )}

      {cancelTarget && (
        <Modal onClose={() => setCancelTarget(null)}>
          <h3 style={c.modalTitle}>주문 취소</h3>
          <p style={c.modalDesc}>이 주문을 취소하시겠습니까? 취소 후에는 되돌릴 수 없습니다.</p>
          <div style={c.modalBtns}>
            <button className="modal-close" style={c.modalCloseBtn} onClick={() => setCancelTarget(null)}>돌아가기</button>
            <button style={c.modalDelBtn} onClick={handleCancel} disabled={cancelLoading}>
              {cancelLoading ? '취소 중...' : '주문 취소'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}

function OrderRow({ order, onCancel }) {
  const sc = STATUS_COLOR[order.status] ?? STATUS_COLOR.pending
  const date = new Date(order.createdAt).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' })

  return (
    <div style={c.orderCard}>
      <div style={c.orderTop}>
        <div style={c.orderMeta}>
          <span style={c.orderNumber}>{order.orderNumber}</span>
          <span style={c.orderDate}>{date}</span>
          <span style={{ ...c.statusBadge, color: sc.color, background: sc.bg }}>
            {STATUS_LABEL[order.status]}
          </span>
        </div>
        {order.status === 'pending' && onCancel && (
          <button className="cancel-btn" onClick={onCancel} style={c.cancelBtn}>주문 취소</button>
        )}
      </div>

      <div style={c.orderItems}>
        {order.items.map((item, i) => (
          <div key={i} style={c.orderItem}>
            <span style={c.orderItemName}>{item.name}</span>
            <span style={c.orderItemDetail}>{item.quantity}개 · {(item.price * item.quantity).toLocaleString()}원</span>
          </div>
        ))}
      </div>

      <div style={c.orderBottom}>
        <span style={c.orderAddress}>📍 {order.shippingInfo?.address || '-'}</span>
        <span style={c.orderTotal}>총 {order.totalPrice.toLocaleString()}원</span>
      </div>
    </div>
  )
}

/* ── 장바구니 ── */
function Cart({ onCartChange }) {
  const navigate = useNavigate()
  const [cart, setCart] = useState(null)
  const [loading, setLoading] = useState(true)


  const fetchCart = useCallback(() => {
    api.get('/cart')
      .then(({ data }) => setCart(data))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { fetchCart() }, [fetchCart])

  async function handleQty(productId, quantity) {
    try {
      const { data } = await api.put(`/cart/${productId}`, { quantity })
      setCart(data)
      onCartChange()
    } catch (err) {
      alert(err.response?.data?.message || '수량 변경 실패')
    }
  }

  async function handleRemove(productId) {
    try {
      const { data } = await api.delete(`/cart/${productId}`)
      setCart(data)
      onCartChange()
    } catch (err) {
      alert(err.response?.data?.message || '삭제 실패')
    }
  }

  const items = cart?.items ?? []
  const total = items.reduce((sum, item) => {
    const price = item.productId?.price ?? 0
    return sum + price * item.quantity
  }, 0)

  return (
    <div>
      <div style={c.head}>
        <span style={c.badge}>CART</span>
        <h1 style={c.title}>장바구니</h1>
        <p style={c.sub}>담아둔 상품을 확인하세요.</p>
      </div>

      {loading ? (
        <Empty text="불러오는 중..." />
      ) : items.length === 0 ? (
        <Empty text="장바구니가 비어있습니다." />
      ) : (
        <div style={c.cartList}>
          {items.map((item) => {
            const product = item.productId
            if (!product) return null
            return (
              <div key={item._id} style={c.cartItem}>
                <div style={c.cartThumb}>
                  {product.images?.[0]
                    ? <img src={product.images[0]} alt={product.name} style={c.cartThumbImg} loading="lazy" />
                    : <div style={c.cartThumbPlaceholder} />
                  }
                </div>
                <div style={c.cartItemInfo}>
                  <span style={c.cartItemCategory}>{product.category}</span>
                  <p style={c.cartItemName}>{product.name}</p>
                  <p style={c.cartItemPrice}>{product.price.toLocaleString()}원</p>
                </div>
                <div style={c.cartItemRight}>
                  <div style={c.qtyControl}>
                    <button
                      className="qty-btn"
                      style={c.qtyBtn}
                      onClick={() => handleQty(product._id, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                    >−</button>
                    <span style={c.qtyValue}>{item.quantity}</span>
                    <button
                      className="qty-btn"
                      style={c.qtyBtn}
                      onClick={() => handleQty(product._id, item.quantity + 1)}
                      disabled={item.quantity >= product.stock}
                    >+</button>
                  </div>
                  <p style={c.cartItemTotal}>{(product.price * item.quantity).toLocaleString()}원</p>
                  <button
                    className="del-btn"
                    style={c.delBtn}
                    onClick={() => handleRemove(product._id)}
                  >
                    삭제
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <div style={c.cartBottom}>
        <div style={c.cartTotal}>
          <span style={c.cartTotalLabel}>총 결제 금액</span>
          <span style={c.cartTotalValue}>{total.toLocaleString()}원</span>
        </div>
        <button
          className="checkout-btn"
          style={{ ...c.checkoutBtn, ...(items.length === 0 ? {} : c.checkoutBtnActive) }}
          disabled={items.length === 0}
          onClick={() => navigate('/checkout', { state: { type: 'cart', items, total } })}
        >
          주문하기
        </button>
      </div>

    </div>
  )
}

/* ── 내 정보 ── */
function Profile({ user }) {
  const { login } = useAuth()
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', address: '', password: '', newPassword: '' })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  function startEdit() {
    setForm({ name: user?.name || '', email: user?.email || '', address: user?.address || '', password: '', newPassword: '' })
    setEditing(true)
    setError('')
    setSuccess(false)
  }

  async function handleSave() {
    if (!form.name.trim() || !form.email.trim()) {
      setError('이름과 이메일은 필수입니다.')
      return
    }
    if (form.newPassword && form.newPassword.length < 6) {
      setError('새 비밀번호는 6자 이상이어야 합니다.')
      return
    }
    setLoading(true)
    setError('')
    try {
      const payload = { name: form.name, email: form.email, address: form.address }
      if (form.newPassword) {
        payload.password = form.password
        payload.newPassword = form.newPassword
      }
      const { data } = await api.put('/users/me', payload)
      const token = localStorage.getItem('token')
      login(token, { ...user, name: data.name, email: data.email, address: data.address })
      setEditing(false)
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (err) {
      setError(err.response?.data?.message || '수정 실패')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <div style={c.head}>
        <span style={c.badge}>PROFILE</span>
        <h1 style={c.title}>내 정보</h1>
        <p style={c.sub}>계정 정보를 확인하고 수정하세요.</p>
      </div>

      {success && (
        <div style={c.successBox}>
          <svg width="15" height="15" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="7" stroke="#10b981" strokeWidth="1.5"/><path d="M5 8l2 2 4-4" stroke="#10b981" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
          정보가 성공적으로 수정됐습니다.
        </div>
      )}

      <div style={c.profileCard}>
        <div style={c.profileAvatarWrap}>
          <div style={c.profileAvatar}>{(editing ? form.name : user?.name)?.[0] ?? '?'}</div>
          <span style={c.profileRoleBadge}>
            {user?.userType === 'admin' ? '관리자' : '일반 회원'}
          </span>
        </div>

        <div style={c.profileInfo}>
          {/* 아이디 - 수정 불가 */}
          <div style={c.profileRow}>
            <span style={c.profileLabel}>아이디</span>
            <span style={{ ...c.profileValue, color: '#9ca3af' }}>{user?.userId}</span>
          </div>

          {editing ? (
            <>
              <div style={c.profileRow}>
                <span style={c.profileLabel}>이름</span>
                <input
                  style={c.profileInput}
                  value={form.name}
                  onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                  placeholder="이름"
                />
              </div>
              <div style={c.profileRow}>
                <span style={c.profileLabel}>이메일</span>
                <input
                  style={c.profileInput}
                  value={form.email}
                  onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                  placeholder="이메일"
                  type="email"
                />
              </div>
              <div style={c.profileRow}>
                <span style={c.profileLabel}>주소</span>
                <input
                  style={c.profileInput}
                  value={form.address}
                  onChange={e => setForm(p => ({ ...p, address: e.target.value }))}
                  placeholder="주소 (선택)"
                />
              </div>
              <div style={{ ...c.profileRow, flexDirection: 'column', alignItems: 'flex-start', gap: 8 }}>
                <span style={{ ...c.profileLabel, marginBottom: 0 }}>비밀번호 변경 <span style={{ color: '#d1d5db', fontWeight: 400 }}>(선택)</span></span>
                <div style={{ display: 'flex', gap: 10, width: '100%' }}>
                  <input
                    style={{ ...c.profileInput, flex: 1 }}
                    value={form.password}
                    onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                    placeholder="현재 비밀번호"
                    type="password"
                  />
                  <input
                    style={{ ...c.profileInput, flex: 1 }}
                    value={form.newPassword}
                    onChange={e => setForm(p => ({ ...p, newPassword: e.target.value }))}
                    placeholder="새 비밀번호 (6자 이상)"
                    type="password"
                  />
                </div>
              </div>
              {error && <p style={c.profileError}>{error}</p>}
              <div style={c.profileBtns}>
                <button style={c.profileCancelBtn} onClick={() => { setEditing(false); setError('') }} disabled={loading}>취소</button>
                <button style={c.profileSaveBtn} onClick={handleSave} disabled={loading}>
                  {loading ? '저장 중...' : '저장'}
                </button>
              </div>
            </>
          ) : (
            <>
              {[
                { label: '이름', value: user?.name },
                { label: '이메일', value: user?.email },
                { label: '주소', value: user?.address },
              ].map(({ label, value }) => (
                <div key={label} style={c.profileRow}>
                  <span style={c.profileLabel}>{label}</span>
                  <span style={c.profileValue}>{value || '-'}</span>
                </div>
              ))}
              <div style={c.profileRow}>
                <span style={c.profileLabel}>회원 유형</span>
                <span style={c.profileValue}>{user?.userType === 'admin' ? '관리자' : '일반 회원'}</span>
              </div>
              <div style={{ marginTop: 8 }}>
                <button style={c.profileEditBtn} onClick={startEdit}>
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                    <path d="M11 2l3 3-9 9H2v-3L11 2z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  정보 수정
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

/* ── 사이드바 아이콘 ── */
function MenuIcon({ name, active }) {
  const color = active ? '#4F7FFF' : 'currentColor'
  const icons = {
    dashboard: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <rect x="1" y="1" width="6" height="6" rx="1.5" stroke={color} strokeWidth="1.5"/>
        <rect x="11" y="1" width="6" height="6" rx="1.5" stroke={color} strokeWidth="1.5"/>
        <rect x="1" y="11" width="6" height="6" rx="1.5" stroke={color} strokeWidth="1.5"/>
        <rect x="11" y="11" width="6" height="6" rx="1.5" stroke={color} strokeWidth="1.5"/>
      </svg>
    ),
    orders: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <rect x="2" y="3" width="14" height="12" rx="2" stroke={color} strokeWidth="1.5"/>
        <path d="M5 8h8M5 11h5" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
    cart: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <path d="M1 2h2l2.5 8h8l2-5H5" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <circle cx="7.5" cy="13.5" r="1" fill={color}/>
        <circle cx="13.5" cy="13.5" r="1" fill={color}/>
      </svg>
    ),
    wishlist: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill={active ? color : 'none'} stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/>
      </svg>
    ),
    profile: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <circle cx="9" cy="6" r="3.5" stroke={color} strokeWidth="1.5"/>
        <path d="M2 16c0-3.314 3.134-6 7-6s7 2.686 7 6" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
  }
  return icons[name] ?? null
}

/* ── 찜 목록 ── */
function Wishlist({ wishlistIds, toggleWishlist }) {
  const navigate = useNavigate()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/wishlist')
      .then(({ data }) => setProducts(data.products || []))
      .finally(() => setLoading(false))
  }, [wishlistIds])

  async function handleToggle(productId) {
    await toggleWishlist(productId)
  }

  return (
    <div>
      <div style={c.head}>
        <span style={c.badge}>WISHLIST</span>
        <h1 style={c.title}>찜 목록</h1>
        <p style={c.sub}>찜해둔 상품을 확인하세요.</p>
      </div>

      {loading ? (
        <Empty text="불러오는 중..." />
      ) : products.length === 0 ? (
        <Empty text="찜한 상품이 없습니다." />
      ) : (
        <div style={c.wishGrid}>
          {products.map(product => (
            <div key={product._id} style={c.wishCard} onClick={() => navigate(`/products/${product._id}`)}>
              <div style={c.wishThumb}>
                {product.images?.[0]
                  ? <img src={product.images[0]} alt={product.name} style={c.wishThumbImg} loading="lazy" />
                  : <div style={c.wishThumbPlaceholder} />
                }
                {product.stock === 0 && <div style={c.wishSoldOut}>품절</div>}
              </div>
              <div style={c.wishInfo}>
                <span style={c.wishCategory}>{product.category}</span>
                <p style={c.wishName}>{product.name}</p>
                <p style={c.wishPrice}>{product.price.toLocaleString()}원</p>
              </div>
              <button
                style={c.wishRemoveBtn}
                onClick={e => { e.stopPropagation(); handleToggle(product._id) }}
                title="찜 해제"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="#ef4444" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/>
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

/* ── 스타일 ── */
const s = {
  page: {
    display: 'flex', minHeight: '100vh',
    fontFamily: "'Pretendard', 'Noto Sans KR', -apple-system, sans-serif",
    background: '#f4f5f7',
  },
  sidebar: {
    width: 240, minWidth: 240,
    background: 'linear-gradient(160deg, #1a1f35 0%, #0f1221 100%)',
    display: 'flex', flexDirection: 'column',
    padding: '28px 20px',
    position: 'fixed', top: 0, left: 0, bottom: 0,
  },
  sidebarTop: { marginBottom: 36 },
  logo: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10, cursor: 'pointer' },
  logoDot: {
    width: 8, height: 8, borderRadius: '50%',
    background: 'linear-gradient(135deg, #4F7FFF, #a78bfa)',
    boxShadow: '0 0 8px rgba(79,127,255,0.6)',
  },
  logoText: { fontSize: 14, fontWeight: 700, color: '#fff', letterSpacing: 0.3 },
  myBadge: {
    display: 'inline-block', fontSize: 9.5, fontWeight: 700, letterSpacing: 2,
    color: '#4F7FFF', background: 'rgba(79,127,255,0.12)',
    border: '1px solid rgba(79,127,255,0.2)',
    borderRadius: 99, padding: '3px 9px',
  },
  menuList: { flex: 1, display: 'flex', flexDirection: 'column', gap: 2 },
  menuItem: {
    display: 'flex', alignItems: 'center', gap: 12,
    padding: '11px 14px', borderRadius: 9,
    fontSize: 13.5, fontWeight: 500, cursor: 'pointer',
    transition: 'background 0.15s',
  },
  sidebarBottom: {
    borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 20,
    display: 'flex', flexDirection: 'column', gap: 14,
  },
  profile: { display: 'flex', alignItems: 'center', gap: 10 },
  avatar: {
    width: 34, height: 34, borderRadius: '50%', flexShrink: 0,
    background: 'linear-gradient(135deg, #4F7FFF, #a78bfa)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 14, fontWeight: 700, color: '#fff',
  },
  profileName: { fontSize: 13, fontWeight: 600, color: '#fff' },
  profileEmail: { fontSize: 11, color: 'rgba(255,255,255,0.3)', marginTop: 1 },
  sideBtns: { display: 'flex', gap: 8 },
  sideBtn: {
    flex: 1, background: 'rgba(255,255,255,0.07)', border: 'none',
    color: 'rgba(255,255,255,0.5)', borderRadius: 7,
    padding: '8px 0', fontSize: 12, fontWeight: 500, cursor: 'pointer',
    fontFamily: 'inherit', transition: 'background 0.15s',
  },
  main: { marginLeft: 240, flex: 1, padding: '40px 44px' },
}

const c = {
  head: { marginBottom: 36 },
  badge: {
    display: 'inline-block', fontSize: 10.5, fontWeight: 700, letterSpacing: 2,
    color: '#4F7FFF', background: 'rgba(79,127,255,0.08)',
    borderRadius: 99, padding: '4px 12px', marginBottom: 14,
  },
  title: { fontSize: 24, fontWeight: 700, color: '#1a1a2e', marginBottom: 6 },
  sub: { fontSize: 13.5, color: '#9ca3af' },

  statsGrid: {
    display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)',
    gap: 18, marginBottom: 40,
  },
  statCard: {
    background: '#fff', borderRadius: 12,
    padding: '20px 18px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
    display: 'flex', flexDirection: 'column', gap: 10,
  },
  statValue: {
    fontSize: 22, fontWeight: 700,
    padding: '6px 12px', borderRadius: 8, width: 'fit-content',
  },
  statLabel: { fontSize: 12.5, color: '#9ca3af', fontWeight: 500 },

  section: { marginTop: 8 },
  sectionTitle: { fontSize: 16, fontWeight: 700, color: '#1a1a2e', marginBottom: 16 },

  filterRow: { display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' },
  filterBtn: {
    padding: '7px 16px', borderRadius: 99,
    border: '1.5px solid #e5e7eb', background: '#fff',
    fontSize: 13, color: '#6b7280', cursor: 'pointer',
    fontFamily: 'inherit', fontWeight: 500, transition: 'all 0.15s',
  },
  filterBtnActive: { background: '#4F7FFF', borderColor: '#4F7FFF', color: '#fff' },

  // 주문 카드
  orderCard: {
    background: '#fff', borderRadius: 14,
    padding: '20px 24px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
    display: 'flex', flexDirection: 'column', gap: 14,
  },
  orderTop: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  orderMeta: { display: 'flex', alignItems: 'center', gap: 10 },
  orderNumber: { fontSize: 12, fontWeight: 700, color: '#4F7FFF', letterSpacing: 0.3, fontFamily: 'monospace' },
  orderDate: { fontSize: 13, color: '#9ca3af' },
  statusBadge: {
    fontSize: 12, fontWeight: 700, borderRadius: 99,
    padding: '3px 10px',
  },
  cancelBtn: {
    background: 'none', border: '1px solid #e5e7eb', borderRadius: 6,
    padding: '5px 12px', fontSize: 12.5, color: '#9ca3af',
    cursor: 'pointer', fontFamily: 'inherit', transition: 'color 0.15s',
  },
  orderItems: { display: 'flex', flexDirection: 'column', gap: 8 },
  orderItem: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '8px 12px', background: '#f8f9fb', borderRadius: 8,
  },
  orderItemName: { fontSize: 13.5, fontWeight: 600, color: '#1a1a2e' },
  orderItemDetail: { fontSize: 13, color: '#6b7280' },
  orderBottom: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 4 },
  orderAddress: { fontSize: 12.5, color: '#9ca3af' },
  orderTotal: { fontSize: 16, fontWeight: 700, color: '#1a1a2e' },

  // 장바구니
  cartList: { display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 8 },
  cartItem: {
    background: '#fff', borderRadius: 14,
    padding: '16px 20px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
    display: 'flex', alignItems: 'center', gap: 16,
  },
  cartThumb: {
    width: 72, height: 72, borderRadius: 10, overflow: 'hidden',
    background: '#f3f4f6', flexShrink: 0,
  },
  cartThumbImg: { width: '100%', height: '100%', objectFit: 'cover' },
  cartThumbPlaceholder: { width: '100%', height: '100%', background: '#f3f4f6' },
  cartItemInfo: { flex: 1, display: 'flex', flexDirection: 'column', gap: 4 },
  cartItemCategory: { fontSize: 11, fontWeight: 700, color: '#4F7FFF', letterSpacing: 0.5 },
  cartItemName: { fontSize: 14, fontWeight: 600, color: '#1a1a2e' },
  cartItemPrice: { fontSize: 13, color: '#9ca3af' },
  cartItemRight: {
    display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8,
  },
  qtyControl: {
    display: 'flex', alignItems: 'center',
    border: '1px solid #e5e7eb', borderRadius: 8, overflow: 'hidden',
  },
  qtyBtn: {
    width: 32, height: 32, border: 'none', background: '#f9fafb',
    fontSize: 16, cursor: 'pointer', color: '#4b5563',
    transition: 'background 0.15s', fontFamily: 'inherit',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  qtyValue: {
    width: 36, textAlign: 'center',
    fontSize: 13.5, fontWeight: 600, color: '#1a1a2e',
  },
  cartItemTotal: { fontSize: 14, fontWeight: 700, color: '#1a1a2e' },
  delBtn: {
    background: 'none', border: 'none', cursor: 'pointer',
    fontSize: 12, color: '#9ca3af', fontFamily: 'inherit',
    transition: 'color 0.15s', padding: 0,
  },

  cartBottom: {
    marginTop: 20, background: '#fff', borderRadius: 12,
    padding: '20px 24px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
  },
  cartTotal: { display: 'flex', alignItems: 'center', gap: 12 },
  cartTotalLabel: { fontSize: 14, color: '#6b7280', fontWeight: 500 },
  cartTotalValue: { fontSize: 22, fontWeight: 700, color: '#1a1a2e' },
  checkoutBtn: {
    background: '#e5e7eb', color: '#9ca3af',
    border: 'none', borderRadius: 9,
    padding: '13px 28px', fontSize: 14, fontWeight: 600,
    cursor: 'not-allowed', fontFamily: 'inherit', transition: 'background 0.15s',
  },
  checkoutBtnActive: {
    background: '#4F7FFF', color: '#fff', cursor: 'pointer',
  },

  modalTitle: { fontSize: 18, fontWeight: 700, color: '#1a1a2e', marginBottom: 16 },
  modalDesc: { fontSize: 14, color: '#6b7280', lineHeight: 1.7, marginBottom: 24 },
  orderSummary: {
    background: '#f8f9fb', borderRadius: 10,
    padding: '10px 14px', marginBottom: 14,
    display: 'flex', gap: 4, alignItems: 'center',
  },
  shipRow: { display: 'flex', gap: 8, marginBottom: 8 },
  shipInput: {
    flex: 1, border: '1px solid #e5e7eb', borderRadius: 10,
    padding: '10px 12px', fontSize: 13.5, color: '#1a1a2e',
    fontFamily: 'inherit', outline: 'none',
  },
  addressInput: {
    width: '100%', border: '1px solid #e5e7eb', borderRadius: 10,
    padding: '12px 14px', fontSize: 13.5, color: '#1a1a2e',
    fontFamily: 'inherit', resize: 'none', outline: 'none',
    lineHeight: 1.6, marginBottom: 20,
  },
  modalBtns: { display: 'flex', gap: 10 },
  modalCloseBtn: {
    flex: 1, padding: '11px 0',
    background: '#f3f4f6', border: 'none', borderRadius: 10,
    fontSize: 14, fontWeight: 600, color: '#6b7280',
    cursor: 'pointer', fontFamily: 'inherit', transition: 'background 0.15s',
  },
  modalDelBtn: {
    flex: 1, padding: '11px 0',
    background: '#e53e3e', border: 'none', borderRadius: 10,
    fontSize: 14, fontWeight: 700, color: '#fff',
    cursor: 'pointer', fontFamily: 'inherit',
  },
  modalConfirmBtn: {
    flex: 1, padding: '11px 0',
    background: '#4F7FFF', border: 'none', borderRadius: 10,
    fontSize: 14, fontWeight: 700, color: '#fff',
    cursor: 'pointer', fontFamily: 'inherit', transition: 'background 0.15s',
  },
  orderDoneIcon: {
    width: 56, height: 56, borderRadius: '50%',
    background: 'rgba(16,185,129,0.12)', color: '#10b981',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 26, fontWeight: 800, marginBottom: 4,
  },

  // 찜 목록
  wishGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16 },
  wishCard: {
    background: '#fff', borderRadius: 14, overflow: 'hidden',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)', cursor: 'pointer',
    position: 'relative', transition: 'transform 0.15s, box-shadow 0.15s',
  },
  wishThumb: { position: 'relative', width: '100%', paddingTop: '100%', background: '#f3f4f6', overflow: 'hidden' },
  wishThumbImg: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover' },
  wishThumbPlaceholder: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', background: '#f3f4f6' },
  wishSoldOut: { position: 'absolute', top: 8, left: 8, background: 'rgba(0,0,0,0.55)', color: '#fff', fontSize: 10, fontWeight: 700, borderRadius: 99, padding: '2px 7px' },
  wishInfo: { padding: '12px 14px 14px', display: 'flex', flexDirection: 'column', gap: 4 },
  wishCategory: { fontSize: 10.5, fontWeight: 700, color: '#4F7FFF', letterSpacing: 0.5 },
  wishName: { fontSize: 13.5, fontWeight: 600, color: '#1a1a2e', lineHeight: 1.4 },
  wishPrice: { fontSize: 13.5, fontWeight: 700, color: '#1a1a2e', marginTop: 2 },
  wishRemoveBtn: {
    position: 'absolute', top: 8, right: 8,
    width: 28, height: 28, borderRadius: '50%',
    background: 'rgba(255,255,255,0.9)', border: 'none', cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    boxShadow: '0 1px 4px rgba(0,0,0,0.12)',
  },

  // 내 정보
  successBox: {
    display: 'flex', alignItems: 'center', gap: 8,
    background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)',
    borderLeft: '3px solid #10b981', borderRadius: 8,
    padding: '11px 14px', fontSize: 13, color: '#065f46', marginBottom: 20,
  },
  profileCard: {
    background: '#fff', borderRadius: 14,
    padding: '32px 28px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
    display: 'flex', gap: 32, alignItems: 'flex-start',
  },
  profileAvatarWrap: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, flexShrink: 0 },
  profileAvatar: {
    width: 72, height: 72, borderRadius: '50%',
    background: 'linear-gradient(135deg, #4F7FFF, #a78bfa)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 28, fontWeight: 700, color: '#fff',
  },
  profileRoleBadge: {
    fontSize: 10.5, fontWeight: 700, letterSpacing: 0.3,
    color: '#4F7FFF', background: 'rgba(79,127,255,0.08)',
    borderRadius: 99, padding: '3px 10px',
  },
  profileInfo: { flex: 1, display: 'flex', flexDirection: 'column', gap: 16 },
  profileRow: {
    display: 'flex', alignItems: 'center',
    paddingBottom: 16, borderBottom: '1px solid #f3f4f6',
  },
  profileLabel: {
    width: 100, fontSize: 12.5, fontWeight: 600,
    color: '#9ca3af', letterSpacing: 0.3, flexShrink: 0,
  },
  profileValue: { fontSize: 14, color: '#1a1a2e', fontWeight: 500 },
  profileInput: {
    flex: 1, padding: '8px 12px',
    border: '1.5px solid #e5e7eb', borderRadius: 8,
    fontSize: 13.5, color: '#1a1a2e', fontFamily: 'inherit',
    outline: 'none', transition: 'border-color 0.15s',
  },
  profileError: { fontSize: 12.5, color: '#e53e3e', margin: '-8px 0 0' },
  profileBtns: { display: 'flex', gap: 10, marginTop: 4 },
  profileCancelBtn: {
    padding: '9px 20px', background: '#f3f4f6', border: 'none', borderRadius: 8,
    fontSize: 13, fontWeight: 600, color: '#6b7280', cursor: 'pointer', fontFamily: 'inherit',
  },
  profileSaveBtn: {
    padding: '9px 24px', background: '#4F7FFF', border: 'none', borderRadius: 8,
    fontSize: 13, fontWeight: 700, color: '#fff', cursor: 'pointer', fontFamily: 'inherit',
  },
  profileEditBtn: {
    display: 'inline-flex', alignItems: 'center', gap: 6,
    padding: '8px 16px', background: '#f8f9fb',
    border: '1.5px solid #e5e7eb', borderRadius: 8,
    fontSize: 13, fontWeight: 600, color: '#4b5563',
    cursor: 'pointer', fontFamily: 'inherit',
  },

}
