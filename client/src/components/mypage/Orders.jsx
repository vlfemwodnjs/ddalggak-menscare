import { useState, useEffect } from 'react'
import api from '@/api/axios'
import Modal from '@/components/Modal'
import Empty from '@/components/Empty'
import { shared } from '@/styles/mypage'
import { STATUS_LABEL, STATUS_COLOR } from '@/constants/order'

export function OrderRow({ order, onCancel }) {
  const sc = STATUS_COLOR[order.status] ?? STATUS_COLOR.pending
  const date = new Date(order.createdAt).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' })

  return (
    <div style={s.orderCard}>
      <div style={s.orderTop}>
        <div style={s.orderMeta}>
          {order.orderNumber && <span style={s.orderNumber}>{order.orderNumber}</span>}
          <span style={s.orderDate}>{date}</span>
          <span style={{ ...s.statusBadge, color: sc.color, background: sc.bg }}>
            {STATUS_LABEL[order.status]}
          </span>
        </div>
        {order.status === 'pending' && onCancel && (
          <button className="cancel-btn" onClick={onCancel} style={s.cancelBtn}>주문 취소</button>
        )}
      </div>

      <div style={s.orderItems}>
        {order.items.map((item, i) => (
          <div key={i} style={s.orderItem}>
            <span style={s.orderItemName}>{item.name}</span>
            <span style={s.orderItemDetail}>{item.quantity}개 · {(item.price * item.quantity).toLocaleString()}원</span>
          </div>
        ))}
      </div>

      <div style={s.orderBottom}>
        <span style={s.orderAddress}>📍 {order.shippingInfo?.address || '-'}</span>
        <span style={s.orderTotal}>총 {order.totalPrice.toLocaleString()}원</span>
      </div>
    </div>
  )
}

const FILTERS = ['전체', ...Object.values(STATUS_LABEL)]

export default function Orders() {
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

  const filtered = filter === '전체'
    ? orders
    : orders.filter(o => STATUS_LABEL[o.status] === filter)

  return (
    <div>
      <div style={shared.head}>
        <span style={shared.badge}>ORDERS</span>
        <h1 style={shared.title}>주문 목록</h1>
        <p style={shared.sub}>나의 주문 내역을 확인하세요.</p>
      </div>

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
          <h3 style={shared.modalTitle}>주문 취소</h3>
          <p style={shared.modalDesc}>이 주문을 취소하시겠습니까? 취소 후에는 되돌릴 수 없습니다.</p>
          <div style={shared.modalBtns}>
            <button className="modal-close" style={shared.modalCloseBtn} onClick={() => setCancelTarget(null)}>돌아가기</button>
            <button style={shared.modalDelBtn} onClick={handleCancel} disabled={cancelLoading}>
              {cancelLoading ? '취소 중...' : '주문 취소'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}

const s = {
  filterRow: { display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' },
  filterBtn: {
    padding: '7px 16px', borderRadius: 99, border: '1.5px solid #e5e7eb', background: '#fff',
    fontSize: 13, color: '#6b7280', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 500, transition: 'all 0.15s',
  },
  filterBtnActive: { background: '#4F7FFF', borderColor: '#4F7FFF', color: '#fff' },

  orderCard: {
    background: '#fff', borderRadius: 14, padding: '20px 24px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)', display: 'flex', flexDirection: 'column', gap: 14,
  },
  orderTop: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  orderMeta: { display: 'flex', alignItems: 'center', gap: 10 },
  orderNumber: { fontSize: 12, fontWeight: 700, color: '#4F7FFF', letterSpacing: 0.3, fontFamily: 'monospace' },
  orderDate: { fontSize: 13, color: '#9ca3af' },
  statusBadge: { fontSize: 12, fontWeight: 700, borderRadius: 99, padding: '3px 10px' },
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
}
