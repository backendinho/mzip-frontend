import { useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api.js'

const TIERS = ['없음', '브론즈', '실버', '골드', '플래티넘', '크리스탈', '다이아몬드', '마스터', '서바이버']

const INITIAL = { nickname: '', discordId: '', tier: '', playTime: '', intro: '' }

const inputStyle = {
  width: '100%',
  padding: '13px 16px',
  background: '#1E1E24',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: '12px',
  color: '#FFFFFF',
  fontSize: '14px',
  transition: 'border-color 0.15s',
  lineHeight: '1.5',
}

function Field({ label, required, children }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <label style={{ fontSize: '14px', fontWeight: '600', color: '#CCCCCC' }}>
        {label}
        {required && <span style={{ color: '#FF5A5A', marginLeft: '3px' }}>*</span>}
      </label>
      {children}
    </div>
  )
}

export default function Apply() {
  const [form, setForm] = useState(INITIAL)
  const [status, setStatus] = useState('idle')
  const [errorMsg, setErrorMsg] = useState('')

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setStatus('loading')
    setErrorMsg('')
    try {
      await api.post('/applications', form)
      setStatus('success')
      setForm(INITIAL)
    } catch (err) {
      setStatus('error')
      setErrorMsg(err.response?.data?.message || '신청 중 오류가 발생했습니다.')
    }
  }

  return (
    <div style={{ maxWidth: '680px', margin: '0 auto', padding: '64px 24px 100px' }}>
      {/* Page Header */}
      <div style={{ marginBottom: '48px' }}>
        <h1 style={{
          fontSize: '36px',
          fontWeight: '800',
          letterSpacing: '-0.8px',
          color: '#FFFFFF',
          lineHeight: '1.2',
          marginBottom: '14px',
        }}>
          MiMM 가입 신청
        </h1>
        <p style={{ fontSize: '15px', color: '#8A8A9A', lineHeight: '1.7' }}>
          아래 양식을 작성하면 관리자에게 즉시 전달됩니다.<br />
          검토 후 Discord로 연락드립니다.
        </p>
      </div>

      {/* Perks */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '40px' }}>
        {['정기 스쿼드 게임', '전적 분석 지원', '클랜 토너먼트', 'Discord 커뮤니티'].map(t => (
          <span key={t} style={{
            padding: '6px 14px',
            borderRadius: '100px',
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.07)',
            fontSize: '13px',
            color: '#8A8A9A',
          }}>{t}</span>
        ))}
      </div>

      {/* Form */}
      {status === 'success' ? (
        <div style={{
          background: '#1E1E24',
          border: '1px solid rgba(255,255,255,0.07)',
          borderRadius: '20px',
          padding: '64px 40px',
          textAlign: 'center',
        }}>
          <div style={{
            width: '64px', height: '64px',
            borderRadius: '50%',
            background: 'rgba(61,220,132,0.12)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '28px',
            margin: '0 auto 24px',
          }}>✓</div>
          <h2 style={{ fontSize: '24px', fontWeight: '800', color: '#FFFFFF', marginBottom: '12px', letterSpacing: '-0.5px' }}>
            신청이 완료됐어요
          </h2>
          <p style={{ fontSize: '15px', color: '#8A8A9A', lineHeight: '1.7', marginBottom: '32px' }}>
            관리자 검토 후 Discord DM으로 연락드리겠습니다.
          </p>
          <button
            onClick={() => setStatus('idle')}
            style={{
              padding: '12px 28px',
              borderRadius: '12px',
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.1)',
              color: '#FFFFFF',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              fontFamily: 'inherit',
              transition: 'background 0.15s',
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.12)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
          >
            다시 신청하기
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <Field label="닉네임" required>
              <input value={form.nickname} onChange={e => set('nickname', e.target.value)}
                placeholder="게임 내 닉네임" required style={inputStyle}
                onFocus={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.25)'}
                onBlur={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'} />
            </Field>
            <Field label="디스코드 아이디" required>
              <input value={form.discordId} onChange={e => set('discordId', e.target.value)}
                placeholder="username#1234" required style={inputStyle}
                onFocus={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.25)'}
                onBlur={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'} />
            </Field>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <Field label="현재 티어" required>
              <select value={form.tier} onChange={e => set('tier', e.target.value)} required
                style={{ ...inputStyle, cursor: 'pointer' }}
                onFocus={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.25)'}
                onBlur={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'}>
                <option value="">선택하세요</option>
                {TIERS.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </Field>
            <Field label="주간 플레이 시간" required>
              <input value={form.playTime} onChange={e => set('playTime', e.target.value)}
                placeholder="예: 10~15시간" required style={inputStyle}
                onFocus={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.25)'}
                onBlur={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'} />
            </Field>
          </div>

          <Field label="자기소개" required>
            <textarea value={form.intro} onChange={e => set('intro', e.target.value)}
              placeholder="클랜 지원 이유, 플레이 스타일, 함께 하고 싶은 이유 등을 자유롭게 작성해주세요."
              required minLength={20} rows={5}
              style={{ ...inputStyle, resize: 'vertical', minHeight: '130px', lineHeight: '1.7' }}
              onFocus={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.25)'}
              onBlur={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'} />
            <span style={{ fontSize: '12px', color: '#55556A', textAlign: 'right' }}>{form.intro.length}자</span>
          </Field>

          {status === 'error' && (
            <div style={{
              padding: '14px 16px',
              background: 'rgba(255,90,90,0.08)',
              border: '1px solid rgba(255,90,90,0.2)',
              borderRadius: '10px',
              fontSize: '13px',
              color: '#FF5A5A',
            }}>
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={status === 'loading'}
            style={{
              width: '100%',
              padding: '15px',
              background: status === 'loading' ? 'rgba(255,255,255,0.15)' : '#FFFFFF',
              color: '#17171B',
              border: 'none',
              borderRadius: '12px',
              fontSize: '15px',
              fontWeight: '700',
              cursor: status === 'loading' ? 'not-allowed' : 'pointer',
              fontFamily: 'inherit',
              transition: 'background 0.15s',
              marginTop: '4px',
            }}
            onMouseEnter={e => { if (status !== 'loading') e.currentTarget.style.background = '#E0E0E0' }}
            onMouseLeave={e => { if (status !== 'loading') e.currentTarget.style.background = '#FFFFFF' }}
          >
            {status === 'loading' ? '신청 중...' : '가입 신청하기'}
          </button>

          <p style={{ textAlign: 'center', fontSize: '13px', color: '#55556A' }}>
            이미 클랜원이신가요?{' '}
            <Link to="/login" style={{ color: '#FFFFFF', fontWeight: '600', borderBottom: '1px solid rgba(255,255,255,0.2)', paddingBottom: '1px' }}>
              로그인
            </Link>
          </p>
        </form>
      )}
    </div>
  )
}
