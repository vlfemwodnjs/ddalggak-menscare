export default function Modal({ onClose, children }) {
  return (
    <div style={s.overlay} onClick={onClose}>
      <div style={s.box} onClick={e => e.stopPropagation()}>
        {children}
      </div>
    </div>
  )
}

const s = {
  overlay: {
    position: 'fixed', inset: 0, zIndex: 300,
    background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(3px)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  box: {
    background: '#fff', borderRadius: 18, padding: '32px 28px', width: 380,
    boxShadow: '0 24px 64px rgba(0,0,0,0.15)',
  },
}
