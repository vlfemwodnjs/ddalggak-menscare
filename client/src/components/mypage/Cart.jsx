import { useState, useEffect, useCallback } from 'react'
import api from '@/api/axios'
import Modal from '@/components/Modal'
import Empty from '@/components/Empty'
import { shared } from '@/styles/mypage'

const INIT_SHIPPING = { name: '', phone: '', address: '', detailAddress: '', memo: '' }

export default function Cart({ onCartChange }) {
  const [cart, setCart] = useState(null)
  const [loading, setLoading] = useState(true)
  const [orderModal, setOrderModal] = useState(false)
  const [shipping, setShipping] = useState(INIT_SHIPPING)
  const [orderLoading, setOrderLoading] = useState(false)
  const [orderDone, setOrderDone] = useState(false)

  const fetchCart = useCallback(() => {
    api.get('/cart').then(({ data }) => setCart(data)).finally(() => setLoading(false))
  }, [])

  useEffect(() => { fetchCart() }, [fetchCart])

  async function handleQty(productId, quantity) {
    try {
      const { data } = await api.put(`/cart/${productId}`, { quantity })
      setCart(data); onCartChange()
    } catch (err) { alert(err.response?.data?.message || '수량 변경 실패') }
  }

  async function handleRemove(productId) {
    try {
      const { data } = await api.delete(`/cart/${productId}`)
      setCart(data); onCartChange()
    } catch (err) { alert(err.response?.data?.message || '삭제 실패') }
  }

  async function handleOrder() {
    if (!shipping.name || !shipping.phone || !shipping.address) {
      return alert('수령인, 연락처, 주소를 입력해주세요.')
    }
    setOrderLoading(true)
    try {
      await api.post('/orders', { shippingInfo: shipping })
      setOrderDone(true)
      onCartChange()
    } catch (err) {
      alert(err.response?.data?.message || '주문 실패')
    } finally {
      setOrderLoading(false)
    }
  }

  function closeModal() {
    if (orderLoading) return
    setOrderModal(false)
    setOrderDone(false)
    setShipping(INIT_SHIPPING)
  }

  const set = (key) => (e) => setShipping(p => ({ ...p, [key]: e.target.value }))

  const items = cart?.items ?? []
  const total = items.reduce((sum, item) => sum + (item.productId?.price ?? 0) * item.quantity, 0)

  return (
    <div>
      <div style={shared.head}>
        <span style={shared.badge}>CART</span>
        <h1 style={shared.title}>장바구니</h1>
        <p style={shared.sub}>담아둔 상품을 확인하세요.</p>
      </div>

      {loading ? (
        <Empty text="불러오는 중..." />
      ) : items.length === 0 ? (
        <Empty text="장바구니가 비어있습니다." />
      ) : (
        <div style={s.cartList}>
          {items.map(item => {
            const product = item.productId
            if (!product) return null
            return (
              <div key={item._id} style={s.cartItem}>
                <div style={s.cartThumb}>
                  {product.images?.[0]
                    ? <img src={product.images[0]} alt={product.name} style={s.cartThumbImg} />
                    : <div style={s.cartThumbPlaceholder} />
                  }
                </div>
                <div style={s.cartItemInfo}>
                  <span style={s.cartItemCategory}>{product.category}</span>
                  <p style={s.cartItemName}>{product.name}</p>
                  <p style={s.cartItemPrice}>{product.price.toLocaleString()}원</p>
                </div>
                <div style={s.cartItemRight}>
                  <div style={s.qtyControl}>
                    <button className="qty-btn" style={s.qtyBtn} onClick={() => handleQty(product._id, item.quantity - 1)} disabled={item.quantity <= 1}>−</button>
                    <span style={s.qtyValue}>{item.quantity}</span>
                    <button className="qty-btn" style={s.qtyBtn} onClick={() => handleQty(product._id, item.quantity + 1)} disabled={item.quantity >= product.stock}>+</button>
                  </div>
                  <p style={s.cartItemTotal}>{(product.price * item.quantity).toLocaleString()}원</p>
                  <button className="del-btn" style={s.delBtn} onClick={() => handleRemove(product._id)}>삭제</button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <div style={s.cartBottom}>
        <div style={s.cartTotal}>
          <span style={s.cartTotalLabel}>총 결제 금액</span>
          <span style={s.cartTotalValue}>{total.toLocaleString()}원</span>
        </div>
        <button
          className="checkout-btn"
          style={{ ...s.checkoutBtn, ...(items.length > 0 ? s.checkoutBtnActive : {}) }}
          disabled={items.length === 0}
          onClick={() => setOrderModal(true)}
        >
          주문하기
        </button>
      </div>

      {orderModal && (
        <Modal onClose={closeModal}>
          {orderDone ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, padding: '8px 0' }}>
              <div style={s.orderDoneIcon}>✓</div>
              <h3 style={shared.modalTitle}>주문이 완료됐습니다!</h3>
              <p style={{ fontSize: 13, color: '#9ca3af', marginBottom: 8 }}>주문 목록에서 확인할 수 있어요.</p>
              <div style={shared.modalBtns}>
                <button className="modal-close" style={shared.modalCloseBtn} onClick={() => { closeModal(); fetchCart() }}>닫기</button>
              </div>
            </div>
          ) : (
            <>
              <h3 style={shared.modalTitle}>배송 정보 입력</h3>
              <div style={s.orderSummary}>
                <span style={{ fontSize: 13, color: '#6b7280' }}>총 {items.length}종류 · </span>
                <span style={{ fontSize: 13, fontWeight: 700, color: '#4F7FFF' }}>{total.toLocaleString()}원</span>
              </div>
              <div style={s.shippingForm}>
                <div style={s.shippingRow}>
                  <input style={s.shippingInput} placeholder="수령인 *" value={shipping.name} onChange={set('name')} />
                  <input style={s.shippingInput} placeholder="연락처 * (010-0000-0000)" value={shipping.phone} onChange={set('phone')} />
                </div>
                <input style={{ ...s.shippingInput, width: '100%' }} placeholder="주소 *" value={shipping.address} onChange={set('address')} />
                <input style={{ ...s.shippingInput, width: '100%' }} placeholder="상세 주소" value={shipping.detailAddress} onChange={set('detailAddress')} />
                <input style={{ ...s.shippingInput, width: '100%' }} placeholder="배송 메모 (예: 문 앞에 놔주세요)" value={shipping.memo} onChange={set('memo')} />
              </div>
              <div style={shared.modalBtns}>
                <button className="modal-close" style={shared.modalCloseBtn} onClick={closeModal} disabled={orderLoading}>취소</button>
                <button style={shared.modalConfirmBtn} onClick={handleOrder} disabled={orderLoading}>
                  {orderLoading ? '주문 중...' : '주문하기'}
                </button>
              </div>
            </>
          )}
        </Modal>
      )}
    </div>
  )
}

const s = {
  cartList: { display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 8 },
  cartItem: {
    background: '#fff', borderRadius: 14, padding: '16px 20px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)', display: 'flex', alignItems: 'center', gap: 16,
  },
  cartThumb: { width: 72, height: 72, borderRadius: 10, overflow: 'hidden', background: '#f3f4f6', flexShrink: 0 },
  cartThumbImg: { width: '100%', height: '100%', objectFit: 'cover' },
  cartThumbPlaceholder: { width: '100%', height: '100%', background: '#f3f4f6' },
  cartItemInfo: { flex: 1, display: 'flex', flexDirection: 'column', gap: 4 },
  cartItemCategory: { fontSize: 11, fontWeight: 700, color: '#4F7FFF', letterSpacing: 0.5 },
  cartItemName: { fontSize: 14, fontWeight: 600, color: '#1a1a2e' },
  cartItemPrice: { fontSize: 13, color: '#9ca3af' },
  cartItemRight: { display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 },
  qtyControl: { display: 'flex', alignItems: 'center', border: '1px solid #e5e7eb', borderRadius: 8, overflow: 'hidden' },
  qtyBtn: {
    width: 32, height: 32, border: 'none', background: '#f9fafb',
    fontSize: 16, cursor: 'pointer', color: '#4b5563',
    transition: 'background 0.15s', fontFamily: 'inherit',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  qtyValue: { width: 36, textAlign: 'center', fontSize: 13.5, fontWeight: 600, color: '#1a1a2e' },
  cartItemTotal: { fontSize: 14, fontWeight: 700, color: '#1a1a2e' },
  delBtn: { background: 'none', border: 'none', cursor: 'pointer', fontSize: 12, color: '#9ca3af', fontFamily: 'inherit', transition: 'color 0.15s', padding: 0 },

  cartBottom: {
    marginTop: 20, background: '#fff', borderRadius: 12, padding: '20px 24px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
  },
  cartTotal: { display: 'flex', alignItems: 'center', gap: 12 },
  cartTotalLabel: { fontSize: 14, color: '#6b7280', fontWeight: 500 },
  cartTotalValue: { fontSize: 22, fontWeight: 700, color: '#1a1a2e' },
  checkoutBtn: {
    background: '#e5e7eb', color: '#9ca3af', border: 'none', borderRadius: 9,
    padding: '13px 28px', fontSize: 14, fontWeight: 600, cursor: 'not-allowed', fontFamily: 'inherit', transition: 'background 0.15s',
  },
  checkoutBtnActive: { background: '#4F7FFF', color: '#fff', cursor: 'pointer' },

  orderSummary: {
    background: '#f8f9fb', borderRadius: 10, padding: '10px 14px', marginBottom: 14,
    display: 'flex', gap: 4, alignItems: 'center',
  },
  shippingForm: { display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 },
  shippingRow: { display: 'flex', gap: 10 },
  shippingInput: {
    flex: 1, padding: '10px 13px', border: '1.5px solid #e5e7eb', borderRadius: 9,
    fontSize: 13.5, color: '#1a1a2e', fontFamily: 'inherit', outline: 'none',
  },
  orderDoneIcon: {
    width: 56, height: 56, borderRadius: '50%', background: 'rgba(16,185,129,0.12)', color: '#10b981',
    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, fontWeight: 800, marginBottom: 4,
  },
}
