import { useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import api from '@/api/axios'
import { shared } from '@/styles/mypage'

export default function Profile({ user }) {
  const { login } = useAuth()
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', address: '', password: '', newPassword: '' })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  function startEdit() {
    setForm({ name: user?.name || '', email: user?.email || '', address: user?.address || '', password: '', newPassword: '' })
    setEditing(true)
    setError('')
    setSuccess(false)
  }

  async function handleSave() {
    if (!form.name.trim() || !form.email.trim()) { setError('이름과 이메일은 필수입니다.'); return }
    if (form.newPassword && form.newPassword.length < 6) { setError('새 비밀번호는 6자 이상이어야 합니다.'); return }
    setLoading(true)
    setError('')
    try {
      const payload = { name: form.name, email: form.email, address: form.address }
      if (form.newPassword) { payload.password = form.password; payload.newPassword = form.newPassword }
      const { data } = await api.put('/users/me', payload)
      login(localStorage.getItem('token'), { ...user, name: data.name, email: data.email })
      setEditing(false)
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (err) {
      setError(err.response?.data?.message || '수정 실패')
    } finally {
      setLoading(false)
    }
  }

  const field = (label, key, type = 'text', placeholder = '') => (
    <div style={s.profileRow} key={key}>
      <span style={s.profileLabel}>{label}</span>
      <input
        style={s.profileInput}
        type={type}
        value={form[key]}
        onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
        placeholder={placeholder || label}
      />
    </div>
  )

  return (
    <div>
      <div style={shared.head}>
        <span style={shared.badge}>PROFILE</span>
        <h1 style={shared.title}>내 정보</h1>
        <p style={shared.sub}>계정 정보를 확인하고 수정하세요.</p>
      </div>

      {success && (
        <div style={s.successBox}>
          <svg width="15" height="15" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="7" stroke="#10b981" strokeWidth="1.5"/><path d="M5 8l2 2 4-4" stroke="#10b981" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
          정보가 성공적으로 수정됐습니다.
        </div>
      )}

      <div style={s.profileCard}>
        <div style={s.profileAvatarWrap}>
          <div style={s.profileAvatar}>{(editing ? form.name : user?.name)?.[0] ?? '?'}</div>
          <span style={s.profileRoleBadge}>{user?.userType === 'admin' ? '관리자' : '일반 회원'}</span>
        </div>

        <div style={s.profileInfo}>
          <div style={s.profileRow}>
            <span style={s.profileLabel}>아이디</span>
            <span style={{ ...s.profileValue, color: '#9ca3af' }}>{user?.userId}</span>
          </div>

          {editing ? (
            <>
              {field('이름', 'name')}
              {field('이메일', 'email', 'email')}
              {field('주소', 'address', 'text', '주소 (선택)')}
              <div style={{ ...s.profileRow, flexDirection: 'column', alignItems: 'flex-start', gap: 8 }}>
                <span style={{ ...s.profileLabel, marginBottom: 0 }}>
                  비밀번호 변경 <span style={{ color: '#d1d5db', fontWeight: 400 }}>(선택)</span>
                </span>
                <div style={{ display: 'flex', gap: 10, width: '100%' }}>
                  <input style={{ ...s.profileInput, flex: 1 }} type="password" value={form.password}
                    onChange={e => setForm(p => ({ ...p, password: e.target.value }))} placeholder="현재 비밀번호" />
                  <input style={{ ...s.profileInput, flex: 1 }} type="password" value={form.newPassword}
                    onChange={e => setForm(p => ({ ...p, newPassword: e.target.value }))} placeholder="새 비밀번호 (6자 이상)" />
                </div>
              </div>
              {error && <p style={s.profileError}>{error}</p>}
              <div style={s.profileBtns}>
                <button style={s.profileCancelBtn} onClick={() => { setEditing(false); setError('') }} disabled={loading}>취소</button>
                <button style={s.profileSaveBtn} onClick={handleSave} disabled={loading}>
                  {loading ? '저장 중...' : '저장'}
                </button>
              </div>
            </>
          ) : (
            <>
              {[['이름', user?.name], ['이메일', user?.email], ['주소', user?.address], ['회원 유형', user?.userType === 'admin' ? '관리자' : '일반 회원']].map(([label, value]) => (
                <div key={label} style={s.profileRow}>
                  <span style={s.profileLabel}>{label}</span>
                  <span style={s.profileValue}>{value || '-'}</span>
                </div>
              ))}
              <div style={{ marginTop: 8 }}>
                <button style={s.profileEditBtn} onClick={startEdit}>
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                    <path d="M11 2l3 3-9 9H2v-3L11 2z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  정보 수정
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

const s = {
  successBox: {
    display: 'flex', alignItems: 'center', gap: 8,
    background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)',
    borderLeft: '3px solid #10b981', borderRadius: 8,
    padding: '11px 14px', fontSize: 13, color: '#065f46', marginBottom: 20,
  },
  profileCard: {
    background: '#fff', borderRadius: 14, padding: '32px 28px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)', display: 'flex', gap: 32, alignItems: 'flex-start',
  },
  profileAvatarWrap: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, flexShrink: 0 },
  profileAvatar: {
    width: 72, height: 72, borderRadius: '50%',
    background: 'linear-gradient(135deg, #4F7FFF, #a78bfa)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 28, fontWeight: 700, color: '#fff',
  },
  profileRoleBadge: {
    fontSize: 10.5, fontWeight: 700, letterSpacing: 0.3,
    color: '#4F7FFF', background: 'rgba(79,127,255,0.08)', borderRadius: 99, padding: '3px 10px',
  },
  profileInfo: { flex: 1, display: 'flex', flexDirection: 'column', gap: 16 },
  profileRow: { display: 'flex', alignItems: 'center', paddingBottom: 16, borderBottom: '1px solid #f3f4f6' },
  profileLabel: { width: 100, fontSize: 12.5, fontWeight: 600, color: '#9ca3af', letterSpacing: 0.3, flexShrink: 0 },
  profileValue: { fontSize: 14, color: '#1a1a2e', fontWeight: 500 },
  profileInput: {
    flex: 1, padding: '8px 12px', border: '1.5px solid #e5e7eb', borderRadius: 8,
    fontSize: 13.5, color: '#1a1a2e', fontFamily: 'inherit', outline: 'none', transition: 'border-color 0.15s',
  },
  profileError: { fontSize: 12.5, color: '#e53e3e', margin: '-8px 0 0' },
  profileBtns: { display: 'flex', gap: 10, marginTop: 4 },
  profileCancelBtn: {
    padding: '9px 20px', background: '#f3f4f6', border: 'none', borderRadius: 8,
    fontSize: 13, fontWeight: 600, color: '#6b7280', cursor: 'pointer', fontFamily: 'inherit',
  },
  profileSaveBtn: {
    padding: '9px 24px', background: '#4F7FFF', border: 'none', borderRadius: 8,
    fontSize: 13, fontWeight: 700, color: '#fff', cursor: 'pointer', fontFamily: 'inherit',
  },
  profileEditBtn: {
    display: 'inline-flex', alignItems: 'center', gap: 6,
    padding: '8px 16px', background: '#f8f9fb', border: '1.5px solid #e5e7eb', borderRadius: 8,
    fontSize: 13, fontWeight: 600, color: '#4b5563', cursor: 'pointer', fontFamily: 'inherit',
  },
}
