import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '@/api/axios'
import AdminLayout from '@/components/AdminLayout'

export default function AdminPage() {
  const navigate = useNavigate()
  const [counts, setCounts] = useState({ products: 0, users: 0, orders: 0, revenue: 0 })

  useEffect(() => {
    Promise.all([api.get('/products'), api.get('/users'), api.get('/orders/all')])
      .then(([products, users, orders]) => {
        const now = new Date()
        const revenue = orders.data.reduce((sum, o) => o.status !== 'cancelled' ? sum + o.totalPrice : sum, 0)
        const todayOrders = orders.data.filter(o => {
          const d = new Date(o.createdAt)
          return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate()
        }).length
        setCounts({ products: products.data.length, users: users.data.length, orders: todayOrders, revenue })
      }).catch(() => {})
  }, [])

  const stats = [
    { label: '전체 상품', value: counts.products, unit: '개', color: '#4F7FFF', bg: 'rgba(79,127,255,0.08)' },
    { label: '전체 회원', value: counts.users, unit: '명', color: '#10b981', bg: 'rgba(16,185,129,0.08)' },
    { label: '오늘 주문', value: counts.orders, unit: '건', color: '#f59e0b', bg: 'rgba(245,158,11,0.08)' },
    { label: '총 매출', value: counts.revenue.toLocaleString(), unit: '원', color: '#a78bfa', bg: 'rgba(167,139,250,0.08)' },
  ]

  const actions = [
    { title: '상품 등록', desc: '새로운 상품을 등록합니다.', color: '#4F7FFF', path: '/admin/products/new' },
    { title: '회원 목록', desc: '가입된 회원을 조회합니다.', color: '#10b981', path: '/admin/users' },
    { title: '주문 내역', desc: '전체 주문을 확인합니다.', color: '#f59e0b', path: '/admin/orders' },
  ]

  return (
    <AdminLayout title="대시보드" subtitle="딸깍맨즈케어 관리자 페이지입니다.">
      <style>{`.action-card:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,0,0,0.08) !important; }`}</style>

      <div style={s.statsGrid}>
        {stats.map(stat => (
          <div key={stat.label} style={{ ...s.statCard, borderTop: `3px solid ${stat.color}` }}>
            <div style={{ ...s.statValue, color: stat.color, background: stat.bg }}>
              <span style={{ fontSize: 20, fontWeight: 700 }}>{stat.value}</span>
              <span style={{ fontSize: 12 }}>{stat.unit}</span>
            </div>
            <span style={s.statLabel}>{stat.label}</span>
          </div>
        ))}
      </div>

      <div>
        <h2 style={s.sectionTitle}>빠른 작업</h2>
        <div style={s.actionGrid}>
          {actions.map(action => (
            <div
              key={action.title}
              className="action-card"
              onClick={() => action.path && navigate(action.path)}
              style={{ ...s.actionCard, cursor: action.path ? 'pointer' : 'default' }}
            >
              <div style={{ ...s.actionIcon, background: `${action.color}12`, color: action.color }}>
                <span style={{ fontSize: 18, fontWeight: 700 }}>{action.title[0]}</span>
              </div>
              <div>
                <div style={s.actionTitle}>{action.title}</div>
                <div style={s.actionDesc}>{action.desc}</div>
              </div>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ marginLeft: 'auto', flexShrink: 0, color: '#d1d5db' }}>
                <path d="M4 8h8M8 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  )
}

const s = {
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20, marginBottom: 40 },
  statCard: {
    background: '#fff', borderRadius: 12, padding: '22px 20px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)', display: 'flex', flexDirection: 'column', gap: 10,
  },
  statValue: { display: 'flex', alignItems: 'baseline', gap: 4, width: 'fit-content', padding: '6px 12px', borderRadius: 8, fontWeight: 700 },
  statLabel: { fontSize: 12.5, color: '#9ca3af', fontWeight: 500 },
  sectionTitle: { fontSize: 16, fontWeight: 700, color: '#1a1a2e', marginBottom: 16 },
  actionGrid: { display: 'flex', flexDirection: 'column', gap: 10 },
  actionCard: {
    background: '#fff', borderRadius: 12, padding: '18px 20px',
    display: 'flex', alignItems: 'center', gap: 16,
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)', transition: 'transform 0.15s, box-shadow 0.15s',
  },
  actionIcon: { width: 44, height: 44, borderRadius: 10, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  actionTitle: { fontSize: 14, fontWeight: 600, color: '#1a1a2e', marginBottom: 3 },
  actionDesc: { fontSize: 12.5, color: '#9ca3af' },
}
