import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'

const NAV = [
  {
    label: '대시보드', path: '/admin',
    icon: (c) => (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <rect x="1" y="1" width="6" height="6" rx="1.5" stroke={c} strokeWidth="1.5"/>
        <rect x="11" y="1" width="6" height="6" rx="1.5" stroke={c} strokeWidth="1.5"/>
        <rect x="1" y="11" width="6" height="6" rx="1.5" stroke={c} strokeWidth="1.5"/>
        <rect x="11" y="11" width="6" height="6" rx="1.5" stroke={c} strokeWidth="1.5"/>
      </svg>
    ),
  },
  {
    label: '상품 관리', path: '/admin/products',
    icon: (c) => (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <rect x="2" y="3" width="14" height="12" rx="2" stroke={c} strokeWidth="1.5"/>
        <path d="M5 8h8M5 11h5" stroke={c} strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    label: '주문 관리', path: '/admin/orders',
    icon: (c) => (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <path d="M3 4h2l2 7h6l2-5H6" stroke={c} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <circle cx="8" cy="14" r="1" fill={c}/>
        <circle cx="13" cy="14" r="1" fill={c}/>
      </svg>
    ),
  },
  {
    label: '회원 관리', path: '/admin/users',
    icon: (c) => (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <circle cx="9" cy="6" r="3.5" stroke={c} strokeWidth="1.5"/>
        <path d="M2 16c0-3.314 3.134-6 7-6s7 2.686 7 6" stroke={c} strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
  },
]

export default function AdminLayout({ children, title, subtitle, actions }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout } = useAuth()

  return (
    <div style={s.page}>
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        .al-menu:hover { background: rgba(255,255,255,0.06) !important; }
        .al-side-btn:hover { background: rgba(255,255,255,0.1) !important; }
      `}</style>

      <aside style={s.sidebar}>
        <div style={s.top}>
          <div style={s.logo} onClick={() => navigate('/')}>
            <div style={s.dot} />
            <span style={s.logoText}>딸깍맨즈케어</span>
          </div>
          <span style={s.badge}>ADMIN</span>
        </div>

        <nav style={s.nav}>
          {NAV.map(({ label, path, icon }) => {
            const active = location.pathname === path ||
              (path !== '/admin' && location.pathname.startsWith(path))
            const color = active ? '#4F7FFF' : 'rgba(255,255,255,0.45)'
            return (
              <div
                key={path}
                className="al-menu"
                onClick={() => navigate(path)}
                style={{ ...s.menuItem, background: active ? 'rgba(79,127,255,0.15)' : 'transparent', color }}
              >
                {icon(color)}
                {label}
              </div>
            )
          })}
        </nav>

        <div style={s.bottom}>
          <div style={s.profile}>
            <div style={s.avatar}>{user?.name?.[0] ?? 'A'}</div>
            <div>
              <div style={s.name}>{user?.name}</div>
              <div style={s.role}>관리자</div>
            </div>
          </div>
          <div style={s.btns}>
            <button className="al-side-btn" onClick={() => navigate('/')} style={s.sideBtn}>홈으로</button>
            <button className="al-side-btn" onClick={logout} style={s.sideBtn}>로그아웃</button>
          </div>
        </div>
      </aside>

      <main style={s.main}>
        <div style={s.topBar}>
          <div>
            <h1 style={s.title}>{title}</h1>
            {subtitle && <p style={s.subtitle}>{subtitle}</p>}
          </div>
          {actions}
        </div>
        {children}
      </main>
    </div>
  )
}

const s = {
  page: {
    display: 'flex', minHeight: '100vh', background: '#f4f5f7',
    fontFamily: "'Pretendard', 'Noto Sans KR', -apple-system, sans-serif",
  },
  sidebar: {
    width: 240, minWidth: 240, position: 'fixed', top: 0, left: 0, bottom: 0,
    background: 'linear-gradient(160deg, #1a1f35 0%, #0f1221 100%)',
    display: 'flex', flexDirection: 'column', padding: '28px 20px',
  },
  top: { marginBottom: 36 },
  logo: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10, cursor: 'pointer' },
  dot: {
    width: 8, height: 8, borderRadius: '50%',
    background: 'linear-gradient(135deg, #4F7FFF, #a78bfa)',
    boxShadow: '0 0 8px rgba(79,127,255,0.6)',
  },
  logoText: { fontSize: 14, fontWeight: 700, color: '#fff', letterSpacing: 0.3 },
  badge: {
    display: 'inline-block', fontSize: 9.5, fontWeight: 700, letterSpacing: 2,
    color: '#a78bfa', background: 'rgba(167,139,250,0.12)',
    border: '1px solid rgba(167,139,250,0.2)', borderRadius: 99, padding: '3px 9px',
  },
  nav: { flex: 1, display: 'flex', flexDirection: 'column', gap: 2 },
  menuItem: {
    display: 'flex', alignItems: 'center', gap: 12, padding: '11px 14px',
    borderRadius: 9, fontSize: 13.5, fontWeight: 500, cursor: 'pointer',
    transition: 'background 0.15s',
  },
  bottom: {
    borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 20,
    display: 'flex', flexDirection: 'column', gap: 14,
  },
  profile: { display: 'flex', alignItems: 'center', gap: 10 },
  avatar: {
    width: 34, height: 34, borderRadius: '50%', flexShrink: 0,
    background: 'linear-gradient(135deg, #4F7FFF, #a78bfa)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 14, fontWeight: 700, color: '#fff',
  },
  name: { fontSize: 13, fontWeight: 600, color: '#fff' },
  role: { fontSize: 11, color: 'rgba(255,255,255,0.35)', marginTop: 1 },
  btns: { display: 'flex', gap: 8 },
  sideBtn: {
    flex: 1, background: 'rgba(255,255,255,0.07)', border: 'none',
    color: 'rgba(255,255,255,0.5)', borderRadius: 7, padding: '8px 0',
    fontSize: 12, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit',
    transition: 'background 0.15s',
  },
  main: { marginLeft: 240, flex: 1, padding: '36px 40px' },
  topBar: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 },
  title: { fontSize: 24, fontWeight: 700, color: '#1a1a2e', marginBottom: 4 },
  subtitle: { fontSize: 13.5, color: '#9ca3af' },
}
