import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '@/api/axios'
import { useAuth } from '@/context/AuthContext'

export default function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [form, setForm] = useState({ userId: '', password: '' })
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [loading, setLoading] = useState(false)

  function handleChange(e) {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
    setErrors(prev => ({ ...prev, [name]: '' }))
  }

  function validate() {
    const errs = {}
    if (!form.userId.trim()) errs.userId = '아이디를 입력해주세요.'
    if (!form.password) errs.password = '비밀번호를 입력해주세요.'
    return errs
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) { setErrors(errs); return }

    setLoading(true)
    try {
      const { data } = await api.post('/auth/login', { userId: form.userId, password: form.password })
      login(data.token, data.user)
      sessionStorage.setItem('welcome', data.user.name)
      navigate('/')
    } catch (err) {
      setSubmitError(err.response?.data?.message || '로그인 중 오류가 발생했습니다.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={s.page}>
      <style>{`
        * { box-sizing: border-box; }
        .login-input:focus {
          border-color: #4F7FFF !important;
          box-shadow: 0 0 0 3px rgba(79,127,255,0.12) !important;
          outline: none;
        }
        .login-btn {
          transition: background 0.18s, transform 0.12s, box-shadow 0.18s;
        }
        .login-btn:hover:not(:disabled) {
          background: #3a6dee !important;
          transform: translateY(-1px);
          box-shadow: 0 8px 20px rgba(79,127,255,0.35) !important;
        }
        .login-btn:active:not(:disabled) { transform: translateY(0); }
        .login-btn:disabled { opacity: 0.65; cursor: not-allowed; }
        @media (max-width: 768px) {
          .login-sidebar { display: none !important; }
          .login-main { width: 100% !important; }
          .login-topbar { padding: 16px 20px !important; }
          .login-content { padding: 20px 20px 40px !important; max-width: 100% !important; justify-content: flex-start !important; }
        }
      `}</style>

      {/* 왼쪽 사이드바 */}
      <aside className="login-sidebar" style={s.sidebar}>
        <div style={s.logo}>
          <div style={s.logoDot} />
          <span style={s.logoText}>딸깍맨즈케어</span>
        </div>

        <div style={s.sidebarBody}>
          <div style={s.sidebarBadge}>WELCOME BACK</div>
          <h2 style={s.sidebarTitle}>다시 만나서<br />반갑습니다</h2>
          <p style={s.sidebarDesc}>
            딸깍맨즈케어와 함께<br />
            당신만의 취향을 완성하세요.
          </p>

          <div style={s.featureList}>
            {[
              '개인 맞춤형 추천 상품',
              '주문 내역 및 배송 조회',
              '전용 회원 혜택',
            ].map((text, i) => (
              <div key={i} style={s.featureItem}>
                <div style={s.featureDot} />
                <span style={s.featureText}>{text}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={s.sidebarBottom}>
          <div style={s.dividerLine} />
          <span style={s.sidebarBottomText}>© 2026 딸깍맨즈케어</span>
        </div>
      </aside>

      {/* 오른쪽 메인 */}
      <main className="login-main" style={s.main}>
        <div className="login-topbar" style={s.topBar}>
          <span style={s.topBarText}>
            아직 회원이 아니신가요?{' '}
            <Link to="/register" style={s.topBarLink}>회원가입</Link>
          </span>
        </div>

        <div className="login-content" style={s.content}>
          <div style={s.pageHead}>
            <span style={s.badge}>로그인</span>
            <h1 style={s.pageTitle}>계정에 로그인하세요</h1>
            <p style={s.pageSub}>아이디와 비밀번호를 입력해 주세요.</p>
          </div>

          {submitError && (
            <div style={s.alertBox}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0 }}>
                <circle cx="8" cy="8" r="7" stroke="#e53e3e" strokeWidth="1.5"/>
                <path d="M8 5v3.5M8 11h.01" stroke="#e53e3e" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
              {submitError}
            </div>
          )}

          <form onSubmit={handleSubmit} style={s.formCard} noValidate>
            <div style={s.fieldWrap}>
              <label style={fs.label}>아이디</label>
              <input
                className="login-input"
                type="text"
                name="userId"
                value={form.userId}
                onChange={handleChange}
                placeholder="아이디를 입력해주세요"
                style={{ ...fs.input, ...(errors.userId ? fs.inputErr : {}) }}
                autoComplete="username"
              />
              {errors.userId && <p style={fs.err}>{errors.userId}</p>}
            </div>

            <div style={s.fieldWrap}>
              <label style={fs.label}>비밀번호</label>
              <input
                className="login-input"
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="비밀번호를 입력해주세요"
                style={{ ...fs.input, ...(errors.password ? fs.inputErr : {}) }}
                autoComplete="current-password"
              />
              {errors.password && <p style={fs.err}>{errors.password}</p>}
            </div>

            <button
              className="login-btn"
              type="submit"
              disabled={loading}
              style={s.submitBtn}
            >
              {loading ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ animation: 'spin 0.8s linear infinite' }}>
                    <circle cx="8" cy="8" r="6" stroke="rgba(255,255,255,0.3)" strokeWidth="2"/>
                    <path d="M8 2a6 6 0 0 1 6 6" stroke="#fff" strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                  로그인 중...
                </span>
              ) : (
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  로그인
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M3 8h10M9 4l4 4-4 4" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </span>
              )}
            </button>
          </form>

          <p style={s.registerPrompt}>
            계정이 없으신가요?{' '}
            <Link to="/register" style={s.registerLink}>회원가입하기</Link>
          </p>
        </div>
      </main>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  )
}

const fs = {
  label: {
    display: 'block', fontSize: 12.5, fontWeight: 600,
    color: '#6b7280', marginBottom: 6, letterSpacing: 0.3,
  },
  input: {
    width: '100%', padding: '12px 14px',
    border: '1.5px solid #e5e7eb', borderRadius: 8,
    fontSize: 14, color: '#1a1a2e', background: '#fff',
    transition: 'border-color 0.15s, box-shadow 0.15s',
  },
  inputErr: { borderColor: '#fc8181' },
  err: { margin: '5px 0 0', fontSize: 11.5, color: '#e53e3e' },
}

const s = {
  page: {
    display: 'flex', minHeight: '100vh',
    fontFamily: "'Pretendard', 'Noto Sans KR', -apple-system, sans-serif",
    background: '#F4F5F7',
  },

  sidebar: {
    width: 300, minWidth: 300,
    background: 'linear-gradient(160deg, #1a1f35 0%, #0f1221 100%)',
    display: 'flex', flexDirection: 'column',
    padding: '40px 32px 32px',
  },
  logo: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 56 },
  logoDot: {
    width: 10, height: 10, borderRadius: '50%',
    background: 'linear-gradient(135deg, #4F7FFF, #a78bfa)',
    boxShadow: '0 0 10px rgba(79,127,255,0.6)',
  },
  logoText: { fontSize: 15, fontWeight: 700, color: '#fff', letterSpacing: 0.5 },

  sidebarBody: { flex: 1 },
  sidebarBadge: {
    display: 'inline-block', fontSize: 10, fontWeight: 700, letterSpacing: 2,
    color: '#4F7FFF', background: 'rgba(79,127,255,0.12)',
    border: '1px solid rgba(79,127,255,0.2)',
    borderRadius: 99, padding: '4px 10px', marginBottom: 20,
  },
  sidebarTitle: {
    fontSize: 26, fontWeight: 700, color: '#fff',
    lineHeight: 1.35, margin: '0 0 14px', letterSpacing: -0.3,
  },
  sidebarDesc: {
    fontSize: 13.5, color: 'rgba(255,255,255,0.45)',
    lineHeight: 1.8, margin: '0 0 36px',
  },

  featureList: { display: 'flex', flexDirection: 'column', gap: 14 },
  featureItem: { display: 'flex', alignItems: 'center', gap: 12 },
  featureDot: {
    width: 6, height: 6, borderRadius: '50%', flexShrink: 0,
    background: 'linear-gradient(135deg, #4F7FFF, #a78bfa)',
  },
  featureText: { fontSize: 13, color: 'rgba(255,255,255,0.55)' },

  sidebarBottom: { paddingTop: 28 },
  dividerLine: {
    height: 1, background: 'rgba(255,255,255,0.08)', marginBottom: 16,
  },
  sidebarBottomText: { fontSize: 11.5, color: 'rgba(255,255,255,0.2)' },

  main: { flex: 1, display: 'flex', flexDirection: 'column', background: '#F4F5F7' },
  topBar: { display: 'flex', justifyContent: 'flex-end', padding: '20px 52px' },
  topBarText: { fontSize: 13, color: '#9ca3af' },
  topBarLink: { color: '#4F7FFF', fontWeight: 600, textDecoration: 'none' },

  content: {
    flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center',
    padding: '0 52px 52px', maxWidth: 520,
  },

  pageHead: { marginBottom: 32 },
  badge: {
    display: 'inline-block', fontSize: 11, fontWeight: 700, letterSpacing: 1.2,
    color: '#4F7FFF', background: 'rgba(79,127,255,0.1)',
    borderRadius: 99, padding: '4px 10px', marginBottom: 14,
  },
  pageTitle: { fontSize: 26, fontWeight: 700, color: '#1a1a2e', margin: '0 0 6px', lineHeight: 1.2 },
  pageSub: { fontSize: 13.5, color: '#9ca3af', margin: 0 },

  alertBox: {
    display: 'flex', alignItems: 'center', gap: 10,
    background: '#fff5f5', border: '1px solid #fed7d7',
    borderLeft: '3px solid #e53e3e',
    borderRadius: 8, padding: '12px 16px',
    fontSize: 13, color: '#c53030', marginBottom: 20,
  },

  formCard: {
    background: '#fff', borderRadius: 14, padding: '32px 28px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)',
    display: 'flex', flexDirection: 'column', gap: 20,
  },
  fieldWrap: {},

  submitBtn: {
    width: '100%', padding: '14px',
    background: '#4F7FFF', color: '#fff',
    border: 'none', borderRadius: 9,
    fontSize: 15, fontWeight: 600, cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    marginTop: 4,
  },

  registerPrompt: {
    marginTop: 20, textAlign: 'center',
    fontSize: 13.5, color: '#9ca3af',
  },
  registerLink: { color: '#4F7FFF', fontWeight: 600, textDecoration: 'none' },
}
