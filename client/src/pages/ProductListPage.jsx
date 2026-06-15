import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '@/api/axios'
import AdminLayout from '@/components/AdminLayout'
import Modal from '@/components/Modal'
import Empty from '@/components/Empty'

export default function ProductListPage() {
  const navigate = useNavigate()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  useEffect(() => {
    api.get('/products').then(({ data }) => setProducts(data)).finally(() => setLoading(false))
  }, [])

  async function handleDelete() {
    setDeleteLoading(true)
    try {
      await api.delete(`/products/${deleteTarget._id}`)
      setProducts(prev => prev.filter(p => p._id !== deleteTarget._id))
      setDeleteTarget(null)
    } catch (err) {
      alert(err.response?.data?.message || '삭제 중 오류가 발생했습니다.')
    } finally {
      setDeleteLoading(false)
    }
  }

  const addBtn = (
    <button className="add-btn" onClick={() => navigate('/admin/products/new')} style={s.addBtn}>
      + 상품 등록
    </button>
  )

  return (
    <AdminLayout title="상품 관리" subtitle="전체 상품을 조회하고 수정 및 삭제할 수 있습니다." actions={addBtn}>
      <style>{`
        .add-btn:hover { background: #3a6dee !important; }
        .row-btn:hover { background: #f3f4f6 !important; }
        .del-btn:hover { background: #fff5f5 !important; color: #e53e3e !important; }
        .modal-del:hover { background: #c53030 !important; }
      `}</style>

      {loading ? <Empty text="불러오는 중..." /> : products.length === 0 ? <Empty text="등록된 상품이 없습니다." /> : (
        <div style={s.tableWrap}>
          <table style={s.table}>
            <thead>
              <tr>{['이미지', 'SKU', '상품명', '카테고리', '가격', '재고', ''].map(h => (
                <th key={h} style={s.th}>{h}</th>
              ))}</tr>
            </thead>
            <tbody>
              {products.map((p, i) => (
                <tr key={p._id} style={{ background: i % 2 === 0 ? '#fff' : '#fafbff' }}>
                  <td style={s.td}>
                    {p.images?.[0]
                      ? <img src={p.images[0]} alt={p.name} style={s.thumb} />
                      : <div style={s.noImg}>📦</div>
                    }
                  </td>
                  <td style={{ ...s.td, color: '#6b7280', fontSize: 12.5 }}>{p.sku}</td>
                  <td style={{ ...s.td, fontWeight: 600 }}>{p.name}</td>
                  <td style={s.td}><span style={{ ...s.catBadge, ...getCatColor(p.category) }}>{p.category}</span></td>
                  <td style={{ ...s.td, fontWeight: 600 }}>{p.price.toLocaleString()}원</td>
                  <td style={{ ...s.td, color: p.stock === 0 ? '#e53e3e' : '#1a1a2e' }}>
                    {p.stock === 0 ? '품절' : `${p.stock}개`}
                  </td>
                  <td style={{ ...s.td, textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                      <button className="row-btn" onClick={() => navigate(`/admin/products/${p._id}/edit`)} style={s.rowBtn}>수정</button>
                      <button className="del-btn row-btn" onClick={() => setDeleteTarget(p)} style={{ ...s.rowBtn, color: '#e53e3e' }}>삭제</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {deleteTarget && (
        <Modal onClose={() => setDeleteTarget(null)}>
          <h3 style={s.modalTitle}>상품 삭제</h3>
          <p style={s.modalDesc}>
            <strong>{deleteTarget.name}</strong>을(를) 삭제하시겠습니까?<br />
            <span style={{ color: '#9ca3af', fontSize: 13 }}>삭제된 상품은 고객에게 노출되지 않습니다.</span>
          </p>
          <div style={s.modalBtns}>
            <button onClick={() => setDeleteTarget(null)} style={s.cancelBtn}>취소</button>
            <button className="modal-del" onClick={handleDelete} disabled={deleteLoading} style={s.delBtn}>
              {deleteLoading ? '삭제 중...' : '삭제'}
            </button>
          </div>
        </Modal>
      )}
    </AdminLayout>
  )
}

function getCatColor(category) {
  const map = {
    '토너':  { background: 'rgba(79,127,255,0.1)',  color: '#4F7FFF' },
    '앰플':  { background: 'rgba(167,139,250,0.1)', color: '#7c5cfc' },
    '크림':  { background: 'rgba(16,185,129,0.1)',  color: '#10b981' },
    '선크림':{ background: 'rgba(245,158,11,0.1)',  color: '#d97706' },
  }
  return map[category] ?? { background: '#f3f4f6', color: '#6b7280' }
}

const s = {
  addBtn: {
    background: '#4F7FFF', color: '#fff', border: 'none', borderRadius: 9,
    padding: '11px 20px', fontSize: 13.5, fontWeight: 600, cursor: 'pointer',
    fontFamily: 'inherit', transition: 'background 0.15s', whiteSpace: 'nowrap',
  },
  tableWrap: { background: '#fff', borderRadius: 14, boxShadow: '0 1px 3px rgba(0,0,0,0.06)', overflow: 'hidden' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: {
    background: '#f8f9fb', padding: '12px 16px', textAlign: 'left',
    fontSize: 11.5, fontWeight: 600, color: '#9ca3af', letterSpacing: 0.4, borderBottom: '1px solid #e5e7eb',
  },
  td: { padding: '14px 16px', fontSize: 13.5, color: '#4b5563', borderBottom: '1px solid #f0f1f5', verticalAlign: 'middle' },
  thumb: { width: 48, height: 48, borderRadius: 8, objectFit: 'cover', border: '1px solid #e5e7eb', display: 'block' },
  noImg: { width: 48, height: 48, borderRadius: 8, background: '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  catBadge: { fontSize: 12, fontWeight: 600, borderRadius: 99, padding: '3px 10px' },
  rowBtn: {
    background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: 6,
    padding: '6px 12px', fontSize: 12.5, fontWeight: 500, cursor: 'pointer',
    fontFamily: 'inherit', transition: 'all 0.15s',
  },
  modalTitle: { fontSize: 18, fontWeight: 700, color: '#1a1a2e', marginBottom: 14 },
  modalDesc: { fontSize: 14, color: '#6b7280', lineHeight: 1.7, marginBottom: 24 },
  modalBtns: { display: 'flex', gap: 10, justifyContent: 'flex-end' },
  cancelBtn: {
    background: '#f3f4f6', border: 'none', borderRadius: 8,
    padding: '10px 20px', fontSize: 14, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit',
  },
  delBtn: {
    background: '#e53e3e', color: '#fff', border: 'none', borderRadius: 8,
    padding: '10px 20px', fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
  },
}
