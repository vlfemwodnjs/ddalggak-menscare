export default function Empty({ text }) {
  return (
    <div style={s.wrap}>
      <div style={s.icon}>
        <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
          <circle cx="18" cy="18" r="15" stroke="#e5e7eb" strokeWidth="2"/>
          <path d="M12 18h12M18 12v12" stroke="#d1d5db" strokeWidth="2" strokeLinecap="round"/>
        </svg>
      </div>
      <p style={s.text}>{text}</p>
    </div>
  )
}

const s = {
  wrap: { display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '64px 0', gap: 12 },
  icon: {
    width: 72, height: 72, borderRadius: '50%', background: '#f9fafb',
    display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 4,
  },
  text: { fontSize: 14, color: '#9ca3af' },
}
