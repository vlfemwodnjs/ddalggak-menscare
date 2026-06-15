import { useState, useEffect, useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '@/api/axios'
import AdminLayout from '@/components/AdminLayout'

const CATEGORIES = ['토너', '앰플', '크림', '선크림']

export default function ProductFormPage() {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEdit = Boolean(id)
  const fileInputRef = useRef(null)

  const [form, setForm] = useState({ sku: '', name: '', category: '', recommendedFor: '', description: '', price: '', stock: '' })
  const [existingImages, setExistingImages] = useState([])
  const [newImages, setNewImages] = useState([])
  const [newPreviews, setNewPreviews] = useState([])
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!isEdit) return
    api.get(`/products/${id}`)
      .then(({ data }) => {
        setForm({ sku: data.sku, name: data.name, category: data.category, recommendedFor: data.recommendedFor || '', description: data.description || '', price: String(data.price), stock: String(data.stock) })
        setExistingImages(data.images || [])
      })
      .catch(() => navigate('/admin/products'))
      .finally(() => setLoading(false))
  }, [id])

  function handleChange(e) {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
    setErrors(prev => ({ ...prev, [name]: '' }))
  }

  function handleImageChange(e) {
    const files = Array.from(e.target.files)
    const total = existingImages.length + newImages.length + files.length
    if (total > 5) { setErrors(prev => ({ ...prev, images: '이미지는 최대 5장까지 업로드할 수 있습니다.' })); return }
    setNewImages(prev => [...prev, ...files])
    setNewPreviews(prev => [...prev, ...files.map(f => URL.createObjectURL(f))])
    setErrors(prev => ({ ...prev, images: '' }))
    e.target.value = ''
  }

  function removeExisting(idx) { setExistingImages(prev => prev.filter((_, i) => i !== idx)) }
  function removeNew(idx) {
    URL.revokeObjectURL(newPreviews[idx])
    setNewImages(prev => prev.filter((_, i) => i !== idx))
    setNewPreviews(prev => prev.filter((_, i) => i !== idx))
  }

  function validate() {
    const errs = {}
    if (!form.sku.trim()) errs.sku = 'SKU를 입력해주세요.'
    if (!form.name.trim()) errs.name = '상품명을 입력해주세요.'
    if (!form.category) errs.category = '카테고리를 선택해주세요.'
    if (!form.price) errs.price = '가격을 입력해주세요.'
    else if (isNaN(form.price) || Number(form.price) < 0) errs.price = '올바른 가격을 입력해주세요.'
    return errs
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) { setErrors(errs); return }
    setSaving(true)
    setSubmitError('')
    try {
      const formData = new FormData()
      Object.entries(form).forEach(([k, v]) => formData.append(k, v))
      if (isEdit) existingImages.forEach(url => formData.append('existingImages', url))
      newImages.forEach(img => formData.append('images', img))
      if (isEdit) await api.put(`/products/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      else        await api.post('/products', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      navigate('/admin/products')
    } catch (err) {
      setSubmitError(err.response?.data?.message || '오류가 발생했습니다.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return null

  const totalImages = existingImages.length + newImages.length

  return (
    <AdminLayout
      title={isEdit ? '상품 수정' : '상품 등록'}
      subtitle={isEdit ? '상품 정보를 수정해주세요.' : '새로운 상품 정보를 입력해주세요.'}
    >
      <style>{`
        .p-input:focus { border-color: #4F7FFF !important; box-shadow: 0 0 0 3px rgba(79,127,255,0.12) !important; outline: none; }
        .img-slot:hover .img-remove { opacity: 1 !important; }
        .submit-btn:hover:not(:disabled) { background: #3a6dee !important; }
        .submit-btn:disabled { opacity: 0.6; cursor: not-allowed; }
        .cancel-btn:hover { background: #f3f4f6 !important; }
      `}</style>

      {submitError && (
        <div style={s.alert}>{submitError}</div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div style={s.card}>
          <h2 style={s.cardTitle}>기본 정보</h2>
          <div style={s.grid2}>
            <PField label="상품명" name="name" value={form.name} onChange={handleChange} error={errors.name} placeholder="예) 수분 토너 200ml" />
            <PField label="SKU" name="sku" value={form.sku} onChange={handleChange} error={errors.sku} placeholder="예) TN-001" />
            <div>
              <label style={fs.label}>카테고리</label>
              <select className="p-input" name="category" value={form.category} onChange={handleChange}
                style={{ ...fs.input, color: form.category ? '#1a1a2e' : '#9ca3af', cursor: 'pointer' }}>
                <option value="" disabled hidden>카테고리를 선택해주세요</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              {errors.category && <p style={fs.err}>{errors.category}</p>}
            </div>
            <PField label="가격 (원)" name="price" type="number" value={form.price} onChange={handleChange} error={errors.price} placeholder="예) 25000" />
            <PField label="재고 수량" name="stock" type="number" value={form.stock} onChange={handleChange} placeholder="예) 100" />
            <PField label="추천 고객" name="recommendedFor" value={form.recommendedFor} onChange={handleChange} placeholder="예) 건성 피부" />
          </div>
          <div style={{ marginTop: 20 }}>
            <label style={fs.label}>상품 설명</label>
            <textarea className="p-input" name="description" value={form.description} onChange={handleChange}
              placeholder="상품에 대한 상세 설명을 입력해주세요."
              style={{ ...fs.input, height: 120, resize: 'vertical' }} />
          </div>
        </div>

        <div style={{ ...s.card, marginTop: 16 }}>
          <h2 style={s.cardTitle}>상품 이미지 <span style={{ fontSize: 12, fontWeight: 400, color: '#9ca3af' }}>(최대 5장)</span></h2>
          <div style={s.imageGrid}>
            {existingImages.map((url, idx) => (
              <ImageSlot key={url} src={url} onRemove={() => removeExisting(idx)} />
            ))}
            {newPreviews.map((src, idx) => (
              <ImageSlot key={`new-${idx}`} src={src} onRemove={() => removeNew(idx)} />
            ))}
            {totalImages < 5 && (
              <button type="button" onClick={() => fileInputRef.current?.click()} style={s.imgAdd}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M12 5v14M5 12h14" stroke="#9ca3af" strokeWidth="1.8" strokeLinecap="round"/>
                </svg>
                <span style={{ fontSize: 12, color: '#9ca3af', marginTop: 4 }}>사진 추가</span>
              </button>
            )}
          </div>
          {errors.images && <p style={{ ...fs.err, marginTop: 8 }}>{errors.images}</p>}
          <p style={s.imgHint}>JPG, PNG, WEBP · 파일당 최대 5MB</p>
          <input ref={fileInputRef} type="file" accept="image/*" multiple style={{ display: 'none' }} onChange={handleImageChange} />
        </div>

        <div style={s.btnRow}>
          <button type="button" className="cancel-btn" onClick={() => navigate('/admin/products')} style={s.cancelBtn}>취소</button>
          <button type="submit" className="submit-btn" disabled={saving} style={s.submitBtn}>
            {saving ? '저장 중...' : isEdit ? '수정 완료' : '상품 등록'}
          </button>
        </div>
      </form>
    </AdminLayout>
  )
}

function PField({ label, name, type = 'text', value, onChange, error, placeholder }) {
  return (
    <div>
      <label style={fs.label}>{label}</label>
      <input className="p-input" type={type} name={name} value={value} onChange={onChange} placeholder={placeholder}
        style={{ ...fs.input, ...(error ? { borderColor: '#fc8181' } : {}) }} />
      {error && <p style={fs.err}>{error}</p>}
    </div>
  )
}

function ImageSlot({ src, onRemove }) {
  return (
    <div className="img-slot" style={s.imgSlot}>
      <img src={src} alt="" style={s.imgPreview} />
      <button type="button" className="img-remove" onClick={onRemove} style={s.imgRemove}>
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path d="M2 2l8 8M10 2l-8 8" stroke="#fff" strokeWidth="1.8" strokeLinecap="round"/>
        </svg>
      </button>
    </div>
  )
}

const fs = {
  label: { display: 'block', fontSize: 12.5, fontWeight: 600, color: '#6b7280', marginBottom: 6, letterSpacing: 0.3 },
  input: { width: '100%', padding: '11px 14px', border: '1.5px solid #e5e7eb', borderRadius: 8, fontSize: 14, color: '#1a1a2e', background: '#fff', transition: 'border-color 0.15s, box-shadow 0.15s', fontFamily: 'inherit' },
  err: { margin: '5px 0 0', fontSize: 11.5, color: '#e53e3e' },
}

const s = {
  alert: {
    display: 'flex', alignItems: 'center', gap: 10, background: '#fff5f5', border: '1px solid #fed7d7',
    borderLeft: '3px solid #e53e3e', borderRadius: 8, padding: '12px 16px',
    fontSize: 13, color: '#c53030', marginBottom: 20,
  },
  card: { background: '#fff', borderRadius: 14, padding: '28px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' },
  cardTitle: { fontSize: 15, fontWeight: 700, color: '#1a1a2e', marginBottom: 20 },
  grid2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px 22px' },
  imageGrid: { display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 8 },
  imgSlot: { position: 'relative', width: 100, height: 100, borderRadius: 10, overflow: 'hidden', border: '1.5px solid #e5e7eb' },
  imgPreview: { width: '100%', height: '100%', objectFit: 'cover' },
  imgRemove: { position: 'absolute', top: 4, right: 4, width: 22, height: 22, borderRadius: '50%', background: 'rgba(0,0,0,0.55)', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', opacity: 0, transition: 'opacity 0.15s' },
  imgAdd: { width: 100, height: 100, borderRadius: 10, border: '1.5px dashed #d1d5db', background: '#fafafa', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' },
  imgHint: { fontSize: 11.5, color: '#9ca3af' },
  btnRow: { display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 },
  cancelBtn: { background: '#fff', border: '1.5px solid #e5e7eb', borderRadius: 9, padding: '12px 22px', fontSize: 14, color: '#6b7280', fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit', transition: 'background 0.15s' },
  submitBtn: { background: '#4F7FFF', color: '#fff', border: 'none', borderRadius: 9, padding: '12px 26px', fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', transition: 'background 0.18s' },
}
