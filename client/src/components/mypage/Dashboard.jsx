import { useState, useEffect } from 'react'
import api from '@/api/axios'
import Empty from '@/components/Empty'
import { shared } from '@/styles/mypage'
import { OrderRow } from './Orders'

export default function Dashboard({ user, setActiveTab, orderCount, cartCount, wishCount }) {
  const [recentOrders, setRecentOrders] = useState([])

  useEffect(() => {
    api.get('/orders/my').then(({ data }) => setRecentOrders(data.slice(0, 3))).catch(() => {})
  }, [])

  const cards = [
    { label: '주문 내역',  value: `${orderCount}건`, color: '#4F7FFF', bg: 'rgba(79,127,255,0.08)',  tab: 'orders' },
    { label: '장바구니',   value: `${cartCount}개`,  color: '#10b981', bg: 'rgba(16,185,129,0.08)',  tab: 'cart' },
    { label: '적립 포인트', value: '0P',              color: '#f59e0b', bg: 'rgba(245,158,11,0.08)',  tab: null },
    { label: '찜 목록',    value: `${wishCount}개`,  color: '#a78bfa', bg: 'rgba(167,139,250,0.08)', tab: 'wishlist' },
  ]

  return (
    <div>
      <div style={shared.head}>
        <span style={shared.badge}>DASHBOARD</span>
        <h1 style={shared.title}>안녕하세요, {user?.name}님</h1>
        <p style={shared.sub}>딸깍맨즈케어 마이페이지입니다.</p>
      </div>

      <div style={s.statsGrid}>
        {cards.map(card => (
          <div
            key={card.label}
            className="stat-card"
            onClick={() => card.tab && setActiveTab(card.tab)}
            style={{ ...s.statCard, borderTop: `3px solid ${card.color}`, cursor: card.tab ? 'pointer' : 'default' }}
          >
            <div style={{ ...s.statValue, color: card.color, background: card.bg }}>{card.value}</div>
            <span style={s.statLabel}>{card.label}</span>
          </div>
        ))}
      </div>

      <div style={s.section}>
        <h2 style={s.sectionTitle}>최근 주문</h2>
        {recentOrders.length === 0
          ? <Empty text="아직 주문 내역이 없습니다." />
          : recentOrders.map(order => <OrderRow key={order._id} order={order} />)
        }
      </div>
    </div>
  )
}

const s = {
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 18, marginBottom: 40 },
  statCard: {
    background: '#fff', borderRadius: 12, padding: '20px 18px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)', display: 'flex', flexDirection: 'column', gap: 10,
  },
  statValue: { fontSize: 22, fontWeight: 700, padding: '6px 12px', borderRadius: 8, width: 'fit-content' },
  statLabel: { fontSize: 12.5, color: '#9ca3af', fontWeight: 500 },
  section: { marginTop: 8 },
  sectionTitle: { fontSize: 16, fontWeight: 700, color: '#1a1a2e', marginBottom: 16 },
}
