import { inputStyle } from '@/styles/theme'

const label = {
  display: 'block', fontSize: 12.5, fontWeight: 600,
  color: '#6b7280', marginBottom: 6, letterSpacing: 0.3,
}
const errStyle = { margin: '5px 0 0', fontSize: 11.5, color: '#e53e3e' }
const errBorder = { borderColor: '#fc8181' }

export function Field({ label: labelText, name, type = 'text', value, onChange, error, placeholder, fullWidth }) {
  return (
    <div style={fullWidth ? { gridColumn: '1 / -1' } : {}}>
      <label style={label}>{labelText}</label>
      <input
        className="reg-input"
        type={type} name={name} value={value} onChange={onChange} placeholder={placeholder}
        style={{ ...inputStyle, ...(error ? errBorder : {}) }}
      />
      {error && <p style={errStyle}>{error}</p>}
    </div>
  )
}

export function SelectField({ label: labelText, name, value, onChange, error, options, placeholder, disabled }) {
  return (
    <div>
      <label style={label}>{labelText}</label>
      <select
        className="reg-input"
        name={name} value={value} onChange={onChange} disabled={disabled}
        style={{
          ...inputStyle,
          ...(error ? errBorder : {}),
          color: value ? '#1a1a2e' : '#9ca3af',
          cursor: disabled ? 'not-allowed' : 'pointer',
          background: disabled ? '#f9fafb' : '#fff',
        }}
      >
        <option value="" disabled hidden>{placeholder}</option>
        {options.map(opt => (
          <option key={opt} value={opt} style={{ color: '#1a1a2e' }}>{opt}</option>
        ))}
      </select>
      {error && <p style={errStyle}>{error}</p>}
    </div>
  )
}
