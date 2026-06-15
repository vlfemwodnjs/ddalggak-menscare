import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import api from '@/api/axios'
import { useAuth } from '@/context/AuthContext'
import { useCart } from '@/context/CartContext'

const MEMO_OPTIONS = [
  { value: '', label: '배송 메시지를 선택해주세요.' },
  { value: '문 앞에 놓아주세요', label: '문 앞에 놓아주세요' },
  { value: '경비실에 맡겨주세요', label: '경비실에 맡겨주세요' },
  { value: '직접 받겠습니다', label: '직접 받겠습니다' },
  { value: '부재시 연락 바랍니다', label: '부재시 연락 바랍니다' },
  { value: 'custom', label: '직접 입력' },
]

export default function CheckoutPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useAuth()
  const { refreshCart } = useCart()
  const state = location.state

  const [form, setForm] = useState({ name: '', phone: '', address: '', detailAddress: '', memoOption: '', memo: '' })
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const [orderNumber, setOrderNumber] = useState('')

  useEffect(() => {
    if (!state?.type) { navigate('/'); return }
    if (!user) { navigate('/login'); return }
    setForm(prev => ({ ...prev, name: user.name || '', address: user.address || '' }))
  }, [user])

  function handleChange(e) {
    const { name, value } = e.target
    if (name === 'memoOption') {
      setForm(prev => ({ ...prev, memoOption: value, memo: value === 'custom' ? '' : value }))
    } else {
      setForm(prev => ({ ...prev, [name]: value }))
    }
  }

  const items = state?.type === 'direct'
    ? [{ name: state.product.name, category: state.product.category, price: state.product.price, quantity: state.quantity, image: state.product.images?.[0] }]
    : (state?.items || []).map(i => ({
        name: i.productId?.name, category: i.productId?.category,
        price: i.productId?.price, quantity: i.quantity, image: i.productId?.images?.[0],
      }))

  const subtotal = items.reduce((s, i) => s + (i.price || 0) * i.quantity, 0)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.name.trim()) return alert('수령인을 입력해주세요.')
    if (!form.phone.trim()) return alert('연락처를 입력해주세요.')
    if (!form.address.trim()) return alert('주소를 입력해주세요.')

    const channelKey = import.meta.env.VITE_IMP_CHANNEL_KEY
    if (!channelKey) return alert('채널 키가 설정되지 않았습니다. .env의 VITE_IMP_CHANNEL_KEY를 입력해주세요.')

    if (!window.PortOne) {
      alert('결제 모듈이 로드되지 않았습니다. 페이지를 새로고침해주세요.')
      return
    }

    setLoading(true)
    try {
      const shippingInfo = {
        name: form.name.trim(),
        phone: form.phone.trim(),
        address: (form.address + (form.detailAddress ? ` ${form.detailAddress}` : '')).trim(),
        detailAddress: form.detailAddress.trim(),
        memo: form.memoOption === 'custom' ? form.memo.trim() : form.memoOption,
      }

      // 1. 주문 생성 (pending 상태)
      let order
      if (state.type === 'direct') {
        const { data } = await api.post('/orders/direct', { productId: state.product._id, quantity: state.quantity, shippingInfo })
        order = data
      } else {
        const { data } = await api.post('/orders', { shippingInfo })
        order = data
      }

      // 2. 포트원 V2 결제창 호출
      const paymentId = `payment-${order.orderNumber}`
      const response = await window.PortOne.requestPayment({
        storeId: import.meta.env.VITE_IMP_STORE_ID,
        channelKey,
        paymentId,
        orderName: items.map(i => i.name).join(', ').slice(0, 100),
        totalAmount: subtotal,
        currency: 'KRW',
        payMethod: 'CARD',
        customer: {
          fullName: form.name.trim(),
          phoneNumber: form.phone.trim(),
          email: user.email,
        },
      })

      // 사용자가 결제창을 닫거나 실패한 경우
      if (response?.code) {
        setLoading(false)
        alert(`결제가 취소되었습니다. (${response.message || response.code})`)
        return
      }

      // 3. 서버 결제 검증
      await api.patch(`/orders/${order._id}/confirm-payment`, { paymentId })

      if (state.type === 'cart') refreshCart()
      setOrderNumber(order.orderNumber)
      setDone(true)
    } catch (err) {
      alert(err.response?.data?.message || err.message || '결제 처리 중 오류가 발생했습니다.')
    } finally {
      setLoading(false)
    }
  }

  if (done) {
    return (
      <div style={s.page}>
        <Nav navigate={navigate} />
        <div style={s.doneWrap}>
          <div style={s.doneBox}>
            <div style={s.doneIcon}>✓</div>
            <h2 style={s.doneTitle}>주문이 완료됐습니다!</h2>
            <p style={s.doneSub}>주문번호: <strong style={{ color: '#4F7FFF' }}>{orderNumber}</strong></p>
            <p style={s.doneSub2}>마이페이지에서 주문 내역을 확인하세요.</p>
            <div style={s.doneBtns}>
              <button style={s.doneBtnSec} onClick={() => navigate('/')}>계속 쇼핑</button>
              <button style={s.doneBtnPri} onClick={() => navigate('/mypage')}>주문 확인</button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div style={s.page}>
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        .ci:focus { border-color: #4F7FFF !important; box-shadow: 0 0 0 3px rgba(79,127,255,0.1) !important; outline: none; }
        .order-btn:hover:not(:disabled) { background: #1a3a6e !important; }
        .order-btn:disabled { opacity: 0.6; cursor: not-allowed; }
        .back-btn:hover { color: #fff !important; }
        @media (max-width: 768px) {
          .nav-inner-r  { padding: 14px 20px !important; }
          .main-r       { padding: 24px 16px 60px !important; }
          .grid-r       { grid-template-columns: 1fr !important; }
          .right-r      { position: static !important; }
        }
      `}</style>

      <Nav navigate={navigate} />

      <main style={s.main} className="main-r">
        <h1 style={s.pageTitle}>주문/결제</h1>

        <form style={s.grid} className="grid-r" onSubmit={handleSubmit} noValidate>
          {/* ── 왼쪽 ── */}
          <div style={s.left}>
            {/* 배송지 정보 */}
            <section style={s.section}>
              <h2 style={s.sectionTitle}>배송지 정보</h2>
              <div style={s.fieldList}>
                <FormRow label="수령인" required>
                  <input className="ci" style={s.input} name="name" value={form.name} onChange={handleChange} placeholder="수령인 이름" />
                </FormRow>
                <FormRow label="연락처" required>
                  <input className="ci" style={s.input} name="phone" value={form.phone} onChange={handleChange} placeholder="010-0000-0000" />
                </FormRow>
                <FormRow label="주소" required>
                  <input className="ci" style={s.input} name="address" value={form.address} onChange={handleChange} placeholder="기본 주소" />
                </FormRow>
                <FormRow label="상세주소">
                  <input className="ci" style={s.input} name="detailAddress" value={form.detailAddress} onChange={handleChange} placeholder="상세주소 (선택)" />
                </FormRow>
              </div>
            </section>

            {/* 배송 요청사항 */}
            <section style={s.section}>
              <h2 style={s.sectionTitle}>배송 요청사항</h2>
              <div style={s.fieldList}>
                <FormRow label="배송 메시지">
                  <select className="ci" style={{ ...s.input, cursor: 'pointer' }} name="memoOption" value={form.memoOption} onChange={handleChange}>
                    {MEMO_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </FormRow>
                {form.memoOption === 'custom' && (
                  <FormRow label="">
                    <textarea className="ci" style={{ ...s.input, height: 80, resize: 'none', lineHeight: 1.6 }}
                      name="memo" value={form.memo} onChange={handleChange} placeholder="배송 메시지를 입력해주세요" />
                  </FormRow>
                )}
              </div>
            </section>
          </div>

          {/* ── 오른쪽 ── */}
          <div style={s.right} className="right-r">
            {/* 주문 상품 */}
            <section style={s.section}>
              <h2 style={s.sectionTitle}>
                주문 상품
                <span style={s.itemCount}>{items.length}개</span>
              </h2>
              <div style={s.itemList}>
                {items.map((item, i) => (
                  <div key={i} style={s.itemRow}>
                    <div style={s.itemThumb}>
                      {item.image
                        ? <img src={item.image} alt={item.name} style={s.itemThumbImg} loading="lazy" />
                        : <div style={s.itemThumbEmpty} />
                      }
                    </div>
                    <div style={s.itemInfo}>
                      <span style={s.itemCategory}>{item.category}</span>
                      <p style={s.itemName}>{item.name}</p>
                      <span style={s.itemQty}>수량 {item.quantity}개</span>
                    </div>
                    <span style={s.itemPrice}>{((item.price || 0) * item.quantity).toLocaleString()}원</span>
                  </div>
                ))}
              </div>
            </section>

            {/* 결제 정보 */}
            <section style={s.section}>
              <h2 style={s.sectionTitle}>결제 정보</h2>
              <div style={s.priceRows}>
                <div style={s.priceRow}>
                  <span style={s.priceLabel}>상품 금액</span>
                  <span style={s.priceVal}>{subtotal.toLocaleString()}원</span>
                </div>
                <div style={s.priceRow}>
                  <span style={s.priceLabel}>배송비</span>
                  <span style={{ ...s.priceVal, color: '#10b981', fontWeight: 600 }}>무료</span>
                </div>
                <div style={s.priceDivider} />
                <div style={s.priceRow}>
                  <span style={{ ...s.priceLabel, fontWeight: 700, color: '#1a1a2e', fontSize: 15 }}>총 결제 금액</span>
                  <span style={s.totalPrice}>{subtotal.toLocaleString()}원</span>
                </div>
              </div>

              <button type="submit" className="order-btn" style={s.orderBtn} disabled={loading}>
                {loading ? '주문 처리 중...' : `${subtotal.toLocaleString()}원 결제하기`}
              </button>

              <p style={s.notice}>주문 내용을 확인하였으며, 결제에 동의합니다.</p>
            </section>
          </div>
        </form>
      </main>
    </div>
  )
}

function Nav({ navigate }) {
  return (
    <nav style={s.nav}>
      <div style={s.navInner} className="nav-inner-r">
        <div style={s.navLogo} onClick={() => navigate('/')}>
          <div style={s.navDot} />
          <span style={s.navLogoText}>딸깍맨즈케어</span>
        </div>
        <span style={s.navCenter}>주문/결제</span>
        <button className="back-btn" onClick={() => navigate(-1)} style={s.backBtn}>← 이전으로</button>
      </div>
    </nav>
  )
}

function FormRow({ label, required, children }) {
  return (
    <div style={fr.wrap}>
      <label style={fr.label}>
        {label}
        {required && <span style={fr.star}>*</span>}
      </label>
      <div style={{ flex: 1 }}>{children}</div>
    </div>
  )
}

const fr = {
  wrap: { display: 'flex', alignItems: 'flex-start', gap: 16, padding: '13px 0', borderBottom: '1px solid #f3f4f6' },
  label: { width: 80, fontSize: 13, fontWeight: 600, color: '#6b7280', flexShrink: 0, paddingTop: 10, letterSpacing: 0.2 },
  star: { color: '#e53e3e', marginLeft: 2 },
}

const s = {
  page: {
    minHeight: '100vh', background: '#f4f5f7',
    fontFamily: "'Pretendard', 'Noto Sans KR', -apple-system, sans-serif",
  },

  nav: {
    background: 'rgba(15,18,33,0.97)', backdropFilter: 'blur(12px)',
    borderBottom: '1px solid rgba(255,255,255,0.06)',
    position: 'sticky', top: 0, zIndex: 100,
  },
  navInner: {
    maxWidth: 1100, margin: '0 auto',
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '18px 32px',
  },
  navLogo: { display: 'flex', alignItems: 'center', gap: 9, cursor: 'pointer' },
  navDot: {
    width: 8, height: 8, borderRadius: '50%',
    background: 'linear-gradient(135deg, #4F7FFF, #a78bfa)',
    boxShadow: '0 0 8px rgba(79,127,255,0.6)',
  },
  navLogoText: { fontSize: 15, fontWeight: 700, color: '#fff', letterSpacing: 0.3 },
  navCenter: { fontSize: 16, fontWeight: 700, color: '#fff' },
  backBtn: {
    background: 'none', border: 'none', cursor: 'pointer',
    fontSize: 13, color: 'rgba(255,255,255,0.4)',
    fontFamily: 'inherit', transition: 'color 0.15s',
  },

  main: { maxWidth: 1100, margin: '0 auto', padding: '36px 32px 80px' },
  pageTitle: { fontSize: 22, fontWeight: 800, color: '#1a1a2e', marginBottom: 24 },

  grid: { display: 'grid', gridTemplateColumns: '1fr 380px', gap: 20, alignItems: 'start' },
  left: { display: 'flex', flexDirection: 'column', gap: 16 },
  right: { display: 'flex', flexDirection: 'column', gap: 16, position: 'sticky', top: 88 },

  section: {
    background: '#fff', borderRadius: 16,
    padding: '24px 24px 20px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
  },
  sectionTitle: {
    fontSize: 15, fontWeight: 700, color: '#1a1a2e',
    marginBottom: 4, paddingBottom: 14, borderBottom: '2px solid #f0f1f5',
    display: 'flex', alignItems: 'center', gap: 8,
  },
  itemCount: { fontSize: 13, fontWeight: 500, color: '#9ca3af' },

  fieldList: { display: 'flex', flexDirection: 'column' },
  input: {
    width: '100%', padding: '10px 14px',
    border: '1.5px solid #e5e7eb', borderRadius: 10,
    fontSize: 13.5, color: '#1a1a2e', background: '#fff',
    fontFamily: 'inherit', transition: 'border-color 0.15s, box-shadow 0.15s',
  },

  itemList: { display: 'flex', flexDirection: 'column', gap: 14, paddingTop: 4 },
  itemRow: { display: 'flex', alignItems: 'center', gap: 12 },
  itemThumb: { width: 60, height: 60, borderRadius: 9, overflow: 'hidden', background: '#f3f4f6', flexShrink: 0 },
  itemThumbImg: { width: '100%', height: '100%', objectFit: 'cover' },
  itemThumbEmpty: { width: '100%', height: '100%', background: '#f0f1f5' },
  itemInfo: { flex: 1, display: 'flex', flexDirection: 'column', gap: 3 },
  itemCategory: { fontSize: 10.5, fontWeight: 700, color: '#4F7FFF', letterSpacing: 0.5 },
  itemName: { fontSize: 13, fontWeight: 600, color: '#1a1a2e', lineHeight: 1.4 },
  itemQty: { fontSize: 12, color: '#9ca3af' },
  itemPrice: { fontSize: 14, fontWeight: 700, color: '#1a1a2e', whiteSpace: 'nowrap' },

  priceRows: { display: 'flex', flexDirection: 'column', gap: 12, padding: '4px 0 20px' },
  priceRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  priceLabel: { fontSize: 13.5, color: '#6b7280' },
  priceVal: { fontSize: 13.5, color: '#1a1a2e', fontWeight: 500 },
  priceDivider: { height: 1, background: '#f0f1f5', margin: '4px 0' },
  totalPrice: { fontSize: 22, fontWeight: 800, color: '#4F7FFF' },

  orderBtn: {
    width: '100%', padding: '16px 0',
    background: '#1a1a2e', color: '#fff',
    border: 'none', borderRadius: 12,
    fontSize: 15, fontWeight: 700, cursor: 'pointer',
    fontFamily: 'inherit', transition: 'background 0.18s',
    letterSpacing: 0.3,
  },
  notice: {
    marginTop: 14, fontSize: 11.5, color: '#9ca3af',
    textAlign: 'center', lineHeight: 1.6,
  },

  doneWrap: {
    minHeight: 'calc(100vh - 70px)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  doneBox: {
    background: '#fff', borderRadius: 20,
    padding: '52px 44px', textAlign: 'center',
    boxShadow: '0 4px 32px rgba(0,0,0,0.08)', maxWidth: 420, width: '100%',
  },
  doneIcon: {
    width: 68, height: 68, borderRadius: '50%',
    background: 'rgba(16,185,129,0.12)', color: '#10b981',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 30, fontWeight: 800, margin: '0 auto 22px',
  },
  doneTitle: { fontSize: 22, fontWeight: 800, color: '#1a1a2e', marginBottom: 12 },
  doneSub: { fontSize: 14, color: '#4b5563', marginBottom: 6 },
  doneSub2: { fontSize: 13, color: '#9ca3af', marginBottom: 30 },
  doneBtns: { display: 'flex', gap: 10 },
  doneBtnSec: {
    flex: 1, padding: '13px 0', background: '#f3f4f6',
    border: 'none', borderRadius: 10, fontSize: 14, fontWeight: 600,
    color: '#6b7280', cursor: 'pointer', fontFamily: 'inherit',
  },
  doneBtnPri: {
    flex: 1, padding: '13px 0', background: '#4F7FFF',
    border: 'none', borderRadius: 10, fontSize: 14, fontWeight: 700,
    color: '#fff', cursor: 'pointer', fontFamily: 'inherit',
  },
}
