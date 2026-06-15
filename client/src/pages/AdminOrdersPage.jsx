import { useEffect, useState } from 'react'
import api from '@/api/axios'
import AdminLayout from '@/components/AdminLayout'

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
const STATUS_FLOW = ['pending', 'preparing', 'shipping', 'delivered']

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('전체')
  const [updating, setUpdating] = useState(null)

  useEffect(() => {
    api.get('/orders/all')
      .then(({ data }) => setOrders(data))
      .finally(() => setLoading(false))
  }, [])

  async function handleStatus(orderId, newStatus) {
    setUpdating(orderId)
    try {
      const { data } = await api.patch(`/orders/${orderId}/status`, { status: newStatus })
      setOrders(prev => prev.map(o => o._id === data._id ? data : o))
    } catch (err) {
      alert(err.response?.data?.message || '상태 변경 실패')
    } finally {
      setUpdating(null)
    }
  }

  const FILTERS = ['전체', ...Object.values(STATUS_LABEL)]
  const filtered = filter === '전체' ? orders : orders.filter(o => STATUS_LABEL[o.status] === filter)

  const summary = {
    total: orders.length,
    pending: orders.filter(o => o.status === 'pending').length,
    shipping: orders.filter(o => o.status === 'shipping').length,
    revenue: orders.filter(o => o.status !== 'cancelled').reduce((s, o) => s + o.totalPrice, 0),
  }

  return (
    <AdminLayout title="주문 관리" subtitle="전체 주문을 확인하고 배송 상태를 관리합니다.">
      <style>{`
        .filter-btn:hover { border-color: #4F7FFF !important; color: #4F7FFF !important; }
        .status-sel:focus { outline: none; border-color: #4F7FFF !important; }
      `}</style>

      {/* 요약 카드 */}
      <div style={s.summaryGrid}>
        {[
          { label: '전체 주문', value: summary.total, unit: '건', color: '#4F7FFF', bg: 'rgba(79,127,255,0.08)' },
          { label: '주문 접수', value: summary.pending, unit: '건', color: '#f59e0b', bg: 'rgba(245,158,11,0.08)' },
          { label: '배송 중', value: summary.shipping, unit: '건', color: '#a78bfa', bg: 'rgba(167,139,250,0.08)' },
          { label: '총 매출', value: summary.revenue.toLocaleString(), unit: '원', color: '#10b981', bg: 'rgba(16,185,129,0.08)' },
        ].map(item => (
          <div key={item.label} style={{ ...s.summaryCard, borderTop: `3px solid ${item.color}` }}>
            <div style={{ ...s.summaryValue, color: item.color, background: item.bg }}>
              <span style={{ fontSize: 18, fontWeight: 700 }}>{item.value}</span>
              <span style={{ fontSize: 11 }}>{item.unit}</span>
            </div>
            <span style={s.summaryLabel}>{item.label}</span>
          </div>
        ))}
      </div>

      {/* 필터 */}
      <div style={s.filterRow}>
        {FILTERS.map(f => (
          <button
            key={f}
            className="filter-btn"
            onClick={() => setFilter(f)}
            style={{ ...s.filterBtn, ...(f === filter ? s.filterBtnActive : {}) }}
          >
            {f}
          </button>
        ))}
      </div>

      {/* 주문 목록 */}
      {loading ? (
        <p style={{ color: '#9ca3af', fontSize: 14 }}>불러오는 중...</p>
      ) : filtered.length === 0 ? (
        <p style={{ color: '#9ca3af', fontSize: 14, padding: '40px 0', textAlign: 'center' }}>해당 주문이 없습니다.</p>
      ) : (
        <div style={s.list}>
          {filtered.map(order => {
            const sc = STATUS_COLOR[order.status] ?? STATUS_COLOR.pending
            const date = new Date(order.createdAt).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' })
            const currentIdx = STATUS_FLOW.indexOf(order.status)
            const canProgress = currentIdx !== -1 && currentIdx < STATUS_FLOW.length - 1 && order.status !== 'cancelled'
            const canCancel = order.status === 'pending'

            return (
              <div key={order._id} style={s.orderCard}>
                <div style={s.orderTop}>
                  <div style={s.orderLeft}>
                    <span style={s.orderId}>{order.orderNumber || `#${order._id.slice(-8).toUpperCase()}`}</span>
                    <span style={s.orderDate}>{date}</span>
                    <span style={s.orderUser}>주문자: {order.userId}</span>
                  </div>
                  <div style={s.orderRight}>
                    <span style={{ ...s.statusBadge, color: sc.color, background: sc.bg }}>
                      {STATUS_LABEL[order.status]}
                    </span>
                    <div style={s.actionBtns}>
                      {canProgress && (
                        <button
                          style={s.progressBtn}
                          onClick={() => handleStatus(order._id, STATUS_FLOW[currentIdx + 1])}
                          disabled={updating === order._id}
                        >
                          {updating === order._id ? '처리 중...' : `→ ${STATUS_LABEL[STATUS_FLOW[currentIdx + 1]]}`}
                        </button>
                      )}
                      {canCancel && (
                        <button
                          style={s.cancelBtn}
                          onClick={() => handleStatus(order._id, 'cancelled')}
                          disabled={updating === order._id}
                        >
                          취소
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div style={s.orderItems}>
                  {order.items.map((item, i) => (
                    <div key={i} style={s.orderItem}>
                      <span style={s.itemName}>{item.name}</span>
                      <span style={s.itemDetail}>{item.quantity}개 · {(item.price * item.quantity).toLocaleString()}원</span>
                    </div>
                  ))}
                </div>

                <div style={s.orderBottom}>
                  <span style={s.orderAddr}>📍 {order.shippingInfo?.address || '-'}</span>
                  <span style={s.orderTotal}>총 {order.totalPrice.toLocaleString()}원</span>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </AdminLayout>
  )
}

const s = {
  summaryGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 28 },
  summaryCard: { background: '#fff', borderRadius: 12, padding: '18px 16px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)', display: 'flex', flexDirection: 'column', gap: 8 },
  summaryValue: { display: 'flex', alignItems: 'baseline', gap: 3, width: 'fit-content', padding: '5px 10px', borderRadius: 7, fontWeight: 700 },
  summaryLabel: { fontSize: 12, color: '#9ca3af', fontWeight: 500 },

  filterRow: { display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' },
  filterBtn: { padding: '6px 14px', borderRadius: 99, border: '1.5px solid #e5e7eb', background: '#fff', fontSize: 12.5, color: '#6b7280', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 500, transition: 'all 0.15s' },
  filterBtnActive: { background: '#4F7FFF', borderColor: '#4F7FFF', color: '#fff' },

  list: { display: 'flex', flexDirection: 'column', gap: 12 },
  orderCard: { background: '#fff', borderRadius: 14, padding: '20px 22px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)', display: 'flex', flexDirection: 'column', gap: 14 },
  orderTop: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 },
  orderLeft: { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  orderId: { fontSize: 12, fontWeight: 700, color: '#4F7FFF', fontFamily: 'monospace', background: 'rgba(79,127,255,0.08)', padding: '2px 8px', borderRadius: 5 },
  orderDate: { fontSize: 12.5, color: '#9ca3af' },
  orderUser: { fontSize: 12.5, color: '#6b7280' },
  orderRight: { display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 },
  statusBadge: { fontSize: 12, fontWeight: 700, borderRadius: 99, padding: '3px 10px' },
  actionBtns: { display: 'flex', gap: 6 },
  progressBtn: { padding: '5px 12px', background: '#4F7FFF', color: '#fff', border: 'none', borderRadius: 7, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', transition: 'background 0.15s' },
  cancelBtn: { padding: '5px 10px', background: 'none', color: '#9ca3af', border: '1px solid #e5e7eb', borderRadius: 7, fontSize: 12, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit', transition: 'color 0.15s' },

  orderItems: { display: 'flex', flexDirection: 'column', gap: 6 },
  orderItem: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8f9fb', borderRadius: 7, padding: '7px 12px' },
  itemName: { fontSize: 13, fontWeight: 600, color: '#1a1a2e' },
  itemDetail: { fontSize: 12.5, color: '#6b7280' },

  orderBottom: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 4 },
  orderAddr: { fontSize: 12, color: '#9ca3af' },
  orderTotal: { fontSize: 15, fontWeight: 700, color: '#1a1a2e' },
}
