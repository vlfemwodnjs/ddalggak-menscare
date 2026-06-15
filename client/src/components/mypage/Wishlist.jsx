import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '@/api/axios'
import Empty from '@/components/Empty'
import { shared } from '@/styles/mypage'

export default function Wishlist({ wishlistIds, toggleWishlist }) {
  const navigate = useNavigate()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/wishlist')
      .then(({ data }) => setProducts(data.products || []))
      .finally(() => setLoading(false))
  }, [wishlistIds])

  return (
    <div>
      <div style={shared.head}>
        <span style={shared.badge}>WISHLIST</span>
        <h1 style={shared.title}>찜 목록</h1>
        <p style={shared.sub}>찜해둔 상품을 확인하세요.</p>
      </div>

      {loading ? (
        <Empty text="불러오는 중..." />
      ) : products.length === 0 ? (
        <Empty text="찜한 상품이 없습니다." />
      ) : (
        <div style={s.wishGrid}>
          {products.map(product => (
            <div key={product._id} style={s.wishCard} onClick={() => navigate(`/products/${product._id}`)}>
              <div style={s.wishThumb}>
                {product.images?.[0]
                  ? <img src={product.images[0]} alt={product.name} style={s.wishThumbImg} />
                  : <div style={s.wishThumbPlaceholder} />
                }
                {product.stock === 0 && <div style={s.wishSoldOut}>품절</div>}
              </div>
              <div style={s.wishInfo}>
                <span style={s.wishCategory}>{product.category}</span>
                <p style={s.wishName}>{product.name}</p>
                <p style={s.wishPrice}>{product.price.toLocaleString()}원</p>
              </div>
              <button
                style={s.wishRemoveBtn}
                onClick={e => { e.stopPropagation(); toggleWishlist(product._id) }}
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

const s = {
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
    position: 'absolute', top: 8, right: 8, width: 28, height: 28, borderRadius: '50%',
    background: 'rgba(255,255,255,0.9)', border: 'none', cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    boxShadow: '0 1px 4px rgba(0,0,0,0.12)',
  },
}
