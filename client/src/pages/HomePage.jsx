import { useState, useEffect, useRef } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { useCart } from '@/context/CartContext'
import { useWishlist } from '@/context/WishlistContext'
import api from '@/api/axios'

const CATEGORIES = ['전체', '토너', '앰플', '크림', '선크림']

export default function HomePage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout } = useAuth()
  const { cartCount } = useCart()
  const { isWished, toggleWishlist } = useWishlist()

  const [toast, setToast] = useState('')
  const [scrolled, setScrolled] = useState(false)
  const [heroVisible, setHeroVisible] = useState(false)
  const [products, setProducts] = useState([])
  const [productsLoading, setProductsLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  const [search, setSearch] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [category, setCategory] = useState('전체')

  const debounceRef = useRef(null)
  const LIMIT = 8

  useEffect(() => {
    const name = sessionStorage.getItem('welcome')
    if (name) {
      sessionStorage.removeItem('welcome')
      setToast(name)
      const t = setTimeout(() => setToast(''), 3000)
      return () => clearTimeout(t)
    }
  }, [])

  useEffect(() => {
    const t = setTimeout(() => setHeroVisible(true), 100)
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => { clearTimeout(t); window.removeEventListener('scroll', onScroll) }
  }, [])

  useEffect(() => {
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      setSearch(searchInput)
      setCurrentPage(1)
    }, 350)
  }, [searchInput])

  useEffect(() => {
    setCurrentPage(1)
  }, [category])

  useEffect(() => {
    setProductsLoading(true)
    const params = { page: currentPage, limit: LIMIT }
    if (category !== '전체') params.category = category
    if (search) params.search = search
    api.get('/products', { params })
      .then(({ data }) => {
        setProducts(data.products)
        setTotalPages(data.totalPages)
      })
      .finally(() => setProductsLoading(false))
  }, [currentPage, category, search])

  async function handleWish(e, productId) {
    e.stopPropagation()
    if (!user) return navigate('/login')
    await toggleWishlist(productId)
  }

  return (
    <div style={s.page}>
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { overflow-x: hidden; }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(24px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50%       { transform: translateY(-10px); }
        }
        .hero-badge  { opacity: 0; }
        .hero-title  { opacity: 0; }
        .hero-sub    { opacity: 0; }
        .hero-cta    { opacity: 0; }
        .hero-badge.show  { animation: fadeInUp 0.9s cubic-bezier(0.22,1,0.36,1) 0.1s  forwards; }
        .hero-title.show  { animation: fadeInUp 0.9s cubic-bezier(0.22,1,0.36,1) 0.3s  forwards; }
        .hero-sub.show    { animation: fadeInUp 0.9s cubic-bezier(0.22,1,0.36,1) 0.55s forwards; }
        .hero-cta.show    { animation: fadeInUp 0.9s cubic-bezier(0.22,1,0.36,1) 0.8s  forwards; }
        .orb1 { animation: float 7s ease-in-out infinite; }
        .orb2 { animation: float 9s ease-in-out 1.5s infinite; }
        .nav-btn { background: none; border: none; cursor: pointer; font-family: inherit; transition: color 0.15s; }
        .nav-login:hover { color: #fff !important; }
        .nav-register:hover { background: #3a6dee !important; }
        .hero-shop-btn:hover { background: rgba(255,255,255,0.15) !important; }
        .product-card:hover { transform: translateY(-4px); box-shadow: 0 12px 32px rgba(0,0,0,0.1) !important; }
        .admin-btn:hover { background: rgba(167,139,250,0.15) !important; }
        .cart-nav-btn:hover { background: rgba(255,255,255,0.1) !important; }
        .wish-btn:hover { transform: scale(1.15); }
        .cat-btn:hover { border-color: #4F7FFF !important; color: #4F7FFF !important; }
        .search-input:focus { border-color: #4F7FFF !important; box-shadow: 0 0 0 3px rgba(79,127,255,0.12) !important; }
        @media (max-width: 768px) {
          .nav-inner-r  { padding: 14px 20px !important; }
          .nav-links-r  { display: none !important; }
          .nav-right-r  { gap: 6px !important; }
          .nav-reg-r    { display: none !important; }
          .admin-btn    { font-size: 11px !important; padding: 6px 10px !important; }
          .hero-main-r  { font-size: 52px !important; }
          .hero-sub-r   { font-size: 22px !important; letter-spacing: 2px !important; }
          .brand-r      { padding: 72px 20px !important; }
          .brand-title-r { font-size: 52px !important; }
          .brand-sub-r  { font-size: 15px !important; }
          .products-r   { padding: 60px 20px !important; }
          .search-wrap-r { max-width: 100% !important; }
          .footer-inner-r { flex-direction: column !important; gap: 10px !important; text-align: center !important; }
        }
        @keyframes toastIn {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes toastOut {
          from { opacity: 1; transform: translateY(0); }
          to   { opacity: 0; transform: translateY(20px); }
        }
        .welcome-toast { animation: toastIn 0.35s ease forwards; }
        @media (max-width: 480px) {
          .hero-main-r  { font-size: 40px !important; }
          .hero-sub-r   { font-size: 18px !important; }
          .brand-title-r { font-size: 40px !important; }
        }
      `}</style>

      {/* 환영 토스트 */}
      {toast && (
        <div className="welcome-toast" style={{
          position: 'fixed', bottom: 32, left: '50%', transform: 'translateX(-50%)',
          background: '#1a1f35', color: '#fff', borderRadius: 12,
          padding: '14px 24px', fontSize: 14, fontWeight: 600,
          boxShadow: '0 8px 24px rgba(0,0,0,0.25)',
          display: 'flex', alignItems: 'center', gap: 10,
          zIndex: 9999, whiteSpace: 'nowrap',
        }}>
          <div style={{ width: 22, height: 22, borderRadius: '50%', background: 'linear-gradient(135deg,#4F7FFF,#a78bfa)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <svg width="11" height="11" viewBox="0 0 11 11" fill="none"><path d="M2 5.5L4.5 8L9 3" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </div>
          {toast}님 환영합니다!
        </div>
      )}

      {/* 네비게이션 바 */}
      <nav style={{ ...s.nav, ...(scrolled ? s.navScrolled : {}) }}>
        <div style={s.navInner} className="nav-inner-r">
          <div style={s.navLogo} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div style={s.navLogoDot} />
            <span style={s.navLogoText}>딸깍맨즈케어</span>
          </div>
          <div style={s.navLinks} className="nav-links-r">
            <span style={s.navLink} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>홈</span>
            <span style={s.navLink} onClick={() => document.getElementById('brand')?.scrollIntoView({ behavior: 'smooth' })}>브랜드</span>
            <span style={s.navLink} onClick={() => document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })}>상품</span>
          </div>
          <div style={s.navRight} className="nav-right-r">
            {user?.userType === 'admin' && (
              <button className="admin-btn nav-btn" onClick={() => navigate('/admin')} style={s.adminNavBtn}>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ flexShrink: 0 }}>
                  <rect x="1" y="1" width="5" height="5" rx="1.5" stroke="#a78bfa" strokeWidth="1.5"/>
                  <rect x="8" y="1" width="5" height="5" rx="1.5" stroke="#a78bfa" strokeWidth="1.5"/>
                  <rect x="1" y="8" width="5" height="5" rx="1.5" stroke="#a78bfa" strokeWidth="1.5"/>
                  <rect x="8" y="8" width="5" height="5" rx="1.5" stroke="#a78bfa" strokeWidth="1.5"/>
                </svg>
                관리자 페이지
              </button>
            )}
            {user ? (
              <>
                {user.userType !== 'admin' && (
                  <button className="nav-btn nav-register nav-reg-r" onClick={() => navigate('/mypage')} style={s.navRegisterBtn}>
                    마이페이지
                  </button>
                )}
                <button className="cart-nav-btn nav-btn" onClick={() => navigate('/mypage')} style={s.cartNavBtn} title="장바구니">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
                    <line x1="3" y1="6" x2="21" y2="6"/>
                    <path d="M16 10a4 4 0 01-8 0"/>
                  </svg>
                  {cartCount > 0 && (
                    <span style={s.cartBadge}>{cartCount > 99 ? '99+' : cartCount}</span>
                  )}
                </button>
                <button className="nav-btn nav-login" onClick={logout} style={s.navLoginBtn}>로그아웃</button>
              </>
            ) : (
              <>
                <button className="nav-btn nav-login" onClick={() => navigate('/login')} style={s.navLoginBtn}>로그인</button>
                <button className="nav-btn nav-register" onClick={() => navigate('/register')} style={s.navRegisterBtn}>회원가입</button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* 히어로 섹션 */}
      <section style={s.hero}>
        <div className="orb1" style={s.orb1} />
        <div className="orb2" style={s.orb2} />
        <div style={s.orb3} />
        <div style={s.heroContent}>
          <div className={`hero-badge${heroVisible ? ' show' : ''}`} style={s.heroBadge}>DDALGGAK MEN'S CARE</div>
          <h1 className={`hero-title${heroVisible ? ' show' : ''}`} style={s.heroTitle}>
            <span style={s.heroTitleMain} className="hero-main-r">딸깍</span>
            <span style={s.heroTitleSub} className="hero-sub-r">맨즈케어</span>
          </h1>
          <p className={`hero-sub${heroVisible ? ' show' : ''}`} style={s.heroSub}>당신의 취향을 담다.</p>
          <div className={`hero-cta${heroVisible ? ' show' : ''}`} style={{ display: 'flex', gap: 12 }}>
            <button style={s.heroShopBtn} onClick={() => document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })}>
              상품 둘러보기
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M8 3v10M3 9l5 4 5-4" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </div>
        </div>
        <div style={s.heroScroll}><div style={s.heroScrollDot} /></div>
      </section>

      {/* 브랜드 섹션 */}
      <section id="brand" style={s.brand} className="brand-r">
        <div style={s.brandInner}>
          <span style={s.brandEyebrow}>BRAND STORY</span>
          <h2 style={s.brandTitle} className="brand-title-r">딸깍.</h2>
          <p style={s.brandSub} className="brand-sub-r">최소한의 노력으로 피부 건강을 지키다.</p>
          <div style={s.brandDivider} />
        </div>
      </section>

      {/* 상품 섹션 */}
      <section id="products" style={s.products} className="products-r">
        <div style={s.productsInner}>
          <div style={s.sectionHead}>
            <span style={s.sectionBadge}>PRODUCTS</span>
            <h2 style={s.sectionTitle}>전체 상품</h2>
            <p style={s.sectionSub}>딸깍맨즈케어의 엄선된 제품들을 만나보세요.</p>
          </div>

          {/* 검색 + 카테고리 필터 */}
          <div style={s.filterWrap}>
            <div style={s.searchWrap} className="search-wrap-r">
              <svg width="16" height="16" viewBox="0 0 20 20" fill="none" style={s.searchIcon}>
                <circle cx="9" cy="9" r="6" stroke="#9ca3af" strokeWidth="1.8"/>
                <path d="M13.5 13.5L17 17" stroke="#9ca3af" strokeWidth="1.8" strokeLinecap="round"/>
              </svg>
              <input
                className="search-input"
                style={s.searchInput}
                placeholder="상품 검색..."
                value={searchInput}
                onChange={e => setSearchInput(e.target.value)}
              />
              {searchInput && (
                <button style={s.searchClear} onClick={() => setSearchInput('')}>
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path d="M3 3l8 8M11 3l-8 8" stroke="#9ca3af" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                </button>
              )}
            </div>
            <div style={s.catRow}>
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  className="cat-btn"
                  style={{ ...s.catBtn, ...(cat === category ? s.catBtnActive : {}) }}
                  onClick={() => setCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {productsLoading ? (
            <div style={s.emptyState}><p style={{ fontSize: 14, color: '#9ca3af' }}>불러오는 중...</p></div>
          ) : products.length === 0 ? (
            <div style={s.emptyState}>
              <div style={s.emptyIcon}>
                <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                  <rect x="6" y="12" width="28" height="22" rx="3" stroke="#d1d5db" strokeWidth="2"/>
                  <path d="M14 12V10a6 6 0 0 1 12 0v2" stroke="#d1d5db" strokeWidth="2" strokeLinecap="round"/>
                  <path d="M15 20h10M15 26h6" stroke="#d1d5db" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              </div>
              <p style={s.emptyTitle}>
                {search || category !== '전체' ? '검색 결과가 없습니다.' : '등록된 상품이 없습니다'}
              </p>
              <p style={s.emptySub}>
                {search || category !== '전체'
                  ? '다른 검색어나 카테고리를 시도해보세요.'
                  : user?.userType === 'admin' ? '관리자 페이지에서 상품을 등록해주세요.' : '곧 새로운 상품이 등록될 예정입니다.'}
              </p>
            </div>
          ) : (
            <>
              <div style={s.productGrid}>
                {products.map(p => (
                  <div key={p._id} className="product-card" style={s.productCard} onClick={() => navigate(`/products/${p._id}`)}>
                    <div style={s.productImageWrap}>
                      {p.images?.[0]
                        ? <img src={p.images[0]} alt={p.name} style={s.productImage} loading="lazy" />
                        : <div style={s.productImagePlaceholder}>
                            <svg width="36" height="36" viewBox="0 0 40 40" fill="none">
                              <rect x="6" y="12" width="28" height="22" rx="3" stroke="#d1d5db" strokeWidth="2"/>
                              <path d="M14 12V10a6 6 0 0 1 12 0v2" stroke="#d1d5db" strokeWidth="2" strokeLinecap="round"/>
                            </svg>
                          </div>
                      }
                      {p.stock === 0 && <div style={s.soldOutBadge}>품절</div>}
                      <button
                        className="wish-btn"
                        style={s.wishBtn}
                        onClick={(e) => handleWish(e, p._id)}
                        title={isWished(p._id) ? '찜 해제' : '찜하기'}
                      >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill={isWished(p._id) ? '#ef4444' : 'none'} stroke={isWished(p._id) ? '#ef4444' : 'rgba(255,255,255,0.8)'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/>
                        </svg>
                      </button>
                    </div>
                    <div style={s.productInfo}>
                      <span style={s.productCategory}>{p.category}</span>
                      <p style={s.productName}>{p.name}</p>
                      {p.recommendedFor && <p style={s.productRecommended}>{p.recommendedFor}</p>}
                      <p style={s.productPrice}>{p.price.toLocaleString()}원</p>
                    </div>
                  </div>
                ))}
              </div>
              {totalPages > 1 && (
                <div style={s.pagination}>
                  <button
                    style={{ ...s.pageBtn, ...(currentPage === 1 ? s.pageBtnDisabled : {}) }}
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                  >이전</button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
                    <button
                      key={n}
                      style={{ ...s.pageBtn, ...(n === currentPage ? s.pageBtnActive : {}) }}
                      onClick={() => setCurrentPage(n)}
                    >{n}</button>
                  ))}
                  <button
                    style={{ ...s.pageBtn, ...(currentPage === totalPages ? s.pageBtnDisabled : {}) }}
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                  >다음</button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* 푸터 */}
      <footer style={s.footer}>
        <div style={s.footerInner} className="footer-inner-r">
          <div style={s.footerLogo}>
            <div style={s.navLogoDot} />
            <span style={{ ...s.navLogoText, fontSize: 13 }}>딸깍맨즈케어</span>
          </div>
          <span style={s.footerCopy}>© 2026 딸깍맨즈케어. All rights reserved.</span>
        </div>
      </footer>
    </div>
  )
}

const s = {
  page: { fontFamily: "'Pretendard', 'Noto Sans KR', -apple-system, sans-serif", background: '#f8f9fb', minHeight: '100vh' },

  nav: { position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100, transition: 'background 0.2s, box-shadow 0.2s', background: 'transparent' },
  navScrolled: { background: 'rgba(15,18,33,0.95)', backdropFilter: 'blur(12px)', boxShadow: '0 1px 0 rgba(255,255,255,0.06)' },
  navInner: { maxWidth: 1200, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 32px' },
  navLogo: { display: 'flex', alignItems: 'center', gap: 9, cursor: 'pointer' },
  navLogoDot: { width: 8, height: 8, borderRadius: '50%', background: 'linear-gradient(135deg, #4F7FFF, #a78bfa)', boxShadow: '0 0 8px rgba(79,127,255,0.6)' },
  navLogoText: { fontSize: 15, fontWeight: 700, color: '#fff', letterSpacing: 0.3 },
  navLinks: { display: 'flex', gap: 32 },
  navLink: { fontSize: 14, color: 'rgba(255,255,255,0.65)', cursor: 'pointer', fontWeight: 500, letterSpacing: 0.2, transition: 'color 0.15s' },
  navRight: { display: 'flex', alignItems: 'center', gap: 10 },
  navLoginBtn: { fontSize: 13.5, color: 'rgba(255,255,255,0.55)', fontWeight: 500, padding: '7px 12px', letterSpacing: 0.2 },
  navRegisterBtn: { fontSize: 13.5, color: '#fff', fontWeight: 600, background: '#4F7FFF', borderRadius: 8, padding: '7px 16px', letterSpacing: 0.2, border: 'none', cursor: 'pointer', transition: 'background 0.15s' },
  adminNavBtn: { display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, color: '#a78bfa', fontWeight: 600, background: 'rgba(167,139,250,0.1)', border: '1px solid rgba(167,139,250,0.25)', borderRadius: 8, padding: '7px 13px', transition: 'background 0.15s' },
  cartNavBtn: { position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', width: 36, height: 36, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 10, cursor: 'pointer', transition: 'background 0.15s', padding: 0 },
  cartBadge: { position: 'absolute', top: -6, right: -6, background: '#ef4444', color: '#fff', fontSize: 10, fontWeight: 700, borderRadius: 99, minWidth: 18, height: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 4px', lineHeight: 1, boxShadow: '0 0 0 2px rgba(15,18,33,0.9)' },

  hero: { position: 'relative', minHeight: '100vh', background: 'linear-gradient(160deg, #1a1f35 0%, #0f1221 100%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  orb1: { position: 'absolute', top: '-100px', right: '-80px', width: 500, height: 500, borderRadius: '50%', pointerEvents: 'none', background: 'radial-gradient(circle, rgba(79,127,255,0.16) 0%, transparent 70%)' },
  orb2: { position: 'absolute', bottom: '-80px', left: '-60px', width: 420, height: 420, borderRadius: '50%', pointerEvents: 'none', background: 'radial-gradient(circle, rgba(167,139,250,0.13) 0%, transparent 70%)' },
  orb3: { position: 'absolute', top: '45%', left: '25%', width: 240, height: 240, borderRadius: '50%', pointerEvents: 'none', background: 'radial-gradient(circle, rgba(79,127,255,0.06) 0%, transparent 70%)' },
  heroContent: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, zIndex: 1, textAlign: 'center', padding: '0 24px' },
  heroBadge: { fontSize: 10.5, fontWeight: 700, letterSpacing: 3, color: '#4F7FFF', background: 'rgba(79,127,255,0.12)', border: '1px solid rgba(79,127,255,0.25)', borderRadius: 99, padding: '5px 14px' },
  heroTitle: { display: 'flex', alignItems: 'baseline', gap: 6, lineHeight: 1.1 },
  heroTitleMain: { fontSize: 80, fontWeight: 800, letterSpacing: -1, background: 'linear-gradient(135deg, #ffffff 0%, rgba(255,255,255,0.82) 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' },
  heroTitleSub: { fontSize: 38, fontWeight: 300, letterSpacing: 4, color: 'rgba(255,255,255,0.42)' },
  heroSub: { fontSize: 14, color: 'rgba(255,255,255,0.32)', letterSpacing: 3, fontWeight: 300 },
  heroShopBtn: { display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.18)', color: '#fff', borderRadius: 10, padding: '13px 28px', fontSize: 14, fontWeight: 600, cursor: 'pointer', letterSpacing: 0.3, transition: 'background 0.18s' },
  heroScroll: { position: 'absolute', bottom: 36, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 },
  heroScrollDot: { width: 4, height: 28, borderRadius: 99, background: 'linear-gradient(to bottom, #4F7FFF, transparent)', animation: 'float 2s ease-in-out infinite' },

  brand: { background: 'linear-gradient(160deg, #1a1f35 0%, #0f1221 100%)', padding: '120px 32px', textAlign: 'center' },
  brandInner: { maxWidth: 600, margin: '0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 },
  brandEyebrow: { fontSize: 10.5, fontWeight: 700, letterSpacing: 3, color: '#4F7FFF', background: 'rgba(79,127,255,0.12)', border: '1px solid rgba(79,127,255,0.25)', borderRadius: 99, padding: '5px 14px' },
  brandTitle: { fontSize: 72, fontWeight: 800, letterSpacing: -2, background: 'linear-gradient(135deg, #ffffff 0%, rgba(255,255,255,0.75) 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', lineHeight: 1 },
  brandSub: { fontSize: 18, fontWeight: 300, letterSpacing: 1, color: 'rgba(255,255,255,0.55)', lineHeight: 1.8 },
  brandDivider: { width: 40, height: 2, borderRadius: 99, background: 'linear-gradient(90deg, #4F7FFF, #a78bfa)', marginTop: 8 },

  products: { background: '#f8f9fb', padding: '96px 32px' },
  productsInner: { maxWidth: 1200, margin: '0 auto' },
  sectionHead: { marginBottom: 36, textAlign: 'center' },
  sectionBadge: { display: 'inline-block', fontSize: 10.5, fontWeight: 700, letterSpacing: 2.5, color: '#4F7FFF', background: 'rgba(79,127,255,0.08)', borderRadius: 99, padding: '4px 12px', marginBottom: 14 },
  sectionTitle: { fontSize: 30, fontWeight: 700, color: '#1a1a2e', margin: '0 0 10px' },
  sectionSub: { fontSize: 14, color: '#9ca3af' },

  filterWrap: { marginBottom: 32, display: 'flex', flexDirection: 'column', gap: 14 },
  searchWrap: { position: 'relative', maxWidth: 400 },
  searchIcon: { position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' },
  searchInput: { width: '100%', padding: '10px 36px 10px 38px', border: '1.5px solid #e5e7eb', borderRadius: 10, fontSize: 13.5, color: '#1a1a2e', fontFamily: 'inherit', outline: 'none', background: '#fff', transition: 'border-color 0.15s, box-shadow 0.15s' },
  searchClear: { position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: 4 },
  catRow: { display: 'flex', gap: 8, flexWrap: 'wrap' },
  catBtn: { padding: '6px 16px', borderRadius: 99, border: '1.5px solid #e5e7eb', background: '#fff', fontSize: 13, color: '#6b7280', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 500, transition: 'all 0.15s' },
  catBtnActive: { background: '#4F7FFF', borderColor: '#4F7FFF', color: '#fff', fontWeight: 600 },

  emptyState: { display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '80px 0', gap: 12 },
  emptyIcon: { width: 80, height: 80, borderRadius: '50%', background: '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  emptyTitle: { fontSize: 16, fontWeight: 600, color: '#6b7280' },
  emptySub: { fontSize: 13.5, color: '#9ca3af' },

  productGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 24 },
  productCard: { background: '#fff', borderRadius: 16, boxShadow: '0 2px 8px rgba(0,0,0,0.06)', overflow: 'hidden', transition: 'transform 0.2s, box-shadow 0.2s', cursor: 'pointer' },
  productImageWrap: { position: 'relative', width: '100%', paddingTop: '100%', background: '#f3f4f6', overflow: 'hidden' },
  productImage: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover' },
  productImagePlaceholder: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  soldOutBadge: { position: 'absolute', top: 10, right: 10, background: 'rgba(0,0,0,0.55)', color: '#fff', fontSize: 11, fontWeight: 700, borderRadius: 99, padding: '3px 9px', letterSpacing: 0.5 },
  wishBtn: { position: 'absolute', top: 10, left: 10, width: 32, height: 32, borderRadius: '50%', background: 'rgba(0,0,0,0.35)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'transform 0.15s', backdropFilter: 'blur(4px)' },
  productInfo: { padding: '16px 18px 20px', display: 'flex', flexDirection: 'column', gap: 6 },
  productCategory: { fontSize: 11, fontWeight: 600, color: '#4F7FFF', letterSpacing: 0.5 },
  productName: { fontSize: 14.5, fontWeight: 700, color: '#1a1a2e', lineHeight: 1.4 },
  productRecommended: { fontSize: 12, color: '#9ca3af', lineHeight: 1.5 },
  productPrice: { fontSize: 15, fontWeight: 700, color: '#1a1a2e', marginTop: 4 },

  pagination: { display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8, marginTop: 40 },
  pageBtn: { minWidth: 36, height: 36, background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, fontSize: 13.5, fontWeight: 500, color: '#4b5563', cursor: 'pointer', padding: '0 12px', transition: 'all 0.15s', fontFamily: 'inherit' },
  pageBtnActive: { background: '#4F7FFF', borderColor: '#4F7FFF', color: '#fff', fontWeight: 700 },
  pageBtnDisabled: { color: '#d1d5db', cursor: 'not-allowed' },

  footer: { background: '#0f1221', padding: '28px 32px' },
  footerInner: { maxWidth: 1200, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  footerLogo: { display: 'flex', alignItems: 'center', gap: 8 },
  footerCopy: { fontSize: 12, color: 'rgba(255,255,255,0.2)' },
}
