export const shared = {
  head:  { marginBottom: 36 },
  badge: {
    display: 'inline-block', fontSize: 10.5, fontWeight: 700, letterSpacing: 2,
    color: '#4F7FFF', background: 'rgba(79,127,255,0.08)',
    borderRadius: 99, padding: '4px 12px', marginBottom: 14,
  },
  title: { fontSize: 24, fontWeight: 700, color: '#1a1a2e', marginBottom: 6 },
  sub:   { fontSize: 13.5, color: '#9ca3af' },

  modalTitle: { fontSize: 18, fontWeight: 700, color: '#1a1a2e', marginBottom: 16 },
  modalDesc:  { fontSize: 14, color: '#6b7280', lineHeight: 1.7, marginBottom: 24 },
  modalBtns:  { display: 'flex', gap: 10 },
  modalCloseBtn: {
    flex: 1, padding: '11px 0', background: '#f3f4f6', border: 'none', borderRadius: 10,
    fontSize: 14, fontWeight: 600, color: '#6b7280', cursor: 'pointer',
    fontFamily: 'inherit', transition: 'background 0.15s',
  },
  modalConfirmBtn: {
    flex: 1, padding: '11px 0', background: '#4F7FFF', border: 'none', borderRadius: 10,
    fontSize: 14, fontWeight: 700, color: '#fff', cursor: 'pointer',
    fontFamily: 'inherit', transition: 'background 0.15s',
  },
  modalDelBtn: {
    flex: 1, padding: '11px 0', background: '#e53e3e', border: 'none', borderRadius: 10,
    fontSize: 14, fontWeight: 700, color: '#fff', cursor: 'pointer', fontFamily: 'inherit',
  },
}
