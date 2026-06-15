import { useEffect, useState } from 'react'
import api from '@/api/axios'
import AdminLayout from '@/components/AdminLayout'
import Modal from '@/components/Modal'
import Empty from '@/components/Empty'

export default function AdminUsersPage() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  useEffect(() => {
    api.get('/users')
      .then(({ data }) => setUsers(data))
      .finally(() => setLoading(false))
  }, [])

  async function handleDelete() {
    setDeleteLoading(true)
    try {
      await api.delete(`/users/${deleteTarget.userId}`)
      setUsers(prev => prev.filter(u => u.userId !== deleteTarget.userId))
      setDeleteTarget(null)
    } catch (err) {
      alert(err.response?.data?.message || '삭제 실패')
    } finally {
      setDeleteLoading(false)
    }
  }

  const filtered = users.filter(u =>
    u.userId.includes(search) ||
    u.name.includes(search) ||
    u.email.includes(search)
  )

  const adminCount = users.filter(u => u.userType === 'admin').length
  const customerCount = users.filter(u => u.userType === 'customer').length

  return (
    <AdminLayout title="회원 관리" subtitle="가입된 회원 목록을 관리합니다.">
      <style>{`
        .user-row:hover { background: #f8f9fb !important; }
        .del-btn:hover { color: #e53e3e !important; border-color: #feb2b2 !important; }
        .modal-close:hover { background: #e5e7eb !important; }
        .modal-del:hover { background: #c53030 !important; }
        .search-input:focus { border-color: #4F7FFF !important; box-shadow: 0 0 0 3px rgba(79,127,255,0.12) !important; outline: none; }
      `}</style>

      {/* 요약 카드 */}
      <div style={s.statsRow}>
        {[
          { label: '전체 회원', value: users.length, unit: '명', color: '#4F7FFF', bg: 'rgba(79,127,255,0.08)' },
          { label: '일반 회원', value: customerCount, unit: '명', color: '#10b981', bg: 'rgba(16,185,129,0.08)' },
          { label: '관리자', value: adminCount, unit: '명', color: '#a78bfa', bg: 'rgba(167,139,250,0.08)' },
        ].map(card => (
          <div key={card.label} style={{ ...s.statCard, borderTop: `3px solid ${card.color}` }}>
            <div style={{ ...s.statValue, color: card.color, background: card.bg }}>
              <span style={{ fontSize: 20, fontWeight: 700 }}>{card.value}</span>
              <span style={{ fontSize: 12 }}>{card.unit}</span>
            </div>
            <span style={s.statLabel}>{card.label}</span>
          </div>
        ))}
      </div>

      {/* 검색 */}
      <div style={s.toolbar}>
        <div style={s.searchWrap}>
          <svg width="15" height="15" viewBox="0 0 18 18" fill="none" style={s.searchIcon}>
            <circle cx="8" cy="8" r="5.5" stroke="#9ca3af" strokeWidth="1.5"/>
            <path d="M12.5 12.5L16 16" stroke="#9ca3af" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          <input
            className="search-input"
            style={s.searchInput}
            placeholder="아이디, 이름, 이메일 검색..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <span style={s.countText}>{filtered.length}명</span>
      </div>

      {/* 테이블 */}
      <div style={s.tableWrap}>
        <div style={s.tableHead}>
          <span style={{ ...s.th, flex: '0 0 120px' }}>아이디</span>
          <span style={{ ...s.th, flex: '0 0 80px' }}>이름</span>
          <span style={{ ...s.th, flex: 1 }}>이메일</span>
          <span style={{ ...s.th, flex: 1 }}>주소</span>
          <span style={{ ...s.th, flex: '0 0 80px' }}>유형</span>
          <span style={{ ...s.th, flex: '0 0 100px' }}>가입일</span>
          <span style={{ ...s.th, flex: '0 0 60px', textAlign: 'right' }}>관리</span>
        </div>

        {loading ? (
          <Empty text="불러오는 중..." />
        ) : filtered.length === 0 ? (
          <Empty text="회원이 없습니다." />
        ) : (
          filtered.map(user => (
            <div key={user.userId} className="user-row" style={s.tableRow}>
              <span style={{ ...s.td, flex: '0 0 120px', fontWeight: 600, color: '#1a1a2e' }}>{user.userId}</span>
              <span style={{ ...s.td, flex: '0 0 80px' }}>{user.name}</span>
              <span style={{ ...s.td, flex: 1, color: '#6b7280' }}>{user.email}</span>
              <span style={{ ...s.td, flex: 1, color: '#6b7280' }}>{user.address || '-'}</span>
              <span style={{ ...s.td, flex: '0 0 80px' }}>
                <span style={{
                  ...s.typeBadge,
                  ...(user.userType === 'admin' ? s.typeBadgeAdmin : s.typeBadgeCustomer),
                }}>
                  {user.userType === 'admin' ? '관리자' : '일반'}
                </span>
              </span>
              <span style={{ ...s.td, flex: '0 0 100px', color: '#9ca3af', fontSize: 12 }}>
                {new Date(user.createdAt).toLocaleDateString('ko-KR')}
              </span>
              <span style={{ ...s.td, flex: '0 0 60px', justifyContent: 'flex-end' }}>
                {user.userType !== 'admin' && (
                  <button
                    className="del-btn"
                    style={s.delBtn}
                    onClick={() => setDeleteTarget(user)}
                  >
                    삭제
                  </button>
                )}
              </span>
            </div>
          ))
        )}
      </div>

      {deleteTarget && (
        <Modal onClose={() => !deleteLoading && setDeleteTarget(null)}>
          <h3 style={s.modalTitle}>회원 삭제</h3>
          <p style={s.modalDesc}>
            <strong>{deleteTarget.name}</strong>({deleteTarget.userId}) 회원을 삭제하시겠습니까?<br />
            삭제 후에는 되돌릴 수 없습니다.
          </p>
          <div style={s.modalBtns}>
            <button className="modal-close" style={s.modalCloseBtn} onClick={() => setDeleteTarget(null)} disabled={deleteLoading}>취소</button>
            <button className="modal-del" style={s.modalDelBtn} onClick={handleDelete} disabled={deleteLoading}>
              {deleteLoading ? '삭제 중...' : '삭제'}
            </button>
          </div>
        </Modal>
      )}
    </AdminLayout>
  )
}

const s = {
  statsRow: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 28 },
  statCard: {
    background: '#fff', borderRadius: 12, padding: '20px 18px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)', display: 'flex', flexDirection: 'column', gap: 8,
  },
  statValue: { display: 'flex', alignItems: 'baseline', gap: 3, padding: '4px 10px', borderRadius: 7, width: 'fit-content' },
  statLabel: { fontSize: 12.5, color: '#9ca3af', fontWeight: 500 },

  toolbar: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    marginBottom: 16,
  },
  searchWrap: { position: 'relative', width: 300 },
  searchIcon: { position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' },
  searchInput: {
    width: '100%', padding: '9px 12px 9px 36px',
    border: '1.5px solid #e5e7eb', borderRadius: 9,
    fontSize: 13.5, color: '#1a1a2e', background: '#fff',
    fontFamily: 'inherit', transition: 'border-color 0.15s, box-shadow 0.15s',
  },
  countText: { fontSize: 13, color: '#9ca3af', fontWeight: 500 },

  tableWrap: {
    background: '#fff', borderRadius: 14,
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)', overflow: 'hidden',
  },
  tableHead: {
    display: 'flex', alignItems: 'center',
    padding: '12px 20px',
    background: '#f8f9fb',
    borderBottom: '1px solid #f0f1f5',
  },
  tableRow: {
    display: 'flex', alignItems: 'center',
    padding: '14px 20px',
    borderBottom: '1px solid #f8f9fb',
    transition: 'background 0.12s',
  },
  th: { fontSize: 11.5, fontWeight: 700, color: '#9ca3af', letterSpacing: 0.3 },
  td: { fontSize: 13.5, color: '#374151', display: 'flex', alignItems: 'center' },

  typeBadge: {
    fontSize: 11, fontWeight: 700, borderRadius: 99, padding: '3px 9px',
  },
  typeBadgeAdmin: { background: 'rgba(167,139,250,0.12)', color: '#7c3aed' },
  typeBadgeCustomer: { background: 'rgba(16,185,129,0.1)', color: '#10b981' },

  delBtn: {
    background: 'none', border: '1px solid #e5e7eb', borderRadius: 6,
    padding: '4px 10px', fontSize: 12, color: '#9ca3af',
    cursor: 'pointer', fontFamily: 'inherit', transition: 'color 0.15s, border-color 0.15s',
  },

  modalTitle: { fontSize: 18, fontWeight: 700, color: '#1a1a2e', marginBottom: 12 },
  modalDesc: { fontSize: 14, color: '#6b7280', lineHeight: 1.7, marginBottom: 24 },
  modalBtns: { display: 'flex', gap: 10 },
  modalCloseBtn: {
    flex: 1, padding: '11px 0', background: '#f3f4f6', border: 'none', borderRadius: 10,
    fontSize: 14, fontWeight: 600, color: '#6b7280', cursor: 'pointer', fontFamily: 'inherit',
    transition: 'background 0.15s',
  },
  modalDelBtn: {
    flex: 1, padding: '11px 0', background: '#e53e3e', border: 'none', borderRadius: 10,
    fontSize: 14, fontWeight: 700, color: '#fff', cursor: 'pointer', fontFamily: 'inherit',
    transition: 'background 0.15s',
  },
}
