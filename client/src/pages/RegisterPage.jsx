import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '@/api/axios'
import { Field, SelectField } from '@/components/FormField'
import REGIONS from '@/data/regions'

const STEPS = [
  {
    number: 1,
    title: '약관 동의',
    desc: '서비스 이용약관 및 개인정보 처리방침에 동의해 주세요.',
  },
  {
    number: 2,
    title: '정보 입력',
    desc: '서비스 이용에 필요한 정보를 입력해 주세요.',
  },
  {
    number: 3,
    title: '가입 완료',
    desc: '딸깍맨즈케어의 회원이 되셨습니다.',
  },
]

const PRIVACY_ROWS = [
  { purpose: '이용자 식별 및 본인여부 확인', items: '아이디, 이름, 비밀번호', period: '회원 탈퇴 시까지' },
  { purpose: '고객서비스 통지 및 CS 대응', items: '이메일, 휴대전화번호', period: '회원 탈퇴 시까지' },
]


export default function RegisterPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [termsChecked, setTermsChecked] = useState(false)
  const [privacyChecked, setPrivacyChecked] = useState(false)
  const [allChecked, setAllChecked] = useState(false)
  const [termsError, setTermsError] = useState(false)
  const [form, setForm] = useState({ userId: '', name: '', email: '', password: '', passwordConfirm: '', postcode: '', province: '', city: '', addressDetail: '' })
  const [formErrors, setFormErrors] = useState({})
  const [submitError, setSubmitError] = useState('')

  function handleAllCheck(e) {
    const checked = e.target.checked
    setAllChecked(checked)
    setTermsChecked(checked)
    setPrivacyChecked(checked)
    if (checked) setTermsError(false)
  }

  function handleTermsCheck(e) {
    const checked = e.target.checked
    setTermsChecked(checked)
    setAllChecked(checked && privacyChecked)
    if (checked) setTermsError(false)
  }

  function handlePrivacyCheck(e) {
    const checked = e.target.checked
    setPrivacyChecked(checked)
    setAllChecked(termsChecked && checked)
  }

  function handleStep1Next() {
    if (!termsChecked || !privacyChecked) { setTermsError(true); return }
    setTermsError(false)
    setStep(2)
  }

  function handleFormChange(e) {
    const { name, value } = e.target
    if (name === 'province') {
      setForm(prev => ({ ...prev, province: value, city: '' }))
      setFormErrors(prev => ({ ...prev, province: '', city: '' }))
    } else {
      setForm(prev => ({ ...prev, [name]: value }))
      setFormErrors(prev => ({ ...prev, [name]: '' }))
    }
  }

  function validateForm() {
    const errors = {}
    if (!form.userId.trim()) errors.userId = '아이디를 입력해주세요.'
    else if (form.userId.length < 5) errors.userId = '아이디는 5자 이상이어야 합니다.'
    else if (!/^[a-zA-Z0-9]+$/.test(form.userId)) errors.userId = '아이디는 영문과 숫자만 사용할 수 있습니다.'
    else if (!/[a-zA-Z]/.test(form.userId)) errors.userId = '아이디에 영문을 포함해주세요.'
    else if (!/[0-9]/.test(form.userId)) errors.userId = '아이디에 숫자를 포함해주세요.'
    if (!form.name.trim()) errors.name = '이름을 입력해주세요.'
    if (!form.email.trim()) errors.email = '이메일을 입력해주세요.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errors.email = '올바른 이메일 형식이 아닙니다.'
    if (!form.password) errors.password = '비밀번호를 입력해주세요.'
    else if (form.password.length < 8) errors.password = '비밀번호는 8자 이상이어야 합니다.'
    else if (!/[a-zA-Z]/.test(form.password)) errors.password = '비밀번호에 영문을 포함해주세요.'
    else if (!/[0-9]/.test(form.password)) errors.password = '비밀번호에 숫자를 포함해주세요.'
    else if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(form.password)) errors.password = '비밀번호에 특수기호를 포함해주세요.'
    if (!form.passwordConfirm) errors.passwordConfirm = '비밀번호 확인을 입력해주세요.'
    else if (form.password !== form.passwordConfirm) errors.passwordConfirm = '비밀번호가 일치하지 않습니다.'
    if (!form.postcode.trim()) errors.postcode = '우편번호를 입력해주세요.'
    if (!form.province) errors.province = '도/시를 선택해주세요.'
    if (!form.city) errors.city = '시/군/구를 선택해주세요.'
    if (!form.addressDetail.trim()) errors.addressDetail = '세부주소를 입력해주세요.'
    return errors
  }

  async function handleStep2Next() {
    const errors = validateForm()
    if (Object.keys(errors).length > 0) { setFormErrors(errors); return }
    try {
      await api.post('/users', {
        userId: form.userId, name: form.name, email: form.email,
        password: form.password,
        address: `[${form.postcode}] ${form.province} ${form.city} ${form.addressDetail}`,
        userType: 'customer',
      })
      setStep(3)
    } catch (err) {
      setSubmitError(err.response?.data?.message || '회원가입 중 오류가 발생했습니다.')
    }
  }

  return (
    <div style={s.page}>
      <style>{`
        * { box-sizing: border-box; }
        .reg-input:focus { border-color: #4F7FFF !important; box-shadow: 0 0 0 3px rgba(79,127,255,0.12) !important; outline: none; }
        .reg-btn-next { transition: background 0.18s, transform 0.12s; }
        .reg-btn-next:hover { background: #3a6dee !important; transform: translateY(-1px); }
        .reg-btn-next:active { transform: translateY(0); }
        .reg-btn-prev:hover { background: #f0f0f0 !important; }
        .reg-checkbox-custom { display: flex; align-items: center; gap: 10px; cursor: pointer; user-select: none; }
        .reg-check-box { width: 18px; height: 18px; border: 2px solid #d0d5dd; border-radius: 4px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; transition: all 0.15s; background: #fff; }
        .reg-check-box.checked { background: #4F7FFF; border-color: #4F7FFF; }
        .reg-check-box.checked::after { content: ''; display: block; width: 5px; height: 9px; border: 2px solid #fff; border-top: none; border-left: none; transform: rotate(45deg) translateY(-1px); }
        textarea:focus { outline: none; border-color: #4F7FFF !important; box-shadow: 0 0 0 3px rgba(79,127,255,0.1) !important; }
        @media (max-width: 768px) {
          .reg-sidebar { display: none !important; }
          .reg-main { width: 100% !important; }
          .reg-topbar { padding: 16px 20px !important; }
          .reg-content { padding: 8px 20px 40px !important; max-width: 100% !important; }
          .reg-form-grid { grid-template-columns: 1fr !important; }
          .reg-btn-row { flex-direction: column !important; }
          .reg-btn-row button { width: 100% !important; justify-content: center !important; }
        }
      `}</style>

      {/* 왼쪽 사이드바 */}
      <aside className="reg-sidebar" style={s.sidebar}>
        <div style={s.logo}>
          <div style={s.logoDot} />
          <span style={s.logoText}>딸깍맨즈케어</span>
        </div>

        <div style={s.stepList}>
          {STEPS.map((st, idx) => {
            const done = step > st.number
            const active = step === st.number
            return (
              <div key={st.number} style={{ position: 'relative' }}>
                {idx < STEPS.length - 1 && (
                  <div style={{
                    position: 'absolute', left: 17, top: 38, width: 2, height: 40,
                    background: done ? '#4F7FFF' : 'rgba(255,255,255,0.12)',
                    transition: 'background 0.3s',
                  }} />
                )}
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16, padding: '6px 0 32px' }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: done ? '#4F7FFF' : active ? 'rgba(79,127,255,0.2)' : 'rgba(255,255,255,0.08)',
                    border: active ? '2px solid #4F7FFF' : done ? 'none' : '2px solid rgba(255,255,255,0.15)',
                    fontSize: 13, fontWeight: 700,
                    color: done ? '#fff' : active ? '#4F7FFF' : 'rgba(255,255,255,0.35)',
                    transition: 'all 0.3s',
                  }}>
                    {done ? (
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                        <path d="M2 7L6 11L12 3" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    ) : st.number}
                  </div>
                  <div style={{ paddingTop: 4 }}>
                    <div style={{
                      fontSize: 13, fontWeight: active ? 600 : 400,
                      color: active ? '#fff' : done ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.35)',
                      marginBottom: 3, transition: 'color 0.3s',
                    }}>
                      {st.title}
                    </div>
                    <div style={{ fontSize: 11.5, color: 'rgba(255,255,255,0.3)', lineHeight: 1.5 }}>
                      {st.desc}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        <div style={s.sidebarBottom}>
          <div style={s.progressBar}>
            <div style={{ ...s.progressFill, width: `${((step - 1) / 2) * 100}%` }} />
          </div>
          <span style={s.progressText}>단계 {step} / 3</span>
        </div>
      </aside>

      {/* 오른쪽 메인 */}
      <main className="reg-main" style={s.main}>
        <div className="reg-topbar" style={s.topBar}>
          <span style={s.helpText}>문제가 있으신가요? <a href="#" style={s.helpLink}>도움받기</a></span>
        </div>

        <div className="reg-content" style={s.content}>

          {/* Step 1 */}
          {step === 1 && (
            <div>
              <div style={s.pageHead}>
                <span style={s.stepBadge}>01 / 약관 동의</span>
                <h1 style={s.pageTitle}>서비스 이용약관</h1>
                <p style={s.pageSub}>
                  이미 계정이 있으신가요?{' '}
                  <Link to="/login" style={s.inlineLink}>로그인하기</Link>
                </p>
              </div>

              {termsError && (
                <div style={s.alertBox}>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0 }}>
                    <circle cx="8" cy="8" r="7" stroke="#e53e3e" strokeWidth="1.5"/>
                    <path d="M8 5v3.5M8 11h.01" stroke="#e53e3e" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                  모든 약관에 동의하셔야 회원가입을 진행할 수 있습니다.
                </div>
              )}

              <div style={s.card}>
                <label className="reg-checkbox-custom" style={{ marginBottom: 14 }}>
                  <div className={`reg-check-box${termsChecked ? ' checked' : ''}`} onClick={handleTermsCheck.bind(null, { target: { checked: !termsChecked } })} />
                  <span style={{ fontSize: 14, fontWeight: 600, color: '#1a1a2e' }}>회원가입약관 <span style={{ color: '#4F7FFF', fontSize: 12 }}>(필수)</span></span>
                </label>
                <textarea
                  readOnly
                  style={s.termsBox}
                  value={`제1조 (목적)\n이 약관은 딸깍맨즈케어(이하 '회사')가 제공하는 인터넷 쇼핑몰 서비스의 이용과 관련하여 회사와 이용자의 권리, 의무 및 책임사항을 규정함을 목적으로 합니다.\n\n제2조 (정의)\n'이용자'란 회사의 사이트에 접속하여 이 약관에 따라 회사가 제공하는 서비스를 받는 회원 및 비회원을 말합니다.\n\n제3조 (약관의 효력 및 변경)\n이 약관은 서비스 화면에 게시하거나 기타의 방법으로 공지함으로써 효력이 발생합니다.`}
                />
              </div>

              <div style={{ ...s.card, marginTop: 12 }}>
                <label className="reg-checkbox-custom" style={{ marginBottom: 14 }}>
                  <div className={`reg-check-box${privacyChecked ? ' checked' : ''}`} onClick={handlePrivacyCheck.bind(null, { target: { checked: !privacyChecked } })} />
                  <span style={{ fontSize: 14, fontWeight: 600, color: '#1a1a2e' }}>개인정보 처리방침 <span style={{ color: '#4F7FFF', fontSize: 12 }}>(필수)</span></span>
                </label>
                <div style={s.tableWrap}>
                  <table style={s.table}>
                    <thead>
                      <tr>
                        {['목적', '수집 항목', '보유 기간'].map(h => (
                          <th key={h} style={s.th}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {PRIVACY_ROWS.map((row, i) => (
                        <tr key={i} style={{ background: i % 2 === 0 ? '#fff' : '#fafbff' }}>
                          <td style={s.td}>{row.purpose}</td>
                          <td style={s.td}>{row.items}</td>
                          <td style={s.td}>{row.period}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div style={s.allAgree}>
                <label className="reg-checkbox-custom">
                  <div className={`reg-check-box${allChecked ? ' checked' : ''}`} onClick={handleAllCheck.bind(null, { target: { checked: !allChecked } })} />
                  <span style={{ fontSize: 14, fontWeight: 600, color: '#1a1a2e' }}>모든 약관에 동의합니다</span>
                </label>
              </div>

              <div className="reg-btn-row" style={s.btnRow}>
                <button className="reg-btn-next" onClick={handleStep1Next} style={s.btnNext}>
                  다음 단계
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8h10M9 4l4 4-4 4" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </button>
              </div>
            </div>
          )}

          {/* Step 2 */}
          {step === 2 && (
            <div>
              <div style={s.pageHead}>
                <span style={s.stepBadge}>02 / 정보 입력</span>
                <h1 style={s.pageTitle}>계정 정보를 입력해 주세요</h1>
                <p style={s.pageSub}>모든 항목은 필수 입력사항입니다.</p>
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

              <div style={s.formCard}>
                <div className="reg-form-grid" style={s.formGrid}>
                  <Field label="아이디" name="userId" value={form.userId} onChange={handleFormChange} error={formErrors.userId} placeholder="4자 이상 입력해주세요" />
                  <Field label="이름" name="name" value={form.name} onChange={handleFormChange} error={formErrors.name} placeholder="홍길동" />
                  <Field label="이메일" name="email" type="email" value={form.email} onChange={handleFormChange} error={formErrors.email} placeholder="example@email.com" />
                  <Field label="비밀번호" name="password" type="password" value={form.password} onChange={handleFormChange} error={formErrors.password} placeholder="6자 이상 입력해주세요" />
                  <Field label="비밀번호 확인" name="passwordConfirm" type="password" value={form.passwordConfirm} onChange={handleFormChange} error={formErrors.passwordConfirm} placeholder="비밀번호를 다시 입력해주세요" />
                  <Field label="우편번호" name="postcode" value={form.postcode} onChange={handleFormChange} error={formErrors.postcode} placeholder="예) 06234" />
                  <div />
                  <SelectField
                    label="도 / 광역시"
                    name="province"
                    value={form.province}
                    onChange={handleFormChange}
                    error={formErrors.province}
                    options={Object.keys(REGIONS)}
                    placeholder="도/시를 선택해주세요"
                  />
                  <SelectField
                    label="시 / 군 / 구"
                    name="city"
                    value={form.city}
                    onChange={handleFormChange}
                    error={formErrors.city}
                    options={form.province ? REGIONS[form.province] : []}
                    placeholder={form.province ? '시/군/구를 선택해주세요' : '도/시를 먼저 선택해주세요'}
                    disabled={!form.province}
                  />
                  <Field label="세부주소" name="addressDetail" value={form.addressDetail} onChange={handleFormChange} error={formErrors.addressDetail} placeholder="예) 테헤란로 123, 101호" fullWidth />
                </div>
              </div>

              <div className="reg-btn-row" style={s.btnRow}>
                <button className="reg-btn-prev" onClick={() => setStep(1)} style={s.btnPrev}>이전으로</button>
                <button className="reg-btn-next" onClick={handleStep2Next} style={s.btnNext}>
                  가입 완료하기
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8h10M9 4l4 4-4 4" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </button>
              </div>
            </div>
          )}

          {/* Step 3 */}
          {step === 3 && (
            <div style={s.completeWrap}>
              <div style={s.completeIconWrap}>
                <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
                  <path d="M6 18L14 26L30 10" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <h2 style={s.completeTitle}>가입이 완료되었습니다</h2>
              <p style={s.completeDesc}>
                <strong style={{ color: '#1a1a2e' }}>{form.name}</strong>님, 딸깍맨즈케어의 회원이 되신 것을 환영합니다.
              </p>
              <button className="reg-btn-next" onClick={() => navigate('/login')} style={{ ...s.btnNext, marginTop: 36 }}>
                로그인하러 가기
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8h10M9 4l4 4-4 4" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}


const s = {
  page: {
    display: 'flex', minHeight: '100vh',
    fontFamily: "'Pretendard', 'Noto Sans KR', -apple-system, sans-serif",
    background: '#F4F5F7',
  },
  sidebar: {
    width: 280, minWidth: 280,
    background: 'linear-gradient(160deg, #1a1f35 0%, #0f1221 100%)',
    display: 'flex', flexDirection: 'column',
    padding: '40px 28px 32px',
  },
  logo: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 52 },
  logoDot: {
    width: 10, height: 10, borderRadius: '50%',
    background: 'linear-gradient(135deg, #4F7FFF, #a78bfa)',
    boxShadow: '0 0 10px rgba(79,127,255,0.6)',
  },
  logoText: { fontSize: 15, fontWeight: 700, color: '#fff', letterSpacing: 0.5 },
  stepList: { flex: 1 },
  sidebarBottom: { borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 20 },
  progressBar: { height: 3, background: 'rgba(255,255,255,0.1)', borderRadius: 99, overflow: 'hidden', marginBottom: 10 },
  progressFill: { height: '100%', background: 'linear-gradient(90deg, #4F7FFF, #a78bfa)', borderRadius: 99, transition: 'width 0.4s ease' },
  progressText: { fontSize: 11.5, color: 'rgba(255,255,255,0.3)' },

  main: { flex: 1, display: 'flex', flexDirection: 'column', background: '#F4F5F7' },
  topBar: { display: 'flex', justifyContent: 'flex-end', padding: '20px 52px' },
  helpText: { fontSize: 13, color: '#9ca3af' },
  helpLink: { color: '#4F7FFF', fontWeight: 600, textDecoration: 'none' },

  content: { flex: 1, padding: '8px 52px 52px', maxWidth: 700 },

  pageHead: { marginBottom: 28 },
  stepBadge: {
    display: 'inline-block', fontSize: 11, fontWeight: 700, letterSpacing: 1.2,
    color: '#4F7FFF', background: 'rgba(79,127,255,0.1)', borderRadius: 99,
    padding: '4px 10px', marginBottom: 12, textTransform: 'uppercase',
  },
  pageTitle: { fontSize: 26, fontWeight: 700, color: '#1a1a2e', margin: '0 0 6px', lineHeight: 1.2 },
  pageSub: { fontSize: 13.5, color: '#9ca3af', margin: 0 },
  inlineLink: { color: '#4F7FFF', fontWeight: 600, textDecoration: 'none' },

  alertBox: {
    display: 'flex', alignItems: 'center', gap: 10,
    background: '#fff5f5', border: '1px solid #fed7d7', borderLeft: '3px solid #e53e3e',
    borderRadius: 8, padding: '12px 16px', fontSize: 13, color: '#c53030', marginBottom: 20,
  },

  card: {
    background: '#fff', borderRadius: 12, padding: '20px 22px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)',
  },
  termsBox: {
    width: '100%', height: 110, resize: 'none',
    border: '1.5px solid #e5e7eb', borderRadius: 8, padding: '10px 13px',
    fontSize: 12.5, color: '#6b7280', lineHeight: 1.8, background: '#fafafa',
    transition: 'border-color 0.15s, box-shadow 0.15s',
  },
  tableWrap: { border: '1.5px solid #e5e7eb', borderRadius: 8, overflow: 'hidden' },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: 12.5 },
  th: {
    background: '#f8f9fb', padding: '10px 14px', textAlign: 'left',
    color: '#9ca3af', fontWeight: 600, fontSize: 11.5, letterSpacing: 0.4,
    borderBottom: '1px solid #e5e7eb',
  },
  td: { padding: '11px 14px', color: '#4b5563', borderBottom: '1px solid #f0f1f5', lineHeight: 1.5 },

  allAgree: {
    marginTop: 12, background: '#fff',
    border: '1.5px solid #e5e7eb', borderRadius: 10, padding: '14px 20px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
  },

  formCard: {
    background: '#fff', borderRadius: 14, padding: '28px 26px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)',
  },
  formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px 22px' },

  btnRow: { display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 24 },
  btnNext: {
    display: 'flex', alignItems: 'center', gap: 8,
    background: '#4F7FFF', color: '#fff', border: 'none',
    borderRadius: 9, padding: '13px 24px', fontSize: 14, fontWeight: 600, cursor: 'pointer',
  },
  btnPrev: {
    background: '#fff', color: '#6b7280',
    border: '1.5px solid #e5e7eb', borderRadius: 9,
    padding: '13px 20px', fontSize: 14, fontWeight: 500, cursor: 'pointer',
    transition: 'background 0.15s',
  },

  completeWrap: { display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '60px 0' },
  completeIconWrap: {
    width: 80, height: 80, borderRadius: '50%',
    background: 'linear-gradient(135deg, #4F7FFF, #a78bfa)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    marginBottom: 28, boxShadow: '0 8px 24px rgba(79,127,255,0.3)',
  },
  completeTitle: { fontSize: 24, fontWeight: 700, color: '#1a1a2e', margin: '0 0 12px' },
  completeDesc: { fontSize: 15, color: '#6b7280', margin: 0, textAlign: 'center', lineHeight: 1.7 },
}
