import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import logo from '../assets/logo.png'

export default function Home() {
  const { isAuthenticated, isAdmin } = useAuth()

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '80px 24px 100px' }}>

      {/* Logo + Title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '32px' }}>
        <div style={{
          padding: '3px',
          borderRadius: '22px',
          background: 'linear-gradient(135deg, #ff0000, #ff7700, #ffff00, #00ff00, #0000ff, #8b00ff)',
          flexShrink: 0,
        }}>
          <img
            src={logo}
            alt="MZIP"
            style={{ width: '72px', height: '72px', borderRadius: '18px', objectFit: 'cover', display: 'block' }}
          />
        </div>
        <h1 style={{
          fontSize: 'clamp(40px, 7vw, 64px)',
          fontWeight: '800',
          letterSpacing: '-2px',
          lineHeight: '1',
          color: '#FFFFFF',
        }}>
          MZIP
        </h1>
      </div>

      <p style={{
        fontSize: 'clamp(18px, 3vw, 24px)',
        fontWeight: '400',
        color: '#8A8A9A',
        lineHeight: '1.6',
        marginBottom: '48px',
        letterSpacing: '-0.3px',
      }}>
        여러분들의 플레이 현황,<br />
        여기서 확인하세요!
      </p>

      {/* CTA Buttons */}
      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '72px' }}>
        {isAuthenticated ? (
          <>
            <Link
              to="/participation"
              style={{
                padding: '14px 28px',
                borderRadius: '12px',
                fontSize: '15px',
                fontWeight: '700',
                background: '#FFFFFF',
                color: '#17171B',
                display: 'inline-block',
                transition: 'background 0.15s',
              }}
              onMouseEnter={e => e.currentTarget.style.background = '#E0E0E0'}
              onMouseLeave={e => e.currentTarget.style.background = '#FFFFFF'}
            >
              플레이 현황 보기
            </Link>
            {isAdmin && (
              <Link
                to="/dashboard"
                style={{
                  padding: '14px 28px',
                  borderRadius: '12px',
                  fontSize: '15px',
                  fontWeight: '600',
                  background: 'transparent',
                  color: '#FFFFFF',
                  border: '1px solid rgba(255,255,255,0.15)',
                  display: 'inline-block',
                  transition: 'background 0.15s',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                관리자 대시보드
              </Link>
            )}
          </>
        ) : (
          <>
            <Link
              to="/login"
              style={{
                padding: '14px 28px',
                borderRadius: '12px',
                fontSize: '15px',
                fontWeight: '700',
                background: '#FFFFFF',
                color: '#17171B',
                display: 'inline-block',
                transition: 'background 0.15s',
              }}
              onMouseEnter={e => e.currentTarget.style.background = '#E0E0E0'}
              onMouseLeave={e => e.currentTarget.style.background = '#FFFFFF'}
            >
              로그인하기
            </Link>
            <Link
              to="/apply"
              style={{
                padding: '14px 28px',
                borderRadius: '12px',
                fontSize: '15px',
                fontWeight: '600',
                background: 'transparent',
                color: '#FFFFFF',
                border: '1px solid rgba(255,255,255,0.15)',
                display: 'inline-block',
                transition: 'background 0.15s',
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              가입 신청
            </Link>
          </>
        )}
      </div>

      {/* Divider */}
      <div style={{ height: '1px', background: 'rgba(255,255,255,0.06)', marginBottom: '40px' }} />

      {/* Info Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '12px' }}>
        {[
          { label: '참여 기준', value: '주 2회 이상', desc: '디스코드 멘션 기반 자동 집계' },
          { label: '현황 조회', value: '실시간', desc: '주간 참여 현황을 언제든 확인' },
          { label: '가입 신청', value: '상시 모집', desc: '신청서 작성 후 검토 진행' },
        ].map(card => (
          <div key={card.label} style={{
            background: '#1E1E24',
            border: '1px solid rgba(255,255,255,0.07)',
            borderRadius: '16px',
            padding: '24px',
          }}>
            <div style={{ fontSize: '12px', color: '#55556A', fontWeight: '600', marginBottom: '8px', letterSpacing: '0.3px' }}>
              {card.label}
            </div>
            <div style={{ fontSize: '20px', fontWeight: '800', color: '#FFFFFF', letterSpacing: '-0.5px', marginBottom: '6px' }}>
              {card.value}
            </div>
            <div style={{ fontSize: '13px', color: '#8A8A9A', lineHeight: '1.5' }}>
              {card.desc}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
