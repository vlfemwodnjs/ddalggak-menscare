export const colors = {
  navy:   { from: '#1a1f35', to: '#0f1221' },
  accent: { blue: '#4F7FFF', purple: '#a78bfa', green: '#10b981', amber: '#f59e0b' },
  text:   { primary: '#1a1a2e', secondary: '#6b7280', muted: '#9ca3af' },
  border: '#e5e7eb',
  bg:     { page: '#F4F5F7', card: '#fff' },
  error:  { text: '#c53030', bg: '#fff5f5', border: '#fed7d7' },
}

export const sidebarStyle = {
  width: 240, minWidth: 240,
  background: `linear-gradient(160deg, ${colors.navy.from} 0%, ${colors.navy.to} 100%)`,
  display: 'flex', flexDirection: 'column',
  padding: '28px 20px',
  position: 'fixed', top: 0, left: 0, bottom: 0,
}

export const logoDotStyle = {
  width: 8, height: 8, borderRadius: '50%',
  background: `linear-gradient(135deg, ${colors.accent.blue}, ${colors.accent.purple})`,
  boxShadow: `0 0 8px rgba(79,127,255,0.6)`,
}

export const badgeStyle = {
  display: 'inline-block', fontSize: 10.5, fontWeight: 700, letterSpacing: 2,
  color: colors.accent.blue, background: 'rgba(79,127,255,0.08)',
  borderRadius: 99, padding: '4px 12px', marginBottom: 14,
}

export const cardStyle = {
  background: colors.bg.card, borderRadius: 12,
  boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)',
}

export const alertBoxStyle = {
  display: 'flex', alignItems: 'center', gap: 10,
  background: colors.error.bg,
  border: `1px solid ${colors.error.border}`,
  borderLeft: '3px solid #e53e3e',
  borderRadius: 8, padding: '12px 16px',
  fontSize: 13, color: colors.error.text, marginBottom: 20,
}

export const inputStyle = {
  width: '100%', padding: '12px 14px',
  border: `1.5px solid ${colors.border}`, borderRadius: 8,
  fontSize: 14, color: colors.text.primary, background: colors.bg.card,
  transition: 'border-color 0.15s, box-shadow 0.15s',
  fontFamily: 'inherit',
}

export const btnPrimaryStyle = {
  display: 'flex', alignItems: 'center', gap: 8,
  background: colors.accent.blue, color: '#fff',
  border: 'none', borderRadius: 9,
  padding: '13px 24px', fontSize: 14, fontWeight: 600,
  cursor: 'pointer', fontFamily: 'inherit',
}
