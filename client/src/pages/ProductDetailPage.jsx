import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '@/api/axios'
import { useAuth } from '@/context/AuthContext'
import { useCart } from '@/context/CartContext'
import { useWishlist } from '@/context/WishlistContext'

export default function ProductDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { refreshCart } = useCart()
  const { isWished, toggleWishlist } = useWishlist()

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)

  // 장바구니 담기 상태
  const [cartLoading, setCartLoading] = useState(false)
  const [cartDone, setCartDone] = useState(false)


  // 리뷰
  const [reviews, setReviews] = useState([])
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewContent, setReviewContent] = useState('')
  const [reviewLoading, setReviewLoading] = useState(false)
  const [reviewError, setReviewError] = useState('')

  const fetchReviews = () =>
    api.get(`/reviews/${id}`).then(({ data }) => setReviews(data)).catch(() => {})

  useEffect(() => {
    api.get(`/products/${id}`)
      .then(({ data }) => setProduct(data))
      .catch(() => navigate('/'))
      .finally(() => setLoading(false))
    fetchReviews()
  }, [id])

  async function handleAddToCart() {
    if (!user) return navigate('/login')
    setCartLoading(true)
    try {
      await api.post('/cart', { productId: product._id, quantity })
      refreshCart()
      setCartDone(true)
      setTimeout(() => setCartDone(false), 2000)
    } catch (err) {
      alert(err.response?.data?.message || '장바구니 담기 실패')
    } finally {
      setCartLoading(false)
    }
  }

  async function handleReviewSubmit() {
    if (!reviewContent.trim()) { setReviewError('내용을 입력해주세요.'); return }
    setReviewLoading(true)
    setReviewError('')
    try {
      await api.post(`/reviews/${id}`, { rating: reviewRating, content: reviewContent })
      setReviewContent('')
      setReviewRating(5)
      fetchReviews()
    } catch (err) {
      setReviewError(err.response?.data?.message || '리뷰 작성 실패')
    } finally {
      setReviewLoading(false)
    }
  }

  async function handleReviewDelete(reviewId) {
    try {
      await api.delete(`/reviews/${reviewId}`)
      setReviews(prev => prev.filter(r => r._id !== reviewId))
    } catch (err) {
      alert(err.response?.data?.message || '삭제 실패')
    }
  }

  const avgRating = reviews.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : null

  const myReview = reviews.find(r => r.userId === user?.userId)

  if (loading) return <div style={s.loadingWrap}><p style={s.loadingText}>불러오는 중...</p></div>
  if (!product) return (
    <div style={s.loadingWrap}>
      <p style={{ ...s.loadingText, color: '#e53e3e' }}>상품을 찾을 수 없습니다.</p>
      <button onClick={() => navigate('/')} style={{ marginTop: 16, padding: '10px 24px', background: '#1a1a2e', color: '#fff', border: 'none', borderRadius: 8, fontSize: 14, cursor: 'pointer' }}>홈으로</button>
    </div>
  )

  const soldOut = product.stock === 0

  return (
    <div style={s.page}>
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        .back-btn:hover { color: #1a1a2e !important; }
        .qty-btn:hover { background: #e5e7eb !important; }
        .cart-btn:hover:not(:disabled) { background: #1a1a2e !important; }
        .buy-btn:hover:not(:disabled) { background: #3a6dee !important; }
        .modal-close:hover { background: #f3f4f6 !important; }
        .modal-confirm:hover:not(:disabled) { background: #3a6dee !important; }
        .wish-detail-btn:hover { transform: scale(1.08); }
        @media (max-width: 768px) {
          .nav-inner-r  { padding: 14px 20px !important; }
          .main-r       { padding: 24px 16px !important; }
          .card-r       { grid-template-columns: 1fr !important; gap: 0 !important; }
          .image-wrap-r { min-height: 280px !important; }
          .info-r       { padding: 24px 20px !important; }
          .reviews-r    { padding: 32px 16px !important; }
        }
      `}</style>

      {/* 네비 */}
      <nav style={s.nav}>
        <div style={s.navInner} className="nav-inner-r">
          <div style={s.navLogo} onClick={() => navigate('/')}>
            <div style={s.navDot} />
            <span style={s.navLogoText}>딸깍맨즈케어</span>
          </div>
          <button className="back-btn" onClick={() => navigate(-1)} style={s.backBtn}>
            ← 목록으로
          </button>
        </div>
      </nav>

      {/* 본문 */}
      <main style={s.main} className="main-r">
        <div style={s.card} className="card-r">
          {/* 이미지 */}
          <div style={s.imageWrap} className="image-wrap-r">
            {product.images?.[0]
              ? <img src={product.images[0]} alt={product.name} style={s.image} loading="eager" />
              : <div style={s.imagePlaceholder}>
                  <svg width="48" height="48" viewBox="0 0 40 40" fill="none">
                    <rect x="6" y="12" width="28" height="22" rx="3" stroke="#d1d5db" strokeWidth="2"/>
                    <path d="M14 12V10a6 6 0 0 1 12 0v2" stroke="#d1d5db" strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                </div>
            }
            {soldOut && <div style={s.soldOutOverlay}>품절</div>}
            <button
              className="wish-detail-btn"
              style={s.wishDetailBtn}
              onClick={async () => {
                if (!user) return navigate('/login')
                await toggleWishlist(product._id)
              }}
              title={isWished(product._id) ? '찜 해제' : '찜하기'}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill={isWished(product._id) ? '#ef4444' : 'none'} stroke={isWished(product._id) ? '#ef4444' : '#6b7280'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/>
              </svg>
              {isWished(product._id) ? '찜 해제' : '찜하기'}
            </button>
          </div>

          {/* 정보 */}
          <div style={s.info} className="info-r">
            <span style={s.category}>{product.category}</span>
            <h1 style={s.name}>{product.name}</h1>

            {product.recommendedFor && (
              <p style={s.recommended}>
                <span style={s.recommendedLabel}>추천 피부</span>
                {product.recommendedFor}
              </p>
            )}

            {product.description && (
              <p style={s.description}>{product.description}</p>
            )}

            <div style={s.divider} />

            <div style={s.priceRow}>
              <span style={s.price}>{product.price.toLocaleString()}원</span>
              <span style={{ ...s.stockBadge, ...(soldOut ? s.stockBadgeSoldOut : s.stockBadgeOk) }}>
                {soldOut ? '품절' : `재고 ${product.stock}개`}
              </span>
            </div>

            {/* 수량 */}
            {!soldOut && (
              <div style={s.qtyRow}>
                <span style={s.qtyLabel}>수량</span>
                <div style={s.qtyControl}>
                  <button
                    className="qty-btn"
                    style={s.qtyBtn}
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                  >−</button>
                  <span style={s.qtyValue}>{quantity}</span>
                  <button
                    className="qty-btn"
                    style={s.qtyBtn}
                    onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
                    disabled={quantity >= product.stock}
                  >+</button>
                </div>
                <span style={s.totalPrice}>
                  합계 {(product.price * quantity).toLocaleString()}원
                </span>
              </div>
            )}

            {/* 버튼 */}
            <div style={s.btnRow}>
              <button
                className="cart-btn"
                style={{ ...s.cartBtn, ...(soldOut ? s.btnDisabled : {}) }}
                onClick={handleAddToCart}
                disabled={soldOut || cartLoading}
              >
                {cartDone ? '✓ 담겼습니다!' : cartLoading ? '담는 중...' : '장바구니 담기'}
              </button>
              <button
                className="buy-btn"
                style={{ ...s.buyBtn, ...(soldOut ? s.btnDisabled : {}) }}
                onClick={() => {
                  if (!user) return navigate('/login')
                  navigate('/checkout', { state: { type: 'direct', product, quantity } })
                }}
                disabled={soldOut}
              >
                바로 구매
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* 리뷰 섹션 */}
      <div style={s.reviewSection}>
        <div style={s.reviewHeader}>
          <div>
            <h2 style={s.reviewTitle}>고객 리뷰</h2>
            {avgRating && (
              <div style={s.reviewAvg}>
                <Stars rating={parseFloat(avgRating)} size={18} />
                <span style={s.reviewAvgNum}>{avgRating}</span>
                <span style={s.reviewCount}>({reviews.length}개)</span>
              </div>
            )}
          </div>
        </div>

        {/* 리뷰 작성 */}
        {user && !myReview && (
          <div style={s.reviewFormCard}>
            <p style={s.reviewFormTitle}>리뷰 작성</p>
            <div style={s.ratingPicker}>
              {[1,2,3,4,5].map(n => (
                <button
                  key={n}
                  style={s.starBtn}
                  onClick={() => setReviewRating(n)}
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill={n <= reviewRating ? '#f59e0b' : '#e5e7eb'} stroke={n <= reviewRating ? '#f59e0b' : '#d1d5db'} strokeWidth="1">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                  </svg>
                </button>
              ))}
              <span style={s.ratingLabel}>{reviewRating}점</span>
            </div>
            <textarea
              style={s.reviewTextarea}
              placeholder="사용 후기를 남겨주세요."
              value={reviewContent}
              onChange={e => setReviewContent(e.target.value)}
              rows={3}
            />
            {reviewError && <p style={s.reviewError}>{reviewError}</p>}
            <button
              style={{ ...s.reviewSubmitBtn, ...(reviewLoading ? { opacity: 0.7 } : {}) }}
              onClick={handleReviewSubmit}
              disabled={reviewLoading}
            >
              {reviewLoading ? '등록 중...' : '리뷰 등록'}
            </button>
          </div>
        )}
        {!user && (
          <div style={s.reviewLoginPrompt}>
            <span>리뷰를 작성하려면 </span>
            <button style={s.reviewLoginBtn} onClick={() => navigate('/login')}>로그인</button>
            <span>이 필요합니다.</span>
          </div>
        )}
        {user && myReview && (
          <div style={s.myReviewNote}>이미 리뷰를 작성하셨습니다.</div>
        )}

        {/* 리뷰 목록 */}
        {reviews.length === 0 ? (
          <div style={s.reviewEmpty}>아직 리뷰가 없습니다. 첫 번째 리뷰를 남겨보세요.</div>
        ) : (
          <div style={s.reviewList}>
            {reviews.map(review => (
              <div key={review._id} style={s.reviewCard}>
                <div style={s.reviewCardTop}>
                  <div style={s.reviewCardLeft}>
                    <div style={s.reviewerAvatar}>{review.userName?.[0] ?? '?'}</div>
                    <div>
                      <div style={s.reviewerName}>{review.userName}</div>
                      <div style={s.reviewDate}>{new Date(review.createdAt).toLocaleDateString('ko-KR')}</div>
                    </div>
                  </div>
                  <div style={s.reviewCardRight}>
                    <Stars rating={review.rating} size={14} />
                    {(user?.userId === review.userId || user?.userType === 'admin') && (
                      <button style={s.reviewDelBtn} onClick={() => handleReviewDelete(review._id)}>삭제</button>
                    )}
                  </div>
                </div>
                <p style={s.reviewContent}>{review.content}</p>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  )
}

function Stars({ rating, size = 16 }) {
  return (
    <div style={{ display: 'flex', gap: 2 }}>
      {[1,2,3,4,5].map(n => (
        <svg key={n} width={size} height={size} viewBox="0 0 24 24" fill={n <= rating ? '#f59e0b' : '#e5e7eb'} stroke={n <= rating ? '#f59e0b' : '#d1d5db'} strokeWidth="1">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
        </svg>
      ))}
    </div>
  )
}

const s = {
  page: {
    minHeight: '100vh', background: '#f8f9fb',
    fontFamily: "'Pretendard', 'Noto Sans KR', -apple-system, sans-serif",
  },
  loadingWrap: {
    minHeight: '100vh', display: 'flex',
    alignItems: 'center', justifyContent: 'center',
  },
  loadingText: { fontSize: 14, color: '#9ca3af' },

  nav: {
    background: 'rgba(15,18,33,0.97)',
    backdropFilter: 'blur(12px)',
    borderBottom: '1px solid rgba(255,255,255,0.06)',
  },
  navInner: {
    maxWidth: 1000, margin: '0 auto',
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '18px 32px',
  },
  navLogo: {
    display: 'flex', alignItems: 'center', gap: 9, cursor: 'pointer',
  },
  navDot: {
    width: 8, height: 8, borderRadius: '50%',
    background: 'linear-gradient(135deg, #4F7FFF, #a78bfa)',
    boxShadow: '0 0 8px rgba(79,127,255,0.6)',
  },
  navLogoText: { fontSize: 15, fontWeight: 700, color: '#fff', letterSpacing: 0.3 },
  backBtn: {
    background: 'none', border: 'none', cursor: 'pointer',
    fontSize: 13.5, color: 'rgba(255,255,255,0.45)',
    fontFamily: 'inherit', fontWeight: 500,
    transition: 'color 0.15s',
  },

  main: {
    maxWidth: 1000, margin: '0 auto',
    padding: '48px 32px',
  },
  card: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: 48,
    background: '#fff',
    borderRadius: 20,
    boxShadow: '0 2px 16px rgba(0,0,0,0.07)',
    overflow: 'hidden',
  },

  imageWrap: {
    position: 'relative',
    background: '#f3f4f6',
    minHeight: 420,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  image: { width: '100%', height: '100%', objectFit: 'cover', display: 'block' },
  imagePlaceholder: {
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  wishDetailBtn: {
    position: 'absolute', bottom: 16, right: 16,
    display: 'flex', alignItems: 'center', gap: 6,
    background: '#fff', border: '1.5px solid #e5e7eb', borderRadius: 99,
    padding: '7px 14px', fontSize: 12.5, fontWeight: 600, color: '#6b7280',
    cursor: 'pointer', fontFamily: 'inherit', transition: 'transform 0.15s',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
  },
  soldOutOverlay: {
    position: 'absolute', inset: 0,
    background: 'rgba(0,0,0,0.35)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 22, fontWeight: 800, color: '#fff', letterSpacing: 4,
  },

  info: {
    padding: '40px 40px 40px 0',
    display: 'flex', flexDirection: 'column', gap: 14,
  },
  category: {
    fontSize: 11.5, fontWeight: 700, color: '#4F7FFF',
    letterSpacing: 1,
  },
  name: {
    fontSize: 24, fontWeight: 800, color: '#1a1a2e', lineHeight: 1.35,
  },
  recommended: {
    fontSize: 13, color: '#6b7280', lineHeight: 1.6,
    display: 'flex', flexDirection: 'column', gap: 2,
  },
  recommendedLabel: {
    fontSize: 11, fontWeight: 700, color: '#9ca3af', letterSpacing: 0.5,
    textTransform: 'uppercase', marginBottom: 2,
  },
  description: {
    fontSize: 13.5, color: '#4b5563', lineHeight: 1.8,
  },
  divider: {
    height: 1, background: '#f0f1f5', margin: '4px 0',
  },
  priceRow: {
    display: 'flex', alignItems: 'center', gap: 12,
  },
  price: {
    fontSize: 26, fontWeight: 800, color: '#1a1a2e',
  },
  stockBadge: {
    fontSize: 11.5, fontWeight: 600, borderRadius: 99,
    padding: '3px 10px',
  },
  stockBadgeOk: {
    background: 'rgba(16,185,129,0.1)', color: '#10b981',
  },
  stockBadgeSoldOut: {
    background: 'rgba(229,62,62,0.1)', color: '#e53e3e',
  },

  qtyRow: {
    display: 'flex', alignItems: 'center', gap: 16,
  },
  qtyLabel: {
    fontSize: 13, fontWeight: 600, color: '#6b7280', minWidth: 24,
  },
  qtyControl: {
    display: 'flex', alignItems: 'center', gap: 0,
    border: '1px solid #e5e7eb', borderRadius: 10, overflow: 'hidden',
  },
  qtyBtn: {
    width: 36, height: 36, border: 'none', background: '#f9fafb',
    fontSize: 18, cursor: 'pointer', color: '#4b5563',
    transition: 'background 0.15s', fontFamily: 'inherit',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  qtyValue: {
    width: 44, textAlign: 'center',
    fontSize: 14, fontWeight: 600, color: '#1a1a2e',
  },
  totalPrice: {
    fontSize: 13.5, fontWeight: 600, color: '#4b5563',
  },

  btnRow: {
    display: 'flex', gap: 10, marginTop: 8,
  },
  cartBtn: {
    flex: 1, padding: '14px 0',
    background: '#1a1a2e', color: '#fff',
    border: 'none', borderRadius: 12,
    fontSize: 14, fontWeight: 700, cursor: 'pointer',
    fontFamily: 'inherit', transition: 'background 0.15s',
  },
  buyBtn: {
    flex: 1, padding: '14px 0',
    background: '#4F7FFF', color: '#fff',
    border: 'none', borderRadius: 12,
    fontSize: 14, fontWeight: 700, cursor: 'pointer',
    fontFamily: 'inherit', transition: 'background 0.15s',
  },
  btnDisabled: {
    background: '#e5e7eb', color: '#9ca3af', cursor: 'not-allowed',
  },

  modalTitle: {
    fontSize: 18, fontWeight: 700, color: '#1a1a2e', marginBottom: 16,
  },
  orderSummary: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    background: '#f8f9fb', borderRadius: 10, padding: '12px 14px', marginBottom: 14,
  },
  orderSummaryName: {
    fontSize: 13, fontWeight: 600, color: '#1a1a2e',
    flex: 1, marginRight: 8,
    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
  },
  orderSummaryPrice: {
    fontSize: 13, fontWeight: 700, color: '#4F7FFF', whiteSpace: 'nowrap',
  },
  shipRow: { display: 'flex', gap: 8, marginBottom: 8 },
  shipInput: {
    flex: 1, border: '1px solid #e5e7eb', borderRadius: 10,
    padding: '10px 14px', fontSize: 13.5, color: '#1a1a2e',
    fontFamily: 'inherit', outline: 'none',
  },
  addressInput: {
    width: '100%', border: '1px solid #e5e7eb', borderRadius: 10,
    padding: '12px 14px', fontSize: 13.5, color: '#1a1a2e',
    fontFamily: 'inherit', resize: 'none', outline: 'none',
    lineHeight: 1.6, marginBottom: 20,
  },
  modalBtns: {
    display: 'flex', gap: 10,
  },
  modalCloseBtn: {
    flex: 1, padding: '11px 0',
    background: '#f3f4f6', border: 'none', borderRadius: 10,
    fontSize: 14, fontWeight: 600, color: '#6b7280',
    cursor: 'pointer', fontFamily: 'inherit', transition: 'background 0.15s',
  },
  modalConfirmBtn: {
    flex: 1, padding: '11px 0',
    background: '#4F7FFF', border: 'none', borderRadius: 10,
    fontSize: 14, fontWeight: 700, color: '#fff',
    cursor: 'pointer', fontFamily: 'inherit', transition: 'background 0.15s',
  },

  orderDoneWrap: {
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10,
    padding: '8px 0',
  },
  orderDoneIcon: {
    width: 56, height: 56, borderRadius: '50%',
    background: 'rgba(16,185,129,0.12)', color: '#10b981',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 26, fontWeight: 800, marginBottom: 4,
  },
  orderDoneTitle: {
    fontSize: 18, fontWeight: 700, color: '#1a1a2e',
  },
  orderDoneSub: {
    fontSize: 13, color: '#9ca3af', marginBottom: 8,
  },
  orderDoneBtns: {
    display: 'flex', gap: 10, width: '100%',
  },

  // 리뷰 섹션
  reviewSection: {
    maxWidth: 1000, margin: '0 auto',
    padding: '0 32px 60px',
  },
  reviewHeader: {
    display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
    marginBottom: 24,
  },
  reviewTitle: {
    fontSize: 20, fontWeight: 700, color: '#1a1a2e', marginBottom: 8,
  },
  reviewAvg: { display: 'flex', alignItems: 'center', gap: 8 },
  reviewAvgNum: { fontSize: 22, fontWeight: 800, color: '#1a1a2e' },
  reviewCount: { fontSize: 13, color: '#9ca3af' },

  reviewFormCard: {
    background: '#fff', borderRadius: 16,
    padding: '24px 28px', marginBottom: 20,
    boxShadow: '0 1px 4px rgba(0,0,0,0.07)',
  },
  reviewFormTitle: { fontSize: 14, fontWeight: 700, color: '#1a1a2e', marginBottom: 14 },
  ratingPicker: { display: 'flex', alignItems: 'center', gap: 4, marginBottom: 14 },
  starBtn: { background: 'none', border: 'none', cursor: 'pointer', padding: 2 },
  ratingLabel: { fontSize: 13, fontWeight: 600, color: '#f59e0b', marginLeft: 6 },
  reviewTextarea: {
    width: '100%', border: '1.5px solid #e5e7eb', borderRadius: 10,
    padding: '12px 14px', fontSize: 13.5, color: '#1a1a2e',
    fontFamily: 'inherit', resize: 'none', outline: 'none',
    lineHeight: 1.6, marginBottom: 10,
  },
  reviewError: { fontSize: 12.5, color: '#e53e3e', margin: '-4px 0 8px' },
  reviewSubmitBtn: {
    padding: '10px 24px', background: '#4F7FFF', color: '#fff',
    border: 'none', borderRadius: 9, fontSize: 13.5, fontWeight: 700,
    cursor: 'pointer', fontFamily: 'inherit',
  },

  reviewLoginPrompt: {
    background: '#f8f9fb', borderRadius: 12, padding: '16px 20px',
    fontSize: 13.5, color: '#6b7280', marginBottom: 20,
    display: 'flex', alignItems: 'center', gap: 4,
  },
  reviewLoginBtn: {
    background: 'none', border: 'none', color: '#4F7FFF',
    fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', fontSize: 13.5,
  },
  myReviewNote: {
    background: 'rgba(79,127,255,0.06)', borderRadius: 10, padding: '12px 16px',
    fontSize: 13, color: '#4F7FFF', fontWeight: 500, marginBottom: 20,
  },

  reviewEmpty: {
    textAlign: 'center', padding: '40px 0',
    fontSize: 14, color: '#9ca3af',
  },
  reviewList: { display: 'flex', flexDirection: 'column', gap: 14 },
  reviewCard: {
    background: '#fff', borderRadius: 14,
    padding: '20px 24px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
    display: 'flex', flexDirection: 'column', gap: 12,
  },
  reviewCardTop: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' },
  reviewCardLeft: { display: 'flex', alignItems: 'center', gap: 12 },
  reviewerAvatar: {
    width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
    background: 'linear-gradient(135deg, #4F7FFF, #a78bfa)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 15, fontWeight: 700, color: '#fff',
  },
  reviewerName: { fontSize: 13.5, fontWeight: 700, color: '#1a1a2e', marginBottom: 2 },
  reviewDate: { fontSize: 11.5, color: '#9ca3af' },
  reviewCardRight: { display: 'flex', alignItems: 'center', gap: 10 },
  reviewDelBtn: {
    background: 'none', border: '1px solid #e5e7eb', borderRadius: 6,
    padding: '3px 10px', fontSize: 11.5, color: '#9ca3af',
    cursor: 'pointer', fontFamily: 'inherit',
  },
  reviewContent: { fontSize: 14, color: '#374151', lineHeight: 1.7 },
}
